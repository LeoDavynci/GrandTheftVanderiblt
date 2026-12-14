# Branscomb Quad Market (way/544597206): fit report, round 2

**Score: 88.7 / 97 judgeable points, normalised 91.4 / 100. Passes the 90 bar.**

Score history: round 1 79 / 97 (81.4), round 2 88.7 / 97 (91.4).

- Target state: before the 2025 demolition.
- `npm run build`: pass. `npm test`: passes apart from `tests/unit/building-status.test.ts`, expected until the status file is added at the lock step (counted as passing). Both results were supplied by the orchestrator, not re-run.
- `tools/fit/score.ts` does not exist: score is rubric-only.
- Renders: `tests/e2e/out/fit-branscomb-market-*`, clean set judged first.
- Not judged (3 points): window tile appearance of the SE face (2) and the SW (-u) face (1). No photo shows them. Their layout is judged against `plans.md`.

## Scores

| Item | Points | Result | Score |
|---|---|---|---|
| Plan and silhouette | 20 | CLOSE | 17.5 |
| Heights | 15 | MATCH | 15 |
| Roof shapes and colors | 10 | CLOSE | 8.5 |
| Facade (12 judgeable) | 15 | CLOSE | 11 |
| Site parts | 25 | CLOSE | 23.2 |
| Colors and materials | 10 | CLOSE | 9 |
| No regressions | 5 | CLOSE | 4.5 |
| **Total** | **97** | | **88.7** |

## Item notes

### Plan and silhouette: CLOSE, 17.5/20
Envelope (about 34 x 42 m), arm toward +u, roof plant position and the NW terrace agree with both top-downs. The low roof on the -u side is now modelled. Still missing: the top-downs show a white roof edge the full depth along u = -422 (dividing the north-east roof from the south-west strip) and a small separate corner roof at u -430 to -422, w 160 to 168. The model shows that line only round the low roof (w 174 to 185).
Fix: add a 0.4 m white edge strip on the roof along u = -422 from w 160 to 174 and from w 185 to 201, and one along w = 168 from u -430 to -422. Coordinates are estimates from the top-downs at about 8.8 px/m.

### Heights: MATCH, 15/15
Main eave 9.2 (lidar 8.9 to 9.4), plant 13.2 (13.2), arm 7.6 (7.6), low roof 8.4 (8.4).

### Roof: CLOSE, 8.5/10
Flat brown roof, white edge slab, no railing, and a 16 x 11 m louvred enclosure with three units all match. Remaining: the enclosure reads olive-brown where web 004 and the Street View shot show a light tan, and the roof membrane is darker than the top-downs.
Fix: `louver_branscomb` base [0.70, 0.62, 0.50] to about [0.85, 0.74, 0.58]; Market roof tone [0.50, 0.36, 0.27] to about [0.58, 0.43, 0.31] (use a separate tone if `recBrown` is shared with other buildings).

### Facade: CLOSE, 11/12
| Zone | Judgeable | Score | Note |
|---|---|---|---|
| NW face (photos) | 7 | 6 CLOSE | Brick, basement plus one storey, wide white-framed windows and brick piers now match. The entrance has the right size and place but is a dark-framed two-pane door; Street View and web 004 show a white-framed, multi-pane glazed opening. |
| Arm (plans) | 2 | 2 MATCH | Double door now clear of the Vaughn bow and visible in `door-arm`. The glazed end wall is present in the spec but not seen in any render. |
| SE face layout (plans) | 2 | 2 MATCH | Long window wall across the dining room. |
| SW face layout (plans) | 1 | 1 MATCH | Two door pairs near the +w corner and a shallow mid-face bay. |

Fix: give the NW entrance a 0.15 m white surround, two white mullions (three lights across 3.5 m) and a white transom at about 2.8 m above its sill.

### Site parts: CLOSE, 23.2/25 (6 parts, 4.17 each)
| Part | Result | Score |
|---|---|---|
| NW terrace with curved edge (now about 15 m along the wall) | MATCH | 4.17 |
| Stair with white railing at the +u end | MATCH | 4.17 |
| Diagonal stair at the -u corner | CLOSE | 3.5 |
| Porte-cochere canopy, lattice posts and screen link | MATCH | 4.17 |
| Low planter ledge along the SE face | MATCH | 4.17 |
| Basement exterior stair (DN) on the -u side (`plans.md`) | CLOSE | 3 |

- Corner stair: since it turned brick it reads as a solid brick lump against the brick terrace base. Fix: add 0.95 m white rails on both sides and give the treads a paler tone.
- Basement stair: now present as a low walled pad with a white rail, but with no steps or opening it does not read as a stair. Fix: add 4 to 5 visible step slabs (about 0.3 m going, 1.2 m wide) inside the well falling from 0.45 m to ground, or a dark 1.2 x 2.0 m door opening on the wall at the low end. Position stays an estimate.

### Colors and materials: CLOSE, 9/10
Brick, white trim, white rails and breeze block read correctly, and the terrace base is brick now. The terrace base and stair sides use the dark maroon slab `brick`, clearly darker than the wall brick.
Fix: use `calhounBrick` (the kit's `WALL_BRICK`) for the terrace face slabs and both stairs.

### No regressions: CLOSE, 4.5/5
Round 1 matches (heights, +u stair, canopy, SE ledge) still match, and no z-fighting was seen on the main block. The two SW doors are no longer cut by terrain but now sit about 0.25 m above grade, with brick showing under the frames (`door-sw`).
Fix: door `sw-a` y 1.4 to 1.15, `sw-b` y 1.7 to 1.45.

## Ranked fixes (points of 97)

| Rank | Fix | Recoverable |
|---|---|---|
| 1 | White roof edge lines along u = -422 and round the corner roof | 2.5 |
| 2 | Lighter tan plant louvres and lighter, warmer roof membrane | 1.5 |
| 3 | Basement stair: visible steps or a door opening | 1.2 |
| 4 | White frame, mullions and transom on the NW entrance | 1 |
| 5 | `calhounBrick` for the terrace face and stair sides | 1 |
| 6 | Corner stair rails and paler treads | 0.7 |
| 7 | Lower the SW doors by 0.25 m | 0.5 |

None of these is needed to pass.

## Could not judge
- SE and SW face window appearance: no photo of either before demolition.
- Arm glazed end wall and arm window shapes: no usable photo or render. (Round 1 read web 030 as the arm; the tall openings there look like the Market NW face.)

## Outside this building (not scored)
- In the `nw` render the black picket fence still reaches into the driveway mouth. Check against the Lupton site fit.
