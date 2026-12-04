# Building reconstruction guide

Companion to `docs/campus-style-guide.md`. That file explains the zones and styles. This file tells an agent how to build each building: massing, facade, roof, stairs, and the exterior parts a lidar and footprint scan will not capture.

Read section 1 first. Sections 3 and 4 are lookup tables. Section 5 is the per-building recipe list. Section 7 lists the photos behind it.

## 0. Evidence tags and honest limits

| Tag | Meaning |
|---|---|
| [P] | Seen in an openly licensed photo while writing this (Wikimedia Commons, section 7) |
| [S] | Stated in a text source (Vanderbilt, NPS, Wikipedia, SAH Archipedia, cited in the style guide) |
| [I] | Inferred or typical for the style. Check against a photo before relying on it |
| [?] | Unknown. Needs a reference photo before modeling |

Limits that matter:
- I looked at about 100 thumbnails at 500 px wide. That is enough for silhouette, material, and major parts. It is not enough for exact window counts or bay widths. Counts below are "per photo", tagged [P], or typical, tagged [I].
- No photos were seen for: Medical Center North, VA Medical Center, Light Hall, Stevenson Center, Langford Auditorium, Eskind Library, Blair School of Music, Neely Auditorium, Kissam Quad, Rec Center interior layout, most residential houses. These get family defaults only (section 4).
- Colors are eyeballed from JPEG thumbnails. Sample real color from a reference photo with an eyedropper before locking values in `src/core/config.ts`.
- Heights are not given in absolute meters for landmarks. Take them from lidar. Floor counts and floor-to-floor values give the sanity check.
- Building footprints below come from the OSM query in this repo's area. They are real measurements: oriented bounding box (long x short side, meters) and area. They are for sanity checking only. Use the OSM way ID to find the polygon.

## 1. What the scan gives you and what it does not

Inputs: OSM footprint polygon, lidar-derived height and roof surface (about 1 to 2 points per square meter), optional NAIP roof color.

| Feature | Footprint + lidar gives | Must be added by this guide |
|---|---|---|
| Plan shape, wall lines | Yes, within about 1 m | Notches under 1 m (pilasters, buttresses, bay windows) |
| Overall height, tall tower height | Yes (towers can be clipped by sparse points: check against section 5) | Spire and finial tips, flagpoles |
| Flat vs pitched roof, ridge direction | Mostly | Hips, dormers, chimneys, cresting, cupolas, domes under about 3 m |
| Parapets, crenellations | No | Add per section 3 (P04) |
| Stairs, stoops, ramps, cheek walls | No (under 2 m) | Add per section 3 (P01, P02, P03) |
| Columns, porticos, colonnades | Roof only. Columns are lost | Add per section 3 (P10 to P13) |
| Window and door positions | No | Procedural grid per family (section 4) |
| Plinth, string courses, cornices | No | Section 3 (P05 to P07) |
| Fire escapes, loading docks, canopies | No | Section 3 (P20 to P24) |
| Site furniture, lamps, retaining walls, bridges | No | Section 6 |

Build order for any building: 1) extrude footprint to lidar eave height, 2) apply roof, 3) apply family facade, 4) apply landmark recipe if any, 5) attach parts, 6) register in instanced props.

## 2. Material palette (sample from photos, then put in `src/core/config.ts`)

All hex values are starting guesses [I] from thumbnails.

| Key | Where | Starting color | Notes |
|---|---|---|---|
| brick_red_dark | Kirkland, Benson, Vaughn, old core [P] | #7E3B2E | Darker, slightly purple-brown. Joints light gray |
| brick_red | Peabody, Stone-era, Memorial, Featheringill, Rand [P] | #9A4B38 | Most common wall material on campus |
| brick_tan | Benton Chapel [P] | #B07448 | Orange-tan, smooth. Only a few buildings |
| limestone | Trim, columns, cornices, portals [P] | #D9D0B9 | Warm cream. Not pure white |
| white_column | Peabody columns [P] | #E8E4D8 | Slightly brighter than limestone |
| slate | Mansard, new college roofs [P] | #4B5058 | Dark blue-gray, flat tiles |
| copper_green | Benton spire, domes [P] | #6C9A85 | Oxidized copper |
| iron_black | Rails, lamps, HABS stairs [P] | #1E1E20 | Satin black |
| glass | Sarratt, Owen, Rec [P] | #5F7A8A, 60 percent alpha | With dark steel mullions |
| concrete | Stadium, garages, Rec [I] | #A8A59E | |

Texture rule: brick, limestone, and slate are tiling textures with a normal map generated procedurally. Do not ship photos as textures (see section 7 licensing).

## 3. Parts catalog (exterior elements the scan will miss)

Each part has a recipe. Dimensions in meters are typical [I] unless a source tag is given. All numbers go in `CONFIG`.

### Stairs and entrances

