# Alumni Hall fit report

## 2026-12-07 plan shape round 3

Uncommitted changes on `alumni-interior`. Same scale and strictness as round 2: rubric.md, heights excluded, 85 points. Rubric-only (`tools/fit/score.ts` does not exist). Clean renders are from 00:45 to 00:46 after `npm run build:specs`.

Score: **75/85 (88.2%)**, up from 71.5. FAIL (90% needs 76.5). `npm test` pass (401). `npm run build` pass (chunk-size warning).

| Item | R2 | R3 | Verdict | Fix |
|---|---:|---:|---|---|
| Plan and silhouette /20 | 18.5 | 18.5 | CLOSE | Lawn terrace tiers, stair 6, piers and finials are centred at w -1.32; plan 2 puts them at about -0.9. Shift them +0.4 m. |
| Heights within 10% | Excluded | Excluded | n/a | Photos cannot support it. |
| Roof shapes and colors /10 | 8.5 | 8.5 | CLOSE | Gable ends still read as flat dark triangles. |
| Facade /15 | 10.5 | 13 | CLOSE | Five-light end bays and divided tower and spine windows now present. Level 1 bays are blank untextured brick boxes: add brick courses, carry the 1.62 m base around them and add a stone cap. |
| Site parts /25 | 21.5 | 22 | CLOSE | Apron joints now present, but the tan border barely reads; widen 0.45 to 0.8 m with more contrast. Ramp rails still read as loose posts; thicken the top rail to 0.08 m. |
| Colors and materials /10 | 8 | 8.5 | CLOSE | Wing base warmer. Gables and shaded brick remain flat. |
| No regressions /5 | 4.5 | 4.5 | CLOSE | White dotted slivers remain along the wing gable eave in `w`. |

Ranked fixes: (1) textured, based and capped level 1 bays, about +1; (2) apron border and ramp rail, +1.5; (3) gable brick texture, +1.5; (4) terrace +0.4 m shift, +0.5; (5) eave slivers, +0.5.

Correction to round 2: its terrace shift direction does not match this re-measure of plan 2 (26.3 px per m, spine wall x 583 to 1108, centre 845.5). The stair 6 pier circles centre at x 778 and 915 (midpoint 846.5, about w -0.9); S1 is on the sheet's left (negative w) and E2 on its right (positive w), so the fix is +w.

Plans 3 to 6 were checked by eye for outline only: three oriels per spine face, tower step-backs and the stepped lawn terrace over the basement rooms agree with the build.

Unusable: 05 (trees hide the south end), 04 (Kirkland hides the lower rear); a clear south-end capture would help. No `structure/` shots exist.

## 2026-12-07 plan shape round 2

Uncommitted changes on `alumni-interior`. Same scale as round 1: rubric.md, heights excluded, 85 points. Rubric-only (`tools/fit/score.ts` does not exist). All current clean renders are from 00:32 to 00:33 after `npm run build:specs`; the four `oblique-t*` PNGs (Dec 3) are stale and unused.

Score: **71.5/85 (84.1%)**, up from 58.5. FAIL (under 90%). `npm test` pass (401). `npm run build` pass (chunk-size warning).

| Item | R1 | R2 | Delta | Verdict | Fix |
|---|---:|---:|---:|---|---|
| Plan and silhouette /20 | 15.5 | 18.5 | +3 | CLOSE | Outline matches plan 2 to about 0.5 m. Lawn tiers sit about 0.4 m toward +w; shift both and stair 6 by -0.4 m. |
| Heights within 10% | Excluded | Excluded | n/a | n/a | Photos cannot support it. |
| Roof shapes and colors /10 | 6 | 8.5 | +2.5 | CLOSE | Parapets attached, north wing seams present. Gable ends read as dark untextured triangles above a hard eave line. |
| Facade /15 | 7.5 | 10.5 | +3 | CLOSE | Wing quads and stair window MATCH or CLOSE. Level 1 end bays OFF: one large pane on the front; plan 2 shows five lights, so add a 5-light window about 3.4 m wide. Upper tower and plain spine windows OFF: single panes; photo 02 shows divided lights, add 2 to 3 mullions. |
| Site parts /25 | 20 | 21.5 | +1.5 | CLOSE | Terraces, stairs, piers, ramp, stoops, areaway present; grass strip closed. Rear apron still lacks the tan border and joints. Ramp rails read as loose black posts; add a continuous 0.06 m top rail. |
| Colors and materials /10 | 7.5 | 8 | +0.5 | CLOSE | Terrace now tan. Rear brick and gables flat; add brick courses. Wing base reads as a 1.6 m flat grey slab; photo 03 shows no such strong band, warm it toward brick or stone. |
| No regressions /5 | 2 | 4.5 | +2.5 | CLOSE | Floating parapets fixed. Dotted white slivers along wing and spine eaves in `w` and `sw` renders (possibly z-fighting; not verified as new). |

