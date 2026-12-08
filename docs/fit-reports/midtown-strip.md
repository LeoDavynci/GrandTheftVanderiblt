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
