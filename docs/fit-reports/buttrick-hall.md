# Buttrick Hall fit report

Branch fit/buttrick-hall. Rubric .claude/skills/building-fit/rubric.md. This is a rubric-only visual score. No renders, tests or build were run for this check.

## Total: 78 / 100 (pass bar 90, not met)

| Item | Max | Score | Verdict | Notes |
|---|---|---|---|---|
| Plan and silhouette | 20 | 18 | CLOSE | Long west wing, flat deck with glazed box, cross gables, north block and south east step match ge-top and the corner views. The stair tower cap reads small and dark. |
| Heights within 10% | 15 | 14 | CLOSE | Eaves, gables, penthouse, four floors and the stone base read correctly. |
| Roof shapes and colors | 10 | 8 | CLOSE | Gables, flat deck, standing seam and dormers present. Dormers are black lumps, the oriel cap is flat and teal. |
| Facade | 15 | 11 | CLOSE | West face, grouped lights and gable hoods are good. Oriel is OFF. South arch, north arched window, entrance and courtyard arches lack their stone detail. |
| Site parts | 25 | 19 | CLOSE | Railing, planter wall, bollards, ramp, stairs, terrace wall, fence, path and racks present. Entrance hedges do not show; lamp posts and south planting are missing. |
| Colors and materials | 10 | 6 | CLOSE | Stone is mid grey where photos show cream. Frames are heavy black, glass is flat. Brick swings from dull maroon to salmon. |
| No visible defects | 5 | 2 | OFF | Speckled patches on courtyard brick, hard edged dark panels on walls, a roof point hanging at the north, a brick sliver through the east base. |

No item was excluded as unjudgeable.

## Ranked fixes

Positions in pixels refer to the 1280 x 720 clean renders.

1. Stone colour (colors +1.5, facade +0.5). Base, sills, hoods, entrance surround and courtyard arches from about sRGB 115,115,105 (shaded) to a cream near 205,193,168. Evidence: x-entrance render against web/east-entrance.jpg, x-north against sv-north.png.
2. South east oriel (facade +1.5, roof +0.5). Replace the square box and its 9 x 6 pane grid with a half octagon bay about 4.2 m wide, 3.3 m tall, projecting 1.4 m: three front lights about 0.85 x 2.4 m plus one on each angled side, cream stone mullions 0.25 m, a moulded cornice, and a pyramidal glass cap rising 0.9 m in pale grey glass (about 170,185,190), not teal. Evidence: x-courtyard render against web/south-courtyard.jpg.
3. Missing site parts (site +3). Make the two entrance hedges show (1.2 m tall, 1.5 m deep, 4 m long each side of the brick path); none are visible in the x-entrance render. Add lamp posts 3.5 m tall with a lantern head on the east path and at the north forecourt (sv-east.png, sv-north.png). Add shrubs 1.2 m tall in a bed about 10 x 2 m against the south gable base and one lamp post 3.5 m at its east end (sv-south.png).
4. Courtyard brick patches (defects +1). Remove the overlapping or coplanar faces that make fine vertical speckling at x 570 to 770, y 55 to 190 and at x 890 to 1060, y 490 to 515. Evidence: fit-buttrick-x-courtyard-clean.png.
5. Dark wall panels and east sliver (defects +1). Hard edged darker rectangles sit on the brick (x-entrance x 140 to 970, y 25 to 360, with a second step over the door at x 595 to 765; also x-north lower floors); the photos show one even wall. A tapered brick wedge about 0.4 m wide and 6 m tall at x 1180 to 1220 cuts down through the stone base. Make both flush or remove them.
6. North roof point (defects +0.5, roof +0.5). The thin roof triangle at x 415 to 505, y 170 to 240 of the x-north render hangs past the re-entrant corner with no wall under it. Trim it back to the wall face. Also check the brown ledge across the forecourt at y 565 to 630; sv-north shows flat paving there.
7. Window frames and glass (colors +1.5). On the non west faces thin the black surround from about 0.15 to 0.06 m, colour dark bronze (about 55,48,42), glass toward blue grey (70,95,130). Evidence: web/south-courtyard.jpg, sv-east.png.
8. Arch stonework (facade +1). South gable arch: add a cream pointed hood 0.3 m wide around the head and a 0.3 x 1.0 m louvre slot above it (sv-south.png). North right hand arched window: add the same 0.3 m hood (sv-north.png). Courtyard arches: stone reveal 0.45 m wide, glazed dark doors filling the arch in place of the brown leaf with a small square light, and a cream inscription band 0.6 m tall with lettering above (web/south-courtyard.jpg).
9. East entrance detail (facade +0.5). Door with two leaves, each with a 3 x 3 light and lower panels; a small lit fixture under the arch; a cornice shelf 0.5 m tall with a lantern under the three upper lights; stone mullions 0.3 m between those lights. Evidence: web/east-entrance.jpg.
10. Dormers and eave band (roof +0.5). Give each round dormer a bronze hood ring 0.25 m wide (about 95,70,55) with a blue grey glass disc, and a 0.3 m white cornice under them, only if the west face author agrees. Evidence: sv-west.png against the photo1 render.
11. Stair tower cap (plan +0.5). Widen or lighten the cap to read as the pale octagon about 6 m across in ge-top.png and ge-nw.png.

