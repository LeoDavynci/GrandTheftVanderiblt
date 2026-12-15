# Zerfoss Health Center fit report

Score: **78 / 100** (denominator 100). Pass bar 90: **not met**. This score is rubric-only.

Judged from the four contact sheets, checked against full-size reference and render frames. No floor plans. Google Earth 10/2025 is trusted over the older Street View where they differ.

## Scores

| Item | Points | Result | Score |
|---|---|---|---|
| Plan and silhouette from above | 20 | CLOSE | 16 |
| Heights within 10 percent | 15 | MATCH | 15 |
| Roof shapes and colors | 10 | CLOSE | 8 |
| Facade | 15 | CLOSE | 12 |
| Site parts | 25 | CLOSE | 16 |
| Colors and materials | 10 | CLOSE | 8 |
| No visible defects | 5 | CLOSE | 3 |

## Notes per item

**Plan and silhouette (16/20).** The white roof block, north bay, west and east steps, entrance tower and courtyard with sails agree with the top view in outline and size. The grey plant zone behind it is flatter and simpler than the photo, which shows a large angled run. The one storey south-east wing and the south face are estimates that no view confirms.

**Heights (15/15).** Storey, spandrel and roof proportions agree with the north and west Street View shots. No error over 10 percent seen. The tower stands very slightly above the glazed roof, as in the photo.

**Roofs (8/10).** Flat roofs and colors are right: white membrane, grey plant roof, duct runs and cabinets. Missing the big angled duct and air handler south of the white roof.

**Facade (12/15).**

| Zone | Result | Notes |
|---|---|---|
| North ribbon bays | MATCH | Wide, narrow, narrow, wide grouping with transom row, precast spandrel and fascia all read |
| North entrance tower and door | CLOSE | The door assembly is about 2.9 m wide in a 3.0 m tower, so the brick jambs vanish and the frame reaches past the right edge. The photo shows the door at about 70 percent of tower width |
| North base slots | CLOSE | Slots present. West of the door the model has four closely spaced slots where the photo shows about three wider spaced ones. The shallow fins barely read |
| West front | MATCH | Lettering, deep ledge, upper ribbon, split lower glazing and brick piers all present |
| Courtyard, south-east wing, south face | Could not judge | Hidden under sails or behind neighbours in every view |

**Site parts (16/25).** 25 points split over 14 parts, about 1.8 each.

| Part | Result | Notes |
|---|---|---|
| North entrance walk and sidewalk | OFF | Door opens onto lawn. Photo shows a wide aggregate sidewalk and a paved apron with a mat |
| Yellow curb on the north lane | OFF | Not present |
| Ivy beds at the north base | CLOSE | Present but read as thin flat dark strips |
| North stair to the courtyard deck | OFF | Only a short rail stub shows. No treads or descending handrail read against the wall |
| Courtyard deck with rails | CLOSE | Present. See the neighbour note below |
| Shade sails | CLOSE | Present and well placed, north tip affected by the same overlap |
| North-west raised terrace | MATCH | |
| West entrance steps with rails | MATCH | |
| West walk | CLOSE | Present, bends more than in the photo |
| Lawn sculpture | CLOSE | Reads correctly, sits too far north in the west view, body is a plain light box |
| Lamp posts | CLOSE | Two shown, the photo shows three |
| West front shrubs | MATCH | |
| North-west picket fence | MATCH | |
| North-east picket fence and blue sign by the stair | OFF | Not present |

Not scored but visible: the bare tree on the north-west lawn beside the sculpture and the large trees near the lane (north-west and north-east) are absent.

**Colors and materials (8/10).** Brick, tan precast, bronze frames and membrane roof are right in kind. The north face renders much darker than the photo, brick mortar does not read and the north glazing is flat where the photo is reflective. The west front matches well.

**Defects (3/5).** The yellow brass plaque (w 118.3 to 119) sits on top of the base slot at w 118.6. The door frame overruns the tower edge. No floating or flickering geometry seen.

## Ranked fixes

