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