**P01 Entrance stair, masonry (Kirkland style) [P at Kirkland]**
- Wide straight flight, centered on the entrance portal, running toward the viewer.
- Rise per step 0.16, tread 0.30. Total rise equals plinth height at the door (usually 1.5 to 2.5 m at Kirkland).
- Low stone cheek walls (0.5 m wide, 0.9 m high at the top), sloping down with the stair.
- Iron handrail down the center or each side, 0.9 m above the nose line.
- Landing in front of the door, 2 m deep minimum.
- Cast-iron lamp standard on the lower newel or cheek wall.

**P02 Exterior cast-iron stair (HABS West Side Row Building D style) [P]**
- Straight narrow flight, 0.9 to 1.0 m wide, running up the side wall to a second-floor door.
- Open treads of pierced cast-iron panels (lacy pattern), cast-iron stringers, thin turned newel posts with ball tops, iron handrail 0.9 m above nose line.
- Support: iron legs, plus a stone footing at the base.
- Used on the 1870s faculty-row brick houses and any Victorian building with a side upper door.
- Model: box stringers and tread plates with a repeating hole texture. No need for individual rails.

**P03 Stoop, small (houses, Vaughn House) [P]**
- 2 to 4 steps to a front door, with a covered porch on thin white colonnettes (0.12 m diameter).
- Porch roof is a standing-seam metal shed or hip, dark gray.

**P04 Crenellated parapet (Kirkland, Alumni, Gothic buildings) [P at Kirkland]**
- Limestone coping band along the roofline with square merlons 0.5 m wide, 0.5 m high, gaps 0.4 m.
- A stone cornice band below the parapet, 0.4 m deep projection.
- On Kirkland the parapet runs along every roof edge of the main block and wings.

**P05 Plinth / raised basement (Kirkland, Benson, Buttrick, Calhoun) [P]**
- Rusticated or ashlar limestone base, 1.2 to 2.4 m high, a lighter color than the brick.
- Small basement windows set into it. Window wells are optional.

**P06 String course and band**
- A 0.2 to 0.3 m high limestone band at each floor line, projecting 0.05 to 0.1 m. On Kirkland it shows as a pale band between floors [P].

**P07 Cornice and frieze**
- At the top of a classical wall, a flat entablature: architrave, frieze, cornice. 0.9 to 1.5 m high. Peabody frieze is plain with an inscription band on some buildings [P at Memorial Hall].

### Classical elements (Peabody and Memorial style) [P]

**P10 Giant-order colonnade**
- Columns span two stories. Diameter about 0.9 m, height about 9 m, spacing about 3.5 m center to center (about 4 diameters), Ionic capitals with volutes.
- Set on a stylobate (raised stone platform) 0.9 to 1.2 m high with broad low steps along the full width.
- Wyatt Center: continuous colonnade with flanking arcs [P].
- Build one column as an instanced mesh: shaft with entasis not needed, a base, shaft, and a simple volute capital block.

**P11 Pedimented portico**
- Four to six columns carrying a triangular pediment with a simple cornice. Peabody Library and Memorial Hall use this form [P].
- Pediment rise is about 1/5 of the span. The tympanum is plain limestone or brick.

**P12 Aedicule door**
- Small entrance framed by two pilasters or columns and a pediment, over a few steps. Seen on secondary Peabody entrances [P at Wyatt architectural detail photo].

**P13 Dome and drum**
- Wyatt Center has a low saucer dome on a short drum above the central block [P]. Use a shallow spherical cap, ratio about 1 to 5 rise to span, copper or gray roofing.
- Lidar will give the dome shape coarsely. Replace it with a clean analytic dome.

**P14 Arcade**
- Round arches over a walkway: seen at Rothschild College (red brick, stone voussoirs and keystones, iron lanterns) [P] and the arcaded wings at Wyatt.

### Towers and roofs

**P20 Clock tower (Kirkland)**
- Slender square brick shaft with limestone bands, an open or louvered belfry zone, a stone-capped top with a small cornice, and a clock face on each of the four sides [P].
- Set toward the front center of the building. Single tower (the 1875 two-tower Gothic version burned in 1905 [S]).

**P21 Mansard with dormers (Benson, Vaughn) [P]**
- Steep lower slope (about 70 degrees), shallow upper slope, slate color, with arched or pedimented dormers every 3 to 4 m, iron cresting on top.
- Benson has a central tower with its own mansard cap and cresting [P].

**P22 Bell tower with grid vents (Benton Chapel) [P]**
- Tan brick square shaft, a grid of square louvered openings near the top (about 4 by 4), and a thin green copper spire.
- The chapel gable end is a tall narrow slot with a lighter frame.

**P23 Gothic tower (Ingram, West End Tower) [P]**
- Tall slender brick shaft with pointed-arch windows in the upper section, a limestone trim band, a steep pyramidal or crenellated cap.
- West End Tower is a very tall dark brick shaft with a corbelled or crenellated cap [P].

### Service and minor parts

**P30 Rooftop mechanical** [I] - box units 2 to 4 m wide, 1.5 to 2.5 m high, set back from the parapet. Add on all flat-roofed buildings: 1 per 500 m2 of roof, random placement in a CONFIG seed.

