# Fit report: Blair School of Music (way/256716167) and Martha Rivers Ingram Center (way/256716252)

History: Blair R1 78/100 (74/95), R2 88.5/100, R3 94.7/100. Ingram R1 73/100 (69/95), R2 81.5/100, R3 88.5/100.

Round: 3 of 3. Blair passes. Ingram stops 1.5 points short of the bar after the third full round.
Validator: a fresh read-only agent per building per round, no source edits, same rubric and site item lists every round.
Scale: rubric-only score out of 100. `tools/fit/score.ts` does not exist, so no automated silhouette or edge score was run.
References: 27 private files in `data/reference/blair/` (indexed in its README): 9 Google Earth 3D obliques and overhead (Oct 2025 imagery),
6 Earth close views, and 12 Street View stills (Jan and Feb 2025, one Jun 2019). No floor plans were used.

## Scores

| Category | Max | Blair R1 | R2 | R3 | Ingram R1 | R2 | R3 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Plan and silhouette | 20 | 16 | 18 | 19 | 18 | 18 | 19 |
| Heights within 10% | 15 | 14 | 15 | 15 | 15 | 15 | 15 |
| Roof shapes and colors | 10 | 6 | 8 | 9 | 6 | 8 | 8.5 |
| Facade | 15 | 12 | 13 | 14 | 10 | 11 | 13 |
| Site parts | 25 | 18 | 21.5 | 23.7 | 15 | 18.5 | 21.5 |
| Colors and materials | 10 | 8 | 8 | 9 | 5 | 6 | 6.5 |
| No regressions | 5 | n/a | 5 | 5 | n/a | 5 | 5 |
| Total | 100 | 74/95 | 88.5 | 94.7 | 69/95 | 81.5 | 88.5 |

Site items (fixed list, 25 points split evenly):
- Blair: S1 north plaza paving and planters 3.5, S2 plaza entrance and walk 3.5, S3 west entrance 4.17, S4 25th Ave parking court wall 4.17, S5 open courts 4.17, S6 grade at the south and west walls 4.17.
- Ingram: S1 lobby base course at the north walk 5, S2 plaza lobby door and steps approach 4, S3 east door and landing 4.5, S4 metal roof edge over the fascia 4, S5 east parking and service walls at grade 4.

## What was built

All of it is in `shared/fitBlair.ts`, on one grid (7.6 deg) shared by both records.
- **Datums.** Blair's baseY is 3.71 m and Ingram's is 2.70 m. Every Ingram height is the Blair-datum LiDAR height plus 1.01 m, so roofs and the plaza line up across the seam.
- **Heights.** Every eave is measured from the 0.5 m LiDAR CHM and the range is in the code comments: arms 13.0, drum 18.0, 1980 building 9.5 (south front 10.0), centre block 10.5, recital box 14.0, buff box 14.0, lobby 11.0, hall 14.3 to 22.5, fly tower 28.0 (Ingram datum). Photo estimates: drum glazing head 17.2, lobby glass top 9.8 and base course 1.5, window sizes and sills.
- **Blair shell.** The 2000s west blocks wrap the curved drum. The drum uses the OSM curve, dark glazing between brick piers (12, counting the two wide end piers) and a 3 m dark louvre head. The 1980 building is tiled around two open courts (the west court is planted, the library court is mulch). The south strip on Blakemore has the raised recital box, the buff box and the low brick block at 24th Ave. There are 10 rooftop units and 3 duct runs.
- **Blair facades.** Tall slot windows with a pale precast strip on the viewer's right, and square windows with the same strip, follow each photographed face. The 1980 Blakemore front has 22 bays of two short window rows between pale piers, following the sloped lawn.
- **Ingram shell.** The glass lobby wraps three sides. The LiDAR puts its west face at w -131.4 and its east face at w -84, which differs from the OSM ring by about 2 m on each side. It has a brick base course, a curtain wall of 16 bays in three rows, and a white fascia. The silver hall roof is in three sloped tiers with dark risers and flares 2 m out over the fascia. The buff fly tower carries 3 rooftop units. Brick boxes flank the hall. The east service wing has a loading dock, canopy and three windows.
- **Site.** The north plaza is paved to the drive curb and has six brick planters, with an 11 m clear gap on the door line. Blair's plaza entrance has a glazed bay and a canopy. The west entrance has a canopy and a walk from the parking court drive. A capped 1.0 m brick wall runs along the 25th Ave parking court. The Ingram east door has a landing and a capped 1.1 m wall. There is asphalt in front of the east wing.
- **Doors.** Four fitted doors carry the right building names: Blair plaza, Blair west, Ingram plaza and Ingram east.
- **Opt-in materials.**
  - Wall kinds: `brick_blair_plain`, `brick_ingram_buff`, `glass_ingram` and `glass_ingram_plain`, in `src/core/config.ts` and `src/world/facade.ts`.
  - Tones: `blair*`, `ingramGlass` and `ingramMetal`, plus the `glassIngram` pane color.
  - Shared wall kinds are not changed.
