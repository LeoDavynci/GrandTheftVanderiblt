# Undergraduate Admissions and Financial Aid fit

Vanderbilt facility 42 covers OSM `way/544413718`, immediately southwest of Old Gym. The 58.5° fit grid follows the long walls and the shared plaza. The building uses its own baked terrain datum at approximately −6.29 m in world coordinates. The main, West End, and lawn ridges are 15.46 m, 14.66 m, and 14.36 m above that datum, respectively. These heights come from the classified LiDAR surface. Sash sizes, turret trims, and the exact terrace edges are fitted estimates.

The four Ready levels establish the angled bay walls, the northeast glazed entrance and round plaza, and the two doors onto the lawn terrace. The modeled public doors all meet the floor-two exterior level. The plaza and its parking-side stair continue into the prior Old Gym fit. The office datum is 1.495 m lower, so the shared landing is 3.275 m above the office datum and 1.78 m above Old Gym’s.

Public imagery shows the paired roof projections, red brick, gray slate, pale sash surrounds, and the double-ring opening above the main entrance. Summer foliage obscures much of the West End elevation. The February 2025 panorama shows the stone retaining edge and some sash openings through gaps in the trees. The lower service doorway locations are apparent on the plans, while their external step counts and ground joins are obscured. Private plan notes and public reference links are indexed in `data/reference/financial-aid-office/`. [Vanderbilt’s office photograph](https://www.vanderbilt.edu/financialaid/about-our-office/), [Vanderbilt Facilities report](https://www.vanderbilt.edu/facilities/wp-content/uploads/sites/20/2025/05/2024-Facility-Report-Final-1.pdf#page=54)

## Independent photo review

| Item | Possible | Round 1 | Round 2 | Round 3 |
|---|---:|---:|---:|---:|
| Plan and silhouette | 20 | 18.75 | 18.75 | 18.95 |
| Heights | 15 | 14.50 | 14.50 | 14.15 |
| Roof shapes and colors | 10 | 7.90 | 8.65 | 9.10 |
| Facade | 15 | 10.40 | 11.40 | 12.55 |
| Site | 20.83 | 12.70 | 16.60 | 18.80 |
| Colors and materials | 10 | 7.40 | 8.15 | 8.65 |
| No regressions | 5 | 4.50 | 4.75 | 5.00 |
| Total | 95.83 | 76.15 | 82.80 | 87.20 |

The same six equally weighted site checks cover the shared plaza and parking stair, northeast portal and landing, lawn terrace and its two doors, the angled-bay connection, the lower service approach, and the West End retaining edge. The lower service approach was excluded from the judgeable total because its grade is obscured. The normalized scores were 79.46, 86.40, and 90.99 out of 100. Round 2 added the West End retaining wall and green glazed entry, and corrected the lawn wing roof orientation. Round 3 widened the path around the angled bay, extended the entrance paving to its adjoining walls, and added soffits and stone courses.

The third review cleared the visual target, and the Financial Aid specification now has `needsPhoto` set to false. The main entrance jamb depth and paving seam at the Old Gym join remain estimates. The lower service approach needs a ground-level view that shows the door sill, stair or apron, and the adjacent grade together.

## In-game verification

The collision-enabled player walked to the northeast door from the lower parking sidewalk and from the shared Old Gym path. From the campus lawn sidewalk, the player reached both terrace doors and also continued around the widened southeast bay to the shared plaza. All three doors are registered to Admissions and Financial Aid and display “Interior coming soon.” A playable interior is required to verify entry and return.

All 11 clean and 11 normal views were regenerated. The production build, 696 unit tests, and validation of 1,117 building meshes passed. Frame rate needs the separate laptop check.
