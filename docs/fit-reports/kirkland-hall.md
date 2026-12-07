# Kirkland Hall exterior fit, round 1 (2026-12-07)

**Score: 66.5 / 95 = 70 / 100. Below the 90 pass bar.** `npm test` PASS (76 files, 421 tests). `npm run build` PASS (chunk size warning only). No linter in the project; types are checked by the build.

Scale: rubric items as in `.claude/skills/building-fit/rubric.md`; "No regressions" (5) is not judged in round 1, so the denominator is 95. Rubric-only score: `tools/fit/score.ts` does not exist. There are no `structure/` grey shots, so massing was compared against the photorealistic obliques, top-down and lidar.

## Render provenance
- `npm run build:specs` ran and left `public/world/building-specs.json` byte-identical.
- The stock screenshot command did not complete on this machine (load average about 28): one run crashed mid-set (page lost `game`), the others timed out on load or on the PLAY button.
- Renders were made with a temporary copy of the harness in the gitignored output folder (longer timeouts, private Vite cache, HMR and watch off, clean then normal in one page), removed afterwards. Port 5199 with strictPort, rooted in this worktree; the servers on 5173 and 5174 were not used or touched.
- 38 PNGs (19 clean, 19 normal), all modified 12:12 to 12:16 on 2026-12-07. The normal set re-enables every mesh after the clean pass, so use it for context only.

## Items

| Item | Points | Verdict | Notes |
|---|---|---|---|
| Plan and silhouette | 19 / 20 | CLOSE | Cross, rear arm, front block, north stair hall and tower position agree with the top-down within about 5 percent. Tower projects about 1.7 m past the cross bar face; photo reads about 2.6 m. |
| Heights | 15 / 15 | MATCH | Checked against `public/world/lidar-massing.json`: eave 20 vs 20 to 20.6, rear ridge 23 vs 23.2, tower 50.9 roof and 52.6 crown vs 51.9. Tower stage and clock proportions match `earth-rear`. |
| Roof shapes and colors | 7 / 10 | CLOSE | Colors and types are right. Rear arm green roof fills the whole arm width; photo has flat white margins about 3 m each side. Crossing hip reads almost flat. |
| Facade | 5.5 / 15 | OFF | See zones below. |
| Site parts | 13 / 25 | CLOSE | See parts below. |
| Colors and materials | 7 / 10 | CLOSE | Copper and slate good. Battlement and trim read grey-tan, photos near white. Brick reads darker and more maroon on shaded faces. Glazing alternates tan and blue; photos show white-framed dark glass. |
| No regressions | not judged | n/a | First round. |

### Facade zones
| Zone | Verdict | Photo vs render |
|---|---|---|
| Wings and front block | OFF | Photos: windows grouped in pairs with white stone hoods, small round-headed top floor in a white frieze, heavy bands. Render: evenly spaced single pointed lancets, thin bands. Four storeys is right. |
| Rear arm sides | CLOSE | Tall pointed windows present, but render has 5 per side; `earth-north` shows 4. Frames should be white. |
| Rear gable end | OFF | Photo: plain brick flanks, one smaller white traceried window in a pointed brick recess, white coping. Render: 4 rows of extra windows each side and an oversized dark window; thin white sliver lines show under the gable (`rear-gable`). |
| Tower | OFF | Photo: white only on the top part; below it brick with a tall white pointed louvre, then a heavy white cornice above the clock. Render: the whole stage is white with dark slots, cornice is a thin line. |
| Base and trim | OFF | Render has a thin dark grey base; Street View shows a light stone base (side heights uncertain). White crown under the merlons is too shallow. |

### Site parts (5 points each)
| Part | Points | Verdict |
|---|---|---|
| Central front flight and portal | 3.5 | CLOSE. Present and placed. Side walls are stair-stepped (photo: smooth sloped stone balustrades); portal is a flat slab with a black hole, no moldings or door. |
| South curved stair (tower side) | 2.5 | CLOSE. Present, but reads as a row of separate vertical slabs. |
| North curved stair | 2 | OFF. Far too small and reads as a block with a post; photos show a long sweeping flight with a curved solid balustrade. |
| Semicircular planter | 5 | MATCH. Position and about 10.4 m width agree with the top-down. |
| Rear entrance porch | 0 | OFF. The white porch box at the foot of the rear gable (`earth-rear`, `earth-top`) is missing; only steps. |

