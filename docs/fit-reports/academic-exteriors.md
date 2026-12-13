# Replace four landmark footprints and refine nine academic exteriors

This branch replaces four footprint-only landmarks and two automatic LiDAR models, and updates seven existing fits. Rand Hall and all interiors are unchanged. All 126 landmark records now have massing, but 45 still need photo review.

Those counts describe the initial academic and landmark passes. See [Campus site updates](campus-sites.md) for the later residence refinements, 23 additional exterior fits, and two confirmed demolitions excluded from the playable map.

## Four new models

![Ingram Center and Langford above, Scarritt-Bennett and Vaughn Home below](../images/landmark-meshes.jpg)

This is a geometry preview, not a game screenshot. It omits terrain, neighboring buildings, facade textures and props, so it shows the below-grade foundations and omits texture-based windows.

| Landmark | Changes and evidence | Still unverified |
| --- | --- | --- |
| Martha River Ingram Center for the Performing Arts | Fit three sloping roof sections and a 25.4 m stage tower with plant up to 27.1 m. Use Blair's 7.3 degree grid and the shared approach from Children's Way. The hall datum is 1.01 m lower. | The shell curvature is approximated with planes. The entrance position and glazing need street confirmation. |
| Langford Auditorium | Separate the north plaza entrance and low rear volumes from the research building above. Keep the LiDAR roof breaks at 54.1, 65.1 and 73.6 m and the ten fan openings visible overhead. | Lobby bay, wall materials, floor count and equipment details. The adjoining Light Hall record is unchanged. |
| Scarritt-Bennett Center | Rebuild the connected wings around the open lawns, including a 33.4 m tower, stone elevations, paired windows and two raised links over mapped walks. | Bay spacing, link clearances, entrance locations and tower ornament. The links have flat soffits rather than detailed vaults. |
| Vaughn Home | Add the cross gable, openwork screen, three-window bay, covered porch, rail and approach from the drive. Enable photo review on the previously unflagged fallback. | Trees obscure the rear. The porch and roof finish use a 2023 view predating the 2026 roof work. |

## Branch verification

- Regenerated specs and compared every record with `main`: exactly 13 changed. None were cleared from photo review.
- Mesh validation: 1,117 valid meshes, 850 fitted records, 267 footprint fallbacks, 1,225 doors. The 1,117,471 building triangles are across all chunks, not a frame budget measurement.
- A local Babylon NullEngine probe walked five additional approaches to matching doors plus two through routes under the Scarritt links. The final door-to-foot height differences for this batch were at most 5 cm. The probe used one building and terrain at a time, not a live campus session.
- `npm test -- --maxWorkers=1 --testTimeout=15000`: 725 tests passed. `npm run build` passed with the existing chunk-size warning.
- For visual review, use `fit-ingram-center-`, `fit-langford-`, `fit-scarritt-` and `fit-vaughn-`. The full browser screenshot sets, prop checks, independent 90/100 scoring and laptop FPS check are pending. No Ready drawings were used.

References: [Scarritt Bennett site map](https://scarrittbennett.org/wp-content/uploads/2021/03/SBC_CampusMap_2021.pdf), [historic stone and landscape](https://www.tclf.org/scarritt-bennett-center), [Vaughn House roof work](https://www.vanderbilt.edu/facilities/2026/08/31/raising-the-roof-on-history-vaughn-house-renovation-preserves-a-vanderbilt-treasure/), [VUMC plaza](https://news.vumc.org/reporter-archive/clear-path/), [Blair building history](https://www.tennessean.com/picture-gallery/entertainment/music/2014/03/14/blair-school-of-music-over-the-years/6419539/), Metro aerials, OSM outlines and USGS height grids.

## First batch: academic entrances

![Neely Auditorium above and Wilson Music below, before on the left and after on the right](../images/academic-entrances.jpg)

| Building | Exterior changes | Still estimated |
| --- | --- | --- |
| Neely Auditorium | Fit the pair of towers, transverse roof, arched bays and Alumni Lawn walk. | Sash pattern, portal and apron. |
| Blair School of Music | Fit a glazed entrance, canopy and paved route from Children's Way without extending into Ingram Hall. | Exact bay divisions and canopy projection. |
| Wilson Music Building (Belmont) | Model the north return, white frames and tall glass bays, and connect the east door to the mapped spur. | East doorway and glazing inferred from the path and street facades. |
| Stevenson Center Complex | Lift the buried west door, canopy and racks to local grade. Leave the sidewalk crossing clear and replace block rocks with limestone boulders. | Rack spacing and stone sizes. |
| Stevenson Mathematics | Shape the arcade and loggia capitals and raise both door sills to the graded apron. | Capital profiles. |
| Law School | Join the north walk, railed stair, landing and recessed door. Retain the west wing: the aerial shows the roof closing the court. | Exact door position, canopy and stair dimensions. |
| Historic Old Gym | Add the lawn-facing tower door and angled flight on the facet beside the tall sash. | Four risers based on the terrain difference, not a verified count. |
| Sarratt Student Center | Frame the recessed storefront, align the sidelights and divide the upper glazing. | Frame depths and transom heights. |
| David K. Wilson Hall | Add stone surrounds and glazed storefronts to both Curry Field vestibules. | Trim widths and depths. |

## Evidence and checks

The 2026 [Metro Nashville aerials](https://maps.nashville.gov/arcgis/rest/services/Imagery/2026Imagery_WGS84/MapServer) were checked on December 13, 2026. Flight dates were not confirmed. See also the [Belmont Boulevard photos](https://commons.wikimedia.org/wiki/Category:Belmont_University), [Blair visitor guide](https://blair.vanderbilt.edu/faq/) and prior reports for [Stevenson](stevenson.md), [Law](law-school.md), [Old Gym](old-gymnasium.md), [Wilson](wilson-hall.md) and [Fleming Yard](rand-hall.md). The construction visible around Stevenson is not modeled as a permanent replacement.

The `fit-academic-` presets cover street and oblique views. Clean renders were inspected before final trim and grade corrections. The normal browser pass was stopped for CPU usage. A local Babylon NullEngine probe walked 11 routes on the final building meshes and graded terrain, including both Mathematics and Wilson Hall doors. Each reached the correct building via `walkingDoor`. That probe excludes dynamic crowds, props and nearby building meshes. Unregistered interiors display "Interior coming soon"; no indoor round trips were tested.

At `f63a6b3`, `npm run validate:buildings` accepted 1,117 meshes and 1,224 entrances. The first batch passed 722 tests and the production build.
