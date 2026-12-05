# 25th Avenue Staff Garage exterior fit

The garage just north of Highland Quad is OpenStreetMap way/511889986. The fit replaces the automatic LiDAR massing with an open-deck exterior, a stepped east wing, four flat-capped stair and elevator cores, and recessed brick vehicle entries. The Chaffin-side glass door opens the game's generic lobby.

## Reference measurements

The OpenStreetMap footprint establishes the plan on the 6.5° building grid. The main deck is 31.55 m above the lowest baked footprint vertex and the visible core tops reach 36.1–40.55 m. The USGS surface records four alternating inclines on the exposed roof parking deck. The fit uses those inclines, with estimated parking stripes, dividers and light poles.

The March 2026 Street View from Chaffin shows the lower brick base, the glazed tower, its glass doors and canopy, and the neighboring vehicle portal. February 2025 Street View shows the 25th Avenue steps and grille. January 2025 Street View and the university entrance photo show the concrete lintel below the brick on Highland Avenue. January 2023 Street View shows the two east-facing building planes. Google Earth's 3D view confirms the open top deck and rooftop circulation strips. Its capture date is unavailable. The east base is partly obscured by trees. Portal lettering and hardware, rail and grille spacing, and precise roof striping are estimates. The source index is in the ignored local archive at `data/reference/25th-avenue-garage/INDEX.md`.

- [South Street View, March 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=36.141299,-86.805907&heading=9&pitch=9&fov=92)
- [25th Avenue Street View, February 2025](https://www.google.com/maps/@?api=1&map_action=pano&pano=AbL55mFDW5lPImPdY81cYA&heading=87&pitch=9&fov=85)
- [Highland Avenue entrance photo](https://www.vanderbilt.edu/dialogue-vanderbilt/free-speech-summit/directions-parking-information/)
- [Google Earth roof and south elevation](https://earth.google.com/web/@36.142045,-86.80596,173a,330d,35y,26h,58t,0r)

## Visual review

Independent comparison used the building-fit rubric and the same six visible site items each round. All 100 rubric points were judgeable. There is no automated silhouette or façade-edge score.

| Criterion | First fit | Site pass | Final |
| --- | ---: | ---: | ---: |
| Plan and silhouette | 19.5/20 | 19.5/20 | 19.5/20 |
| Heights | 15/15 | 15/15 | 15/15 |
| Roof | 8.75/10 | 8.75/10 | 8.75/10 |
| Façade | 13.5/15 | 13.5/15 | 14/15 |
| Site | 18.17/25 | 22.42/25 | 22.77/25 |
| Materials | 8.25/10 | 8.25/10 | 8.25/10 |
| Regressions | 5/5 | 5/5 | 5/5 |
| **Total** | **88.17** | **92.42** | **93.27** |

The site items cover the Chaffin sidewalk connection, south lobby and canopy, south vehicle portal, west driveway, west stair and grille, and north driveway. The site pass added the west steps and recessed grilles, continued the south driveway to its recess, and enlarged the north lintel. The final pass exposed the full concrete lintel below the projecting brickwork. Sparse roof markings and simplified portal hardware remain the most visible estimates.

## In-game checks

- The baked spec comparison changed only way/511889986. Its generated mesh uses 5,065 triangles, down from 6,126, including the old model's roof detail. The game batches the new geometry with the existing building meshes.
- The collision-enabled run started on the mapped Chaffin sidewalk, reached the south door, verified the garage's **B** prompt, entered the lobby and returned to the same exterior landing. The west stair run reached its landing from the 25th Avenue sidewalk and walked back down.
- All 1,117 campus building meshes and all 334 unit tests passed. The production build passed with the existing Vite bundle-size warning.
- The `fit-garage25` camera set covers four elevations, two obliques, overhead and entrance close-ups. Frame rate requires a real-device check.
