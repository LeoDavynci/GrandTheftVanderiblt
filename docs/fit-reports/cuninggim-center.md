# Margaret Cuninggim Women's Center fit report

Score: **59 / 100** (denominator 100). Rubric only score. Pass bar 90: not met.

| Item | Score | Verdict | Note |
|---|---|---|---|
| Plan and silhouette | 16/20 | CLOSE | House, SE addition and link present; side cross gable too narrow |
| Heights | 13/15 | CLOSE | Addition eave reads equal or higher than the house eave in sv-northeast |
| Roofs | 6/10 | CLOSE | Hood solid, no clipped gable, small vent |
| Facade | 8/15 | CLOSE | Front: no banner or sills. Link: solid black (OFF). Hood: OFF. Addition: CLOSE |
| Site parts | 8/25 | OFF | Steps and walls partial, NW stair good; paving, patio, rear items missing |
| Colors and materials | 6/10 | CLOSE | Brick dull and patchy |
| Visible defects | 2/5 | OFF | Two tone walls, step cheek blocks |

## Fixes, ranked by points recovered

1. Paved entry (+4, sv-northeast): add exposed aggregate landing and walk from the front wall out to the outer stone wall, about u FRONT to -205, w 19 to 30, replacing lawn between the walls.
2. Rear items (+4, sv-southwest): iron fence 1.1 m along the SW rear (about 12 m), a rear door stoop with 3 to 4 steps and iron rails beside the glass link, 4 to 5 black bollards 1.0 m tall along the old road edge.
3. NW patio (+4, sv-northwest): paved patio between this house and K.C. Potter about 6 x 8 m, 2 tables with chairs, one metal handrail 0.9 m along the ramped walk.
4. Glass link (+3, sv-northeast): replace the black panel with blue grey glass, 2 vertical panes per floor, dark frame 0.1 m, spandrel 0.35 m at floor level.
5. Stone walls and steps (+3, sv-northeast): rubble grey brown stone 0.6 to 0.8 m, outer wall turns 90 degrees back toward the house at its NW end; front steps 5 risers to 3 visible risers meeting the raised landing.
6. Front banner (+1.5, sv-northeast): WOMEN'S CENTER banner 1.1 w x 1.6 h m, white with yellow and purple, bottom at FLOOR + 1.2 m, between the left (SE) lower window and the corner (w about c + 3.8 to 4.9).
7. SE wall window (+1, sv-northeast): one upper and one lower sash on the house SE wall at u about FRONT - 1.0, visible in the link recess (blankSides removes them now).
8. Addition (+1, sv-northeast): eave FLOOR + EAVE - 0.3 to FLOOR + EAVE + 0.2; cream stone base 0.6 m; two brown downspouts.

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

Google Earth obliques and top view are mostly tree covered: they support only rough outline and roof checks. A leaf off capture or ground level photos of the rear would help. The NE, SE and NW obliques are unusable.

## Still open

- S2 hood: no diagonal braced brackets (slabs cannot slope; the existing pendant posts and arms stay), no pierced bargeboards.
- S4: no brick arch ring over the sashes (no arc primitive for a flat ring).
- S5: the cross gable apex is not clipped with a small hip.
- S6: basement windows only on the rear wall, not the sides (side grades vary too much to place them without burying).
- 2304I scalloped rake teeth (the rake is now 0.38 m cream, plain edge).
- Fix 2: rear door stoop beside the glass link (no clear door position in the references) and the bollards along the old road edge (edge not located).
- Fix 3: drawn as the shared patio in fitKCPotterCenter.ts; its ramped walk handrail is not drawn.
- Fix 5: the outer stone wall's return toward the house is not drawn (it would close a dead-end pocket at the foot of the NW iron stair); wall stone stays grey.
- Fix 6: the banner has no purple band (no purple slab tone).
- Fix 8: no downspouts on the addition (the house corners have them), no separate cream base course.

2026-12-15 round 2: Shared S1, S3 to S10 applied in the kit (S2 partly); paved entry landing, 3 risers from it with rails, rear iron fence, blue grey glass link with mullion and spandrel, banner, two SE wall sashes by the link, addition eave 6.0 m with blank-bay brick. Wall patches came from window bays covered by fitted sashes falling back to the flat foundation colour; the walls now set blankFacade to the same brick. Not rescored.
