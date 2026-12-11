# FirstBank Stadium complex fit report (round 3)

Buildings: FirstBank Stadium (`way/187083441`), former Parmer Field House site / NE gatehouse (`way/544597255`), and the east stadium support annex (`way/840679510`).
Grid: `9.2` (`shared/fitStadium.ts`) for the main stadium complex and east annex; `50.7` (`shared/campusFitsAthletics.ts`) for `way/544597255`.
Scale: building-fit rubric (`.agents/skills/building-fit/rubric.md`), 100 points across all three rounds: Plan 20, Heights 15, Roof shapes and colors 10, Facade 15, Site parts 25 (10 items at 2.5 points each), Colors and materials 10, No regressions 5.
Scorer: rubric-only (`tools/fit/score.ts` does not exist in this repository).
Judgeable denominator: 100 / 100 (all 7 categories and 10 site items are visible across the active references and LiDAR; `sv-south-jessneely-2022-superseded.png` excluded as superseded).

## Total: 88.0 / 100 after three rounds (round 1: 70.1, round 2: 83.9)

Per the three-round stopping rule in the building-fit workflow, iteration stopped after Round 3 (2.0 points below the 90/100 bar), and `needsPhoto` remains `true` on `STADIUM_IDS` until an optional fourth polish pass clears 90.

| Rubric category | Max | Round 1 | Round 2 | Round 3 | Verdict |
| --- | ---: | ---: | ---: | ---: | --- |
| Plan and silhouette from above | 20 | 14.5 | 17.0 | 17.8 | CLOSE |
| Heights within 10 percent | 15 | 10.5 | 13.0 | 13.5 | CLOSE |
| Roof shapes and colors | 10 | 6.5 | 7.8 | 8.3 | CLOSE |
| Facade | 15 | 9.5 | 11.8 | 12.8 | CLOSE |
| Site parts | 25 | 17.1 | 21.1 | 22.0 | CLOSE |
| Colors and materials | 10 | 7.0 | 8.2 | 8.6 | CLOSE |
| No regressions | 5 | 5.0 | 5.0 | 5.0 | MATCH |
| Total | 100 | 70.1 | 83.9 | 88.0 | FAIL (< 90) |

## References and LiDAR findings

- Aerial and 3D globe captures (`2026`, Vexcel Imaging): `data/reference/stadium/gmaps-top.png`, `gmaps-3d-sse.png`, `gmaps-3d-wsw.png`, `gmaps-3d-nw.png`, `gmaps-3d-ene.png`, plus local NE oblique `main-athletics-google-maps-3d.jpg`.
- Street View and public photography: `sv-north-huber.png` (`255 26th Ave S`, Jan 2025), `sv-ne-kensington.png` (Kensington lane, Jan 2025), `sv-west-natchez.png` (`198 Natchez Trace`, Dec 2022, corroborated by 2026 3D), and `Vanderbilt_Stadium_in_Nashville,_TN.jpg` (~2024 elevated SE oblique).
- Superseded reference: `sv-south-jessneely-2022-superseded.png` (Dec 2022 Street View showing demolished brick ticket booths and open south rakers; excluded from scoring).
- 2022 USGS LiDAR (`data/lidar/out/building-heights.json`):
  - `way/544597255`: listed at `1.7 m` inside `openFootprints` (historic 1922 Parmer Field House was demolished in Jan 2022; 2025/2026 imagery confirms an open paved court with a compact 1-story NE gatehouse pavilion).
  - `way/840679510`: `9.4 m` (`8.8 m` modeled flat eave, within `6.4%`).
  - `way/187083441`: `9.3 m` (pre-2025 construction-era CHM mean); completed Huber Center (`22.8 m`), South End Zone (`21.8 m`), Press Box (`30.0-31.4 m`), and twin elevator towers (`35.5-37.3 m`) were proportioned against 2026 3D obliques and adjacent LiDAR landmarks (`Memorial Gymnasium` `18.7 m`, `Marriott` `34.9 m`, `Kensington Garage` `19.5 m`).

## Improvements across rounds

