# Owen Graduate School of Management: fit validation, round 4

**Score: 83.5 / 100** (rubric only; `tools/fit/score.ts` does not exist). Below the 90 pass bar.

| Round | Judged points | Score |
|---|---|---|
| 1 | 64 / 95 (no regression item yet) | 67 |
| 2 | 75.5 / 100 | 75.5 |
| 3 | 85.5 / 100 | 85.5 |
| 4 | 83.5 / 100 | 83.5 |

Same scale: on round 1's 95 point basis, round 4 is 78.5 / 95 (82.6). With round 3's five site parts only, round 4 would be 86.5; the drop comes from two site parts the new photos reveal.

- `npm test`: PASS (95 files, 587 tests). `npm run build`: PASS (large chunk warning only).
- Renders were stale (21:10, source 21:14), so specs and the clean set were rebuilt at 21:19. Court, south and street views were also rendered with trees and props.
- `structure/` is still empty, so no grey massing comparison.

## Rubric

| Item | R3 | R4 | Verdict | Fix |
|---|---|---|---|---|
| Plan and silhouette | 18 | 18 / 20 | CLOSE | North end of the top roof slab overhangs into empty air; trim it |
| Heights | 14 | 14 / 15 | CLOSE | Old hall eave and ridge by eye only |
| Roof | 9 | 8.5 / 10 | CLOSE | Dormer roofs slate, north plant screen solid about 1.5 m, orange coping on court brick |
| Facade | 12.5 | 13 / 15 | CLOSE | X braces, court door, white mullions on south bay |
| Site parts | 18.5 | 16.5 / 25 | CLOSE | Old hall steps and walk, forecourt road, court paving |
| Colors and materials | 8.5 | 8.5 / 10 | CLOSE | Turret white, louvres pale, court brick more orange |
| No regressions | 5 | 5 / 5 | MATCH | Lower court arc, north bulb and roof verdicts are re-judgments against u1 and u3; no builder regression found (round 3 PNGs overwritten, so no pixel comparison) |

## Courtyard and materials by zone

| Zone | Verdict | Note |
|---|---|---|
| Court curtain glass, 2 storeys | CLOSE | Curve and grid good. Mullions pale grey, not bright white. No glass doors (u6 shows a white double door). |
| Sloped roof band | CLOSE | Pale and curved, but reads as stepped rings, not one slope. |
| Set-back brick wall | CLOSE | Square window row good. Reads dark maroon; u1 and u3 show vivid orange-red with orange coping. |
| Octagon turret | OFF | Small grey-green drum. u1, u3, u6: white frame, solid white top storey, wider. |
| Stair bay, link wall, pier, door | MATCH | White base and gridded glass as u5, u6. |
| Court ground | CLOSE | Paths, tables, bollards, trees present. Mostly lawn; u5 is mostly tan aggregate with curved liriope beds. |
| North bulb | CLOSE | Brick, ribbon, white top, brown roof good. Plant screen is a thin outline; rounded corner glazing weak. |
| Old hall | MATCH | Arches, belt, quoins, porch, 2 dormers, chimney (dormer roofs read brick). |
| South glass bay | CLOSE | Full height, flat canopy, doors at grade. Mullions dark and coarse; u2 has a finer white grid. |
| South stone and glazed strips | CLOSE | Stone and strips now present. No X braces at ground. |
| South louvre box and canopy | CLOSE | Dense canopy now matches. Louvres render olive; u7 shows white/light grey. |
| East stone face | CLOSE | Rhythm good. Band over ground floor grey rather than white; strips lack the fine horizontal mullions of u4. |
| Brick south and west wing | MATCH | Ribbon, slits, low windows. |

Resolved since round 3: south stone wall and floor 4 piers, dense canopy, garage apron. The "entry steps and rails" fix is withdrawn: u2 shows doors at grade.

## Site parts (7 visible parts, 25 / 7 points each; shown as marks out of 5)

