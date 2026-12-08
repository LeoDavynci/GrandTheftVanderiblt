# Midtown strip fit report (round 1)

Branch `fit/midtown-strip`, commit `bbaacaa`. Judged 2026-12-08. Rubric only (`tools/fit/score.ts` does not exist).

**Overall: 70/100 (mean of the five normalized scores). Below the 90 pass bar.**
`npm test`: pass (420 tests). `npm run build`: pass (chunk size warning only).

Renders: clean set 00:10, after the last source edit (00:08:09). The normal set was re-rendered 08:06 to 08:07 and was used for context only.

Scale: "No regressions" (5) is not applicable in round 1. "Site parts" (25) is not applicable where the photos show no stair, ramp, patio, fence, wall or level change (Ben & Jerry's, Subway). Both are removed from the denominator. Signs and logos are not scored. Starbucks colours follow Street View, not the Google 3D mesh.

## Scores

| Item (max) | Taco Co | Ben & Jerry's | Panera | Starbucks | Subway |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 14 CLOSE | 17 CLOSE | 15 CLOSE | 18 CLOSE | 15 CLOSE |
| Heights (15) | 15 MATCH | 15 MATCH | 12 CLOSE | 15 MATCH | 15 MATCH |
| Roof (10) | 8 CLOSE | 7 CLOSE | 6 CLOSE | 8 CLOSE | 8 CLOSE |
| Facade (15) | 5 OFF | 9 CLOSE | 9 CLOSE | 10 CLOSE | 7 OFF |
| Site parts (25) | 8 OFF | N/A | 10 OFF | 18 CLOSE | N/A |
| Colors and materials (10) | 6 CLOSE | 5 CLOSE | 7 CLOSE | 9 CLOSE | 6 CLOSE |
| Raw | 56/95 | 53/70 | 59/95 | 78/95 | 51/70 |
| **Score** | **59** | **76** | **62** | **82** | **73** |

## Ranked fixes (by points recovered)

Numbers read from photos are estimates. File is `shared/offcampus/midtown-strip.ts` unless noted. In views facing east, +u is screen left (north).

1. **Taco stair is not visible in any render** (about 6 pts). The ground rises against the deck street face and appears to bury it. Make the stair start at street grade (rise 1.0 plus the grade drop, or flatten the ground under the deck). sv-04b puts it next to the ice cream shop: move u -180.5 to about -183, width 2 to 2.5.
2. **Taco gable end renders maroon, photo is white siding** (about 6 pts). `src/world/buildingMassing.ts:166-167` always draws stone coping and `M.gableBrick`. Add an opt-in gable-end tone (white), with a thin red-brown trim on the rakes.
3. **Taco deck timber posts missing** (about 6 pts). sv-04 shows tall posts and a rail frame over the deck: add about 6 posts 0.15 m square, 2.8 to 3 m above the deck, at 2.5 m spacing.
4. **Panera lot-side fence and green square umbrella missing** (about 10 pts). sv-06 and ge-02: add a 1.1 m rail around the area south of the patio room and one 3 x 3 m green umbrella at its southwest end.
5. **Panera street parapet has a step the photo does not** (about 5 pts). sv-01 shows one parapet across the whole street face: extend the 7.0 m volume u from [-140.2, -131.5] to [-140.2, -126.3]. If the OSM footprint says otherwise, keep the footprint and verify with a second photo.
6. **Panera awning too thin and narrow** (about 4 pts). Street awning h 0.45 to about 1.3 m (y 2.5 to 3.8), u [-139.6, -132.1] to [-139.6, -127.0].
7. **Panera patio room too short along the street** (about 4 pts). In sv-01 the canopy is about 0.85 of the main face width; the render is about 0.55. Extend u -146.9 to about -150, then compare again (footprint and lidar say -147, so verify first). Canopy tone to tan.
8. **Subway front** (about 6 pts). sv-02 shows plain brick above the windows, a brick knee wall and a recessed corner entry with a brick pier. Remove the 0.4 m pale cornice, tone the sign band to brick, raise window sill 0.4 to 0.9 m, add a 0.5 m pier at the north corner with about 1 m recess.
9. **Subway plan is a full rectangle, lidar shows an L** (about 4 pts). Make the main volume w [346.2, 354] and add a rear piece u [-73, -66.6], w [354, 358], eave 4.2.
10. **Taco windows hidden behind deck and solid rails** (about 3 pts). Raise sill 1.7 to 2.2 m and replace the 1 m solid rail slabs with posts plus a 0.1 m top rail.
11. **Starbucks awnings are 0.12 m lines** (about 4 pts). h 0.12 to about 0.6 m. The south sign placeholder renders as a black bar: change `iron` to `white`.
12. **Ben & Jerry's colours** (about 4 pts). Base band `umbrellaGreen` (0.14, 0.38, 0.24) to about (0.30, 0.62, 0.25), with a stepped wavy top between 1.1 and 1.8 m. Blue to about (0.60, 0.75, 0.90).
13. **Ben & Jerry's openings** (about 4 pts). Street windows to u [-186.2, -185.1], [-187.5, -186.4], [-190.8, -189.6]. The corner awning is the wall colour and invisible: use a darker blue and drop it to 0.4 m thick.
14. **Roof equipment** (about 4 pts). ge-02: add about 6 units (1.5 x 1.5 x 0.8 m) on Panera and 3 on Starbucks. Panera roof darker, `slate` (0.42) to about 0.2.
15. **Starbucks patio** (about 4 pts). Umbrellas 2 to 4. Show the metal rail section next to the wood fence.
16. **Subway and Taco materials** (about 3 pts). Subway brick lighter, about (0.62, 0.40, 0.30). Taco deck wood from `door` (dark brown) to a weathered tan, about (0.55, 0.42, 0.28).

## Other findings

- `tests/e2e/offcampus/midtown-strip.ts:26`: the `south` view camera is inside or against neighbouring geometry; the render is a slit between two walls. Move it to open sidewalk (try 36.14600, -86.79955, heading 35) and re-check.
- No close-up door views exist. The Taco door cannot be seen in any render.
- The parking lots in sv-02 and ge-02 render as grass with road loops. This is world ground rather than building massing, so it is not scored.
- `docs/building-plan-coverage.md` and `public/world/building-specs.json` are modified and uncommitted in the worktree (both before this review's test and build run).

## Could not judge

| What | Capture that would unblock it |
|---|---|
| All east (rear) faces; the rear render is a blank wall | Eye-level shots from the parking lots east of each building |
| Panera north face awnings (modelled, no reference) | Street View or phone shot from the Panera/Starbucks drive looking south |
| True top-down plan, and the `structure/` comparison required by SKILL step 4 | Google Earth top-down plus grey 3D shots (none exist) |
| Taco plan and roof from above (tree cover) | Leaf-off obliques from the southwest and northwest, closer range |
| Taco stair width and exact position, deck depth | Phone photo from the sidewalk directly in front |
| Subway heights beyond lidar, and whether the taller brick section behind it belongs to this footprint | Closer Street View or phone shot from inside the lot |

## Round 2

Commit `4f4f31a`. Judged 2026-12-08. Rubric only (`tools/fit/score.ts` does not exist).

**Overall: 82/100 (round 1: 70). Below the 90 pass bar.**
`npm test`: pass (420 tests). `npm run build`: pass (chunk size warning only).

Renders: clean set 08:23 to 08:24, after the last source edit (08:18:58). References unchanged.

Scale: same as round 1, except "No regressions" (5) now applies, so denominators are 100 (Taco, Panera, Starbucks) and 75 (Ben & Jerry's, Subway). Without that item, on the round 1 denominators, the scores are 81, 80, 83, 87, 76 (mean 81). Most of the gain is real; about 1 point of the mean comes from the added item.

| Item (max) | Taco Co | Ben & Jerry's | Panera | Starbucks | Subway |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 14 CLOSE | 17 CLOSE | 17 CLOSE | 18 CLOSE | 17 CLOSE |
| Heights (15) | 15 MATCH | 15 MATCH | 15 MATCH | 15 MATCH | 15 MATCH |
| Roof (10) | 9 CLOSE | 7 CLOSE | 8 CLOSE | 9 CLOSE | 8 CLOSE |
| Facade (15) | 11 CLOSE | 12 CLOSE | 11 CLOSE | 12 CLOSE | 7 OFF |
| Site parts (25) | 21 CLOSE | N/A | 20 CLOSE | 20 CLOSE | N/A |
| Colors and materials (10) | 7 CLOSE | 5 CLOSE | 8 CLOSE | 9 CLOSE | 6 CLOSE |
| No regressions (5) | 5 | 5 | 5 | 5 | 5 |
| Raw | 82/100 | 61/75 | 84/100 | 88/100 | 58/75 |
| **Score** | **82** | **81** | **84** | **88** | **77** |
| Round 1 | 59 | 76 | 62 | 82 | 73 |

### Round 1 fix status

Done: 2 (white gable), 3 (deck posts), 4 (fence and umbrella), 5 (parapet), 6 (awning), 7 (canopy), 9 (L plan), 10 (windows and rails), 11 (Starbucks awnings), 13 (openings).
Partly: 1 (stair visible, stops short of the sidewalk), 8 (recess and pier barely read), 12 (wavy band yes, colours unchanged), 14 (units yes, roof not darkened to 0.2), 15 (4 umbrellas; iron rail added on the north side only, sv-05 shows it along the street face).
Not done: 16 (Subway brick and Taco deck tones).

### Remaining ranked fixes

Photo-read numbers are estimates. File is `shared/offcampus/midtown-strip.ts` unless noted. +u is north.

1. **Ben & Jerry's colours** (about 4 pts): green (0.14, 0.38, 0.24) to (0.30, 0.62, 0.25); blue (0.55, 0.70, 0.80) to (0.60, 0.75, 0.90). Use building-specific tones so other users of these tones do not change.
2. **Subway storefront** (about 4 pts): sv-02 reads as near continuous glazing. Join the panes to u [-78.9, -70.0] with 0.08 m mullions every 1.5 m.
3. **Subway brick** (about 3 pts): walls render maroon from `brick` (0.45, 0.20, 0.15). Use about (0.62, 0.40, 0.30), matching the pier and entry head.
4. **Starbucks iron rail** (about 3 pts): sv-05 shows a black rail along the whole street frontage, in front of the wood panels. Add a 1.1 m iron rail at w 331.0, u [-109, -97], with a gap at the entry u [-104.2, -102.8].
5. **Taco stair foot** (about 3 pts): the render shows grass between the bottom step and the sidewalk. Add a 2.4 m wide landing or more steps to the walk (about 2 m, estimate), and check the grass hump against the deck face.
6. **Panera front roof is pale** (about 2 pts): the 14.2 x 7.3 m `limestone` slab at y 7.0 covers the whole front block, ge-02 shows a dark roof. Replace with 0.3 m wide edge strips. Also darken the main roof from (0.31, 0.34, 0.41) to about 0.2.
7. **Taco deck tone** (about 2 pts): (0.46, 0.31, 0.24) to weathered tan (0.55, 0.42, 0.28).
8. **Window frames** (about 3 pts): add 0.1 m white frames on the three Ben & Jerry's street windows, and thin mullions on the Panera patio room.
9. **Ben & Jerry's corner awning** (about 1 pt): still faint. Tone to about (0.20, 0.35, 0.70).
10. **Subway parapet** (about 2 pts, low confidence): sv-02 suggests a raised centre, about 0.6 m over 60 percent of the front. Confirm with a closer shot first.
11. **Panera street awning** (about 1 pt): u [-139.6, -127.0] to [-139.8, -128.1]; sv-01 shows a 1.8 m inset at the north end.
12. **Panera lot-side awnings from sv-06** (about 1 pt, verify first): they show in `bird-panera` but not in `panera-oblique`, apparently hidden by the canopy. If a closer capture agrees, pull the canopy back from u -149.5 toward -147.

### Could not judge

| What | Capture that would unblock it |
|---|---|
| All east (rear) faces; the rear render is a blank wall | Eye-level shots from the lots east of each building |
| Panera north face awnings | Street View from the Panera/Starbucks drive looking south |
| True top-down plan and the `structure/` comparison (`bird-top` has no matching reference) | Google Earth top-down and grey 3D shots |
| Taco door (`door-taco` now exists but no reference shows the door; the Ben & Jerry's wall also blocks its right side) | Phone photo from the deck |
| Taco plan and roof from above (tree cover), stair width, deck depth | Leaf-off obliques and a sidewalk photo |
| Subway front detail, entry position, parapet shape | Closer shot from inside the lot |

Parking lots still render as grass with road loops (world ground, not scored).

### Other findings

- The round 1 `south` camera problem is fixed: the view now shows the corner box clearly. The `rear` view is still a blank wall.
- `public/world/building-specs.json` and `docs/building-plan-coverage.md` are modified but not in commit `4f4f31a` (both written 08:19:09, before the renders; test and build did not rewrite them). A fresh checkout of the commit may not match these renders until they are regenerated.

## Round 3 (final)

Commit `f1ed441`. Judged 2026-12-08. Rubric only (`tools/fit/score.ts` does not exist).

**Overall: 86/100 (round 1: 70, round 2: 82). Below the 90 pass bar.** Only Starbucks reaches 90.
`npm test`: pass (420 tests). `npm run build`: pass (chunk size warning only).

Renders: clean set 08:31, after the last source edit (08:29:28). References unchanged. Same scale and exclusions as round 2.

| Item (max) | Taco Co | Ben & Jerry's | Panera | Starbucks | Subway |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 14 CLOSE | 17 CLOSE | 17 CLOSE | 18 CLOSE | 17 CLOSE |
| Heights (15) | 15 MATCH | 15 MATCH | 15 MATCH | 15 MATCH | 15 MATCH |
| Roof (10) | 9 CLOSE | 7 CLOSE | 9 CLOSE | 9 CLOSE | 8 CLOSE |
| Facade (15) | 11 CLOSE | 14 CLOSE | 12 CLOSE | 12 CLOSE | 10 CLOSE |
| Site parts (25) | 22 CLOSE | N/A | 20 CLOSE | 22 CLOSE | N/A |
| Colors and materials (10) | 8 CLOSE | 8 CLOSE | 9 CLOSE | 9 CLOSE | 7 CLOSE |
| No regressions (5) | 5 | 5 | 5 | 5 | 5 |
| Raw | 84/100 | 66/75 | 87/100 | 90/100 | 62/75 |
| **Score** | **84** | **88** | **87** | **90** | **83** |
| Round 2 | 82 | 81 | 84 | 88 | 77 |

### Round 2 fix status

Done: 1 (tones), 2 (storefront glazing), 4 (Starbucks iron rail), 6 (Panera roof), 8 (frames and mullions), 9 (corner awning), 11 (street awning).
Applied, weak result: 3 and 7 (Subway brick and Taco deck tones changed, but shaded west faces still read maroon and dark brown), 5 (stair pad added, grass still separates it from the sidewalk).
Not done, both needed a closer capture first: 10 (Subway parapet), 12 (Panera lot-side awnings).

### Remaining mismatches

Numbers are estimates. +u is north.

1. **Taco facade and plan** (about 8 pts): sv-04b shows a busier front (trim, railings with close balusters) than two square windows and a door. Add 0.1 m balusters at 0.4 m spacing and white window trim. Plan needs a leaf-off capture.
2. **Subway** (about 8 pts): sv-02 shows a taller, stepped brick front and a deeper entry. Raised centre about 0.6 m over 60 percent of the front (low confidence). Shaded brick could go one step lighter, about (0.70, 0.46, 0.34).
3. **Panera site and lot side** (about 5 pts): sv-06 and ge-02 show a denser fenced patio and a row of brown awnings on the lot face; the canopy hides them from `panera-oblique`. Pull the canopy from u -149.5 toward -147 if a closer shot agrees.
4. **Starbucks awnings** (about 4 pts): they render as flat near black bars; sv-05 shows sloped awnings. Slope them from about 0.1 m deep at the top to 0.8 m out at the bottom over the 0.6 m height.
5. **Taco stair and deck base** (about 3 pts): `bj-front` still shows grass between the pad (w to 331.4) and the sidewalk; extend it about 2 m toward the street. `taco-deck` shows a grass hump against the deck face that sv-04 does not have.
6. **Ben & Jerry's roof** (about 3 pts): sv-03 shows a raised rear roof section behind the front parapet, about 0.6 m higher.

### Could not judge

Unchanged from round 2: east (rear) faces, Panera north face, true top-down plan and `structure/` comparison, Taco door, Subway front detail.

### Other findings

- `public/world/building-specs.json` and `docs/building-plan-coverage.md` are still modified and not in commit `f1ed441` (written 08:29:33). Regenerate or commit them before relying on a fresh checkout.
- Parking lots still render as grass with road loops (world ground, not scored).