- Replaced the obsolete 2-story hip-roofed Parmer brick building (`way/544597255`) with the open `cobble2` NE paved court and a compact `4.5 m` limestone/white NE gatehouse pavilion, preserving a valid entrance record.
- Rebuilt Huber Center (`-30.4 deg` grid turn): corrected north plaza left-right orientation (6.0 m east entry stair with rails on the east beside the dark stone wall, 3 wood-capped center bench tiers, 3 mulch-topped west concrete planters), raised the cantilevered 3-tier curtain wall to `17.6 m`, set back the `stadiumFrosted` upper practice-gym box (`17.8-22.8 m`), kept tan/frosted/charcoal east cladding, paved wide Kensington `cobble2` and mulch borders, and converted the Gate 1 ground enclosure to a 35-picket open iron fence with top bridge rails.
- Rebuilt the 2025 South End Zone (`Vandy United`): tapered overhanging white fascia (`19.8-21.8 m`) with flush `19.3-19.8 m` dark collar so all 3 continuous curtain-wall tiers render without canopy corner culling; added horizontal spandrels, recessed ground-floor colonnade with limestone piers, centered and SE concourse doors + stairs, mulch-capped Jess Neely retaining beds, a 2-story glazed SW `9.0 m` cream podium + inboard `21.8 m` gold-accented suite wing, and field-facing club balconies visible above lightened South Bowl risers (`southTop: 12.8 m`).
- Eliminated Dudley Field z-fighting and ground-cover bleed by exporting `isRemovedGroundArea` (`src/world/groundCover.ts`) for runtime path/grass filtering, placing abutting 5-yard turf/endzone bands in `roofs` at `+0.60 m` above `facadeGrade` perimeter aprons, and keeping field markings in `roofs.detail`.
- Merged `way/840679510` into a seamless L-shaped `brick_divinity_small` volume (`8.8 m` eave), connected its paved walk north toward the Parmer court, and cleared procedural trees out of Dudley Field, the South End Zone, the East Annex apron, and the Kensington paver drive (`src/core/config.ts`).

## Site parts breakdown (10 items, 2.5 points each = 22.00 / 25.0)

| # | Site item (doors, approaches, and walkable joins) | R1 | R2 | R3 | Round 3 verdict and notes |
| --- | --- | ---: | ---: | ---: | --- |
| 1 | Huber North paver plaza and 26th Ave S join | 1.9 | 2.2 | 2.20 | CLOSE. Wide `promenade` plaza links 26th Ave S, Gate 1, and Kensington continuously; 26th Ave S foreground curb seam shows minor zig-zagging. |
| 2 | Huber North entrance stair, wood bench tiers, and 3-tier planters | 0.7 | 2.1 | 2.15 | CLOSE. East `6.0 m` stair (`+2.0 m` rise, `bare: true` rails), `+1.65 m` landing, 3 wood-capped benches, and 3 mulch-topped west planters match order; lowest stair treads clip sloped plaza slightly and planters sit lower than `sv-north-huber.png`. |
| 3 | Huber North cantilevered wood soffit, steel columns, and recessed lobby | 2.0 | 2.3 | 2.35 | CLOSE. Timber soffit (`5.4-5.7 m`), iron piers, dark stone north wall with horizontal trim bands, and storefront door align cleanly. |
| 4 | Gate 1 NW elevated concourse bridge, supports, and ground fence | 1.8 | 1.9 | 2.20 | CLOSE. Elevated deck, twin steel supports, and 35-picket open iron fence read well; bridge top rails use `turn: -24.5` instead of `50.8 deg` deck axis. |
| 5 | Kensington lane, Huber east sidewalk, and Parmer court paving | 1.0 | 1.7 | 1.80 | CLOSE. Wide `cobble2` court and playable NE gatehouse door match well; Huber east `patio` walk (`53.8..56.0`) and `mulch` border (`56.0..58.0`) are swapped relative to `sv-ne-kensington.png` with base z-fighting flecks, plus a left-edge asphalt/grass strip and missing 4 lane bollards. |
| 6 | West Natchez Trace brick piers, kneewall, iron fence, and Gate G portal | 1.7 | 2.3 | 2.35 | CLOSE. All 4 fence spans clipped around twin towers and Gate G, red brick + stone caps, sidewalk apron, and working Gate G portal (`KeyE` field travel). |
| 7 | West Grandstand steel X-bracing, raker columns, and concrete soffit | 2.2 | 2.3 | 2.35 | CLOSE. Two-tier steel cross-bracing, rakers, and sloped underside frame Gate G accurately; smooth soffit omits ribbed tread undersides. |
| 8 | East Grandstand concrete raker bents and East Annex perimeter walk | 1.9 | 2.1 | 2.15 | CLOSE. Radial V-rakers, 6 light poles, continuous walk with bollards past `way/840679510` glazed door; minor dirt/grass fringe along Hawkins Field edge. |
| 9 | South End Zone Jess Neely plaza, entrance steps, and terrace transitions | 1.5 | 1.8 | 2.00 | CLOSE. Broad `patio` plaza, mulch-capped limestone beds, center stair, and SE stair + storefront door all join walkably; misses Jess Neely street-to-plaza stepped curb terrace and shows a grass/path strip along Jess Neely Dr. |
| 10 | Dudley Field turf, apron ring, markings, goalposts, and North patio | 2.4 | 2.4 | 2.45 | MATCH. Alternating 5-yard stripes, muted gold endzones (updated post-validation to green with gold-on-black VANDERBILT lettering, midfield Block V, and sideline 10-50 yard numbers with directional arrows at owner request), white lines/hashes with zero z-fighting, yellow goalposts, playable sideline return tunnel door, and stepped North field club patio. |

