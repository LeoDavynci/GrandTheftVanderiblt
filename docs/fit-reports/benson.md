# Fit report: Benson Science Hall + Old Central (slug benson)

History: R1 67/100, R2 80/100, R3 89/100.

Round: 3
Validator: separate agent, no source edits, no commit.
Scale statement: rubric-only score out of 100, same scale and weights as rounds 1 and 2 (Plan 20, Heights 15, Roofs 10, Facade 15, Site 25, Colors 10, Regressions 5). tools/fit/score.ts does not exist, so there are no silhouette or edge scores. References are Google Earth photorealistic 3D captures (private reference only), foliage in leaf. All fit-benson-* renders are from today (clean set 22:46 to 22:52, normal set about 23:00, validated about 23:08), so none were stale and nothing was re-rendered. Clean set judged first. Render framing is wider than the references, so comparisons are on features and proportion. Trees hide most low faces; those items are under could not judge and are excluded from the score, not penalised.

## Score: 89 / 100 (denominator 100)

| Category | Max | R1 | R2 | R3 | Verdict |
|---|---|---|---|---|---|
| Plan and silhouette | 20 | 16 | 17 | 18 | CLOSE |
| Heights | 15 | 12 | 13 | 14 | CLOSE |
| Roofs | 10 | 7 | 8 | 9 | CLOSE |
| Facade | 15 | 9 | 12 | 13 | CLOSE |
| Site parts | 25 | 12 | 17 | 21 | CLOSE |
| Colors and materials | 10 | 7 | 8 | 9 | CLOSE |
| Regressions | 5 | 4 | 5 | 5 | MATCH |
| Total | 100 | 67 | 80 | 89 | 1 point under the 90 bar |

