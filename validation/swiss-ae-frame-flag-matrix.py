#!/usr/bin/env python3
"""Matched-frame Swiss convention sensitivity matrix using the AE EQJ->ECT transform.

Every Swiss vector is calculated in geocentric apparent EQJ, passed through the
same one-second AE ECT rotation grid, and differentiated with the same five-point
stencil. Only the Swiss apparent-place flags vary between rows.
"""
import json, os, math, subprocess
from datetime import datetime, timedelta
import swisseph as swe

swe.set_ephe_path(os.environ["SWEPH_PATH"])
grid = json.loads(subprocess.check_output(
    ["node", "validation/ae-ecliptic-rotation-grid.js"], text=True
))["events"]
groups = {}
for row in grid:
    groups.setdefault(row["event"], []).append(row)

EVENT_CENTERS = {
    "July 2027 Neptune station": "2027-07-09T22:49:58.348Z",
    "December 2027 Neptune station": "2027-12-15T09:42:40.686Z",
}
BASE = swe.FLG_SWIEPH | swe.FLG_EQUATORIAL | swe.FLG_J2000 | swe.FLG_NOGDEFL
VARIANTS = [
    ("baseline", 0),
    ("no_aberration", swe.FLG_NOABERR),
    ("no_nutation", swe.FLG_NONUT),
    ("true_geometric_position", swe.FLG_TRUEPOS),
    ("ICRS_frame", swe.FLG_ICRS),
]
STEPS = [0.5, 1, 2, 5, 10, 15]

def parse_utc(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))

def ts(s):
    return parse_utc(s).timestamp()

def tt_jd(dt):
    return swe.utc_to_jd(dt.year, dt.month, dt.day, dt.hour, dt.minute,
        dt.second + dt.microsecond / 1e6, swe.GREG_CAL)[0]

def swiss_vector(dt, extra):
    flags = BASE | extra
    if extra == -1: # baseline with gravitational deflection enabled
        flags = swe.FLG_SWIEPH | swe.FLG_EQUATORIAL | swe.FLG_J2000
    x, ret = swe.calc(tt_jd(dt), swe.NEPTUNE, flags)
    if (ret & 7) != swe.FLG_SWIEPH:
        raise RuntimeError(f"Swiss fallback flags={ret} at {dt.isoformat()}")
    a, d, r = map(math.radians, (x[0], x[1], 0.0))
    r = x[2]
    return [r*math.cos(d)*math.cos(a), r*math.cos(d)*math.sin(a), r*math.sin(d)]

def interpolate(rows, t, field):
    if t < rows[0]["_ts"] or t > rows[-1]["_ts"]:
        raise ValueError("Interpolation outside AE grid; extrapolation is forbidden")
    lo, hi = 0, len(rows)-1
    while hi-lo > 1:
        mid=(lo+hi)//2
        if rows[mid]["_ts"] <= t: lo=mid
        else: hi=mid
    f=(t-rows[lo]["_ts"])/(rows[hi]["_ts"]-rows[lo]["_ts"])
    a,b=rows[lo][field],rows[hi][field]
    return [a[i]*(1-f)+b[i]*f for i in range(len(a))]

def matrix_at(rows,t):
    if t < rows[0]["_ts"] or t > rows[-1]["_ts"]:
        raise ValueError("Rotation matrix extrapolation is forbidden")
    lo,hi=0,len(rows)-1
    while hi-lo>1:
        mid=(lo+hi)//2
        if rows[mid]["_ts"]<=t:lo=mid
        else:hi=mid
    f=(t-rows[lo]["_ts"])/(rows[hi]["_ts"]-rows[lo]["_ts"])
    return [[rows[lo]["matrix"][i][j]*(1-f)+rows[hi]["matrix"][i][j]*f
             for j in range(3)] for i in range(3)]

def longitude(rows,dt,extra,engine="SWIEPH"):
    t=dt.timestamp()
    if engine == "AE_ABERRATION_ON":
        v=interpolate(rows,t,"ae_vector_eqj")
    elif engine == "AE_ABERRATION_OFF":
        v=interpolate(rows,t,"ae_vector_eqj_no_aberration")
    else:
        v=swiss_vector(dt,extra)
    m=matrix_at(rows,t)
    q=[sum(m[j][i]*v[j] for j in range(3)) for i in range(3)]
    return math.atan2(q[1],q[0])

