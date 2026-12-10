# Calhoun Hall fit report, round 3 (final)

Validator: independent, judged cold against the 2026-12-10 Google Earth set. Round 1 scored 78, round 2 scored 83.

## Scale
`.claude/skills/building-fit/rubric.md`, 100 points: plan 20, heights 15, roofs 10, facade 15, site parts 25, colors and materials 10,
no regressions 5. MATCH = full points, CLOSE = half or more, OFF = under half. Lidar (`public/world/lidar-massing.json`,
way/261715433) wins on height. `tools/fit/score.ts` does not exist, so the score is rubric-only: no silhouette or edge numbers.

**Total: 87 / 100** (denominator 100, nothing excluded). Pass bar 90 not met after the third round. Tests and build pass.

## Freshness
`shared/fitCalhoun.ts` last written 22:30:37. Clean renders were written 22:33:56 to 22:36:23, all after the code. Renders are fresh.
Pairs used: ge-e vs ge-east-low-h270, ge-se vs ge-portico-se-h315-t72, east-arch vs ge-ground-east-h270, portico vs portico-se
t60/t72, bird-top vs structure/top, s vs ge-h0-t65 (plus e, w, n, bird-oblique checked for regressions).
Note: `ge-e-clean` is framed from higher and further than the reference, and `east-arch-clean` is a whole-building ground view,
so the arch comparisons are by proportion, not by pixel.

## Scores per rubric item
| Item | R1 | R2 | R3 | Delta | Result | Notes and numeric fix |
|---|---|---|---|---|---|---|
| Plan and silhouette (20) | 17 | 18 | 18 | 0 | MATCH | Main block, pavilions, east wing, NE notch and the gable bay still line up in `bird-top-clean`. Wing not trimmed; the validator accepts the builder's OSM argument (footprint u -104.75 to -81.2). Residual about 0.8 m of length per end is unproven, so no points moved. |
| Heights within 10 percent (15) | 12 | 13 | 13 | 0 | CLOSE | Eaves 20 and 19.3, pavilion ridges, bay apex 2.5 m over shoulders all hold. Open item: wing north end kept as a parapet gable against lidar 21.5 hip. Fix only if a clean north-end view shows a hip: north end eave 19.3 to 21.0 m. |
| Roof shapes and colors (10) | 8 | 7 | 8 | +1 | CLOSE | `calhounSlate` [0.58,0.60,0.64] is applied (config line and fitCalhoun SLATE). Roof now reads light grey-blue and is clearly paler than round 2. Still a flat tone under the sun: the ref is a bright white-grey speckle (about 0.65 to 0.70 where lit in `ge-east-low-h270`). Fix: base to about 0.64, 0.66, 0.68 and add roughly 8 percent noise; no ridge lines in render. |
| Facade (15) | 10 | 11 | 12 | +1 | CLOSE | Zones below. |
| Site parts (25) | 19 | 21 | 22 | +1 | CLOSE | Parts below. |
| Colors and materials (10) | 7 | 8 | 9 | +1 | CLOSE | Brick [0.74,0.43,0.32] now reads salmon-red in sun like `ge-portico-se-h315-t72`; ashlar limestone cream matches the stone mass. Remaining: ref brick is a touch more orange on lit faces (about +0.03 red) and stone more white-cream. Roof counted above. |
| No regressions (5) | 5 | 5 | 5 | 0 | MATCH | West, south, north, east and oblique views still read as the same building. |
| **Total** | 78 | 83 | **87** | +4 | | |

### Facade zones
| Zone | Result | Detail |
|---|---|---|
| East gable bay, upper floors | MATCH (close) | Dark 0.15 m jamb bands now run beside the three-sash column in `ge-e-clean`, like the dark recess legs in `ge-east-low-h270`. Sashes 1.0 x 2.3 m read right against the ref (photo glass about 0.8 x 2.2 m, frame included about 1.0). Ref column also has a visible stone sill under each row (white blocks); render has a thin sill only. |
| East wing face beside the bay | CLOSE | Rows and pairs match. Ref pairs are slightly narrower-spaced. |
| East wing south gable face | MATCH | Arch over paired sashes matches `ge-portico-se-h315-t72`. |
| East wing north face | CLOSE | No close photo. |
| Main block west face | CLOSE | Still unconfirmed 4 vs 5 rows (`ge-h90-t65` blurry). |
| Ground floor, limestone | MATCH | 8.5 m coursed ashlar, doors now 1.4 x 3.0. |
| Main pavilion gables | MATCH | `s-clean` vs `ge-h0-t65`: arch over three lights, stone frame column, matches. |

## The two east arches (user focus)

### (a) Cream arch over the window column, east gable of the east wing: MATCH
Compared `ge-e-clean` and `east-arch-clean` with `ge-east-low-h270` and `ge-ground-east-h270`.
- Shape: even semicircular ring about 0.4 m thick, no sill band, spring now 18.25 m (just over top-row heads), crown near the parapet shoulder line. Reads like the ref ring, which is very slightly pointed (about 5 percent; not worth the geometry).
- Width and apex: ring 4.1 m outer vs 4.1 m measured; gable apex 2.5 m over shoulders; unchanged from round 2 and still right.
- Round 2's gap (dark recess bands down the column sides) is fixed: dark strips are visible beside the column, from the arch legs to the lowest sash row.
- Remaining small gaps: the ref has pale stone sills under each sash row in the column and a slightly deeper recess (about 0.4 to 0.5 m vs render 0.3 m). Fix: add 0.12 m stone sills (width 1.1 m) under each of the 3 rows; recess 0.3 to 0.45 m. Worth about 0.2 point.
- Score for (a): about 9.7 of 10 on its share (R2 9.3).

