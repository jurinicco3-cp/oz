# Swiss Ephemeris DE441-compressed station comparison — 2026-12-11

## Purpose

Create an isolated, reproducible test comparing Neptune's 2027 station times from Swiss Ephemeris' compressed planetary files with Moshier. This is a validation experiment only; no production astrology-engine code is changed.

## Verified source and data facts

- Swiss Ephemeris upstream repository `aloistr/swisseph` states in its README (updated 2026-04-14) that all planetary and asteroid `.se1` data files were rebuilt from JPL DE441 on 2026-04-14.
- The upstream repository's `ephe/sepl_18.se1` file is 864,591 bytes. It is the compressed Swiss Ephemeris planetary data file used by the validation workflow.
- This compressed `.se1` data is derived from DE441, but it is **not the original JPL binary `de441.eph`**. It must not be described as a direct run against the original JPL binary.
- Swiss Ephemeris source `swephlib.h` documents that `SEFLG_JPLHOR` requires both `eop_1962_today.txt` and `eop_finals.txt` in the ephemeris path. The first is the IERS EOP 14 C04 IAU1980 series; the second is USNO `finals.all` renamed as specified.
- Swiss Ephemeris source `sweph.c` confirms that `SEFLG_JPLHOR` is only active with `SEFLG_JPLEPH`. If the EOP files are absent or invalid, the library falls back to `SEFLG_JPLHOR_APPROX`. If the JPL binary ephemeris is absent and Moshier is used, the JPLHOR flags are ignored.
- Swiss Ephemeris source `swephlib.c` shows that its EOP interpolation clamps dates beyond the final available record to the last value. This is relevant to Horizons' documented future-date hold behavior, but does not by itself prove that the Swiss and Horizons files contain identical final values.

## Local environment diagnostic

The local Python environment has pyswisseph 2.10.03, but no `de441.eph`, `de440.eph`, `eop_1962_today.txt`, or `eop_finals.txt` was found in the searched data directories.

A direct test with `SEFLG_JPLEPH | SEFLG_JPLHOR | SEFLG_SPEED` returned flags `524548`, which indicate Moshier plus the approximate Horizons mode, not JPL ephemeris plus exact JPLHOR. Therefore the earlier local JPLHOR trial is **not** a DE441/JPLHOR calculation and cannot be used as an independent Horizons reproduction.

The upstream Swiss Ephemeris source repository can be inspected at:
- https://github.com/aloistr/swisseph
- https://github.com/aloistr/swisseph/blob/master/readme.md
- https://github.com/aloistr/swisseph/blob/master/swephlib.h
- https://github.com/aloistr/swisseph/blob/master/sweph.c
- https://github.com/aloistr/swisseph/blob/master/swephlib.c

## Validation branch assets

Branch: `validation/swisseph-de441-station`

- `validation/swisseph-de441-station.py`: checks that the compressed Swiss ephemeris file was actually used (fails on fallback), then solves both 2027 Neptune station roots using SWIEPH and Moshier.
- `.github/workflows/swisseph-neptune-station.yml`: manually dispatched GitHub Actions workflow. It installs pyswisseph 2.10.03, downloads the upstream `sepl_18.se1` file, runs the script, and uploads a JSON artifact.

The workflow has been committed but has **not yet been run**. Its output must be inspected before drawing conclusions. The result will compare DE441-derived compressed SWIEPH against Moshier, not the exact JPL Horizons JPLHOR mode.

## Exact JPLHOR requirements

To run a true Swiss Ephemeris JPLHOR comparison, all of the following are needed:

1. Original JPL binary ephemeris `de441.eph` (or another explicitly chosen JPL binary ephemeris).
2. `eop_1962_today.txt` in the IERS EOP 14 C04 IAU1980 format.
3. `eop_finals.txt` in the USNO `finals.all` format, renamed as documented.
4. A calculation using `SEFLG_JPLEPH | SEFLG_JPLHOR | SEFLG_SPEED`, with returned flags checked to confirm neither fallback occurred.

The public JPL EOP2 archive file previously identified is not assumed to be interchangeable with either the Horizons internal EOP file or the IERS/USNO files expected by Swiss Ephemeris.

## Next steps

1. Run the manual workflow on this branch and inspect its JSON artifact. Confirm SWIEPH was actually used for both station solves.
2. Compare the two station roots and same-time longitude/speed values with the previously recorded Moshier and Astrodienst references.
3. If the DE441-derived SWIEPH result is informative, acquire the original JPL DE441 binary and the two required IERS/USNO EOP files, then test exact JPLHOR separately.
4. Only after the exact JPLHOR returned flags and source files are verified should the result be compared as a JPL Horizons reproduction.
5. Do not modify the production station detector based on this preliminary comparison.

## Status

- Production code: unchanged.
- Main branch: unchanged by this experiment.
- Validation branch: created; script and manual workflow committed.
- Workflow execution: pending.
- One-minute station-time accuracy: not yet validated.
