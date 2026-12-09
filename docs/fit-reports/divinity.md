# Divinity School (Vanderbilt Divinity School and Benton Chapel) fit report, round 2

Scale: building-fit rubric (.claude/skills/building-fit/rubric.md), 100 points, same scale as round 1: Plan 20, Heights 15, Roofs 10, Facade 15, Site parts 25, Colors 10, No regressions 5.
Method: clean renders judged first against the Google Earth frames in data/reference/divinity, same angle pairs. Render PNG mtimes 19:28 to 19:42, newer than shared/fitDivinity.ts (19:25), so no re-render was needed. Score is rubric-only (tools/fit/score.ts does not exist).
Builder decisions held to the lidar (nave south -201.6, court roof edge -169.8, tower top 33.9, narthex eave 13.8) are not penalised.

## Total: 85 / 100 (round 1: 78). Nothing excluded from the denominator.

Tests: npm test 594 passed, 0 failed (96 files). npm run build passes.

| Item | R1 | R2 | Verdict |
|---|---|---|---|
| Plan and silhouette | 17 | 18 / 20 | MATCH (near) |
| Heights | 13 | 14 / 15 | MATCH (near) |
| Roofs | 8 | 9 / 10 | MATCH (near) |
| Facade | 10 | 12 / 15 | CLOSE |
| Site parts | 17 | 20 / 25 | CLOSE |
| Colors and materials | 8 | 7 / 10 | CLOSE (went down) |
| No regressions | 5 | 5 / 5 | MATCH (brick tone noted under Colors) |

## Plan and silhouette (18/20)
bird-overhead-clean vs top.png: U of west wing, north range, nave with tower on its west side, east range, brown court roof all present and proportioned. MATCH.
- Nave south end: the reference nave runs about 40 px past the wing gable at render scale, the render about 30 px (roughly 1.5 m less). Lidar ends at -201.5, so not penalised. CLOSE only. Optional -201.6 to -202.4 if a second lidar read allows.
- South cloister strip: renders as a long copper strip closing the court in earth-h045 and bird-south-west. Reference court is tree filled, nothing clearly roofed. Could not judge; if lidar shows no roof, remove it (small plan risk, about 1 pt).
- Court brown roof edge -169.8: reads slightly short vs courtyard.png but lidar wins. Not penalised.

## Heights (14/15)
Tower vs nave ridge (tower-clean vs chapel-tower.png) and wing ridge vs Garland read right at the lidar values. Narthex ridge reads about 0.5 m low against the north range in north-face.png; held to lidar, not penalised. Eave of the lower east block reads about right. Small deduction for the wing ridge looking a touch flat vs the reference's steeper copper pitch in oblique-h045 (ridge 3.1 to 3.5 would be about 1 m taller; lidar says 16 total so leave).

## Roofs (9/10)
Verdigris standing seam on every pitched roof, hip on the north range, brown court membrane, pale east block, boxy limestone vents on the wing ridge (match the two vents in courtyard.png), brick stacks: MATCH. Ridge caps and the aisle roof seam lines are slightly coarser than the frames. CLOSE on those details.

## Facade by zone (12/15)
- West wing, walk face: could not judge (no eye-level photo). walk-clean shows even pale-framed windows; plausible.
- West wing south gable (five strips): MATCH.
- North range, north face: CLOSE. Tall glazed strip at the west end now present (reads in north-clean at the step), top-floor band added. The reference windows are smaller and in tighter groups (about 1.2 m wide, 1.5 m pitch near the entrance) and the whole face is much darker. Render windows are larger and evenly spaced. Fix: BAY 2.6 to 2.2 and window width about 20 percent smaller on the north range.
- Nave pierced screen: MATCH (openings now about 60 percent of the cell, rows and count agree with chapel-tower.png).
- Tower: MATCH. Aisles, east gable and low block, chapel south gable and window: MATCH.

## Site parts (20/25)
- North entrance frame (3 floors) and doors: MATCH. Stair now 9.5 m: MATCH. Apron: CLOSE, the render apron is a flat grey slab; north-face.png shows a darker stone landing that runs the full frame width and about 1 m beyond each side. Fix: widen apron w 184 to 197.5 into w 182 to 199.5.
- Chapel south door, window: MATCH. South forecourt: CLOSE. Pavement and 3-riser stair present, but the stair reads as two grey stub blocks flanking the door (door-chapel, south-clean) rather than one flight. Fix: make the chapel stair full width 4 with bare ends (as the north stair, bare true) or drop the end blocks.
- East gable door and glazed block: MATCH.
- Walk side of the west wing: CLOSE. walk-top.png shows a continuous dark gap about 1.5 to 2 m wide between the planter and the green roof edge, which the render fills with a railing over bright green slope (walk-clean). I read the strip as a real shadowed gap or lightwell, not only the wall in shade (the wall is under the eave overhang and would be barely visible from straight above). The builder's reading (wall in shade) cannot be ruled out without an eye-level photo; mark could-not-judge for the cause, but the render tone is clearly lighter than the reference. Fix: darken the strip between the walk edge and the wing wall (w 160.8 to 163.2): dark ground (0x2a2d2e) instead of green slope, keep the railing.
- Tower courtyard door, cloister, courtyard lawn: could not judge (trees).
- Downpipes, stacks: present, CLOSE.

## Colors and materials (7/10)
Copper green and limestone MATCH. Brick: round 1 asked for a darker tone and it was applied, but the frames show sunlit brick on the chapel south gable, nave and east gable as a medium salmon red (about 0xa5503f) and shaded brick as dark purple-grey. The render sunlit brick is now a dark maroon (about 0x6b3b36), about 15 percent too dark and too purple in sun (south-clean vs south-face.png, earth-h270-clean vs oblique-h270). CLOSE. Fix: divinityBrick to about 0x84443b (halfway back from the round 1 value).

## No regressions (5/5)
Views that matched round 1 (south gable, tower, east gable, roofs) still match. Only the brick darkening is a drift, scored under Colors.

## Could not judge
- Eye-level west wing facade, walk-side steps and wall base, cause of the dark strip in walk-top.
- South cloister, tower-foot court door, courtyard lawn (trees).
- Forecourt grade and stair (trees).
Capture that unblocks: phone photos along the white brick walk facing east at two spots, the north entrance from 15 m, the chapel south door from 10 m.

## Top 6 fixes ranked by points recovered
1. Brick tone: divinityBrick 0x6b3b36 to about 0x84443b (about 1.5 pts).
2. North range windows: BAY 2.6 to 2.2, windows about 20 percent smaller (about 1.5 pts).
3. Walk side gap: dark ground between w 160.8 and 163.2 instead of green slope (about 1 pt).
4. Chapel south stair: one flight width 4 with bare ends, no flanking stubs (about 1 pt).
5. North apron: widen to w 182 to 199.5 and darken to the stone landing tone (about 1 pt).
6. South cloister strip: check lidar and remove or lower if there is no roof (about 1 pt plan); nave south -201.6 to -202.4 if lidar allows (about 0.5 pt).
