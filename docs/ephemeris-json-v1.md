# Ephemeris JSON v1
Status: implementation contract frozen for integration; two-year regression passed; deployment and consumer tests pending.
Annual UTC partition. All event timestamps ISO 8601 UTC with Z; positions start_utc may use +00:00. End exclusive for events, inclusive final position sample. Consumers must load adjacent years for local-day or orb windows crossing UTC year boundaries; never extrapolate.
## positions.json
schema_version: 1; start_utc; step_seconds: 3600; columns: longitude_deg, latitude_deg, longitude_rate_deg_day; bodies: map of sun, moon, mercury, venus, mars, jupiter, saturn, uranus, neptune, pluto to arrays of numeric triples. 8761 rows per body in ordinary year, 8785 in leap year. Longitude [0,360), latitude [-90,90], signed rate degrees/day. Interpolate longitude along shortest wrapped arc, latitude linearly. Rate interpolation not yet validated; exact station and ingress events authoritative for state changes. Leap-second handling beyond tested years requires review.
## events.json
schema_version: 1; year: integer; events: sorted array. Each event has type and utc.
- ingress: body, from_sign, to_sign (0 Aries through 11 Pisces), direction (+1 or -1).
- aspect: bodies (canonical order above), angle (0,60,90,120,180), oriented_angle (0,60,90,120,180,240,270,300), direction (+1/-1, 0 exact tangent). Oriented angle is first longitude minus second modulo 360.
- station: body, retrograde boolean (state after event).
voc: array of start_utc, end_utc, last_aspect (aspect object or null). Half-open intervals, full endpoints even across year boundary. Deduplicate identical intervals when merging years. Null means no exact major aspect in lunar sign interval. No-aspect policy starts VOC at ingress; simultaneous aspect/ingress belongs to new sign; tangent ingress excluded. These policies are adopted for integration; synthetic production builder tests passed. Numerical simultaneity remains a limitation.
## manifest.json
schema_version, year, start_utc, end_utc, kernel_sha256, versions, targets, frame, time_search, time_storage, timescale, position_step_seconds, files (SHA256 of positions.json and events.json), status, edge_policy. Candidate status is not release approval. Unknown schema versions must be rejected.
## Release gates
2026–2027 individual regression passed (partial convention match). Cross-year consumer tests, coverage guards and dependency/asset notices remain release gates. Generator manifest candidate/provisional labels remain until release. No interpretation or orb duration stored in this astronomy layer. Annual file split is initial contract; transport may later be chunked without changing event semantics.
