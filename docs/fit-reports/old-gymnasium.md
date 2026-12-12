# Historic Old Gym fit

The exterior fit covers OSM `way/544597264`. The 58.5° grid follows the two long walls, and fixed elevations are relative to the lowest baked footprint vertex at about −4.79 m in game coordinates. The central roof deck is 11.90 m above that datum and the east turret is 22.20 m including its finial. The ground-level approaches place the upper door thresholds at 1.78 m. Stair heights and ramp slopes are fitted to the baked terrain.

The measured elevations establish the low wall cornices, window spacing, and the form of the flared turret roofs. Current aerial imagery shows the pale center roof deck, slate skirts, ten dormers, and the southwest terrace. Ready floor plans locate the doors and site connections. The southeast long wall has four windows in current Street View. The 1970 HABS report describes it as blank after an earlier renovation, so the current photos determine the modeled window layout. [HABS survey TN-11](https://www.loc.gov/item/tn0041/), [November 2023 northeast photograph](https://commons.wikimedia.org/wiki/File:Old_Gymnasium_at_Vanderbilt_University.jpg), [2021 lawn photograph](https://www.loc.gov/item/2021756877/), [February 2025 southeast Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=36.148239,-86.80429&heading=300&pitch=10&fov=90)

The local reference index, text-only plan observations, and pre-fit renders are in `data/reference/old-gymnasium/`. The `fit-old-gym` camera group covers the four faces, roof, two obliques, and entrance approaches. Tree canopy obscures parts of the approaches. The aerial imagery has no displayed capture date.

## Independent photo review

| Item | Possible | Round 1 | Round 2 | Round 3 |
|---|---:|---:|---:|---:|
| Plan and silhouette | 20 | 18.50 | 18.50 | 18.50 |
| Heights | 15 | 14.00 | 14.00 | 14.00 |
| Roof shapes and colors | 10 | 8.00 | 8.90 | 9.25 |
| Facade | 15 | 8.75 | 11.10 | 13.05 |
| Site | 25 | 13.70 | 20.45 | 21.35 |
| Colors and materials | 10 | 7.50 | 8.40 | 8.55 |
| No regressions | 5 | 5.00 | 5.00 | 5.00 |
| Total | 100 | 75.45 | 86.35 | 89.70 |

The reviews used all 100 points. The six site checks were weighted equally. They covered the northeast fork and paving, northeast stair and door landing, east ramp and door, southwest terrace and door, northwest terrace stair and parking join, and southwest lawn join and lower stair. Round 2 added the east ramp and angled door, rear lawn connection, rear hood and planters, pilasters, and the wheel window spokes. Round 3 added the missing northeast sash, visible northwest basement lights, deeper pale rakes, roof vents, the mulch island, and the circular paving inset.

The third review reached 89.70/100 against the 90-point target, so `needsPhoto` remains enabled. The main gap is the separate southwest tower doorway at the low level and its short stair. The floor plan and elevated views show its location, while screening and foliage obscure the stair count and threshold. A lawn-level view with the door, the full stair, and the path in the same frame would establish the missing grade detail.

## In-game verification

With collisions enabled, the player walked from the existing sidewalks to the northeast stair, the east ramp, and the southwest terrace by both the lawn connector and the lower parking-side stair. All four routes reached their door landings at the fitted elevation. The three doors are registered to Historic Old Gym and display “Interior coming soon.” Entry and exit require a playable interior.

The 12 clean and 12 normal screenshots were regenerated. Trees obscure parts of the northeast facade and the rear awning in the normal views. All 1,117 building meshes, all 696 unit tests, and the production build passed. Frame rate requires the laptop check.
