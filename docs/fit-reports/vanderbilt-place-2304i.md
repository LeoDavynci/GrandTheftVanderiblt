# 2304I Vanderbilt Place fit report

Score: **64 / 100** (denominator 100). Rubric only score. Pass bar 90: not met.

| Item | Score | Verdict | Note |
|---|---|---|---|
| Plan and silhouette | 16/20 | CLOSE | Cross gable narrow |
| Heights | 14/15 | MATCH | Stone base and floor height read well |
| Roofs | 6/10 | CLOSE | Scalloped cream rake reads thin grey; hood solid |
| Facade | 9/15 | CLOSE | Cream glazed doors and openings match; no muntins or sills |
| Site parts | 11/25 | OFF | Stair and balcony good; front steps and side stoop wrong; AC units, wall, hydrant missing |
| Colors and materials | 6/10 | CLOSE | Brick dull and patchy |
| Visible defects | 2/5 | OFF | Two tone walls, stacked cheek blocks on front steps |

## Fixes, ranked by points recovered

1. AC units and pipes (+4, sv-west): 3 grey AC units 0.9 x 0.9 x 0.9 m in a row along the SW rear, one pipe run up the wall, 2 downspouts.
2. Side stoop (+3, sv-west): the solid grey mass under the balcony becomes a small stone stoop about 1.2 x 1.4 m on rough stone, 4 steps, iron rails 0.9 m.
3. Brick wall and hydrant (+3, sv-southeast): brick wall about 2.2 m tall with stone coping running NW of the house beyond the iron stair (check it is not already owned by the Rothschild fit), red hydrant pipe 0.9 m near the SE front corner.
4. Front steps (+2, sv-northeast): remove the stepped cheek blocks, keep 3.2 m wide flat treads, iron rails each side down to the walk; add a paved walk about 3 m wide from the foot.
5. Rake (+1.5, sv-northeast): rake 0.38 m in bright cream with a scalloped lower edge (teeth about 0.3 m pitch).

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

Google Earth obliques and top view are mostly tree covered: they support only rough outline and roof checks. A leaf off capture or ground level photos of the rear would help. The ge-sw and ge-nw render cameras (fit-vanderbilt-place-2304i-sw and -nw) sit inside the neighboring Rothschild roof: move them in tests/e2e/viewsB2304IVanderbiltPlace.ts.

## Still open

- S2 hood: no diagonal braced brackets (slabs cannot slope; the existing pendant posts and arms stay), no pierced bargeboards.
- S4: no brick arch ring over the sashes (no arc primitive for a flat ring).
- S5: the cross gable apex is not clipped with a small hip.
- S6: basement windows only on the rear wall, not the sides (side grades vary too much to place them without burying).
- 2304I scalloped rake teeth (the rake is now 0.38 m cream, plain edge).
- Fix 1: downspouts are the kit's four corner ones, not placed from the photo.
- Fix 2: the side stoop keeps its 8 risers (now bare treads with rails); it is not rebuilt as a 4-step rough stone stoop.
- Fix 3: the brick wall height and run are estimates (not in the Rothschild or Carmichael fits; check the camera lane NW of it).
- Fix 5: no scallops on the rake.

2026-12-15 round 2: Shared S1, S3 to S10 applied in the kit (S2 partly); three AC units and a pipe on the rear, brick wall with coping NW beyond the walk, red hydrant, front steps bare with rails, 3 m paved walk to the sidewalk, rear basement windows; SW and NW cameras moved out of the Rothschild roof. Wall patches came from window bays covered by fitted sashes falling back to the flat foundation colour; the walls now set blankFacade to the same brick. Not rescored.
