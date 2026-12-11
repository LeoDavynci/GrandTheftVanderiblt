# Fit report: Benson Science Hall + Old Central (slug benson)

Round: 1
Validator: separate agent, no source edits, no commit.
Scale statement: rubric-only score (tools/fit/score.ts does not exist, so no silhouette or edge scores). References are Google Earth photorealistic 3D captures (private reference only), frames dated 2026-12-11, foliage in leaf. All renders (fit-benson-*, 21:38 to 22:04 today) were fresh, so nothing was re-rendered. Clean set judged first. Many reference faces are hidden by trees (south and west of Old Central, most eye-level faces), so site and facade items were scored only where visible. Render framing differs from the reference (renders are wider), so comparisons are on features and proportion, not pixels.

## Score: 67 / 100 (denominator 100, nothing excluded)

| Category | Max | Score | Verdict |
|---|---|---|---|
| Plan and silhouette | 20 | 16 | CLOSE |
| Heights | 15 | 12 | CLOSE |
| Roofs | 10 | 7 | CLOSE |
| Facade | 15 | 9 | CLOSE |
| Site parts | 25 | 12 | OFF (about half) |
| Colors and materials | 10 | 7 | CLOSE |
| Regressions | 5 | 4 | CLOSE |

Pass bar is 90 with tests and build passing. Not passed.

## Items

Plan
- MATCH: T-shape of Benson (long west wing, cross block with east tower) against top.png and bird-overhead.
- MATCH: Old Central sits SW of the west end and touches it (link-h060, link-h240).
- CLOSE: Old Central outline reads as a near-rectangle in bird-overhead; top.png shows a stepped hipped roof with a short NE-facing ell. Fix: break the Old Central footprint with a 2 m by 3 m notch on its north side, and add a visible hip ridge line along the long axis.
- CLOSE: cross block depth. Render cross block looks about 10 percent narrower in the east-west direction than top.png (ref reads about 15 m of green deck either side of the tower, render about 13 m). Check CROSS_U 6.8..20.8 against the OSM ring; widen east wall 20.8 to 21.3 only if lidar agrees (lidar eave is 21.3).

Heights
- MATCH: eave and mansard deck against oblique and link frames (mansard slope and flat deck proportions look right).
- CLOSE: tower spire. In oblique-h000 and low-h315 the reference spire is shorter and fatter (slate cone, tip about 1.5 x the belfry height above the belfry). Render spire is needle thin and about 2 x. Fix: spire tip 32.2 to about 30.5 m and base radius +0.3 m, with a slight swell at the base.
- CLOSE: west chimney is taller and thicker in the reference (brick stack with a corbelled cap clearly above the ridge in oblique-h225/h270). Fix: chimney footprint 2.2 m to 2.6 m square, top 23.9 to 24.5 m. Lidar says 23.9, so only widen.
- MATCH: tower belfry and cornice height (25.8 to 27).

Roofs
- MATCH: pale green copper flat deck with skylight hatches (top.png, link-h060).
- CLOSE: mansard dormers. Reference shows pedimented dormers on every face of both wings, about 6 on the south and north faces and 3 on the east, clearly visible in oblique-h000/h045 and benson-h000. Render has only a few small ones on the east face. Fix: add 5 dormers along the long north and south mansard faces at about 3.3 m spacing, 1.1 m wide, 1.6 m tall, slate cheeks.
- CLOSE: Old Central roof. Reference is pale grey-white hipped with a lower stepped section. Render is pale grey with a flat read. Fix: colour to about [0.80, 0.82, 0.84] and add the second lower hip.
- CLOSE: spire colour. Reference slate is blue-grey; render is near black. Fix: spire slate to about [0.30, 0.33, 0.40].

Facade
- Benson main and cross block upper floors: CLOSE. Tall narrow round-headed windows present and correctly rhythmed (5 on the south face). Reference windows read as dark maroon glass in pale surrounds; render glass is blue-grey. Fix: Benson window glass to about [0.30, 0.12, 0.10] and make surrounds a lighter cream [0.90, 0.85, 0.75].
- Raised basement: OFF. Not visible as a distinct course in the render; the reference shows short segmental windows in a darker brick base band about 2.6 m tall. Fix: add a basement band y 0 to 2.6 m with 1.0 m wide by 0.9 m tall segmental windows at 3.26 m bays, and a thin stone water table at 2.6 m.
- Tower bay and belfry: CLOSE. Three openings a face are present. Reference louvres are darker and the belfry has a visible clock-less stone string course. Fix: belfry openings darker [0.15, 0.13, 0.12] and add a 0.25 m stone string course at tower y 17.
- West end wall: MATCH (blank brick, chimney centred, link-h060).
- Old Central facade: CLOSE. Two-storey white-trimmed sash windows present; the reference is mostly hidden by trees, so only scale and white trim can be judged. Window count on the visible east face looks right.