- **Specs and views.** The old Blair LiDAR entry in `shared/campusFitsAthletics.ts` was replaced by the landmark massing in `shared/buildingSpecs.ts`. Blair now has `needsPhoto: false`; Ingram stays `true` because it did not clear 90. The `fit-blair-*` views are in `tests/e2e/views.ts`.

## Walkthrough collision check

This was a headless Chromium walk with prop collisions on. Each route started on the existing sidewalk.
| Route | Result | Min distance | Feet Y start to end | Notes |
|---|---|---|---|---|
| Childrens Way sidewalk to the Blair plaza door | PASS | 0.45 m | 3.08 to 4.31 | No stalls |
| Childrens Way steps path to the Ingram plaza door | PASS | 0.45 m | 2.74 to 4.03 | No stalls |
| 25th Ave sidewalk and parking drive to the Blair west door | PASS with a stall | 0.45 m | 2.62 to 4.69 | Pauses about 2 s at the mouth of the 1.4 m recess (OSM width), then slides in. Widening the recess to 2 m would remove it. |
| 24th Ave parking walk to the Ingram east door | PASS | 0.45 m | 3.17 to 3.49 | No stalls |

Every door shows "Interior coming soon", as expected, because neither building has an interior. Entry and exit could not be tested for the same reason.

## Checks

- `npm run validate:buildings`: 1117/1117 valid meshes, 1117/1117 buildings with entrances.
- `npm run build`: passes.
- `npm test`: 721/723 pass. The two failures are 5 s timeouts in the Alumni Hall elevator test and the Kissam stair test. Both also fail on the unmodified base commit under the same machine load, and both pass when run on their own.

## Remaining estimates (from the round 3 validators)

- **Ingram.**
  - Shaded north glass reads about 0.34 against 0.51 in the photo (about 2 points).
  - The hall sides are sloped metal skirts in the photos but vertical walls here (about 2.5 points). The LiDAR shows a straight drop, so they were left vertical.
  - Fascia 1.2 m to 1.4 m (1 point).
  - The dock canopy should be light metal (1 point).
  - The roof edge flare should be one smooth plane with splayed ends (1 point).
  - Pave the east lot continuously, w -77.7 to -61 (1 point).
  - The north planter wall should be about 20 m long (1 point).
- **Blair.**
  - West court about 12 x 18 m instead of 9 x 13 m (1 point).
  - Low-roof duct run 30 m long (1 point).
  - South front bays about 1.6 m (1 point, low confidence).
  - Brick slightly less orange (1 point).
  - North planter wall 17 m long (0.7 point).
  - Pave the lawn wedge at the plaza curb (0.7 point).
- **Unverified.**
  - Trees hide the door positions in the north plaza in every view.
  - Only the Earth mesh shows the Ingram east door.
  - Trees hide the south wall east of the 1980 window wall.
- **Captures that would help.** Leaf-off ground photos from inside the plaza (facing south and facing east), from the east lot (facing west), and from Blakemore at 24th.
- **Capture harness.** The first bird view (`fit-blair-bird-s`) can shoot before Ingram's chunk streams in. The top view was moved after the birds for that reason.

Floor plans were skipped at the user's request, so there is no `plans.md`.
