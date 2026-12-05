# Highland Quad exterior fit

## Evidence

The supplied Morgan and Lewis typical floors establish their slab proportions, end projections, and 27 repeated bays. The Chaffin sheets distinguish the six-unit townhouses from the three-story flats. The Mayfield sheets establish the stepped lodge outlines and lower roof projections. The fit registers these exterior outlines to 13 OpenStreetMap records and uses the baked terrain and USGS roof returns to establish exterior elevations. The local archive keeps the plan sheets and public images outside the game's assets.

March 2026 Street View established Lewis's quad façade, Chaffin's recessed bays and exposed stairs, and Mayfield's charcoal shed roofs, concrete lintels and brick walks. February 2025 imagery shows Morgan's raised entrance terrace and retaining edge. Google Earth shows both tower roofs and the connected courts. The overhead imagery is dated October 12, 2025. Google Earth did not show an imagery date for its tilted 3D views. A 2021 student tour corroborates the glass entry and red brick piers at Lewis. [March 2026 quad Street View](https://www.google.com/maps/@?api=1&map_action=pano&pano=4ICvU4YQd9_nODRBkjnOnw&heading=151&pitch=0&fov=80) · [March 2026 Mayfield Street View](https://www.google.com/maps/@?api=1&map_action=pano&pano=ujDvXm3mZA1_JvkH89LWRA&heading=230&pitch=0&fov=85) · [February 2025 Morgan Street View](https://www.google.com/maps/@?api=1&map_action=pano&pano=HEB9E1GVju44AnX2thg6RA&heading=94&pitch=11&fov=85) · [Google Earth southwest oblique](https://earth.google.com/web/@36.14023,-86.80599,174a,390d,35y,25h,59t,0r/) · [Student tour](https://www.youtube.com/watch?v=5UTX_CYP38E&t=40s)

## Model

| Group | Fitted exterior |
| --- | --- |
| Morgan and Lewis | Eleven-story slabs, pale concrete fins and beams, red panels, recessed glazing, projecting end cores, and two housings per roof. Separate podiums and approaches follow each tower's grade. |
| Chaffin A-F | Six staggered blocks with brown brick returns, gravel roofs, recessed ground-floor bays, concrete fascia, divided windows, patios, and exposed landing details at F. |
| Mayfield A-E | Five connected groups with twenty lodge modules, stepped brick outlines, flat upper roofs and charcoal shed roofs over projecting bays. The main court retains its connected pedestrian loop and uses brick-colored paving. |

The window trim, railing profiles and small façade details are estimated from the visible reference angles. Game doors open the existing generic lobby. The plans informed only the exterior fit.

## Independent visual review

The comparison uses the same rubric and ten equally weighted site checks each round. The site checks cover doors, the principal sidewalk, threshold joins, stairs and landings, ramps and slopes, patios and courts, retaining edges, rails, covered routes, and secondary connections. Scores are normalized against visible evidence. The project has no automated silhouette or edge scoring script.

| Group | Round 1 | Round 2 | Round 3 | Final raw score |
| --- | ---: | ---: | ---: | ---: |
| Morgan | 82.3 | 87.8 | 90.0 | 90/100 |
| Lewis | 84.2 | 89.5 | 89.5 | 85/95 |
| Chaffin | 83.8 | 87.4 | 90.3 | 88/97.5 |
| Mayfield | 83.8 | 91.1 | 91.1 | 84.25/92.5 |

The first review led to clearer tower lobby glazing, Morgan's east terrace and stairs, a clear Lewis landing, visible Chaffin C and F landing edges and the D court pipe rail, and textured Mayfield walls, roofs and herringbone paving. The second review confirmed Mayfield above the 90-point threshold and identified Morgan's east ground-floor articulation and Chaffin's court recesses as the highest-priority remaining corrections.

The third review confirmed the new Morgan glazing and service bays, the narrower Chaffin doors with separate sidelights, and the continuous 3 m apron at Chaffin D. Morgan, Chaffin and Mayfield cleared the visual threshold. Lewis remains flagged for further photo fitting. Its covered slot and north stair are walkable, but the straight view through the west opening and the width of the bordering apron differ from March 2026 Street View. Morgan's remaining estimates are its west approach separation and rail finish. Chaffin's court paving curves and Mayfield's rounded southeast junction remain approximate.

The denominator excludes the obscured Lewis far-side landing and east retaining condition, Chaffin ramps without a conclusive matched view, and Mayfield stairs, retaining edges and rails obscured by trees or temporary work. The October 2025 overhead establishes the connected courts but leaves several low details hidden.

## In-game validation

- Regenerated all 1,117 specifications. A parsed comparison against the base revision finds geometry changes on exactly the 13 Highland Quad records.
- The same mesh generator used in the game accepted all 1,117 buildings across baked terrain, with 1,133 entrances campus-wide.
- All 332 unit tests and the production build passed. The build still reports the existing Vite chunk-size warning.
- A Chromium walking probe used the normal terrain, building and prop collision systems. It started from existing sidewalks, reached all 13 fitted doors, verified each building name in the **B** prompt, entered its generated lobby, exited and returned to the original landing. It also walked up and down the Morgan east and Lewis north stairs and returned to the sidewalk. The final Mayfield court walk passed after two modeled trunks were shifted into the planting strips, for 16 collision-enabled checks in total.
- The final `fit-highland` camera set includes clean comparison renders and ordinary gameplay views. Laptop frame rate requires the real-device performance check.
