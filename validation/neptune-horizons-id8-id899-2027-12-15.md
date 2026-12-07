# Neptune Horizons ID 8 / ID 899 comparison — 2027-12-15

## Purpose

Compare the user-supplied JPL Horizons observer-table exports for Neptune's 2027-12-15 direct-station window. This is a target-definition/source comparison, not a station-time determination.

## Inputs

Both exports cover 2027-12-15 08:00:00–10:30:00 UT at one-minute intervals, geocentric observer (Earth center 399), apparent observer ecliptic coordinates (quantity 31), with apparent RA/Dec and RA/Dec rates (quantities 2 and 3).

- **Target ID 8:** Neptune Barycenter, source DE441.
- **Target ID 899:** Neptune physical center, source `nep098_merged`.
- Both exports report EOP file `eop.261204.p270302`, data-based through 2026-12-04 and predicted only through 2027-03-01. The requested 2027-12-15 epoch is beyond the stated prediction coverage.

Horizons distinguishes planetary-system barycenters (IDs 0–10) from physical planet centers (IDs ending in 99). These are not interchangeable target definitions. See the [JPL Horizons manual](https://ssd.jpl.nasa.gov/horizons/manual.html).

## Parsed comparison

Each file contains 151 timestamp-matched rows.

| Metric | Result |
|---|---:|
| ID 8 minus ID 899 apparent ecliptic longitude | mean +0.0117155 arcsec |
| Longitude difference range | +0.01152 to +0.01188 arcsec |
| ID 8 minus ID 899 apparent ecliptic latitude | mean -0.0001192 arcsec |
| Latitude difference range | -0.00036 to 0.00000 arcsec |

The displayed longitude minimum plateaus are:

- ID 8: 3.8525980° from 08:45 through 09:30 UT (46 one-minute samples).
- ID 899: 3.8525947° from 08:53 through 09:20 UT (28 one-minute samples).

The seven-decimal longitude output is too coarsely quantized to identify the exact station instant from the plateau. A plateau containing the independently cited reference time does not establish one-minute station-time accuracy.

## Interpretation and limits

1. The two exports agree extremely closely in apparent geocentric ecliptic position at the displayed precision.
2. This does **not** prove that their station times agree. Near a station, longitude changes extremely slowly; a tiny position difference can coexist with a meaningful zero-crossing-time difference.
3. The exports are not a pure controlled experiment changing only barycenter versus planet center: the target definitions and source ephemerides differ (DE441 versus `nep098_merged`). The measured difference cannot be attributed solely to the physical barycenter-to-center offset.
4. The RA/Dec rate columns are rates of apparent RA and declination, not direct rates of observer ecliptic longitude. They must not be treated as (d(\mathrm{ObsEcLon})/dt).
5. The EOP prediction coverage printed in both files ends before the requested epoch. This is an additional frame/time-conversion caveat for future-date apparent coordinates and should be recorded in any precision claim.
6. Neither the 7-decimal longitude samples nor this cross-target comparison validates a one-minute station-time target.

## Decision

Continue using **ID 899 (Neptune physical center)** as the primary Horizons target for the astrology application's Neptune checks, because the application models Neptune itself. Keep ID 8 as a supplementary DE441 system-barycenter comparison. Do not change production ephemeris code based on this comparison.

## Next validation step

Obtain a Horizons export with sufficient precision to evaluate a smooth longitude-rate function around the station, or independently transform the high-precision apparent RA/Dec and their rates into the same ecliptic-of-date frame with the frame's time dependence included. Then compare the resulting zero crossing against the current Astronomy Engine and Swiss Ephemeris/Moshier roots. Do not infer longitude speed directly from the RA/Dec-rate columns.