**P31 Downspouts and gutters** [I] - thin copper or gray 0.1 m pipes at building corners and every 12 m on long walls.

**P32 Entrance canopy** [P at Sarratt] - flat steel and glass canopy over entrances on late-modern buildings, 2 to 3 m deep.

**P33 Loading dock / service door** [I] - on the back wall of medical, Rec, dining. A recessed bay with a roll door and a bumper.

**P34 Chimney** [I] - brick, 0.8 by 0.8 m, 1.5 m above roof, on houses and old faculty row buildings (visible on HABS Building D photos [P]).

**P35 Skywalk / footbridge** [P] - see section 6.

**P36 Steeple or belfry** [I] - small square or octagonal cap, 3 to 8 m tall, on gabled worship buildings. No photo seen yet.

## 4. Family defaults (for the ~450 buildings with no landmark recipe)

Assign a family by zone and building type, then override per landmark.

| Family | Use for | Levels (if OSM silent) | Floor height | Wall | Roof | Facade module | Base | Parts |
|---|---|---|---|---|---|---|---|---|
| F1 Old core brick | Pre-1930 academic and residence in zone A | 3 to 4 [P] | 4.2 | brick_red_dark | Flat with P04 parapet, or low hip | Window bays every 3.2 m, tall windows with stone lintels, grouped mullioned windows on upper floors [P] | P05 plinth, P06 bands | P01, P04, P30, P31 |
| F2 Peabody classical | Zone C [P] | 2 to 3 | 4.8 | brick_red | Flat or low hip, copper or slate on pavilions | Round-arched tall windows 1.4 m wide, 3.2 m high, stone frames, round medallions between [P] | Stone stylobate | P07, P10 to P13, P01 |
| F3 Mid-century Stone brick | Zone B [I] | 3 to 4 | 3.8 | brick_red | Flat, thin parapet | Regular punched windows, 1.2 by 1.8 m, every 3 m, some ribbon windows [P at Featheringill] | Brick, no plinth | P30, P31, P33 |
| F4 Late-modern glass-brick | Rand, Sarratt, Owen additions, Commons-era [P] | 3 to 4 | 4.0 | brick_red + glass | Flat | Brick masses with glass curtain-wall bays and steel mullions every 1.5 m [P at Sarratt] | Brick | P32, P30 |
| F5 New Collegiate Gothic | Ingram, Rothschild, Carmichael, Zeppos, West End Tower [P] | 4 to 5 | 4.0 | brick_red + limestone | Slate steep gable with dormers [P at Ingram] | Stone-framed mullioned window grids 3 to 4 m wide, pointed or round-arch entrances | Stone base | P14, P21, P23, P01 |
| F6 Medical / garage | Medical Center, VA, parking | 4 to 12 [I] | 4.0 hospital, 3.0 garage | concrete + brick panels | Flat | Ribbon windows with spandrels, or open garage deck openings | Concrete | P30, P33 |
| F7 Houses | Off-campus houses, Greek and rental houses | 2 | 3.2 | Brick or painted wood [I] | Gable, 30 degree pitch | Double-hung windows 0.9 by 1.5 m, centered door | Stoop | P03, P34, P31 |
| F8 Athletics | Stadium, Hawkins Field, Rec Center | n/a | n/a | concrete + brick | Flat or cantilever | See section 5 | Concrete | P30 |
| F9 Commercial and hotels | Shops, restaurants, hotels, banks around Hillsboro Village and West End | 2 (hotels 6) | 3.8 | brick or stucco with storefront glass [I] | Flat with parapet | Storefront glass on the ground floor, punched windows above | None | P30, P31, P32 |
| F10 Sheds and kiosks | Any footprint under 60 m2 | 1 | 3.0 | concrete or wood [I] | Flat or shed | One door, no windows | None | none |
| F11 Worship | Chapels, churches, cathedral, ministry buildings | 2 | 4.5 | brick_red + limestone [I] | Steep gable | Tall arched windows, double door under a gable | Stone steps | P01, P36 |

Procedural window rule: for a wall of length L and a bay width B, bays = round(L / B), then center the grid and leave a solid pier at each corner of 0.6 to 1.2 m. Skip a bay where a door, a stair, or a part is placed.

## 5. Per-building recipes

Footprint dimensions are from OSM, as oriented bounding box long x short in meters. "Levels" are OSM `building:levels` when present, otherwise estimated.

### Zone A: Historic core