## Builder round 3 changes, verified in the images
- Old Central brick skirt with cream cap to 0.95 m on every face: VERIFIED. fit-benson-terrace-clean shows a cream-capped brick base on the Old Central south face and the retaining wall; door-oldcentral-clean shows the cream cap running under the porch and across the front. Reads as a base course. The 1.9 m level change is still not readable in any reference (trees). MATCH for presence, CLOSE for evidence.
- Capped brick retaining wall with lawn terrace: VERIFIED in terrace-clean (brick wall with cream cap, lawn terrace stepped up beside Old Central, shrubs below). Cannot be confirmed in the references. CLOSE.
- North gable with white pediment on the east block of Old Central: present as a gabled pale-roof end in link-h060-clean and low-h135-clean. Reference top.png, oldcentral-h090 and link-h060 show a pale multi-hip roof with a small gable end on the north side, so the gable is the better read than the requested projection. Evidence favours the builder. CLOSE (roof is still simpler than the reference's broken hips).
- Mansard slate [0.54, 0.57, 0.62]: VERIFIED. Render mansard in link-h240-clean, low-h225-clean and low-h315-clean reads pale blue-grey, matching the reference mansard in tone (low-h315, oldcentral-h270). MATCH.
- West chimney 2.4 x 2.0 m, top 23.9 m: VERIFIED. In low-h315-clean and oldcentral-h090-clean it reads as a stout stack of similar height to the reference stack. The reference stack looks slimmer in oldcentral-h270 but the lidar footprint (about 2.5 x 2.0) supports the builder. Evidence favours the builder; no penalty. MATCH to CLOSE.
- Belfry openings 0.65 x 3.9 m: VERIFIED. Three tall narrow cream-framed openings per face in link-h240-clean, close to the reference slender louvred openings. MATCH.
- Old Central brick [0.66, 0.28, 0.22]: VERIFIED. Deeper red than round 2, closer to the reference orange-red (oblique-h000, low-h135). MATCH.
- Cross-end dormers 1.9 m wide and lower: VERIFIED in low-h225-clean, link-h240-clean and east views; they sit lower on the slope and read as in the reference. MATCH.

## Declined items, judged on evidence
- Chimney breasts left at about 2.1 m: I measured the breast against the cross-end width in low-h315-clean and link-h240-clean (breast about 1/5 of the cross-block end, a 14 m wide end gives about 2.2 m) and the reference breast in low-h315 and link-h060 reads about the same proportion. Evidence favours the builder. No penalty.
- Spire tip left at about 38 m: from the same frames, spire height over belfry stage is about 1.3 to 1.5 in the render (low-h315 render about 70 px over 55 px; reference about 105 px over 70 px, ratio 1.5). The render is not taller than the reference, so there is no support for trimming to 36 m. Evidence favours the builder. No penalty. If anything the tip could be 0.5 to 1.5 m taller, but lidar drops thin tips, so do not change it.
- West chimney left at 2.4 x 2.0: see above. Evidence favours the builder (lidar footprint).

## Items

Plan and silhouette (18/20)
- MATCH: T-shape, cross block with east tower, west wing, west end (bird-overhead-clean vs top.png).
- MATCH: Old Central touches the west end on its north-east side.
- CLOSE: Old Central roof outline. top.png shows a stepped multi-hip pale roof with several small hips; render shows a main gable plus the new north gable and a second hip. Fix: add one 3.0 x 3.0 m hip step at the south-west corner of the Old Central roof, 0.8 m below the main ridge, and a 0.3 m ridge cap line along the long axis.

Heights (14/15)
- MATCH: eave 14.8, mansard deck 18.1 to 18.5, tower cornice 26 to 27, west chimney 23.9, Old Central eave and hip.
- CLOSE: spire tip. Evidence favours 38.1 m as built; the 1 point lost is for the tip being unconfirmable (lidar thin tip). Fix if a clean photo shows otherwise: tip 38.1 to 39.0 m.

Roofs (9/10)
- MATCH: flat copper-green deck with skylights, mansard slate colour, dormer form and count, belfry cap.
- CLOSE: Old Central roof shape (see Plan). Fix: as above.

Facade (13/15)
- MATCH: main and cross block upper floors (round-headed windows, cream surrounds, maroon glass, 5 bays south), raised basement band and water table, belfry openings.
- CLOSE: Old Central sash windows. Render has 6 over 6 tall rectangular sashes in grey surrounds; reference is tree covered, so scored on scale only. Fix: none checkable; hold.
- CLOSE: cross-end window grouping above the breast. Reference shows one arched window each side per storey; render matches but the second-storey pair reads about 0.2 m wider apart. Fix: move the second-storey end windows 0.2 m toward the breast.

Site (21/25)
- MATCH: east stair (9 risers, brick cheeks, door) and east walk.
- MATCH: chimney breasts through the mansard.
- MATCH: Old Central brick skirt with cream cap (new).
- CLOSE: retaining wall and lawn terrace (present, new; cannot be confirmed in references). Fix: none checkable; hold.
- CLOSE: Old Central porch and steps. White two-storey pedimented porch on two columns is present (door-oldcentral-clean); reference shows only a white roof edge. Fix: none checkable; hold.
- CLOSE: Old Central 1.9 m plinth read from oblique distance. The cream cap reads from close but vanishes at 150 m. Fix: raise the skirt cap from 0.95 m to 1.1 m and widen the cream cap from 0.2 to 0.3 m so it reads at range.
- OFF: nothing is OFF this round.

Colors and materials (9/10)
- MATCH: Benson brick, copper deck, spire slate, mansard slate, Old Central brick.
- CLOSE: Old Central pale roof reads slightly too white against the reference grey-white (top.png). Fix: roof [0.80, 0.82, 0.84] to [0.74, 0.76, 0.78].

Regressions (5/5)
- Calhoun Hall, Garland Hall, Neely, Divinity and surrounding paths still match their earlier renders. Nothing that matched last round regressed.

## Could not judge (excluded from the score)
- South and west faces of Old Central (tree cover in every reference).
- Whether the 1.9 m level step, the retaining wall and the terrace match the real site (trees; only lidar and the builder's numbers).
- Old Central porch detail and steps (white roof edge only in references).
- Basement window wells, fences, patios, ramps or railings at either building (canopy).
- Ground floor facade detail on most Benson low faces.
- Exact spire tip (thin tip lost in 0.5 m lidar; photo tip blurred).
Capture that would unblock them: a leaf-off imagery date, the Earth structure (untextured) layer, or ground-level photos of the west and south faces of Old Central.

## Tests and build
- npm test: PASS, 686 of 686 tests, 110 of 110 files (no flake this run).
- npm run build: PASS (built in about 2 s, only the usual large-chunk warning).
- Pass bar is 90 with tests and build passing. Score is 89, one point short.

## Ranked remaining fixes (points recovered, approximate)
1. Old Central plinth reads at range: skirt cap 0.95 to 1.1 m, cream cap 0.2 to 0.3 m (Site +1).
2. Break the Old Central roof: 3.0 x 3.0 m hip step at the south-west corner, 0.8 m below the main ridge, plus a 0.3 m ridge cap line (Plan +1, Roofs +0.5).
3. Old Central roof colour [0.80, 0.82, 0.84] to [0.74, 0.76, 0.78] (Colors +0.5).
4. Move the second-storey cross-end windows 0.2 m toward the breast (Facade +0.5).
5. Spire tip: hold at 38.1 m unless a clean frame shows otherwise; if it does, 38.1 to 39.0 m (Heights +0.5).

Imagery that would unblock further gains: leaf-off or structure-layer captures of Old Central south and west faces, and a ground-level photo of the Old Central porch and the 1.9 m step.
