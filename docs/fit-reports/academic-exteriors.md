# Refine nine academic exteriors and connect their entrances

This pass replaces two automatic LiDAR models and updates seven existing fits. It does not touch Rand Hall or add interiors.

![Neely Auditorium above and Wilson Music below, before on the left and after on the right](../images/academic-entrances.jpg)

## Changes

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

At this commit, `npm run validate:buildings` accepted 1,117 meshes and 1,224 entrances. `npm test -- --maxWorkers=1 --testTimeout=15000` passed 722 tests. `npm run build` passed with the existing large-chunk warning. No independent photo score or laptop performance result is claimed. All nine `needsPhoto` flags remain set.
