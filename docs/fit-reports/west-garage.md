# West Garage exterior fit

West Garage is OpenStreetMap way/544413647 (slug `west-garage`), a low open-deck precast garage (ground level plus open decks) with vehicle portals at the west and south ends and brick and limestone stair towers. Scoring used the four contact sheets (`tests/e2e/out/sheet-west-garage-1.png` to `-4.png`, render time 03:15 UTC on every label, so none is stale). There are no floor plans for this building, so layout was judged from the photos. Reference dates: sv-s 2025-01, sv-w 2025-02, Google Earth imagery 2025. This score is rubric-only: there is no automated silhouette or facade-edge score.

## Score: 71/100 (all 100 points judgeable)

| Item | Points | Verdict | Notes and numeric fix |
| --- | ---: | --- | --- |
| Plan and silhouette | 17/20 | CLOSE | Long rectangle, orientation, west and south portals and the tower at the west end match ge-top, ge-ne, ge-se, ge-sw and ge-nw. The east end tower in ge-se reads slightly wider and the white stair box on the south edge in ge-top is a little small. Fix: widen the east stair tower about 1.5 m and the south white stair box about 1 m. |
| Heights within 10 percent | 12/15 | CLOSE | Deck count (ground plus 2 to 3 decks, about 9 to 10 m) matches sv-s and sv-w. The west tower reads about 2 m taller than the deck parapet in the render versus about 1 m in sv-w. Fix: lower the west tower top about 1.5 m. |
| Roof shapes and colors | 6/10 | CLOSE | Flat deck is right, but the render top is pale cool grey and bare. The reference is warm tan with parking stripes, parked cars, a rooftop stair penthouse and light poles (ge-top, ge-ne). Fix: roof color to about 0xb9ad98, add stall stripes every 2.6 m along both long sides and 6 to 8 parked car boxes. |
| Facade | 10/15 | CLOSE | Spandrel bands and open bays match in rhythm. The render slots are near-black thin lines, while the reference shows deeper open bays with light ceiling slabs and parked cars (sv-s). The west tower lacks the glazed stair enclosure on its east face and limestone banding, and the WEST GARAGE sign is a lettered plate rather than the reference raised lettering. Fix: add a 3 m wide by tower-height glazed stair strip on the west tower east face, and limestone bands 0.5 m tall every 2.5 m. |
| Site parts | 16/25 | CLOSE | West 25th Avenue Entrance portal with dark frame and yellow clearance bar is present and good; south Childrens Way portal present but lower detail. Missing: the louvered vent panel is present only as a flat grey patch, the open ground level of parked cars along the south face (sv-s) reads as a dark void, and the landscaped planting strip and light pole banners along 25th Ave are thin. Fix: raise the south portal clear height to 4.5 m and widen it 2 m, add a 1.2 m tall shrub bed 14 m long along the west face, and fill the south ground bays with 8 car boxes. |
| Colors and materials | 6/10 | CLOSE | Brick on the tower is the right red-brown. Precast reads cool grey and flat against the warm beige-tan concrete in sv-w and sv-s. Fix: wall color warmed to about 0xc2b8a6 (lighter by about 10 percent) and roof about 0xb9ad98. |
| No visible defects | 4/5 | CLOSE | No floating or flickering geometry seen. The ground level openings are fully black with no slab edge or ceiling, reading as holes in photo1. Fix: add a 0.3 m visible ceiling slab edge in each ground bay. |
| **Total** | **71/100** | | Below the 90 pass bar. |

## Ranked fixes (points recovered)

1. Roof: warm tan 0xb9ad98 with stall stripes every 2.6 m and 6 to 8 car boxes (about 4 points).
2. Site: fill the south ground bays with parked cars, south portal 4.5 m clear and 2 m wider, 14 m by 1.2 m shrub bed on the west (about 4 points).
3. Facade: glazed stair strip 3 m wide on the west tower east face, limestone bands 0.5 m tall every 2.5 m, deeper open bays (about 3 points).
4. Materials: warm and lighten precast about 10 percent, 0xc2b8a6 (about 3 points).
5. Heights: west tower top down about 1.5 m (about 2 points).
6. Plan: east stair tower 1.5 m wider, south stair box 1 m wider (about 2 points).
7. Defects: 0.3 m slab edge visible in ground bays (about 1 point).

## Unusable angles

- None fully unusable. ge-ne and ge-nw carry a small Google Earth tooltip in their top-left corner, which was ignored.
- Tree canopy hides the north face and most of the north edge in ge-ne and ge-nw, so the north elevation was not judged beyond silhouette. A Street View from the Mayfield side looking south would unblock the north facade and any north stair doors.
- The east end is abutted by a brick medical building and has no ground-level photo. A Street View from the east service lane would unblock the east tower detail.

## Still open

- 2026-12-16: round 1 only. The ranked fixes above were not applied (round 2 skipped at the user's request), so the score is for the model as built. Start a later refine from them.