### (b) Open limestone portico at the SE corner: CLOSE, mostly there
Compared `ge-se-clean` and `portico-clean` with `ge-portico-se-h315-t72` and `-t60`.
- Topology matches: round south arch, stone corner pier, east wall with two doorways, second round arch under the east gable, flagstone floor, mural wall seen through the arch, three brick floors above. Arches are open with soffit depth and read solid from both sides.
- Doorways now 1.4 x 3.0 m: they sit clearly lower than the arch crowns and read as the ref's narrower doors. Fixed.
- Arch crowns: south 6.1 m and east 5.8 m, now rounder and lower in the stone mass, like t60. Fixed.
- Remaining: ref portico stone reads whiter and weathered with dark staining at the arch soffits; render is uniform cream. Ref corner pier looks a little bulkier at the foot (about 2.2 m on the east side vs render 1.8 m), and a lower plinth step shows at the east arch in t72. Fix: east pier 1.8 to 2.1 m; add 0.3 m plinth strip, 0.1 m proud, along the east face.
- Mural wall: plain blocks, not visible in any ref, cannot be verified.
- Score for (b): about 8.3 of 10 on its share (R2 7.0).

## Site parts (25 points, 10 parts, 2.5 each)
| Part | Result | Pts | Fix |
|---|---|---|---|
| East gable arch (a) | MATCH | 2.4 | stone sills under sash rows |
| SE portico south arch | MATCH | 2.4 | none |
| SE portico east arch | MATCH | 2.3 | plinth step |
| Corner pier and east wall doors | CLOSE | 2.0 | east pier 1.8 to 2.1 m |
| Mural panel | CLOSE (unseen) | 1.6 | none verifiable |
| West entrance bay, stoop and walk | MATCH | 2.3 | none |
| South entrance and stone surround | CLOSE | 2.0 | none measurable |
| Pale limestone recess | MATCH | 2.2 | none |
| Basement windows and ashlar base (west) | MATCH | 2.2 | none |
| Cross-gable and wing arches (all faces) | MATCH | 2.3 | none |
Subtotal 21.7, rounded to 22 / 25.

## Verdict on builder round 3 claims
- Pale roof tone calhounSlate: AGREE, applied and visibly lighter; still short of the photo brightness (see roofs).
- Dark jamb bands: AGREE, present and correct.
- Sashes 1.0 x 2.3 below the requested 1.1 x 2.4: AGREE. Glass measured about 0.8 x 2.2 m, so the smaller size is the better fit.
- Spring 18.25, portico doors 1.4 x 3.0, crowns 6.1 and 5.8, brick colour: all applied as specified.
- Wing north end kept as parapet gable, wing length untrimmed: ACCEPTABLE, unproven either way (no clean imagery, see below).

## Ranked remaining fixes (about +3 to reach 90)
1. Roof: base to about 0.64, 0.66, 0.68 with light speckle noise, and ridge lines. +1.
2. Wing north end height (hip at 21.0 m eave) only if a clear photo confirms. +1 at risk.
3. Portico: east pier 2.1 m, plinth step, whiter stone with dark soffit tint; bay stone sills under the sash rows. +0.7.
4. Brick red +0.03; stone slightly whiter. +0.3.
5. West window row count (4 vs 5) once confirmed. +0.5 at risk.
6. Wing end trim 0.8 m only if confirmed. +0.3 to 0.5.

## Could not judge, and what would unblock it
| Item | Why | Imagery that unblocks |
|---|---|---|
| Portico interior depth, floor, ceiling, doorway detail | Trees and angle hide it in every Earth view; Street View blocked | Phone photos from inside the portico looking west and north, and of the two east doorways |
| Mural wall artwork and size | Not visible in any ref; only the web article dimensions | A straight-on phone photo of the mural wall |
| Wing north end hip vs parapet | `ge-h225-t65` and `ge-ne-court-h220` are tree-heavy | Winter or leaf-off Earth view `ge-h225` at tilt 60, or a phone photo from the NE courtyard |
| West face row count (4 vs 5) | `ge-h90-t65` blurry | Eye-level phone photo from the west lawn or Street View |
| Roof ridge lines and texture | Smooth in render; ref is blurry speckle | Close top-down Earth view of the roof at tilt 0 |
| Wing end length | Only OSM and lidar to rely on | A top-down Earth view with the scale bar, or a survey plan |
| Door sizes and stoops at all other ground entrances | Trees | Street View or phone photos at eye level |

## Checks
- `npm test`: PASS, 106 files, 666 of 666 tests passed in the full run (the kissam-interior timeout seen in round 2 did not recur).
- `npm run build`: PASS (existing large-chunk warning only).
- Opt-in safety, `git diff HEAD` on `shared/buildingSpecs.ts`, `src/world/buildingMassing.ts`, `src/world/facade.ts`, `src/core/config.ts`: PASS. Changes are new union members (`calhounSlate`, `calhounBrick`, `calhounJamb`, `brick_calhoun_plain`, `limestone_calhoun`, etc.), new optional fields (`ArchHood.ring`, `ArchOpening.soffit`, `ParapetGable.tone`), a ring branch gated on `hood.ring === true`, an unchanged default tone (`g.tone ?? "garlandGableBrick"`), and the ashlar canvas branch gated on `k.wall === "limestone_calhoun"`. `brick_calhoun` colour was changed in config; grep shows the name only in `shared/fitCalhoun.ts`, `shared/buildingSpecs.ts` types, facade routing and config, and the Calhoun entry in `public/world/building-specs.json`, so no other building is affected.
- Score is rubric-only: `tools/fit/score.ts` is absent.
