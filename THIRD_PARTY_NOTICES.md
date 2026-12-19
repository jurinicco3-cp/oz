# Third-party notices / ライセンス確認
2026-12-11 — 天文データ生成基盤の確認。全素材の監査完了を意味しない。

## Production generation (CI only)
| Package | Version | License family | Source |
|---|---|---|---|
| Skyfield | 1.53 | MIT | https://github.com/skyfielders/python-skyfield/blob/1.53/LICENSE |
| jplephem | 2.23 | MIT | https://pypi.org/project/jplephem/2.23/ |
| sgp4 | 2.24 | MIT | https://pypi.org/project/sgp4/2.24/ |
| NumPy | 2.2.6 | BSD | https://pypi.org/project/numpy/2.2.6/ |
| SciPy | 1.15.3 | BSD | https://pypi.org/project/scipy/1.15.3/ |
| certifi | not pinned | MPL-2.0 | https://pypi.org/project/certifi/ |

Python packages are installed in CI, not bundled in the browser. Retain original copyright and license notices if redistributing software; bundled native dependencies may have additional notices. This inventory is not a substitute for full license texts. Exact installed distribution notices, certifi version and existing browser assets remain to be audited before release.

## Astronomical data attribution
Planetary and lunar ephemeris: NASA Jet Propulsion Laboratory (JPL), DE440s.
Park, R. S., Folkner, W. M., Williams, J. G., and Boggs, D. H. (2021), The JPL Planetary and Lunar Ephemerides DE440 and DE441, Astronomical Journal 161, 105. https://doi.org/10.3847/1538-3881/abd414
Kernel: https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de440s.bsp
SHA256: c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2
NAIF rules: https://naif.jpl.nasa.gov/naif/rules.html — commercial SPICE use and redistribution of unmodified NAIF kernels permitted. No BSP distributed by the intended browser app; numerical JSON only. No NASA/JPL endorsement implied.

## Validation only
As of 2026-12-19, legacy Astronomy Engine browser assets and Swiss Ephemeris-specific workflows/scripts were removed from the current integration branch. Historical reports and Git history remain; this does not attest that all rights or license obligations for historical material have been resolved.

SpiceyPy, Astropy, PyERFA and Swiss Ephemeris are validation tools, not production dependencies. Swiss Ephemeris AGPL/professional dual-license obligations must be respected independently; do not bundle its code or binaries. Review any existing copied third-party validation code before redistribution.

## Project rights and hosting
No blanket open-source license is granted to original project code or interpretation text by this notice. Existing third-party rights remain intact. Public repository visibility does not itself grant a general reuse license; GitHub terms still apply.
GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits — free astrology is the intended primary purpose, advertising ancillary. Not a guarantee of hosting approval; review actual monetization and ad network terms before enabling ads.

## Remaining release gates
- Audit existing JS libraries, fonts, images, icons, texts, copied snippets and validation assets, including any remaining copied material; old Astronomy Engine browser assets have been removed from the current branch.
- Record exact installed dependency versions and original license files; preserve required notices for redistributed components.
- Add user-facing data attribution; verify deployed files contain no Python packages, BSP or Swiss Ephemeris binaries.
- Confirm rights-holder attribution with owner; no invented owner name or new project-wide license.
