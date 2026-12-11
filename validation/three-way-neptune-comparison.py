#!/usr/bin/env python3
"""Same-instant Neptune comparison: Swiss SWIEPH, Moshier, and vendored Astronomy Engine."""
import json, os, subprocess
from pathlib import Path
from datetime import datetime, timedelta, timezone
import swisseph as swe

EPHE = Path(os.environ["SWEPH_PATH"])
JS_RESULT = json.loads(subprocess.check_output(["node","validation/astronomy-engine-samples.js"], text=True))
def utc_to_et(dt):
    jd_et, _ = swe.utc_to_jd(dt.year,dt.month,dt.day,dt.hour,dt.minute,dt.second+dt.microsecond/1e6,swe.GREG_CAL)
    return jd_et
def wrapdiff(a,b): return (a-b+180.0)%360.0-180.0
def swiss_state(dt, flag):
    xx, ret = swe.calc(utc_to_et(dt), swe.NEPTUNE, flag | swe.FLG_SPEED)
    return {"longitude_deg":xx[0],"latitude_deg":xx[1],"longitude_speed_deg_per_day":xx[3],"returned_flags":ret}
def dtparse(s): return datetime.fromisoformat(s.replace("Z","+00:00"))
swe.set_ephe_path(str(EPHE))
events=[]
for ev in JS_RESULT["events"]:
    samples=[]
    for ae in ev["samples"]:
        dt=dtparse(ae["utc"])
        sw=swiss_state(dt,swe.FLG_SWIEPH)
        mo=swiss_state(dt,swe.FLG_MOSEPH)
        if (sw["returned_flags"] & 0x7) != swe.FLG_SWIEPH:
            raise RuntimeError(f"SWIEPH fallback at {ae['utc']}: {sw['returned_flags']}")
        samples.append({
          "utc":ae["utc"],
          "astronomy_engine":ae,
          "swieph_de441":sw,
          "moshier":mo,
          "longitude_difference_arcsec":{
            "swieph_minus_astronomy_engine":wrapdiff(sw["longitude_deg"],ae["longitude_deg"])*3600,
            "moshier_minus_astronomy_engine":wrapdiff(mo["longitude_deg"],ae["longitude_deg"])*3600,
            "swieph_minus_moshier":wrapdiff(sw["longitude_deg"],mo["longitude_deg"])*3600
          },
          "speed_difference_arcsec_per_hour":{
            "swieph_minus_astronomy_engine":(sw["longitude_speed_deg_per_day"]-ae["longitude_speed_deg_per_day"])*150,
            "moshier_minus_astronomy_engine":(mo["longitude_speed_deg_per_day"]-ae["longitude_speed_deg_per_day"])*150,
            "swieph_minus_moshier":(sw["longitude_speed_deg_per_day"]-mo["longitude_speed_deg_per_day"])*150
          }
        })
    events.append({"name":ev["name"],"samples":samples})
out={
 "purpose":"Same UTC instants, geocentric Neptune ecliptic longitude/latitude and longitude speed.",
 "swiss_convention":"Swiss Ephemeris default geocentric apparent tropical ecliptic; SWIEPH uses sepl_18.se1, Moshier uses built-in model.",
 "astronomy_engine_convention":"Repository's vendored Astronomy Engine bundle through existing PositionCalculator: GeoVector(body,time,true) then Ecliptic; speed estimated by five-point finite difference at +/-1h,+/-2h.",
 "important_limit":"These implementations may use different apparent-place and ecliptic-of-date conventions. Differences are diagnostic, not proof of which implementation is correct. This is not Horizons JPLHOR.",
 "astronomy_engine_expected_sha256":"d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e",
 "events":events
}
print(json.dumps(out,indent=2))
swe.close()
