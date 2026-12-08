# Pancake Pantry and Belcourt Theatre fit report

Round 1, commit d89e2a0. Rubric only (tools/fit/score.ts does not exist, so no silhouette or edge scores).
Clean renders are dated 2026-12-08 00:09, after the last source edit (00:07:39). The normal set (00:06 to 00:07) is slightly older than that edit and was used for context only.

| Building | Score | Raw |
|---|---|---|
| Pancake Pantry | 59/100 | 56/95 |
| Belcourt Theatre | 76/100 | 53/70 (site parts not judged) |
| Overall | 66/100 | 109/165 |

Pass bar is 90: **not met**. npm test: pass (76 files, 420 tests). npm run build: pass (chunk size warning only).
"No regressions" (5 points) is excluded because this is the first round. Logos, signs and lettering were not counted.
Site parts counts only the rubric's types (stair, ramp, patio, fence, wall, terrace, level change). The usable Belcourt photos show none and the rear was not captured, so that row is excluded for Belcourt. Scoring its sidewalk and parking lot as parts instead would give about 56/95 = 59.
All new dimensions below are photo estimates from blurry or oblique references.

## Pancake Pantry

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | CLOSE | 18/20 | Recess the SW corner, north and Belcourt entries about 1.2 m instead of flush or proud doors |
| Heights | MATCH | 15/15 | None. 6.9 m parapet agrees with lidar and photos |
| Roof | CLOSE | 7/10 | Add 2 HVAC boxes about 2 x 2 x 1 m; make the corner raised cap a curve about 4 m wide rising 0.7 m |
| Facade: west and chamfer windows | CLOSE | in 7/15 | Lighter glass, fewer and larger panes with wide white frames |
| Facade: parapet panels | OFF | | Add recessed or framed herringbone panels between piers, y 4.5 to 6.3 m |
| Facade: Belcourt side | CLOSE | | Widen the window at w 356.7 from 3.3 to 4.5 m, height 2.0 to 2.4 m; make the projecting course at y 4.0 continuous (stand it 0.2 m proud, not 0.1) |
| Facade: entries | OFF | | Dark brick-lined recesses 1.9 to 2.4 m wide, 3.2 m tall, in place of flat blue doors and the proud corner box |
| Site parts (3) | OFF | 0/25 | See site list below |
| Colors and materials | MATCH | 9/10 | Stone and brick read correctly; window glass too dense and dark |

Site parts, about 8.3 points each, all missing:
1. Red brick paver apron at the SW corner and along 21st Avenue, about 6 m deep x 20 m (renders show grass).
2. North entry steps with handrail, about 2 risers of 0.15 m.
3. Brick yard wall east of the building along Belcourt Avenue, about 2 m tall x 12 m.

## Belcourt Theatre

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | CLOSE | 16/20 | Outline reads right from the south; roof steps are flattened into one slab. Rear not verifiable |
| Heights | CLOSE | 14/15 | Add the missing lidar block at u -1236 to -1233, w 273 to 276, top 9.8 m (not discernible in the photos) |
| Roof | CLOSE | 7/10 | Add about 6 pale HVAC units, 1.5 x 1.5 x 1 m, on the dark membrane |
| Facade: lobby ground floor | OFF | in 8/15 | See Critical Bug 1 |
| Facade: lobby upper windows | CLOSE | | 2.0 x 2.4 m to 2.2 x 3.0 m |
| Facade: corner block | CLOSE | | Shift glass west so a brick pier about 3 m wide (not under 1 m) is on its east side, with one 1.2 x 1.8 m poster window at grade |
| Facade: historic upper windows | OFF | | 1.3 x 2.0 m to 2.0 x 2.8 m, centre one about 3.2 m tall |
| Facade: centre gable and entries | CLOSE | | Round-topped gable (4.2 m wide, 1.5 m rise) not stepped; three separate rounded awnings, not one flat brown bar; centre door dark glass, not brown |
| Facade: poster cases | CLOSE | | Add 1 or 2 arched bays east (4 or 5, not 3); rectangular 1.0 x 1.3 m frames inside the arches |
| Site parts | not judged | excluded | Context only: forecourt is grass with a narrow path (should be paved to the curb), west parking lot is grass |
| Colors and materials | CLOSE | 8/10 | East flank of the auditorium dark grey, not white; addition brick more tan |