| Part | R3 | R4 | Note |
|---|---|---|---|
| South terrace walls | 3.5 | 3.5 | Wedge shaped block and pier still stand above the low walls. |
| Steps to 21st Ave | 4 | 4 | Unchanged. |
| South canopy | 3.5 | 4.5 | Dense grid. |
| South entrance and forecourt | 3.5 | 3 | Road crosses the forecourt, no benches (u2, u7). Missed earlier. |
| North service level | 4 | 4.5 | Apron paved. |
| Court patio, paths, planting | n/a | 3.5 | See court ground above. |
| Old hall entry steps and curved stepped walk | n/a | 0 | u1 shows steps under the NW arch and a curved stepped walk beside the hall; render porch sits on grass. |

23 / 35, so 16.4 of 25 (rounded 16.5).

## Bugs

Critical Bug: A road runs across the south entrance forecourt

A dark kerbed asphalt strip passes a few metres in front of the south doors (`fit-owen-s-clean`, `door-south-clean`). u2 and u7 show a continuous light paved forecourt with benches there.

**Fix Required:** the strip is `way/199423340` (and `way/199423339`), 3.5 m roads in `public/world/paths.json`; add them to `CONFIG.replacedPaths` if nothing else needs them (or cover them with the paving slab), and add the benches east of the door.

(-2 points)

Bug: Old hall entry has no steps or walk

**Fix Required:** add about 5 steps (0.17 m rise, 3 m wide) at the NW porch and a curved paved walk about 3 m wide with 3 to 4 stepped edges around the end of the hall, as in u1.

(-3.5 points)

Bug: Octagon turret is not white

**Fix Required:** in `shared/campusFitsCore.ts`, give the turret a solid white top storey (about 1.5 m) and white corner posts, and widen it by about 1 m (u1, u3).

(-1 point)

Bug: Top roof slab sticks out past the north end

It reads as a floating plank in `fit-owen-street-ne-clean`; `12` shows the roof edge ending close to the building.

**Fix Required:** end the slab about 1 m past the north glass block.

(-0.5 point)

## Remaining fixes, ranked

1. Old hall porch steps and curved stepped walk (+3.5).
2. Forecourt: remove the road, add benches (+2).
3. White turret (+1).
4. White materials: court mullions, south bay mullions, louvres, east band (+1).
5. Terrace blocks capped (+1.5).
6. X braces and a court glass door (+1).
7. Court paving and beds in place of most of the lawn; brick toward orange (+1).
8. North roof slab, plant screen, dormer slate (+1).

Together about 12, to about 95.

## Could not judge

- Grey structure massing (4 obliques and 1 top-down needed).
- The west face at eye level.
- Frame rate: laptop perf check (headless fps is meaningless).

## Scope notes

- `.claude/launch.json` is unrelated to Owen; leave it out of the commit.
- `replacedPaths` drops all of `way/199423341`.

---

# Round 3 (previous)

**Score: 85.5 / 100** (rubric only; `tools/fit/score.ts` does not exist). Below the 90 pass bar. This is the last round, so the loop stops here.

| Round | Judged points | Score |
|---|---|---|
| 1 | 64 / 95 (no regression item yet) | 67 |
| 2 | 75.5 / 100 | 75.5 |
| 3 | 85.5 / 100 | 85.5 |

Same scale: on round 1's 95 point basis, round 3 is 80.5 / 95 (84.7).

- `npm test`: PASS (95 files, 586 tests). `npm run build`: PASS (existing large chunk warning only).
- The supplied clean PNGs (20:17) were older than the last source and spec edit (20:20), so the clean set was re-rendered at 20:26 and judged from that.
- `structure/` is still empty, so the grey massing comparison was not done.

## Rubric

| Item | R1 | R2 | R3 | Verdict | Fix |
|---|---|---|---|---|---|
| Plan and silhouette | 17 | 17 | 18 / 20 | CLOSE | Canopy outline solid and about 5.5 m deep |
| Heights | 14 | 13 | 14 / 15 | CLOSE | South glass bay now reaches the canopy; old hall eave and ridge only checkable by eye |
| Roof | 6 | 8 | 9 / 10 | CLOSE | North setback tiers present; old hall gable fronts are plain brick |
| Facade | 8 | 12 | 12.5 / 15 | CLOSE | Stone wall between south bay and louvre box |
| Site parts | 12 | 14.5 | 18.5 / 25 | CLOSE | See below |
| Colors and materials | 7 | 8 | 8.5 / 10 | CLOSE | Stone warmer (toward orange buff) with block to block variation |
| No regressions | n/a | 3 | 5 / 5 | MATCH | None found |

