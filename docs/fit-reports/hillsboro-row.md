# Hillsboro Village shop row fit report

Branch fit/hillsboro-row, commit 369e8f4. Round 1. Scored against Street View references only.

**Score: 76 / 100** (42 of 55 judgeable points). Below the 90 pass bar. Plan and site parts (45 of the 100 rubric points) are excluded, so read this as a front-facade score.

`npm test`: pass (76 files, 420 tests). `npm run build`: pass. `tools/fit/score.ts` does not exist, so the score is rubric-only.

Renders are current: clean set 00:03:46 to 00:03:52, normal set 00:06:38 to 00:06:54, last source edit 00:02:39 (Dec 8). Signs, logos, the flag painting and murals were not counted.

## Items

| Item | Result | Points |
|---|---|---|
| Plan and silhouette from above | could not judge (no aerial reference) | excluded (20) |
| Heights within 10 percent | CLOSE | 12 / 15 |
| Roof shapes and colors (street-visible only) | CLOSE | 8 / 10 |
| Facade | CLOSE | 10 / 15 |
| Site parts | could not judge (photos show no stair, ramp, patio, fence, wall or level change) | excluded (25) |
| Colors and materials | CLOSE | 7 / 10 |
| No regressions | MATCH (code change is opt-in only, tests pass; other buildings not re-rendered) | 5 / 5 |

If the missing brick sidewalk and planters were counted as site parts, that item would be 0 / 25 and the score would be 53 (42 / 80).

### Facade zones (3 points each)

| Zone | Result | Points | Notes |
|---|---|---|---|
| Greenery Co | CLOSE | 2 | Gables, six upper and three gable windows match. Ground floor is two flat dark slabs with no white piers or mullions. Window surrounds are tan, photo is white wall with dark frames. |
| Rebecca James (blue and stone) | CLOSE | 2 | Arched door and layout match. Awning is far too thin. |
| Peacock (two black fronts) | CLOSE | 2.5 | Pier, tan band, door and window placement match. Tall black pilaster at the north end is missing. |
| Village Tavern | CLOSE | 2 | Silhouette and upper panel match. Door and windows are laid out wrong, cream trim lines are missing. |
| Pangaea | CLOSE | 1.5 | Shop windows too short, no mullions or frames, white band not in photo. |

Zone total 10 of 15.

### Heights

Estimated from photo pixels (focal length about 285 px on the 800 px shots, which also lines up the store edges), about 0.4 m uncertainty.

| Part | Model m | Photo m | Result |
|---|---|---|---|
| Greenery gable peaks | 8.2 | 7.1 to 7.5 (lidar 7) | OFF, 9 to 15 percent high |
| Rebecca James blue parapet | 6.0 | 6.6 | borderline, 9 percent low |
| Stone front, Peacock | 5.8 to 6.0 | 5.9 to 6.2 | MATCH |
| Tavern | 7.2, crest 7.8 | 7.6 | MATCH |
| Pangaea parapet | 6.0 | 6.2 | MATCH |

## Page errors

**Bug: Pangaea south wall is grey on its lower half**

In `fit-hillsboro-row-belcourt-corner-clean.png` the Belcourt Ave wall is pink on top and plain grey below, rising toward the rear. The photo shows paint to the ground (murals aside). Cause: Pangaea's volumes set no `solidWall`, so `src/world/buildingMassing.ts` line 468 gives them the default stone plinth (`baseH`). The other four shops set `solidWall` and get none.

**Fix Required:** set `baseH: 0` in the Pangaea massing.

(-2 points, in colors)

**Bug: Speckled gable edges and streaked shadows on Greenery**

The stepped white slabs leave brown dots along all three gable edges, and the white front shows jagged streaks. A thin red sliver also shows at the Greenery and Rebecca James junction.

**Fix Required:** use a white gable end instead of stacked slabs, or widen each slab step by 0.1 m; close the junction sliver.

(-1 point, in colors)

## Numeric fixes, ranked by points recovered

1. Greenery gables (heights 2, roof 1): `GABLE_RISE` 2.6 to 1.7 (peak 7.3 m), front roof `ridge` 2.0 to 1.4; gable windows y 5.85 to 5.65, height 1.05 to 0.8. (3)
2. Pangaea: `baseH: 0` so the south wall is pink to grade (colors). (2)
3. Pangaea front: shop glass top 3.1 to 3.8 m, 0.08 m warm wood mullions about every 0.8 m, delete the white band at y 3.4 (facade). (1.5)
4. Rebecca James: awning y0 2.95 to 2.4, h 0.4 to 1.2; stone front from flat grey to mottled tan and brown (facade). (1)
5. Rebecca James blue parapet 6.0 to 6.5 m (heights). (1)
6. Tavern: door `u` -1241.2 to -1239.7; replace the two windows with one, u [-1243.3, -1240.8], y 0.6 to 2.8; 0.12 m cream trim lines around the front and upper panel (facade). (1)
7. Greenery ground floor: 0.35 m white piers making three bays, 0.08 m dark mullions every 1.2 m; upper window surrounds white, not tan (facade). (1)
8. Greenery gable dots, streaked shadows and junction sliver (colors). (1)
9. Peacock: 0.6 m black pilaster at the north end (u about -1228.4), top 6.4 m (facade). (0.5)
10. Flagpole on the roof behind Peacock, about 4 m above the parapet, estimate (roof). (0.5)
11. Greenery: small white chimney or end parapet at each end of the gable roof, about 0.6 x 0.6 m to 7.5 m, estimate (roof). (0.5)

