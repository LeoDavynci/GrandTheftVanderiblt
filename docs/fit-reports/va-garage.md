# VA Medical Center Garage exterior fit

VA Medical Center Garage is OpenStreetMap way/499161824 (slug `va-garage`), a roughly 5-level garage clad in white precast panels with punched openings, a glass curtain-wall stair tower, a painted white brick north face and a surface lot with a gate booth on the south side. Scoring used the four contact sheets (`tests/e2e/out/sheet-va-garage-1.png` to `-4.png`, render time 03:02 to 03:03 UTC on every label, so none is stale). There are no floor plans, so layout was judged from the photos. Reference dates: sv-s 2025-01, sv-n 2021-01, Google Earth 2025. This score is rubric-only: there is no automated silhouette or facade-edge score.

## Score: 72/100 (all 100 points judgeable)

| Item | Points | Verdict | Notes and numeric fix |
| --- | ---: | --- | --- |
| Plan and silhouette | 17/20 | CLOSE | Rectangular block, orientation, surface lot to the south and tower positions match ge-top, ge-sw and ge-se. The roof strip looks like two thin dark slots in the render versus one wide raised central strip in the reference. Fix: replace the two slots with one raised strip about 8 m wide, 1.0 m high, running the middle 70 percent of the length. |
| Heights within 10 percent | 13/15 | CLOSE | Five levels count correctly in sv-s and sv-n, parapet reads right. The glass stair tower in sv-s rises about one level above the roof, the render tower is a little shorter. Fix: raise the glass stair tower top about 2.5 m. |
| Roof shapes and colors | 6/10 | CLOSE | Flat roof is right, but the reference is a cool blue-grey membrane with a mechanical strip, rooftop units and the small brown stair head, while the render is flat tan grey with black slots. Fix: roof color to about 0x9fadbd and add 3 to 4 rooftop units of about 3 x 3 x 2 m along the strip. |
| Facade | 9/15 | CLOSE | Five levels, white panels and the punched rectangle grid read well on the south face. The reference uses horizontal bands of grouped glazing (three-opening groups with light frames and visible sills and lintels, ge-ne, sv-n), while the render shows isolated black voids with no frames or sill bands. The glass tower is too dark and flat, missing the grey mullion grid. The blue entry canopy at the north-west corner (ge-nw) and the "Patient & Visitor Parking Garage" lettering are missing. Fix: add 0.15 m light frames and 0.2 m sill bands, glaze the openings with a blue-grey tint instead of black, and add a 6 x 3 m blue canopy on the north-west entry. |
| Site parts | 17/25 | CLOSE | Surface lot, gate booth with barrier, and stair towers are present. The lot looks less dense than the reference (no parked cars, no trees along its south edge), the blue north entry canopy is missing, and the north service shed and conduit seen in sv-n are absent. Fix: add about 20 parked car boxes in the south lot, a row of 5 trees along its south edge, and a 3 x 3 x 2.5 m beige service shed at the north-east corner. |
| Colors and materials | 6/10 | CLOSE | Wall is a clean off-white in sv-s, but the north face renders as grey stipple, darker than the painted white brick in sv-n. Fix: lighten the north wall color about 20 percent toward 0xd8d6d0 and reduce the stipple contrast. |
| No visible defects | 4/5 | CLOSE | No floating or flickering geometry. The openings are fully black with no depth, which reads as holes in photo1 and photo2. Fix: add a visible floor slab edge about 0.3 m inside each opening. |
| **Total** | **72/100** | | Below the 90 pass bar. |

## Ranked fixes (points recovered)

1. Facade: light frames and sill bands, blue-grey glazing instead of black, grey mullion grid on the glass tower, north-west blue canopy (about 5 points).
2. Site: parked cars, south edge trees, north service shed (about 5 points).
3. Roof: blue-grey color 0x9fadbd, single raised 8 m strip, rooftop units (about 3 points).
4. Materials: north wall lightened toward 0xd8d6d0 (about 3 points).
5. Plan: one 8 m wide raised roof strip replacing the two slots (about 2 points).
6. Heights: stair tower top up about 2.5 m (about 1 point).
7. Defects: slab edge visible inside openings (about 1 point).

## Unusable angles

- None fully unusable. ge-ne carries a small Google Earth tooltip in its top-left corner, which was ignored.
- sv-s is partly blocked by bare trees and cars, so the south lot ground detail and base course were hard to judge. A Street View from inside the lot looking north would unblock the ground-floor entries.
- sv-n shows only the middle of the north face. The east and west ends at ground level have no photo; a Street View from the lawn at each end would unblock the north-east shed and north-west canopy placement.

## Still open

- 2026-12-16: round 1 only. The ranked fixes above were not applied (round 2 skipped at the user's request), so the score is for the model as built. Start a later refine from them.
