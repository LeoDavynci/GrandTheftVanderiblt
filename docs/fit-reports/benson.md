# Fit report: Benson Science Hall + Old Central (slug benson)

History: R1 67/100, R2 80/100, R3 89/100, R4 92/100.

Round: 4
Validator: separate agent, no source edits, no commit.
Scale statement: rubric-only score out of 100, same scale and weights as rounds 1 to 3 (Plan 20, Heights 15, Roofs 10, Facade 15, Site 25, Colors 10, Regressions 5). tools/fit/score.ts does not exist, so there are no silhouette or edge scores. References are Google Earth photorealistic 3D captures (private reference only), foliage in leaf. All fit-benson-* renders are from this round (clean set 01:32 to 01:40, normal set 01:43 to 01:58, validated about 02:00), so none were stale and nothing was re-rendered. Clean set judged first. Render framing is wider than the references and off centre, so comparisons are on features and proportion. Trees hide most low faces; those items are under could not judge and are excluded from the score, not penalised.

## Score: 92 / 100 (denominator 100)

| Category | Max | R1 | R2 | R3 | R4 | Verdict |
|---|---|---|---|---|---|---|
| Plan and silhouette | 20 | 16 | 17 | 18 | 19 | CLOSE |
| Heights | 15 | 12 | 13 | 14 | 14 | CLOSE |
| Roofs | 10 | 7 | 8 | 9 | 9 | CLOSE |
| Facade | 15 | 9 | 12 | 13 | 13 | CLOSE |
| Site parts | 25 | 12 | 17 | 21 | 22 | CLOSE |
| Colors and materials | 10 | 7 | 8 | 9 | 10 | MATCH |
| Regressions | 5 | 4 | 5 | 5 | 5 | MATCH |
| Total | 100 | 67 | 80 | 89 | 92 | Over the 90 bar |

## Builder round 4 changes, verified in the images
- Old Central skirt to 0.7 m with a 0.3 m cream cap (0.7 to 1.0 m, 0.32 m proud), stopping under the sills: VERIFIED. door-oldcentral-clean shows a brick base, a cream cap running under the porch and across the front, sash sills clear above it. link-h060-clean and h225-clean show the cap as a pale line at range, which it did not in round 3. MATCH for presence and readability; the real plinth is hidden by trees, so CLOSE on evidence.
- South gable with white pediment on the west block, instead of the south-west hip step: VERIFIED in link-h060-clean (pale gable end facing south with two chimneys and a ridge) and low-h135-clean. top.png and oldcentral-h000 show a pale roof with a gable end toward the south of the west block, so the gable is a better read than a hip step. Evidence favours the builder (lidar 11.8 m ridge to the south wall, plain 10.1 to 10.3 m slope at the corner). No penalty.
- Slim darker ridge caps on Old Central: VERIFIED as thin darker lines along both ridges in link-h060-clean and bird-overhead-clean. Reference ridge lines are visible in top.png. MATCH.
- Old Central roof [0.74, 0.76, 0.78]: VERIFIED. Reads grey-white, close to the reference pale roof in top.png and oblique-h225. MATCH.

## Declined items, judged on evidence
- South-west hip step: evidence favours the builder (lidar plain slope there; the south gable fits the lidar ridge and the reference gable end).
- 0.2 m shift of Benson cross-end windows: evidence favours the builder. 0.2 m is under what the Earth frames resolve (one window is about 8 px wide at the closest range, so 0.2 m is under 1 px at 150 m) and the facade tile cannot shift a single storey. No penalty.

## Items

Plan and silhouette (19/20)
- MATCH: T-shape, cross block with east tower, west wing, join with Old Central on its north-east side (bird-overhead-clean vs top.png).
- CLOSE: Old Central roof outline is a main gable plus north and south gables; top.png shows a busier multi-hip pale roof. Fix: one small hip or dormer step on the east slope, 2.5 x 2.5 m, 0.6 m below the ridge, once a leaf-off frame confirms it.

Heights (14/15)
- MATCH: eave 14.8, deck 18.1 to 18.5, tower cornice 26 to 27, west chimney 23.9, Old Central eave and ridge.
- CLOSE: spire tip about 38 m, unconfirmable because lidar drops thin tips. Fix if a clean frame shows otherwise: tip 38.1 to 39.0 m.

Roofs (9/10)
- MATCH: copper deck with skylights, mansard slate, dormers, belfry cap, Old Central colour and ridge caps.
- CLOSE: Old Central roof is still simpler than the reference (see Plan). Fix as above.

Facade (13/15)
- MATCH: Benson upper floors (round-headed windows, cream surrounds), raised basement and water table, belfry openings, Old Central sash windows by scale and the new skirt.
- CLOSE: Old Central sash pane grouping and trim detail, scored on scale only (tree cover). Fix: none checkable.
- CLOSE: cross-end window spacing, 0.2 m, below resolution (declined, evidence favours the builder).

Site (22/25)
- MATCH: east stair with cheeks and door, east walk, chimney breasts through the mansard, Old Central skirt with cap.
- CLOSE: retaining wall and lawn terrace, present but unconfirmable in the references.
- CLOSE: Old Central porch and steps, present (white two-storey pedimented porch on two columns); references show only a white roof edge.
- CLOSE: 1.9 m level step between Benson and Old Central, modelled from lidar, not visible in any frame.
- OFF: none.

Colors and materials (10/10)
- MATCH: Benson brick, copper deck, spire slate, mansard slate, Old Central brick and roof grey.

Regressions (5/5)
- Calhoun, Garland, Neely, Divinity and paths still match earlier renders.

## Could not judge (excluded from the score)
- South and west faces of Old Central (tree cover in every reference).
- Whether the 1.9 m level step, retaining wall and terrace match the real site.
- Old Central porch detail and steps.
- Basement window wells, fences, patios, ramps or railings at either building.
- Ground floor facade detail on most Benson low faces.
- Exact spire tip.

## Tests and build
- npm test: PASS, 686 of 686 tests, 110 of 110 files (no flake this run).
- npm run build: PASS (built in about 2 s, only the usual large-chunk warning).
- Score is 92, over the 90 bar, with tests and build passing.

## Ranked remaining fixes (points recovered, approximate)
1. Break the Old Central roof further: one 2.5 x 2.5 m hip step on the east slope, 0.6 m below the ridge (Plan +1, Roofs +1). Needs a leaf-off or structure-layer top-down capture of Old Central.
2. Confirm the 1.9 m step, retaining wall and terrace (Site up to +2). Needs ground-level photos of the Old Central south and west faces, or a leaf-off Earth capture.
3. Old Central window grouping and trim (Facade +1 to +2). Needs a leaf-off or ground-level frame of the south and west faces.
4. Spire tip: hold at 38.1 m; if a clean frame shows more, 38.1 to 39.0 m (Heights +1). Needs a close, unobstructed frame of the spire from the side at eye level.