## Unusable or weak angles

- ge-ne, ge-sw, ge-nw and ge-se hide most of the ground floor behind trees.
- The south, north, courtyard and entrance renders are only approximate camera matches.
- The photo1 render stands much closer than sv-west (GPS offset), so dormers and the tower top are cut off. A camera about 15 m further west would help.
- sv-east has strong sun glare on the north pavilion. A morning or overcast capture would fix it.
- The south east courtyard has one dated web photo only. A current straight on photo would confirm the oriel, wall and inscription.

## History

- Smaller reference set (branch fit/buttrick): 59, 64, 77. Not directly comparable.
- 2026-12-16 full redo from fresh references: 73 on the first check, then a fix round.
- 2026-12-16 this check, after the fix round: 78.
- 2026-12-16 extra fix round on the 78 check (not re-scored): defects, stone, frames, glass, oriel, entrance hedges, arch stonework.

2026-12-16: extra round on request. A second independent check scored 78, then its defect and detail fixes were applied and not re-scored. The table and ranked fixes above describe the model before those fixes.

## Still open

- Lamp posts (fix 3): skipped. Campus street lamps come from the shared lamp system along the paths and are hidden in clean renders, so fitted lamp slabs would double them. Check on the real laptop whether the east path and north forecourt have lamps.
- Courtyard inscription lettering (fix 8): the band is modelled, but the text in web/south-courtyard.jpg is not readable, so no lettering was invented.
- East entrance (fix 9): the door now has lights, a cornice shelf and stone mullions over it; the lantern on the shelf and the light under the arch are left out to keep geometry lean.
- Dormer hood rings and eave cornice (fix 10): skipped, part of the kept west face design.
- Stair tower cap (fix 11): skipped, the tower is part of the kept west face design; widening or lightening it should be agreed with its author.
- Areaway railing picket pitch: skipped, part of the kept west face design; the photo railing also has scroll panels.
- West face colour: the west face now uses the same cream stone and blue grey lower glass as the other faces. Its upper sashes keep the grey towerGlass of the design; sv-west reads blue there too, so they could follow if the author agrees.
- South east corner flight: removed. sv-south (2013) shows a railed flight there, but the terrain bins are flat (0.6 to 0.9 over the base), so a 1 m flight ended in the air. Needs newer terrain or a current photo.
- Oriel: half octagon bay with a rectangular stone cornice and a pale glass hipped cap (the cap is not polygonal); sizes are estimates from one dated photo.
- Stone in shade still reads darker than the photos (the lighting halves shaded faces); the opt-in buttrickStone is as light as it can go before sunlit faces wash out.
- The brown sunken strip across the north forecourt in the x-north render belongs to Sarratt Rand's ground, not this building.
- Bay bench: skipped. web/south-courtyard.jpg reads as the oriel on a stepped stone plinth (modelled), not clearly a bench.
- Bike rack and bollard positions are estimates from GPS-offset Street View; the north rack row may sit further west, in front of the north gable.
- Brick colour in direct sun should be checked against sv-west on the real laptop.
- The courtyard deck height (2.0) and lawn grade (1.5) are inferred; a current photo from the south would confirm the wall height.
- photo1 stands much closer than sv-west, so it cuts off the dormers and tower top.
- The north door is not visible in any image.
