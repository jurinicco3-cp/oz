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


## High-precision Horizons quantity 45/46 audit — 2026-12-08

A new high-precision geocentric Neptune (899) Horizons sample was supplied for 2027-12-15 08:00–10:30 UTC at one-minute cadence. It contains 151 rows; quantity 45 RA/DEC are printed to nine decimal degrees, quantity 46 rates are printed to the displayed precision, and quantity 31 remains rounded to seven decimal degrees.

### Position/rate consistency check

The derivative of quantity 45 positions was estimated by centered 30-minute differences and compared with the mean quantity 46 rates over the same windows. The RA component is converted to the eastward tangent-plane rate using cos(DEC).

| Component | From quantity 45 positions | Quantity 46 rate | Difference |
|---|---:|---:|---:|
| East / RA*cos(DEC) | -0.0541592 arcsec/hour | -0.0405963 arcsec/hour | -0.0135629 arcsec/hour |
| North / DEC | +0.0929386 arcsec/hour | +0.0988801 arcsec/hour | -0.0059415 arcsec/hour |

The residual vector magnitude is 0.0148072 arcsec/hour. It is stable across the 30-minute windows (component standard deviations only a few millionths of an arcsecond/hour). Its magnitude and direction are strongly consistent with the time derivative of annual stellar aberration caused by Earth's changing orbital velocity (a circular-orbit scale estimate is about 0.01469 arcsec/hour). This is a diagnostic inference, not proof of the precise internal cause.

Quantity 47 is internally consistent with quantity 46: max absolute difference between the reported Sky_motion and sqrt(I_dRA*cosD^2 + I_d(DEC)/dt^2)/60 is about 7.95e-8 arcsec/min over the 151 rows. Thus quantity 47 confirms the internal consistency of the rate columns, but does not show that quantity 46 is the time derivative of the printed quantity 45 positions.

The current Horizons manual describes quantity 46 as inertial apparent RA/DEC rates with light-time, gravitational deflection, and stellar aberration. The observed position/rate discrepancy therefore needs clarification; do not silently treat quantity 46 as the derivative of quantity 45, and do not label this a confirmed Horizons defect. Manual: https://ssd.jpl.nasa.gov/horizons/manual.html

An endpoint-based check of the previously supplied 2027-07-09 high-precision sample gives the same pattern at approximate level: position secant about (+0.05153, -0.12514) arcsec/hour versus endpoint-mean quantity 46 rates about (+0.03868, -0.13059) arcsec/hour, a residual magnitude about 0.01396 arcsec/hour. This corroborates the scale but is not a full-row regression.

### Quantity 31 station neighborhood

For the new 2027-12-15 sample, the minimum printed quantity 31 longitude is 3.8525949 degrees from 08:51 through 09:21 UTC (31 consecutive rows). The plateau midpoint is 09:06 UTC. This is consistent with the Moshier zero-speed result at 09:06:20.684 UTC and the Astrodienst reference at 09:06:21 UTC, but the 30-minute quantization plateau cannot independently validate a one-minute station time.

The July sample's printed quantity 31 maximum likewise forms a broad plateau around the station neighborhood (approximately 22:34–22:53 UTC in the supplied sample). Its seven-decimal precision does not resolve the station to one minute.

### Updated interpretation and next checks

1. The quantity 45 position samples are precise enough to support position differentiation over multi-minute windows. However, quantity 46 has a systematic offset from that derivative, with the scale and direction expected from annual aberration drift.
2. Before using quantity 46 to construct an ecliptic-of-date longitude rate, resolve this discrepancy. A useful next Horizons comparison is to request quantities 2 and 3 (apparent RA/DEC and rates in the Earth true-equator/equinox-of-date frame) alongside quantity 31, then check their position/rate consistency and perform the corresponding date-frame-to-ecliptic transformation.
3. Alternatively, differentiate the high-precision quantity 45 position series itself, then apply the exact time-dependent IAU76/80 frame transformation and its derivative. The EOP prediction-coverage caveat already recorded above still applies.
4. Quantity 31's seven-decimal rounding remains insufficient for independent one-minute station-time validation.

No production ephemeris or station-detection code was changed. The one-minute station-time accuracy goal remains not yet achieved / not independently validated.


## July 2027 Horizons quantity 2/3/31/45/46/47 follow-up — 2026-12-08

A further Horizons output was supplied for geocentric Neptune physical center 899 on 2027-07-09 21:30–23:30 UTC at one-minute cadence. Unlike the previously supplied July output, this table includes both quantity 2/3 (apparent RA/DEC and date-frame rates) and quantity 31 (apparent ecliptic-of-date longitude/latitude), as well as quantities 45/46/47.

### Local position/rate check for quantity 2/3

At 22:41 UTC, the quantity 2 apparent RA/DEC position was differentiated using the adjacent 22:40 and 22:42 rows (a centered two-minute difference). The RA component was converted to eastward tangent-plane rate with cos(DEC).

| Component | From quantity 2 positions (22:40–22:42) | Quantity 3 at 22:41 | Difference |
|---|---:|---:|---:|
| East / RA*cos(DEC) | +0.0536612 arcsec/hour | +0.038067 arcsec/hour | +0.0155942 arcsec/hour |
| North / DEC | -0.1243080 arcsec/hour | -0.130840 arcsec/hour | +0.0065320 arcsec/hour |

The residual magnitude is approximately 0.0169070 arcsec/hour. This is a local diagnostic based on the printed nine-decimal-degree positions and the printed quantity 3 rates; it is not a full-series regression. The scale is similar to the previously observed quantity 45/46 position-rate residual (~0.0148 arcsec/hour on the December sample). It therefore suggests the discrepancy is not limited to the ICRF quantity 45/46 pair.

This does **not** establish a Horizons defect. The quantity 2/3 labels describe apparent date-frame coordinates/rates, but the numerical comparison shows that quantity 3 should not yet be assumed to be the direct time derivative of the printed quantity 2 coordinates. The precise rate convention and correction treatment need further clarification.

### Position consistency and station neighborhood

At 22:41 UTC, quantity 2 gives apparent date-frame RA 6.674167064 degrees and DEC +1.344012740 degrees; quantity 31 gives ecliptic-of-date longitude 6.6595363 degrees and latitude -1.4150266 degrees. The quantity 31 longitude reaches its printed maximum value 6.6595363 degrees across a broad interval around 22:34–22:53 UTC. Its seven-decimal rounding prevents a one-minute station-time determination.

A diagnostic equatorial-to-ecliptic rotation can align the quantity 2 position with quantity 31 at the central epoch using an obliquity of approximately 23.43734585 degrees. This is only a one-epoch fitted alignment, not an independent validation of Horizons' full IAU76/80 + EOP frame transformation. It must not be treated as proof that the exact date-frame conversion has been reconstructed.

### Updated interpretation

1. Quantity 2 positions and quantity 31 positions are suitable for investigating the date-equator/date-ecliptic position transformation, but the displayed quantity 31 longitude is still too coarsely rounded to locate the station precisely.
2. Quantity 3 differs from the centered derivative of quantity 2 positions by about 0.01691 arcsec/hour at 22:41 UTC. Do not use quantity 3 as the derivative of quantity 2 until its convention is clarified.
3. The comparable scale of the quantity 2/3 and quantity 45/46 discrepancies points to a broader apparent-position/rate convention or correction issue, but does not identify its cause.
4. The supplied December 15 dataset currently available for this comparison contains quantities 31 and 45/46/47, but not quantities 2/3. A like-for-like December quantity 2/3 test remains outstanding.
5. No production code was changed. The one-minute station-time accuracy goal remains not yet achieved / not independently validated.


## December 2027 Horizons quantity 2/3 follow-up — 2026-12-08

A further Horizons output was supplied for geocentric Neptune physical center 899 on 2027-12-15 08:30–10:30 UTC at one-minute cadence. It contains quantities 2/3 (apparent RA/DEC and date-frame rates), quantity 31 (apparent ecliptic-of-date longitude/latitude), and quantities 45/46/47. This complements the earlier 08:00–10:30 quantity 31/45/46/47 table. The new table's EOP file is `eop.261207.p270305`, with predictions only through 2027-03-04, earlier than the 2027-12-15 sample.

### Quantity 2 position versus quantity 3 rate

At 09:06 UTC, quantity 2 positions at 09:04 and 09:08 were differenced over a centered four-minute interval. The RA coordinate difference was converted to eastward tangent-plane rate with cos(mean DEC). This is compared with the mean quantity 3 rate across the same interval.

| Component | From quantity 2 positions (09:04–09:08) | Mean quantity 3 | Difference |
|---|---:|---:|---:|
| East / RA*cos(DEC) | -0.0423897 arcsec/hour | -0.0410780 arcsec/hour | -0.0013117 arcsec/hour |
| North / DEC | +0.0981180 arcsec/hour | +0.0986710 arcsec/hour | -0.0005530 arcsec/hour |

Residual vector magnitude is approximately **0.0014235 arcsec/hour**. Repeating the centered difference with 2-, 10-, 20-, and 30-minute windows gives a similar residual magnitude (approximately 0.00135–0.00143 arcsec/hour). Thus the mismatch is small and stable over the tested windows, and is about one tenth of the ~0.01481 arcsec/hour quantity 45/46 residual found in the earlier December sample.

