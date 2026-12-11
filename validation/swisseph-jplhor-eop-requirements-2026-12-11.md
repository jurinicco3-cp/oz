# Swiss Ephemeris DE441 / JPLHOR validation route — 2026-12-11

## Purpose

Continue the 2027 Neptune station-time investigation without changing production astronomy code. Separate three questions that must not be conflated:

1. What station roots does Swiss Ephemeris calculate with Moshier?
2. What station roots does Swiss Ephemeris calculate with its compressed planetary ephemeris files derived from JPL DE441?
3. What additional changes occur when Swiss Ephemeris' JPL Horizons reproduction mode (SEFLG_JPLHOR) is genuinely enabled with the required JPL binary ephemeris and EOP files?

## Source inspection: Swiss Ephemeris JPLHOR requirements

The official Swiss Ephemeris source repository was inspected at commit `e28c26536716e03c4530c93d08996e8d1fbb6a23`.

Its `swephlib.h` documentation says that reproducing JPL Horizons with `SEFLG_JPLHOR` requires two IAU1980 EOP files in the ephemeris path:

- IERS EOP C04 IAU1980 series, saved as `eop_1962_today.txt`
- USNO `finals.all`, saved as `eop_finals.txt`

The documented C04 download is:
`https://datacenter.iers.org/data/latestVersion/EOP_14_C04_IAU1980_one_file_1962-now.txt`

The documented finals source is:
`https://maia.usno.navy.mil/ser7/finals.all`

The source loader reads dPsi/dEpsilon from the C04 file, then appends daily finals data (Bulletin B columns when present, otherwise Bulletin A columns). The implementation's Bessel interpolation clamps to the first/last available table value outside its range. Thus for a date later than the last available EOP/finals row, the terminal dPsi/dEpsilon values are held constant by this implementation. This is consistent with the behavior needed to investigate future Horizons dates, but the Swiss Ephemeris input series must not be assumed identical to the exact historical Horizons internal EOP file.

The official source also documents that `SEFLG_JPLHOR` is a JPL-ephemeris-only comparison mode. If a JPL binary ephemeris is not active, the flag is ignored. If the required EOP files are missing or corrupt, it falls back to `SEFLG_JPLHOR_APPROX`. Therefore a returned flag set must always be recorded; requesting JPLHOR does not prove that JPLHOR actually ran.

## Compressed DE441 planetary files

The official `aloistr/swisseph` repository README, updated 2026-04-14, states that all compressed `.se1` planet and asteroid files were rebuilt from JPL DE441 on 2026-04-14. The planetary file `ephe/sepl_18.se1` is available in that repository and covers the 2027 test epochs.

This is a practical independent comparison path for the planetary theory: use the DE441-derived compressed SWIEPH files and compare against Moshier. It is **not** the same as activating `SEFLG_JPLHOR`, because JPLHOR additionally requires the original JPL binary ephemeris file and the IAU1980 EOP files. The compressed DE441 SWIEPH run is useful, but it should be labelled as such.

Official file source:
`https://github.com/aloistr/swisseph/tree/master/ephe`

## Local environment diagnostic

The available local Python binding is pyswisseph 2.10.03. The environment contains no Swiss Ephemeris planetary `.se1` file, no JPL binary `.eph` file, and no required EOP files.

A direct request using `SEFLG_JPLEPH | SEFLG_JPLHOR | SEFLG_SPEED` returned flags `524548`, which identify a Moshier fallback with the JPLHOR approximation flag, not a DE441/JPLHOR result. Adding `SEFLG_ICRS` returned `655620`, still a fallback and not proof of JPL ephemeris use. These trial outputs are explicitly excluded from DE441/JPLHOR validation.

A Moshier-only diagnostic using explicit UTC-to-TT conversion and speed-zero root finding gave approximately:

- 2027-07-09 22:41:01.62 UTC
- 2027-12-15 09:06:20.43 UTC

These are local diagnostic results, not a new authoritative reference and not DE441 results. They are close to the previously recorded Moshier values and Astrodienst reference values, but must not be presented as the missing JPLHOR test.

## Reproducible CI test prepared

A separate branch was created:

`validation/swisseph-de441-station`

It contains:

- `validation/swisseph-de441-station.py`: calculates Neptune longitude-speed zero crossings for the July and December 2027 events using SWIEPH and Moshier, checks that the requested SWIEPH calculations do not silently fall back, records returned flags, and records the ephemeris file metadata.
- `.github/workflows/swisseph-neptune-station.yml`: a manually dispatched GitHub Actions workflow that installs pyswisseph 2.10.03, downloads the official `sepl_18.se1` file, runs the comparison, and uploads JSON results.

The workflow has been created but has **not yet been dispatched or run**. No CI result exists yet. The workflow is deliberately a DE441-derived compressed SWIEPH versus Moshier comparison; it does not claim to run JPLHOR.

## Next steps

1. Manually run the workflow on branch `validation/swisseph-de441-station` and inspect the uploaded JSON artifact.
2. Confirm that the returned flags identify SWIEPH for both station solves and that the loaded file is `sepl_18.se1`.
3. Compare both roots against the prior Moshier and Astrodienst reference values. Record the difference without changing the production detector.
4. Separately obtain the original JPL binary ephemeris and the two Swiss Ephemeris IAU1980 EOP files. Only after their presence is confirmed should `SEFLG_JPLEPH | SEFLG_JPLHOR | SEFLG_SPEED` be tested.
5. Preserve a strict distinction between DE441-derived compressed SWIEPH, original JPL binary ephemeris + JPLHOR, JPLHORA approximation, and Moshier.

## Status

- Production code changed: no.
- Main branch changed: no.
- Validation branch created: yes.
- DE441-derived SWIEPH workflow prepared: yes, not yet run.
- Genuine JPLHOR test: not yet run; required binary ephemeris and EOP files are absent from the local environment.
- One-minute station-time accuracy: not established by this work.
