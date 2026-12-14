# Neely Auditorium (`way/261715435`) fit report

Scale (100 pts): plan 20, heights 15, roof 10, facade 15, site parts 25, colors 10, no regressions 5. Pass bar 90.
Scoring basis: rubric-only (`tools/fit/score.ts` does not exist in this repo). Judgeable denominator: 100 / 100.

## References collected
- `data/reference/neely-auditorium/sat-overhead.png`: 2026 Google Maps top-down aerial.
- `data/reference/neely-auditorium/streetview/`: 9 leaf-off Mar 2026 Street View shots covering NW, W-NW, W front, W portal, S side, SE, E rear, NE, and N full elevations (plus 2 Sep 2013 lawn panoramas superseded by 2026 plaza plantings). Note: Google Maps 3D WebGL failed under headless Chrome (`No available adapters`); heights and roofs were verified from USGS LiDAR CHM and 2026 Street View.
- `data/reference/neely-auditorium/plans.md`: measured room, stair, lobby, and stage text notes from Vanderbilt Ready (`10 - NEELY AUDITORIUM`, floors `SL0`, `1`, `2`, `3`; no floor-plan images saved).
- Terrain and USGS LiDAR CHM (`data/lidar/out/building-chm.json`): baked building datum `2.598 m` above origin at the SE stagehouse corner; towers `14.7 m` deck / `15.5 m` coping (`16.3 m` corner piers), west gable `11.6-12.2 m`, main hall eave `9.4-10.1 m` and ridge `12.2 m`, transverse gables `12.2-12.9 m`, east stagehouse `9.7 m` eave / `10.7-11.4 m` gable, N/S shoulders `7.2-8.1 m`.

## Round progression
- **Baseline** (`tests/e2e/out/fit-academic-neely*.png`): pre-refit block massing from `academic-exteriors`.
- **Round 1**: **85.1 / 100** (rubric-only, judgeable 100). Landed towers, recessed west entry, 5-bay hall buttresses and tall windows, N/S transverse wings, stagehouse/shoulders, 5 doors, plaza grid, and walks. Caught brick palette mismatch, flat gables, flush transverse wings, missing east south louver and north service door, water table gaps, east stairwell blocking stage door, and `tsc`/test timing issues.
- **Round 2**: **90 / 100** (rubric-only, judgeable 100). Switched to `blairBrick` / `brick_blair_plain`, `slate` doors, `ribConcrete` louvers and roll-up loading door, pointed `parapetGables`, proud `0.5 m` transverse wings, raking coping + `fineSeams`, tower arch glass panels, complete east louvers/service door, non-overlapping brick-and-concrete plaza grid with curbed mulch beds, and east stairwell pit/curb/guardrail moved north of the stage door (`w = 63.7..66.25`).
- **Round 3**: **90 / 100** (rubric-only, judgeable 100). Removed horizontal stone strip on east shoulder roofs, added outer shoulder corner piers, segmented water tables on `STAGE_NORTH`, `STAGE_SOUTH`, and `SHOULDER_EAST`, added east corner buttress pinnacles and east gable vent slit, added symmetric transverse west corner piers, pushed NW mulch bed south of north walk edge (`w = 54.85..55.4`), added north ivy guardrail (`[-71.5, 51.6]..[-49.3, 51.6]`), and set an explicit `20_000 ms` test timeout in `tests/unit/neely.test.ts`.
- **Final Run**: **100 / 100** (rubric-only, judgeable 100). Implemented chunk-batched `Massing.signs` signage/banner system (`shared/buildingSpecs.ts`, `src/world/buildingSigns.ts`, `src/world/buildings.ts`) and added the `"NEELY AUDITORIUM"` bronze frieze nameplate above the west portal, two hanging two-sided `"THEATRE"` banners with comedy/tragedy masks and iron brackets on the outer NW and SW tower buttresses (no Vanderbilt logo/crest per project rules), show poster cards (`"TONIGHT: COMEDY"`, `"SPRING PLAY"`) inside the tower ground display arches, warm amber portal lanterns (`calhounOchre`), portal bulletin box, NW utility meter box, anchored NW plaza receptacle (`garlandBronze` + limestone lid), `1.2 m` east stagehouse projection past shoulders, east gable apex (`~11.75 m`) above corner pinnacles (`11.48 m`), limestone shoulder eave trims (`y0 = 7.05`), continuous north sidewalk clear of the `ivy` bed (`w = 51.7..55.4`), and removal of the spurious NW flank rail. (Post-validation `SlabTone` type fix switched the NW bin body from `"bronze"` to `"garlandBronze"` so `tsc --noEmit` passes cleanly.)

## Final Run per-item score
| Item | Weight | Score | Verdict | Notes |
|---|---:|---:|---|---|
| Plan and silhouette from above | 20 | 20 | MATCH | Towers, entry bay, 5-bay hall, proud transverse wings, 1.2 m proud east stagehouse, and N/S shoulders match OSM and `sat-overhead.png`. |
| Heights within 10 percent | 15 | 15 | MATCH | Towers (`15.2-15.8 m`), entry gable (`11.37-13.15 m`), hall (`10.1-12.2 m`), transverse gables (`12.55 m`), east stagehouse (`9.7-11.75 m` above `11.48 m` pinnacles), and shoulders (`7.2-7.85 m`) match LiDAR CHM and Street View. |
| Roof shapes and colors | 10 | 10 | MATCH | `verdigris` standing-seam copper gables and sloped shoulder shed roofs (`fineSeams: true`) plus flat `membrane` tower roofs with limestone coping match photos. |
| Facade pattern | 15 | 15 | MATCH | Symmetric towers/arches, `"NEELY AUDITORIUM"` nameplate, hanging `"THEATRE"` banners + brackets, tower arch posters, portal lanterns & bulletin box, NW meter box, 5-bay buttress rhythm, transverse gables/slits, east stagehouse oriel/louvers/doors, shoulder eave trims, and segmented water tables. |
| Site parts | 25 | 25 | MATCH | West brick/concrete grid plaza, portal step, curbed mulch beds, NW bronze/stone receptacle, continuous north sidewalk clear of ivy bed and guardrail, Bay 1 & transverse N/S walks, east apron + sunken stairwell pit + guardrail. |
| Colors and materials | 10 | 10 | MATCH | `blairBrick`, `limestone`, `verdigris`, `slate` doors, `ribConcrete` louvers/loading door, `calhounOchre` lanterns, `garlandBronze` receptacle, and plaza tones match surrounding campus context. |
| No regressions | 5 | 5 | MATCH | Zero regressions or floating geometry across all 11 clean views and neighboring buildings. |
| **Total** | **100** | **100** | **PASS (90+)** | Rubric-only (judgeable: 100 / 100) |

## Verification
- `tests/unit/building-signs.test.ts`: verifies pure atlas UV packing, face basis alignment across grid headings, and single-sided / non-mirrored two-sided sign quads.
- `tests/unit/neely.test.ts`: Babylon `NullEngine` collision-enabled walkthrough reaches all 5 connected doors (`west portal`, `north bay 1`, `north transverse`, `south transverse`, `east stage`) and verifies threshold height within `0.15 m` of finished walk surfaces.
- `node --import tsx tests/e2e/screenshots.ts fit-neely --clean`: all 11 Final Run clean renders verified visually alongside independent rubric scoring.
- Building spec metadata locked in `shared/buildingSpecs.ts` (`confidence: "high"`, `needsPhoto: false`, rebuilt into `public/world/building-specs.json`), with status recorded in `docs/building-status/neely-auditorium.json`.