### Facade by zone

| Zone | Verdict | Note |
|---|---|---|
| Library brick, court arc, north bulb, floor 4 curved glass | MATCH | Court doors removed, no more free standing posts. |
| North step glass, SE louvre box | MATCH | |
| Street wing stone | MATCH | 6 bays, upper and ground now line up (`10`). |
| Old hall | CLOSE | Belt course now continuous apart from a small break at the corner. |
| South entrance glass | CLOSE | Full height now. `11` shows a finer horizontal mullion grid. |
| South wall between bay and louvre box | OFF | New finding, missed in rounds 1 and 2. |
| Floor 4 south face over the louvre box | OFF | `11` shows stone piers with windows; render is all glass. Same finding. |

### Site parts (5 points each)

| Part | R1 | R2 | R3 | Note |
|---|---|---|---|---|
| South terrace walls | 2 | 3 | 3.5 | Corner returns added; tall blank pier, post and wedge shaped block still stand above the low walls (`fit-owen-terrace-clean`). |
| Steps to 21st Ave | 3 | 3.5 | 4 | Rails and treads read well. |
| South canopy | 1.5 | 1.5 | 3.5 | False low slab gone. Top canopy is a sparse white ladder; `11` and `01` show a dense grey grid. |
| South entrance and forecourt | 2.5 | 3.5 | 3.5 | Door good; still no entry steps or rails (`13`, 2021). |
| North service level | 3 | 3 | 4 | Doors now in the right order; apron in front is grass with road fragments, `12` shows solid asphalt. |

### Regressions

None against the views that matched in round 2, judged from the round 2 notes (the round 2 PNGs were overwritten). The two court doors were removed rather than placed, so the plan's court doors are now absent; they could not be judged from photos. The `fit-owen-door-south` camera crops the door at the bottom edge (a view problem, not a model one), and `fit-owen-bird-top` is rendered with north at the bottom.

## Bugs

Critical Bug: South wall beside the louvre box is brick, not stone and glass

Between the south glass bay and the louvre box (about u 280.7 to 290.7 on the south face) the render shows an orange brick strip with small slot windows next to a blank buff pier (`fit-owen-s-clean`, `street-se-clean`). `11` (Street View 2025) shows buff stone with two tall glazed strips over floors 2 and 3, windows on floor 4 and glazing at the ground.

**Fix Required:** in `shared/campusFitsCore.ts`, give that face a `stone_owen` volume (u 280.7 to 290.7, front about w 117, y 0 to 20, `bayWidth` about 5) covering the brick, and use stone piers with windows on the floor 4 south face from u 280.7 to 303.

(-2 points)

Bug: Top south canopy reads as an open ladder

Slats are 3.2 m apart and 4 m deep. The photos show a nearly solid grey grid.

**Fix Required:** slat spacing 3.2 to about 1 m, add 2 to 3 more runs along u, depth 4 to 5.5 m, tone grey instead of white.

(-1.5 points)

Bug: Terrace has tall loose blocks

**Fix Required:** cap the left end pier, middle post and wedge block at the height of the neighbouring wall (about 0.9 m above its terrace).

(-1.5 points)

## Remaining fixes, ranked (estimated points recovered)

1. Stone wall and floor 4 piers on the south face (+2).
2. Dense canopy grid (+2).
3. Terrace blocks (+1.5).
4. South entry steps and rails (+1.5, confirm with a current photo first).
5. Paved service apron at the garage (+1).
6. Warmer, varied stone (+1).

These six recover about 9 points, to about 94.

## Could not judge

- Grey structure massing: needs 4 corner obliques and 1 top-down from the untextured Earth layer.
- North porch, steps and glazed link: no photo. The link renders as a plain dark grey wall. Needs a phone photo from the north.
- Court floor, court doors, octagonal stair bay: under trees. Needs a phone photo from inside the court.
- West and NW faces at eye level (`14` is trees, 2013).
- South entrance doors and steps today (`13` is 2021). Needs a current phone photo from the south.
- Frame rate: laptop perf check.

## Scope notes

- `replacedPaths` drops all of `way/199423341` (about 170 m), not only the part under the wing. Still worth checking.
- `.claude/launch.json` changes are unrelated to Owen; leave them out of the commit.