Ranked fixes: (1) five-light bay windows, about +1.5; (2) divided tower and spine windows, +1.5; (3) rear apron border and ramp rail, +1.5; (4) gable and rear brick texture, base tone, +2; (5) eave slivers, +0.5; (6) terrace 0.4 m shift, +0.5.

Correction to round 1: an 8x crop of plan 2 puts the end bay at 0.77 m deep, 5.1 m wide at the wall and 3.7 m across the front. The built 0.9, 5.2 and 3.8 m are right; the round 1 request for 1.2 and 5.5 m was wrong.

Notes: `plans.md` still says 27.72 px per m while the code uses 26.3. No `structure/` shots exist. Unusable: 05 (trees hide the south end), 04 (Kirkland hides the lower rear); a clear south-end capture would help.

## 2026-12-07 plan shape round

Uncommitted changes on `alumni-interior`. Scale: rubric.md with heights excluded (85 points), as in the December refit (66, 73, 69). Rubric-only (`tools/fit/score.ts` does not exist). Clean renders were rebuilt after `npm run build:specs` (00:24 to 00:25); the four `oblique-t*` PNGs are stale and unused.

Score: **58.5/85 (68.8%)**. FAIL. `npm test` pass (401). `npm run build` pass (chunk-size warning).

| Item | Score | Verdict | Fix |
|---|---:|---|---|
| Plan and silhouette | 15.5/20 | CLOSE | Wings, spine, S1, E2 and both terraces follow plan 2. Tower parapet rings still use the old footprints. Level 1 end bays project 0.6 m; plan shows about 1.1 to 1.3 m and about 5.5 m width (now 4.86). |
| Heights within 10% | Excluded | n/a | Photos cannot support it; heights unchanged. |
| Roof shapes and colors | 6/10 | CLOSE | Parapet rings float off the towers with sky visible under them. North wing roof has no standing seams; match the south wing. |
| Facade | 7.5/15 | CLOSE | Spine oriels CLOSE. Wing zones OFF: single large panes where photos 02 and 03 show grouped 3 to 4 light stone windows about 2.4 m wide. Towers OFF: add a tall multi-light stair window, about 2 x 6 m, on the north tower lawn face. Ground floor CLOSE. |
| Site parts | 20/25 | CLOSE | Both terraces, stairs 5, 6, 7, piers, ramp, both end stoops and areaway are present and placed. A 1.3 m grass strip (u -46.2 to -44.9) separates the Kirkland terrace from the paving; extend the paving to u -46.2. |
| Colors and materials | 7.5/10 | CLOSE | Lawn terrace reads flat grey; photo is warm tan pavers (lighten about 20%). Rear brick and gables remain flat. |
| No regressions | 2/5 | OFF | Floating parapets are new this round. |

Ranked fixes:
1. `shared/buildingSpecs.ts` lines 395 to 400, set each `alumniParapet` to its volume: tall north `[-62.0,-52.1],[-16.04,-10.92]`; tall south `[-62.0,-52.15],[9.04,14.19]`; mid north `[-52.1,-48.9],[-15.66,-10.92]`; mid south `[-52.15,-48.9],[9.04,13.81]`; low north `[-48.9,-46.13],[-15.66,-9.69]`; low south `[-48.9,-45.06],[7.77,13.81]` (about +8).
2. Grouped wing windows and tall tower window (about +5).
3. Deepen end bays to 1.2 m, widen to 5.5 m (about +1.5).
4. Close the grass strip (about +1).
5. Tan terrace pavers and north wing seams (about +1.5).

