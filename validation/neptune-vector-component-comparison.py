#!/usr/bin/env python3
"""Component-wise common-frame Neptune vector comparison: Horizons, Swiss, and AE.

All position vectors are geocentric apparent Neptune-center vectors at the same
121 epochs. Each is transformed by the same interpolated AE EQJ->ECT matrix.
Component velocities are then differentiated from those transformed positions
with the same five-point stencil; Horizons' native VECTORS velocity columns are
retained only as metadata and are not mixed into this derivative comparison.
"""
import csv
import io
import json
import math
import os
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import swisseph as swe

API = "https://ssd.jpl.nasa.gov/api/horizons.api"
GRID_PATH = Path("validation-results/ae-ecliptic-rotation-grid.json")
AE_PATH = Path("validation-results/ae-dense-vector-samples.json")
ARCSEC_PER_RAD = 206264.80624709636
COMPONENTS = ("x", "y", "z")
EVENTS = ("July 2027 Neptune station", "December 2027 Neptune station")

swe.set_ephe_path(os.environ["SWEPH_PATH"])


def parse_utc(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def stamp(value):
    return parse_utc(value).timestamp()


def tt_jd(dt):
    return swe.utc_to_jd(
        dt.year, dt.month, dt.day, dt.hour, dt.minute,
        dt.second + dt.microsecond / 1e6, swe.GREG_CAL
    )[0]


def swiss_eqj(dt):
    flags = (swe.FLG_SWIEPH | swe.FLG_EQUATORIAL |
             swe.FLG_J2000 | swe.FLG_NOGDEFL)
    values, returned = swe.calc(tt_jd(dt), swe.NEPTUNE, flags)
    if (returned & 7) != swe.FLG_SWIEPH:
        raise RuntimeError(f"Swiss SWIEPH fallback at {dt.isoformat()}: {returned}")
    ra, dec, distance = values[:3]
    ra, dec = math.radians(ra), math.radians(dec)
    return [
        distance * math.cos(dec) * math.cos(ra),
        distance * math.cos(dec) * math.sin(ra),
        distance * math.sin(dec),
    ]


def fetch_horizons(times):
    output = []
    for offset in range(0, len(times), 12):
        batch = times[offset:offset + 12]
        params = {
            "format": "json",
            "COMMAND": "'899'",
            "OBJ_DATA": "'NO'",
            "MAKE_EPHEM": "'YES'",
            "EPHEM_TYPE": "'VECTORS'",
            "CENTER": "'500@399'",
            "TIME_TYPE": "'UT'",
            "TLIST_TYPE": "'CAL'",
            "TLIST": " ".join("'" + t.replace("T", " ").replace("Z", "") + "'" for t in batch),
            "REF_PLANE": "'FRAME'",
            "REF_SYSTEM": "'ICRF'",
            "OUT_UNITS": "'AU-D'",
            "VEC_TABLE": "'2'",
            "VEC_CORR": "'LT+S'",
            "VEC_LABELS": "'NO'",
            "CSV_FORMAT": "'YES'",
            "TIME_DIGITS": "'FRACSEC'",
        }
        url = API + "?" + urllib.parse.urlencode(params)
        request = urllib.request.Request(url, headers={"User-Agent": "oz-validation/1.0"})
        with urllib.request.urlopen(request, timeout=120) as response:
            payload = json.loads(response.read().decode("utf-8"))
        result = payload.get("result", "")
        if "$$SOE" not in result or "$$EOE" not in result:
            raise RuntimeError("Horizons returned no vector table: " + json.dumps(payload)[:2500])
        rows = []
        for fields in csv.reader(io.StringIO(result.split("$$SOE", 1)[1].split("$$EOE", 1)[0])):
            fields = [field.strip() for field in fields]
            if len(fields) < 8:
                continue
            try:
                values = [float(v.replace("D", "E")) for v in fields[2:8]]
            except ValueError:
                continue
            rows.append({
                "date": fields[1],
                "position_eqj_like_icrf_au": values[:3],
                "native_velocity_icrf_au_per_day": values[3:],
            })
        if len(rows) != len(batch):
            raise RuntimeError(f"Horizons returned {len(rows)} rows for {len(batch)} requested epochs")
        output.extend(rows)
    return output


def interpolate_matrix(rows, when):
    t = stamp(when)
    if t < rows[0]["_ts"] or t > rows[-1]["_ts"]:
        raise ValueError("Rotation matrix extrapolation is forbidden")
    lo, hi = 0, len(rows) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if rows[mid]["_ts"] <= t:
            lo = mid
        else:
            hi = mid
    fraction = (t - rows[lo]["_ts"]) / (rows[hi]["_ts"] - rows[lo]["_ts"])
    a, b = rows[lo]["matrix"], rows[hi]["matrix"]
    return [[a[i][j] * (1 - fraction) + b[i][j] * fraction
             for j in range(3)] for i in range(3)]


def rotate(v, matrix):
    # Same column-vector convention as Astronomy Engine RotateVector.
    return [sum(matrix[j][i] * v[j] for j in range(3)) for i in range(3)]


def five_point_derivative(vectors, stamps):
    result = []
    for i in range(2, len(vectors) - 2):
        h_days = (stamps[i + 1] - stamps[i]) / 86400.0
        components = []
        for axis in range(3):
            p2, p1, n1, n2 = (vectors[i - 2][axis], vectors[i - 1][axis],
                              vectors[i + 1][axis], vectors[i + 2][axis])
            components.append((p2 - 8 * p1 + 8 * n1 - n2) / (12 * h_days))
        result.append(components)
    return result


def summarize(vectors):
    summary = {}
    for axis, name in enumerate(COMPONENTS):
        values = [row[axis] for row in vectors]
        summary[name] = {
            "mean": sum(values) / len(values),
            "rms": math.sqrt(sum(v * v for v in values) / len(values)),
            "max_abs": max(abs(v) for v in values),
        }
    summary["vector_rms"] = math.sqrt(
        sum(sum(v * v for v in row) for row in vectors) / len(vectors)
    )
    return summary


def main():
    grid = json.loads(GRID_PATH.read_text())["events"]
    ae_events = json.loads(AE_PATH.read_text())["events"]
    result = {
        "purpose": "X/Y/Z component residuals for geocentric apparent Neptune vectors on identical epochs, after the same AE EQJ-to-ECT transform. Position-derived velocity components use an identical five-point stencil.",
        "target": "Neptune center 899; observer Earth geocenter 500@399",
        "horizons": "ICRF VECTORS, LT+S, AU and AU/day, TIME_TYPE=UT",
        "swiss": "SWIEPH sepl_18.se1, geocentric apparent EQJ vector, UTC converted to TT with utc_to_jd()[0]",
        "astronomy_engine": "GeoVector(Neptune, time, true), geocentric apparent EQJ vector",
        "common_frame": "All position vectors transformed with the same interpolated AE Rotation_EQJ_ECT matrix; no matrix extrapolation.",
        "velocity_method": "Five-point central derivative of the transformed position vectors; Horizons native velocity columns are recorded as metadata only because their apparent-rate convention is not assumed to equal the derivative of the sampled position series.",
        "component_units": "AU for position; AU/day for position-derived velocity",
        "events": [],
    }
    for name in EVENTS:
        ae_rows = sorted([r for r in ae_events if r["event"] == name], key=lambda r: r["utc"])
        matrix_rows = sorted([r for r in grid if r["event"] == name], key=lambda r: r["utc"])
        if len(ae_rows) != 121:
            raise RuntimeError(f"Expected 121 AE epochs for {name}, got {len(ae_rows)}")
        for row in matrix_rows:
            row["_ts"] = stamp(row["utc"])
        times = [r["utc"] for r in ae_rows]
        stamps = [stamp(t) for t in times]
        horizons_rows = fetch_horizons(times)
        if len(horizons_rows) != len(ae_rows):
            raise RuntimeError("Horizons/AE sample count mismatch")

        transformed = {"Horizons": [], "Swiss_SWIEPH": [], "Astronomy_Engine": []}
        native_horizons_velocity = []
        for i, ae_row in enumerate(ae_rows):
            dt = parse_utc(ae_row["utc"])
            matrix = interpolate_matrix(matrix_rows, ae_row["utc"])
            hvec = horizons_rows[i]["position_eqj_like_icrf_au"]
            svec = swiss_eqj(dt)
            avec = ae_row["vector_eqj"]
            transformed["Horizons"].append(rotate(hvec, matrix))
            transformed["Swiss_SWIEPH"].append(rotate(svec, matrix))
            transformed["Astronomy_Engine"].append(rotate(avec, matrix))
            native_horizons_velocity.append(horizons_rows[i]["native_velocity_icrf_au_per_day"])

        positions = {}
        for engine, vectors in transformed.items():
            positions[engine] = vectors
        derivatives = {
            engine: five_point_derivative(vectors, stamps)
            for engine, vectors in transformed.items()
        }
        residuals = {}
        for engine in ("Swiss_SWIEPH", "Astronomy_Engine"):
            position_delta = [
                [positions[engine][i][j] - positions["Horizons"][i][j] for j in range(3)]
                for i in range(121)
            ]
            velocity_delta = [
                [derivatives[engine][i][j] - derivatives["Horizons"][i][j] for j in range(len(COMPONENTS))]
                for i in range(len(derivatives[engine]))
            ]
            residuals[engine] = {
                "position_components_minus_horizons_au": summarize(position_delta),
                "position_angular_tangent_rms_arcsec": (
                    summarize(position_delta)["vector_rms"] /
                    (sum(math.sqrt(sum(x*x for x in v)) for v in positions["Horizons"]) / len(positions["Horizons"])) *
                    ARCSEC_PER_RAD
                ),
                "position_derived_velocity_components_minus_horizons_au_per_day": summarize(velocity_delta),
            }
        mid = 60
        result["events"].append({
            "name": name,
            "sample_count": len(times),
            "epoch_step_seconds": round(stamps[1] - stamps[0], 6),
            "position_component_residuals": residuals,
            "selected_center_epoch": {
                "utc": times[mid],
                "horizons_xyz_au": positions["Horizons"][mid],
                "swiss_xyz_au": positions["Swiss_SWIEPH"][mid],
                "astronomy_engine_xyz_au": positions["Astronomy_Engine"][mid],
                "horizons_native_velocity_icrf_au_per_day_metadata_only": native_horizons_velocity[mid],
            },
        })
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