---

# Round 2 (previous)

**Score: 75.5 / 100** (rubric only; `tools/fit/score.ts` does not exist). Below the 90 pass bar.

| Round | Judged points | Score |
|---|---|---|
| 1 | 64 / 95 (no regression item yet) | 67 |
| 2 | 75.5 / 100 | 75.5 |

Same scale: on round 1's 95 point basis, round 2 is 72.5 / 95 (76).

- `npm test`: PASS (95 files, 586 tests). `npm run build`: PASS (existing large chunk warning only).
- Renders are fresh: clean PNGs 20:11 to 20:12, newest source 20:06, specs 20:08 (December 8).
- `structure/` is still empty, so the grey massing comparison was not done.

## Rubric

| Item | Round 1 | Round 2 | Verdict | Fix |
|---|---|---|---|---|
| Plan and silhouette | 17 / 20 | 17 / 20 | CLOSE | Delete the low south slab, enlarge the south glass bay |
| Heights | 14 / 15 | 13 / 15 | CLOSE | South glass bay 12.6 m to about 20 m (`11`, `02`; missed in round 1) |
| Roof | 6 / 10 | 8 / 10 | CLOSE | 1 to 2 more setback tiers at the north end |
| Facade | 8 / 15 | 12 / 15 | CLOSE | Street wing upper `bayWidth` 4.2 to 5.6 m |
| Site parts | 12 / 25 | 14.5 / 25 | CLOSE | See below |
| Colors and materials | 7 / 10 | 8 / 10 | CLOSE | Stone warmer and lighter, curtain glass greener |
| No regressions | n/a | 3 / 5 | CLOSE | Court doors, larger south slab |

### Facade by zone

| Zone | Verdict | Note |
|---|---|---|
| Library brick | MATCH | Ribbon, slits and larger low windows now read as in `13` and `09`. |
| North step and SE glass | MATCH | Checkerboard gone, floor bands present. |
| SE louvre box | MATCH | Louvres raised, glass storey and stone base as in `11`. |
| North bulb | MATCH | Unchanged. |
| Floor 4 curved glass | MATCH | Banded glass. |
| Court arc | CLOSE | Window rows good; doors broken (below). |
| Street wing stone | CLOSE | Ground storey now about 6 bays, upper still 8, so they do not line up (`10`). |
| Old hall | CLOSE | Eaves closed, two cross gables and chimney added. Belt course is still broken dashes, likely where the cross gable volumes share the wall plane. |
| South entrance glass | OFF | Two storeys; `11` and `02` show a glass bay rising to just under the top canopy. |

### Site parts (5 points each)

| Part | R1 | R2 | Note |
|---|---|---|---|
| South terrace walls | 2 | 3 | Three low walls exist; small end walls read as loose posts. `11` shows the walls stepping at the SE corner by the sidewalk. |
| Steps to 21st Ave | 3 | 3.5 | Rails added, black notches gone; blank cheek faces still tall. |
| South glass grid canopy | 1.5 | 1.5 | The high slatted canopy is right. The low slab is not in the photos. |
| South entrance and forecourt | 2.5 | 3.5 | Bay glazed, door good; no entry steps or rails. |
| North service level | 3 | 3 | Opening and door sizes right, order mirrored. |

## Bugs

Critical Bug: Low south canopy does not exist on the real building

A solid slab 26 x 6 m at y 8.4 juts out over the terrace steps and hides the glass storey (`fit-owen-se-clean`, `terrace-clean`, `street-se-clean`). `11` (Street View 2025) shows nothing there. The glass grid in `01` and `02` is the top floor canopy, which is already modelled. Round 1 misread it and asked for this extension; that was a validator error.

**Fix Required:** in `shared/campusFitsCore.ts`, delete the "Glass-grid canopy" slabs (the `y0: 8.4` slab, the five ribs and the edge strip). Optionally deepen the top canopy slats from 4 m to about 5.5 m and close the slat spacing.

(-3.5 points)

Bug: Court doors stand edge-on in front of the curved wall

`owen-court-east` and `owen-court-south` render as two thin free-standing posts (`fit-owen-court-clean`, near x 665 and 870). New this round.