**Kirkland Hall** (OSM way 544397715, 54 x 45 m, area 1,396 m2). Style: Italianate rebuild of a Victorian Gothic original, rebuilt after the 1905 fire with one tower [S].
- Photos: Vandy-kirkland.jpg, VandyKirklandTower.JPG, KirklandHallSteps.jpg, KirklandHallVU.JPG, KirklandVanderbilt.JPG, Vandy_Old_Main.jpg (the original two-tower building).
- Massing [P]: a long main block with projecting wings, three main floors plus a raised basement, and one tall clock tower near the front.
- Walls: brick_red_dark with limestone bands at each floor and a limestone cornice with crenellated parapet (P04) along the whole roofline [P].
- Windows [P]: ground floor segmental-arched windows with stone voussoirs. Second floor tall windows with arched heads, grouped in pairs, stone sills. Third floor smaller square-headed windows under the cornice. The word KIRKLAND HALL is carved in the frieze above the entrance bay [P]. You may skip the lettering.
- Entrance [P]: central bay projects slightly. A pointed (Gothic) arch limestone portal with clustered colonnettes and a gabled hood, double wood doors with a glass transom, flanked by small stone pinnacles on the gable. Reached by a wide masonry stair (P01) with cheek walls and an iron lamp standard at the foot.
- Tower [P]: slender square brick shaft rising from behind the front facade, with limestone bands, four clock faces, and a stone-capped top with a small crenellated cornice. Check lidar tower height against the photo ratio: in the photos the tower rises well above the main roofline [P], roughly 1.5 to 2 times its height [I]. If lidar gives a much lower tower, the scan clipped it.
- Roof: flat or very low, hidden behind the parapet [P].
- Parts: P01, P04, P05, P06, P20, P31. Add a flag pole at the roof [I].
- Confidence: high on style, medium on window counts.

**Benson Science Hall** (OSM way 544413708, 30 x 27 m).
- Photos: BensonHall.jpg, BensonScience.JPG, BensonSci.JPG, Vanderbilt_Benson_Science_Hall.jpg.
- Style [P]: Second Empire. Red brick, rusticated stone base, symmetrical, central pavilion with a tall mansard tower, slate mansard roof with dormers on the main block, cresting on the ridges.
- Windows: round-arched on the ground floor with stone surrounds, tall segmental or round-headed above, stone sills.
- Entrance: central round-arched door with a small stair (3 to 5 steps) and iron railings [P].
- Parts: P21 (mansard plus tower), P05, P06, P01 small, P34 chimney.
- Confidence: high.

**Vaughn House** (OSM way 544597162 for Vaughn Home 20 x 19 m and 544597204 for Vaughn House 62 x 17 m; check which is the house in the photos).
- Photos: Vaughn_House.jpg, Vaughn_House_2.jpg, RobertPennWarrenCenterForHumanities.JPG.
- Style [P]: Victorian brick house with Gothic details. Two floors plus an attic, steep gabled roof with a dormer window that has a pointed-arch opening, a bay window with a metal hip roof (standing-seam, dark gray), and a one-story front porch with thin white colonnettes.
- Parts: P03 (porch), P34 chimney, P31.
- Confidence: medium. The footprint IDs need checking against the map.

**West Side Row (HABS Building D) faculty houses** (historic, Commons category "Vanderbilt University, West Side Row, ... HABS", 7 photos, public domain).
- Style [P]: 1870s brick Victorian Gothic faculty houses, two stories, steep gables with decorative bargeboard and brackets over doors, tall narrow windows with stone sills and lintels, chimney, and exterior wrought and cast-iron stairs along the side walls (these are the most distinctive parts).
- Parts: P02 stairs (use the HABS photos), P03, P34.
- Use these as the template for F1 residence buildings near West End Ave. Check which of those buildings still stand: OSM and the map show only some.

**Furman Hall** (OSM way 261715434, 47 x 37 m).
- Photo: Furman_Hall_at_Vanderbilt_University.jpg (aerial, CC BY-SA 3.0).
- Style [P, aerial only]: light stone-colored upper walls (cream or buff) with gabled bays and a complex roofline. Collegiate Gothic in character. [?] Walls look lighter than the brick buildings. Check a ground-level photo before choosing materials.
- Parts: P04 or gabled stone parapets, P01, P05.
- Confidence: low on materials.

**Alumni Hall** (OSM way 544397714, 50 x 22 m).
- Photos: VanderbiltAlumniHall1.JPG, Alumni_Hall_at_Vanderbilt_University.jpg.
- Style [P]: Collegiate Gothic or Jacobean. Red brick with stone trim, banks of large mullioned windows (about 4 to 6 lights wide) on the upper floors, stepped parapet gables at the roofline, an arched doorway with a stone surround, a small oriel or corbelled window at the corner.
- Parts: P04 stepped, P05, P01 small, P31.
- Confidence: medium.

**Buttrick, Calhoun, Garland Halls** (OSM ways 180245096 85 x 33 m, 261715433 49 x 31 m, 261715432 59 x 40 m with levels=3 and a gabled roof in OSM).
- Photos: Buttrick_Hall.jpg, Calhoun_Hall.jpg, Garland_Hall.jpg (period black and white, CC BY-SA 3.0).
- Style [P]: early 20th-century Collegiate Gothic. Three to four stories on a stone base, red brick above, symmetrical long blocks with a projecting central entrance bay and stone-framed arched door, grouped mullioned windows with stone mullions, stepped or crenellated parapet. Buttrick appears to have a taller central gable.
- Caveat: the photos are old. Current facades may have changed with renovations. Verify with a current photo.
- Parts: P01, P04, P05, P06, P31.