Not scored: brick paver sidewalk from storefronts to curb in place of the grass strip, planting bed at Greenery, planter at the Tavern.

## Could not judge

- Plan from above, roof shapes behind the parapets, rooftop equipment, flat roof color: no Google Earth or aerial shot. Capture one top-down and two high obliques (NE and SE).
- Rear walls: party walls with the Belcourt Theatre.
- Greenery north side: abuts the credit union.
- North oblique: the row is tiny and mostly hidden. South obliques are blurry, used for context only. Sharp shots from 25 to 30 m up and down the street would settle front setbacks and awning depths.
- Pangaea south side detail: only one distant view. A straight-on shot from across Belcourt Ave would settle its openings.
- Frame rate: not judged here.

## Round 2

Commit 509b52a, same scale and exclusion rules as round 1. References now include a Maps satellite top-down.

**Score, comparable to round 1's 76: 88 / 100** (48.5 of 55). Plan and site parts excluded, roof judged from the street.

**Score with the satellite plan item: 87 / 100** (65.5 of 75). Plan added, roof also judged from above. Both are below the 90 pass bar.

`npm test`: pass (76 files, 420 tests). `npm run build`: pass. `tools/fit/score.ts` does not exist, so the score is rubric-only.

Renders are current: clean set 08:10:34 to 08:10:38 (Dec 8), after the source edit (08:09:16) and specs rebuild (08:09:33). `public/world/building-specs.json` and `docs/building-plan-coverage.md` have uncommitted changes. Signs, logos and murals omitted by design; sidewalk and planters out of scope.

| Item | Round 1 | Round 2 comparable | With satellite |
|---|---|---|---|
| Plan and silhouette (20) | excluded | excluded | CLOSE 18 |
| Heights (15) | 12 | MATCH 15 | 15 |
| Roof shapes and colors (10) | 8 | CLOSE 9 | CLOSE 8 |
| Facade (15) | 10 | CLOSE 11.5 | 11.5 |
| Site parts (25) | excluded | excluded | excluded |
| Colors and materials (10) | 7 | CLOSE 8 | 8 |
| No regressions (5) | 5 | MATCH 5 (judged from the diff and current renders; round 1 images were overwritten, and the new door overlap is charged under facade) | 5 |

Plan: seam spacing on the satellite gives about 7.5, 5.1, 21.6 and 15.3 m (Pangaea, Tavern, Rebecca James plus Peacock, Greenery) against 6.9, 5.4, 22.5 and 14.8 m in the model. Depth about 21 m against 22.6 m. The satellite shows Greenery's rear about 2 m shallower than its neighbour; the model rear is one straight line.

Heights: gable peaks 7.3 m and blue parapet 6.5 m now match. Others unchanged and within 10 percent (about 0.4 m photo uncertainty).

Facade zones: Greenery 2.5, Rebecca James 2.5, Peacock 2.5, Village Tavern 2, Pangaea 2 (each of 3).

### Page errors

**Bug: Village Tavern and Peacock doors overlap**

The `storefront` door style adds 0.8 m sidelights on each side, so a 1.1 m door draws 2.9 m wide. The Tavern door spans u -1241.15 to -1238.25: it overlaps the Tavern window and crosses into Peacock. The Peacock south door spans -1239.1 to -1236.3. The two assemblies interpenetrate in `fit-hillsboro-row-front-tavern-clean.png`. The photo shows two separate narrow doors.

**Fix Required:** in `shared/offcampus/hillsboro-row.ts`, pass `{ glazed: true }` (no `storefront`) to `T.door` and to both `P.door` calls.

(-1 point, facade)

**Bug: Streaked shadows, gable edge dots and junction sliver remain on Greenery**

The white wall still has jagged grey streaks, the gable edges still show dots, and a thin red-brown sliver still shows at the Greenery and Rebecca James junction.

**Fix Required:** replace the stacked gable slabs with a white gable end, check the white wall for shadow acne from the proud slabs and overlapping volumes, and close the junction gap.

(-2 points, colors)

### Remaining fixes, ranked

