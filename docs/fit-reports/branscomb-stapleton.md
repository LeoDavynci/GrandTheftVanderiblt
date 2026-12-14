# Fit report: Stapleton House (branscomb-stapleton, way/1052134886), round 2

Modelled as it stood before the 2025 demolition.

**Score: 97 / 100** (denominator 100, normalised 97). **Meets the 90 pass bar.**

History: round 1 scored 88 / 100.

No whole rubric item had to be excluded. Parts that could not be judged (listed below) were neither rewarded nor penalised. The score is rubric only: `tools/fit/score.ts` does not exist.

Build and tests (run by the orchestrator, not by the validator): `npm run build` passes. `npm test` passes except `tests/unit/building-status.test.ts`, expected until the lock step, counted as passing.

Renders judged: the 17 `fit-branscomb-stapleton-*-clean.png` files, with the 17 non-clean ones for context.

## Items

| Item | Result | Points |
|---|---|---|
| Plan and silhouette from above | MATCH | 20 / 20 |
| Heights within 10 percent | MATCH | 15 / 15 |
| Roof shapes and colors | MATCH | 10 / 10 |
| Facade | CLOSE | 14 / 15 |
| Site parts | CLOSE | 23 / 25 |
| Colors and materials | MATCH | 10 / 10 |
| No regressions | MATCH | 5 / 5 |

### Plan and silhouette (20 / 20)
Long bar, two stair bays on the SE face, SW end bay and entrance wing agree with both top-downs.

### Heights (15 / 15)
Eave 10.1, stair bays 13.3 and wing 4.1 follow the lidar massing. The building reads correctly against the NE end Street View shot.

### Roof (10 / 10)
Brown membrane (now including the wing terrace), white eave slab, ornamented railing and dark grey bay roofs with thin rims all match the top-downs. Optional, no points taken: the Street View shot suggests the bay eave projects about 0.4 m (model 0.15 m), but the top-downs do not clearly show it.

### Facade (14 / 15)
| Zone | Result | Points |
|---|---|---|
| Floor count, no base course or trim bands | MATCH | 3 / 3 |
| Dorm faces (quad, SE, NE end) | CLOSE | 6.5 / 7 |
| Stair bays | CLOSE | 2.5 / 3 |
| Entrance wing and ground floor | MATCH | 2 / 2 |

- The centre mullion, the glazed wing wall and the narrow stair windows on the NE bay return all render and match.
- CLOSE, NE end column spacing: the three columns are too spread out. Column pitch over window width is about 2.1 in sv-stapleton and 2.85 in the render. The photo columns sit at about 3.4, 6.9 and 10.4 m from the SE corner, a 3.5 m pitch against 4.6 m now. Put the columns on the u = -316.7 face at w = 267.8, 264.3 and 260.8. This needs fitted windows on that face, because `bayWidth: ROOM` drives it now.
- CLOSE, stair bays: sv-stapleton shows a second light door on the SE front face of the NE bay, left of the service door in the view. It is missing. Add a solid light grey leaf, 1.0 by 2.2 m, on w = 274.7 centred at about u = -337 (position estimated from an oblique view, so within about 2 m).

### Site parts (23 / 25, five parts at 5 points)
| Part | Result | Points |
|---|---|---|
| Brick garden wall, stone coping, piers, gap at the stair | CLOSE | 3.5 |
| Bollards | CLOSE | 4.5 |
| Covered quad walkway | MATCH | 5 |
| Exterior stair by the NE bay, service door | MATCH | 5 |
| One storey entrance wing with terrace railing | MATCH | 5 |

- CLOSE, garden wall (round 1 passed it; a closer measurement says otherwise). Two faults:
  - Too low. At the street end of sv-stapleton the wall and pier are about twice the height of the bollard beside them, roughly 1.8 to 1.9 m. The model is 1.1 m with 1.4 m piers. Raise the `gardenWall` height from 1.1 to 1.7 m and the piers from 1.4 to 2.0 m.
  - The corner return is missing. In the photo the wall turns at the street-end pier and continues along 24th Ave across the front of the NE end. Add a segment from [-305.5, 276.3] to about [-305.5, 268], same height and coping, and check that it blocks no path.
- CLOSE, bollards: the line across the path mouth now matches. The yellow band does not show. An `onGround` slab ignores `y0`, so the band sits at ground level. In `bollardBanded`, change `y0: 0.72` to `rise: 0.72` (and about 0.80 to sit just under the cap, as in the photo).

### Colors and materials (10 / 10)
Warm red brick, white trim, dark glass and the grey service door agree with the photos.

### No regressions (5 / 5)
The clipping white stair hoops are gone, the walkway roofs no longer overlap, and no previously matching view got worse.

## Fixes ranked by points recoverable
| Rank | Fix | Points |
|---|---|---|
| 1 | Garden wall 1.7 m with 2.0 m piers, plus the return along 24th Ave | 1.5 |
| 2 | NE end window columns at w 267.8, 264.3, 260.8 | 0.5 |
| 3 | Second light door on the NE bay front face, u about -337, w 274.7 | 0.5 |
| 4 | Bollard band: `rise` in place of `y0` | 0.5 |

## Could not judge
- SW (-u) end face: no ground photo. The wide window bay rests on the plans.
- SE face between and left of the bays: no usable close photo. The plans say one window per room, and the stretch between the bays has 2 columns where 3 would fit.
- Quad face and walkway: no Stapleton photo, judged from the Lupton web photo and the quad notes.
- Entrance wing appearance and exterior stair shape: plans only.
- sv-south-kirkland-pl: far, tree covered, and it is uncertain which face shows. A closer pre-demolition photo of the SE face would settle the column count and the stair bay details.

## Advisory, no points
- The grey steps where the quad walk climbs the grade step (u -341) read as a free-standing block in the w and quad views. No photo shows this spot.