**Memorial Hall** (OSM name not found in the query. Locate it near the Peabody-side edge of old campus: it fronts a lawn).
- Photos: VanderbiltMemorialHall.jpg, MemorialVanderbilt.JPG, VUmemorial.JPG.
- Style [P]: Georgian or classical. Symmetrical two-story red brick block with a central portico of six white columns carrying a pediment with a plain frieze and an inscription band, wide stone steps with iron railings, multi-pane windows on either side, paired entry doors with transom.
- Parts: P11 (six columns), P01 wide, P07, P12.
- Confidence: medium-high.

**Wilson Hall** (OSM way 544413702, 82 x 30 m). No photo seen. Treat as F1 until a photo is added.

### Zone B: Mid-century and modern core

**Benton Chapel** (OSM name not matched, near the Divinity School).
- Photos: Benton_Chapel_Spire.jpg, Benton_Chapel.jpg, Benton_Chapel_at_Vanderbilt_University.jpg, Benton_Chapel_and_Divinity_School.jpg (the last two show the chapel and adjoining Divinity School).
- Style [P]: Mid-century modernist chapel in tan or orange-brown brick. A tall gable end with a narrow tall slot (lancet-like) filled with glass and framed in a lighter material, a separate slender square bell tower with a grid of square louvered openings and a green copper spire.
- Parts: P22.
- Confidence: high on tower and gable, low on the nave length.

**Rand Hall** (OSM way 1465205768, 80 x 42 m) and **Sarratt Student Center** (OSM way 1465205624, 83 x 69 m).
- Photos: RandHall.JPG (public domain), SarratCenter.JPG (public domain).
- Style [P]: late-modern. Red-brown brick walls, plain and flat, with a deep entry recess and a steel-and-glass entry wall with metal letters (the building name in simple lettering is fine as a sign; do not add the university logo). Sarratt has a glass curtain-wall bay over the entrance with a dark steel grid.
- Parts: P32, P30, a bulletin-board kiosk on the Rand wall [P].

**Featheringill / Jacobs Hall** (OSM way 178414029, 117 x 95 m).
- Photo: Featheringill_Hall.png (CC BY-SA 4.0).
- Style [P]: long red brick four-story block, regular ribbon of punched windows with narrow stone or concrete sills, flat roof. F3.

**Eskind Biomedical Library** (OSM way 510204324, 71 x 31 m), **Light Hall** (OSM way 544597164, 71 x 38 m), **Stevenson Center** (OSM ways 544413713 and 544597163, 112 x 76 m), **Langford Auditorium** (OSM way 370611111, 65 x 57 m), **Neely Auditorium** (OSM way 261715435, 44 x 21 m). No photos seen. Use F3 or F6 and mark [?]. Neely Auditorium is a small hall: expect a pediment or a portico in the old-core style, [?].

**Central Library** (the Commons category has VanderbiltLibrary.jpg and Central_Library_of_Vanderbilt_University.JPG).
- Style [P]: red brick, three to four stories, with brick piers, tall narrow windows with white frames, and a stepped parapet along the top and at the end towers. White-trimmed windows set in recessed bays. Entrance in the center under a low arch.
- F3 with a stepped parapet. Check which library building this photo shows.

**Owen Graduate School of Management** (OSM way 285022929, 70 x 68 m).
- Photos: Owen_exterior.JPG (public domain), Owen_School_of_Management.jpg.
- Style [P]: a Victorian-style red brick gabled wing with arched windows and stone trim at the front, joined to modern glass and dark-brick wings behind it.
- Parts: P01 small, P14 arch at the entrance, P32 on the glass wing.

### Zone C: Peabody

**Wyatt Center (former Social Religious Building)** (OSM way 234871501, 58 x 51 m).
- Photos: Wyatt_Center.jpg, WyattCenter.JPG, VandyArches.JPG, ColumnsSkyWalk.JPG, Wyatt1.JPG, VandyWyattCenterPeabodyLawn.JPG, VanderbiltWyattArchitecturalDetail.JPG, plus a historic postcard, Social_Religious_Building,_George_Peabody_College....
- Style [P, S]: classical, anchors the south end of the lawn with arcing colonnades reaching two dormitories [S].
- Massing: a wide central block with a long giant-order Ionic colonnade across the front (about 8 to 10 columns visible in the photos [P]), set on broad low steps. Behind the columns: red brick wall with tall arched French windows with fanlights, stone frames, and a limestone entablature with a balustrade or parapet above. A low saucer dome on a low drum rises from the roof center, seen from the lawn [P].
- Wings: curved open colonnades on each side link to dormitories (see Hank Ingram, Stambaugh, Murray houses).
- Entrance: central doors behind the columns. A smaller pedimented aedicule door on the side elevations, flanked by two columns and pilasters, with round medallions in the brick panels beside the door [P].
- Parts: P10, P11, P12, P13, P07, P14, plus the skywalk (section 6).
- Confidence: high on massing and parts, medium on column count.

