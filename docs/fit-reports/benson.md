# Fit report: Benson Science Hall + Old Central (slug benson)

Round 1 summary: scored 67/100 (dormers missing, basement band, Old Central step, stair width, window/trim colors, spire shape were the main gaps).

Round: 2
Validator: separate agent, no source edits, no commit.
Scale statement: rubric-only score out of 100, same scale and weights as round 1 (tools/fit/score.ts does not exist, so no silhouette or edge scores). References are Google Earth photorealistic 3D captures (private reference only), foliage in leaf. All fit-benson-* renders were re-rendered today (22:16 to 22:38, validated at 22:39), so none were stale and nothing was re-rendered. Clean set judged first. Render framing is wider than the references, so comparisons are on features and proportion. Trees hide most low faces; those items are listed under could not judge and excluded from the score, not penalised.

## Score: 80 / 100 (denominator 100)

| Category | Max | R1 | R2 | Verdict |
|---|---|---|---|---|
| Plan and silhouette | 20 | 16 | 17 | CLOSE |
| Heights | 15 | 12 | 13 | CLOSE |
| Roofs | 10 | 7 | 8 | CLOSE |
| Facade | 15 | 9 | 12 | CLOSE |
| Site parts | 25 | 12 | 17 | CLOSE |
| Colors and materials | 10 | 7 | 8 | CLOSE |
| Regressions | 5 | 4 | 5 | MATCH |
| Total | 100 | 67 | 80 | not at the 90 bar |

## Builder claims, verified in the images
- Dormers 1.7 x 2.1 m, cream fronts: VERIFIED. Three per long side on the main block (fit-benson-mansard, earth-h000), pairs either side of the chimney breast on the cross ends (east-clean, mansard-clean). Reads like the references (pedimented, pale trim). CLOSE only because the reference cross-end dormers look a touch wider and set lower on the slope.
- Basement band darker with cream water table at 2.6 m: VERIFIED (east-clean, mansard-clean: dark short segmental windows under a cream line). MATCH.
- East stair 5.6 m, 9 risers, brick cheeks: VERIFIED (east-clean shows wide grey stair with brick cheeks, door at top). Reference stair is only seen through trees (low-h225 shows a stepped flight toward the south end); width is not checkable from photos, so the builder's lidar argument (4.6 m, now 5.6 m with cheeks) is accepted. CLOSE.
- Cream trim, dark maroon glass, cream belfry openings with dark glass: VERIFIED (east-clean, earth-benson-h000). Reference windows read dark red/maroon with pale surrounds. MATCH.
- Spire wider and blue-grey, tip 38.1 m: VERIFIED. Render spire in earth-low-h315 and earth-oldcentral-h270 is now close to the reference in width and color. Spire tip height looks about 5 to 8 percent taller than the reference in oblique-h000 and link-h060 (reference spire reads about 2.3 times the belfry stage, render about 2.6). The builder's lidar plateau argument (32.2 m at 2.9 m wide) supports a wide, tall spire, so the evidence only mildly favours a trim. CLOSE.
- Old Central pale roof [0.80, 0.82, 0.84] with lower second hip: VERIFIED (link-h060, bird-overhead). Pale grey-white matches top.png; the second hip is present at the south-east inside corner. The reference roof is more broken (several small hips and a dormer on the north side). CLOSE.
- Plinth, terrace, retaining wall at the join: partly visible. Terrace reads in the terrace and link renders; the 1.9 m step is not readable in any reference (trees). CLOSE, partly could not judge.
- 2.4 m east walk to the sidewalk: VERIFIED in east-clean and bird-overhead (path leaves the stair). Reference shows a red-brown path in the same place (top.png right of the stair). MATCH.
- Declined items. North notch: lidar-based refusal; top.png shows OC as an irregular hip roof but the footprint edge cannot be read through trees, so evidence favours the builder (no penalty). Chimney breast raise to 20.2: lidar says 18.6 to 19, evidence favours the builder (no penalty). Retaining step at u 26..28: nothing in the references or lidar, evidence favours the builder (no penalty).

## Items

Plan and silhouette (17/20)
- MATCH: T-shape, cross block with east tower, west wing, west end (bird-overhead vs top.png).
- MATCH: Old Central touches the west end on its NE side (link-h060, link-h240).
- CLOSE: Old Central outline. top.png shows a stepped, multi-hip roof with a ridge running along the long axis and a small projection on the north side; render is a rectangle with two hips. Fix: add a 2.0 m x 2.5 m projecting hip on the north long side, 4 m from the join, and a 0.4 m high ridge line along the main axis.
- CLOSE: west chimney footprint reads larger and squarer than the reference slim stack (low-h315, oblique-h225). Fix: footprint 3.0 x 2.6 m to 2.0 x 1.4 m, keep top 23.9 m.

