#!/usr/bin/env python3
"""Compare AE and Swiss EQJ vectors after the identical AE ECT rotation.

Both engines use the same one-second sampled/interpolated rotation matrix and
the same five-point numerical longitude derivative. Swiss UTC instants are
converted to TT correctly: pyswisseph.utc_to_jd() returns (JD_ET, JD_UT1),
so calc() must receive element [0], not [1].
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

def parse_utc(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00"))

def timestamp(value):
    return parse_utc(value).timestamp()

def tt_jd(dt):
    # pyswisseph returns (JD_ET/TT, JD_UT1).
    return swe.utc_to_jd(
        dt.year, dt.month, dt.day, dt.hour, dt.minute,
        dt.second + dt.microsecond / 1e6, swe.GREG_CAL
    )[0]

def swiss_vector(dt):
    x, ret = swe.calc(
        tt_jd(dt), swe.NEPTUNE,
        swe.FLG_SWIEPH | swe.FLG_EQUATORIAL | swe.FLG_J2000 | swe.FLG_NOGDEFL
    )
    if (ret & 7) != swe.FLG_SWIEPH:
        raise RuntimeError(f"Swiss fallback flags {ret}")
    a, d, r = map(math.radians, (x[0], x[1], 0.0))
    r = x[2]
    return [r * math.cos(d) * math.cos(a),
            r * math.cos(d) * math.sin(a),
            r * math.sin(d)]

def interpolate(rows, ts, field):
    lo, hi = 0, len(rows) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if rows[mid]["_ts"] <= ts:
            lo = mid
        else:
            hi = mid
    f = (ts - rows[lo]["_ts"]) / (rows[hi]["_ts"] - rows[lo]["_ts"])
    a, b = rows[lo][field], rows[hi][field]
    return [a[i] * (1 - f) + b[i] * f for i in range(len(a))]

def matrix_at(rows, ts):
    lo, hi = 0, len(rows) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if rows[mid]["_ts"] <= ts:
            lo = mid
        else:
            hi = mid
    f = (ts - rows[lo]["_ts"]) / (rows[hi]["_ts"] - rows[lo]["_ts"])
    return [[rows[lo]["matrix"][i][j] * (1 - f) +
             rows[hi]["matrix"][i][j] * f for j in range(3)] for i in range(3)]

def transformed(rows, dt, engine):
    ts = dt.timestamp()
    if engine == "AE":
        v = interpolate(rows, ts, "ae_vector_eqj")
    else:
        v = swiss_vector(dt)
    m = matrix_at(rows, ts)
    # AE RotateVector uses a column-vector transform (transpose of stored layout).
    return [sum(m[j][i] * v[j] for j in range(3)) for i in range(3)]

def longitude(rows, dt, engine):
    x, y, _z = transformed(rows, dt, engine)
    return math.atan2(y, x)

def angle_delta(a, b):
    return math.atan2(math.sin(a - b), math.cos(a - b))

def speed(rows, dt, engine, step_minutes):
    h = timedelta(minutes=step_minutes)
    center = longitude(rows, dt, engine)
    vals = [angle_delta(longitude(rows, dt + k*h, engine), center)
            for k in (-2, -1, 1, 2)]
    return (vals[0] - 8*vals[1] + 8*vals[2] - vals[3]) / (
        12 * (step_minutes / 1440.0)
    )

def solve(rows, engine, center, step_minutes):
    start, stop = center - timedelta(hours=3), center + timedelta(hours=3)
    step = timedelta(minutes=5)
    left = start
    f_left = speed(rows, left, engine, step_minutes)
    bracket = None
    while left < stop:
        right = min(left + step, stop)
        f_right = speed(rows, right, engine, step_minutes)
        if f_left * f_right <= 0:
            bracket = (left, right)
            break
        left, f_left = right, f_right
    if bracket is None:
        raise RuntimeError(f"No {engine} station root for {center.isoformat()} / {step_minutes}m")
    lo, hi = bracket
    flo = speed(rows, lo, engine, step_minutes)
    while (hi - lo).total_seconds() > 0.01:
        mid = lo + (hi - lo) / 2
        fm = speed(rows, mid, engine, step_minutes)
        if flo * fm <= 0:
            hi = mid
        else:
            lo, flo = mid, fm
    root = lo + (hi - lo) / 2
    return {
        "root_utc": root.isoformat(timespec="milliseconds"),
        "speed_arcsec_per_hour": speed(rows, root, engine, step_minutes) * 180/math.pi * 3600/24,
        "bracket_width_seconds": (hi-lo).total_seconds()
    }

out = {
    "purpose": "Matched-frame, matched-vector-derivative comparison: AE and Swiss apparent geocentric EQJ Neptune vectors are both transformed by the same one-second AE Rotation_EQJ_ECT grid and differentiated with the same five-point stencil.",
    "time_scale": "Swiss UTC -> TT using swe.utc_to_jd(...)[0] (JD_ET); [1] is JD_UT1 and must not be passed to swe.calc.",
    "rotation_interpolation": "Linear interpolation of the one-second AE matrix grid.",
    "vector_interpolation": "AE EQJ vector linearly interpolated from the same one-second grid; Swiss EQJ vector evaluated directly at each TT instant.",
    "derivative_steps_minutes": [0.5, 1, 2, 5, 10, 15],
    "events": []
}
for name, rows in groups.items():
    rows.sort(key=lambda r: r["utc"])
    for row in rows:
        row["_ts"] = timestamp(row["utc"])
    center = parse_utc(rows[len(rows)//2]["utc"])
    event = {"name": name, "matrix_grid_step_seconds": 1, "roots": {}}
    for engine in ("AE", "SWIEPH_DE441"):
        solutions = []
        for step_minutes in out["derivative_steps_minutes"]:
            result = solve(rows, engine, center, step_minutes)
            result["derivative_step_minutes"] = step_minutes
            if engine == "AE":
                result["offset_from_ae_direct_reference_seconds"] = (
                    parse_utc(result["root_utc"]) - center
                ).total_seconds()
            solutions.append(result)
        event["roots"][engine] = solutions
    event["swieph_minus_ae_seconds_by_step"] = [
        {
            "derivative_step_minutes": step,
            "difference_seconds": (
                parse_utc(event["roots"]["SWIEPH_DE441"][i]["root_utc"]) -
                parse_utc(event["roots"]["AE"][i]["root_utc"])
            ).total_seconds()
        }
        for i, step in enumerate(out["derivative_steps_minutes"])
    ]
    out["events"].append(event)

print(json.dumps(out, indent=2))
swe.close()
