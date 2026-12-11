#!/usr/bin/env python3
"""Independently validate AE EQJ->ECT rotation against Horizons observer quantity 31."""
import bisect, csv, io, json, math, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://ssd.jpl.nasa.gov/api/horizons.api"
GRID = json.loads(Path("validation-results/ae-ecliptic-rotation-grid.json").read_text())["events"]
AE = json.loads(Path("validation-results/ae-dense-vector-samples.json").read_text())["events"]
ARCSEC = 3600.0
EVENTS = ["July 2027 Neptune station", "December 2027 Neptune station"]

def parse_time(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()

def csv_block(payload):
    result = payload.get("result", "")
    if "$$SOE" not in result or "$$EOE" not in result:
        raise RuntimeError("Horizons returned no ephemeris table: " + json.dumps(payload)[:3000])
    return csv.reader(io.StringIO(result.split("$$SOE", 1)[1].split("$$EOE", 1)[0]))

def request_horizons(times, ephem_type):
    # Keep Horizons TLIST requests small: long lists can intermittently return HTTP 502.
    rows = []
    for offset in range(0, len(times), 12):
        batch = times[offset:offset+12]
        common = {
            "format": "json", "COMMAND": "'899'", "OBJ_DATA": "'NO'",
            "MAKE_EPHEM": "'YES'", "CENTER": "'500@399'",
            "TIME_TYPE": "'UT'", "TLIST_TYPE": "'CAL'",
            "TLIST": " ".join("'" + t.replace("T", " ").replace("Z", "") + "'" for t in batch),
            "CSV_FORMAT": "'YES'", "EXTRA_PREC": "'YES'"
        }
        if ephem_type == "vectors":
            common.update({
                "EPHEM_TYPE": "'VECTORS'", "REF_PLANE": "'FRAME'",
                "REF_SYSTEM": "'ICRF'", "OUT_UNITS": "'AU-D'",
                "VEC_TABLE": "'2'", "VEC_CORR": "'LT+S'",
                "VEC_LABELS": "'NO'", "TIME_DIGITS": "'FRACSEC'"
            })
        else:
            common.update({
                "EPHEM_TYPE": "'OBSERVER'", "QUANTITIES": "'31'",
                "ANG_FORMAT": "'DEG'"
            })
        url = API + "?" + urllib.parse.urlencode(common)
        req = urllib.request.Request(url, headers={"User-Agent": "oz-validation/1.0"})
        last_error = None
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=120) as response:
                    payload = json.loads(response.read().decode("utf-8"))
                break
            except Exception as error:
                last_error = error
                if attempt == 3:
                    raise
                import time
                time.sleep(2 ** attempt)
        batch_rows = []
        for fields in csv_block(payload):
            fields = [x.strip() for x in fields]
            if ephem_type == "vectors":
                if len(fields) < 8:
                    continue
                try:
                    vals = [float(x.replace("D", "E")) for x in fields[2:8]]
                except ValueError:
                    continue
                batch_rows.append({"position": vals[:3], "velocity": vals[3:]})
            else:
                # Quantity 31 emits ecliptic longitude and latitude as the first
                # two numeric angle fields after the calendar timestamp.
                numeric = []
                for value in fields[2:]:
                    try:
                        numeric.append(float(value.replace("D", "E")))
                    except ValueError:
                        continue
                if len(numeric) < 2:
                    continue
                batch_rows.append({"longitude_deg": numeric[0], "latitude_deg": numeric[1]})
        if len(batch_rows) != len(batch):
            raise RuntimeError(f"Horizons {ephem_type} returned {len(batch_rows)} rows for {len(batch)} epochs")
        rows.extend(batch_rows)
    return rows

def matrix_at(rows, stamps, stamp):
    i = bisect.bisect_right(stamps, stamp) - 1
    if i < 0 or i >= len(rows) - 1:
        raise ValueError("Requested epoch outside AE rotation grid")
    f = (stamp - stamps[i]) / (stamps[i+1] - stamps[i])
    a, b = rows[i]["matrix"], rows[i+1]["matrix"]
    return [[a[r][c] * (1-f) + b[r][c] * f for c in range(3)] for r in range(3)]