def delta(a,b):
    return math.atan2(math.sin(a-b),math.cos(a-b))

def speed(rows,dt,extra,minutes,engine="SWIEPH"):
    h=timedelta(minutes=minutes)
    c=longitude(rows,dt,extra,engine)
    v=[delta(longitude(rows,dt+k*h,extra,engine),c) for k in (-2,-1,1,2)]
    return (v[0]-8*v[1]+8*v[2]-v[3])/(12*(minutes/1440))

def solve(rows,center,extra,minutes,engine="SWIEPH"):
    lo,hi=center-timedelta(hours=5,minutes=30),center+timedelta(hours=5,minutes=30)
    step=timedelta(minutes=5)
    left=lo; fl=speed(rows,left,extra,minutes,engine); bracket=None
    while left<hi:
        right=min(left+step,hi); fr=speed(rows,right,extra,minutes,engine)
        if fl*fr<=0: bracket=(left,right); break
        left,fl=right,fr
    if bracket is None: return None
    lo,hi=bracket; flo=speed(rows,lo,extra,minutes,engine)
    while (hi-lo).total_seconds()>0.01:
        mid=lo+(hi-lo)/2; fm=speed(rows,mid,extra,minutes,engine)
        if flo*fm<=0: hi=mid
        else: lo,flo=mid,fm
    root=lo+(hi-lo)/2
    return root

out={
 "purpose":"One-at-a-time Swiss apparent-place flag sensitivity after identical AE EQJ-to-ECT time-dependent rotation; all roots use same five-point derivative.",
 "base_flags":"FLG_SWIEPH | FLG_EQUATORIAL | FLG_J2000 | FLG_NOGDEFL",
 "transform":"Same AE Rotation_EQJ_ECT one-second grid for every Swiss variant; matrix interpolation is linear. Grid bounds are checked; extrapolation is forbidden.",
 "time_scale":"UTC converted to TT with swe.utc_to_jd(...)[0].",
 "derivative_steps_minutes":STEPS,"ae_aberration_control": "AE GeoVector(..., true) and GeoVector(..., false) are both evaluated on the same one-second time grid; both are transformed with the same AE EQJ-to-ECT matrix and five-point derivative. Light-time remains enabled in both AE branches.", "events":[]
}
for name,rows in groups.items():
    rows.sort(key=lambda r:r["utc"])
    for row in rows: row["_ts"]=ts(row["utc"])
    center=parse_utc(EVENT_CENTERS[name])
    ev={"name":name,"roots":[],"astronomy_engine_controls":[]}
    for engine in ("AE_ABERRATION_ON","AE_ABERRATION_OFF"):
        rows_out=[]
        for minutes in STEPS:
            root=solve(rows,center,0,minutes,engine)
            rows_out.append({"step_minutes":minutes,
                "root_utc":root.isoformat(timespec="milliseconds") if root else None,
                "offset_from_AE_aberration_on_root_seconds":(root-center).total_seconds() if root else None})
        ev["astronomy_engine_controls"].append({"variant":engine,"by_step":rows_out})
    for label,extra in VARIANTS:
        steps=[]
        for minutes in STEPS:
            root=solve(rows,center,extra,minutes)
            steps.append({"step_minutes":minutes,
                "root_utc":root.isoformat(timespec="milliseconds") if root else None,
                "offset_from_AE_root_seconds":(root-center).total_seconds() if root else None})
        ev["roots"].append({"variant":label,"extra_flag":extra,"by_step":steps})
    # Isolate deflection by comparing the same base flags with/without NOGDEFL.
    defl=[]
    for minutes in STEPS:
        root=solve(rows,center,-1,minutes)
        defl.append({"step_minutes":minutes,
            "root_utc":root.isoformat(timespec="milliseconds") if root else None,
            "offset_from_AE_root_seconds":(root-center).total_seconds() if root else None})
    ev["roots"].append({"variant":"deflection_enabled","extra_flag":-1,"by_step":defl})
    out["events"].append(ev)
print(json.dumps(out,indent=2))
swe.close()
