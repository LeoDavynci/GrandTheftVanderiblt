# Greek row east block: fit report

Round 1, rubric only (`tools/fit/score.ts` does not exist). `npm test` and `npm run build`: pass (reported by the caller, not rerun).
"No regressions" has no earlier round to compare against, so each house is out of 95 and scaled to 100.
Scores are visual estimates. Fix sizes are estimates unless taken from the spec.

| Item (max) | Beta | Lambda Chi | AEPi | Kappa Sigma |
|---|---|---|---|---|
| Plan (20) | 16 | 14 | 15 | 15 |
| Heights (15) | 13 | 12 | 9 | 13 |
| Roof (10) | 8 | 6 | 8 | 8 |
| Facade (15) | 6 | 6 | 6 | 8 |
| Site parts (25) | 3 | 2 | 2 | 8 |
| Colors (10) | 7 | 8 | 8 | 9 |
| Raw (95) | 53 | 48 | 48 | 61 |
| **Score (100)** | **56** | **51** | **51** | **64** |

**Block average: 56. Below the pass bar of 90.**

## Fixes, ranked by points recovered within each house

### Kappa Sigma (64)
1. Critical: patio wall is in the wrong place (site OFF). The south wall at w 132.7 to 133 renders beyond the sidewalk, at the road edge. Pull it back to about w 129, north of the sidewalk, and end the east wall there. Add the entry walk to the tower and the benches terrace.
2. Facade, tower OFF: remove the door on the blank south face (u -317.1), make the dark clerestory band white-framed panes, add the white base band.
3. Facade, upper white storey CLOSE: 3 rectangular windows plus a round window at second floor level, not 2 windows with the round one in the gable.
4. Facade, loggia CLOSE: continue the porch roof and brick piers along the 24th Ave side.

### Beta Theta Pi (56)
1. Site OFF: add the timber pergola on the west side (about 3 m tall), the walk from Vanderbilt Pl to the south porch, the low light-colored planter wall beside it, and the court on the north side (satellite).
2. Facade, south gable OFF: remove all 3 windows. The photo shows a blank brick end.
3. Facade, east wing OFF: add the recessed porch with white posts and grouped white windows in place of evenly spaced single windows.
4. Colors and roof CLOSE: add the white fascia and rake trim.

### Lambda Chi Alpha (51)
1. Site OFF: add the curved stone wall along 24th Ave S (about 0.8 m tall), the lawn walk, and the fenced patio on the ENE side.
2. Facade OFF: replace the regular grid with sparse tall narrow windows, the tall stair window, and the vent in the south gable.
3. Roof CLOSE: add the front-facing parapet gables with white coping and the chimney. The photo shows about 3 gables.

### Alpha Epsilon Pi (51)
1. Site OFF: add the black iron fence south of the conservatory (about 1.2 m) and the level change there.
2. Facade, conservatory OFF: the drum is solid white. Add a ring of tall narrow glazing with white mullions.
3. Heights CLOSE: the photo shows the glazed drum raised to about second floor level. Raise the top from 4.3 m to about 7 m (estimate, confirm with a closer photo).

## Block level
- 24th Ave S renders as a car road with lane markings. It is now a footpath.

## Unusable or weak angles
- `aepi-southwest` render: neighboring models block AEPi entirely. AEPi was judged from the bird views.
- `kappasig-southeast` render: framed much closer than the photo, tower out of frame.
- `aepi-sv-westlot-080-lowres.jpg`: too blurry and old to judge windows.
- AEPi main facades and Lambda Chi east side: could not judge. Needs fresh ground photos from the 24th Ave S footpath.