Notes: `plans.md` says 27.72 px per m but the code uses 26.3, which fits the lidar 50.5 m span; update plans.md. `plan-top` is a perspective view from 42 m, so overlay checks are approximate. Unusable: 05 (trees hide the south end), 04 (Kirkland hides the lower rear). No `structure/` shots or Street View this round; a clear south-end capture would help. The `CLAUDE.md` task board edit is unrelated to this fit.

## December 2026 refit

The comparison uses the fresh captures in `data/reference/alumni-hall/`. Four Google Maps 3D obliques and an overhead view establish the plan. Two March 2026 Street View framings cover the Kirkland side. The older February 2025 panorama has strong glare. All seven `fit-alumni-site-*-clean.png` renders came from the regenerated specs.

The rubric compares 85 judgeable points across all three rounds. The photos do not support the 15-point check for heights within 10 percent. USGS lidar supplies separate height evidence for the roof ridges and tower parapets. Tree cover limits the view of the lawn-side south approach and the adjacent grade.

The first review scored 66/85 (77.6%). The second scored 73/85 (85.9%) after the north stair turn, planter path correction, rear arch, lower stone-capped piers and ramp rails. The third round shortened the approach paths at the rear apron, rounded the red plaza, added angled oriel returns and the south tower's tall window, and cleaned up the north roof junction.

The final independent review scored **69/85 (81.2%)**, below the 90% target. The historical round 2 score came from a different reviewer. The regression check compared the six matching cameras in the baseline, round 1 and final renders.

| Rubric item | Score |
|---|---:|
| Plan and silhouette | 19/20 |
| Heights within 10% | Excluded |
| Roof shapes and colors | 8.5/10 |
| Facade | 11.5/15 |
| Site parts | 19/25 |
| Colors and materials | 7.5/10 |
| No regressions | 3.5/5 |

The final visual review found that the two terraces and their approaches are distinct and the rear service stair correctly sits below the tall divided window. Its remaining corrections are to align the main rear flight to the arch, shorten the ramp's projection into the red paving, form the curved planter beside the north lawn return, and give the upper rear wall five compact paired window openings. The apron also lacks the clear tan border and concrete joints seen in Street View.

Compared with the baseline and round 1, the final north roof lost visible standing seams and the rear apron lost most of the warm-toned transition beside the terrace. A clear lawn-side ground view would establish the obscured south edge and grade.

The player controller reached all six stair landings and the ramp from grade. The production build, all 265 unit tests and the 1,117-record campus mesh check passed.

## Historical round 9 validation

History: R1 55, R2 70, R3 75, R4 unscored, R5 74, R6 78, R7 85, R8 89.6 (all FAIL).

Scale: rubric.md, 100 points, same strictness as R5 to R8 (nine site parts at about 2.8 each, one decimal). Rubric-only (tools/fit/score.ts does not exist). Denominator 100.
Score: 91.6 / 100. PASS against 90.
`npm test`: pass (240 tests, 44 files). `npm run build`: pass (chunk-size warning only).
Freshness: `npm run build:specs` then `screenshots.ts fit-alumni --clean`; all 13 fit-alumni-*-clean.png (n, ne, e, se, s, sw, w, nw, bird-front, bird-top, oblique-wsw, oblique-ene, stair-rear) are 22:15, after the build. oblique-tea/teb/twa/twb (21:46) are stale extras, not used.
Kirkland regression: none (fit-kirkland-bird-front-clean 22:16). Gray 3 m base, crenellated 44 m tower, light gray wing roofs, hipped slate center, arched windows, portal intact.

## Items
| Item | Pts | R8 | R9 | Delta | Verdict | Fix |
|---|---|---|---|---|---|---|
| Plan and silhouette | 20 | 17 | 17.6 | +0.6 | CLOSE | Plaza is now 10 m radius with a 1.5 m ring and no longer swamps the rear (bird-top, ENE). The new 5 m tan apron reads as a detached tan slab: in e and se views it runs out over the lawn toward the walk and is not tied to the plaza ring or a road edge. Trim apron to follow the plaza ring plus road side only, about 3 m wide. |
| Heights within 10 percent | 15 | 14 | 14 | 0 | CLOSE | Unchanged. Wing gable ridge still about 0.5 m high beside the tower in the w view; trim ridge 0.5 m. |
| Roof shapes and colors | 10 | 9.5 | 9.7 | +0.2 | CLOSE | One 3 x 5 m skylight per tower A and B now visible (ne, ENE, bird-top). Photo skylights are whiter and flush with a second small unit; make skylight tint 15 percent lighter. |
| Facade | 15 | 13.5 | 13.9 | +0.4 | CLOSE | Cream surrounds are visibly wider on all Alumni faces (sw, w, n, nw). Rear face is still evenly lit with same-size windows; photo rear is dark with tall stone-framed windows and drainpipes. Darken rear brick 15 percent and make rear windows 1.2 m taller on the upper floor. |
| Site parts | 25 | 21.6 | 22.2 | +0.6 | CLOSE | see below |
| Colors and materials | 10 | 9 | 9.2 | +0.2 | CLOSE | Gables are darker (n view reads right) but in sw, w, s they are still a flat red-brown with no courses. Apply the brick_rect texture to gable ends at the same 0.5/0.27/0.21 tint. |
| No regressions | 5 | 5 | 5 | 0 | MATCH | Kirkland intact. |