This is a materially different result from the July 9 quantity 2/3 check, which found a residual magnitude of approximately 0.01691 arcsec/hour at 22:41 UTC using a centered two-minute difference. The December date-frame pair is substantially more self-consistent in this local test. Do not generalize the July discrepancy to all quantity 2/3 data, and do not infer a Horizons defect from either comparison. The differences may depend on frame, rate convention, correction treatment, or numerical differentiation; the precise cause remains unresolved.

### Diagnostic position transformation to quantity 31

As a rough diagnostic only, quantity 2 apparent RA/DEC at 09:06 was rotated to ecliptic coordinates using the true obliquity returned by local Swiss Ephemeris Moshier calculations (about 23.43564269 degrees). The resulting longitude/latitude are approximately 3.852626927 degrees and -1.432630648 degrees, compared with quantity 31 values 3.8525949 degrees and -1.4327168 degrees. Differences are about +0.1153 arcsec in longitude and +0.3101 arcsec in latitude.

This is **not** a validated reconstruction of Horizons' full EOP-corrected IAU76/80 date-frame/ecliptic transformation. In particular, the Horizons EOP prediction file does not cover the 2027-12-15 date. The small position offsets must not be interpreted as an accuracy result or used to tune production code.

The transformed quantity 2 longitude has a local minimum near 09:06 in the tested interval, consistent with the broad minimum plateau in printed quantity 31. However, quantity 31 is rounded to seven decimal degrees and remains too coarse to independently locate the zero-speed instant to one minute.

### Updated interpretation

1. The 2027-12-15 quantity 2/3 pair is substantially more self-consistent than the 2027-07-09 quantity 2/3 pair in the local centered-difference checks.
2. The December quantity 2/3 residual is about 0.00142 arcsec/hour; the July residual previously recorded is about 0.01691 arcsec/hour. This date dependence argues against a blanket statement that quantity 3 always disagrees with the derivative of quantity 2.
3. A simple obliquity rotation gives a close but not exact position correspondence with quantity 31. The exact Horizons frame transformation, including EOP treatment and its time derivative, remains unverified.
4. Quantity 31 rounding still prevents an independent one-minute station-time validation.
5. No production code was changed. The one-minute station-time accuracy goal remains not yet achieved / not independently validated.


## Horizons manual cross-check of quantities 2/3/31 — 2026-12-09

The current JPL Horizons manual (version 4.98d, dated 2025-11-21) was rechecked for the exact definitions of the quantities used in the July and December 2027 samples.

- **Quantity 2 (Apparent RA & DEC):** for Earth-based observing centers, apparent coordinates are referred to the true equator and Earth equinox of date, using EOP-corrected IAU76/80 precession and nutation, with light-time, gravitational deflection, and stellar aberration.
- **Quantity 3 (Rates: RA & DEC):** the manual describes these as the angular rates of change in apparent RA and DEC with respect to the non-inertial IAU76/80 Earth true-equator and equinox-of-date frame. The RA rate is multiplied by cos(DEC) and the units are arcseconds/hour.
- **Quantity 31:** observer-centered IAU76/80 ecliptic-of-date longitude and latitude of the apparent target position, with light-time, gravitational deflection, and stellar aberration.
- **Quantities 45/46:** these are instead apparent RA/DEC and rates in an inertial ICRF or FK4/B1950 frame. They must not be conflated with the date-frame quantity 2/3 pair.

This confirms that quantity 2/3 is the appropriate pair for a local position-versus-rate consistency test in the date-dependent equatorial frame, while quantity 31 is the corresponding apparent ecliptic-of-date position output. It does **not** by itself explain the different observed residual magnitudes in the July 9 and December 15 samples (about 0.01691 and 0.00142 arcsec/hour respectively). The exact rate-generation convention, EOP treatment, time handling, and any remaining numerical or output-setting differences still require investigation. No Horizons defect is inferred.

Reference: https://ssd.jpl.nasa.gov/horizons/manual.html (sections “2. Apparent RA & DEC”, “3. Rates: RA & DEC”, “31. Observer ecliptic longitude & latitude”, and “45/46”).

No production code was changed. The one-minute station-time accuracy goal remains not yet achieved / not independently validated.


## Seasonal difference in quantity 2/3 versus 45/46 residuals — 2026-12-09

### Same-window December 15 re-analysis

The supplied 2027-12-15 08:30–10:30 UTC table was re-parsed from the original 121-row Horizons output. At 09:06 UTC, position-derived tangent-plane rates were recomputed from the quantity 2 and quantity 45 coordinate series over identical centered windows, and compared with the mean quantity 3 and quantity 46 rates over the same rows. The RA coordinate difference was converted to eastward tangent-plane rate using cos(mean DEC).

| Centered window | Q2-position minus mean Q3 (east, north) arcsec/hour | Residual magnitude | Q45-position minus mean Q46 (east, north) arcsec/hour | Residual magnitude |
|---|---:|---:|---:|---:|
| 4 min | (-0.0013117, -0.0005530) | 0.0014235 | (-0.0135560, -0.0059460) | 0.0148027 |
| 10 min | (-0.0013016, -0.0005638) | 0.0014185 | (-0.0135552, -0.0059568) | 0.0148064 |
| 20 min | (-0.0013121, -0.0005636) | 0.0014280 | (-0.0135664, -0.0059352) | 0.0148079 |
| 30 min | (-0.0013165, -0.0005563) | 0.0014292 | (-0.0135626, -0.0059422) | 0.0148072 |

The two residuals are stable as the differentiation window changes from 4 to 30 minutes. This makes a simple finite-difference-window artifact an unlikely explanation for the December result.

The mean date-frame and inertial rate columns themselves are nearly identical in this interval: over the 4-minute window, mean Q3 is approximately (-0.041078, +0.098671) arcsec/hour and mean Q46 is approximately (-0.041092, +0.098664) arcsec/hour. In contrast, the derivatives of the corresponding printed position series differ by about (+0.012258, +0.005398) arcsec/hour (Q2 position derivative minus Q45 position derivative). This is strong evidence that the time dependence of the coordinate-frame transformation is material to the comparison; it is not evidence that either output quantity is defective.

### Why July and December may differ

The July 9 quantity 2/3 residual at 22:41 UTC was previously calculated as approximately (+0.015594, +0.006532) arcsec/hour, magnitude 0.0169070. The July quantity 45/46 comparison available so far is only an approximate endpoint-secant check over the supplied wider interval, about (+0.01285, +0.00545) arcsec/hour, magnitude about 0.01396. It is not the same centered window as the July quantity 2/3 calculation, so a precise July frame-derivative vector has not yet been established.

Even with that caveat, the July and December samples show a consistent pattern worth testing: Q3 and Q46 rates are close at the listed epochs, while the time derivative of the date-frame position series relative to the inertial position series appears to change significantly. The likely candidate is the instantaneous angular velocity of the Earth true-equator/equinox-of-date frame, especially the time derivative of nutation, rather than a change in target, observer, or ephemeris source.

A local Swiss Ephemeris diagnostic (finite differences of its nutation angles around each epoch) gives:
- 2027-07-09 22:41 UTC: d(Delta-psi)/dt about -0.0028359 arcsec/hour; d(Delta-epsilon)/dt about -0.0007133 arcsec/hour.
- 2027-12-15 09:06 UTC: d(Delta-psi)/dt about +0.0076393 arcsec/hour; d(Delta-epsilon)/dt about +0.0010977 arcsec/hour.

The change in d(Delta-psi)/dt between these dates is about +0.010475 arcsec/hour. Its approximate projection by cos(mean obliquity) is about +0.00961 arcsec/hour, close in scale to the roughly +0.00951 arcsec/hour change in the east component inferred from the July-versus-December frame-term comparison. This is a promising diagnostic correlation, not a completed IAU76/80 + EOP frame-derivative calculation. The north component and full vector still need a rigorous matrix treatment.

### EOP and time-scale controls

Both supplied 2027 tables identify the same EOP file, `eop.261207.p270305`, whose prediction coverage ends 2027-03-04. The Horizons manual says that beyond the available EOP data-fit/prediction interval, the last predicted values are used as constants. Thus July 9 and December 15 are both outside the same EOP prediction interval; they are not using different measured EOP epochs. The underlying theoretical precession/nutation model remains time-dependent, however, and its instantaneous angular velocity can vary with date. Horizons also notes that future UTC conversion uses the last known leap-second as a constant beyond the next July or January 1; this common future-time convention is not presently supported as the source of the approximately twelve-fold residual difference.

Reference: https://ssd.jpl.nasa.gov/horizons/manual.html (quantities 2/3/31; IAU76/80 and EOP sections).

### Current assessment and next decisive test

