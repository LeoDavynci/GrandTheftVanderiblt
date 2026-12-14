# Building fit rubric

Score one building out of 100 from the contact sheets (`tests/e2e/out/sheet-<slug>-*.png`: reference left, clean render right) and `plans.md`. Open a full-size image only when a sheet leaves real doubt. You score once. Photos are blurry and may be blocked by trees: mark "could not judge" instead of guessing, and exclude that from the denominator.

| Item | Points | Judge |
|---|---|---|
| Plan and silhouette from above | 20 | Wings, courtyards, notches, overall outline against the top-down and corner views |
| Heights within 10 percent | 15 | Eave, ridge, tower, parapet against the photo angles |
| Roof shapes and colors | 10 | Flat, gable, hip, towers, caps, mechanical, color |
| Facade | 15 | Wall color, base course, trim bands, floor count, and per facade zone (wing, tower, ground floor) the window tile: pane grouping, size, sill and lintel, arches, and visible lettering, banners, lanterns and other small fixtures. Score each zone separately; a generic punched grid where the photo shows grouped or arched windows is OFF for that zone |
| Site parts | 25 | Every stair, ramp, patio, fence, retaining wall, terrace, level change, covered route, curb, bollard and receptacle present, placed and sized. Split points evenly across the parts the photos show; a missing part scores 0 for its share |
| Colors and materials | 10 | Brick, stone, slate, glass against the photos |
| No visible defects | 5 | No floating, clipping or flickering geometry, no part that should render and does not |

## Per item output
MATCH (full points), CLOSE (half or more), OFF (under half) plus one concrete numeric fix, for example "tower top 44 to 47 m" or "add 12 m fence along the south edge, 1.2 m tall". Rank fixes by points recovered.

## Also report
- Total out of 100, and the denominator if items were unjudgeable.
- Which reference angles were unusable and what capture would unblock them.
- State that the score is rubric-only.

Pass bar: 90 or more. Never edit code or run renders, tests or the build. Write the report to `docs/fit-reports/<slug>.md`.
