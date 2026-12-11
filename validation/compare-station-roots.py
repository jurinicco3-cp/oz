#!/usr/bin/env python3
"""Combine direct Astronomy Engine station roots with DE441-derived SWIEPH roots."""
import json, os, subprocess
from pathlib import Path
import swisseph as swe

ephe=Path(os.environ["SWEPH_PATH"])
ae=json.loads(subprocess.check_output(["node","validation/astronomy-engine-station-roots.js"],text=True))
swe.set_ephe_path(str(ephe))
def utc_jd(s):
    from datetime import datetime
    d=datetime.fromisoformat(s.replace("Z","+00:00"))
    return swe.utc_to_jd(d.year,d.month,d.day,d.hour,d.minute,d.second+d.microsecond/1e6,swe.GREG_CAL)[0]
def state(jd,flag):
    x,ret=swe.calc(jd,swe.NEPTUNE,flag|swe.FLG_SPEED)
    return x,ret
out={"purpose":"Direct AE station-root convergence compared against Swiss Ephemeris DE441-derived SWIEPH analytic longitude speed zero.","events":[]}
for ev in ae["events"]:
    jd=utc_jd(ev["swieph_de441_reference_utc"])
    x,ret=state(jd,swe.FLG_SWIEPH)
    if (ret & 0x7)!=swe.FLG_SWIEPH:
        raise RuntimeError("Unexpected SWIEPH fallback: "+str(ret))
    out["events"].append({
      "name":ev["name"],
      "swieph_reference_utc":ev["swieph_de441_reference_utc"],
      "swieph_speed_at_reference_arcsec_per_hour":x[3]*150,
      "astronomy_engine_direct_roots":ev["solutions"]
    })
out["interpretation_limit"]="Different speed algorithms are compared: AE five-point finite-difference derivative versus Swiss analytic speed. Root differences are diagnostic; do not interpret as pure ephemeris-model error until derivative-step convergence and conventions are checked."
print(json.dumps(out,indent=2))
swe.close()
