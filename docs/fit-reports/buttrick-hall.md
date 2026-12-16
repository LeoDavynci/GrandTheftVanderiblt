# Buttrick Hall fit report

Branch fit/buttrick-hall. Rubric .claude/skills/building-fit/rubric.md. This is a rubric-only visual score. No renders, tests or build were run for this check.

## Total: 73 / 100 (pass bar 90, not met)

| Item | Max | Score | Verdict | Notes |
|---|---|---|---|---|
| Plan and silhouette | 20 | 18 | CLOSE | Long west wing, flat deck with glazed box, east cross gables, north block and south east step match ge-top. The stair tower cap reads much smaller than the pale octagon in ge-top. |
| Heights within 10% | 15 | 14 | CLOSE | Eaves, penthouse, tower and four floors read correctly. The stone base is too low (scored under Facade). |
| Roof shapes and colors | 10 | 8 | CLOSE | Gables, flat deck, round dormers and dark standing seam are present. Roof is darker and less blue than in ge-se and ge-top. |
| Facade | 15 | 9 | CLOSE | West face, stair tower and south gable are good. East and north gable arches lose their pointed tops, grouped lights read as one wide window, base course is low. |
| Site parts | 25 | 15 | CLOSE | 6 parts match (brick planter wall, north ramp, south east arched doors, oriel bay, east brick path, north east fence), 4 are close (areaway railing, south stair, courtyard wall, east entrance), 4 are missing (west service door, north bike racks, bay bench, west bollards). |
| Colors and materials | 10 | 7 | CLOSE | Brick reads dark maroon against orange red in the photos. Glass is flat grey to near black. |
| No visible defects | 5 | 2 | OFF | Gable arch hoods are cut off above the eave, leaving U shaped stone frames. No floating geometry seen. |

## Ranked fixes

1. Gable arches (facade +2, defects +3). At the east gables (u -273.34 and -228.97) and the north gable (u -217.9), and probably the courtyard gable (u -283.35), bring the whole pointed hood 0.12 m proud of the parapet gable face so the arch from the springing (y about 14.9 to 16.4) to the crown (y 17.3 to 18.8) shows. Evidence: fit-buttrick-hall-photo2-clean.png against sv-east.png, sv-north.png and web/south-courtyard.jpg.
2. West service door (site +1.8). Add a rust brown (about sRGB 120,60,40) double door, 2.4 m wide by 2.8 m tall, at grade just north of the areaway, about u -234.5 on the w 34.25 face. Evidence: sv-west.png, left edge.
3. North bike racks (site +1.8). Add a row about 12 m long and 1 m tall of black racks east of the north ramp, about u -216, w 56 to 68 (estimated). Evidence: sv-north.png, left of the ramp.
4. Bay bench (site +1.8). Add a bench 4 m long, 0.5 m deep, 0.9 m tall with a slatted back against the foot of the oriel in the south east courtyard. Evidence: web/south-courtyard.jpg.
5. West bollards (site +1.8). Add 3 black posts 1.1 m tall by 0.2 m along the walk at the north west, about w 28, u -244 to -236 (estimated). Evidence: sv-west.png, lower left.
6. Grouped lights (facade +2). Replace each 2.7 m wide three column window on the east face and gable fronts with three separate windows 0.8 m wide at offsets -1.15, 0 and +1.15 m, keeping the present heights, each with its own 0.9 m limestone sill. Do the same for the three lights in the courtyard gable. Evidence: web/east-entrance.jpg, sv-east.png, web/south-courtyard.jpg.
7. Stone base (facade +1.5). On the east and north faces raise the ashlar top from y 1.8 to about 2.8 m (just under the ground floor sills at 2.3 m, so raise those sills to 3.0 m if needed). Only about 0.6 m shows now against about 2.5 m in the photos. Evidence: photo2 render against sv-east.png and sv-north.png.
8. Brick color (colors +1.5). Lift and warm the plain brick toward about sRGB 150,80,60 in light (by eye, it now reads near 85,45,38). Evidence: sv-west.png, sv-east.png, web/south-courtyard.jpg.
9. East entrance (site +0.6, colors +0.5). Door paint cream to dark wood brown (about sRGB 90,55,35) with a 2 by 3 pane light in each leaf, a "BUTTRICK HALL" name panel 3.0 by 0.5 m with visible lettering at y 4.4, and two hedges 1.2 m tall by 4 m long flanking the brick path. Evidence: web/east-entrance.jpg.
10. Areaway railing (site +0.6). Picket pitch to 0.13 m at 1.4 m tall, in place of the widely spaced posts. Evidence: sv-west.png against the photo1 render.
11. South stair and courtyard wall (site +1). South east corner flight rise 0.6 to about 1.2 m (7 steps) with black rails; courtyard front wall 0.45 to about 1.0 m above the courtyard floor, with a coping. Evidence: sv-south.png, web/south-courtyard.jpg.
12. Roof and glass color (roof +1, colors +0.5). Roof toward a lighter blue grey, about sRGB 90,105,125; glass toward reflective blue grey, about sRGB 70,95,130. Evidence: ge-se.png, sv-west.png.