**Peabody Library** (OSM way 544597178, 38 x 23 m).
- Photos: Peabody_Library.JPG (CC0), PeabodyLibraryVandy.JPG, VanderbiltPeabodyLibrary.JPG.
- Style [P]: two-story red brick, with a projecting portico of Ionic columns (about 4 across, two deep) under a pediment, tall arched windows on the front bay, stone steps. Side elevations have a column pair at one end.
- Parts: P11, P10 (reduced), P01, P07.

**Home Economics Building (6 Magnolia Circle)** (OSM way 544597166, 55 x 27 m, 3 levels) and **Mayborn Building** (OSM way 370608830, 42 x 40 m, 2 levels), twin buildings [S].
- Photo: Home_Economics_Building.jpg (historic, ivy-covered, CC BY-SA 3.0).
- Style [P, S]: red brick with a pair of tall columns flanking the entrance, large tall windows with stone surrounds, and ivy on the walls in the old photo. Mirror the Home Ec model across the lawn axis to build Mayborn [S]. A modern connector building joins them now [S].
- Parts: P10 (two columns), P07, P12, P31.

**Other Peabody buildings** (OSM ways: Jesup Psychology 544597181 33 x 31 m 3 levels, Hobbs Laboratory 544597182 45 x 25 m 4 levels, Payne Building 370608831 39 x 22 m 3 levels, Peabody Administration 544597177 42 x 18 m, Cohen Memorial Hall 486160405 31 x 31 m 3 levels, Memorial House 422239142). F2. Cohen Memorial Hall has a classical portico: see Cohen_Memorial.jpg.

**Peabody dormitories** (Hank Ingram House 544597172: 68 x 24 m, 7 levels; Stambaugh 544597173; Murray 544597174: 45 x 18 m, 4 levels). F2 with a colonnade link to the Wyatt arcs.

**Commons Center** (OSM way 370608816, 71 x 63 m, 3 levels).
- Photos: The_Commons_Center_Lawn_at_Vanderbilt_University.jpg (CC BY-SA 4.0), Commons_Center_at_Vanderbilt_University.jpg (CC0).
- Style [P]: a long symmetrical red brick building with a central pedimented or gabled pavilion, light trim, set at the end of a broad lawn. Around it: low red brick retaining walls with brick steps and black iron lamp standards, and bike racks [P].
- Parts: P01 brick stair, brick retaining walls (section 6), lamps.
- Confidence: medium.

### Zone D: New residential colleges

**E. Bronson Ingram College** (Commons: E._Bronson_Ingram_College.jpg, CC BY-SA 4.0).
- Style [P, S]: red brick, limestone, Indian sandstone, crab orchard sandstone [S]. A tall slender brick bell tower with pointed-arch openings and a pointed cap, a steep slate roof with several small dormers, large stone-framed mullioned window bays in the main hall, and a stone entry porch.
- Parts: P23, P21 (dormers), P14.

**Rothschild College** (Vanderbilt_Rothschild_Snow.jpg, CC BY 4.0).
- Style [P]: red brick with round-arched arcades, stone quoins and keystones, iron lanterns on the walls, tall narrow windows with stone sills, gray slate roof.
- Parts: P14, lanterns.

**Zeppos College and West End Tower** (ZepposCollege.jpg, CC BY-SA 4.0, West_End_Tower.jpg, CC BY 4.0).
- West End Tower [P, S]: a very tall dark-red brick shaft, rectangular plan, with a band of arched openings and a crenellated or corbelled top. The tallest object in the area. Use lidar for height.
- Zeppos College [P]: red brick gabled building with stone trim next to the tower. A classical white columned building appears on the left of the photo, that is Peabody-side, not Zeppos.
- Parts: P23, P04.

**Carmichael College** [S]: brick, Indiana limestone, Tennessee crab orchard stone. No photo seen. F5.

### Zone E: Medical, athletics, Rec

**FirstBank Stadium (Vanderbilt Stadium)** (Commons: Vanderbilt_Stadium_in_Nashville,_TN.jpg, CC BY 4.0, and a 1920s aerial Dudley22.jpg, public domain).
- Style [P]: an oval or horseshoe bowl, field running roughly east-west. West side has the tall grandstand with a roof canopy and suites. East side is a lower bowl with a gray metal roof canopy seen from above. Open end zone to one side.
- Build: a field slab, two tiers of seating as stepped quads (about 30 degree slope), a roof over the west grandstand, concrete frame columns every 8 m, an entrance ring of ramps and stairs. Seat blocks use a repeated stripe texture, not seat meshes.
- Do not add the field logo or lettering.

**Hawkins Field** (Hawkins_Field.JPG, public domain).
- Style [P]: a small baseball park with a brick backdrop building behind the outfield wall, a low roof over the grandstand behind home plate, and the green outfield wall. Diamond geometry is a regular baseball field, scale to the footprint.

**Recreation and Wellness Center** (OSM way 544597213, 169 x 147 m, huge). No photo seen. F6 with large glazed bays and a brick base [?]. Use a single low massing plus a few glazed entrances.

