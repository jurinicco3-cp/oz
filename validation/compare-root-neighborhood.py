#!/usr/bin/env python3
"""Compare AE and SWIEPH speeds at same instants with identical finite-difference formulas."""
import json,os,subprocess
from pathlib import Path
import swisseph as swe
ae=json.loads(subprocess.check_output(["node","validation/astronomy-engine-root-neighborhood.js"],text=True))
swe.set_ephe_path(os.environ["SWEPH_PATH"])
def jd(s):
 from datetime import datetime
 d=datetime.fromisoformat(s.replace("Z","+00:00"))
 return swe.utc_to_jd(d.year,d.month,d.day,d.hour,d.minute,d.second+d.microsecond/1e6,swe.GREG_CAL)[0]
def swiss_lon(j):
 x,r=swe.calc(j,swe.NEPTUNE,swe.FLG_SWIEPH)
 if (r&7)!=swe.FLG_SWIEPH: raise RuntimeError("SWIEPH fallback")
 return x[0]
def swiss_speed(j):
 x,r=swe.calc(j,swe.NEPTUNE,swe.FLG_SWIEPH|swe.FLG_SPEED)
 if (r&7)!=swe.FLG_SWIEPH: raise RuntimeError("SWIEPH fallback")
 return x[3]*150
def wrap(a,b): return (a-b+180)%360-180
out={"purpose":"At each AE root and nearby offsets, compare Swiss analytic speed with Swiss five-point finite differences and AE five-point finite differences.","events":[]}
for ev in ae["events"]:
 rows=[]
 for s in ev["samples"]:
  j=jd(s["utc"])
  swlon=swiss_lon(j)
  row={"utc":s["utc"],"ae_longitude_deg":s["ae_longitude_deg"],"swieph_longitude_deg":swlon,
       "longitude_difference_arcsec_AE_minus_SWIEPH":wrap(s["ae_longitude_deg"],swlon)*3600,
       "swieph_analytic_speed_arcsec_per_hour":swiss_speed(j),
       "speed_arcsec_per_hour":{}}
  for n,ae_speed in s["ae_speed_arcsec_per_hour_by_step"].items():
   h=float(n)/1440
   sm2=wrap(swiss_lon(j-2*h),swlon); sm1=wrap(swiss_lon(j-h),swlon)
   sp1=wrap(swiss_lon(j+h),swlon); sp2=wrap(swiss_lon(j+2*h),swlon)
   sw_fd=(sm2-8*sm1+8*sp1-sp2)/(12*(h/24))*150
   row["speed_arcsec_per_hour"][n]={"AE_five_point":ae_speed,"SWIEPH_five_point":sw_fd,"AE_minus_SWIEPH_five_point":ae_speed-sw_fd,"SWIEPH_analytic":swiss_speed(j),"SWIEPH_five_point_minus_analytic":sw_fd-swiss_speed(j)}
  rows.append(row)
 out["events"].append({"name":ev["name"],"ae_root_utc":ev["ae_root_utc"],"samples":rows})
print(json.dumps(out,indent=2))
swe.close()