## Unusable or weak angles

- ge-ne, ge-sw, ge-nw and ge-se hide the ground floor behind trees. Ground level on the east side between the entrance and the courtyard cannot be judged.
- No render shares the viewpoint of sv-south or sv-north, so those faces were judged from the corner views. Adding both as photo views would unblock a direct comparison.
- The photo1 render stands much closer than sv-west (GPS offset), so dormers and the tower top are cut off. A camera about 15 m further west with a clear line of sight would help.
- sv-east has strong sun glare on the north pavilion. A morning or overcast capture would fix it.
- The south east courtyard has one dated web photo only. A current straight on photo from the south would confirm the bench, wall and inscription.

## History

Earlier scores on a smaller reference set (branch fit/buttrick): round 1 = 59, round 2 = 64, round 3 = 77. They are not directly comparable with the score above.

## Round 2 (builder, not re-scored)

Applied:
- Gable arches (fix 1): the hoods on the two east gables, the north gable and the courtyard gable now sit on the parapet gable face with a brick pad under their legs, so the pointed heads show above the shoulder. The east gable hoods moved up to wrap the top floor lights (spring 16.4, crown 18.8); the north gable hood window no longer overlaps the floor below.
- Grouped lights (fix 6): every triplet on the east face, the east gables and the courtyard gable is now three separate 0.8 m lights at a 1.15 m pitch with their own sills. The north gable shows two lights in the hood and three on each floor below (sv-north).
- Ground and stone base (fix 7, round 1 note): the terrain bins put the east lawn, courtyard front and north walk 1.1 to 1.7 m over the base, which buried the base course, the east door, the courtyard doors, the north landing and ramp. The east and north ground floor sills moved to 3.0 and the base course runs up to 2.85; the east door, courtyard (deck 2.0, front wall 1.0 with a coping, stair from the lawn) and north landing (2.0, ramp down to 1.1) were set from those grades.
- Brick colour (fix 8, round 1 note): new opt-in wall kind brick_buttrick_plain and gable tone buttrickBrick, lighter and warmer than the Divinity brick it replaced here. Divinity and other users are unchanged.
- East entrance (fix 9): wood door at grade, name panel with lettering, hedges either side of the brick path.
- West service door (fix 2), north bike racks (fix 3, open hoops), west bollards (fix 5), south east flight raised to 7 steps from the south path (fix 11).
- Roof colour (fix 12): blue grey bensonSpire in place of slateBlue.

2026-12-16: full redo from fresh Google Earth, Street View and web references. Austin's west face design kept, with the stair tower moved to the footprint bump (u -251) and the bays run along the whole face. Scored 73 once, then fixes applied and not re-scored. The table and ranked fixes above describe the model before those fixes.

## Still open

- Bay bench (fix 4): skipped. web/south-courtyard.jpg shows the oriel standing on a stepped stone plinth (already modelled), not a slatted bench.
- Areaway railing picket pitch (fix 10): skipped. The areaway is part of the kept west face design; the photo railing also has scroll panels, so a change should be agreed with its author.
- Glass colour (fix 12): skipped. The west face sashes use the same glass tone and are kept as designed; a bluer glass would need an opt-in tone for the other faces only, checked against the west face so the building stays consistent.
- The south east corner flight direction (climbing east from the south path) and its rise are estimates; sv-south is from 2013 and the terrain bins are flat there.
- Bike rack and bollard positions are estimates from GPS-offset Street View; the north rack row may sit further west, in front of the north gable.
- The brick now reads warmer in shade; in direct sun it should be checked against sv-west on the real laptop.
- The courtyard deck height (2.0) and lawn grade (1.5) are inferred from the ground floor level and the terrain bins; a current photo from the south would confirm the wall height.
- No photo view matches sv-south or sv-north, so those faces were only judged from the corner views.
- The stair tower cap reads smaller than the pale octagon in ge-top (noted by the checker, no fix listed).
- photo1 stands much closer than sv-west (GPS offset), so it cuts off the dormers and tower top.
- The north door is not visible in any image.