## Ranked fixes (estimated points recovered; sizes read from blurry photos are estimates)
1. Wing and front windows (+5): pair them, two lights of about 1.0 m with a 0.3 m mullion pier per bay, bay about 4.5 m, white hoods; top floor smaller (about 1.8 m tall) round-headed inside a white frieze. Needs an opt-in wall kind.
2. North curved stair (+3): outer radius 4.2 to about 8 m, inner 1 to about 5.5 m, sweep 70 to about 90 degrees, one continuous 0.9 m cheek wall.
3. Rear porch (+3 to +5): add a white porch about 4 m wide, 2.3 m deep, 3.5 m above rear grade at u -28.2..-25.9, w -3.3..0.7.
4. Tower stage (+2): brick (not white) from 41 to 45.5 m, white from 45.5 to 50.9 m; openings become white louvres about 7 m tall; add a projecting white cornice about 1 m deep at 40.5 m.
5. Rear gable end (+1.5): remove the flank windows; big window width 4.8 to 3.2 m, height 12 to 7 m, sill 5.6 to about 10 m, white tracery, white coping on the rake.
6. Rear arm roof (+1.5): green gable w from [-10.1, 6.9] to about [-7.1, 3.9] with white membrane margins; keep ridge 23 m.
7. Crown, trim and stone color (+2): battlement band 0.5 to about 1.4 m (grows downward, top stays 21.65 m, so crown reads about 3 m); stone tone to near white.
8. Smooth balustrades and portal depth (+2.5): sloped side walls on the central flight and south stair; add portal moldings and a door.
9. Rear arm windows (+1): 5 to 4 per side, white frames.
10. Base course (+0.5 to +1): dark grey 1.2 m to light stone, about 2 m.
11. Small items: slate hip north end w -20 to about -22.7; tower shaft u max 15 to about 15.8.

Conflict, not a prescribed fix: photos suggest a more prominent crossing hip than lidar (about 23 m) allows. Try showing the hip ends more clearly before raising the ridge.

## Could not judge
- Ground floors on the north, south and most of the front: trees block them in every Google Earth view.
- Rear steps: hidden or blurred. Fences, retaining walls and terrace edges: none readable.
- Ground-level doorways under the front: visible only in the 2014 black and white user pano (low trust for the current state).
- Front block roof: the top-down reads as a dark slope, the low oblique as partly flat.
- Curbed planting beds beside the front walk: treated as landscaping, not scored.
- Would unblock: leaf-off or phone photos of the front stairs, both curved stairs, the rear porch and one wing window bay.

## Files and scope
Changed: `shared/buildingSpecs.ts` (Kirkland const, `Volume.battlement`), `src/world/buildingParts2.ts`, `tests/e2e/views.ts`, `tests/unit/building-parts2.test.ts`, `public/world/building-specs.json`, plus two outside the skill's literal list: `src/world/buildingMassing.ts` (one-line wiring) and `src/core/config.ts` (`battlement` tunables). Both are reasonable. No references to the removed view names remain in docs, tests, tools or src. `fit-kirkland-door-portal` sits about 12 m out, not the 7 m the skill asks for.

# Kirkland Hall exterior fit, round 2 (2026-12-07)

**Score: 82 / 100 including No regressions. Below the 90 pass bar.** Like for like with round 1 (six items): 77 / 95 = 81 / 100, up from 70. `npm test` PASS (76 files, 421 tests). `npm run build` PASS (chunk size warning only). Rubric-only (`tools/fit/score.ts` does not exist). No `structure/` shots.

Renders not redone: all 38 PNGs (12:28:52 to 12:33:12) are newer than the newest source (`building-specs.json`, 12:27:48).

| Item | Round 1 | Round 2 | Verdict | Notes and numeric fix |
|---|---|---|---|---|
| Plan and silhouette | 19 / 20 | 19 / 20 | CLOSE | Outline unchanged and good. Corner buttresses added. Front parapet lacks the raised central step (about 1 m higher, 5 m wide). |
| Heights | 15 / 15 | 15 / 15 | MATCH | Eave 20, battlement 21.65, tower 50.9, pinnacles 52.6 m. Shaft kept at u max 15.2 per lidar. |
| Roof shapes and colors | 7 / 10 | 8 / 10 | CLOSE | Rear arm margins fixed. Crossing hip still reads as a flat grey slab in every oblique: shade the hip ends darker or light the slopes differently before raising the 23 m ridge. |
| Facade | 5.5 / 15 | 10.5 / 15 | CLOSE | Zones below. |
| Site parts | 13 / 25 | 16.5 / 25 | CLOSE | Parts below. |
| Colors and materials | 7 / 10 | 8 / 10 | CLOSE | White-framed dark glass and near white stone in sun. Shaded brick still maroon; photos are orange-red. Raise `brick_kirkland` from [0.62, 0.34, 0.26] to about [0.70, 0.40, 0.30]. |
| No regressions | not judged | 5 / 5 | MATCH | Judged against the round 1 text only (its PNGs were overwritten). Heights, plan and planter still match. New wall kinds are opt-in. |