## Obscured and unverified angles

- `sv-south-jessneely-2022-superseded.png` was excluded as superseded by 2025/2026 South End Zone construction.
- South End Zone Jess Neely street-level colonnade doors/muntins and foreground plaza steps lack a post-2025 Street View panorama and were judged from elevated 2026 3D (`gmaps-3d-sse.png`, `gmaps-top.png`).
- East Stadium Annex (`way/840679510`) eye-level east door trim and lower Hawkins Field concourse join are shadowed behind Memorial Gym in `gmaps-3d-ene.png` and lack a ground photo inside Hawkins Field.

## Ranked remaining fixes (to clear 90 in an optional fourth round)

1. Skew South End Zone outer south wall/canopy (~8-10 deg clockwise to align with Jess Neely Dr), pull `SW_PAVILION` ~4 m inward/north with a `slate`/`patio` roof instead of `stadiumWhite`, and split `addSouthBowl` cleanly into a straight south bank plus radial SE block to remove the `t=0.62` crease (`+1.1 to +1.4 pts`).
2. Swap Huber east `mulch` (`53.8..56.0`) and `patio` walk (`56.0..58.5`), widen `cobble2` (`58.5..73.0`) over Kensington Garage's edge with ground-cover suppression, and add 4 dark lane bollards (`+0.7 to +0.8 pts`).
3. Extend South Plaza to Jess Neely Dr with a `0.6 m` limestone retaining curb step along `u=-656..-652`, widen the center stair (`10 -> 18 m`), brighten spandrels from `"patio"` to `"stadiumWhite"`, and lighten the `-643.5` ground concourse (`+0.7 to +0.9 pts`).
4. Raise the 3 Huber west planters (`+0.35 m`), clear the bottom 3 Huber stair treads off the sloped `promenade` edge, and align Gate 1 bridge top rail slabs along `GATE1_A..B` (`50.8 deg` instead of `-24.5 deg`) (`+0.5 to +0.6 pts`).
5. Pull Huber's upper white roof edge north (`d0: 5.5 -> 1.5`) with small `slate` mechanical boxes, lower `eastPoleTop` (`39.7 -> 35.5 m`), add dark fascia + bay glass to `way/544597255`, and add an east walk edge curb (`+0.5 to +0.6 pts`).

## Verification checks (reported separately from the photo score)

- Spec generation (`node --import tsx tools/build/specs.ts`): 1117/1117 specs built, `missingSpec: []`.
- Mesh validator (`npm run validate:buildings`): `1117/1117` valid meshes (`844` fitted, `273` footprint fallback), `963,939` building triangles across all chunks, `1117/1117` buildings with entrances (`1203` doors on baked terrain).
- Unit tests (`npm test`): `107/107` files passed, `672/672` tests passed (including `4/4` in `tests/unit/stadium-fit.test.ts`).
- Production build (`npm run build`): `tsc --noEmit && vite build` passed.
- Headless Chromium collision walkthrough (`walk_stadium.ts`, prop collisions enabled, zero page errors):
  - Huber North Lobby (`26th Ave S plaza -> stair -> door`): `minDist=0.85 m`, prompt `"Interior coming soon"`, `ok=true`.
  - West Gate G (`Natchez Trace sidewalk -> apron -> Gate G storefront -> KeyE Dudley Field -> midfield/endzone walk -> Return tunnel -> KeyE Gate G`): `minDist=0.99 m`, prompt `"Enter FirstBank Stadium (Dudley Field)"`, enter landing offset `0.00 m`, midfield `minD=0.27 m`, north endzone `minD=0.24 m`, return door `minD=0.88 m`, exit landing offset `0.00 m`.
  - South End Zone Plaza (`Jess Neely Dr -> steps -> South storefront`): `minDist=0.94 m`, prompt `"Interior coming soon"`, `ok=true`.
  - South End Zone SE Concourse (`Jess Neely Plaza -> SE steps -> SE storefront`): `minDist=0.94 m`, prompt `"Interior coming soon"`, `ok=true`.
  - Former Parmer NE Gatehouse (`open court -> East glazed door`): `minDist=0.84 m`, prompt `"Interior coming soon"`, `ok=true`.
  - East Stadium Annex `way/840679510` (`Hawkins walk -> glazed door`): `minDist=1.12 m`, prompt `"Interior coming soon"`, `ok=true`.
- Normal-render inspection (`fit-stadium-*.png`): zero trees, streetlamps, bikes, or props obstruct any of the six door approaches or Dudley Field sightlines.
- Frame rate: software WebGL in headless Chromium ran around `10-23 fps`; run the manual laptop check near FirstBank Stadium to verify real hardware FPS against the 60 fps target / 30 fps floor.
