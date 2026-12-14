# Building fit rubric

Score one building out of 100 by comparing the clean renders (`fit-<slug>-*-clean.png`) to the fresh reference photos. Judge each pair from the same angle. Photos are blurry and may be blocked by trees: mark "could not judge" instead of guessing, and exclude that from the denominator.

| Item | Points | Judge |
|---|---|---|
| Plan and silhouette from above | 20 | Wings, courtyards, notches, overall outline against the top-down and bird views |
| Heights within 10 percent | 15 | Eave, ridge, tower, parapet against the photo angles |
| Roof shapes and colors | 10 | Flat, gable, hip, towers, caps, mechanical, color |
| Facade | 15 | Wall color, base course, trim bands, floor count, window rhythm, clearance around windows, doors, and passage mouths, plus visible name friezes, plaques, display posters, banners/brackets, and exterior fixtures (lanterns, louvers, vents) |
| Site parts | 25 | Presence, placement, and size of visible stairs, ramps, patios, fences, retaining walls, terraces, level changes, covered routes, hanging street/tower banners, plaza curbs/mulch beds, bollards, and site receptacles. Split points evenly across the parts the photos show. A missing part scores 0 for its share. |
| Colors and materials | 10 | Brick, stone, slate, glass against the photos |
| No regressions | 5 | Views that matched last round still match |

## Per item output
MATCH (full points), CLOSE (half or more), OFF (under half) plus one concrete numeric fix, for example "tower top 44 to 47 m" or "add 12 m fence along the south edge, 1.2 m tall". Rank fixes by points recovered.

## Also report
- Total out of 100, and the denominator if items were unjudgeable.
- `npm test` and `npm run build` pass or fail.
- Results of collision-enabled access checks, reported separately from the photo score.
- Which reference angles were unusable and what capture would unblock them.
- If `tools/fit/score.ts` exists, its silhouette and edge scores; otherwise state the score is rubric-only.

Pass bar: 90 or more with tests and build passing. Never edit code. Write the report to `docs/fit-reports/<slug>.md`.