1. The December Q2/3 and Q45/46 residuals are independently reproducible across 4–30 minute windows; finite-difference span is not the main cause.
2. The near-equality of Q3 and Q46 rates alongside different derivatives of their corresponding coordinate series points toward the time derivative of the date-dependent frame transformation.
3. The seasonal change in local nutation-angle rates is of the right scale to explain much of the change in the inferred frame term, especially its east component. This remains a hypothesis, not a verified attribution.
4. The July Q45/46 comparison must be recomputed over the exact same centered 2-, 4-, 10-, 20-, and 30-minute windows used for July Q2/3. The full July raw table is needed for this apples-to-apples test.
5. The decisive calculation is to reconstruct the full IAU76/80 precession-nutation rotation matrix at each timestamp, include its time derivative, and apply the same held-constant EOP corrections indicated by the Horizons header. Compare the predicted frame-rate term with the observed Q2-versus-Q45 position-series derivative.
6. No production code was changed. One-minute station-time accuracy remains not yet achieved / not independently validated.


## Same-window July 9, 2027 quantity 2/3 versus 45/46 re-analysis — 2026-12-09

The original user-provided Horizons table for geocentric Neptune physical center 899 on 2027-07-09 21:30–23:30 UTC was re-read from all 121 one-minute rows. It includes quantities 2, 3, 31, 45, 46 and 47. Its EOP file is `eop.261208.p270306`, with predictions through 2027-03-05; the July 9 observation is beyond the prediction interval.

At 22:41 UTC, both coordinate/rate pairs were reprocessed using identical centered 2-, 4-, 10-, 20- and 30-minute windows. For each position series, the endpoint RA difference was converted to eastward tangent-plane rate using cos(mean DEC), and the DEC difference gives the north component. These derived rates were compared with the mean Q3 or Q46 rates over the same interval.

| Centered window | Q2-position minus mean Q3 (east, north), arcsec/hour | Magnitude | Q45-position minus mean Q46 (east, north), arcsec/hour | Magnitude |
|---|---:|---:|---:|---:|
| 2 min | (+0.0154863, +0.0065353) | 0.0168088 | (+0.0127540, +0.0055500) | 0.0139093 |
| 4 min | (+0.0155402, +0.0065360) | 0.0168588 | (+0.0128620, +0.0054440) | 0.0139667 |
| 10 min | (+0.0155510, +0.0065131) | 0.0168599 | (+0.0128404, +0.0054438) | 0.0139467 |
| 20 min | (+0.0155402, +0.0065241) | 0.0168542 | (+0.0128512, +0.0054439) | 0.0139567 |
| 30 min | (+0.0155510, +0.0065277) | 0.0168655 | (+0.0128548, +0.0054443) | 0.0139602 |

The residuals are stable over the tested window lengths. Thus, finite-difference span is unlikely to be the main cause. At the four-minute window, the position-derived rates are (+0.0536072, -0.1243080) for Q2 and (+0.0509650, -0.1253880) for Q45, while the corresponding mean rates are (+0.0380670, -0.1308440) for Q3 and (+0.0381030, -0.1308320) for Q46.

### Cross-season comparison and interpretation

The July Q45/46 residual (~0.01396 arcsec/hour) is close to the previously measured December Q45/46 residual (~0.01481 arcsec/hour). In contrast, the July Q2/3 residual (~0.01686) is much larger than the December Q2/3 residual (~0.00142). This is a significant distinction: the seasonal variation is prominent in the Q2/3 pair, but not comparably prominent in Q45/46. The earlier broad suggestion that both pairs show a similar seasonal residual change should therefore be narrowed.

In July, the four-minute Q2-versus-Q45 position-derived rates differ by about (+0.002642, +0.001080) arcsec/hour, whereas the Q3 and Q46 rate columns themselves are nearly equal at the displayed precision. In the December comparison, the corresponding difference between Q2- and Q45-derived position rates was substantially larger (about (+0.01226, +0.00540) arcsec/hour). This points to a date-dependent difference in how the coordinate series and rate series relate, but does not identify its cause.

The time derivative of the IAU76/80 true-equator/equinox-of-date frame, including nutation and the held-constant EOP prediction treatment, remains a plausible avenue to test. The local nutation-rate diagnostic previously recorded has the right order of magnitude for part of the seasonal change, but the full rotation-matrix derivative has not been computed. No Horizons defect is established. The seven-decimal quantity 31 output remains too coarsely rounded to independently establish a one-minute station instant. No production code was changed; one-minute station-time accuracy remains not yet achieved / not independently validated.

### Next decisive calculation

Reconstruct the full IAU76/80 precession-nutation matrix and its time derivative at both July and December epochs, applying the EOP treatment indicated in each Horizons header. Predict the date-frame angular-rate term and compare it with the observed Q2-versus-Q45 position-series derivative. This will test whether the frame's instantaneous angular velocity explains the strong seasonal change in Q2/3 residuals.


## IAU 1976/1980 matrix reconstruction and position-series transformation — 2026-12-09

### Method

The original 121-row Horizons exports were used for both dates: 2027-07-09 21:30–23:30 UTC and 2027-12-15 08:30–10:30 UTC, geocentric Neptune physical center 899. The Q45 apparent ICRF RA/DEC values were converted to unit vectors at each timestamp. Each vector was transformed into the true equator/equinox-of-date frame using the classical IAU 1976/1980 precession-nutation matrix:

- P: IAU 1976 precession matrix, using the SOFA/ERFA prec76 and pmat76 equations.
- N: IAU 1980 nutation matrix, using the SOFA/ERFA nut80, obl80, and nutm80 equations.
- PN = N × P, with the SOFA convention v(date) = PN × v(J2000).

The matrix was evaluated at each observation timestamp, not just at the center of the interval. The Q45 vectors after transformation were converted back to RA/DEC and compared with the corresponding Q2 apparent RA/DEC positions. Central finite differences were then computed over identical total windows of 2, 4, 10, 20, and 30 minutes. RA differences were converted to east tangent-plane rates with cos(mean DEC); declination differences give north rates. TT was approximated as UTC + 69.184 seconds, using the 37-second TAI−UTC value held constant for these future Horizons dates.

The IAU 1976/1980 model equations and matrix direction follow SOFA/ERFA reference routines: https://github.com/liberfa/erfa/blob/master/src/pmat76.c ; https://github.com/liberfa/erfa/blob/master/src/prec76.c ; https://github.com/liberfa/erfa/blob/master/src/nut80.c ; https://github.com/liberfa/erfa/blob/master/src/obl80.c ; https://github.com/liberfa/erfa/blob/master/src/nutm80.c ; https://github.com/liberfa/erfa/blob/master/src/pnm80.c . The matrix convention is also documented in the SOFA PNM80 specification. Horizons quantity 2/3/45 definitions and future EOP handling are in https://ssd.jpl.nasa.gov/horizons/manual.html.

### Position-series derivative agreement

Residual below is the magnitude of (Q2 position-derived rate − position-derived rate from Q45 after time-dependent PN transformation), in arcsec/hour.

| Total centered window | 2027-07-09 residual | 2027-12-15 residual |
|---:|---:|---:|
| 2 min | 0.0000955 | 0.0000518 |
| 4 min | 0.0000262 | 0.0000114 |
| 10 min | 0.0000155 | 0.0000132 |
| 20 min | 0.0000111 | 0.0000130 |
| 30 min | 0.0000128 | 0.0000037 |

At the 4-minute window:

- July 9: Q2-derived rate = (+0.05360725, −0.12430800); transformed-Q45-derived rate = (+0.05362423, −0.12432799). Difference = (−0.00001698, +0.00001999), magnitude 0.0000262 arcsec/hour.
- December 15: Q2-derived rate = (−0.04238970, +0.09811800); transformed-Q45-derived rate = (−0.04238638, +0.09810709). Difference = (−0.00000332, +0.00001091), magnitude 0.0000114 arcsec/hour.

For a further check, the theoretical PN matrix derivative was evaluated numerically with central steps from 10 to 600 seconds. The resulting tangent-plane frame-rate vector was stable to better than 0.0000001 arcsec/hour across those step sizes. It is strongly date-dependent: approximately (+0.00269396, +0.00107413) arcsec/hour on July 9 and (+0.01224625, +0.00538004) arcsec/hour on December 15.

### Position offsets and limits

Across all 121 rows, Q2 minus transformed-Q45 position has an almost constant tangent-plane offset:

- July 9 mean: (−0.10500472, −0.04646312) arcsec; standard deviations (0.00000143, 0.00000164) arcsec.
- December 15 mean: (−0.10528793, −0.04626642) arcsec; standard deviations (0.00000141, 0.00000150) arcsec.

Thus, the uncorrected IAU76/80 matrix reproduces the time variation of the Q2/Q45 frame transformation extremely well, while leaving a nearly constant position offset of about 0.115 arcsec. The constant offset may involve the EOP celestial-pole corrections held by Horizons outside its prediction interval and/or frame-bias conventions; it is not attributed definitively here.

The two Horizons exports are beyond their EOP prediction coverage. Horizons states that the last predicted EOP values are held constant outside the prediction interval. The calculation above does not include those exact constant EOP corrections, nor an explicit ICRF-to-dynamical-J2000 frame-bias correction. Their exact values were not available in the supplied table headers. This limits the position match, but the near-constant offset and very small derivative residuals show that the time-dependent IAU76/80 frame transformation accounts for the large seasonal Q2/Q45 rate difference to high accuracy.

### Assessment

