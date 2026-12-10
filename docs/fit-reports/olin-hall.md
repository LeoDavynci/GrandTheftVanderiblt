# Olin Hall (way/461630341) fit report

Score: **63 / 100** (rubric-only: tools/fit/score.ts does not exist, so no silhouette or edge scores). Pass bar 90: not met.
Round 1 scale. Renders are `tests/e2e/out/fit-olin-hall-*-clean.png` (13:00 today, newer than the 10:10 references, so not stale). Normal set used for context only.

## Checks
- `npm test`: 665 pass, 1 fail. The failure was `tests/unit/kissam-interior.test.ts` (stair climb) timing out at 5000 ms under load. Rerun alone: 9/9 pass. Treated as pass.
- `npm run build`: pass (only the chunk-size warning).
- No `structure/` folder in the reference set (Google Earth web has no untextured layer), so no untextured-geometry comparison was possible.

## Per item
| Item | Pts | Verdict | Notes and numeric fix |
|---|---|---|---|
| Plan and silhouette | 14/20 | CLOSE | Overhead block, ESB neighbour and east strip line up with ge-top. Roof in ge-top is two stepped blocks with a central plant well; the render roof reads as one flat slab with a small brown rectangle. Cut a visible well about 9 x 12 m, 2.5 to 3 m below the 33 to 34 m roof, and step the west half 1 to 1.5 m above the east half. |
| Heights | 13/15 | CLOSE | Main roof against ESB and the garage matches in h225, h270 and h315. East pylon caps match sv-east-h270. West fin toe and top look right. Not checked to the 10 percent bar on the north side (no usable reference). |
| Roof shapes and colors | 6/10 | CLOSE | Reference roof is pale cream membrane with equipment on the well edge; render is mid grey with no mechanical. Add 2 or 3 small plant boxes (about 2 x 3 x 1.5 m) around the well and lighten the roof to the cream concrete tone. |
| Facade | 7/15 | OFF | West fin zone: reference (h135, h225) is raw concrete fins with deep sloped ledges and no wall infill. Render (fit-olin-hall-west-clean, earth-h135) shows window strips with brown panels between fins, which the photos do not show. Remove the brown panels and the ribbon windows on the fin bays. East zone: pylons plus slot is CLOSE, but the slot is about 3 m wide and near black; reference is a narrow 1 to 1.5 m strip of pale green glass. South zone: reference (ge-low-nw, sv-south) is a narrow slot with stepped, staggered glazing groups; render is a flat dark slit with a brown surround. Ground floor south: reference is a low base with doors; render has a glazed annex with large panes, which is not in the photos. Brown trim at every fin edge and base is not in any photo: delete or change to concrete. |
| Site parts | 14/25 | CLOSE | Present: west sweeping fins, east pylons, east base strip, south annex, south and east doors, planter at the south-west. Missing or weak: low retaining and planter walls with trees along the east base (h225, h270, sv-east); the stepped retaining wall at the south-west corner (h225); the north forecourt with curved walls (plans.md, unverified). Add a 0.8 to 1.2 m wall, about 40 m long, along the east base. About 6 parts, 4 partly present. |
| Colors and materials | 5/10 | CLOSE | Concrete reads olive grey; photos show warm pale beige grey. Brown trim has no reference. Shift concrete toward about #BDB6A6 and drop brown. |
| No regressions | 4/5 | CLOSE | ESB, garage and neighbours still read correctly. `fit-olin-hall-earth-h090-clean.png` is broken (camera inside geometry, a brown and grey wall fills the frame), so that angle fails. Fix the camera or view definition so h090 sits at least 60 m out. |

## Ranked fixes (points recovered)
1. Facade (up to +8): west fin bays to raw concrete with sloped ledges, no brown infill or windows; narrow the east slot to 1 to 1.5 m with pale green glass; make the south slot staggered groups; remove brown trim.
2. Site parts (up to +8): east base wall and planters about 40 m long, 1 m high; south-west retaining wall; confirm the north forecourt once photos exist.
3. Roof and plan (up to +6 combined): sunken well 9 x 12 m at 29 m, stepped west half, cream roof, small plant boxes.
4. Colors (up to +5): lighten and warm the concrete, drop brown.
5. Fix the h090 render camera (up to +1).

## Could not judge
- North face: seen only in the GE obliques at long range and never up close; no north street view.
- North forecourt and curved walls from plans.md: no reference photo.
- Floor count and window tile for the fin face: reference is blurry and ledge count (nine) is a plan estimate.
- h090 render unusable (see above). Capture needed for the north side: a Street View or Earth low oblique looking south from Garland or the 24th Ave side.
- No structure layer, so exact footprint edges were judged from the top-down only.
