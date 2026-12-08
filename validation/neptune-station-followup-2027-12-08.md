# Neptune station follow-up — 2027-12-08

## Purpose

Continue the one-minute station-time accuracy investigation using the user-provided Horizons quantity 45/46/31 tables and local Swiss Ephemeris calculations. This is a diagnostic note only; production code is unchanged.

## Coordinate-frame investigation

The supplied Horizons quantity 45/46 columns are apparent ICRF right ascension/declination and their apparent angular rates. Quantity 31 is apparent geocentric ecliptic-of-date longitude/latitude. Therefore, the rate columns cannot be interpreted as ecliptic longitude rate without differentiating the complete time-dependent frame transformation.

A fixed-J2000-ecliptic conversion is not equivalent to Horizons' IAU 1976/1980 ecliptic-of-date frame. The earlier fixed-frame trial values are not station speeds and are not used as station-time estimates.

The supplied quantity 31 values are printed to seven decimal degrees. Near the station, their quantization creates long flat plateaus, so one-minute finite differences of quantity 31 are not sufficient to locate the zero crossing.

## Swiss Ephemeris 2.10.03 local diagnostic

Using pyswisseph 2.10.03, geocentric Neptune, apparent longitude speed (FLG_SPEED), UTC converted to UT Julian date:

| Method requested | 2027-07-09 retrograde start | 2027-12-15 direct start |
|---|---:|---:|
| Moshier (FLG_MOSEPH) | 22:41:01.922 UTC | 09:06:20.684 UTC |
| JPL Horizons correction flag requested with JPL ephemeris (FLG_JPLEPH + FLG_JPLHOR) | 22:41:00.969 UTC | 09:06:19.376 UTC |

**Critical limitation:** no Swiss Ephemeris JPL ephemeris file (for example, a DE441 file) is installed in this calculation environment. Swiss Ephemeris returned the Moshier fallback flags (524548) for the JPL-requested calls. Consequently, the second row is **not a DE441 result** and is not an independent ephemeris cross-check. Its roughly 0.95-second and 1.31-second differences from the Moshier roots are implementation/flag-path diagnostics only; they must not be cited as achieved station accuracy.

For comparison, the previously recorded Moshier roots were 22:41:01.813 and 09:06:20.722 UTC. The small differences from this rerun (about 0.11 s and 0.04 s) are consistent with numerical/iteration differences in the root calculation and do not change the conclusion.

## Horizons frame-definition clarification (checked 2026-12-08)

The JPL Horizons manual states that its modern true-of-date output uses IAU76/80 precession-nutation, corrected daily by GPS measurements, and that its ecliptic-of-date is a dynamic frame. This is more specific than a plain textbook IAU76/80 matrix. The user-supplied tables state that their EOP prediction file only extends through 2027-03-04, earlier than both 2027 station windows. Therefore, a transformation using only an uncorrected standard IAU76/80 matrix may not reproduce Horizons quantity 31 exactly. The EOP correction/prediction convention and the exact ecliptic-of-date construction must be resolved before treating a reconstructed rate as a direct Horizons match. JPL reference: https://ssd.jpl.nasa.gov/horizons/manual.html

## Current conclusion

1. The Moshier roots remain very close to the published Astrodienst reference times, but that does not establish the reference table's calculation flags or prove DE441 agreement.
2. The supplied Horizons data still do not independently establish a one-minute station-time result from quantity 31's rounded plateau.
3. A fully consistent transformation of quantity 45/46 into the Horizons IAU76/80 ecliptic-of-date frame, including the frame's time derivative, remains outstanding.
4. No production ephemeris or station-detection code was changed.

## Next required work

- Reconstruct the apparent direction vector and derivative from quantity 45/46, carefully converting the reported RA*cos(Dec) rate to RA rate.
- Apply the same IAU76/80 precession-nutation/ecliptic-of-date transformation and its time derivative; compare the resulting longitude against quantity 31 at the supplied timestamps.
- Obtain a genuine independent DE441 calculation (with the correct target definition, geocentric observer, apparent-place corrections and time scale), or a Horizons output with enough unrounded longitude precision / direct ecliptic longitude rate to locate the zero crossing.
- Repeat across additional planets and years before claiming the one-minute target is met.

## Status

The one-minute station-time accuracy goal remains **not yet achieved / not yet independently validated**. Numerical root refinement to sub-second resolution is only solver precision, not ephemeris accuracy.
