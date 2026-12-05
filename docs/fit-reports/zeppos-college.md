# Nicholas S. Zeppos College

The reconstruction covers the entire exterior of Zeppos College and West End Tower. It follows the supplied first- through sixth-floor plans, the OSM outline and two courtyard rings, the baked ground surface, and exterior photography. The court openings and stairs come from the first-floor drawing. Upper sheets establish the raised corner pavilion and the changes in the wing outlines. [OSM building](https://www.openstreetmap.org/relation/14026186) · [Design architect and photography](https://www.dmsas.com/project/nicholas-s-zeppos-college/) · [Architect of record](https://www.hastingsarchitecture.com/project/vanderbilt-university-nicholas-s-zeppos-college-and-west-end-tower)

## Plan, height and grade

- The six plotted sheets share a scale of approximately 0.079 m per pixel at 1,750 pixels wide. The 25th Avenue exterior wall, the dividing wing between the courts, and the west face of the eastern wing establish the registration. The building uses the 58.9° campus grid and a baked low-vertex datum of 158.12 m.
- Class 6 LiDAR places the main roofs around 24–27 m above datum, the lower spire at about 36.5 m, and West End Tower's highest return at 94.4 m. The gable directions, dormers, setbacks and tower crowns follow the architect's photographs and current Google Maps 3D views. Roof edge and pinnacle profiles are approximations.
- January 2025 Street View distinguishes the two 25th Avenue entrances. The street corner pavilion opens onto the campus promenade and around its south side. The smaller stepped arch leads straight into the west court. The east court is reached from the campus promenade through a separate arch and covered gallery. The dining court stair uses two flights and a covered intermediate landing. [West End panorama](https://www.google.com/maps/@36.1472465,-86.8076427,160a,75y,107.11h,90t/data=!3m7!1e1!3m5!1sBXDD1V7XlDk2CKWmp7IDCQ!2e0!7i16384!8i8192) · [25th Avenue panorama](https://www.google.com/maps/@36.1464945,-86.8082169,160a,60y,49.57h,96.95t/data=!3m7!1e1!3m5!1sAuquEyldBbWmUXqJe2WwaA!2e0!7i16384!8i8192)
- Fitted façade windows, quoin courses, limestone arch surrounds, oriels and sash groups follow the visible elevations. The game opens the covered routes for traversal. The residential interior uses the standard game lobby. Tower-side grades, secondary court door thresholds, planter profiles and fine brick ornament remain estimated.

The supplied drawings, the architect's gallery, earlier Google captures, the fresh Google view links and Vanderbilt's opening video cover are indexed under `data/reference/zeppos/`. Google browser views were inspected at the working angle. Standalone Street View image downloads returned HTTP 403. The architecture sources and map images are private comparison references. [Vanderbilt opening video](https://www.youtube.com/watch?v=AgoRpMscJq8)

## Visual validation

Independent rubric scores rose from 83.1 to 86.9 to **90.8/100** in three rounds. The score compares clean rendered views with the source images. No silhouette-scoring tool is present. The final pass recovered 86.63 of 95.45 judgeable points. The tower forecourt threshold and smaller secondary court thresholds were excluded because no matched ground view verified them.

| Criterion | Final | Available |
| --- | ---: | ---: |
| Plan and silhouette | 18.75 | 20 |
| Heights | 14.50 | 15 |
| Roofs | 9.10 | 10 |
| Façades | 13.15 | 15 |
| Site parts | 17.18 | 20.45 |
| Colors and materials | 8.95 | 10 |
| No regressions | 5.00 | 5 |

The same site items were used across rounds. Each visible item had a maximum of 25/11 points.

| Site item | Round 1 | Round 2 | Round 3 |
| --- | ---: | ---: | ---: |
| Pavilion portals | 2.05 | 2.05 | 2.23 |
| Pavilion promenade joins | 1.92 | 1.92 | 2.02 |
| 25th Avenue stair portal and landing | 2.10 | 2.10 | 2.10 |
| West court paving | 1.75 | 1.75 | 1.75 |
| East court perimeter paving | 1.55 | 1.55 | 1.73 |
| Covered court arcade and campus connection | 0.35 | 1.92 | 2.18 |
| Dining court stair and upper landing | 1.30 | 1.83 | 1.83 |
| Campus entry and immediate approach | 1.15 | 1.25 | 2.02 |
| Street planters, retaining edges and landscaping | 0.85 | 0.85 | 1.32 |
| Tower forecourt and door threshold | Obscured | Obscured | Obscured |
| Secondary court door thresholds | Unverified | Unverified | Unverified |

The final round corrected the campus passage and gallery alignment, widened the campus entry casing, raised the pavilion arch shoulders, and added the arcade seat sills and lanterns. The dining stair canopy uses rectangular posts and a thin cover. The photographed canopy has ornamental timber arch frames. Some planter profiles, limestone patterning and gable relief remain simplified. Ground photography facing the tower forecourt from the Rothschild path and straight-on views of the smaller court doors would allow those items to be scored.

## Gameplay and build validation

The collision-enabled player walked from the 25th Avenue sidewalk through both pavilion mouths and through the separate stair passage to the west court. From the campus promenade the player passed through the eastern court portal, walked along the covered west and north gallery legs, and entered the court through an open bay. Both directions on the two-flight dining stair passed. All four fitted entries displayed the Zeppos **B** prompt, loaded the lobby, and returned the player to the exterior landing on exit.

Clean and normal screenshots cover both courts, the approaches and the tower. The site check also found procedurally placed shrubs on the fitted landings and grass in some ramp surfaces. The final planting pass clears those approaches. One repeat stalled at the east gallery junction. The focused replay completed the route with the same collision settings.

`npm run validate:buildings` passed for all 1,117 campus buildings. `npm test` passed all 333 tests. The production build passed with Vite's existing large-chunk warning. Real-laptop frame rate is pending. The game exposes frame rate, draw calls and triangles through the **F3** overlay.

## Short tower and roof follow-up

The submitted crown close-ups and two fresh Google Maps 3D obliques distinguish the 25th Avenue corner tower from the tall West End Tower. The short crown now has four chamfered corner piers, connecting limestone arches, and an open center. The cupola sits above the pier nearest the intersection. The exposed roof deck is 24.42 m above the fitted base. The flat pier caps are at 31.92 m and the cupola reaches 36.47 m. These elevations follow the LiDAR returns. The pier profiles and the cupola cap are photo estimates. [Campus oblique](https://www.google.com/maps/@36.145925,-86.8076562,131a,35y,39.43t/data=!3m1!1e3) · [West End oblique](https://www.google.com/maps/@36.1478849,-86.8076563,131a,35y,180h,39.43t/data=!3m1!1e3)

The sixth-floor outline and the aerials establish the flat west-court stair tower and nearby access roofs. Each has a gray deck and low stone coping. The roof crests now have flat strips where the aerial views and height profiles show them, with dormer bases adjusted to the new pitch. Some flat deck widths, hatch locations and coping profiles remain estimated.

The six `fit-zeppos-roof-` views cover the crown from both sides and the street, the stair tower, both courts and the overhead. A live collision probe landed on the recessed crown deck, the flat stair roof and the West End roof crest. A mesh regression test checks the open center, all four corner heights and the two flat top surfaces. All 334 unit tests, 1,117 building meshes and the production build passed.

## West End Tower

The eight submitted references show two lancets sharing one pointed surround on each face of the limestone octagon. The revised crown has 16 openings, projecting stone ribs, lancet mullions and roundels, and a pierced parapet with four openings per face. Below it, four corner lanterns and bands of patterned brick mark the transition from the shaft. The modeled finials reach 94.46 m above datum, close to the 94.4 m LiDAR return. Night accents follow the lit stone in the nighttime and dusk references. Their intensity and the individual masonry profiles are visual estimates. [Project stone supplier](https://www.bybeestone.com/projects/vanderbilt-universitys-nicholas-s-zeppos-residential-college/)

The roof at 91.38 m is the bell chamber ceiling and the balcony floor. The parapet and central air handlers follow the three supplied overhead views. The suspended bronze bell, an elevator from the Rothschild-side door, and a maintenance hatch between the chamber and balcony are gameplay additions. Reporting identifies the actual top floor as mechanical space. [WPLN coverage](https://staging.wpln.org/post/curious-nashville-whats-with-the-hogwarts-looking-tower-at-vanderbilt-university/)

The `fit-west-end-tower-` presets cover daylight, night, skyline, aerial, chamber and balcony views. A regression test sends rays through each of the 16 lancets and 32 railing slots and checks the roof, bell support and four door destinations. The collision-enabled browser probe used **B** to ride the elevator, crossed the chamber on foot, climbed to the roof, walked along the parapet beside the duct, and returned to the forecourt. The mesh validator, all 335 unit tests and the production build passed.

## West End Tower taper follow-up

The upper brickwork steps inward from the shaft in three tiers. The setbacks align with breaks in the window courses at 62.00, 70.50 and 74.65 m above datum. Each tier recedes about 0.4 to 0.7 m at the main faces. Brick-toned slopes and thin limestone courses soften the breaks. The ledge immediately below the limestone crown is about 1.15 to 1.22 m deep at the face centers. These widths and elevations are photo estimates. [Architect's elevation and photograph](https://www.traditionalarchitecturejournal.com/index.php/home/article/download/872/248#page=16)

The matching oblique, street and overhead renders cover the revised profile. The mesh regression test checks that the tower has three brick tiers above the shaft and that the ledge ends within 1.3 m of all eight crown faces. The existing opening tests continue to check the paired lancets and roof parapet.

## Limestone pillars at the setbacks

The supplied Google Maps oblique shows projecting limestone piers framing the chamfered brick bays. Paired piers now mark the ends of each main façade on all three tiers. Each has a raised plinth, a projecting vertical rib, a collar and a pointed cap. The pier proportions are visual estimates. The existing stone accent mesh supplies the nighttime lighting response. [Project stone supplier](https://www.bybeestone.com/projects/vanderbilt-universitys-nicholas-s-zeppos-residential-college/)