## Site parts (about 2.8 each)
- Raised patio 1.28 m: CLOSE (2.6), 0. Checker cobble, no tables.
- Two 3 m stairs with cheek walls: CLOSE (2.6), +0.1. Right flight now sits against the patio wall in WSW oblique and sw view, no overhang past the corner.
- Curved wall at lawn edge: CLOSE (2.6), +0.1. Now a squashed bulge with green fill; photo is a rectangular recess with a low straight wall, so the cream cap ring still reads rounder than the photo.
- Oriel bays: CLOSE (2.3), 0.
- NNW entrance: CLOSE (2.2), 0. Photo has light stone scroll newel and iron rail; render has brick newels with stone caps.
- Chimney: MATCH (2.5).
- Rear plaza: CLOSE (2.5), +0.1. Flush, no z-fighting, smaller. Still a very saturated dark red against the photo's lighter terracotta; lighten 10 percent.
- Rear stair: CLOSE (2.2), +0.2. Grounded (not floating, not buried), 6 risers, cheek walls, and a brown 1.2 m door with cream surround now present on the rear face (stair-rear view). It still lands mid-face rather than at the south end; the nudge was only 0.3 m. The south-end position cannot be verified from the blurry Street Views, only loosely from the ENE oblique, so I did not penalize it further.
- Roof mechanical units and skylights: MATCH-ish (2.7), +0.1.

## Round 9 claims
- Plaza radius 10 m, moved 3 m south, 1.5 m tan ring, darker red: verified (bird-top, ENE, stair-rear). Colour still too saturated.
- Gable brick [0.5, 0.27, 0.21]: verified darker; courses still missing in lit views.
- Rear stair nudged 0.3 m with door and cream surround: verified, grounded.
- 5 m tan apron south of the plaza: present and flush, but looks like a stray slab (see plan).
- Curved wall 7 x 3 m elliptical bulge: verified in WSW oblique.
- Right lawn stair pulled in 0.5 m: verified, no overhang.
- Skylights merged 3 x 5 m on A and B: verified.
- Cream surrounds doubled: verified on all Alumni faces.
- Floating, buried, overhanging, z-fighting: none found. Apron is the only odd item (large, unattached look).

## Gap honesty
About 8.4 points remain. Texture and detail: gable courses (0.8), rear dark facade and window height (1.0), scroll newels at NNW (0.6), skylight tint (0.3), plaza saturation (0.4), tables and umbrellas (0.4). About 3.5 points. Geometry: apron shape (0.8), south-end stair position and parking layout (1.5, partly unverifiable), curved wall rectangular recess (0.3), ridge height (0.5), oriel size (0.5), tower height tuning (0.5), other plan details (0.8). About 4.9 points.

## Unusable references
street-ene-blurry and street-sse-blurry remain tree-blocked and blurry. A clear SSE 3D oblique of the south end would pin the rear stair, parking and plaza layout.

## Ranked fixes
1. Rear brick 15 percent darker and upper rear windows 1.2 m taller with stone surrounds (about +0.8).
2. Gable ends: brick_rect texture at the current tint (about +0.7).
3. Tan apron: shrink to about 3 m and follow the plaza ring and road edge only (about +0.6).
4. Rear stair 3 to 4 m toward the south end, only if a clear SSE photo confirms (about +0.5).
5. Plaza red lighten 10 percent; skylight tint 15 percent lighter (about +0.4).
6. Wing gable ridge down 0.5 m (about +0.3).
