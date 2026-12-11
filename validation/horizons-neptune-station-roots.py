#!/usr/bin/env python3
"""Compare dense Horizons, Swiss SWIEPH and AE longitude-rate curves on one grid."""
import csv, io, json, math, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
import os
import swisseph as swe
swe.set_ephe_path(os.environ["SWEPH_PATH"])

API="https://ssd.jpl.nasa.gov/api/horizons.api"
GRID=json.loads(Path("validation-results/ae-ecliptic-rotation-grid.json").read_text())["events"]
AE=json.loads(Path("validation-results/ae-dense-vector-samples.json").read_text())["events"]
EVENTS=[
 {"name":"July 2027 Neptune station","swiss_root":"2027-07-09T22:47:45.363+00:00","ae_root":"2027-07-09T22:49:58.352+00:00"},
 {"name":"December 2027 Neptune station","swiss_root":"2027-12-15T09:36:38.507+00:00","ae_root":"2027-12-15T09:42:40.690+00:00"}
]
ARCSEC_PER_RAD=206264.80624709636

def parse_dt(s): return datetime.fromisoformat(s.replace("Z","+00:00"))
def matrix_rows(name):
 rows=sorted([r for r in GRID if r["event"]==name],key=lambda r:r["utc"])
 for r in rows: r["_ts"]=parse_dt(r["utc"]).timestamp()
 return rows
def interp(rows,t,key):
 if t<rows[0]["_ts"] or t>rows[-1]["_ts"]: raise ValueError("Interpolation outside grid")
 lo,hi=0,len(rows)-1
 while hi-lo>1:
  mid=(lo+hi)//2
  if rows[mid]["_ts"]<=t: lo=mid
  else: hi=mid
 f=(t-rows[lo]["_ts"])/(rows[hi]["_ts"]-rows[lo]["_ts"])
 a,b=rows[lo][key],rows[hi][key]
 if isinstance(a[0],list):
  return [[a[i][j]*(1-f)+b[i][j]*f for j in range(len(a[0]))] for i in range(len(a))]
 return [a[i]*(1-f)+b[i]*(f) for i in range(len(a))]
def matrix_at(rows,t): return interp(rows,t,"matrix")
def transform(v,m):
 # Same transpose convention used in the previous matched-frame root workflow.
 return [sum(m[j][i]*v[j] for j in range(3)) for i in range(3)]
def lon(v):
 return math.atan2(v[1],v[0])
def wrap(a,b): return math.atan2(math.sin(a-b),math.cos(a-b))
def fetch_vectors(start,stop):
 params={
  "format":"json","COMMAND":"'899'","OBJ_DATA":"'NO'","MAKE_EPHEM":"'YES'",
  "EPHEM_TYPE":"'VECTORS'","CENTER":"'500@399'","TIME_TYPE":"'UT'",
  "START_TIME":"'"+start.strftime("%Y-%b-%d %H:%M:%S.%f")[:-3]+"'",
  "STOP_TIME":"'"+stop.strftime("%Y-%b-%d %H:%M:%S.%f")[:-3]+"'",
  "STEP_SIZE":"'120'","REF_PLANE":"'FRAME'","REF_SYSTEM":"'ICRF'",
  "OUT_UNITS":"'AU-D'","VEC_TABLE":"'2'","VEC_CORR":"'LT+S'",
  "VEC_LABELS":"'NO'","CSV_FORMAT":"'YES'","TIME_DIGITS":"'FRACSEC'"
 }
 url=API+"?"+urllib.parse.urlencode(params)
 req=urllib.request.Request(url,headers={"User-Agent":"oz-validation/1.0"})
 with urllib.request.urlopen(req,timeout=90) as response: payload=json.loads(response.read().decode("utf-8"))
 result=payload.get("result","")
 if "$$SOE" not in result or "$$EOE" not in result:
  raise RuntimeError("Horizons dense vector query failed: "+json.dumps(payload)[:4000])
 rows=[]
 for fields in csv.reader(io.StringIO(result.split("$$SOE",1)[1].split("$$EOE",1)[0])):
  fields=[x.strip() for x in fields]
  if len(fields)<8: continue
  try:
   jd=float(fields[0]); vals=[float(x.replace("D","E")) for x in fields[2:8]]
  except (ValueError,IndexError): continue
  rows.append({"jd_ut":jd,"date":fields[1],"ts":(jd-2440587.5)*86400.0,"position":vals[:3],"velocity":vals[3:]})
 if len(rows)!=121: raise RuntimeError(f"Expected 121 Horizons vectors, received {len(rows)}")
 return rows