### Facade zones
| Zone | Verdict | Finding |
|---|---|---|
| Wings and front, lower storeys | CLOSE | Paired lights with white surrounds now. Heads are semicircular; photos show pointed hoods. |
| Top storey | OFF | Rendered as a solid white wall. `earth-front-low`, `earth-rear` and `streetview-front` show brick panels between the window pairs, with a white band above and below. Round 1's "white frieze" wording was misleading. |
| Rear arm sides | CLOSE | Four tall white-framed windows, correct count. Heads should be sharper (pointed) with tracery. |
| Rear gable end | CLOSE | Plain flanks and one window now. Missing the pointed brick recess (about 5.5 m wide, from porch top to about 1 m above the window). |
| Tower | CLOSE | Brick to 45.5 m, white stage, cornice, louvres. Louvre heads are square; photos are pointed. |
| Base and trim | CLOSE | Light stone 2 m base. String courses thinner than the photos (about 0.5 m wanted). |

### Site parts (5 points each)
| Part | Round 1 | Round 2 | Finding |
|---|---|---|---|
| Central flight and portal | 3.5 | 4 | CLOSE. Smooth white balustrades, colonnettes and door added. Door renders square and the portal is still a flat slab. |
| South curved stair | 2.5 | 2.5 | CLOSE. Unchanged: separate vertical parapet slabs around a drum post. |
| North curved stair | 2 | 2.5 | CLOSE (half). Much larger, but a stepped grey mass, and its top does not reach a wall (bug below). |
| Semicircular planter | 5 | 5 | MATCH. |
| Rear porch | 0 | 2.5 | CLOSE (half). Present, but 7.8 m wide against about 4.5 m in `earth-rear`, only about 1.5 m above rear grade at its walls, and no solid white box top. |

## Bugs
1. `shared/buildingSpecs.ts`, Kirkland `doors`: `pointed: true` is ignored because there is no `arch`; `addSitedEntranceDoor` (`src/world/buildingParts3.ts:87`) takes the flat door path. Add `arch: 1.4`.
2. `shared/buildingSpecs.ts`, north entry of `spirals`: the top tread (`from: -3`, radius 4.5 to 7.5 about u 14.9, w -10.4) lies at u 19.4 to 22.4, w about -10.7, beyond the front face at u 19.2. It ends in mid air beside the corner buttress, not against the north face as the comment says. Move the centre u from 14.9 to about 12 (top then spans u 16.5 to 19.5) and recheck the foot against the stair hall, or add a landing to the portal level.

## Ranked fixes (estimated points)
1. Top storey (+2.5 facade, +0.5 colors): `stone_kirkland_frieze` base to brick, white surrounds, white bands about 0.6 m above and below.
2. Both curved stairs (+3 to +4): one continuous sloped cheek 0.9 m high (no per-step slabs); south drum off; fix north landing (bug 2).
3. Rear porch (+2): w [-4.8, 3.0] to [-3.5, 0.9]; solid white box with top about 3 m above rear grade (about y 4.8).
4. Pointed heads and gable recess (+1.5): pointed hoods on wing pairs, pointed louvres, 5.5 m brick recess.
5. Portal (+1): `arch: 1.4`, stepped pointed moldings about 0.6 m deep.
6. Hip readability and front parapet step (+1.5).
7. Brick tone and string course thickness (+1).

## Could not judge
- Ground floors north, south and most of the front (trees); rear steps and any fences or retaining walls; curved stair true shape (one 2014 black and white pano).
- Renders `fit-kirkland-sw` (almost all brick wall), `-w` and `-nw` (partly) are blocked by neighbouring buildings. Move those cameras in from about 58 m to about 30 m, or raise them to 15 m.
- Frame rate (needs the laptop).
- Would unblock: leaf-off phone photos of both curved stairs, the rear porch and the portal.

## Scope
New this round beyond round 1: `src/world/facade.ts` (allowed by the skill) and `src/world/spiralStair.ts` (`drum` flag, outside the literal list, reasonable). No new tests for `drum: false` or the new window styles. No em dashes in added lines.

# Kirkland Hall exterior fit, round 3, final (2026-12-07)

**Score: 86 / 100 including No regressions. Below the 90 pass bar.** Like for like with round 1 (six items): 81 / 95 = 85 / 100 (round 1: 70, round 2: 81). Round cap reached. `npm run build` PASS (chunk size warning only). `npm test` NOT clean: 422 of 423 on the last two runs; `tests/unit/alumni-floors.test.ts` (elevator stops) hits the 5 s timeout at load average 9 to 14. It and `alumni-stairs-walk` (failed once) pass 14 of 14 with `--testTimeout=60000`, so this looks like machine load and not this change. Rubric-only (`tools/fit/score.ts` does not exist). No `structure/` shots.

Renders not redone: the PNGs (12:44:50 to 12:54:37) are newer than the newest relevant source (`tests/e2e/views.ts`, 12:41:59). `shared/kirklandPlan.ts` and its test were ignored.

