#!/usr/bin/env python3
"""Swiss Ephemeris convention/correction matrix against Astronomy Engine station roots."""
import json, os, subprocess
from datetime import datetime, timedelta, timezone
from pathlib import Path
import swisseph as swe

EPHE=Path(os.environ["SWEPH_PATH"])
swe.set_ephe_path(str(EPHE))
events=[
 {"name":"Neptune retrograde 2027-07","ae_root":"2027-07-09T22:49:58.348Z","swieph_root":"2027-07-09T22:41:13.792Z"},
 {"name":"Neptune direct 2027-12","ae_root":"2027-12-15T09:42:40.686Z","swieph_root":"2027-12-15T09:06:20.320Z"}
]
# Change one correction/convention flag at a time from Swiss default apparent tropical ecliptic.
variants=[
 ("default",0),
 ("no_nutation",swe.FLG_NONUT),
 ("no_aberration",swe.FLG_NOABERR),
 ("no_gravitational_deflection",swe.FLG_NOGDEFL),
 ("true_geometric_position",swe.FLG_TRUEPOS),
 ("J2000_frame",swe.FLG_J2000),
 ("ICRS_frame",swe.FLG_ICRS),
 ("no_nutation_no_aberration",swe.FLG_NONUT|swe.FLG_NOABERR),
 ("no_nutation_no_deflection",swe.FLG_NONUT|swe.FLG_NOGDEFL),
 ("no_aberration_no_deflection",swe.FLG_NOABERR|swe.FLG_NOGDEFL),
 ("no_nutation_no_aberration_no_deflection",swe.FLG_NONUT|swe.FLG_NOABERR|swe.FLG_NOGDEFL),
]
def jd(s):
 d=datetime.fromisoformat(s.replace("Z","+00:00"))
 return swe.utc_to_jd(d.year,d.month,d.day,d.hour,d.minute,d.second+d.microsecond/1e6,swe.GREG_CAL)[0]
def calc(j,flags):
 x,ret=swe.calc(j,swe.NEPTUNE,swe.FLG_SWIEPH|swe.FLG_SPEED|flags)
 actual=ret&0x7
 if actual!=swe.FLG_SWIEPH: raise RuntimeError(f"SWIEPH fallback flags {ret}")
 return x,ret
def wrap(a,b): return (a-b+180)%360-180
def speed_fd(j,flags,minutes=15):
 h=minutes/1440
 c=calc(j,flags)[0][0]
 vals=[wrap(calc(j+k*h,flags)[0][0],c) for k in (-2,-1,1,2)]
 return (vals[0]-8*vals[1]+8*vals[2]-vals[3])/(12*h)*150
def root(center,flags):
 j0=jd(center)
 lo,hi=j0-2/24,j0+2/24
 flo=speed_fd(lo,flags); fhi=speed_fd(hi,flags)
 if flo*fhi>=0: return None
 for _ in range(70):
  mid=(lo+hi)/2; fm=speed_fd(mid,flags)
  if flo*fm<=0: hi=mid
  else: lo=mid; flo=fm
  if (hi-lo)*86400<0.001: break
 return (lo+hi)/2
out={"purpose":"One-factor-at-a-time Swiss Ephemeris apparent-place flag tests, all using compressed SWIEPH planetary file and identical 15-minute five-point speed derivative.","flags_available":{n:getattr(swe,n,None) for n in ["FLG_NONUT","FLG_NOABERR","FLG_NOGDEFL","FLG_TRUEPOS","FLG_J2000","FLG_ICRS"]},"warning":"Flag variants are diagnostic, not assumed equivalent to AE. TRUEPOS changes several apparent-place corrections simultaneously. J2000/ICRS change frame conventions. Returned flags are recorded to detect fallback.","events":[]}
for ev in events:
 rows=[]
 center=ev["swieph_root"]
 for name,flag in variants:
  r=root(center,flag)
  if r is None: rootiso=None; delta=None
  else:
   rootiso=datetime.fromtimestamp((r-2440587.5)*86400,tz=timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z")
   ae_j=jd(ev["ae_root"])
   delta=(r-ae_j)*86400
  # Evaluate at AE root and reference root.
  ae_x,ae_ret=calc(jd(ev["ae_root"]),flag)
  ref_x,ref_ret=calc(jd(ev["swieph_root"]),flag)
  rows.append({"variant":name,"extra_flags":flag,"root_utc":rootiso,"root_minus_AE_seconds":delta,
    "speed_at_AE_root_arcsec_per_hour":speed_fd(jd(ev["ae_root"]),flag),
    "speed_at_reference_root_arcsec_per_hour":speed_fd(jd(ev["swieph_root"]),flag),
    "longitude_at_AE_root_deg":ae_x[0],"returned_flags_at_AE_root":ae_ret,
    "longitude_at_reference_root_deg":ref_x[0],"returned_flags_at_reference_root":ref_ret})
 out["events"].append({"name":ev["name"],"astronomy_engine_root_utc":ev["ae_root"],"baseline_swieph_root_utc":ev["swieph_root"],"variants":rows})
print(json.dumps(out,indent=2))
swe.close()