def swiss_eqj(ts):
 dt=datetime.fromtimestamp(ts,tz=timezone.utc)
 jd=swe.utc_to_jd(dt.year,dt.month,dt.day,dt.hour,dt.minute,dt.second+dt.microsecond/1e6,swe.GREG_CAL)[0]
 flags=swe.FLG_SWIEPH|swe.FLG_SPEED|swe.FLG_EQUATORIAL|swe.FLG_J2000|swe.FLG_NOGDEFL
 x,ret=swe.calc(jd,swe.NEPTUNE,flags)
 if (ret&7)!=swe.FLG_SWIEPH: raise RuntimeError(f"Swiss did not use SWIEPH: returned flags {ret}")
 ra,dec,dist=x[:3]
 a,d=math.radians(ra),math.radians(dec)
 return [dist*math.cos(d)*math.cos(a),dist*math.cos(d)*math.sin(a),dist*math.sin(d)]
def derivative_curve(lons,ts):
 out=[]
 for i in range(2,len(ts)-2):
  h=(ts[i+1]-ts[i])/86400.0
  c=lons[i]
  vals=[wrap(lons[i+k],c) for k in (-2,-1,1,2)]
  rad_day=(vals[0]-8*vals[1]+8*vals[2]-vals[3])/(12*h)
  out.append({"index":i,"utc":datetime.fromtimestamp(ts[i],tz=timezone.utc).isoformat(timespec="milliseconds"),"speed_arcsec_per_hour":rad_day*ARCSEC_PER_RAD/24})
 return out
def find_root(curve):
 for a,b in zip(curve,curve[1:]):
  if a["speed_arcsec_per_hour"]*b["speed_arcsec_per_hour"]<=0:
   f=-a["speed_arcsec_per_hour"]/(b["speed_arcsec_per_hour"]-a["speed_arcsec_per_hour"])
   ta=parse_dt(a["utc"]).timestamp(); tb=parse_dt(b["utc"]).timestamp()
   root=datetime.fromtimestamp(ta+f*(tb-ta),tz=timezone.utc)
   return root.isoformat(timespec="milliseconds"),(ta+f*(tb-ta))
 raise RuntimeError("No sign change in common-grid speed curve")
def root_offset(root,ref):
 return (root-parse_dt(ref)).total_seconds()