| Item | R1 | R2 | R3 | Verdict | Notes and numeric fix |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 19 | 19 | 19 | CLOSE | Raised front centre added. Corner buttresses read heavier than the photos: shaft 1.3 to about 0.9 m. |
| Heights (15) | 15 | 15 | 15 | MATCH | Unchanged. |
| Roof (10) | 7 | 8 | 8 | CLOSE | Crossing hip still reads as one flat grey slab. Rear gable lacks the white battlemented coping along the rake (`earth-rear`). |
| Facade (15) | 5.5 | 10.5 | 12 | CLOSE | Brick top storey, pointed pairs, pointed louvres and gable recess are all in. |
| Site parts (25) | 13 | 16.5 | 18.5 | CLOSE | Table below. |
| Colors and materials (10) | 7 | 8 | 8.5 | CLOSE | Sunlit brick is now orange-red. Shaded faces are still maroon, side returns near black, shaded stone grey. |
| No regressions (5) | n/a | 5 | 5 | MATCH | Against the round 2 text (old PNGs overwritten). `sw`, `w`, `nw` views are now usable. |

| Site part (5 each) | R2 | R3 | Finding |
|---|---|---|---|
| Central flight and portal | 4 | 4.5 | Pointed door and stepped colonnettes. Frame is still a flat slab. |
| South curved stair | 2.5 | 3 | Drum gone, one sloped cheek. Reads as a short curved blank wall, no door at the top. Extend sweep or radius so the run is about 7 m (estimate). |
| North curved stair | 2.5 | 3 | Top now meets the wall. 40 degree sweep reads as a straight triangular wedge; photo shows a long curve. Run about 4 m to about 8 m (estimate). |
| Semicircular planter | 5 | 5 | MATCH. |
| Rear porch | 2.5 | 3 | Width fixed. Reads as a low slab with a long stair that dominates it; top y 3.4 to about 4.8, shorten the stair. Lidar (3.1 to 3.3 m) argues for the current height, so confirm with a photo first. |

## Remaining problems
1. Both curved stairs (+3 to +4 points).
2. Buttresses overlap both curved stair landings (`shared/buildingSpecs.ts`, `kirklandButtress` at [19.2, 7.4] and [19.2, -10.4] against the landing slabs u 16.2..19.2, w -11.4..-10.4 and u 17.3..19.2, w 7.4..8.2): about 0.65 m of each landing is inside a pier.
3. Rear porch and its stair (+1.5).
4. Crossing hip readability and rear gable coping (+1.5).
5. Facade detail: rear arm tracery, thicker white hoods (+1).
6. Shaded brick tone and buttress weight (+1).

Round 2 bugs: both fixed (portal door now arched; north spiral top meets its landing).

## Could not judge
- Ground floors north, south and most of the front (trees). Curved stair true shape (one blurry 2014 black and white pano). Rear steps, fences, retaining walls. Walkability of the new stairs and landings (not played). Frame rate.
- Would unblock: leaf-off phone photos of both curved stairs, the rear porch and the portal.

## Round 3 facade zones (12 / 15)
| Zone | Verdict | Finding and fix |
|---|---|---|
| Wings and front, lower storeys | CLOSE | Pointed pairs with white surrounds. Photos show heavier hoods: surround about 1.5 times thicker. |
| Top storey | CLOSE | Fixed from OFF: brick between pairs, white bands above and below. Upper band reads grey in shade. |
| Rear arm sides | CLOSE | Count (4) is right but heads are still round (`arch: 0.95` on a 1.9 m window, seen in `nw` and `s`); `earth-north` shows pointed, traceried heads. Head rise 0.95 to about 1.6 m. |
| Rear gable end | CLOSE | Pointed recess and traceried window match. White rake coping about 0.5 m missing (counted under Roof). |
| Tower | MATCH | Brick shaft, cornice, white stage, pointed louvres. |
| Base and trim | CLOSE | 2 m stone base and thicker courses. Reads darker than the photos in shade. |

## Round 3 notes
- Numeric fixes for roof and color: darken the two hip end slopes to about 0.8 of the long slopes (or raise the ridge 23 to 24 m, against lidar); add 0.5 m white coping on the rear gable rake; `brick_kirkland` shaded faces need to come up from maroon, try [0.76, 0.45, 0.33].
- The buttress and landing overlap is a code-correctness note, not scored separately.
- All 19 views were not opened one by one for the normal set; clean views `ne`, `n`, `e`, `s`, `se`, `sw`, `w`, `nw`, the obliques, birds and close views were checked and show no regression. `rear-gable`, `door-portal` and both stair views were included.
- The test timeout is in an Alumni Hall interior test that does not import the Kirkland massing.
