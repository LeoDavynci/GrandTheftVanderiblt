# South Garage exterior fit

South Garage is OpenStreetMap way/370044424 (slug `south-garage`), an open-deck precast garage with about six decks, a brick base, vehicle portals and stair towers. Scoring used the four contact sheets (`tests/e2e/out/sheet-south-garage-1.png` to `-4.png`, render time 02:39 UTC on every label, so none is stale). There are no floor plans for this building, so layout was judged from the photos. Reference dates: sv-n 2019-07, sv-nw 2025-01, sv-s 2021-01. This score is rubric-only: there is no automated silhouette or facade-edge score.

## Score: 76/100 (all 100 points judgeable)

| Item | Points | Verdict | Notes and numeric fix |
| --- | ---: | --- | --- |
| Plan and silhouette | 17/20 | CLOSE | Long rectangle and orientation match ge-top, ge-ne, ge-sw and ge-nw. The deck outline looks slightly short and the stair or elevator towers are placed a little differently. Fix: lengthen the main block about 4 m at the east end to match ge-top, and keep the west tower at its current offset. |
| Heights within 10 percent | 13/15 | CLOSE | Deck count and eave match in sv-s and sv-nw. The end towers read a little tall against sv-s. Fix: lower the south tower top about 1.5 m. |
| Roof shapes and colors | 7/10 | CLOSE | Flat deck is right, but the render is cool grey with a few light poles. The reference is warm tan with dense parking stripes, cars and a rooftop circulation strip. Fix: roof color to a warm concrete (about 0xb9ad98) and add parking stripes. |
| Facade | 11/15 | CLOSE | Spandrel bands and open deck slots are close in sv-nw and sv-s. The reference band edges are lighter and thicker than the render's dark voids, and the vertical SOUTH GARAGE sign and P signs are missing or too small to read. Fix: spandrel band height about 1.0 m, and add the vertical SOUTH GARAGE sign on the north and south end towers. |
| Site parts | 17/25 | CLOSE | South brick portal is present but low-detail. North ground-level vehicle passage, brick knee wall and Level G beams (sv-n, sv-nw) read only as a dark strip. Pierce Ave curb and sidewalk are present. Fix: add the brick knee wall 0.9 m tall along the north base, with piers every 7 m, and give the south portal a 4.2 m clear height recess. |
| Colors and materials | 7/10 | CLOSE | Brick base is the right red-brown, but the precast reads too grey and dark against the warm concrete in the photos. Fix: wall color lighten about 10 percent and warm the hue. |
| No visible defects | 4/5 | CLOSE | No floating or flicker seen. The black openings are fully dark with no visible slab edge or ceiling, which reads as a hole in photo1. Fix: add a visible ceiling slab edge inside each bay. |
| **Total** | **76/100** | | Below the 90 pass bar. |

## Ranked fixes (points recovered)

1. Site: north knee wall 0.9 m tall with piers every 7 m, and north vehicle passage with Level G beams (about 5 points).
2. Roof: warm tan color and parking stripes on the top deck (about 3 points).
3. Facade: lighter 1.0 m spandrel bands and the vertical SOUTH GARAGE signs on both end towers (about 3 points).
4. Plan: lengthen main block about 4 m east (about 3 points).
5. Materials: lighten and warm the precast color (about 3 points).
6. Heights: south tower top down about 1.5 m (about 2 points).
7. Defects: show slab edges inside the open bays (about 1 point).

## Unusable angles

- None fully unusable. ge-ne carries a small Google Earth tooltip in its top-left corner, which was ignored.
- sv-n (north vehicle passage, 2019-07) is not on the sheets and was not opened. Passage detail was judged from sv-nw only. A fresh Street View capture from inside the north mouth looking south would unblock the portal and Level G items.
- The east end and the east elevation have no ground-level photo. A Street View from 25th Avenue South would unblock the east end plan and stair tower items.

## Still open

- 2026-12-16: round 1 only. The ranked fixes above were not applied (round 2 skipped at the user's request), so the score is for the model as built. Start a later refine from them.