1. The strong seasonal change in Q2-versus-Q45 position-derived rates is explained by the time-dependent IAU76/80 precession-nutation frame transformation, including its derivative.
2. The earlier nutation-rate seasonal correlation is now supported by a full matrix transformation rather than only a scalar Δψ-rate estimate.
3. The results do not indicate a Horizons defect. Q2 and Q45 are expressed in different frames; their coordinate-rate components cannot be compared directly without transforming the full time series.
4. This does not yet validate the one-minute Neptune station instant. Quantity 31 is still printed to only seven decimal degrees, and the EOP prediction interval is exceeded.
5. No production code was changed.

### Next step

Add the date-dependent equatorial-to-ecliptic-of-date rotation (including the time derivative of true obliquity) to transform the Q2/3 or transformed Q45/46 series into the exact quantity-31 frame. Then evaluate the resulting apparent ecliptic-longitude rate near station and compare its zero crossing with the Moshier/Astrodienst roots. The held-constant EOP corrections should be included if the final predicted EOP values can be obtained.


## Quantity 31 ecliptic-of-date reconstruction from quantity 2 — 2026-12-09

### Frame choice and position cross-check

Horizons quantity 2 is apparent RA/DEC in the EOP-corrected IAU76/80 true equator/equinox-of-date frame. Quantity 31 is observer-centered IAU76/80 ecliptic-of-date longitude/latitude. The Horizons output header explicitly distinguishes these frames and states that the July export's EOP prediction coverage ends 2027-03-05, before the 2027-07-09 observation interval.

The high-precision quantity 2 RA/DEC positions were converted to ecliptic coordinates at each timestamp using the IAU 1980 mean obliquity polynomial (TT), not the true obliquity. This is an empirical frame check: using the mean obliquity gives a much closer match to quantity 31 than using the true obliquity. The time-varying mean obliquity was recalculated at every sample, so its time derivative is included in the transformed position series.

Across all 121 rows, the transformed quantity 2 longitude minus quantity 31 longitude, and latitude minus quantity 31 latitude, are nearly constant:

| Date | Mean longitude offset | Longitude offset SD | Mean latitude offset | Latitude offset SD |
|---|---:|---:|---:|---:|
| 2027-07-09 | +0.144395 arcsec | 0.000095 arcsec | +0.682563 arcsec | 0.000115 arcsec |
| 2027-12-15 | +0.114063 arcsec | 0.000104 arcsec | +0.307086 arcsec | 0.000115 arcsec |

The near-constant offsets support the use of the time-varying mean-obliquity transformation for recovering the *time variation* of quantity 31, but the non-zero offsets show that this is not yet a complete reproduction of Horizons' ecliptic frame. The held-constant future EOP corrections and exact equinox/ecliptic frame conventions still need to be reproduced.

### Provisional longitude-rate zero crossings

The quantity 2 positions were transformed sample-by-sample, then fitted with local quadratic polynomials over centered windows. The fitted zero crossings were stable across ±30, ±45, and ±60 minute windows:

| Date | ±30 min fit | ±45 min fit | ±60 min fit | Provisional result |
|---|---:|---:|---:|---:|
| 2027-07-09 | 22:43:14.77 UTC | 22:43:14.94 UTC | 22:43:15.07 UTC | ~22:43:15 UTC |
| 2027-12-15 | 09:05:37.88 UTC | 09:05:37.45 UTC | 09:05:37.45 UTC | ~09:05:37 UTC |

These are *provisional reconstructed roots*, not validated Horizons station instants. For comparison, the previously recorded Swiss Ephemeris Moshier roots are 2027-07-09 22:41:01.922 UTC and 2027-12-15 09:06:20.684 UTC; the Astrodienst reference values are 22:41:15 UTC and 09:06:21 UTC. The July reconstructed root is about 2 minutes later than those references, while the December reconstructed root is about 43 seconds earlier. This disagreement means the current transform cannot yet be used as a definitive station-time result.

Quantity 31's printed longitude has only seven decimal degrees of precision. In the July export its maximum printed value 6.6595363° persists from 22:22 to 23:05 UTC (44 rows); in the December export its minimum printed value 3.8525949° persists from 08:51 to 09:21 UTC (31 rows). Those plateaus are too broad to independently resolve a one-minute or second-level root.

### Rate-column cross-check

Transforming the quantity 3 RA/DEC rates into ecliptic longitude rate gives approximately −0.016736 arcsec/hour at the July 22:41 sample and +0.001450 arcsec/hour at the December 09:06 sample. In contrast, the high-precision quantity 2 position-series fit gives approximately +0.000126 and +0.000022 arcsec/hour at those sample times. The large July difference and smaller December difference are consistent with the already observed quantity 2 position-derivative versus quantity 3 rate-column residuals. Therefore the station root in this section is derived from the quantity 2 position series, not by treating quantity 3 as its direct derivative.

### Assessment and next work

1. The IAU80 mean-obliquity transformation reproduces the *shape and time variation* of quantity 31 very closely, leaving nearly constant offsets across each two-hour sample.
2. The provisional zero crossings are stable under the tested polynomial window lengths, but they do not yet agree with the independently recorded Moshier/Astrodienst roots.
3. The mismatch could arise from the incomplete EOP/equinox/ecliptic frame reproduction or differences in the apparent-position conventions; the available data do not identify the cause.
4. The printed quantity 31 precision cannot independently validate a minute-level root.
5. No production code was changed.

Next, reproduce the exact Horizons ecliptic-of-date basis including the final held-constant EOP corrections, then repeat the zero-crossing calculation from both quantity 2 positions and quantity 45 positions transformed through the full IAU76/80 matrix. Do not change the production station detector until those independent series and the reference roots reconcile.


## JPL EOP archive and Swiss Ephemeris comparison route — 2026-12-09

### JPL public EOP archive lead

The JPL EOP2 public archive was inspected as a possible source of Earth-orientation data relevant to the Horizons exports. A file listed for the 2026-12-08 publication date was identified:

`261208_190003-marge_eop2.long`

The user-provided Horizons July export header identifies an internal EOP file named `eop.261208.p270306`. The shared `261208` date is a useful search clue, and the `p270306` suffix is consistent in broad terms with a forecast horizon extending into early March 2027. However, the public EOP2 archive file and the Horizons internal EOP file have **not** been shown to be identical in format, contents, or processing. Filename/date similarity is not proof of equivalence. Do not substitute the EOP2 file for the Horizons file without checking its schema, reference conventions, and correction fields.

JPL Horizons documentation states that beyond the available EOP data-fit/prediction interval, the final predicted EOP values are held constant. Both 2027 station epochs under investigation lie beyond the prediction interval recorded in their supplied headers. This means the future-date reconstruction needs to model both the time-dependent IAU76/80 precession/nutation frame and the constant terminal EOP corrections used by Horizons.

### Swiss Ephemeris route

Swiss Ephemeris JPLHORA/JPLHOR-related functionality and IERS Earth-orientation data were identified as another possible comparison route. This is a research lead only at this stage. The exact flag semantics, required external files, supported EOP format, and whether the available environment can run the intended mode have not yet been re-verified for this specific test. Earlier local trials of a JPL flag path fell back to Moshier because no Swiss Ephemeris JPL ephemeris file was installed; those fallback results are not DE441 results and must not be treated as an independent JPL-ephemeris comparison.

### Next steps

1. Inspect the JPL EOP2 file format and determine which quantities it contains (for example, polar motion, UT1-UTC, and celestial-pole/nutation corrections), their units, epochs, and reference conventions.
2. Check whether JPL provides the exact Horizons internal EOP file or a documented conversion/retrieval route for archived Horizons runs. Do not infer identity from the matching publication-date prefix.
3. Separately inspect the IERS data series and identify the IAU 1980-compatible celestial-pole/nutation corrections relevant to the 2027 epochs.
4. Verify the Swiss Ephemeris JPLHORA/JPLHOR documentation and runtime requirements before attempting a numerical reproduction; explicitly confirm whether the run used Moshier, Swiss Ephemeris files, or a JPL ephemeris.
5. Once the actual terminal EOP corrections and conventions are known, add them to the date-dependent IAU76/80 and ecliptic-of-date transformation, then re-evaluate the quantity 31 longitude-rate zero crossings for both station events.

No production code was changed. The one-minute station-time target remains unvalidated.

## Swiss Ephemeris DE441-derived compressed-file comparison — 2026-12-11

A GitHub Actions run completed successfully on branch `validation/swisseph-de441-station` (run 2; commit `bffae65705b89286c825c17cd2be5767b9303dfa`). The workflow installed pyswisseph 2.10.3.2 and downloaded the official `aloistr/swisseph` repository file `sepl_18.se1`.

The script verified that the requested SWIEPH calculation returned SWIEPH flags (258 including speed) and that the active planetary file was `sepl_18.se1`. Swiss Ephemeris reported DE number 441 and file coverage JD 2378496.5–2597651.3591467496. The official repository README describes the compressed planetary files as rebuilt from JPL DE441. This is a DE441-derived Swiss compressed ephemeris calculation, **not** the Swiss `SEFLG_JPLHOR` mode and not a direct Horizons calculation.

### Results

All times UTC; roots solve the zero of Swiss Ephemeris geocentric apparent tropical ecliptic longitude speed.

