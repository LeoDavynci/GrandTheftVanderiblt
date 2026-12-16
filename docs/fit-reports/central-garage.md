# Central Parking Garage exterior fit

Central Parking Garage is OpenStreetMap way/370608818 (slug `central-garage`), an open-deck precast garage with a brick base, stair towers and a closed louvered lower level on its west side. Scoring used the four contact sheets (`tests/e2e/out/sheet-central-garage-1.png` to `-4.png`, render time 02:52 UTC on every label, so none is stale). There are no floor plans for this building, so layout was judged from the photos. Reference dates: Google Earth mesh 2025 (tooltip dated 10/12/2025), sv-e 2025-01, sv-s 2021-01 (not on the sheets, not opened), sv-w 2021-01. Where they disagree the 2025 imagery was used. This score is rubric-only: there is no automated silhouette or facade-edge score.

## Score: 67/100 (all 100 points judgeable)

| Item | Points | Verdict | Notes and numeric fix |
| --- | ---: | --- | --- |
| Plan and silhouette | 15/20 | CLOSE | Rectangle, orientation and stair tower corners match ge-top, ge-se and ge-nw. In ge-top the reference footprint is wider east-west (about 0.8 width to length) than the render (about 0.67). Fix: widen the footprint about 12 percent (about 8 m) toward the east edge on 21st Ave S, and keep the west edge. |
| Heights within 10 percent | 12/15 | CLOSE | Deck count and eave line agree within about one deck: sv-e shows about 5 open decks above the base, ge-se about 6 rows, and the render shows 5 to 6 open rows above the brick base in photo1 and photo2. The render stair towers rise a little above the roof like the reference. Roof mechanical boxes in the reference (ge-se, ge-nw) add height the render lacks. Fix: no deck change; keep the total height and add 2.5 m rooftop penthouse boxes. |
| Roof shapes and colors | 6/10 | CLOSE | Flat deck is right. The reference roof is blue-grey sealed membrane with parked cars, striping and several 2 to 3 m mechanical boxes and a stair penthouse. The render is near-white with sparse light poles and no boxes. Fix: roof color to about 0xaeb4ba and add 3 mechanical boxes about 4 x 6 x 2.5 m near the north end. |
| Facade | 10/15 | CLOSE | Horizontal spandrel bands with open slots read well in photo1 against sv-e. The reference spandrels are lighter and thicker with curved tops, and the render slots are very dark. West face louvered lower level and service doors are present in photo2 against sv-w, but the render brick base reads as several stacked brick bands where sv-w shows one band under louvers. The V monogram on the brick piers is only a trace. Fix: spandrel band height about 1.0 m, lighten slot interiors, and make the west base a single 3.5 m louvered level with 4 service doors. |
| Site parts | 14/25 | CLOSE | Present: corner stair towers, brick piers, black construction screen along the east ground level (matches sv-e), louvered west base. Missing: the steel pedestrian bridge crossing 21st Ave S to the hospital (clear in sv-e, ge-top, ge-se) and the open stair landings on the east tower look like a solid slab. Fix: add a bridge 3.0 m wide, 3.2 m tall, about 28 m long at the second deck height across 21st Ave S, and cut open landings in the east stair tower. |
| Colors and materials | 6/10 | CLOSE | Brick base and piers are the right red-brown. Precast reads dark grey and green-olive in photo1 and photo2, against light warm concrete in sv-e and ge-se, and the roof is too white. Fix: lighten the precast about 15 percent and warm it toward 0xc8c2b6. |
| No visible defects | 4/5 | CLOSE | No floating or flicker seen. Edge speckle on the roof edge in the top and nw renders, and the openings are fully black with no slab edge visible. Fix: add a 0.3 m roof parapet lip and a visible slab edge inside each bay. |
| **Total** | **67/100** | | Below the 90 pass bar. |

## Ranked fixes (points recovered)

1. Site: add the 28 m pedestrian bridge across 21st Ave S at the second deck height, and open the east stair tower landings (about 6 points).
2. Plan: widen the footprint about 8 m toward the east edge (about 4 points).
3. Facade: 1.0 m lighter spandrels with curved tops, single louvered west base, V monogram on the east piers (about 4 points).
4. Roof: color 0xaeb4ba and 3 rooftop mechanical boxes about 4 x 6 x 2.5 m (about 3 points).
5. Materials: lighten and warm the precast to 0xc8c2b6 (about 3 points).
6. Heights: add 2.5 m rooftop penthouse boxes, keep deck count (about 2 points).
7. Defects: parapet lip and visible slab edges in the bays (about 1 point).

## Deck count and total height

Deck count and total height match the 2025 photos to within about one deck (5 open decks above the base in sv-e against 5 to 6 in the render). sv-s and sv-w (2021) show 3 to 4 open decks and were not used for height.

## Unusable angles

- ge-nw and ge-sw are mostly hospital roofs and the helipad. The garage sits small and partly hidden behind towers, so they only confirm outline and deck rows. ge-ne has a Google Earth tooltip in its top-left corner, which was ignored, and the construction crane and tower hide the east end.
- sv-s (2021, not on the sheets) predates the 2025 facade work and was not opened. A fresh Street View or photo of the south end from Children's Way would unblock the south tower and base items.
- No ground photo of the north end. A capture from Pierce Ave or the service drive looking south would unblock the north face and rooftop equipment.

## Still open

- 2026-12-16: round 1 only. The ranked fixes above were not applied (round 2 skipped at the user's request), so the score is for the model as built. Start a later refine from them.
