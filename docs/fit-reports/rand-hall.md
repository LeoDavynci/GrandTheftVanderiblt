# Rand Hall

The refit uses OSM way 1465205768 for the plan and the existing USGS LiDAR fit for major roof heights. Google Maps satellite and globe views captured December 4, 2026 show the pale roof, dark roof sections, two skylights, Fleming Yard terrace and paved service court. Google Maps did not display a capture date for those views. The June 2019 Street View from the service court helps identify the brick and glazing. Its dumpsters and the tree cover in the globe views obscure lower walls and entrances. The private capture index is in `data/reference/rand/index.md`.

The fit adds glazed bands, a raised terrace with two end stairs, an apron and transverse lawn stair, and service-court paving. Landing heights use the baked terrain. The fitted doorway, glass proportions, skylight dimensions, stair dimensions and roof details are estimates. The game camera presets cover the roof plan, two obliques, the Fleming Yard approach and the June 2019 service angle.

## Independent visual review

| Round | Judgeable points | Normalized |
| --- | --- | --- |
| 1 | 70.5/95 | 74.2/100 |
| 2 | 78/95 | 82.1/100 |
| 3 | 81.5/95 | 85.8/100 |

The fitted door placement accounts for five unjudgeable points in each round. Round 2 added continuous glazing, the terrace wall cap and the transverse stair. Round 3 extended the pale gabled connector, reoriented the skylight pair, adjusted the brick tone and filled in the service court and lawn stair approaches.


Round 3 scored 18/20 for plan, 13/15 for heights, 8.5/10 for roofs, 11/15 for facade, 18.5/20 for judgeable site details, 8/10 for materials and 4.5/5 for regressions. The remaining mismatches are the service-side glazing and footing, incomplete paving against the inset wall, simplified roof equipment and a small exposed gable face. The score is rubric-only. Rand remains flagged for photo review after three rounds, below the 90/100 pass bar.

## Technical checks

Spec regeneration, all 273 unit tests, and the production build passed. Campus geometry validation passed for all 1,117 building meshes and found at least one entrance for each. Clean and normal in-game views were regenerated after the final edit.

In Chromium with prop collision enabled, the player walked from the campus sidewalk up both end stairs, reached the terrace, saw the Rand Hall interaction prompt, and completed an enter-and-exit cycle from each approach. The player also walked from the lawn up the transverse stairs onto the lower apron. The overhead view shows the service recess open. Laptop frame rate remains unmeasured.

## Fleming Yard patio follow-up

The March 2026 Google Street View panoramas show the main glazed entrance above the broad south stair, two staggered brick ramp walls, the pale horizontal band below the upper glazing and a separate concrete stair toward Fleming Yard. The update moves the playable door to the south landing, shapes the two ramp walls and steps, and uses a gray aggregate tone for the apron and landings. It clears generated shrubs from the upper deck.

The east oblique and close overhead corroborate the patio outline. The Street View camera presets use the actual panorama positions and approximate eye height and framing. The imagery establishes the arrangement and materials. Ramp slope, exact step dimensions and threshold heights are fitted to the game terrain.

The follow-up passed all 274 unit tests, the production build, and validation of all 1,117 building meshes. With prop collisions enabled, the Chromium walkthrough reached the upper patio via the ramp and the broad apron stair, and reached the apron via the concrete lawn stair. The player used both end stairs, saw the Rand Hall prompt at the relocated entrance, and entered and returned outside from both approaches.

## Concrete around Rand

The June 2019 service panorama shows light concrete beside the loading walls and a darker paved drive. The new terrain-following surface fills the service court to the modeled walls. It also covers the gaps between Rand's dining wing and the campus sidewalks, using the existing path network and satellite view to estimate the limits outside the panorama. Inside the service court, the fitted surface replaces the overlapping render of the short loading spur.

Ground-level and overhead captures show the concrete reaching the service walls and joining the dining-side sidewalks. In Chromium with prop collisions enabled, the player walked from the service access road across the drive and onto the concrete pad, and from the dining-side sidewalk onto the new concrete strip. All 274 unit tests, the production build and validation of all 1,117 building meshes passed.

## North seating terrace and Fleming Yard deck

The September 2013 Street View at the north corner shows brick steps, dark handrails, a raised tree planter and the concrete terrace by Rand. The current fit uses those ground-level views for the terrace approach and Vanderbilt's 2019 renovation photographs for the dark board decking, planting break and colorful café seating. The [Vanderbilt engineering photo story](https://engineering.vanderbilt.edu/2019/09/11/engineering-professor-students-dive-into-fleming-yard-renovation/) records the change to recycled decking and accessible routes. The [university event-space brochure](https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/151/2023/05/19201538/EAV-Event-Spaces.pdf#page=16) provides a wider view of the seating area against the building.

The deck retains a break around the existing tree recorded in the game terrain data. Its footprint, ramp slope and furniture locations are inferred from the photos and fitted to the model's terrain and sidewalk. The reconstruction uses original geometry for all site parts and furniture.

With prop collisions enabled in Chromium, the player reached the terrace from the campus sidewalk via the brick stair and crossed onto the deck. The player also reached the deck directly via the ramp. All 274 unit tests, the production build and validation of all 1,117 building meshes passed.