**Medical Center and VA** [?]. F6.

**Blair School of Music** (OSM way 256716167, 140 x 60 m) and **Ingram Center for the Performing Arts** (OSM way 256716252, 54 x 38 m). No photo seen. [?] Use F1 or F2 until checked.

## 6. Site parts not in any building scan

These are not part of any footprint. Place them as instanced props or small static meshes.

| Part | Where | Recipe |
|---|---|---|
| Pedestrian bridge over a main road [P] | Vanderbilt and Peabody footbridges, over 21st Ave and West End Ave | Steel truss, 3 m wide, about 5.5 m clear height, enclosed with mesh. Arched sign lettering on the side: omit the sign and the V logo [project rule]. Photos: Vanderbiltbridge.jpg, Peabodybridge.jpg, VandyBridge.jpg. |
| Skywalk / colonnade link [P] | Peabody lawn, Wyatt arcs | Open colonnade 3 m wide with a flat roof on the same Ionic columns (ColumnsSkyWalk.JPG) |
| Black iron lamp standard [P] | Commons, Kirkland stair, Rothschild | 3 m post, globe or lantern head. Instance 300 or more along paths |
| Brick retaining wall with steps [P] | Commons Center terraces | 0.5 m thick, 0.8 to 1.2 m high, brick_red, stone coping |
| Bike rack [P] | At building entrances | 1.8 m inverted U rack, instance |
| Oaks and magnolias [P] | Alumni Lawn, Buttrick oak, Peabody lawn | Large canopy trees (15 to 20 m). Use a few tree variants. Buttrick oak photo: ButtrickOak.JPG |
| Benches, trash cans | Paths | Standard instances |
| Notice kiosks [P] | Rand Hall wall | Small panel on a wall |
| Statues and monuments [?] | Alumni Lawn | Needs photos. Keep generic, no real people |

## 7. Reference images used

All from Wikimedia Commons. Open each page to read the author, date and license before relying on it. Page URL pattern: `https://commons.wikimedia.org/wiki/File:<name>`.

| Subject | Files | License seen |
|---|---|---|
| Kirkland Hall | Vandy_Old_Main.jpg, Vandy-Kirkland-2.jpg, VanderbiltKirklandHall.jpg, KirklandHallSteps.jpg, KirklandFall.jpg, KirklandHallVU.JPG, KirklandVanderbilt.JPG, Kirklandupright.jpg | Public domain |
| Kirkland Hall | Vandy-kirkland.jpg, VandyKirklandTower.JPG, VanderbiltKirlandTower2.JPG, Kirkland_Hall_with_two_Towers.jpg | CC BY-SA 3.0 |
| Wyatt Center | Wyatt_Center.jpg, WyattCenter.JPG | Public domain |
| Wyatt Center | VandyArches.JPG, ColumnsSkyWalk.JPG, Wyatt1.JPG | CC0 |
| Wyatt Center | VandyWyattCenterPeabodyLawn.JPG, VanderbiltWyattArchitecturalDetail.JPG | CC BY-SA 3.0 |
| Peabody Library | Peabody_Library.JPG, Librarycafe.JPG | CC0 |
| Peabody Library | VanderbiltPeabodyLibrary.JPG, PeabodyLibraryVandy.JPG | CC BY-SA 3.0 |
| Benton Chapel | Benton_Chapel_Spire.jpg | Public domain |
| Benton Chapel | Benton_Chapel.jpg, Benton_Chapel_and_Divinity_School.jpg | CC BY-SA 3.0 |
| Benton Chapel | Benton_Chapel_at_Vanderbilt_University.jpg | CC BY-SA 4.0 |
| Buttrick, Calhoun, Garland, Alumni, Wesley | Buttrick_Hall.jpg, Calhoun_Hall.jpg, Garland_Hall.jpg, VanderbiltAlumniHall1.JPG, Alumni_Hall_at_Vanderbilt_University.jpg | CC BY-SA 3.0 |
| Memorial Hall | VanderbiltMemorialHall.jpg, MemorialVanderbilt.JPG | Public domain |
| Memorial Hall | VUmemorial.JPG | CC0 |
| Benson Hall | Vanderbilt_Benson_Science_Hall.jpg, BensonHall.jpg, BensonScience.JPG, BensonSci.JPG | Public domain |
| Vaughn House | Vaughn_House.jpg, Vaughn_House_2.jpg, RobertPennWarrenCenterForHumanities.JPG | CC BY-SA 3.0 |
| West Side Row (HABS 1971) | 7 images in the Commons category "Vanderbilt University, West Side Row, West End Avenue and Twenty-fourth Avenue, South, Nashville, Davidson County, TN HABS" | Public domain (Library of Congress) |
| Library, bridges | VanderbiltLibrary.jpg, Central_Library_of_Vanderbilt_University.JPG, Vanderbiltbridge.jpg, VandyBridge.jpg | Public domain |
| Library, bridges | Peabodybridge.jpg, VanderbiltFootbridge.JPG | CC BY-SA 3.0 |
| Rand, Sarratt, Owen, Hawkins | RandHall.JPG, SarratCenter.JPG, Owen_exterior.JPG, Hawkins_Field.JPG | Public domain |
| Commons Center | Commons_Center_at_Vanderbilt_University.jpg | CC0 |
| Commons Center | The_Commons_Center_Lawn_at_Vanderbilt_University.jpg | CC BY-SA 4.0 |
| Residential colleges | E._Bronson_Ingram_College.jpg, ZepposCollege.jpg | CC BY-SA 4.0 |
| Residential colleges | Vanderbilt_Rothschild_Snow.jpg, West_End_Tower.jpg | CC BY 4.0 |
| Furman, Owen alt, Home Ec, Cohen, Featheringill | Furman_Hall_at_Vanderbilt_University.jpg (CC BY-SA 3.0), Owen_School_of_Management.jpg (CC BY-SA 3.0), Home_Economics_Building.jpg (CC BY-SA 3.0), Cohen_Memorial.jpg (CC BY-SA 4.0), Featheringill_Hall.png (CC BY-SA 4.0) | as listed |
| Stadium | Vanderbilt_Stadium_in_Nashville,_TN.jpg (CC BY 4.0), Dudley22.jpg (public domain) | as listed |

