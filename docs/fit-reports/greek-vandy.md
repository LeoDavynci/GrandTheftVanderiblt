# Greek row (24th Ave S) fit report: greek-vandy

Round 1. Tri Delta, Kappa Alpha Theta, Kappa Alpha, Kappa Delta. Spec: shared/offcampus/greek-vandy.ts.

**Block score: 60 / 100** (mean of the four house percentages). Below the 90 pass bar.

`npm test` and `npm run build`: pass (reported by the requester, not rerun). Rubric-only: `tools/fit/score.ts` does not exist.

No regressions is excluded (5 points) for every house: there is no earlier round, so each is scored out of 95. Heights are judged from photo proportions; the spec cites lidar values, which were not independently checked. Sizes in the fixes are estimates from the photos. Lettering and crests were not counted.

## Scores

| Item (max) | Tri Delta | Theta | Kappa Alpha | Kappa Delta |
|---|---|---|---|---|
| Plan (20) | CLOSE 17 | CLOSE 16 | CLOSE 16 | CLOSE 14 |
| Heights (15) | CLOSE 13 | CLOSE 13 | CLOSE 13 | CLOSE 12 |
| Roof (10) | CLOSE 9 | CLOSE 8 | CLOSE 8 | CLOSE 8 |
| Facade (15) | OFF 6 | OFF 6 | OFF 7 | OFF 5 |
| Site parts (25) | OFF 11 | OFF 3 | OFF 7 | OFF 6 |
| Colors (10) | CLOSE 7 | CLOSE 8 | CLOSE 8 | CLOSE 8 |
| Points of 95 | 63 | 54 | 59 | 53 |
| **Score** | **66** | **57** | **62** | **56** |

## Fixes, ranked by points recoverable

### Tri Delta
Worst mismatch: front windows are single dark punched panes; the photo shows wide grouped white-framed windows on both floors.

1. Site (14): add a front walk about 1.8 m wide from the sidewalk to the steps and about 12 m of porch railing, 1.0 m tall. Shape the raised bank so the retaining wall meets grade; from the northwest it reads as a free-standing slab with a floating end.
2. Facade (9): portico bays to paired or triple windows about 2.2 m wide with white frames, on both floors.
3. Colors (3): brick lighter and warmer, with visible texture; retaining wall from smooth grey to coursed tan stone.

### Kappa Alpha Theta
Worst mismatch: the whole front landscape is missing. The house stands on flat lawn with no bank, steps or walk.

1. Site (22): add a grass bank about 1.2 m high, a 2.2 m wide flight of 6 steps with cheek walls at the sidewalk, a 1.8 m walk to the door, a hedge about 1 m tall along the front, and replace the solid balcony panel with open balusters 0.9 m tall.
2. Facade (9): add a white cornice about 0.4 m deep under the eave, wider white-framed windows (about 1.6 m on the front), and the porch's sidelight windows and black railing.
3. Colors and roof (4): buff brick texture instead of horizontal siding lines; make the hip slope readable from the street, where it currently looks like a flat parapet.

### Kappa Alpha
Worst mismatch: the north ground floor is a uniform punched grid; the photo shows glazed double doors and a window wall between two white columns.

1. Site (18): add the front walk (1.8 m), about 6 m of black iron fence 1.0 m tall beside the plinth, the flagpole (about 8 m), the north planter wall (about 3 m long, 1 m tall) and the row of bollards along the north sidewalk.
2. Facade (8): north ground floor gets 2.4 m glazed double doors, a window wall about 6 m wide by 2.6 m tall and two columns.
3. Colors (2): front painted walls a warmer white.

### Kappa Delta
Worst mismatch: the front approach is absent: no brick walk, white rails, entry steps or east deck patio.

1. Site (19): add a 2 m brick walk with two white rails 0.9 m tall, entry steps, an east deck about 6 by 8 m with a rail (satellite-ka-kd), and the white ramp rail toward Kappa Alpha.
2. Facade (10): enlarge the gable fanlight from 1.0 by 0.5 m to about 2.0 by 1.0 m; widen the centre glazed entry to about 3 m with white frames; replace the red gable door, which the photo does not show.
3. Plan (6): add the smaller wing and gable breaks visible in satellite-ka-kd.

## Unusable or weak reference angles

| Angle | Problem | Capture that would unblock it |
|---|---|---|
| kd-south | Photo is very blurry, and the render camera sits against the porch columns, so the pair does not match. South porch judged only as present. | Sharp photo from the south lot; move the render camera back about 15 m. |
| ka-front-east | Trees hide the north half. | Leaf-off photo from 24th Ave S. |
| ka-north | 2013, heavy foliage, paint colour has changed. | Current photo from the north sidewalk. |
| kd-front-east, kd-ka-from-southeast | 2019, distant, trees and equipment in the way. | Current close photo of the east front. |
| trid-rear-east | 2007, predates the rear wing, so the wing was not penalised. | Current photo from the lot. |
| theta-south | 2019 construction site; south grade has since changed. | Current photo of the south side. |