def root_for_event(ev):
 center=parse_dt(ev["swiss_root"])
 start,stop=center-timedelta(minutes=10),center+timedelta(minutes=10)
 hrows=fetch_vectors(start,stop)
 mats=matrix_rows(ev["name"])
 aerows=sorted([r for r in AE if r["event"]==ev["name"]],key=lambda r:r["utc"])
 if len(aerows)!=121: raise RuntimeError(f"AE dense vector count {len(aerows)}")
 ts=[r["ts"] for r in hrows]
 if any(abs(parse_dt(aerows[i]["utc"]).timestamp()-ts[i])>0.02 for i in range(121)):
  raise RuntimeError("AE and Horizons epochs differ by more than 20 ms")
 curves={"Horizons_LT+S":[],"Swiss_SWIEPH":[],"Astronomy_Engine":[]}
 for i,r in enumerate(hrows):
  m=matrix_at(mats,r["ts"])
  curves["Horizons_LT+S"].append(lon(transform(r["position"],m)))
  sv=swiss_eqj(r["ts"])
  curves["Swiss_SWIEPH"].append(lon(transform(sv,m)))
  curves["Astronomy_Engine"].append(lon(transform(aerows[i]["vector_eqj"],m)))
 speeds={k:derivative_curve(v,ts) for k,v in curves.items()}
 roots={}
 for k,v in speeds.items():
  roots[k]=find_root(v)
 base=roots["Horizons_LT+S"][1]
 root_summaries={}
 for k,(iso,stamp) in roots.items():
  root_summaries[k]={"root_utc":iso,"offset_from_horizons_seconds":round(stamp-base,6)}
 # Speed differences at each common epoch; maxima and RMS over shared interior samples.
 def speed_at(curve,stamp):
  for a,b in zip(curve,curve[1:]):
   ta=parse_dt(a["utc"]).timestamp(); tb=parse_dt(b["utc"]).timestamp()
   if ta<=stamp<=tb:
    f=(stamp-ta)/(tb-ta)
    return a["speed_arcsec_per_hour"]*(1-f)+b["speed_arcsec_per_hour"]*f
  raise ValueError("Requested speed epoch is outside common curve")
 hroot=roots["Horizons_LT+S"][1]
 hspeed=speed_at(speeds["Horizons_LT+S"],hroot)
 diffs={}
 for k in ("Swiss_SWIEPH","Astronomy_Engine"):
  ds=[speeds[k][i]["speed_arcsec_per_hour"]-speeds["Horizons_LT+S"][i]["speed_arcsec_per_hour"] for i in range(len(speeds[k]))]
  diffs[k]={"minus_horizons_speed_arcsec_per_hour_at_horizons_root":round(speed_at(speeds[k],hroot)-hspeed,10),
            "horizons_speed_arcsec_per_hour_at_root":round(hspeed,10),
            "rms_speed_difference_arcsec_per_hour":math.sqrt(sum(x*x for x in ds)/len(ds)),
            "max_abs_speed_difference_arcsec_per_hour":max(abs(x) for x in ds)}
 # Report selected samples around each root at 2-minute increments for easy visual inspection.
 selected=[]
 for idx in range(2,119,12):
  selected.append({"utc":speeds["Horizons_LT+S"][idx-2]["utc"],
   "horizons_speed":round(speeds["Horizons_LT+S"][idx-2]["speed_arcsec_per_hour"],8),
   "swiss_speed":round(speeds["Swiss_SWIEPH"][idx-2]["speed_arcsec_per_hour"],8),
   "ae_speed":round(speeds["Astronomy_Engine"][idx-2]["speed_arcsec_per_hour"],8)})
 return {"name":ev["name"],"sample_count":len(hrows),"step_seconds":(ts[1]-ts[0]),
  "root_estimates":root_summaries,"speed_curve_differences":diffs,
  "sample_speeds_arcsec_per_hour":selected,
  "derivative":"same five-point central difference, same 10-second epoch grid, same AE EQJ-to-ECT matrix interpolation for all three engines",
  "horizons_correction":"LT+S","horizons_time_type":"UT"}
out={"purpose":"Dense common-grid comparison of geocentric Neptune apparent ecliptic longitude-rate curves derived from Horizons LT+S, Swiss SWIEPH EQJ positions, and AE EQJ vectors. All three use the same 10-second epochs, AE EQJ-to-ECT rotation grid, and five-point derivative.",
"time_scale":"Horizons uses UT; after 1962 JPL defines UT output as UTC for its system. Swiss TT is derived from the same displayed UTC instants. Future EOP/leap-second representation remains a sub-second-level caveat.",
"events":[root_for_event(ev) for ev in EVENTS]}
print(json.dumps(out,indent=2))
swe.close()
