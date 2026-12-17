# Featheringill / Jacobs Hall exterior

The December 12 refit covers the full footprint of OSM way/178414029. [Fit geometry](../../shared/fitFeatheringill.ts) uses a 5.9° grid, with u pointing toward campus north and w toward campus east. Heights below are in meters above the lowest footprint vertex.

## Evidence and geometry

The [public first-floor plan](https://smartcomp.isis.vanderbilt.edu/assets/SmartComp_FGH_firstfloor.pdf) places the south entrance under the tower, the north entrance in the café recess, and the west stair beside the loading area. The drawing is schematic. The game retains the campus footprint for scale and uses local corners to register the returns.

The [contractor photographs](https://www.hardaway.net/portfolio/vanderbilt-university-featheringill-hall) establish paired upper windows, a louvered monitor, the high stone arch and five rows of three tower lights. The south and north courts both have umbrella tables. The long Jacobs ramp rises south along its west wall. The south end of the link has windows where the prior model put an extra glass entrance.

| Element | Height | Evidence |
| --- | ---: | --- |
| Tower parapet and well | 27.0 and 26.1 | Classified LiDAR and surface returns |
| South monitor ridge | 19.9 | LiDAR, with louver spacing estimated from photos |
| Jacobs ridge | 18.0 | LiDAR |
| Lower west ridge | 14.9 | LiDAR |
| Link deck and transverse ridge | 13.7 and 17.9 | LiDAR |
| Main door thresholds | 2.05 | Baked grade and landing heights |
| North Jacobs stair door | 1.44 | Estimated from the approach grade |

Google Maps 3D established the roof layout and the two terraces. Its acquisition date was unavailable. September 2013 Street View helped locate the northwest flight and raised Jacobs walk. Trees hide much of the west wing and east approach. The precise laboratory window counts, dock steps, landscaping, service doors, railing runs and patio edge remain estimates. The private reference index, plan notes and source links are in `data/reference/featheringill/`. No photographs or drawings ship with the model.

## Review

Independent visual reviews used the building-fit rubric. No automated silhouette or edge scorer is present. The eight equally weighted site items were the tower passage and piers, tower wall and plaza, north patio and café, south patio and steps, Jacobs walk and steps, northwest flight, east access and rock bed.

The first review scored 86/100. The second pass moved downspouts onto masonry, removed stray horizontal trim, lightened storefront frames, separated the pavers at the tower, added the raised dock and lateral steps, extended the stone bed, and rounded the south patio.

| Item | Round 1 | Round 2 | Round 2 evidence |
| --- | ---: | ---: | --- |
| Plan | 19/20 | 19/20 | Both wings, the dock and the recessed entries align. The service apron is simplified. |
| Heights | 15/15 | 15/15 | Both ridges, raised monitor and tower match the survey. |
| Roofs | 9/10 | 9.5/10 | Six vents, north glazing, cross gable and tower well. Seams alias in distant views. |
| Façades | 11/15 | 13.5/15 | Pipes clear the openings. The upper south sashes still have centered mullions. |
| Site | 20/25 | 22/25 | The patio edge, raised walk, rock bed and tower paving now meet the adjoining surfaces. |
| Materials | 8/10 | 9/10 | Ivory frames and dark handles match. The glass is more uniform than in the photos. |
| No regressions | 4/5 | 5/5 | East window and door clearance improved. |
| **Total** | **86/100** | **93/100** | All categories judgeable. Previous model scored 77/100. |

Remaining photo refinements, ranked by visual impact, include deepening the hood by about 0.1 m, placing the narrow pane at about 30% of the upper sash width, and varying the rock height by about 0.08 m. A two-pixel bright line above the tower door in round 2 disappeared after fitting a continuous brick panel between the rear piers.

## Exterior walkthrough

The Chromium probe walked 16 routes using the game walker, loaded building meshes and prop colliders. It reached all nine thresholds, crossed under the tower, followed the long Jacobs ramp and the west ramp to the café, walked from the tower through the south patio to the southwest door, and climbed the dock steps. Additional passes checked the south patio stairs in both directions and the reverse crossing under the tower. The first route to the south patio aimed through the western pier. The successful route turns between the piers and continues along the level walk.

All nine door targets resolved to Featheringill / Jacobs Hall. The current access system shows **Interior coming soon** for this building. No interior transition or return landing is available to test.

## Verification

The full review used 29 clean and 29 normal views. The normal views revealed surveyed tree trunks in the Jacobs steps, the court ramp and the south walk. The final pass cleared those spots and repeated the four affected walks with prop collisions enabled. The tower passage remained open. Fog obscured the normal overhead shot, so the plan comparison used the clear overhead view.

The production build passed with the existing bundle size warning. All 694 tests passed, including regression tests for landing levels, ramp continuity, downspout clearance and tree placement. The campus mesh check validated 1,117 buildings with entrances. Only way/178414029 changed in the generated building data. Laptop frame rate remains unmeasured.

## Patio photo follow-up

The [conference guide, page 5](https://isorc.github.io/2023/html/resources/CFP/ConferenceVenue.pdf#page=5) identifies the recessed café entrance. Its north patio has concrete panels and dark green umbrellas. [Anton Grassl's photographs E02 and E17](https://www.bigbendstudio.net/featheringill-jacobs) place the south tables along the glazing and show pale checks in reddish paving. Both courts now have round tables with four attached seats, slim poles and vented canopies. The exact furniture count, tile spacing and north corner dimensions are estimates. The established ramp slopes remain unchanged.

Four matched ground and oblique views cover the two courts. With collisions enabled the walker reached the café via the steps, west ramp and Jacobs walk. It also reached the south and southwest doors from the tower and traversed the south stairs in both directions. The prior 93/100 review predates these changes. The targeted follow-up uses visual comparison and walk checks without a new score.

## Northwest entrance by Bryan

On December 17, 2026, the owner's IMG_0686.MOV showed the approach from the landing and the foot of the stairs. The model now has a wider flight, a rail mounted to the brick return, a low stone cap on the opposite side, and ivory double doors beneath a stair window. The lanterns, side door, bin and downpipe follow the same footage. The two Bryan views show the front and side approaches. The prior score remains 93/100.

## North café ramp

On December 17, 2026, the owner confirmed the café approach runs against the north wall without steps. The ramp now meets the terrace at its west edge, and the tables leave a clear route along the wall. The seat wall replaces the former café steps. The separate Bryan flight is unchanged.

## Still open

The stair width, return depth and rail heights are estimates from the video. The side service door is decorative. The clip does not resolve the west laboratory window counts or dock details.

## Previous fit, archived

<details>
<summary>Original round 4 review</summary>

### Featheringill / Jacobs Hall fit validation, round 4 (OSM way/178414029)

Method: rubric-only (tools/fit/score.ts does not exist, so no silhouette or edge score). Scale: 100 points, all items judgeable.
Renders: all 32 fit-featheringill-*.png modified 11:07:50 to 11:11:40, checked at 11:11:53 (fresh). All 16 clean images viewed. References: 5 clear (2 g3d, 3 user); 4 Street View blurry, not scored.

## Score: 77 / 100. Round 3: 74. Round 2: 70. Pass bar 90 not met.
npm test: PASS (375 tests, 64 files). npm run build: PASS (chunk size warning only).

| Item | Pts | Result | Score | Basis and numeric fix |
|---|---|---|---|---|
| Plan and silhouette | 20 | CLOSE | 16 | Unchanged from round 3 (bird-top, bird-oblique). Atrium still a pale flat strip. No independent top-down photo, capped at CLOSE. |
| Heights | 15 | CLOSE | 10 | Unchanged. Tower 27 m (lidar) still looks about 1.8x the wing eave in se; g3d suggests about 1.5x. Judgement call: 27 to 24 m if photo is trusted over lidar. |
| Roofs | 10 | CLOSE | 7 | Blue-slate color matches. Contour rings on the west gable still visible in bird-oblique and bird-top. Tower recessed top still not verifiable. Fix: smooth the gable ring banding; add a tower-top oblique. |
| Facade | 15 | CLOSE | 12 | East wing upper floors (e, s, se): triple groups plus seven limestone pilasters every 3rd bay now give the vertical rhythm the g3d crop shows: CLOSE to MATCH, but the pilasters lean (about 5 degrees off vertical in e view) and run above the parapet; g3d piers are brick-toned and flush, not stone. East wing ground arches MATCH. Tower (se, tower-passage) MATCH. Atrium end walls (door-atrium-north/south, nw): dark mullions plus 3 transoms now read as curtain wall, CLOSE (no photo, teal still saturated). Court walls (nw, door-court-ramp): triple tile, photo has tall two-bay multi-light windows: CLOSE. Fix: stand pilasters plumb, cap them at the eave, 0.4 m wide, brick tone with stone cap; court windows 3.2 m tall. |
| Site parts | 25 | CLOSE | 19 | Tower piers and passage with glass door: MATCH 4/4. Low brick wall by piers: door-tower-passage now shows a brick block with limestone cap in front of the piers, reads more as a wide plinth than a wall beside the passage, 2/4. Patio: slab with 4 tables and green umbrella canopies now visible in door-court-ramp and nw: 4/4 on presence, but canopies are about 1.2 m wide in render vs about 2.4 m in user-court-patio (fix: enlarge dome to 2.4 m). Patio ramps: one railed ramp, photo says ramps along the long side: 2/4. River rock: only a faint flat grey strip at the arch base in se and e, no rock texture, g3d shows a rubble bed: 1/4. Fix: rock strip 0.5 m wide with grey-brown speckle texture and irregular top; second ramp 18 m at 1:12 with 1.1 m rail; wall 2 m shorter and flush with pier faces. |
| Colors and materials | 10 | CLOSE | 9 | Brick, limestone, slate near photos. Atrium teal still too saturated: lighten 20 percent. |
| No regressions | 5 | CLOSE | 4 | Round 3 results: plan 16, heights 10, roofs 7, facade 11, site 17, colors 9, regress 4. No item dropped. Tower, passage, arches, pavilion stairs, west bay match as before. Pilaster lean is a new visual defect in an area that matched, offsetting any gain here. |

## Changes verification (claimed vs seen)
- Green umbrella canopies: seen (nw, door-court-ramp), small.
- 0.9 m brick wall, 8.4 m cap: seen as brick block with cap at piers (door-tower-passage); reads as plinth.
- River rock slabs: barely visible, flat grey; effectively unconvincing.
- Seven pilasters: seen in e, s; leaning, too tall.
- Atrium mullions and 3 transoms: seen in both atrium doors and nw.

## Ranked fixes (points recoverable)
1. Site parts, up to 4: second patio ramp (18 m, 1:12, 1.1 m rail), real rock bed texture, canopies 1.2 to 2.4 m, wall reshaped.
2. Facade, up to 3: pilasters plumb and brick-toned, court windows 3.2 m tall, atrium glass lighter.
3. Plan, up to 4: needs top-down capture.
4. Heights, up to 5: tower 27 to 24 m only if photo ratio trusted.
5. Roofs, up to 3: smooth west gable rings, verify tower well.
6. Colors, up to 1: atrium glass 20 percent less saturated.

## Unjudgeable or low confidence, and what unblocks it
- Plan: Google 3D top-down or 60 degree oblique over courtyard and atrium.
- Tower top: one Google 3D oblique from the NE.
- Atrium entrances, pavilion entrance, west bay: no photo, estimates only; ground-level photo of each.
- Patio ramps: photo along the patio long side.
- Heights in meters: person standing at tower piers and wing eave.
- Street View blurry and tree-blocked.
- Score is rubric-only.

</details>