## Bugs

### Critical Bug 1: Both lobby glass walls are silently dropped

shared/offcampus/pancake-belcourt.ts, the windows at w 250.1 (width 3.4) and w 255.6 (width 3.2) do not appear in any render. The ground floor of the addition is a blank wall with one door.
1. The storefront door at w 252.85 reserves 1.8 + 2 x 0.35 = 2.5 m (w 251.6 to 254.1).
2. The windows reach w 251.8 and start at w 254.0, overlapping by 0.2 m and 0.1 m.
3. addMassing in src/world/buildingMassing.ts skips any feature window that overlaps a door.

**Fix Required** (coordinates derived from the code, including the 0.16 m jamb margin, not checked in a render): use `bcFront(249.65, { ..., width: 2.9 })` and `bcFront(256.05, { ..., width: 2.9 })`, which also clears the drawn sidelights (w 251.15 to 254.55). Then add white columns 0.4 m wide between bays.

(-4 points)

### Bug 2: Pancake corner entry sticks out of the wall

The feature window with `depth: 0.6` on the chamfer renders as a pale box standing proud of the wall (see pp-s and pp-sv-south), where the photo shows a recess.

**Fix Required:** drop `depth: 0.6` and model the recess with a notch in the volume outline or a dark flush opening.

(-2 points)

### Bug 3: Brick course renders as broken dashes

The course at y 4.0 shows only as short dark dashes on the south side. Stone pier base blocks are also not visible on that side (cause not verified, possibly terrain).

**Fix Required:** increase the course projection to 0.2 m and raise the base blocks to clear the grade.

(-1 point)

(Point values on bugs are already inside the scores above.)

## Ranked fixes by points recovered (raw points)

1. Pancake site parts: +25 (paver apron, entry steps, yard wall).
2. Pancake facade (herringbone panels, recessed entries, windows, course): +8.
3. Belcourt facade (lobby glass bug first, then historic windows, gable, awnings): +7.
4. Belcourt plan: +4.
5. Pancake roof: +3. Belcourt roof: +3.
6. Pancake plan: +2. Belcourt colors: +2.
7. Belcourt heights: +1. Pancake colors: +1.

## Could not judge, and captures that would help

- structure/ and web/ are empty, so no untextured massing comparison was possible.
- Belcourt rear, west and most of the east side; Pancake east and north walls. The blank walls in the renders are unverified.
- sv-pp-southeast, sv-pp-21st-north, sv-pp-southwest-far and all four Belcourt Street View shots are very blurry: pane counts and trim are approximate.
- Needed: sharp Street View of the Belcourt front (two spots), Google Earth obliques from all four corners and a top-down of both buildings, and untextured structure shots.
- Neighbouring buildings (including a thin sliver in front of the bc-s view) were not scored.
- Frame rate was not judged.

## Round 2 (commit f691080)

Rubric only (no tools/fit/score.ts). Clean renders (08:14:01 to 08:14:21) are newer than the source and specs (08:12:23). References are unchanged from round 1. Same scale and exclusions, except that "No regressions" now applies. Round 1 renders were overwritten, so that row is judged against the round 1 text and the diff.

| Building | With No regressions | Like for like with round 1 | Round 1 |
|---|---|---|---|
| Pancake Pantry | 88/100 | 87 (83/95) | 59 |
| Belcourt Theatre | 87/100 (65/75) | 89 (62/70, site parts not judged) | 76 |
| Overall | 87/100 (153/175) | 88 (145/165) | 66 |

Pass bar is 90: **not met**. npm test: pass (76 files, 420 tests). npm run build: pass (chunk size warning only).

