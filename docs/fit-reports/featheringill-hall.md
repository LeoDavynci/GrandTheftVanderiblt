# Featheringill / Jacobs Hall fit validation, round 4 (OSM way/178414029)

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
