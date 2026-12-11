#!/usr/bin/env python3
"""Solve Neptune station roots from dense JPL Horizons vectors in the AE ECT frame."""
import csv, io, json, math, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

API="https://ssd.jpl.nasa.gov/api/horizons.api"
GRID=json.loads(Path("validation-results/ae-ecliptic-rotation-grid.json").read_text())["events"]
EVENTS=[
 {"name":"July 2027 Neptune station","swiss_root":"2027-07-09T22:47:45.363+00:00","ae_root":"2027-07-09T22:49:58.352+00:00"},
 {"name":"December 2027 Neptune station","swiss_root":"2027-12-15T09:36:38.507+00:00","ae_root":"2027-12-15T09:42:40.690+00:00"}
]
def parse_dt(s): return datetime.fromisoformat(s.replace("Z","+00:00"))
def matrix_rows(name):
 rows=sorted([r for r in GRID if r["event"]==name],key=lambda r:r["utc"])
 for r in rows: r["_ts"]=parse_dt(r["utc"]).timestamp()
 return rows
def matrix_at(rows,t):
 if t<rows[0]["_ts"] or t>rows[-1]["_ts"]:
  raise ValueError("Horizons root query exceeded the AE rotation grid")
 lo,hi=0,len(rows)-1
 while hi-lo>1:
  mid=(lo+hi)//2
  if rows[mid]["_ts"]<=t:lo=mid
  else:hi=mid
 f=(t-rows[lo]["_ts"])/(rows[hi]["_ts"]-rows[lo]["_ts"])
 return [[rows[lo]["matrix"][i][j]*(1-f)+rows[hi]["matrix"][i][j]*f for j in range(3)] for i in range(3)]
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
 block=result.split("$$SOE",1)[1].split("$$EOE",1)[0]
 rows=[]
 for fields in csv.reader(io.StringIO(block)):
  fields=[x.strip() for x in fields]
  if len(fields)<8: continue
  try:
   jd=float(fields[0]); vals=[float(x.replace("D","E")) for x in fields[2:8]]
  except (ValueError,IndexError): continue
  rows.append({"jd_ut":jd,"date":fields[1],"ts":(jd-2440587.5)*86400.0,"position":vals[:3]})
 if len(rows)!=121:
  raise RuntimeError(f"Expected 121 ten-second Horizons vectors, received {len(rows)}")
 return rows
def longitude(rows,matrix_rows_):
 t=rows["ts"]; v=rows["position"]; m=matrix_at(matrix_rows_,t)
 q=[sum(m[j][i]*v[j] for j in range(3)) for i in range(3)]
 return math.atan2(q[1],q[0])
def wrap(a,b): return math.atan2(math.sin(a-b),math.cos(a-b))
def root_for_event(event):
 center=parse_dt(event["swiss_root"])
 start,stop=center-timedelta(minutes=10),center+timedelta(minutes=10)
 rows=fetch_vectors(start,stop)
 mats=matrix_rows(event["name"])
 for r in rows: r["lon"]=longitude(r,mats)
 step=(rows[1]["ts"]-rows[0]["ts"])
 h_days=step/86400.0
 speeds=[]
 for i in range(2,len(rows)-2):
  c=rows[i]["lon"]
  v=[wrap(rows[i+k]["lon"],c) for k in (-2,-1,1,2)]
  speed=(v[0]-8*v[1]+8*v[2]-v[3])/(12*h_days)
  speeds.append((i,speed))
 bracket=None
 for (i,a),(j,b) in zip(speeds,speeds[1:]):
  if a*b<=0:
   bracket=(i,a,j,b);break
 if bracket is None: raise RuntimeError(f"No Horizons LT+S station root bracket for {event['name']}")
 i,a,j,b=bracket
 # Linear interpolation of the smooth five-point derivative between 10-second samples.
 fraction=-a/(b-a)
 root_ts=rows[i]["ts"]+fraction*(rows[j]["ts"]-rows[i]["ts"])
 root=datetime.fromtimestamp(root_ts,tz=timezone.utc)
 return {
  "name":event["name"],"horizons_vector_correction":"LT+S","horizons_time_type":"UT",
  "sample_count":len(rows),"sample_step_seconds":step,
  "root_bracket_start_utc":datetime.fromtimestamp(rows[i]["ts"],tz=timezone.utc).isoformat(timespec="milliseconds"),
  "root_bracket_end_utc":datetime.fromtimestamp(rows[j]["ts"],tz=timezone.utc).isoformat(timespec="milliseconds"),
  "root_utc":root.isoformat(timespec="milliseconds"),
  "horizons_minus_swiss_seconds":(root-center).total_seconds(),
  "horizons_minus_ae_seconds":(root-parse_dt(event["ae_root"])).total_seconds(),
  "interpolation":"linear interpolation of five-point central-difference longitude rate sampled every 10 seconds"
 }
out={
 "purpose":"Independent station-root estimate from JPL Horizons LT+S geocentric Neptune ICRF vectors, transformed with the same AE EQJ-to-ECT one-second matrix grid and differentiated with a five-point stencil.",
 "time_scale":"Horizons TIME_TYPE=UT. UT-vs-UTC/EOP differences are a sub-second limitation.",
 "reference":"Neptune 899, Earth geocenter 500@399, ICRF, AU/AU-day, LT+S.",
 "events":[root_for_event(ev) for ev in EVENTS]
}
print(json.dumps(out,indent=2))
