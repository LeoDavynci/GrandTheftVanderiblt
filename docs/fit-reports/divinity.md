# Divinity School (Vanderbilt Divinity School and Benton Chapel) fit report, round 1

Scale: this is the building-fit rubric (.claude/skills/building-fit/rubric.md), 100 points, items Plan 20, Heights 15, Roofs 10, Facade 15, Site parts 25, Colors 10, No regressions 5. Later rounds must use the same scale.
Method: clean renders judged first against the Google Earth frames in data/reference/divinity, same angle pairs. Renders checked fresh (PNG mtimes 18:41 to 18:45, newer than shared/fitDivinity.ts 18:38). Score is rubric-only (tools/fit/score.ts does not exist).

## Total: 78 / 100 (nothing excluded from the denominator; unjudgeable details are listed below and simply not penalised)

Tests: npm test 593 passed, 1 failed (kissam-interior "climbs the main stair", known unrelated flake). npm run build passes.

| Item | Score | Verdict |
|---|---|---|
| Plan and silhouette | 17 / 20 | CLOSE (near MATCH) |
| Heights | 13 / 15 | CLOSE (near MATCH) |
| Roofs | 8 / 10 | CLOSE |
| Facade | 10 / 15 | CLOSE |
| Site parts | 17 / 25 | CLOSE |
| Colors and materials | 8 / 10 | CLOSE |
| No regressions | 5 / 5 | MATCH (round 1 baseline) |

## Plan and silhouette (17/20)
top.png vs bird-overhead: U-shape of west wing, north range, nave with tower on its west side, east range to 21st Avenue, brown flat roof in the inner court: all present and in the right proportions (nave starts about 50 percent along the north range in both). MATCH for the outline and the wing/north range/nave/east range layout.
- Nave south end: in top.png the nave runs about 20 px (about 5 m) farther south than the west wing south gable; the render has it about 3 to 4 m past. CLOSE. Fix: CH_S -199.9 to -203.5 (about 0.7 grid cells farther south), check lidar before moving.
- South cloister strip (u -197 to -194.1, w 177.4 to 207.4) closes the court in the render. It is under trees in every reference frame, top.png shows no copper strip there. Could not judge. If it stays, the render's open lawn court reads cleaner than the reference's tree-filled court; consider hiding it only if lidar shows no roof there.
- Brown flat roof (u -168.7 to -157, w 177.4 to 204) is about 26 x 12 m in the render and about 25 x 15 m in the frames. CLOSE. Fix: south edge -168.7 to -171.5.

## Heights (13/15)
Taken from lidar and they read right: nave eave and ridge against the tower (tower about 1.4 x nave ridge in chapel-tower.png and earth-h270), west wing ridge against Garland, spire length. CLOSE only because of two small reads:
- Tower shaft looks about 5 percent short against the nave ridge in tower-clean vs chapel-tower.png. Fix: TW_TOP 33.6 to 34.5 if lidar allows.
- Narthex projection (eave 13.8, ridge 17) reads about 1 m lower than the north range in north-face.png. Fix: narthex eave 13.8 to 14.6.

