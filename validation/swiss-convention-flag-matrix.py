#!/usr/bin/env python3
"""Swiss apparent-place flag matrix with analytic and matched finite-difference station roots."""
import json, os
from datetime import datetime, timedelta, timezone
from pathlib import Path
import swisseph as swe

EPHE=Path(os.environ["SWEPH_PATH"])
swe.set_ephe_path(str(EPHE))
EVENTS=[
 {"name":"Neptune retrograde 2027-07","ae_root":"2027-07-09T22:49:58.348Z","swieph_analytic_root":"2027-07-09T22:41:13.792Z"},
 {"name":"Neptune direct 2027-12","ae_root":"2027-12-15T09:42:40.686Z","swieph_analytic_root":"2027-12-15T09:06:20.320Z"}
]
VARIANTS=[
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
TT_MINUS_UTC_SECONDS=69.184  # 2027: TAI-UTC=37s, TT-TAI=32.184s
def jd_utc(s):
 d=datetime.fromisoformat(s.replace("Z","+00:00"))
 return swe.utc_to_jd(d.year,d.month,d.day,d.hour,d.minute,d.second+d.microsecond/1e6,swe.GREG_CAL)[0]
def calc(j,extra):
 x,ret=swe.calc(j,swe.NEPTUNE,swe.FLG_SWIEPH|swe.FLG_SPEED|extra)
 if (ret&7)!=swe.FLG_SWIEPH: raise RuntimeError(f"SWIEPH fallback at JD {j}: {ret}")
 return x,ret
def wrap(a,b): return (a-b+180)%360-180
def speed_analytic(j,extra): return calc(j,extra)[0][3]*150
def speed_fd(j,extra,minutes=15):
 h=minutes/1440
 c=calc(j,extra)[0][0]
 a=[wrap(calc(j+k*h,extra)[0][0],c) for k in (-2,-1,1,2)]
 return (a[0]-8*a[1]+8*a[2]-a[3])/(12*h)*150
def bisect(center,extra,method):
 f=speed_analytic if method=="analytic" else speed_fd
 lo,hi=center-2.0,center+2.0  # +/- 48 hours
 flo,fhi=f(lo,extra),f(hi,extra)
 if flo*fhi>=0: return None,{"left_speed":flo,"right_speed":fhi}
 for _ in range(90):
  mid=(lo+hi)/2; fm=f(mid,extra)
  if flo*fm<=0: hi=mid
  else: lo=mid; flo=fm
  if (hi-lo)*86400<0.0005: break
 return (lo+hi)/2,None
def iso_utc(j):
 dt=datetime.fromtimestamp((j-2440587.5)*86400,tz=timezone.utc)-timedelta(seconds=TT_MINUS_UTC_SECONDS)
 return dt.isoformat(timespec="milliseconds").replace("+00:00","Z")
out={"purpose":"One-at-a-time Swiss Ephemeris apparent-place and reference-frame flag diagnostics. Every root uses same SWIEPH DE441-derived planetary file; analytic speed and identical 15-minute five-point finite difference are solved separately.","time_note":"Swiss calculations use TT Julian dates. Root timestamps are converted to UTC by subtracting 69.184 seconds (TT-UTC in 2027). Root offsets are computed in TT and are unaffected by this formatting conversion.","derivative_note":"Matched finite differences isolate position-function conventions. Swiss analytic speed is a separate implementation and is reported independently; do not conflate the two roots.","flags_available":{n:getattr(swe,n,None) for n in ["FLG_NONUT","FLG_NOABERR","FLG_NOGDEFL","FLG_TRUEPOS","FLG_J2000","FLG_ICRS"]},"events":[]}
for ev in EVENTS:
 center=jd_utc(ev["swieph_analytic_root"]); ae=jd_utc(ev["ae_root"])
 rows=[]
 for name,flag in VARIANTS:
  ra,ea=bisect(center,flag,"analytic")
  rf,ef=bisect(center,flag,"fd")
  x,ret=calc(ae,flag)
  rows.append({
   "variant":name,"extra_flags":flag,"returned_flags_at_AE_root":ret,
   "analytic_root_utc":iso_utc(ra) if ra else None,
   "analytic_root_minus_AE_seconds":(ra-ae)*86400 if ra else None,
   "analytic_no_root_bracket_speeds":ea,
   "matched_FD_root_utc":iso_utc(rf) if rf else None,
   "matched_FD_root_minus_AE_seconds":(rf-ae)*86400 if rf else None,
   "matched_FD_no_root_bracket_speeds":ef,
   "analytic_speed_at_AE_root_arcsec_per_hour":x[3]*150,
   "matched_FD_speed_at_AE_root_arcsec_per_hour":speed_fd(ae,flag),
   "longitude_at_AE_root_deg":x[0]
  })
 out["events"].append({"name":ev["name"],"astronomy_engine_root_utc":ev["ae_root"],"baseline_swieph_analytic_root_utc":ev["swieph_analytic_root"],"variants":rows})
print(json.dumps(out,indent=2))
swe.close()