1. Pave the north frontage (about +3): a 2.2 m aggregate sidewalk from w 108 to 136 up to the lane edge, a 0.15 m yellow curb on the lane side, and a 3.4 m entrance apron (w 119.5 to 122.9) from the door to the sidewalk.
2. Add the angled plant run on the grey roof (about +2): one duct about 11 m long, 2.2 m wide, 1.2 m tall, turned about 35 degrees so it rises to the north-east, centred near u -477, w 119, plus a 3 by 4 m cabinet at its east end.
3. Add the north-east fence and sign (about +2): 6 m of black picket fence, 1.05 m tall, along u -450.35 from w 136 to 142 (leave the stair foot open), with a 0.6 by 0.45 m blue sign at its end.
4. Restore the tower brick jambs (about +1.5): tower w 119.7 to 122.7 becomes 119.4 to 123.0, door width 1.1 to 0.9 (about 2.7 m overall). Trim the west ribbon from 119.45 to 119.35.
5. Make the north stair read (about +1): start it at sidewalk grade (y0 1.2 to 1.7, rise 1.9, 12 risers), use a lighter tread tone than the wall, and keep the handrail visible down to the foot.
6. Move the brass plaque clear of the slot (about +1): w 118.3 to 119.0 becomes 117.45 to 118.15, and drop the fin at 117.9.
7. Widen the ivy beds from 1.3 m to about 2 m deep, between the wall and the new sidewalk, with a little height, 0.25 m (about +0.5).
8. Move the sculpture about 3 m south (u -458.5 to -461.5, ramps with it) and add the third lamp near the door at about u -463.8, w 105 (about +1).
9. Re-space the base slots west of the door to three or four at 2 m centres (about +0.5).
10. Add one bare tree about 8 m tall on the north-west lawn near u -456, w 92.

## Neighbour note (Medical Center North)

Read from the code, not clearly visible in the renders: the volume `plain([-455.4, -445.5], [139.3, 144.3], 18)` in `shared/medicalCenterNorthQuad.ts` overlaps the Zerfoss courtyard deck (which runs to w 145) by about 4 m by 5 m. It would cover the north sail point at u -453.8, w 143.4 and part of the deck rail. The grids differ by 0.1 degrees, under 1 m here. Check it with a courtyard view and pull that volume's west face back to about w 144.3 where it lies south of u -451.7, if the photos agree. This is counted only lightly above because it could not be confirmed by eye.

## Unusable angles and what would unblock them

- South-east and south-west Google Earth views: Zerfoss is hidden behind Medical Center North and the Round Wing. No south face or south-east wing can be judged.
- Courtyard side: under the sails or blocked in every view. A steep oblique from the east heading 270, or a ground photo standing on the deck, would unblock it.
- South face: a low oblique from the south-west between the Round Wing and the link, or a ground photo from the drive side.
- `sv-northwest.png` and `sv-northeast.png` have no paired render. Adding photo views at 36.14410,-86.80238 heading 115 and 36.14412,-86.80193 heading 270 would let the fence, stair, terrace and curb be compared directly.

## Round 2 (2026-12-14, not re-scored)

Applied: north sidewalk, yellow curb and door apron; angled plant duct; north-east fence and blue sign; wider entrance tower with brick jambs; readable north stair; three base slots and the moved plaque; deeper ivy beds; sculpture and third lamp. The overlap with Medical Center North was fixed on both sides.

## Still open

Round 2 applied ranked fixes 1 to 9 (some at adjusted positions) and was not re-scored.

- Trees: the bare tree on the north-west lawn (fix 10) and the large trees near the lane are still absent. Trees come from `trees.json`, not the building massing, and clean renders hide them.
- The north face renders much darker than the photo, brick mortar does not read and the glazing is flat. These are shared lighting and texture behaviour, not changed here.
- The west walk bends more than in the photo (mapped path).
- A bench-like object stands on the new north sidewalk by the curb, west of the door. It was there before round 2 and does not come from this fit; its source was not identified.
- North-east fence, blue sign and stair foot paving are placed from one Street View frame each, so positions are estimates. `sv-northwest.png` and `sv-northeast.png` still have no paired render, and the `photo1` view does not reach down to the yellow curb.
- Roof plant: the duct elbows are small boxes. The 3 by 4 m cabinet in fix 2 was not added because the top view does not show one.
- Courtyard side, south-east wing and south face are still estimates that no photo confirms.
- Medical Center North: the 18 m volume next to the courtyard now follows the OSM outline (two boxes in `shared/medicalCenterNorthQuad.ts`). It was checked only from temporary Zerfoss cameras, not with the Medical Center North views.

## Refine, 2026-12-15: lawn sculpture

Fixes applied from the user's four reference photos, not re-scored. The box and three flat beams are now four round bars (a three-leg tripod and one arm raised toward the corner where this building meets the Round Wing) with a moulded stone collar over the joint, and the sculpture casts a shadow. A tree that the lidar data put on top of it is cleared. Bar sizes and angles are photo estimates, and the sculpture was not moved.