## Roofs (8/10)
Verdigris standing seam, hip over the north range, gable on the wing and east range, lean-tos on the aisles, brown membrane in the court, copper spire: MATCH. Vents and brick stacks present.
- Flat roof of the lower east block is pale grey in the frames (oblique-h270, h000), the render uses a darker membrane. OFF-ish for that small part. Fix: roofColor "membrane" to the pale roof tone (the same tone as Garland's flat roof).
- Nave and wing ridge caps: the frames show a slightly lighter ridge line; skip.
- West wing slope vents: frames show two boxy vents (about 1.2 x 1.2 x 1 m, light grey cap) near the ridge on the west slope at about u -178 and u -163. The render has three small copper vents lower on the slope. CLOSE. Fix: move to w 170.3 (ridge), size 1.2 x 1.2 x 1.0 m, tone limestone.

## Facade by zone (10/15)
- West wing, walk face (the user's priority): no eye-level photo and the walk-top view shows only roofs. Could not judge window rhythm. Render: even rows of pale-framed punched windows, 3 floors visible, copper downpipes. Plausible, not scored down.
- West wing south gable: five tall strips with spandrels. MATCH against oblique-h045/h000 (tall dark strips in two floors).
- North range, north face: CLOSE. north-face.png shows smaller, narrower windows set in groups, a darker band on the top floor, and a tall narrow glazed strip (about 1.8 m wide, 3 floors) at the north range's west end at about w 168 to 170. The render uses one uniform bay for every floor. Fix: add a gableStrips-style single strip slab at u 157 face, w 168.5 to 170.3, y 3 to 13, frame limestone; set the top-floor windows to 70 percent height.
- Nave pierced screen: CLOSE. Count and rows match, but frame openings are larger: about 60 percent of the cell in the frames versus about 40 percent in the render. Fix: raise the pierced opening width from about 0.55 to 0.8 m and height 0.55 to 0.7 m (brick_benton_pierced tile in src/world/facade.ts, 1.04 m row pitch unchanged).
- Tower: MATCH (louvered 3 by 5 block at the top, slits below, stone cap, spire).
- Aisles (tall narrow windows under copper lean-to): CLOSE, the frames show slightly shorter, wider windows with a lower row of small ones (render has both). OK.
- East range gable and east low block: MATCH on strips and ground floor.
- Chapel south gable (pale frame, tall window): MATCH.

## Site parts (17/25)
Parts the photos show: north entrance frame and doors, north steps, north paver apron, chapel south door and tall window, east gable door and glazed lower block, tower and courtyard door, stacks and vents, copper downpipes, south forecourt of the chapel, west wing at the walk (walk edge, retaining, railing: Garland scope).
- North entrance frame and doors: MATCH. The frame in the frames is slightly taller (about 3 floors); CLOSE on height. Fix: ENT_TOP 9.2 to 10.4.
- North steps and apron: CLOSE. Render has 2 shallow steps and a small paver apron. In north-face.png the entrance sits on a wide stone landing with steps across about 10 m, not 6. Fix: stairs width 6 to 9.5 and apron w 184 to 197.5 is fine, extend u -137.5 to -135.
- Chapel south door and window: MATCH.
- Chapel south forecourt: OFF. south-face.png shows a dark paved forecourt and a stair down from the door (grade falls toward the south). Render shows door on bare grass. Fix: add a pavement 7 m (w 212.7 to 219.8) by 5 m (u -205 to -199.9) tone cobble2 and a 3-riser stair, width 4, from y 5.7 down to y 5.0. Estimate; no eye-level photo.
- East gable door and glazed block: CLOSE; fits the frames, the door is visible but small.
- Tower courtyard door and the south cloister: could not judge (trees).
- Walk side of the west wing (steps, planters, railing): could not judge from the frames; walk-top shows a dark gap about 2.4 m wide between the walk planter and the wing wall. The render has a railing over a green slope in the same place. Needs eye-level capture.
- Downpipes and brick stacks: present, CLOSE.

## Colors and materials (8/10)
Brick reads as purple-brown in shade and red-brown in sun like the frames; copper green MATCH. Pale limestone frames match. The render's sunlit brick is a touch more orange than the frames' dusky brick on the nave and north range. CLOSE. Fix: tone divinityBrick about 6 percent darker and less saturated (towards 0x6b3b36).

## No regressions (5/5)
First round, nothing to regress against.

## Could not judge
- Eye-level facade of the west wing along the walk, wing doors and any stairs or railing there (no eye-level photos; westwing-0/2 are failed globe captures).
- South cloister range, tower-foot courtyard door, courtyard lawn (tree cover).
- Chapel south forecourt grade and steps (tree cover).
Capture that would unblock: Street View or phone photos along the white brick walk facing east at 2 spots, the north entrance from 15 m, and the chapel south door from 10 m.

## Top fixes ranked by points recovered
1. Chapel south forecourt: pavement w 212.7 to 219.8, u -205 to -199.9, plus a 3-riser stair width 4 down from y 5.7 (about 3 pts).
2. North range facade: add the tall glazed strip at w 168.5 to 170.3 on the north face, y 3 to 13, and shorten the top-floor windows 30 percent (about 2 pts).
3. Nave pierced openings: from about 0.55 x 0.55 m to 0.8 x 0.7 m (about 2 pts).
4. North entrance: stairs width 6 to 9.5, ENT_TOP 9.2 to 10.4 (about 1.5 pts).
5. Nave south end CH_S -199.9 to -203.5 (verify against lidar) and brown roof south edge -168.7 to -171.5 (about 1.5 pts plan).
6. Brick tone divinityBrick darker, about 0x6b3b36 (about 1 pt).
7. East low block roof from dark membrane to the pale membrane tone; west wing slope vents to two 1.2 x 1.2 x 1.0 m boxes at w 170.3, u -178 and -163 (about 1 pt).
8. Tower TW_TOP 33.6 to 34.5 and narthex eave 13.8 to 14.6 if lidar agrees (about 1 pt).
