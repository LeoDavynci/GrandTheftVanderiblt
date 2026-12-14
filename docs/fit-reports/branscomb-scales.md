# Fit report: Scales House (way/544597202), round 2

Modelled as it stood before the 2025 demolition. Judged from the clean renders (2026-12-14, newer than the last fit source edit at 10:07) against the Scales references, with the non-clean renders for context.

Score history: round 1 82.5 / 100.

**Score: 94 / 100** (denominator 100, normalised 94). No whole rubric item was excluded; faces with no usable photo are listed at the end. Pass bar 90: **met**.

Build: pass. Tests: pass, apart from the expected `tests/unit/building-status.test.ts` failure (status files come at the lock step). Both as reported by the orchestrator. `tools/fit/score.ts` does not exist, so the score is rubric only.

## Items

| Item | Verdict | Points | Round 1 |
|---|---|---|---|
| Plan and silhouette | MATCH | 20 / 20 | 20 |
| Heights | MATCH | 15 / 15 | 15 |
| Roof shapes and colours | MATCH | 10 / 10 | 9 |
| Facade | CLOSE | 14.5 / 15 | 12 |
| Site parts | CLOSE | 19.5 / 25 | 14.5 |
| Colours and materials | MATCH | 10 / 10 | 9 |
| No regressions | MATCH | 5 / 5 | 3 |

**Plan:** long bar, central NE projection, narrower SE end bay, two raised roof bays and the link toward Lupton agree with both top-downs.

**Heights:** eave 9.9 m and raised bays 12.5 m agree with the lidar. Three window rows agree with the Street View.

**Roof:** brown flat roof, white eave, ornamented white railing, and grey raised bays with a thin rim all read correctly.

**Facade by zone**
- NE face (24th Ave): MATCH. Three rows, five columns between the central bay and the SE end, two casements under a top light.
- Central projection: MATCH (blank brick).
- Quad face: MATCH for the window tile (no Scales photo).
- NW end lounge: MATCH. The glazed wall now renders beside the door pair.
- SE end: CLOSE. The ground floor windows lose their bottom frame into the ground (see fix 5).

**Site parts** (four parts, 6.25 each, same split as round 1)
- 24th Ave wall with coping, end pier and return: CLOSE, 5.5. Extent and return now match the Street View.
- Black post tops: CLOSE, 5. Short and without a rail, as in the photo, but few show.
- Brick walk on the NE side: CLOSE, 4. Extent along the building is right, width is not.
- Quad covered walk: CLOSE, 5. The roof overlap is gone.

**Colours:** brick, white frames, white eaves and the garden wall brick now read as one warm family, as in the photo.

**Regressions:** none found. The quad walk overlap, the dropped lounge glazing and the floating door strip from round 1 are gone.

## Fixes, ranked by points recoverable

1. **Brick walk too wide and striped** (2.25). The model paves u -317 to -308 (9 m). Both top-downs show red paving about 4 to 5 m wide beside the face, then about 5 to 6 m of lawn and trees to the sidewalk. In `shared/fitBranscombScales.ts` change the outer pavement edge from u -308 to -312 for w 219.4 to 251, and drop the w 216 to 219.4 strip outboard of the central bay. `bird-se` also shows a tan stripe down the middle of the brick (probably a map footpath drawn at the same height): raise the brick above it or suppress that path. Estimate from an oblique top-down, plus or minus 1 m.
2. **Quad walk reads as a wide white slab** (1.25). Neither top-down shows a roof strip along the Scales quad face, while Lupton and Vaughn do show one. Narrow the three runs from 3.6 to 2.6 m and pass `{ flush: true, top: ROOF }` so they read as brown-red membrane with a thin white edge. Keep the Lupton and Stapleton junctions aligned. Whether this walk existed at all needs a decision (see below).
3. **Post tops mostly hidden** (1.25). On the near wall run in `sv-ne` almost none show; the photo has a continuous row. Raise the post top from 1.85 to 2.05 m (`WALL_H + 0.45`) and set the spacing to 1.0 m.
4. **End pier and wall step** (0.75). The corner pier at w 216 does not read above the coping; the photo pier is clearly taller (about 2.2 m against a passer-by). Raise `PIER_H` from 1.9 to 2.2 and its size from 0.6 to 0.75. The step copings overlap by 0.4 m and show as a doubled ledge (`sv-ne`, `e`): pull each step slab in 0.2 m at the joints. The photo also has paving right up to the wall base where the model has a grass verge.
5. **SE end ground windows cut by the ground** (0.5). Sills are at 0.92 m over the base, the ground there is about 1.3 to 1.4 m. Raise only the bottom row on the END_W face by 0.55 m.

## Not scored, worth a look

- The SE stoop: the walk paving cuts into the top tread (`door-quad-se`).
- From inside the wall (`se`), the posts show as full height black poles standing on the walk. Not visible in any photo either way.
- The SE end windows have much heavier white frames than the rest of the house. No photo to judge against.

## Could not judge

- Quad face: no Scales photo (doors, stoop, walk, window count). The covered walk is scored on the quad notes and the Lupton photos, as in round 1, although the top-downs suggest it may not have run along Scales. Leaving it out and splitting site parts three ways gives about the same total (93.8).
- SE end and NW end or lounge: plans only.
- Wall height: one wide-angle Street View, estimates are plus or minus 0.3 m. The `sv-ne` camera also appears to sit lower than the Street View camera, so the wall hides more of the ground floor in the render than in the photo; that was not penalised.
- Basement and interior.

Unusable angle: `s` (the camera is inside the quad walk roof slab, the top half is flat grey). Move that view out onto the lawn. A dated pre-2025 photo of the Scales quad face and SE end would settle the walk and the end windows.