### Pancake Pantry

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | CLOSE | 19/20 | Recess the SW corner entry about 1.2 m (still flush) |
| Heights | MATCH | 15/15 | None |
| Roof | CLOSE | 8/10 | HVAC added. Corner cap still a flat strip: make it a curve about 4 m wide rising 0.7 m |
| Facade | CLOSE | 11/15 | West and chamfer windows CLOSE: glass reads as a dense pale grid, use darker glass, about 3 x 4 panes per unit, 0.1 m white frames. Parapet panels CLOSE: add a visible 0.1 m frame and herringbone contrast. Belcourt side CLOSE: size good, course broken. North and side entries MATCH. Corner entry OFF: reads as a flat framed door |
| Site: paver apron | CLOSE | in 21/25 | Extend pavers to the curb and east along Belcourt Avenue; a beige path crosses them |
| Site: north steps | CLOSE | | Present with rail; the side cheek blocks stand out past the wall, keep them inside the 1.2 m recess |
| Site: yard wall | CLOSE | | Present and placed; add piers about every 4 m |
| Colors and materials | CLOSE | 9/10 | Darken window glass |
| No regressions | MATCH | 5/5 | None seen |

Context (not a scored part): grass shows inside the side entry recess and between the south wall and the sidewalk; the photo is paved to the wall.

### Belcourt Theatre

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | CLOSE | 17/20 | Roof steps still one slab; rear not verifiable |
| Heights | MATCH | 15/15 | None |
| Roof | CLOSE | 9/10 | Units added; add a few more and darken the membrane toward charcoal |
| Facade | CLOSE | 12/15 | Lobby glass now renders, upper lobby and corner block MATCH. Lobby columns CLOSE: add 0.4 m white columns between the bays (only the ends have them). Historic upper windows CLOSE: more panes, 3 x 4. Centre bay CLOSE: see Critical Bug 4. Awnings CLOSE: they touch and read as stepped blocks, leave 0.3 m gaps, lighter tan. Poster cases CLOSE: add 1.0 x 1.3 m rectangular frames, and a 5th east arch |
| Site parts | not judged | excluded | Context: forecourt now paved; west lot still grass |
| Colors and materials | CLOSE | 9/10 | Grey flank done; addition brick still red, make it more tan |
| No regressions | CLOSE | 3/5 | Centre bay pilasters removed |

### Round 1 bugs

Bug 1 (lobby glass) fixed. Bug 2 (proud corner box) fixed. Bug 3 (broken course) **not fixed**.

### Critical Bug 4: Belcourt centre bay lost its pilasters

shared/offcampus/pancake-belcourt.ts: round 2 removed the two full-height white slabs at w 265.3 to 265.8 and 269.0 to 269.5. sv-bc-front-south shows verticals framing the centre bay up to the round top. The gable now floats above the cornice.

**Fix Required:**

    { u: [BC_S - 0.25, BC_S], w: [265.3, 265.55], y0: 0, h: 8.3, tone: "white" },
    { u: [BC_S - 0.25, BC_S], w: [269.25, 269.5], y0: 0, h: 8.3, tone: "white" },

Check in a render that they clear the arched entries and upper windows (sizes are estimates).

(-2 points)

### Bug 3 (still open): course renders as dashes, south pier bases hidden

The course is brick on brick, so only broken shadow edges show (pp-sv-south). The south stone pier bases are not visible (probably terrain, not verified).

**Fix Required:** give both course slabs a contrasting tone such as `terracotta`, and raise the south base blocks to about 1.2 m total height.

(-1 point)

(Bug points are already inside the scores.)

### Ranked fixes by points recovered

1. Pancake facade (corner entry, window panes and glass, panels, course): +4.
2. Pancake site parts (apron extent, steps, wall piers): +4.
3. Belcourt facade (pilasters, columns, awnings, poster frames): +3, plus +2 on No regressions for the pilasters.
4. Belcourt plan: +3.
5. Pancake roof cap: +2.
6. Pancake plan, Pancake colors, Belcourt roof, Belcourt colors: +1 each.

### Could not judge

- structure/ and web/ are still empty: no untextured massing comparison.
- Belcourt rear, west and east sides; Pancake east and north walls.
- Most Street View shots are very blurry: pane counts and trim are approximate.
- bc-e is unusable: the camera sits against a neighbouring building. Move it clear. bc-s is partly blocked by a neighbour sliver.
- Needed: sharp Street View of the Belcourt front, Google Earth obliques from all four corners, a top-down, and structure shots.
- Frame rate was not judged.

## Round 3, final (commit 1af3dc6)

Rubric only (no tools/fit/score.ts). Clean renders (08:23:59 to 08:24:20) are newer than the source and generated specs (08:22:22). References are unchanged. Same scale and exclusions as round 2.