| Event | SWIEPH using DE441-derived `.se1` | Moshier | SWIEPH − Moshier |
|---|---:|---:|---:|
| 2027-07-09 retrograde station | 22:41:13.792 | 22:41:01.685 | +12.107 s |
| 2027-12-15 direct station | 09:06:20.320 | 09:06:20.298 | +0.022 s |

Compared with the Astrodienst reference instants previously recorded (2027-07-09 22:41:15 UTC; 2027-12-15 09:06:21 UTC), the SWIEPH roots are respectively 1.208 s and 0.680 s earlier.

The result artifact is attached to GitHub Actions run 2 as `swisseph-neptune-station-comparison`. The workflow and artifact are validation-only; no production code was changed.

### Interpretation and limitations

1. This is the first successful SWIEPH calculation in this repository that loaded the DE441-derived compressed planetary file; the earlier JPLHOR attempt fell back to Moshier and must remain distinguished from this result.
2. The July SWIEPH/Moshier difference is about 12.1 seconds, while the December difference is only 0.022 seconds. The seasonal difference is notable and should be independently reproduced before interpretation.
3. The SWIEPH roots are close to the Astrodienst reference, but this alone does not prove Astrodienst used the same DE441 file, flags, target center, or apparent-place conventions.
4. The script uses Swiss Ephemeris' default geocentric apparent tropical-ecliptic longitude speed. It does not include the Horizons-specific EOP/JPLHOR transformation. A same-target/same-frame comparison against Horizons is still required.
5. The script records returned flags and the library-reported DE number; neither the DE number alone nor repository provenance is a substitute for a full Horizons equivalence test.
6. The one-minute station-time goal remains **not yet independently validated**. No production ephemeris or station-detection code was changed.

### Next checks

- Re-run the workflow and confirm deterministic results / artifact provenance.
- Compare same-instant longitude and longitude speed from SWIEPH-DE441, Moshier, and the existing Astronomy Engine around both station windows.
- Verify target-center conventions and apparent-place corrections before comparing against Horizons quantity 31.
- Continue the separate true JPLHOR investigation only after supplying the required JPL binary ephemeris and both EOP files.


## Three-way same-instant comparison — 2026-12-11

GitHub Actions run 8 completed successfully (run ID `48684834135`, commit `f040710aff3d15786720af9f2ce2bba3b198eee0`). The artifact contains both `neptune-station.json` and `three-way-neptune-comparison.json`.

Five UTC samples were compared around each DE441-derived SWIEPH station root: -6h, -1h, root, +1h, +6h. All positions are geocentric ecliptic longitude/latitude. Swiss results use standard SWIEPH with `sepl_18.se1`; Moshier uses built-in Moshier; Astronomy Engine uses the repository's existing `PositionCalculator.getEclipticCoordinates` and a five-point finite-difference longitude speed.

### At the DE441-derived SWIEPH station instants

| Quantity | 2027-07-09 22:41:13.792 UTC | 2027-12-15 09:06:20.320 UTC |
|---|---:|---:|
| SWIEPH longitude | 6.6595510393° | 3.8526102704° |
| Moshier longitude | 6.6594409096° | 3.8525044486° |
| SWIEPH − Moshier longitude | +0.396467″ | +0.380959″ |
| Astronomy Engine − SWIEPH longitude | +11.230124″ | +11.079527″ |
| SWIEPH − Moshier longitude speed | +0.000011613″/h | −0.0000000786″/h |
| Astronomy Engine − SWIEPH longitude speed | +0.000495055″/h | −0.002151183″/h |

Across all five samples in each 12-hour window:
- SWIEPH minus Moshier longitude is nearly constant: July +0.396371″ to +0.396560″; December +0.380933″ to +0.380986″.
- SWIEPH minus Astronomy Engine longitude is also nearly constant: July −11.232315″ to −11.226534″; December −11.092667″ to −11.067309″.
- SWIEPH minus Astronomy Engine latitude averages −9.3143″ in July and −9.1679″ in December.
- The Astronomy Engine vs Swiss position offset is therefore predominantly a slowly varying positional/frame/convention offset over these windows. This is not yet proof of a particular frame cause.

### Interpretation

1. The 12.107-second July SWIEPH–Moshier station-time difference is **not explained by their ~0.396″ longitude offset alone**. A nearly constant longitude offset does not move the zero of longitude speed. The relevant diagnostic is their tiny speed difference near the root, about +0.0000116 arcsec/hour at the SWIEPH root, combined with the very shallow slope of longitude speed near a station. This is consistent with a seconds-scale root shift.
2. In December, SWIEPH and Moshier speeds are almost identical near the root (difference about -0.000000079 arcsec/hour), consistent with the 0.022-second root-time difference.
3. Astronomy Engine's speed differs from SWIEPH by about -0.000495 arcsec/hour at the July SWIEPH root and +0.002151 arcsec/hour at the December SWIEPH root. This is a more important clue for its different station times than the nearly constant ~11″ position offset. Exact Astronomy Engine roots should be recomputed directly with an unrounded high-precision derivative and compared using identical time sampling.
4. The current comparison is diagnostic only: Swiss and Astronomy Engine do not yet have a proven identical apparent-place / ecliptic-frame convention. It is not a direct Horizons JPLHOR comparison.
5. No production code was changed.

### Next validation

- Add direct Astronomy Engine station-root solving to the validation script using an explicitly unrounded longitude and a controlled derivative step; record convergence under several step sizes.
- Compute the local slope of longitude speed around each root for all three engines, then predict and verify the root-time shift from the measured speed differences.
- Compare the slow variation of the AE–Swiss longitude/latitude offsets with the previously reconstructed IAU76/80 frame terms; only then attribute the positional offset to frame conventions.
- Continue to keep JPLHOR/EOP validation separate from the standard SWIEPH comparison.


## EQJ vector / velocity comparison correction — 2026-12-11

GitHub Actions run 29 (run ID 48689834759, commit e75395d4d638afa185ad4b473ae1301d0883310a) completed successfully, but review of its artifact found a diagnostic-script defect: the Swiss EQJ vector comparison called `swe.calc` without `FLG_SPEED`. Swiss analytic velocity components were therefore zero, making the reported analytic-versus-finite-difference velocity residuals invalid. This was corrected by adding `FLG_SPEED` to the Swiss calculation flags. The corrected workflow run 48690191076 completed successfully (commit 4da1423dc3dd63f7e4b1484a01c75af0f838204f); artifact `swisseph-neptune-station-comparison` contains the corrected `eqj-vector-comparison.json`.

### Corrected same-instant EQJ comparison

At five samples spanning each station neighborhood (-6h, -1h, root, +1h, +6h), AE apparent geocentric EQJ vectors were compared with DE441-derived SWIEPH vectors in the J2000 equatorial frame. Swiss used `FLG_SWIEPH | FLG_SPEED | FLG_EQUATORIAL | FLG_J2000 | FLG_NOGDEFL`; gravitational deflection was disabled because AE does not model it. AE `GeoVector` includes light-time backdating, and the AE aberration-enabled branch was compared with Swiss's default aberration branch. Frame-bias conventions are not yet proven identical.

At the central sample (AE root):

| Diagnostic | July 2027 | December 2027 |
|---|---:|---:|
| Angular position difference | 14.558951 arcsec | 14.361240 arcsec |
| Tangent-plane position difference | 14.560652 arcsec | 14.360062 arcsec |
| Tangent velocity difference, AE minus Swiss analytic | +0.000764054 arcsec/hour | +0.000339544 arcsec/hour |
| Tangent velocity difference, AE minus Swiss 15-minute finite difference | +0.000156321 arcsec/hour | +0.000180655 arcsec/hour |
| Swiss analytic velocity minus its 15-minute finite difference (tangent) | +0.000766219 arcsec/hour | +0.000197476 arcsec/hour |

Across the sampled 12-hour windows, the position offset is nearly constant and the AE-minus-Swiss-FD tangent velocity residual remains small (about 0.000154–0.000159 arcsec/hour in July and 0.000178–0.000183 arcsec/hour in December). The corrected diagnostic therefore does **not** support attributing the entire station-time discrepancy to a large difference in the raw EQJ vector's short-term motion. The remaining ~14 arcsec positional offset is mostly slowly varying over these windows; its exact frame-bias / apparent-place origin is unresolved.

An important caveat: the 15-minute finite difference has not yet been shown to have converged to Swiss's analytic velocity. The analytic-versus-FD residual is of the same order as AE-versus-Swiss-analytic in July. Before drawing a physical conclusion, repeat the Swiss vector derivative with several symmetric step sizes (for example 1, 2, 5, 10, 15, 30, and 60 minutes), verify convergence, and then apply the exact same time-dependent AE ecliptic transformation to the Swiss vectors. The latter experiment is still outstanding; this run compared raw EQJ vectors and did not yet swap the coordinate transform.

The prior run-29 EQJ analytic-velocity residuals must be disregarded because of the missing `FLG_SPEED` flag. Corrected run 30 is the valid artifact. No production code was changed. The one-minute station-time accuracy goal remains not yet achieved / independently validated.


## Swiss EQJ vectors through Astronomy Engine ECT transform — 2026-12-11

