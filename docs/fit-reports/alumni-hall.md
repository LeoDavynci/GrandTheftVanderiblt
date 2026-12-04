# Alumni Hall fit report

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
