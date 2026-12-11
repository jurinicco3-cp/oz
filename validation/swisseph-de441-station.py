#!/usr/bin/env python3
"""Validation-only comparison of Swiss Ephemeris DE441-compressed data and Moshier.

This deliberately does NOT use SEFLG_JPLHOR: that mode requires the original
JPL binary ephemeris file plus the IERS EOP files. The test here isolates a
separate question: how do Swiss Ephemeris' DE441-based compressed planetary
files compare with its Moshier ephemeris for Neptune station times?
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import swisseph as swe

EPHE_DIR = Path(os.environ["SWEPH_PATH"])
PLANET_FILE = EPHE_DIR / "sepl_18.se1"
EVENTS = [
    {
        "name": "2027 Neptune retrograde station",
        "center_utc": datetime(2027, 7, 9, 22, 41, 0, tzinfo=timezone.utc),
        "astrodienst_reference_utc": "2027-07-09T22:41:15Z",
    },
    {
        "name": "2027 Neptune direct station",
        "center_utc": datetime(2027, 12, 15, 9, 6, 0, tzinfo=timezone.utc),
        "astrodienst_reference_utc": "2027-12-15T09:06:21Z",
    },
]


def utc_to_et(dt: datetime) -> float:
    """Convert UTC to TT/ET using Swiss Ephemeris' leap-second handling."""
    seconds = dt.second + dt.microsecond / 1_000_000
    jd_et, _jd_ut1 = swe.utc_to_jd(
        dt.year, dt.month, dt.day, dt.hour, dt.minute, seconds, swe.GREG_CAL
    )
    return jd_et


def state(dt: datetime, ephemeris_flag: int) -> tuple[float, float, int]:
    xx, returned_flags = swe.calc(
        utc_to_et(dt), swe.NEPTUNE, ephemeris_flag | swe.FLG_SPEED
    )
    return xx[3], xx[0], returned_flags  # longitude speed deg/day, longitude deg


def find_station(center: datetime, ephemeris_flag: int) -> dict:
    start = center - timedelta(hours=2)
    stop = center + timedelta(hours=2)
    step = timedelta(minutes=1)

    left = start
    f_left, _lon_left, _ret_left = state(left, ephemeris_flag)
    bracket = None

    while left < stop:
        right = min(left + step, stop)
        f_right, _lon_right, _ret_right = state(right, ephemeris_flag)
        if f_left == 0 or f_left * f_right < 0:
            bracket = (left, right)
            break
        left, f_left = right, f_right

    if bracket is None:
        raise RuntimeError(f"No longitude-speed zero crossing near {center.isoformat()}")

    lo, hi = bracket
    f_lo, _lon, _ret = state(lo, ephemeris_flag)
    for _ in range(60):
        mid = lo + (hi - lo) / 2
        f_mid, _lon, _ret = state(mid, ephemeris_flag)
        if f_mid == 0:
            lo = hi = mid
            break
        if f_lo * f_mid <= 0:
            hi = mid
        else:
            lo, f_lo = mid, f_mid
        if (hi - lo).total_seconds() < 0.001:
            break

    root = lo + (hi - lo) / 2
    speed, longitude, returned_flags = state(root, ephemeris_flag)
    return {
        "root_utc": root.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        "longitude_deg": longitude,
        "longitude_speed_deg_per_day": speed,
        "returned_flags": returned_flags,
    }


def main() -> None:
    if not PLANET_FILE.is_file():
        raise FileNotFoundError(PLANET_FILE)

    swe.set_ephe_path(str(EPHE_DIR))
    # Trigger a SWIEPH calculation first, then inspect the actual file used.
    probe_dt = EVENTS[0]["center_utc"]
    _probe_speed, _probe_lon, probe_flags = state(probe_dt, swe.FLG_SWIEPH)
    file_path, file_start, file_end, denum = swe.get_current_file_data(0)

    if (probe_flags & 0x7) != swe.FLG_SWIEPH:
        raise RuntimeError(
            f"SWIEPH request did not use compressed Swiss ephemeris data; "
            f"returned flags={probe_flags}"
        )
    if Path(file_path).name != PLANET_FILE.name:
        raise RuntimeError(f"Unexpected planetary ephemeris file: {file_path}")
    # The Python binding's get_current_file_data() may report its legacy
    # ephemeris identifier (e.g. 431) even when a newer .se1 data set is used.
    # Record this metadata; do not infer DE441 solely from this integer.

    output = {
        "swisseph_version": swe.version,
        "planetary_file": file_path,
        "library_reported_denum": denum,
        "planetary_file_note": (
            "File is fetched from the official aloistr/swisseph repository. "
            "The repository states its .se1 planet files were rebuilt from "
            "JPL DE441 in April 2026; the binding's denum field is recorded "
            "as returned and is not treated as proof of the source theory."
        ),
        "planetary_file_start_jd": file_start,
        "planetary_file_end_jd": file_end,
        "coordinate_convention": (
            "Swiss Ephemeris default geocentric apparent tropical ecliptic; "
            "not Horizons JPLHOR"
        ),
        "time_conversion": "UTC -> TT using swe.utc_to_jd; roots solved in UTC",
        "events": [],
    }

    for event in EVENTS:
        swieph = find_station(event["center_utc"], swe.FLG_SWIEPH)
        if (swieph["returned_flags"] & 0x7) != swe.FLG_SWIEPH:
            raise RuntimeError(
                f"SWIEPH fell back during station solve: {swieph['returned_flags']}"
            )
        moshier = find_station(event["center_utc"], swe.FLG_MOSEPH)
        root_s = datetime.fromisoformat(swieph["root_utc"].replace("Z", "+00:00"))
        moshier_s = datetime.fromisoformat(moshier["root_utc"].replace("Z", "+00:00"))
        output["events"].append(
            {
                "name": event["name"],
                "astrodienst_reference_utc": event["astrodienst_reference_utc"],
                "swieph_de441": swieph,
                "moshier": moshier,
                "swieph_minus_moshier_seconds": (root_s - moshier_s).total_seconds(),
            }
        )

    print(json.dumps(output, indent=2, ensure_ascii=False))
    swe.close()


if __name__ == "__main__":
    main()