| Building | With No regressions | Like for like with round 1 | Round 2 | Round 1 |
|---|---|---|---|---|
| Pancake Pantry | 89/100 | 88 (84/95) | 88 | 59 |
| Belcourt Theatre | 91/100 (68/75) | 90 (63/70, site parts not judged) | 87 | 76 |
| Overall | 89.7/100 (157/175) | 89 (147/165) | 87 | 66 |

Pass bar is 90 per building: **not met** (Pancake Pantry 89, Belcourt 91; combined 89.7). The margin is 1 point and rests on how the apron is sized. npm test: pass (76 files, 420 tests). npm run build: pass (chunk size warning only).

### Pancake Pantry

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | MATCH | 20/20 | None. All three entries are recessed |
| Heights | MATCH | 15/15 | None |
| Roof | CLOSE | 8/10 | Corner cap is still a flat block: make it a curve about 4 m wide rising 0.7 m |
| Facade | CLOSE | 12/15 | Entries now MATCH. Windows CLOSE: the pane grid reads as a mesh, use about 2 x 3 panes per light, not 3 x 6. Parapet panels CLOSE (unchanged): add a 0.1 m frame and herringbone contrast. Course CLOSE: faint, with dark dashes under it |
| Site parts | CLOSE | 20/25 | Wall with piers matches. Steps CLOSE: rails stand out past the wall, shorten them into the recess. Apron CLOSE: see Bug 5 |
| Colors and materials | CLOSE | 9/10 | Window muntins read too bright |
| No regressions | MATCH | 5/5 | No view that matched in round 2 got worse (the apron was already CLOSE, so its new faults are scored under site parts) |

### Belcourt Theatre

| Item | Verdict | Points | Numeric fix |
|---|---|---|---|
| Plan and silhouette | CLOSE | 17/20 | Roof steps still one slab; rear not verifiable |
| Heights | MATCH | 15/15 | None |
| Roof | CLOSE | 9/10 | Add a few more units and darken the membrane |
| Facade | CLOSE | 13/15 | Pilasters, lobby columns and upper windows are good. Awnings CLOSE: flat stepped caps floating above the arches, drop about 0.2 m and make them follow the arch; the centre entry has no arch. Poster cases CLOSE (unchanged): add 1.0 x 1.3 m rectangular frames and a 5th east arch |
| Site parts | not judged | excluded | Context: west lot still grass |
| Colors and materials | CLOSE | 9/10 | Addition brick still red, make it more tan |
| No regressions | MATCH | 5/5 | None seen. Centre bay pilasters are back |

### Earlier bugs

Critical Bug 4 (pilasters) fixed. Bug 3: south pier bases now visible; the course is continuous but still has dark dashes (cause not verified).

### Bug 5: Paver apron runs past the curb and covers the Belcourt Avenue sidewalk strip

shared/offcampus/pancake-belcourt.ts, the first redBrick pavement polygon. Its west edge moved from w 336.5 to 334.5, and pp-w and pp-sv-west-corner show brick beyond the white road edge line. It also continues east to w 377.5, but sv-pp-south shows a grey concrete sidewalk on that side; brick is at the corner only. The round 2 note asking for pavers east along Belcourt Avenue was wrong.

**Fix Required:** end the west edge at the road edge, about w 335.5 (estimate, check in a render), and end the brick at about w 354, using a concrete tone east of that.

(Deducted under site parts, already inside the score)

### Ranked remaining fixes by points recovered

1. Pancake apron (Bug 5): +3.
2. Pancake facade (panes, panel frames, course): +3. Belcourt plan (roof steps): +3.
3. Belcourt facade (awnings, centre arch, poster frames): +2. Pancake roof cap: +2.
4. Pancake rails (with the step share, about 1 to 2), Pancake colors, Belcourt roof, Belcourt colors: +1 each.

### Could not judge

- structure/ and web/ are still empty: no untextured massing comparison.
- Belcourt rear, west and east walls (bc-e is now clear of the neighbors, but there is no reference for it); Pancake east and north walls.
- Most Street View shots are very blurry: pane counts and trim are approximate.
- bc-s is still partly blocked by neighbors.
- Needed: sharp Street View of the Belcourt front, Google Earth obliques from all four corners, a top-down, and structure shots.
- Frame rate was not judged.
