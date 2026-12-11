#!/usr/bin/env python3
"""Compare AE and Swiss Neptune EQJ states with independent JPL Horizons vectors."""
import csv, io, json, math, urllib.parse, urllib.request
from pathlib import Path

API = "https://ssd.jpl.nasa.gov/api/horizons.api"
INPUT = Path("validation-results/eqj-vector-comparison.json")
OUTPUT = {
    "purpose": "Independent JPL Horizons geocentric Neptune vector reference in ICRF, compared at the exact sample instants against AE, Swiss SWIEPH and Swiss Moshier. Horizons LT+S is paired with aberration-on branches; LT is paired with aberration-off branches.",
    "target": "Neptune center (Horizons COMMAND=899)",
    "observer": "Earth geocenter (CENTER=500@399)",
    "frame": "REF_PLANE=FRAME, REF_SYSTEM=ICRF",
    "time_scale": "TIME_TYPE=UT; requested instants are the same UTC calendar labels used by the validation sample. UT-vs-UTC offset is below one second and is stated as a remaining time-scale limitation.",
    "units": "AU and AU/day",
    "events": []
}

def fetch_horizons(times, correction):
    params = {
        "format": "json",
        "COMMAND": "'899'",
        "OBJ_DATA": "'NO'",
        "MAKE_EPHEM": "'YES'",
        "EPHEM_TYPE": "'VECTORS'",
        "CENTER": "'500@399'",
        "TIME_TYPE": "'UT'",
        "TLIST_TYPE": "'CAL'",
        "TLIST": " ".join("'" + t + "'" for t in times),
        "REF_PLANE": "'FRAME'",
        "REF_SYSTEM": "'ICRF'",
        "OUT_UNITS": "'AU-D'",
        "VEC_TABLE": "'2'",
        "VEC_CORR": "'" + correction + "'",
        "VEC_LABELS": "'NO'",
        "CSV_FORMAT": "'YES'",
        "TIME_DIGITS": "'FRACSEC'",
    }
    url = API + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": "oz-validation/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response:
        payload = json.loads(response.read().decode("utf-8"))
    result = payload.get("result", "")
    if "$$SOE" not in result or "$$EOE" not in result:
        raise RuntimeError("Horizons returned no vector table: " + json.dumps(payload)[:4000])
    block = result.split("$$SOE", 1)[1].split("$$EOE", 1)[0]
    rows = []
    for fields in csv.reader(io.StringIO(block)):
        fields = [x.strip() for x in fields]
        if len(fields) < 8:
            continue
        try:
            jd = float(fields[0])
            values = [float(x.replace("D", "E")) for x in fields[2:8]]
        except (ValueError, IndexError):
            continue
        rows.append({"jd_ut": jd, "date": fields[1],
                     "position_au": values[:3], "velocity_au_per_day": values[3:]})
    if len(rows) != len(times):
        raise RuntimeError(f"Horizons returned {len(rows)} vectors for {len(times)} requested times. Table excerpt: {block[:3000]}")
    return rows

def dot(a,b): return sum(x*y for x,y in zip(a,b))
def norm(a): return math.sqrt(dot(a,a))
def angle_arcsec(a,b):
    c=max(-1.0,min(1.0,dot(a,b)/(norm(a)*norm(b))))
    return math.degrees(math.acos(c))*3600.0
def tangent_arcsec(base,delta):
    u=[x/norm(base) for x in base]
    radial=dot(delta,u)
    tang=[delta[i]-radial*u[i] for i in range(3)]
    return norm(tang)/norm(base)*206264.806

source=json.loads(INPUT.read_text())
samples=[]
for ev in source["events"]:
    for row in ev["samples"]:
        samples.append((ev["name"], row))
times=[row["utc"].replace("T"," ").replace("Z","") for _,row in samples]
h_lt_s=fetch_horizons(times,"LT+S")
h_lt=fetch_horizons(times,"LT")
for idx,(event_name,row) in enumerate(samples):
    branch=row["branch"]
    ae_p=row["ae_position_au"]
    ae_v=row["ae_velocity_au_per_day"]
    swiss=row["swiss"]
    moshier=row["moshier"]
    if branch == "AE_aberration_true":
        h=h_lt_s[idx]
        correction="LT+S"
        swiss_key="swiss"
    else:
        h=h_lt[idx]
        correction="LT"
        swiss_key="swiss"
    hp=h["position_au"]
    hv=h["velocity_au_per_day"]
    sv=swiss["position_au"]
    mv=moshier["position_au"]
    sfd=next(x["velocity_fd_au_per_day"] for x in swiss["finite_difference_convergence"] if x["step_minutes"]==15)
    mfd=next(x["velocity_fd_au_per_day"] for x in moshier["finite_difference_convergence"] if x["step_minutes"]==15)
    OUTPUT["events"].append({
        "event":event_name,"utc_requested":row["utc"],"horizons_date":h["date"],
        "aberration_branch":branch,"horizons_vector_correction":correction,
        "horizons_jd_ut":h["jd_ut"],"horizons_position_au":hp,"horizons_velocity_au_per_day":hv,
        "ae_vs_horizons_position_angle_arcsec":angle_arcsec(ae_p,hp),
        "ae_vs_horizons_tangent_position_arcsec":tangent_arcsec(hp,[ae_p[i]-hp[i] for i in range(3)]),
        "swieph_vs_horizons_position_angle_arcsec":angle_arcsec(sv,hp),
        "swieph_vs_horizons_tangent_position_arcsec":tangent_arcsec(hp,[sv[i]-hp[i] for i in range(3)]),
        "moshier_vs_horizons_position_angle_arcsec":angle_arcsec(mv,hp),
        "moshier_vs_horizons_tangent_position_arcsec":tangent_arcsec(hp,[mv[i]-hp[i] for i in range(3)]),
        "ae_vs_horizons_tangent_velocity_arcsec_per_hour":tangent_arcsec(hp,[ae_v[i]-hv[i] for i in range(3)])/24,
        "swieph_fd_vs_horizons_tangent_velocity_arcsec_per_hour":tangent_arcsec(hp,[sfd[i]-hv[i] for i in range(3)])/24,
        "moshier_fd_vs_horizons_tangent_velocity_arcsec_per_hour":tangent_arcsec(hp,[mfd[i]-hv[i] for i in range(3)])/24
    })
print(json.dumps(OUTPUT,indent=2))
