# Fit report: greek-west (SAE, ATO, KKG, PiKA, ZBT)

Rubric-only (tools/fit/score.ts does not exist). npm test and npm run build: pass (reported by the caller, not rerun).
First round, so "No regressions" (5) is excluded: raw scores are out of 95, then scaled to 100. Pass bar 90: **not met**.

PiKA means OSM way/544597220, the house Google labels Phi Delta Theta.

| Item | SAE | ATO | KKG | PiKA | ZBT |
|---|---|---|---|---|---|
| Plan and silhouette (20) | 14 | 17 | 15 | 17 | 16 |
| Heights (15) | 12 | 12 | 12 | 13 | 13 |
| Roof (10) | 7 | 6 | 7 | 7 | 8 |
| Facade (15) | 8 | 5 | 10 | 8 | 9 |
| Site parts (25) | 8 | 9 | 17 | 10 | 13 |
| Colors and materials (10) | 8 | 6 | 9 | 8 | 8 |
| Total of 95 | 57 | 55 | 70 | 63 | 67 |
| **Score of 100** | **60** | **58** | **74** | **66** | **71** |

**Block average: 66**

MATCH is full points, CLOSE is half or more, OFF is under half. Heights are judged by eye from Street View, so they are approximate. Fixes are ranked by points recovered; sizes are estimates from the photos.

## SAE (60)
Worst: site parts. The south side entrance porch, front walk and sidewalk steps are missing.
1. Site OFF: add the south entrance porch with steps (about 4 m wide, 1.2 m rise), a 1.8 m front walk with 4 steps at the sidewalk, a 10 m flagpole and two planters on Kensington Pl.
2. Facade OFF (south zone is a blank punched grid; front CLOSE): deepen the middle front bay from 2 m to a rounded 3 m projection.
3. Plan CLOSE: round the middle bay; check the pale green roof patch on the west side seen from above.
4. Roof CLOSE: the south-east render shows a thin roof edge hanging apart from the wall top. Close that gap. Heights CLOSE. Colors CLOSE.

## ATO (58)
Worst: south gable facade. The render has four large windows and a small red door half hidden by the stone wall; the photo shows a mostly solid stone end with a tall wood double door in a recess.
1. Site OFF: add the south-east terrace with low walls (about 10 x 4 m), the entry ramp with railing, and 4 to 5 visible steps at the south-east.
2. Facade OFF: remove the four south windows, make the wood double door 2.2 x 3.0 m, add the narrow vertical panel and one slit window.
3. Colors CLOSE: use a rough ashlar buff stone texture instead of flat siding; open pickets would read better than the solid black slab fence.
4. Roof CLOSE: add about 0.9 m eave overhang with a dark fascia.

## KKG (74)
Worst: the south front stacks three gables of similar weight, where the photo reads as one long low roof with a small porch gable.
1. Site CLOSE: add the continuous brick walk (about 1.5 m) from the lot drive to the porch, with steps on the slope.
2. Plan CLOSE and Facade CLOSE: lower the middle front gable (ridge 2.6 to 1.5 m); keep the south brick gable end blank.
3. Roof CLOSE. Heights CLOSE. Colors CLOSE.

## PiKA (66)
Worst: the pediment renders dark brick; the photo shows it white.
1. Site OFF: add the north stone retaining wall (about 0.9 m) with its flight of about 9 steps, two brick piers and two bollards at the 25th Ave walk, and the iron railing south of the porch.
2. Roof and Facade: add `gableTone: "white"` to the portico in shared/offcampus/greek-west.ts (only the volume has it). Recovers about 4 points.
3. Facade CLOSE: the tall glazed stair window (1.3 x 3.0 m, in the spec) is not visible in the front render; check it is not buried in the wall. North zone windows should be white framed and grouped.
4. Plan CLOSE. Heights CLOSE. Colors CLOSE.

## ZBT (71)
Worst: the stone retaining wall at the north drive is missing, along with its steps.
1. Site CLOSE: add an 18 m stone retaining wall, 1.2 m tall, with steps at the walk. The spec comment mentions the wall but no part builds it.
2. Facade CLOSE: replace the dark ribbon glazing with white-framed multi-pane groups and light spandrels.
3. Plan CLOSE: east courtyard could not be checked at ground level. Roof CLOSE (slightly more orange than the photo). Colors CLOSE.

## Unusable or missing references
- No 3D obliques (Google Earth and tilt did not render): bird renders were not judged against a matching angle.
- SAE south is mostly behind trees and SAE north is not covered: a leaf-off view of both is needed.
- ZBT east courtyard is not covered: needs a 3D oblique from the east.
- pika-sv-southwest-blur.jpg is only good for the walk layout.
- KKG, ZBT and PiKA north rely on 2017 Street View: current photos would confirm the site parts.
- PiKA and ZBT north renders are framed differently from their photos, so low walls were also checked against the spec file.