GitHub Actions run 48692576309 completed successfully (commit 1bd09372427c9390625d51d89ecb8602440fc653). It exported Astronomy Engine `Rotation_EQJ_ECT(time)` matrices and applied that same time-dependent transform to Swiss Ephemeris DE441-derived geocentric apparent Neptune vectors in the J2000 equatorial frame. Swiss calculations used TT (not UT) and SWIEPH, with gravitational deflection disabled. AE's internal `RotateVector` convention was checked in the vendored bundle; the exported matrix must be applied as a column-vector transform (transpose of the stored matrix layout).

### Transformed Swiss station roots

| Event | Swiss default ECT root | Swiss EQJ vector + AE ECT transform | AE ECT root | Difference from AE |
|---|---:|---:|---:|---:|
| 2027-07-09 retrograde | 22:41:13.792 | 22:48:54.060 | 22:49:58.348 | -64.288 s |
| 2027-12-15 direct | 09:06:20.320 | 09:37:48.321 | 09:42:40.686 | -292.365 s |

All times UTC. The transformed roots were found by applying the AE time-dependent `Rotation_EQJ_ECT(time)` to Swiss EQJ position vectors and solving the transformed longitude-rate zero. The matrix grid is sampled every 10 seconds, linearly interpolated, and the transformed longitude derivative uses a five-point 1-minute stencil. Reported root residuals are near zero. This is a diagnostic experiment, not a direct Horizons validation.

### Interpretation

This is evidence that the time-dependent ecliptic/frame transformation materially contributes to the station-time discrepancy: applying AE's ECT transform to the same Swiss EQJ vectors shifts the roots by about +7m40s (July) and +31m28s (December) relative to Swiss's own default apparent ecliptic roots, bringing them much closer to AE's roots. However, it does not fully reproduce AE: residuals remain about 64 seconds in July and 4m52s in December. Therefore the coordinate transform is a significant contributor but not yet the complete explanation. Remaining differences may arise from apparent-place conventions, aberration/light-time handling, EQJ/ICRS frame bias, or the underlying ephemeris/vector model. Further controlled comparisons are required.

Important diagnostic caveats: the Swiss EQJ position call currently uses `FLG_EQUATORIAL | FLG_J2000 | FLG_NOGDEFL` without explicitly setting `FLG_SPEED`, since this experiment differentiates positions numerically. The 10-second AE matrix grid is linearly interpolated; a finer grid and direct AE self-consistency check should be used to confirm sub-minute root stability, especially because the July residual is only slightly above the target threshold. The earlier EQJ velocity convergence experiment found the 1–60 minute Swiss finite differences stable to roughly 1e-7 arcsec/hour in the tangent residual, while the analytic-vs-FD offset itself remained around 0.0007–0.00085 arcsec/hour in July and 0.00018–0.00023 in December; thus the finite-difference sequence converges, but the Swiss analytic speed convention remains a separate issue.

No production code was changed. The one-minute target is not yet met for both events, and this is still only Neptune / two 2027 station events. The next step is to compute AE's own EQJ vectors through the exact same exported ECT matrix and identical numerical derivative, then compare AE-vs-Swiss in the transformed frame at the same instants. Also refine the matrix grid (e.g. 1 second) to establish the stability of the transformed roots before attributing the residual.


## Matched-frame AE / Swiss rerun — 2026-12-11 (GitHub Actions run 48697121476)

The corrected matched-frame experiment was executed successfully on the validation branch at head commit `28578692daa0098d5f1a1e9c7ca412685fff4b35` (workflow run 55, job conclusion: success). The workflow artifact contains the JSON outputs for all diagnostic scripts.

The corrected pipeline now uses Swiss UTC-to-TT conversion via `swe.utc_to_jd(...)[0]` (not UT1), applies the same exported time-dependent Astronomy Engine `Rotation_EQJ_ECT(time)` transform to both engines' geocentric Neptune EQJ vectors, and uses the same five-point numerical longitude derivative. The AE rotation grid is sampled every 1 second. The AE self-check comparing the transformed AE vector with AE's own `Ecliptic(GeoVector(...))` result is at floating-point roundoff (longitude/latitude differences around 1e-11 arcsec or smaller in the sampled rows), confirming the matrix orientation and transform reproduction.

### Matched transformed-frame roots

| Event | AE transformed-vector root | Swiss DE441-derived transformed-vector root (5-min derivative) | Swiss − AE |
|---|---:|---:|---:|
| 2027-07-09 retrograde | 22:49:58.348 UTC | 22:47:45.363 UTC | -132.985 s |
| 2027-12-15 direct | 09:42:40.690 UTC | 09:36:38.507 UTC | -362.183 s |

Across the tested 0.5, 1, 2, 5, 10 and 15-minute derivative steps, the Swiss-minus-AE root difference stayed approximately -132.4 to -133.1 seconds in July and -362.1 to -362.3 seconds in December. Thus the residual is not explained by the previous 10-second matrix interpolation or by using different finite-difference stencils. The corrected run supersedes the earlier 64.288-second / 292.365-second comparison: that earlier result used UT1 in the Swiss calculation and did not pass AE's own EQJ vector through the same pipeline.

### Interpretation and limits

The exact AE self-check strongly validates the exported matrix convention and the one-second interpolation for reproducing AE's own ecliptic coordinates. It does **not** validate AE's physical ephemeris as the correct answer. Swiss uses DE441-derived compressed planetary files with Swiss Ephemeris' default apparent-place convention; the comparison is not Horizons JPLHOR and the two engines may still differ in apparent-place corrections, observer/light-time treatment, frame bias, or vector theory. The remaining 2m13s / 6m02s is therefore a real inter-engine residual under this matched transformation, not proof that either engine is correct.

The one-minute station-time goal remains **not achieved / not independently validated**. No production code or `main` branch was changed. Next: isolate apparent-place and frame conventions one at a time (including aberration, gravitational deflection, light-time/observer treatment and EQJ/ICRS bias), compare both position and tangent velocity at identical instants, then validate the chosen convention against an independently specified Horizons reference. Do not apply a fixed time correction.


## Matched-frame Swiss convention matrix — 2026-12-11

A new validation script, `validation/swiss-ae-frame-flag-matrix.py`, was added and wired into the Neptune GitHub Actions workflow. It calculates Swiss apparent geocentric EQJ vectors under selected Swiss flags, applies the identical one-second Astronomy Engine `Rotation_EQJ_ECT` matrix grid used in the matched baseline comparison, and solves each longitude-rate zero with the same five-point derivative stencil.

The first CI execution completed successfully. Its baseline reproduced the prior matched-frame residuals (approximately -132.98 s for July and -362.18 s for December). Turning gravitational deflection on, relative to the baseline configuration that explicitly disables it, shifted the roots by only about +2.4 s in July and -2.5 s in December. This supports the earlier conclusion that gravitational deflection alone cannot explain the multi-minute residual.

The initial implementation searched only +/-3 hours around the AE root. The no-aberration and true-geometric variants did not produce a root inside that window; this is a search-window limitation, not evidence that those variants have no station. The validation script was then widened to +/-12 hours. That follow-up execution has not yet been verified, so no numerical result is claimed for those two variants. The `FLG_NONUT` test is run in J2000 output coordinates, where removing nutation is expected to have little or no effect; it is a control rather than a decisive test of date-dependent nutation.

Interpretation: the matched-frame deflection test shows a seconds-scale effect, far below the 133 s / 362 s baseline differences. Aberration and geometric/apparent-position choices remain high-priority variables, but their matched-frame root shifts must be measured with the widened search before drawing conclusions. No production code, `main`, or application behavior was changed.


## Bounded matched-frame aberration and light-time controls — 2026-12-11

