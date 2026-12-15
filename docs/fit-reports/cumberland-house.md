# Cumberland House fit report

Score: **58 / 100** (denominator 100). Rubric only score. Pass bar 90: not met.

| Item | Score | Verdict | Note |
|---|---|---|---|
| Plan and silhouette | 16/20 | CLOSE | Cross gable narrow |
| Heights | 13/15 | CLOSE | House fine; terrace extent wrong |
| Roofs | 6/10 | CLOSE | Hood solid, small vent |
| Facade | 8/15 | CLOSE | Rear zone misses the middle small windows, basement openings and banner |
| Site parts | 8/25 | OFF | Terrace, railing and stair present but sized wrong; fence, steps, areaways, meters missing |
| Colors and materials | 5/10 | CLOSE | Retaining wall dark grey instead of warm tan concrete; brick dull |
| Visible defects | 2/5 | OFF | Two tone walls; terrace end stairs read as blocks standing above the terrace |

## Fixes, ranked by points recovered

1. Terrace extent (+4, sv-northeast; left of the photo is SE): W1 -42.9 to about -37.5 (the wall and railing run at least 6 m past the SE corner), W0 -58.5 to about -56.5. Move the SE stair to the new end.
2. NW yard fence and stone steps (+4, sv-west): black picket fence 1.3 m with gate, 3 stone steps about 2 m wide, rough stone cheek walls 0.6 m with 2 urns 0.4 m.
3. Rear areaways and meters (+3, sv-west): 2 stairwells 1.2 x 2.0 m with stone curbs and handrails, grey meter boxes 1.0 x 1.2 m near the NW rear corner, sidewalk handrail 0.9 m about 8 m long along the walk.
4. Terrace stairs (+2.5, sv-northeast): no block higher than the terrace; plain sloped concrete cheek wall plus iron handrail at the NW end.
5. Rear windows (+2, sv-west): add a middle small sash 0.6 w x 1.4 h m on each floor between the two large ones; white banner 1.0 x 2.0 m on the upper part of the ground floor left of them.
6. Retaining wall color (+1.5, sv-northeast): olinConcrete to a warm tan concrete; railing to run the whole new length.
7. Sign and planting (+0.5, sv-northeast): red sign on two posts 1.0 m tall on the lawn; ivy colored patch on the bank below the wall.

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

Google Earth obliques and top view are mostly tree covered: they support only rough outline and roof checks. A leaf off capture or ground level photos of the rear would help. The ge-sw render camera (fit-cumberland-house-sw) sits inside the neighboring Rothschild roof, so that angle could not be judged: raise or move it in tests/e2e/viewsCumberlandHouse.ts.

## Still open

- S2 hood: no diagonal braced brackets (slabs cannot slope; the existing pendant posts and arms stay), no pierced bargeboards.
- S4: no brick arch ring over the sashes (no arc primitive for a flat ring).
- S5: the cross gable apex is not clipped with a small hip.
- S6: basement windows only on the rear wall, not the sides (side grades vary too much to place them without burying).
- 2304I scalloped rake teeth (the rake is now 0.38 m cream, plain edge).
- Fix 2: the stone steps with cheek walls and urns at the yard gate are not drawn (they would run into the rear walk); the fence has a gate gap only.
- Fix 7: the ivy pavement on the bank does not show in the renders (likely under the baked ground); recheck.
- The retaining wall uses the limestone tone, which reads pale grey tan rather than a warmer concrete.

2026-12-15 round 2: Shared S1, S3 to S10 applied in the kit (S2 partly); terrace and warm wall run w -56.5 to -37.5 with the SE stair moved to the new end, terrace stairs bare with rails, NW yard fence 1.3 m, two rear areaways, meter box, walk handrail, middle rear sashes on both floors, white banner, red sign; SW camera moved out of the Rothschild roof. Wall patches came from window bays covered by fitted sashes falling back to the flat foundation colour; the walls now set blankFacade to the same brick. Not rescored.