Licensing rule for this repo:
- Copies are saved in `data/reference/<subject>/` (gitignored), downscaled to at most 1280 px wide, with author, license and page URL in `data/reference/ATTRIBUTION.md`. Photos for Peabody, Rand, Sarratt and others are in the same tree.
- Use them as reference only. Do not use them as textures or trace them into shipped meshes unless the license allows: CC BY-SA requires attribution and share-alike on adaptations, which can conflict with a closed private build. Public domain and CC0 files are safe.
- CREDITS.md has a single reference-only row pointing at `data/reference/ATTRIBUTION.md`.

## 8. Spec file format for the agent

For each building, write one JSON record so generation stays data driven. The generated file is `public/world/building-specs.json`, made by `npm run build:specs` from `shared/buildingSpecs.ts` (family defaults and landmark overrides, keyed by exact OSM name). The generator gives every building a spec and writes `docs/building-plan-coverage.md`. Example for Kirkland:

```json
{
  "osmWayId": 544397715,
  "name": "Kirkland Hall",
  "family": "F1",
  "levels": 3,
  "floorHeight": 4.2,
  "wall": "brick_red_dark",
  "trim": "limestone",
  "roof": { "type": "flat", "parapet": "P04" },
  "base": "P05",
  "bands": ["P06"],
  "tower": { "part": "P20", "anchor": "front-center", "heightFromLidar": true },
  "entrances": [{ "part": "P01", "side": "front", "portal": "gothic-arch" }],
  "parts": ["P31"],
  "confidence": "high",
  "refs": ["KirklandHallSteps.jpg", "VandyKirklandTower.JPG"]
}
```

Generation steps:
1. Look up the record by `osmWayId`. If missing, pick a family from section 4 and generate defaults.
2. Extrude to lidar eave height. Cross-check that `levels * floorHeight` is within 15 percent of lidar height. If not, trust lidar and log the mismatch.
3. Build the facade by the family module rule. Place entrances first, then windows.
4. Add each part by ID. Parts are pure functions in `shared/` that return mesh data.
5. Run a test per part: for example the stair part should satisfy `riser * count == plinthHeight` within 1 cm.

## 9. Plan coverage

Every building has a plan. After the bbox fix the OSM query returns 1,096 buildings. All have a spec: 48 are landmark recipes, 227 are decided by name or type rules, 65 are sheds, and 756 are decided by zone. See `docs/building-plan-coverage.md` for counts and the named buildings that still need a reference photo.

Weak spots in the plan:
- The 756 zone-decided buildings are mostly unnamed houses and small buildings in the city and core zones. Their spec is a family default with low confidence. Zone rectangles in `shared/buildingSpecs.ts` are crude and should be replaced with hand-drawn polygons.
- OSM has no names for Ingram, Rothschild, Zeppos or Carmichael Colleges, or West End Tower. Find their ways by location and add them to `LANDMARKS` by exact name or id.
- Landmark entries marked `needsPhoto` have a plan, but only family defaults for facade detail.

## 10. What is still missing (to close before modeling the whole campus)

1. Photos of Wilson Hall, Neely, Langford, Eskind, Light, Stevenson, Blair, Medical Center North, VA, the Rec Center, and Carmichael College. Mapillary street-level views or Vanderbilt news photos would fill these.
2. Current photos of Buttrick, Calhoun, Garland. The ones seen are old.
3. A map of which West Side Row houses still stand.
4. Exact stair geometry for Kirkland (two side flights or one central). Look at KirklandHallSteps.jpg at full size.
5. Real building heights: wait for the lidar step.
6. Confirm Memorial Hall's OSM way, and the OSM IDs for Benton Chapel, the colleges, and Medical Center North.
7. Decide whether to show Branscomb Quad as it was. It is being demolished [S].