The expanded validation run completed successfully (GitHub Actions run [48700617100](https://github.com/jurinicco3-cp/oz/actions/runs/48700617100), branch `validation/swisseph-de441-station`). The AE `Rotation_EQJ_ECT` one-second grid now covers +/-22,000 seconds around each AE station root. Both vector interpolation and rotation-matrix interpolation explicitly reject requests outside the sampled grid. The station search is bounded to +/-5 h 30 min, leaving the full +/-30-minute five-point derivative stencil inside the grid. This fixes a flaw in the preceding +/-12-hour experiment: the original grid covered only +/-11,000 seconds, so roots outside that grid had been computed using matrix extrapolation. Those earlier out-of-grid roots are invalid and are superseded by this run.

### Matched AE aberration toggle

The grid now contains both AE `GeoVector(Neptune, time, true)` and `GeoVector(Neptune, time, false)` vectors. Both branches use the same AE EQJ-to-ECT rotation and the same five-point derivative. At the 5-minute derivative step:

| Event | AE aberration on | AE aberration off | Change |
|---|---:|---:|---:|
| July 2027 | 22:49:58.352 UTC | 18:43:33.025 UTC | -14,785.327 s |
| December 2027 | 09:42:40.690 UTC | 05:32:45.387 UTC | -14,995.303 s |

### Matched Swiss flag controls

| Event | Swiss baseline | Swiss no aberration | Swiss TRUEPOS | Swiss − AE (both aberration off) |
|---|---:|---:|---:|---:|
| July 2027 | 22:47:45.363 | 18:41:27.497 | 18:41:28.147 | -125.528 s |
| December 2027 | 09:36:38.507 | 05:26:37.766 | 05:26:38.361 | -367.621 s |

The important result is that turning aberration off moves both engines' station roots by roughly 4.1 hours, but the shift itself agrees closely: the AE-vs-Swiss difference in aberration-induced shift is about 7.46 seconds in July and 5.44 seconds in December. More importantly, after disabling aberration in both engines, a residual remains: Swiss is about 125.5 seconds earlier in July and 367.6 seconds earlier in December. Therefore aberration is not the cause of the multi-minute inter-engine residual.

Swiss `FLG_TRUEPOS` versus `FLG_NOABERR` differs by only about 0.65 seconds (July) and 0.60 seconds (December) at the 5-minute stencil. Given that the baseline already disables gravitational deflection, this is consistent with the isolated light-time contribution to these station roots being sub-second in this setup. Enabling gravitational deflection moves the baseline roots by +2.38 seconds (July) and -2.55 seconds (December), again far below the residual. `FLG_NONUT` and `FLG_ICRS` remain effectively unchanged in this J2000 vector setup; this does not test nutation in a date-ecliptic output frame.

### Interpretation

The tested toggles (aberration, light-time via TRUEPOS-vs-NOABERR, gravitational deflection, and the tested J2000/ICRS controls) do not explain the remaining 2m06s / 6m08s residual. The next priority is to compare the actual EQJ position and tangent-velocity vectors at identical TT instants under matched aberration settings, then inspect frame bias / precession-nutation handling and the underlying planetary theory. No fixed time correction is justified. No production code or `main` branch was changed; all work remains validation-only.


## EQJ position and tangent-velocity residuals — 2026-12-11

The successful bounded run's `eqj-vector-comparison.json` was also inspected. At the AE station instants, the Swiss DE441-derived and AE apparent geocentric EQJ vectors differ by approximately 14.56 arcseconds in total angular separation in July and 14.36 arcseconds in December. Their tangent-plane position differences are approximately 14.56 and 14.36 arcseconds, respectively. The values remain nearly unchanged when both calculations disable aberration, consistent with the station-root experiment: aberration is not the source of the multi-minute residual.

When both vector derivatives are compared using the same finite-difference stencil, the tangent-velocity differences are much smaller, approximately 0.000156 arcsec/hour in July and 0.000181 arcsec/hour in December at the AE roots. The Swiss analytic speed should not be mixed into that matched comparison: the Swiss analytic-vs-finite-difference tangent-velocity discrepancy is itself larger (roughly 0.000766 arcsec/hour in July and 0.000197 arcsec/hour in December in the sampled rows). The station-root comparison therefore continues to rely on the same numerical derivative for both engines.

The remaining position mismatch points toward the underlying planetary vector theory or a subtle vector/frame pipeline difference rather than the tested apparent-place toggles. Next: compare Swiss SWIEPH and Moshier EQJ vectors with AE at identical TT instants, then test frame-bias and vector-theory differences separately. No production code or `main` branch was changed.


## Swiss Moshier vs SWIEPH vs Astronomy Engine EQJ vectors — 2026-12-11

The EQJ vector comparison was extended to calculate Swiss Moshier as well as the SWIEPH DE441-derived ephemeris, using the same TT instants, geocentric apparent vector convention, J2000 equatorial output, disabled gravitational deflection, and matched aberration-on/off branches. GitHub Actions run [48701283619](https://github.com/jurinicco3-cp/oz/actions/runs/48701283619) completed successfully.

At the AE station instants, the tangent-plane position differences are approximately:

| Event | AE − Swiss SWIEPH | AE − Swiss Moshier | Swiss SWIEPH − Moshier |
|---|---:|---:|---:|
| July 2027 | 14.56 arcsec | 14.72 arcsec | 0.463 arcsec |
| December 2027 | 14.36 arcsec | 14.51 arcsec | 0.446 arcsec |

The aberration-off branch gives the same pattern: AE remains about 14.34–14.74 arcsec from the Swiss vectors, while SWIEPH and Moshier remain within about 0.44–0.46 arcsec of one another. This makes the DE441-derived file itself an unlikely explanation for the approximately 14.5-arcsecond position mismatch. The larger discrepancy is consistently between Astronomy Engine and the two Swiss calculation modes, pointing toward AE's underlying planetary vector theory or a remaining vector/frame pipeline convention.

Next: use JPL Horizons as an independent reference, with target Neptune, geocentric observer, TT/TDB handling, ICRF/J2000 frame, and aberration/light-time correction explicitly matched. The Horizons comparison must be based on vectors and not just displayed ecliptic longitude. No production code or `main` branch was changed.


## JPL Horizons independent reference — pending

Added `validation/horizons-neptune-vector-reference.py` and wired it into the validation workflow. It requests geocentric Neptune state vectors from JPL Horizons (`COMMAND=899`, `CENTER=500@399`) in the ICRF frame (`REF_PLANE=FRAME`, `REF_SYSTEM=ICRF`), with `LT+S` for aberration-on comparisons and `LT` for aberration-off comparisons. The first CI attempt found a Horizons API input issue: TLIST calendar entries must be individually quote-wrapped, rather than wrapped as one newline-separated quoted string. The script has been corrected to quote each time separately. The corrected GitHub Actions run is still in progress; no independent Horizons result is claimed until its artifact is available and inspected.


## Independent JPL Horizons vector check — 2026-12-11

The corrected Horizons API request completed successfully in [GitHub Actions run 48701744789](https://github.com/jurinicco3-cp/oz/actions/runs/48701744789). The request used Neptune center (ID 899), Earth geocenter (500@399), ICRF frame (`REF_PLANE=FRAME`, `REF_SYSTEM=ICRF`), AU/AU-day state vectors, and separate `LT+S` and `LT` correction branches. The official API documentation defines `LT+S` as light-time corrected vectors with stellar aberration and `LT` as light-time corrected vectors without the stellar-aberration correction. <Cite ref="turn514963search0"/>

At the July and December AE station sample instants, tangent-plane position residuals against Horizons were:

| Event / correction | AE | Swiss SWIEPH DE441-derived | Swiss Moshier |
|---|---:|---:|---:|
| July, LT+S | 14.5600 arcsec | 0.0287 arcsec | 0.4361 arcsec |
| December, LT+S | 14.3600 arcsec | 0.0281 arcsec | 0.4199 arcsec |
| July, LT | 14.5858 arcsec | 0.0287 arcsec | 0.4321 arcsec |
| December, LT | 14.3413 arcsec | 0.0281 arcsec | 0.4150 arcsec |

This is strong independent evidence: Swiss SWIEPH agrees with JPL Horizons to roughly 0.03 arcsec at these samples, whereas AE differs by roughly 14.5 arcsec. Moshier is also substantially closer to Horizons than AE, but is about 0.4 arcsec away. The same pattern holds with stellar aberration enabled and disabled. The remaining discrepancy is therefore very likely in the Astronomy Engine planetary-vector theory or its vector pipeline, not in the DE441-derived Swiss planetary file.

Horizons was queried with `TIME_TYPE=UT` using the same UTC calendar labels; UT-vs-UTC and Earth-orientation offsets remain a sub-second limitation. The next experiment is to solve the station roots directly from dense Horizons vector samples, applying the same AE EQJ-to-ECT transform and numerical derivative. No production code or `main` branch was changed.


## Dense JPL Horizons station-root cross-check — 2026-12-11

A validation-only workflow now requests dense geocentric Neptune (physical center 899) ICRF state vectors from JPL Horizons around each candidate station. The vectors use `VEC_CORR=LT+S` (light-time plus stellar aberration), `REF_SYSTEM=ICRF`, `REF_PLANE=FRAME`, and `TIME_TYPE=UT`. Each sample is transformed with the same 1-second Astronomy Engine EQJ-to-ECT rotation grid, then differentiated using the same five-point central-difference longitude-rate method. Horizons documents LT+S as the astrometric state corrected for stellar aberration and permits UT for vector tables. <https://ssd-api.jpl.nasa.gov/doc/horizons.html>

Successful workflow: https://github.com/jurinicco3-cp/oz/actions/runs/48702133998 (artifact `swisseph-neptune-station-comparison`).

| Event | Horizons LT+S root (UTC) | Swiss matched-frame root (UTC) | AE root (UTC) | Horizons − Swiss | Horizons − AE |
|---|---:|---:|---:|---:|---:|
| 2027-07-09 | 22:49:28.915 | 22:47:45.363 | 22:49:58.352 | +103.552 s | -29.437 s |
| 2027-12-15 | 09:35:22.085 | 09:36:38.506 | 09:42:40.690 | -76.421 s | -438.604 s |

The Horizons root is estimated by linear interpolation of a five-point derivative sampled at approximately 10-second intervals (121 samples over a 20-minute window). Therefore the millisecond digits are numerical interpolation output, not a claim of millisecond ephemeris accuracy. The July root is closer to AE, while the December root is closer to Swiss; the independent root comparison does not support a single uniform correction or a blanket conclusion that one implementation is always closer. This is a significant qualification to the earlier same-instant vector comparison: excellent SWIEPH agreement in position at selected epochs does not by itself establish agreement in the time derivative or station instant.

Horizons vector requests used UT, which the API documentation identifies as an allowed vector-table time type; future UT is represented as UTC in the Horizons system. The remaining time-scale/EOP distinction is sub-second, smaller than the observed 29–439 second root offsets, but should be made explicit in any final precision claim. The station-time goal of one minute is **not yet demonstrated for both events**. Further work should compare Horizons and Swiss/AE longitude-rate curves on a common dense time grid, verify frame-matrix time dependence and derivative conventions, and repeat at additional dates/planets. Validation branch only; no production code or `main` changes.


## Common-grid dense longitude-rate comparison — 2026-12-11

The dense station experiment was upgraded so that Horizons, Swiss SWIEPH, and Astronomy Engine are compared at the **same 121 epochs**, spaced by approximately 10 seconds, rather than comparing independently calculated station roots only. At each epoch:
- Horizons supplies geocentric Neptune 899 ICRF LT+S vectors (`CENTER=500@399`, `REF_PLANE=FRAME`, `REF_SYSTEM=ICRF`, `TIME_TYPE=UT`).
- Astronomy Engine supplies its exact apparent geocentric EQJ vector at that epoch.
- Swiss SWIEPH supplies its apparent geocentric EQJ position, with TT derived from the same displayed UTC epoch and the DE441-derived ephemeris file explicitly required.
- All three vectors are transformed with the same AE EQJ-to-ECT rotation matrix interpolation and differentiated with the same five-point central-difference stencil on the same 10-second grid.

Successful run: https://github.com/jurinicco3-cp/oz/actions/runs/48703772287 (artifact `swisseph-neptune-station-comparison`).

| Event | Horizons LT+S root UTC | Swiss SWIEPH root UTC | AE root UTC | Swiss − Horizons | AE − Horizons |
|---|---:|---:|---:|---:|---:|
| 2027-07-09 | 22:49:28.914 | 22:47:46.722 | 22:49:58.366 | -102.193 s | +29.452 s |
| 2027-12-15 | 09:35:22.084 | 09:36:38.561 | 09:42:40.574 | +76.477 s | +438.490 s |

The full-window RMS difference of each engine's longitude-rate curve relative to Horizons (20-minute window, 117 shared derivative epochs) is:

| Event | Swiss SWIEPH RMS | Astronomy Engine RMS | Closer curve |
|---|---:|---:|---|
| July 2027 | 0.00009769 arcsec/hour | 0.00002793 arcsec/hour | AE |
| December 2027 | 0.00007548 arcsec/hour | 0.00043279 arcsec/hour | Swiss |

At the interpolated Horizons station epoch, the signed speed residuals (engine minus Horizons) are -0.0000978521 / +0.0000277685 arcsec/hour for Swiss / AE in July, and -0.0000755448 / -0.0004326748 arcsec/hour in December. The result confirms a seasonal reversal: AE's rate curve is closer in July, whereas Swiss SWIEPH is closer in December. This is not consistent with a single constant time correction or a blanket claim that either engine is uniformly closer.

The common-grid finite-difference roots are stable against the earlier dense-root experiment: AE changes by only hundredths/tenths of a second and Swiss by about 1.4 s in July / 0.05 s in December, consistent with differences in exact epoch grids and derivative implementation. The root offsets remain far above one minute for at least one engine/event pair, so the one-minute station-time goal is still **not demonstrated**. This experiment shares the AE time-dependent ECT transformation across all engines; it isolates their transformed apparent-vector curves but does not independently validate AE's ECT matrix as the exact Horizons date-ecliptic frame. Horizons vector tables permit UT; JPL documents that after 1962 its UT output is UTC for its system, while Swiss receives TT derived from the displayed UTC epochs. Future EOP/leap-second representation remains a sub-second caveat. API documentation: https://ssd-api.jpl.nasa.gov/doc/horizons.html and https://ssd.jpl.nasa.gov/horizons/manual.html.

A transient CI failure during development was caused by the new Swiss sampling helper not setting `SWEPH_PATH`; this was corrected before the successful run. No production code or `main` changes.


## Independent AE EQJ-to-ECT frame check against Horizons — 2026-12-11

A separate position-frame check was added and completed in Actions run 48706286658 (run 112, success; artifact `swisseph-neptune-station-comparison`). For each of the same 121 epochs in the July and December station windows, the test requests (a) Horizons geocentric Neptune ICRF LT+S vectors and (b) Horizons observer quantity 31 ecliptic-of-date apparent longitude/latitude. It transforms the Horizons vectors with the interpolated AE `Rotation_EQJ_ECT` matrix and compares the result directly with quantity 31. This avoids using AE's own `Ecliptic()` as the external reference.

| Event | Horizons vector → AE ECT vs Horizons q31 longitude RMS | Latitude RMS | AE vector → Horizons q31 longitude RMS | Latitude RMS |
|---|---:|---:|---:|---:|
| July 2027 | 0.07244 arcsec | 0.00483 arcsec | 11.28320 arcsec | 9.29671 arcsec |
| December 2027 | 0.05794 arcsec | 0.00283 arcsec | 11.13346 arcsec | 9.14909 arcsec |

The independently transformed Horizons vectors agree with Horizons quantity 31 to within about 0.073 arcsec in longitude and 0.005 arcsec in latitude across both windows. The small, nearly constant longitude offset is larger than the quantity-31 printed-angle quantization alone, so it should not be described as pure rounding; likely frame-realization/apparent-place convention differences remain to be isolated. Nevertheless, this is orders of magnitude smaller than the AE-vector residuals. AE's own apparent geocentric vectors transformed through the same matrix differ from Horizons quantity 31 by roughly 11.1–11.3 arcsec in longitude and 9.1–9.3 arcsec in latitude (combined angular separation around 14.4–14.6 arcsec).

**Interpretation:** the AE EQJ-to-ECT matrix convention and time dependence are independently supported by the Horizons-vector control. The large AE-vs-Horizons residual is therefore not explained by a gross error in the shared ECT rotation matrix; attention should shift to the AE underlying apparent planetary vector pipeline, frame realization, or remaining apparent-place convention differences. This is a position comparison only and does not independently validate the derivative of the rotation matrix or station-time accuracy. The one-minute station-time target remains unproven. Horizons q31 angles are printed to 7 decimal degrees (~0.00036 arcsec per coordinate), and ICRF vs AE EQJ frame-bias and apparent-place conventions remain caveats. No production code or `main` changes.


## 2026-12-11 — XYZ component comparison (Actions run 119)

The validation-only script `validation/neptune-vector-component-comparison.py` completed successfully in GitHub Actions run 119 (ID 48709382637). The uploaded artifact is `swisseph-neptune-station-comparison`; its result file is `neptune-vector-component-comparison.json`. Each event contains 121 shared epochs at 10-second spacing.

| Event | Engine vs Horizons | X residual RMS (AU) | Y residual RMS (AU) | Z residual RMS (AU) | Tangent-position RMS |
|---|---|---:|---:|---:|---:|
| July 2027 | Swiss SWIEPH | 1.84e-6 | 2.37e-6 | 3.20e-6 | 0.03048 arcsec |
| July 2027 | Astronomy Engine | 0.003287 | 0.002007 | 0.001250 | 28.15 arcsec |
| December 2027 | Swiss SWIEPH | 1.90e-6 | 2.45e-6 | 3.07e-6 | 0.03036 arcsec |
| December 2027 | Astronomy Engine | 0.002504 | 0.001428 | 0.001376 | 22.20 arcsec |

AE-minus-Horizons X changes sign between the two seasons (+0.003287 AU in July, -0.002504 AU in December); Y and Z residuals remain positive. At the selected center epochs, AE-minus-Swiss is (+0.0032888,+0.0020043,+0.0012537) AU in July and (-0.0025021,+0.0014251,+0.0013791) AU in December. This is consistent with a non-constant, season-dependent vector discrepancy and rules out a single fixed XYZ offset as an adequate explanation.

The five-point position-derived velocity residuals (AE vs Horizons, component RMS) are X/Y/Z = (1.140e-5, 2.140e-6, 1.636e-7) AU/day in July and (1.097e-5, 1.318e-6, 4.057e-7) AU/day in December. Swiss velocity-component residual vector RMS is ~5.31e-7 AU/day (July) and ~5.31e-7 AU/day (December). These are Cartesian component diagnostics, not directly the apparent ecliptic longitude-rate residual; projection onto the tangent direction is required before drawing station-time conclusions.

**Frame caveat requiring correction:** Horizons was queried with `REF_SYSTEM=ICRF`, while Swiss and AE vectors are EQJ. The current diagnostic applies the AE EQJ-to-ECT rotation matrix directly to all three, without an explicit ICRF-to-EQJ frame-bias conversion for Horizons. Thus the very small Swiss/Horizons residual is encouraging but must not yet be presented as a fully frame-consistent sub-arcsecond validation. Horizons `TIME_TYPE=UT` vs UTC/EOP is also a remaining time convention caveat. Next step: implement and independently test the ICRF-to-EQJ frame-bias conversion (and time convention), rerun the component comparison, then project position/velocity residuals onto tangent/ecliptic longitude-rate directions. No production code or `main` changes; the one-minute station-time target remains unproven.