**Fix Required:** move each door onto an actual wall segment and match its angle, or remove both. Add a close-up view for one.

(-1 point)

Bug: Garage doors are mirrored

`12` (looking SW) shows the wide dark opening on the street (east) side and the narrow white door toward the brick bulb. The render has them the other way (`fit-owen-street-ne-clean`).

**Fix Required:** iron slab `u: [296.1, 303.1]`, white slab `u: [292.6, 295.1]`.

(-1.5 points)

## Ranked fixes (estimated points recovered)

1. Delete the low south canopy slab (+4).
2. South glass bay to about 20 m, 5 floors or as `11` shows, and check its width against `02`; add entry steps and rails (+3.5).
3. Terrace: lower the stair cheek faces, replace the loose end posts with walls stepping down along the SE corner (+2.5).
4. Garage door swap (+1.5).
5. Court doors flush or removed (+1.5).
6. Street wing upper `bayWidth: 5.6` (+1).
7. Old hall belt course continuous: recess the cross gable volumes about 0.05 m or start them at the eave (+1).
8. North roof setback tiers, 1 to 2 more (+1).
9. Stone and glass color (+1).

All nine recover about 17 points, to about 92.

## Could not judge

- Grey structure massing (no captures).
- North porch, steps and glazed link (no photo). The link still renders as a plain dark grey wall.
- Court floor, court doors and stair bay under trees.
- West and NW faces at eye level (`14` is trees, 2013).
- South entrance doors and steps today (`13` is 2021). A current phone photo from the south would settle it.
- Frame rate (laptop perf check).

## Scope notes

- `CONFIG` `replacedPaths` now drops `way/199423341`, and `public/world/paths.json` follows. That removes the whole 3.5 m drive (about 170 m, z -235 to -69), not only the part under the wing. Check that no needed segment went with it.
- `src/world/buildingMassing.ts` (`Volume.turn`) is outside the skill's usual file list.
- `.claude/launch.json` changes are unrelated to Owen; leave them out of the commit.

---

# Round 1 (previous)

**Score: 67 / 100** (64 of 95 judged points, rubric only; `tools/fit/score.ts` does not exist). Below the 90 pass bar.

- `npm test`: PASS (95 files, 586 tests)
- `npm run build`: PASS (existing large chunk warning only)
- Renders are fresh: clean PNGs 19:54, newest source and spec file 19:53 (December 8).
- `data/reference/owen/structure/` is empty, so the required grey massing comparison was not done. Plan was judged from `01-top.jpg` and the Earth obliques.

## Rubric

| Item | Points | Verdict |
|---|---|---|
| Plan and silhouette | 17 / 20 | CLOSE |
| Heights | 14 / 15 | MATCH |
| Roof shapes and colors | 6 / 10 | CLOSE |
| Facade | 8 / 15 | CLOSE |
| Site parts | 12 / 25 | OFF |
| Colors and materials | 7 / 10 | CLOSE |
| No regressions | n/a | first round, nothing to compare |

**Plan:** horseshoe, street wing, rotated hall, north bulb and court opening all read correctly. Short of full marks for the missing north roof tiers and the undersized south canopy.

**Heights:** 19.3, 19.2, 22.1, 24.4 and 27.9 m agree with the lidar draft. Old hall eave and ridge (16.6, 21.8 m) could only be checked by eye.

### Facade by zone

| Zone | Verdict | Note |
|---|---|---|
| Library south and west brick | OFF | Render has three identical rows of square punched windows. `02`, `09`, `13` show a continuous top ribbon, a row of narrow vertical slits, and larger dark windows below. |
| North step and SE glass (`glass_owen`) | OFF | Reads as a pale and dark checkerboard. `12` and `11` show uniform glass with horizontal floor bands. |
| Street wing stone | CLOSE | About 8 tall bays; `05` and `10` show about 6 with wider piers. Ground band and recessed top floor are right. |
| SE louvre box | CLOSE | Louvres start at 6.8 m and hide most of the box. `05` and `11` show a full glass storey under them and stone at the base. |
| Old hall | CLOSE | Round arched windows and belt course are good. The belt course renders as broken dashes. |
| Court arc | CLOSE | Curve and window rows read well. |
| North bulb | MATCH | Blank brick with pale ribbon top, as in `12`. |
| Floor 4 curved glass | CLOSE | Curve is right; checkerboard panes instead of the banded glass in `07`. |

