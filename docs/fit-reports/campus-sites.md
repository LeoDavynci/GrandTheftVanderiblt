# Campus site updates

This branch adds 23 exterior fits to previously footprint-only buildings and refines six existing residence fits. Rothschild spans two OSM records. The additions use OSM footprints, USGS roof heights, baked grade, mapped paths and Metro Nashville's 2026 aerial layer. The exact aerial flight date is not confirmed. No new interiors or third-party image assets are included.

| Batch | Buildings and changes |
| --- | --- |
| Residence refinements | Rothschild: grounded retaining edges and approaches, deeper tracery. Carmichael: deeper West End arcade and oriel, closer railing spacing. McGill: stone doorway surround. Tolman: brick court returns that leave the center walk open. Cole: window-bay coping and grade-adjusted door. Lewis: apron, stair landing and ramp foundation. |
| Academic and campus | E. Bronson Ingram Studio Art Center: skewed wings, rounded end and open triangular court. Bishop Joseph Johnson Center: stepped wings and tower. Curb Center / John Seigenthaler Center: intersecting pitched roofs. Kennedy Center and Werthan Building: stepped roof volumes and equipment. University School of Nashville: linked wings. Amphitheatre: covered stage with an open front. |
| Medical | Stallworth Rehabilitation Hospital: distinct wings and open garden. Vanderbilt Psychiatric Hospital: central spine and stepped wings. Medical Arts: slab tower with several rooftop volumes. |
| Residential | Four Village Townhomes records: independently aligned stepped roof and entry layouts. Private Residence / Staff Apartment: narrow projecting return beside Zeppos, not a detached house. |
| Infrastructure and commercial | Terrace Place Garage, Power House and Peabody Maintenance: stepped service and rooftop volumes. Vanderbilt Village Commercial, Marriott, Loews Vanderbilt Plaza Hotel, Holiday Inn Nashville-Vanderbilt and Sportsman's Grille: distinct podiums, rooflines and entrances. Garage decks are not driveable interiors. |

Residence elevations use the reference sets linked in the [Alumni Lawn](alumni-lawn-residence-halls.md), [Highland Quad](highland-quad.md), [Rothschild](rothschild-college.md) and [Carmichael](carmichael-college.md) reports. For the new fits, exterior finishes, facade details and individual doors are estimates where the aerial does not show them. All 23 retain photo-review flags.

## Demolished buildings

The source OSM snapshot predates these demolitions. Both world generators skip the old IDs, so the playable map has no building, collision shell, or door prompt from either record. The source data stays intact. Neither site counts as a completed exterior or a missing fit.

| Former building | OSM ID | Evidence |
| --- | --- | --- |
| Community Partnership House | `way/544597260` | [Vanderbilt's August 2025 construction update](https://news.vanderbilt.edu/2025/08/25/campus-transformation-updates-garland-hall-and-firstbank-stadium-south-end-zone-completion-and-more/) confirms demolition over summer 2025. |
| Stapleton House | `way/1052134886` | [Vanderbilt University Archives](https://exhibitions.library.vanderbilt.edu/sesqui-1945-2024/item/vu-new-womens-quadrangle/) identifies Stapleton as one of the four Branscomb dorms and dates demolition of the quadrangle to October 2025. |

The 2026 Metro Nashville aerial shows construction at both locations. This change does not model replacement colleges or construction equipment. It covers only the two records in the requested batches. Other former Branscomb records (Lupton, Scales, Vaughn House and the market) remain in the snapshot for separate review. Vaughn House is distinct from Vaughn Home.

## Verification

- Compared generated records with the pre-batch branch: 23 footprint fallbacks gained massing, seven existing records changed across six residences, and two retired IDs were removed from both world outputs. Rand Hall is unchanged.
- The Babylon walker reached each of the 23 new doors using baked terrain and nearby building collision geometry. This probe does not include props, traffic or interior interactions. The Village Commercial threshold was lowered after the approach check found a 25 cm height difference; the follow-up measured 2 cm.
- Spec generation and mesh validation passed: 1,115 active records, 873 fitted, 242 footprint fallbacks, and 1,223 doors. The test suite passed all 725 tests, and the production build passed with Node 24.
- Reviewed same-camera before-and-after meshes. These omit textures, terrain and props. The browser spot check was blocked because Playwright's Chromium executable was missing. Full in-game visual checks, independent photo scores and real-laptop FPS are pending.