def rotate_eqj_to_ect(v, m):
    # Astronomy Engine RotateVector convention: multiply by the matrix transpose.
    return [sum(m[j][i] * v[j] for j in range(3)) for i in range(3)]

def lonlat(v):
    return (math.degrees(math.atan2(v[1], v[0])) % 360.0,
            math.degrees(math.atan2(v[2], math.hypot(v[0], v[1]))))

def wrap_deg(x):
    return (x + 180.0) % 360.0 - 180.0

def stats(values):
    return {
        "rms_arcsec": math.sqrt(sum(x*x for x in values) / len(values)),
        "max_abs_arcsec": max(abs(x) for x in values),
        "mean_arcsec": sum(values) / len(values)
    }

output = {
    "purpose": "Independent check of the time-dependent Astronomy Engine EQJ-to-ECT rotation against JPL Horizons observer quantity 31, using Horizons geocentric apparent LT+S ICRF vectors at identical epochs.",
    "horizons_reference": "Observer quantity 31: observer-centered IAU76/80 ecliptic-of-date apparent longitude/latitude; target 899, center 500@399, UT.",
    "vector_input": "Horizons geocentric ICRF vectors, LT+S, same UTC calendar labels, transformed by the interpolated AE Rotation_EQJ_ECT matrix.",
    "limitations": [
        "Horizons quantity 31 is printed to 7 decimal degrees; the coordinate comparison is therefore quantized at about 0.00036 arcsec per coordinate.",
        "ICRF and the AE EQJ realization are closely aligned but not mathematically identical; this leaves a frame-bias contribution at roughly the 0.02 arcsec scale.",
        "This validates the position-frame transformation at the sampled epochs, not its time derivative or station-time accuracy."
    ],
    "events": []
}

for event_name in EVENTS:
    grid = sorted([r for r in GRID if r["event"] == event_name], key=lambda r: r["utc"])
    ae = sorted([r for r in AE if r["event"] == event_name], key=lambda r: r["utc"])
    if len(ae) != 121:
        raise RuntimeError(f"Expected 121 AE samples for {event_name}, got {len(ae)}")
    stamps = [parse_time(r["utc"]) for r in grid]
    times = [r["utc"] for r in ae]
    hvec = request_horizons(times, "vectors")
    q31 = request_horizons(times, "observer")
    residuals = {"horizons_vector_to_q31_longitude": [], "horizons_vector_to_q31_latitude": [],
                 "ae_vector_to_q31_longitude": [], "ae_vector_to_q31_latitude": []}
    sample_rows = []
    for i, row in enumerate(ae):
        ts = parse_time(row["utc"])
        m = matrix_at(grid, stamps, ts)
        h_lon, h_lat = lonlat(rotate_eqj_to_ect(hvec[i]["position"], m))
        a_lon, a_lat = lonlat(rotate_eqj_to_ect(row["vector_eqj"], m))
        q_lon, q_lat = q31[i]["longitude_deg"], q31[i]["latitude_deg"]
        dh_lon = wrap_deg(h_lon - q_lon) * ARCSEC
        da_lon = wrap_deg(a_lon - q_lon) * ARCSEC
        dh_lat = (h_lat - q_lat) * ARCSEC
        da_lat = (a_lat - q_lat) * ARCSEC
        residuals["horizons_vector_to_q31_longitude"].append(dh_lon)
        residuals["horizons_vector_to_q31_latitude"].append(dh_lat)
        residuals["ae_vector_to_q31_longitude"].append(da_lon)
        residuals["ae_vector_to_q31_latitude"].append(da_lat)
        if i in (0, 30, 60, 90, 120):
            sample_rows.append({
                "utc": row["utc"],
                "horizons_vector_transformed_lon_lat_deg": [h_lon, h_lat],
                "horizons_q31_lon_lat_deg": [q_lon, q_lat],
                "horizons_transform_minus_q31_arcsec": [dh_lon, dh_lat],
                "ae_transform_minus_q31_arcsec": [da_lon, da_lat]
            })
    output["events"].append({
        "name": event_name, "sample_count": len(ae),
        "comparison": {key: stats(value) for key, value in residuals.items()},
        "selected_samples": sample_rows
    })

print(json.dumps(output, indent=2))
