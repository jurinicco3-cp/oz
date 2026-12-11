# Skyfield adoption decision — 2026-12-11

Engine selected for implementation, not yet deployed. SPECIFICATIONS.md now records the adopted architecture on this branch; main remains unchanged.

## Calculation specification
- Skyfield 1.53, JPL DE440s, SHA256 c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2.
- Offline Python generation; static JSON consumed by browser. No Swiss Ephemeris in production generation or runtime.
- Tropical geocentric apparent true ecliptic of date: earth.at(t).observe(target).apparent().frame_latlon(ecliptic_frame). TT for search, TDB for ephemeris evaluation, UTC for storage, user timezone for display. Preserve unrounded values.
- Sun 10, Moon 301, Mercury 199, Venus 299, Mars through Pluto system barycenters 4–9; Earth 399. Barycenters are not planet centers.
- Sign intervals [0,30), etc.; normalize longitude to [0,360). Ingress requires actual sign change; tangent alone is not ingress.
- Stations: eight planets, actual velocity sign reversal. Major aspects 0,60,90,120,180 degrees, both orientations where distinct. Exact event separate from orb/interpretation duration. Tangent exact aspect policy proposed: one event if exact equality is established, not merely near contact.
- VOC: Moon with other nine bodies, last exact major aspect in current sign interval until next ingress; half-open intervals. Proposed no-aspect policy: VOC starts at ingress. Exact simultaneous ingress/aspect assigned to new sign. Policies adopted for integration; synthetic production VOC tests passed; numerical simultaneity remains a limitation.
- Whole Sign Solar Houses unchanged.
- Initial generation period 2026–2027 UTC; annual regression required, include padding across year boundaries, no extrapolation outside generated coverage.
- Production generator must validate event order, uniqueness, coverage, interval integrity, local-date assignment, and missing-data behavior. Pin dependencies and record hashes, time-scale inputs and schema version.

## Evidence
- 2026–2028 stations: 52/52 within 60 s vs SPICE/ERFA, max 2.229 s.
- 2027 positions: 29,690 samples, max longitude 2.045 arcsec, latitude 4.071 arcsec; ingress 212/212 max 1.600 s; aspects 1119/1119 max 25.139 s; VOC starts 161/161 max 0.113 s, ends 160/160 max 0.0011 s.
- 3 h vs 15 min grid: counts and labels match. Extrema audit: 17 longitude and 74 relative-angle extrema, no additional crossings or near contacts found.
- Comparisons are numerical evidence for tested periods, not absolute accuracy or completeness guarantees. SPICE CN+S omits gravitational deflection. Synthetic tests are not production detector tests.
- See validation/results/ for archived evidence.

## Licensing review
- Skyfield 1.53 MIT, original license verified: https://github.com/skyfielders/python-skyfield/blob/1.53/LICENSE . Retain copyright and permission notice when distributing software or substantial portions. No obligation to MIT-license independent astrology code.
- NAIF official rules https://naif.jpl.nasa.gov/naif/rules.html permit commercial use of SPICE components and redistribution of unmodified NAIF kernels. Use DE440s offline, do not ship BSP, credit NASA/JPL and Park et al. (2021), The JPL Planetary and Lunar Ephemerides DE440 and DE441.
- Dependency version/license inventory and third-party notices for production generator remain release gates; no blanket license applied to project. Audit existing assets separately.
- GitHub Pages commercial hosting restrictions: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features and https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies . Development hosting retained; commercial hosting and ad network approval to be reviewed before monetization.
- No legal guarantee; no production changes in this decision.

## Final regression
Run 48733917294 passed both years; see results/release-quality-2026-2027.json. Deployment pending.
