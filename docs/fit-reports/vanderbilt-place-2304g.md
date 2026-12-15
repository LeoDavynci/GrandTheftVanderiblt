# 2304G Vanderbilt Place fit report

Score: **65 / 100** (denominator 100). Rubric only score. Pass bar 90: not met.

| Item | Score | Verdict | Note |
|---|---|---|---|
| Plan and silhouette | 16/20 | CLOSE | Cross gable narrow |
| Heights | 14/15 | MATCH | Eave slightly high |
| Roofs | 6/10 | CLOSE | ge-nw shows a clipped side gable; hood solid |
| Facade | 9/15 | CLOSE | Openings right; no muntins, sills, basement windows |
| Site parts | 12/25 | OFF | Deck, steps, both stairs present; fence, areaways, yard items missing |
| Colors and materials | 6/10 | CLOSE | Brick dull and patchy |
| Visible defects | 2/5 | OFF | Two tone walls, side stoop blocks |

## Fixes, ranked by points recovered

1. Iron yard fence (+3.5, sv-west): black picket fence 1.1 m around the NW side yard and along the rear, about 10 m plus 6 m, about 2.5 to 3 m off the walls, with one 1.2 m gate to the side door.
2. Rear areaways (+3.5, sv-west): 2 basement stairwells on the SW rear about 1.2 x 2.0 m, stone curbs 0.25 m, black handrails 0.9 m, 2 small arched basement openings.
3. Yard items (+3, sv-southeast, sv-west): 2 AC units 0.9 m by the SE rear corner, grill by the NW door, 2 shrubs about 1.2 m inside the fence.
4. Deck steps (+1.5, sv-northeast): the flight is wider and turns toward the NW front corner with handrails both sides running to the ground; set width about 2.2 m (now 1.8) and add a red standpipe 0.9 m at the SE front corner.

## Shared fixes (apply once in shared/westSideRowKit.ts)

Ranked. Details and numbers:
- S1 Wall tone: walls render as hard edged olive brown and red rectangles, and the gables are a third tone. Use one bright orange red brick on walls and gables and remove the patches (cause not determined: check facade shading and coplanar faces). See fit-vanderbilt-place-2304i-photo1-clean.png.
- S2 Door hood: solid pale grey pediment should be an open timber truss: about 6 cream posts 0.08 m wide over visible brick, a 0.12 m tie beam, pierced bargeboards, a 0.3 m finial, 3 diagonal braced brackets, dark shingle slopes 0.12 m thick visible on top. See kc-potter-center/sv-northeast.png.
- S3 Stoops and front steps: remove the stacked block cheeks that rise above the treads; flat treads only, thin iron handrails 0.9 m.
- S4 Sashes: columns 1 to 2 with 2 glazing rows per sash (2 over 2 or finer), add a cream stone sill 0.12 m high, 1.25 m wide, 0.08 m proud, and a brick arch ring 0.2 m.
- S5 Side cross gable: width 3.6 to about 6 m (CROSS [-9.3,-5.7] to about [-10.2,-4.2]) and clip the apex with a small hip about 0.8 m high. Confidence medium (sv-west images, vanderbilt-place-2304g/ge-nw.png).
- S6 Stone base: smooth grey blocks to rough tan limestone ashlar, plus small arched basement windows about 0.7 x 0.6 m on rear and sides.
- S7 Rake boards: brighter cream, 0.2 to 0.32 m deep, eave overhang about 0.45 m.
- S8 Gable vent: 1.1 x 0.8 m rectangle to a triangular louvre about 2.0 m wide x 0.9 m tall tucked under the apex.
- S9 Balcony deck: black plate 0.12 m to a cream painted deck and fascia 0.22 m, iron railing unchanged.
- S10 Proportion: EAVE 6.3 to 5.9 m, RIDGE rise 3.2 to 3.6 m (ridge stays about the same).

## Unusable references and renders

Google Earth obliques and top view are mostly tree covered: they support only rough outline and roof checks. A leaf off capture or ground level photos of the rear would help. sv-southeast is usable only for the SE side.

## Still open

- S2 hood: no diagonal braced brackets (slabs cannot slope; the existing pendant posts and arms stay), no pierced bargeboards.
- S4: no brick arch ring over the sashes (no arc primitive for a flat ring).
- S5: the cross gable apex is not clipped with a small hip.
- S6: basement windows only on the rear wall, not the sides (side grades vary too much to place them without burying).
- 2304I scalloped rake teeth (the rake is now 0.38 m cream, plain edge).
- Fix 1: the rear fence run stands 1.3 m off the rear wall, not 2.5 to 3 m, because the campus walk runs about 2.4 m behind the house.
- Fix 3: grill and shrubs not drawn (fit shrubs need a streetProps entry).
- Fix 4: the deck steps do not turn toward the NW corner; widened to 2.2 m only.

2026-12-15 round 2: Shared S1, S3 to S10 applied in the kit (S2 partly); iron yard fence along the NW side and rear with a gate gap, two rear areaways with curbs and rails, rear basement windows, two AC units, red standpipe, deck steps 2.2 m with posts on the deck. Wall patches came from window bays covered by fitted sashes falling back to the flat foundation colour; the walls now set blankFacade to the same brick. Not rescored.
