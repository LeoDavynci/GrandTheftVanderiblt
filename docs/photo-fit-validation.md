# Kirkland Hall photo-fit validation

Tests: npm test 235/235 pass. npm run build passes (chunk-size warning only). Renders from `tests/e2e/screenshots.ts fit-kirkland`.
Caveat: trees block most views, photos are blurry, so heights are estimates (+-15%).

## Per pair
- east <-> east-looking-west-tower: CLOSE/unjudgeable. Trees hide nearly everything. Tower is visible only at the top edge. Real shaft top is a flat crenellated cap with a white stone band; render has a black pointed pyramid cap.
- se <-> street-290-tower: OFF on tower, CLOSE on body. Real tower is much taller and slimmer: roughly 2.7-3x the wing eave, so about 42-47 m (spec 40 m, eave 15.5). Real top is a flat crenellated belfry with louvered arch and clock face, not a pyramid. Real base is a gray rusticated stone course about 3 m high; render plinth is about 1 m of tan. Real brick is lighter orange-red with white stone banding and trim. Render brick is darker maroon (may be lighting).
- south <-> south-looking-north: CLOSE. Cross plan, crenellated parapet, tower rising behind the wings all agree. Real stone base is taller and darker gray.
- north <-> north-looking-south-long-side: CLOSE. Long side with parapet, tower at the far end, similar window rhythm. Real window pairs are taller and narrower with white stone surrounds; real stone base about 3 m vs render about 1 m.
- front / portal <-> street-0, street-315: CLOSE. Pointed-arch stone portal with stair is present and in the right spot. Real portal is hard to confirm from blurry photos. Render portal is a plain gray gable with a black pointed hole. Real has white-stone stair wings (street-315 shows stair flanked by stone cheeks).
- aerial <-> aerial-oblique-ne: OFF on roofs, CLOSE on plan. Footprint, cross plan and tower position agree. The real central pitched roof is a large blue-gray slate hip/gable and the wing flat roofs are light gray with pale stone parapet. Render wings are dark charcoal and look wrong next to the slate. The real central ridge appears to run along the building long axis and spans nearly the full length, with hipped ends; render ridge is a short gable on a narrow strip between wings. Semicircular wall is roughly right (east of the front, near the path), placement still unverified by a ground photo.

## Overall: FAIL (minor), plan is right, details are off

Ranked mismatches
1. Tower cap: replace the black pyramid with a flat crenellated top plus a pale stone band (tower.top about 40 -> 44 m, add a taller belfry stage).
2. Stone base: raise plinth from about 1 m to about 3 m and make it gray, not tan (src/world/buildingMassing.ts plinth height).
3. Flat wing roof color: dark charcoal -> light gray (about #9a9a98); keep central roof slate blue-gray.
4. Central roof: ridge looks longer and hipped in the aerial; widen the central gable volume or add a hip to match.
5. Brick color: lighten toward orange-red (about #a8442e) and add white stone trim bands and surrounds.
6. Floors: render shows 4 window rows in 15.5 m eave. Photos suggest 3 tall floors above the stone base, with taller windows (floor height about 4.5 m). Not certain from blurry photos.

Cannot judge: exact tower height, arc placement, window counts, portal detail, roof edge details (all blurry or tree-blocked).
