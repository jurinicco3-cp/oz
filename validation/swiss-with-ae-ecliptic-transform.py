#!/usr/bin/env python3
"""Apply AE's exact time-dependent EQJ->ECT rotation to Swiss DE441 EQJ positions."""
import json,os,subprocess,math
from datetime import datetime,timedelta,timezone
import swisseph as swe
swe.set_ephe_path(os.environ["SWEPH_PATH"])
grid=json.loads(subprocess.check_output(["node","validation/ae-ecliptic-rotation-grid.js"],text=True))["events"]
groups={}
for row in grid: groups.setdefault(row["event"],[]).append(row)
def jd(dt):
 return swe.utc_to_jd(dt.year,dt.month,dt.day,dt.hour,dt.minute,dt.second+dt.microsecond/1e6,swe.GREG_CAL)[1] # calc() requires TT/ET, not UT
def swiss_vec(dt):
 j=jd(dt)
 flags=swe.FLG_SWIEPH|swe.FLG_EQUATORIAL|swe.FLG_J2000|swe.FLG_NOGDEFL
 x,ret=swe.calc(j,swe.NEPTUNE,flags)
 if (ret&7)!=swe.FLG_SWIEPH: raise RuntimeError(f"Swiss fallback flags {ret}")
 a=math.radians(x[0]);d=math.radians(x[1]);r=x[2]
 return [r*math.cos(d)*math.cos(a),r*math.cos(d)*math.sin(a),r*math.sin(d)]
def matrix_at(rows,dt):
 # Linear interpolation of the AE rotation matrix between one-minute grid points.
 t=dt.timestamp()
 lo=0;hi=len(rows)-1
 while hi-lo>1:
  mid=(lo+hi)//2
  if datetime.fromisoformat(rows[mid]["utc"].replace("Z","+00:00")).timestamp()<=t: lo=mid
  else: hi=mid
 a=datetime.fromisoformat(rows[lo]["utc"].replace("Z","+00:00")).timestamp()
 b=datetime.fromisoformat(rows[hi]["utc"].replace("Z","+00:00")).timestamp()
 f=(t-a)/(b-a)
 return [[rows[lo]["matrix"][i][j]*(1-f)+rows[hi]["matrix"][i][j]*f for j in range(3)] for i in range(3)]
def transformed(rows,dt):
 v=swiss_vec(dt);m=matrix_at(rows,dt)
 # Astronomy Engine RotateVector applies rot as a column-vector transform (transpose of stored row layout).\n return [sum(m[j][i]*v[j] for j in range(3)) for i in range(3)]
def lon(rows,dt):
 x,y,z=transformed(rows,dt);return math.atan2(y,x)
def speed(rows,dt):
 h=timedelta(minutes=1)
 # Five-point derivative of unwrapped longitude, radians/day.
 vals=[lon(rows,dt-2*h),lon(rows,dt-h),lon(rows,dt+h),lon(rows,dt+2*h)]
 # unwrap around central neighborhood
 for i in range(1,4):
  while vals[i]-vals[i-1]>math.pi: vals[i]-=2*math.pi
  while vals[i]-vals[i-1]<-math.pi: vals[i]+=2*math.pi
 return (vals[0]-8*vals[1]+8*vals[2]-vals[3])/(12*(1/1440))
def bisect(rows,a,b):
 fa=speed(rows,a);fb=speed(rows,b)
 if fa*fb>0: raise RuntimeError("No sign change in bracket")
 while (b-a).total_seconds()>0.05:
  m=a+(b-a)/2;fm=speed(rows,m)
  if fa*fm<=0:b=m;fb=fm
  else:a=m;fa=fm
 return a+(b-a)/2
out={"purpose":"Swiss DE441 EQJ apparent vectors transformed with AE Rotation_EQJ_ECT(time); root of transformed ecliptic longitude speed. Rotation matrices linearly interpolated from 1-minute grid; speed via 1-minute five-point derivative.","events":[]}
for name,rows in groups.items():
 rows.sort(key=lambda r:r["utc"])
 center=datetime.fromisoformat(rows[len(rows)//2]["utc"].replace("Z","+00:00"))
 # Search +/- 3 hours around the known Swiss station.
 a=center-timedelta(hours=3);b=center+timedelta(hours=3)
 step=timedelta(minutes=5);t=a;prev=t;fp=speed(rows,t);br=None
 while t<b:
  t=min(t+step,b);ft=speed(rows,t)
  if fp*ft<=0:br=(prev,t);break
  prev=t;fp=ft
 if not br: raise RuntimeError("No station root found")
 root=bisect(rows,*br)
 out["events"].append({"name":name,"root_utc":root.isoformat(),"speed_arcsec_per_hour":speed(rows,root)*180/math.pi*3600/24,"bracket_start_utc":br[0].isoformat(),"bracket_end_utc":br[1].isoformat(),"matrix_grid_step_minutes":1})
print(json.dumps(out,indent=2))
swe.close()
