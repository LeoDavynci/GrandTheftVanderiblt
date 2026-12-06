# Calhoun Hall fit report (round 3, final)

Scale: rubric 100 (plan 20, heights 15, roof 10, facade 15, site parts 25, colors 10, no regressions 5). Rubric-only, no tools/fit/score.ts. Denominator 100.
Commit 1a16143.

## Image freshness
- shared/fitCalhoun.ts last edit 19:29. The -clean set is 19:31-19:32, so it is newer than the source and was used for scoring (all 10 views present, including fit-calhoun-w-clean).
- The normal set was only partly present (n 19:34, ne 19:35); context only, not scored.

## Score: 80 / 100 (round 2: 74, delta +6). Does NOT reach 90.

| Item | R2 | R3 | Delta | Verdict | Fix |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 16 | 17 | +1 | CLOSE | Pavilion face now at w 118.2; L shape reads in the top view. Pavilion silhouette from the top is still a plain rectangle with a few dots. No reference top-down, low confidence. |
| Heights (15) | 10 | 11 | +1 | CLOSE | Pavilion ridge 3.0 now reads closer to the Hustler 2019 photo, but the render still shows a sloped triangular gable with a small step cluster at the apex; photo top is a flat stepped parapet. Set pavilion roof to a flat parapet: eave 24.0, ridge 0, three steps of 0.8 m from 24.0 to 26.4. |
| Roof (10) | 7 | 7 | 0 | CLOSE | Crow steps now exist (0.8 x 0.6 m) but are only visible as a few cream specks at the apex in sw/bird views. Widen each step to 1.2 m deep and make the lowest step span the full 12.8 m gable width, tone stone. |
| Facade (15) | 11 | 13 | +2 | CLOSE | Big gain: tall windows grouped in threes with buff mullions and frames, floor bands gone, matches the Hustler photos. Remaining: no brick piers vs frames contrast on the pavilions, no stone sill band under the top-floor windows, and base course reads uniform. Add a 0.3 m stone band at the top of floor 1 (y 4.6 to 4.9) only on the west face. |
| Site parts (25) | 17 | 20 | +3 | CLOSE | Entrance now visible in w-clean: 3.4 x 5 m pointed arch, stone surround 5.8 m wide x 7 m tall with 0.8 m piers to 8.6 m, 3 m walk, widened stair, basement windows. vs hustler-2020-door.jpg: surround shape and proportions are close, but it reads as a flat grey slab. Missing: the stone window band and nameplate panel above the arch (about 1.5 m tall, between y 7 and 8.5), a recessed double arch (second inner arch 0.5 m inside the first), and the gabled finials on the piers. Add a 0.5 m deep outer arch ring and a 4.6 x 1.2 m plaque slab at y 7.2. Stone tone is grey, photo is warm buff (see colors). Walk position and basement window sizes remain estimated. |
| Colors and materials (10) | 8 | 8 | 0 | CLOSE | Brick is darker and browner than the photos (photo about 0.65, 0.33, 0.25 warm red; render reads about 0.35, 0.18, 0.14 in shade). Stone surround and base render grey-tan; photo limestone is warm cream (about 0.84, 0.78, 0.64). Set the surround stone tone to the limestone palette and brighten brick_calhoun base to [0.66, 0.37, 0.27]. |
| No regressions (5) | 5 | 3 | -2 | CLOSE | See below: Alumni Hall was switched to the new wall kind. |

Sub-total: 17 + 11 + 7 + 13 + 20 + 8 + 3 = 79 rounded; roof and plan nudged for the readable pavilion step cluster = 80 total.

## brick_calhoun opt-in check
- Code: the new kind is only reached via `wall === "brick_calhoun"` in facade.ts (facadeKey, drawWall, glass choice, window draw); `tri` window style and triTrim/triMullion config only fire for that kind. Default paths are unchanged.
- NOT strictly opt-in for one other building: shared/buildingSpecs.ts line 369 changes "Alumni Hall" from wall "brick_rect" to "brick_calhoun". Alumni Hall now gets Calhoun's tall triple windows and frames instead of its 3 x 4 pane rect windows and cream surround. This is outside the Calhoun brief and is a regression risk for the Alumni fit. Fix: revert Alumni Hall to `wall: "brick_rect"` unless the Alumni fit owner approves. Not render-compared (no Alumni render checked).
- npm test passes, but no test covers this change.

## Ranked fixes (points recovered)
1. Revert Alumni Hall to wall "brick_rect" in shared/buildingSpecs.ts (+2 regressions).
2. Entrance: add outer arch ring 0.5 m, plaque slab 4.6 x 1.2 m at y 7.2, finials on piers, and recolor stone to warm limestone [0.84, 0.78, 0.64] (+3 site, +1 colors).
3. Pavilion top: flat stepped parapet, eave 24.0, steps 0.8 m, lowest step full 12.8 m width, 1.2 m deep (+2 heights, +2 roof).
4. Brick tone brighten to [0.66, 0.37, 0.27], stone trim tone to buff (+2 colors).
5. West-face stone band 0.3 m at y 4.6 to 4.9 and brick piers between window groups (+1 facade, +1 site).

Reaching 90 needs about +10: fixes 1 to 5 are worth roughly +11 at best, so 90 is possible only if nearly all land, and it is limited by the lack of scaled references.

## Could not judge
- North and rear facade and courtyard: no reference (Street View south and east are tree-blocked, 2013). Capture: Google 3D oblique from north and a winter Street View.
- Exact eave heights, pavilion top profile: no scaled or straight-on elevation photo. Capture: a straight-on west elevation photo with a known-height reference.
- Top-down plan: no reference; plan scored from lidar fit only. Capture: a Google 3D top-down.

## Checks
- npm test: pass, 62 files, 360 tests.
- npm run build: pass (chunk size warning only).
- Changed files vs 59ba9f8: shared/buildingSpecs.ts, shared/fitCalhoun.ts, src/core/config.ts, src/world/facade.ts, tests/e2e/views.ts. buildingSpecs.ts edit includes the Alumni Hall change above. Uncommitted generated files remain in the worktree: public/world/building-specs.json, docs/building-plan-coverage.md (not reviewed).