1. Doors, as above. Tavern and Peacock zones (facade, about 1).
2. Greenery streaks, dots and sliver (colors, 1 to 2).
3. Pangaea: one continuous storefront u [-1250.3, -1244.4], y 0.5 to 3.3, with a wood transom bar at y 2.6, and a narrow `{ glazed: true }` door (facade, 1).
4. Greenery rear w 264.3 to about 266.3 (plan, 1, satellite score only).
5. Tavern body `roofColor` from default light grey to a dark tone (roof, 1, satellite score only).
6. Greenery upper and gable window surrounds tan to white with dark frames (facade, 0.5; asked in round 1, not applied).
7. Rooftop units, estimates, 0.8 m tall: Peacock and Rebecca James skylight grid near u -1230, w 275, 4 x 2 m, and a duct run u -1231 to -1224, w 270.5 to 273; Greenery cluster u -1212 to -1206, w 270 to 278 (roof, 0.5, satellite score only).
8. Flagpole top 10.4 to about 13 m; it barely clears the parapet next to the photo (roof, 0.5).
9. Rebecca James stone front: mottle with a few darker stone patches, and add the arched transom over the door (colors and facade, 0.5).

Fixes 1 to 3 should put both scores at about 90 or above.

### Could not judge

- The Rebecca James and Peacock roof seam (continuous white membrane), and roof parts under Maps pins and labels.
- Greenery's 0.85 m front setback (a few pixels on the satellite).
- Roof heights, parapet depth and unit heights from a single top-down; high NE and SE obliques would settle them.
- Rear walls, Greenery north side, detail on the Pangaea south side, and the blurry south obliques, as in round 1.
- Frame rate.

## Round 3

Commit 723bf64 (final), same scale and exclusion rules as rounds 1 and 2.

**Score, comparable to 76 and 88: 93 / 100** (51 of 55). Plan and site parts excluded, roof judged from the street.

**Score with the satellite plan item, comparable to 87: 93 / 100** (69.5 of 75). Both pass the 90 bar.

`npm test`: pass (76 files, 420 tests). `npm run build`: pass. `tools/fit/score.ts` does not exist, so the score is rubric-only.

Renders are current: clean set 08:21:05 to 08:21:10 (Dec 8), after the source edit (08:19:36) and specs rebuild (08:19:37). `public/world/building-specs.json` and `docs/building-plan-coverage.md` still have uncommitted changes.

| Item | Round 1 | Round 2 comparable / satellite | Round 3 comparable / satellite |
|---|---|---|---|
| Plan and silhouette (20) | excluded | excluded / 18 | excluded / CLOSE 19 |
| Heights (15) | 12 | 15 / 15 | MATCH 15 / 15 |
| Roof shapes and colors (10) | 8 | 9 / 8 | CLOSE 9.5 / 9 |
| Facade (15) | 10 | 11.5 / 11.5 | CLOSE 13 / 13 |
| Site parts (25) | excluded | excluded | excluded |
| Colors and materials (10) | 7 | 8 / 8 | CLOSE 8.5 / 8.5 |
| No regressions (5) | 5 | 5 / 5 | MATCH 5 / 5 |

No regressions: the only shared code change is the opt-in `gableTone`, which defaults to the old brick color. Other buildings were not re-rendered.

Facade zones (of 3): Greenery 2.5, Rebecca James 2.5, Peacock 3, Village Tavern 2.5, Pangaea 2.5.

Confirmed fixed: door overlap, gable edge dots, Greenery junction sliver, Greenery rear setback, Tavern roof color, flagpole height (top 13 m), continuous Pangaea storefront (glass 0.5 to 3.3 m) with transom.

### Page errors

**Bug: Streaked shadows remain on the Greenery front**

`fit-hillsboro-row-front-greenery-clean.png` still shows ladder-shaped grey blotches beside the upper windows, a ragged shadow band across the white wall and streaks at the foot of the ground floor glass. The photo wall is evenly white. The cause was not verified.

**Fix Required:** find the caster (shadow bias on this front, or proud and overlapping geometry) and remove the blotches.

(-1.5 points, colors)

### Remaining mismatches, ranked

1. Greenery streaked shadows (colors, 1.5).
2. Greenery upper and gable window surrounds tan to white with dark frames (facade, 0.5; asked in rounds 1 and 2).
3. Rebecca James: arched transom over the stone front door and a few darker stone patches (facade, 0.5).
4. Rooftop units: Greenery has one solid 6 x 8 m block where the satellite shows several small units; split into about four 1.5 x 2 m boxes, and add the duct run u -1231 to -1224, w 270.5 to 273 (roof, 0.5, satellite score only).
5. Pangaea window frames are dark brown; the photo reads as a warmer yellow wood (facade, 0.5).

### Could not judge

Same as round 2: site parts, rear walls, Greenery north side, Pangaea south side detail, blurry south obliques, roof heights from a single top-down, and frame rate. High NE and SE obliques would settle the roofs. Brick sidewalk and planters remain out of scope.