Site
- Benson east front stair and door: CLOSE. Present, but renders show it as a small pale block; the reference shows a wide stair with cheek walls running about 4 m out from the east door. Fix: stair width 2.8 to 4.0 m, 9 risers, cheek walls 0.5 m wide and 1.2 m tall tapering to 0.4 m (header says front stair 2.8 m at the door falling to 0.8 m at u 26).
- Old Central two-storey white portico and steps: CLOSE. Present (door-oldcentral, link-h240 render) with two columns; the reference is hidden but the Earth frames show a white bay on the west. Cannot refine; kept as CLOSE.
- Ground level change (Old Central base 1.9 m above Benson): OFF. Not visible in any render; Old Central reads on the same ground plane as Benson. Fix: raise the terrain or a plinth so Old Central floor is +1.9 m with a 1.9 m retaining step on its NE side (about 6 m long).
- Chimney breasts on the cross block ends (tall brick breasts through the mansard, benson-h180/h000): CLOSE. Present but only 19 m; the reference breasts read slightly taller above the deck. Fix: top 19.4 to 20.2 m.
- Paths around the pair: CLOSE. Walks are present from the campus graph; the reference shows a red-brown path curving to the south front and a path SW of Old Central (top.png). Fix: add a 2.4 m wide path from the front stair south-east to the main axis path and one from the Old Central porch west to the Neely walk.
- Basement area wells or stair on the south end: OFF (not modelled, not clearly visible in the reference; treat as unconfirmed).
- Terrace or retaining wall at east front: OFF. Reference shows a stepped bank on the east lawn at the stair foot; render lawn is flat. Fix: 0.8 m retaining step at u 26 to 28.

Colors and materials
- Benson brick: CLOSE. Reference orange-red brick [0.78, 0.38, 0.28] range; render reads slightly deeper and more saturated. Fix: Benson brick to about [0.80, 0.40, 0.30].
- Flat deck copper: MATCH (pale green).
- Slate mansard: CLOSE (reference lighter blue-grey, render darker). Fix: slate to about [0.42, 0.45, 0.52].
- Old Central brick: CLOSE (deeper red per header); plausible.

Regressions
- Calhoun Hall (east of the pair): MATCH, grey hipped slate roofs and red brick faces still read as in the reference.
- Garland Hall (SE): MATCH, white-brick facade and grey slate roof.
- CLOSE: Neely Auditorium (NW in top view) roof reads grey-blue with teal patches against the reference green copper. Fix: Neely roof to a pale copper green, about [0.55, 0.75, 0.68]. Not part of this building, noted for a later round.
- Paths near the pair still match the lawn pattern.

## Could not judge
- South and west faces of Old Central (tree cover in all reference frames).
- Ground-floor facade and door detail on most of Benson (trees in all oblique and low frames).
- Fence, patio, ramp or railing presence at the base of either building (hidden by canopy).
- Interior-facing courtyard or notch details (none visible).
- Whether a basement area well exists on the south end.
Capture that would unblock them: Earth structure (untextured) layer, or a Street View style ground capture of the south and west faces, and a winter (leaf-off) imagery date.

## Tests and build
- npm test: 685 of 686 passed, 109 of 110 files. One failure: tests/unit/kissam-interior.test.ts "climbs the main stair from level 1 to level 2" (known flake, a timeout). Rerun of just that file: 9 of 9 passed. Result: PASS.
- npm run build: PASS (built in about 2 s; only the usual large-chunk warning).

## Ranked top-8 fixes (points recovered, approximate)
1. Add Benson mansard dormers: about 5 on the north and south long faces at 3.3 m spacing (1.1 m wide by 1.6 m tall) and 3 on each end (Roofs +2, Plan/silhouette +1).
2. Add the raised basement band: y 0 to 2.6 m, darker brick, 1.0 m wide segmental windows at 3.26 m bays, with a stone water table at 2.6 m (Facade +3).
3. Model the Old Central 1.9 m ground step: plinth or terrain raise plus a retaining step about 6 m long on its NE side (Site +3).
4. Widen the east front stair to 4.0 m with 9 risers and 0.5 m cheek walls, and add a 0.8 m retaining step at u 26 to 28 (Site +3).
5. Recolour windows and trim: Benson glass to [0.30, 0.12, 0.10], surrounds [0.90, 0.85, 0.75], belfry openings [0.15, 0.13, 0.12] (Facade +2, Colors +1).
6. Reshape the spire: tip 32.2 to 30.5 m, base radius +0.3 m, colour [0.30, 0.33, 0.40] (Heights +1, Roofs +1, Colors +1).
7. Reshape the Old Central footprint and roof: 2 m by 3 m north notch, a second lower hip, roof colour [0.80, 0.82, 0.84] (Plan +2, Roofs +1).
8. Add the two missing paths (2.4 m wide, front stair to main axis and porch to the Neely walk), raise chimney breasts to 20.2 m and widen the west chimney to 2.6 m square at 24.5 m (Site +2, Heights +1).
