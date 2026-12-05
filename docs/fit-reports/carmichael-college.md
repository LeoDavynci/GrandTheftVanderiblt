# Carmichael College exterior fit

Carmichael College opened in 2024 between 24th Avenue South and the Admissions cottages. The game model covers the whole exterior, the West End and plaza façades, the two open courts, and their covered approaches. The lobby and café entrances use the game's generated interior. [Vanderbilt opening announcement](https://news.vanderbilt.edu/2024/06/11/opening-of-vanderbilts-oliver-c-carmichael-college-completes-12-year-west-end-neighborhood-construction/) · [Design architect](https://www.dmsas.com/project/residential-college-c/)

## Plan, roof and grades

One OpenStreetMap relation anchors the model in the 60.7-degree campus grid. The third-floor sheet puts the West End façade along the top of the drawing. Its main wall edges and south return register at about 0.092 m per pixel of the archived 1600-pixel render. The first-floor sheet supplies the two offset entries to the paved court and the branch into the lobby recess. The fifth-floor sheet locates roof setbacks and the low gallery.

| Part | Game fit |
| --- | --- |
| Overall envelope | About 70 by 82 m, including the outer Admissions pavilion |
| Lawn court | About 34 by 20 m before projections, with two covered approaches and stairs |
| Paved court | About 30 by 16 m before the gallery and gate projections |
| 24th Avenue gate | 13.2 m covered run, 3.92 m mouth width, 4.27 m apex above floor |
| Admissions gate | 16.9 m covered run, 4.05 m mouth width, 4.54 m apex above floor |
| Roof and chimneys | Main ridges about 22.2–26.1 m, with the highest chimney at 26.8 m above the lowest baked footprint vertex |

The 2022 USGS classified building raster had no building returns at the ten checked roof and court stations. The unclassified surface alternated between near-ground and isolated tall returns across those stations. Both data sources predate the completed college. Roof heights, stone profiles, and arch sections are photo estimates. The fitted walks and ramps use the baked game terrain. The patio deck sits 5.36 m above the building datum so both portals meet a continuous walkable surface.

## References

The ignored `data/reference/carmichael/` archive indexes the six supplied sheets, public photographs, Google Maps captures, and game views. The completed college is visible in the overhead and 3D captures. Google does not date the aerial imagery. The West End Street View panorama is from January 2025. The architect’s photo series corroborates both main portals, the court glazing, the raised arcade, and the plaza. Trees and camera angles obscure the lesser approaches. The photos and plans stay in the private reference archive. [HASTINGS exterior gallery](https://www.hastingsarchitecture.com/project/vanderbilt-university-residential-college-c) · [Google Maps](https://www.google.com/maps/search/?api=1&query=Oliver+C+Carmichael+College+Vanderbilt)

## Independent photo review

Each round used the same 100-point rubric and ten 2.5-point site items. The reviewer compared clean game views with matched available references. The site scores assess visible geometry and materials. Walking results appear separately below.

| Category | Round 1 | Round 2 | Round 3 |
| --- | ---: | ---: | ---: |
| Plan and silhouette (20) | 18.5 | 18.5 | 18.5 |
| Heights (15) | 13 | 13.5 | 13.5 |
| Roof (10) | 7 | 8.5 | 9 |
| Façades (15) | 9 | 10.75 | 11.75 |
| Site (25) | 14.5 | 19 | 22 |
| Materials (10) | 7.5 | 8.25 | 8.75 |
| Regression check (5) | 3.5 | 5 | 5 |
| **Total (100)** | **73.25** | **83.5** | **88.5** |

| Site item | Round 1 | Round 2 | Round 3 |
| --- | ---: | ---: | ---: |
| 24th Avenue portal and covered floor | 1.75 | 2.25 | 2.5 |
| Admissions portal and covered floor | 2 | 2.25 | 2.5 |
| 24th Avenue sidewalk approach | 1.25 | 1.5 | 2.25 |
| Admissions sidewalk approach | 1.5 | 1.75 | 2.25 |
| Portal-to-patio joins | 1 | 2.5 | 2.5 |
| Lobby recess | 1.5 | 2 | 2.25 |
| Patio paving, planting and furniture | 1.5 | 1.75 | 2 |
| Lawn court path | 2.25 | 2.25 | 2.25 |
| West End raised arcade and retaining edge | 1 | 1.5 | 1.5 |
| Plaza loop and edges | 0.75 | 1.25 | 2 |

The photo fit remains below the 90-point threshold after three rounds, so the landmark retains `needsPhoto`. The reviewer used the visual rubric without an automated silhouette or edge score. The largest remaining differences are the depth of the West End oriels and arcade, the panel and mullion profiles on the portal towers, and the stonework and planting along the plaza. Absolute finished elevations, the obscured secondary stair returns, and the lobby door finish remain estimates.

## Gameplay and build checks

A collision-enabled Chromium run walked from 24th Avenue through both principal portals to the Admissions sidewalk and from Admissions back to the paved court. It walked both lawn-court stairs in both directions. The player stepped into the lobby recess and approached the café from the patio. At each door, **B** showed the full Carmichael College name, opened the generated interior, and returned the player to the exterior landing on exit.

`npm test` passed 329 tests. `npm run build` passed. `npm run validate:buildings` validated all 1,117 building meshes and their entrances. The target-laptop frame rate still needs a hardware check.

## Tunnel foundations and 24th Avenue

The four covered routes now carry their floors on enclosed foundations down to the building skirt. The same graded floor runs into the lobby recess. Brick exterior returns close the sides at the portal jambs, and the approach ramps meet the foundations without leaving exposed space underneath. Matched obliques on both sides of the Admissions portal reproduce the views from the playtest screenshots.

January 2025 Street View shows the 24th Avenue entrance as a paver promenade framed by paired brick posts, iron fencing and bollards. The fitted surface follows that pedestrian route, widens opposite the main portals and meets the existing path at the south end. The width and paver sizes are visual estimates. The 24th Avenue approach handrails begin beyond the through route. [Street View at West End and 24th](https://www.google.com/maps/@?api=1&map_action=pano&pano=v2OI4UH1iOQkkSx0Js2pGg&heading=109&pitch=3&fov=75) · [Vanderbilt Greenway Network](https://www.vanderbilt.edu/futurevu/greenway/)

The follow-up collision walk cleared the full promenade from West End, both paved-court portals, and both lawn-court stairs. The lobby and café each passed the prompt, entry, exit and return-landing check. All 330 tests, the production build and validation of 1,117 building meshes passed. The playtest screenshots showed 73–75 FPS before the follow-up. The updated scene still needs a laptop measurement.

## Portal masonry and NPC footing

The portal pillars and exterior brick returns extend below the stone trim to the buried building skirt where the ground falls away. Matched views from both sides of the Admissions entrance show the extended brickwork. The crowd uses the finished height of the courtyard, paving, tunnel floors, ramps and stairs for walking, rendering and collisions.

A Chromium check walked NPCs along five routes and compared 419 footing samples with the collision meshes. It covered the Admissions passage in both directions, the 24th Avenue portal and both lawn stairs. The player collision walkthrough still cleared the promenade, all four passages and both door round trips. All 331 tests, the production build and validation of 1,117 building meshes passed.