### Site parts (5 points each)

| Part | Score | Verdict |
|---|---|---|
| South terrace walls and planters | 2 | OFF: `11` shows several low stepped walls; render has one tall block face. |
| Steps down to 21st Ave | 3 | CLOSE: present, but cheeks are tall stepped blocks with black notches (`fit-owen-terrace-clean`). |
| South glass grid canopy | 1.5 | OFF: render slab is 10 x 5.4 m; `01` and `02` show a grid about 30 m long to the street corner. The floor 4 slat frame is separate and present. |
| South entrance and forecourt | 2.5 | CLOSE: bay and door present; bay front is a blank grey panel, no steps or rails seen. |
| North service level and drive | 3 | CLOSE: garage doors are two equal white blocks; `12` shows one wide dark opening and one narrow door. |

## Bugs

Bug: Old hall roof floats above its walls

From ground level, sky shows between the top of the old hall wall and the roof edge, so the roof reads as a thin floating strip (`fit-owen-nw-clean`, `fit-owen-court-clean`). The gable has an overhang and the Owen massing does not set `closedEaves`, so there is no soffit. The new `turn` rotation is not the cause: roof and dormers both use the rotated `volumePlan`.

**Fix Required:** add `closedEaves: true` to `OWEN` in `shared/campusFitsCore.ts` (line 55, next to `baseH: 0`), then re-render.

(-1 point, inside the roof score)

## Ranked fixes (estimated points recovered)

1. **South canopy and terrace (+6):** extend the glass grid canopy from u 280.7..290.7 to about u 278..307 along the south face, check depth (about 5 to 6 m) against `01`. Replace the single terrace face with 2 to 3 stepped walls, 0.6 to 0.9 m tall, and lower the stair cheeks to under 1 m above the treads.
2. **Library brick windows (+3):** top storey (about y 16 to 18.5 m) continuous ribbon; middle row slits about 0.6 x 1.8 m at 2 m spacing; bottom row about 2.2 x 2 m dark windows at 4 m spacing. Needs stacked volumes or new opt-in wall kinds.
3. **Glass walls (+3):** drop the alternating `glassPale` panes in `glass_owen`; one glass tone with a 0.5 m spandrel band per floor.
4. **Old hall and street roof (+3):** `closedEaves: true`; replace 3 small dormers per side with 2 steep pointed gables about 3 m wide on the north slope (`06`, `07`) and add the chimney. Add 2 to 3 setback tiers, about 1.5 to 2 m steps, over the north 10 m of the street wing roof (`08`). Add the 4 x 7 m rooftop frame on the north bulb (`01`).
5. **South entrance and north service level (+3):** glaze the blank bay front, add entry steps and rails; make the garage one dark opening about 7 x 3.6 m plus a 2.5 m door.
6. **SE box and street bays (+2):** louvres y 11 to 18.2 m instead of 6.8 to 18.2 m; stone ground storey under the box; street wing `bayWidth` 4.2 to 5.6 m (6 bays over 33.8 m).
7. **Plan doors (+1):** the floor plans list court side doors, a west end door and a door on the SW face of the old hall; only the south and north porch doors are modelled.

## Could not judge

- Grey structure massing: no captures. Needed: 4 corner obliques and 1 top-down from the untextured Earth layer.
- North porch, its steps and the glazed link: no photo shows them. The render shows a plain dark grey link wall; a close phone photo from the north would settle it.
- Court floor, court doors and the octagonal stair bay: tree canopy hides them.
- West and NW faces at eye level: `14` is mostly trees and dates from 2013.
- Curved glass entrance in `13` (January 2021): may predate the renovation, and `02` (2025) does not clearly show it. Not counted against the score. A current photo of the south entrance is needed.
- Frame rate: needs the laptop perf check.

## Scope notes

- `src/world/buildingMassing.ts` (opt-in `Volume.turn`, with a unit test) is outside the skill's usual builder file list. Other buildings do not set `turn`.
- `.claude/launch.json` is modified with preview server entries unrelated to Owen; leave it out of the Owen commit.
