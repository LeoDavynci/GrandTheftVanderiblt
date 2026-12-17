# Rothschild College exterior and public rooms

Rothschild sits between Nicholas S. Zeppos College and 24th Avenue South. Its West End frontage is four stories above the visible sublevel in places. Two enclosed residential courts sit behind that frontage. A third court opens onto the campus promenade through the turreted west gateway and the passage toward 24th Avenue. [Design architect](https://www.dmsas.com/project/rothschild-college/) · [Vanderbilt courtyard description](https://news.vanderbilt.edu/2024/11/26/watch-5-things-you-didnt-know-about-vanderbilts-west-end-neighborhood/)

## Architectural plan used in the game

The supplied six Vanderbilt Facilities Information Services sheets cover sublevels 1 and 0 and floors 1 through 4. The above-grade sheets register the wing edges, jogs, upper setbacks, and court openings. The sublevel 0 sheet identifies the entrance approach. The lower sheets help distinguish grade-level openings from lower floors. The December 16 and 17 interior passes use the registered wing outlines, courtyard dimensions and openings in `shared/rothschildFit.ts`. The original drawings were unavailable for these passes.

The two OpenStreetMap records anchor the model in the 58.9-degree campus grid. Registering the plot to those records gives an overall footprint envelope of about 82 by 74 m. The split between the records has a 0.49 m difference in baked terrain datums. The fitted west wing compensates for that offset at the roof and window lines. The model uses the following approximate clear spans.

| Area | Plan fit | How it reads in game |
| --- | --- | --- |
| Zeppos-side residential court | 19 by 19 m | Open sky inside the West End spine, west wing and south return |
| 24th Avenue residential court | 23 by 19 m before the low L-shaped return | Open sky with a lower roof on two edges |
| Public court | 22.8 by 16.5 m before the tower projections | Level paving links the dining doors, two campus passages and a diagonal walk across the lawn. |
| Great Room approach | 3.06 m wide, 4.05 m high at the arch. The door is about 5.4 m inside. | A left turn leads to the Great Room before the iron screen. |
| West gateway | 12.5 m covered run. Each mouth is 4.20 m wide and 4.78 m high. The vault is 4.88 m wide and 5.38 m high between its ribs. | Turrets frame the two mouths. Recessed doors open off both side walls. |
| 24th Avenue passage | 10.9 m covered run. Each mouth is 4.18 m wide and 4.98 m high. The vault is 4.86 m wide and 5.58 m high between its ribs. | A vaulted connection below the east wing with recessed doors on both sides. |

Passage heights are measured from the local floor to the center of the arch. Cross sections and recess positions are estimates from the supplied street-level photographs.

The LiDAR surface samples over the West End spine place its main street ridges about 23 to 24 m above the low building datum. The dining wing is lower. Raised caps, chimneys, turret crowns, and the last steps in the roof profile are fitted from photography where the 2022 returns are incomplete or inconsistent. Heights, trim profiles, and routes are game-fit estimates. The sheets supply floor plans. Roof sections, façade elevations, and surveyed hardscape grades would be needed to certify precise dimensions.

## Façade and site details

- West End uses projecting oriels, stacked limestone-framed bays, narrow multi-pane sashes, and polychromatic brick detailing. The 24th Avenue wing and the residential courts have their own bay spacing and window groups.
- The dining front uses four broad, triple-light pointed windows. Three tall glazed groups face them across the court. The west gate has stacked four-light bands and an open ribbed soffit.
- Paving connects to the existing Zeppos sidewalk and 24th Avenue. The model includes graded floors in the two through passages, five recessed side doors and landings for two courtyard dining doors. The courtyard lamps use the game's thin-instanced lamp meshes.
- The brick atlas, window geometry, and roof shading are procedural. Reference pictures are stored outside the game build.

## Reference coverage

The private workspace archive at `data/reference/rothschild-college/` contains four Google Maps aerial captures, three Google Street View captures, and 43 public gallery entries with per-file attribution. Google Street View coverage is January 2025 for West End and March 2026 for the close masonry and court views. The aerial views were captured on December 4, 2026. Google Maps did not display when the source imagery was taken. A February 2017 campus-side panorama depicted the former Carmichael Towers, so the campus side instead used the 3D obliques and architectural photography. [Google Maps](https://www.google.com/maps/search/?api=1&query=Rothschild%20College%202401%20West%20End%20Ave%20Nashville) · [HASTINGS Architecture](https://www.hastingsarchitecture.com/project/vanderbilt-university-rothschild-residential-college) · [Hall + Merrick + McCaugherty](https://www.hallmerrick.com/vanderbilt-university) · [Layton Construction](https://www.laytonconstruction.com/portfolio/multi-unit-residential/residence-halls-vanderbilt-university/)

## Original exterior review

| Independent photo review | Score |
| --- | ---: |
| Round 1 | 70/100 |
| Round 2 | 82.5/100 |
| Round 3 | 87.25/100 |

The exterior remains below the 90-point acceptance bar. The largest visible differences are the valley joins along 24th Avenue, planting and retaining details along West End, and the depth and intricacy of stone tracery and brick ornament. The adjacent 24th Avenue corridor still uses the existing dark roadway material. Leave `needsPhoto` enabled.

The game mesh validator passed for all 1,117 campus buildings. All 305 unit tests and the production build passed. A headless in-game walk with collisions enabled traversed both passages from the Zeppos sidewalk to 24th Avenue. All four fitted exterior doors displayed the Rothschild prompt, opened the lobby, and returned the player to the approach on exit. Frame rate on the target laptop remains to be measured.

## Openings and passage follow-up

The façade renderer now clears floor-line bands around visible windows, door frames, and the two passage mouths. Inside each passage the matching band follows the wall and vault. Raised wings have a downward-facing underside. Where windows compete for the same face, the larger fitting window wins, and space taken by a door or a projecting corner remains masonry.

The follow-up camera views look through the 24th Avenue mouth, under both vaults, into each side doorway, and across the public court. A collision-enabled walk traversed both passages from the Zeppos sidewalk to 24th Avenue. The player stepped past the wall into each of the four recesses, entered the lobby with B, and returned to the exterior landing. All 310 unit tests, the production build, and validation of all 1,117 building meshes passed.

## Public rooms and footage, December 16 and 17

The two court entrances and five vaulted passage entrances of the main record use the game's normal E interaction. The two doors under the dining windows open onto the long tables. The shorter, perpendicular passage beside the three tall window groups serves the Great Room. The south doors in the passages lead to opposite ends of the dining wing. Both north doors serve the lobby. The separate west residential record is unchanged.

| Owner footage | Camera tag | Observations used |
| --- | --- | --- |
| IMG_5693, 00:00 to 00:37 | 26 mm equivalent | Vault lanterns, diamond tile bands, vestibule display, paired table rows and timber ceiling |
| IMG_5694 and IMG_5696 | 26 mm equivalent | Broad wood arch, stainless counters, tile insets, tall glazing and kitchen hoods |
| IMG_5697, 00:00 to 00:35 | 13 mm equivalent | Lawn edges and walkways, honey-toned boards, upper galleries, lamps and study groups |
| IMG_5698, 00:00 to 00:41 | 13 mm equivalent | Diamond glazing, reception counter, leather seating groups and light plaster corridor |

GPS accuracy was approximately 10 to 28 m. The camera tags identify the starting lenses. Facing was inferred from successive views of arches, glazing and furniture. The placement of unfilmed doors, corridor length, gallery depth, ceiling heights, and furniture counts are estimates. The gallery is decorative. Windows use dark glazing to match the evening footage. The three interiors load separately, so the player crosses the outdoor court between them. No footage, voices, people or photographs are included.

The interior tests check seven return destinations, room meshes, light counts, and collision-enabled walking from each spawn. The earlier score above covers only the exterior.

## Courtyard and dining entry revision, December 17

The 13 mm clip shows the approach to the Great Room passing under a vault before the camera turns left. The model places the door in the side of the vault opposite three leaded windows. A pair of iron gates closes the sightline beyond the door. The level courtyard connects the vault to both dining bays. Grade changes occur in the two campus passages.

The dining foyer was estimated from the 26 mm clip using the tile borders, panel bays and doorway widths. It measures about 3.3 by 9.1 m. The route from the 24th Avenue passage turns right through the wood arch into the hall. The Great Room spans about 13.2 by 10.5 m under two galleries. These dimensions are inferred from the footage and registered outlines.

On a local development server, open `/?start=rothschild` and select Play to face the arch. Follow the path and turn left before the screen. Press E at the door. The collision checks cover this approach, the two window bays, both through passages and the routes from all seven interior arrivals.