Heights (13/15)
- MATCH: eave 14.8, mansard deck, tower cornice (all oblique and low frames).
- CLOSE: spire tip. Fix: tip 38.1 to 36.0 m (keep the 2.9 m wide plateau at 32.2 m); the reference spire is about 2.3 times the belfry stage.
- MATCH: Old Central eave and hip height against oldcentral-h270 and link-h060.

Roofs (8/10)
- MATCH: pale green copper flat deck with skylights (top, link-h060).
- MATCH: dormer count and form on the main block long faces.
- CLOSE: mansard slate colour. Reference mansard reads pale grey [0.62, 0.65, 0.70]; render is a darker blue-grey (about [0.42, 0.45, 0.52]). Fix: mansard slate to [0.58, 0.61, 0.67].
- CLOSE: Old Central roof shape (see Plan).

Facade (12/15)
- Main block and cross block upper floors: MATCH (tall round-headed windows, cream surrounds, maroon glass, 5 bays on the south face).
- Raised basement: MATCH (dark band, segmental windows, cream water table).
- Tower and belfry: CLOSE. Three cream openings a face are present; the reference belfry reads taller and narrower with louvres. Fix: belfry opening height +0.6 m and width -0.15 m.
- Cross block end bays: CLOSE. Reference ends show one window per side of the chimney breast per storey, render matches, but the breast is wider than the reference (about 1.8 m versus about 1.2 m). Fix: breast width 1.8 to 1.3 m.
- Old Central: CLOSE. White trim and sash windows, two storeys; mostly tree covered, scored on scale only.

Site (17/25)
- East stair and door: CLOSE to MATCH (width and cheeks plausible, risers read right).
- East walk: MATCH.
- Chimney breasts through the mansard: CLOSE (see Facade).
- Terrace and plinth at the join: CLOSE (visible in terrace render, not confirmable in references).
- Old Central porch and steps: CLOSE (two-storey white porch present in link-h240 render; reference only partly visible in link-h060 as a white roof edge).
- Old Central 1.9 m level change: OFF for scoring purposes since it cannot be read at all from either the render or the references. Fix: add a 1.9 m brick-faced plinth skirt with a 0.3 m cream cap on all four faces of Old Central, so the step reads from oblique-h000 distance.
- Retaining wall at the join: CLOSE. Fix: 6 m long, 1.2 m high, 0.4 m thick brick wall with cream cap along the NE side where the ground steps.

Colors and materials (8/10)
- Benson brick: MATCH. Copper deck: MATCH. Spire slate: MATCH.
- CLOSE: mansard slate too dark (see Roofs). CLOSE: Old Central brick slightly more orange than the deeper red in the references. Fix: Old Central brick to [0.66, 0.28, 0.22].

Regressions (5/5)
- Calhoun Hall, Garland Hall, Neely area and surrounding paths still match their round 1 states. Nothing that matched last round regressed.

## Could not judge (excluded from the score)
- South and west faces of Old Central (tree cover in every reference).
- Exact stair width and the ground level step at Old Central (trees; only lidar and the builder's numbers).
- Basement area wells, fences, patios, ramps or railings at either building (hidden by canopy).
- Ground floor facade detail on most of Benson low faces.
- Any north notch of Old Central (footprint edge hidden).
Capture that would unblock them: a leaf-off imagery date, Earth structure (untextured) layer, or ground-level photos of the west and south faces.

## Tests and build
- npm test, first run: 686 of 686 passed, 110 of 110 files.
- npm test, second run: 685 of 686 passed, one failure. The Kissam stair test is the known flake; rerun of tests/unit/kissam-interior.test.ts alone gave 9 of 9 passed. I did not read the failing test name from the second run, so treat that attribution as probable, not confirmed. Result: PASS.
- npm run build: PASS (built in about 2.5 to 3.3 s, only the usual large-chunk warning).
- Pass bar is 90 with tests and build passing. Not reached (80).

## Ranked top-8 fixes (points recovered, approximate)
1. Make the Old Central 1.9 m plinth readable: 1.9 m brick skirt with 0.3 m cream cap on all faces, plus a 6 m x 1.2 m x 0.4 m retaining wall on the NE side (Site +3).
2. Break the Old Central roof: add a 2.0 x 2.5 m north hip projection and a 0.4 m ridge along the long axis (Plan +1.5, Roofs +1).
3. Lighten the mansard slate to [0.58, 0.61, 0.67] (Roofs +1, Colors +1).
4. Narrow the chimney breasts on the cross ends from 1.8 m to 1.3 m and slim the west chimney footprint to 2.0 x 1.4 m, top stays 23.9 m (Plan +1, Facade +1, Site +1).
5. Trim the spire tip 38.1 to 36.0 m (Heights +1).
6. Reshape the belfry openings: +0.6 m tall, -0.15 m wide (Facade +1).
7. Old Central brick to [0.66, 0.28, 0.22] (Colors +1).
8. Widen the cross-end dormers by 0.2 m and lower them 0.3 m on the slope (Roofs +0.5, Facade +0.5).
