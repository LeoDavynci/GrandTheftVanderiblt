# Medical Center North fit report (relation/10973063)

**Score: 76 / 100** (71 of 93 judgeable points). Pass bar is 90, so this does not pass. Rubric-only score, one pass, from the contact sheets and reference images. No floor plans.

Out of scope and not counted: Werthan Building (way/544597155), Zerfoss, Stevenson, MRB III, hospital.

| Item | Result | Score |
|---|---|---|
| Plan and silhouette | MATCH/CLOSE | 18 / 20 |
| Heights | MATCH | 14 / 15 |
| Roofs | CLOSE | 8 / 10 |
| Facade | CLOSE | 10 / 13 (2 unjudged) |
| Site parts | CLOSE | 10 / 20 (5 unjudged) |
| Colors and materials | CLOSE | 7 / 10 |
| Visible defects | CLOSE | 4 / 5 |

## Items

**Plan and silhouette (CLOSE, 18/20).** Round Wing, link wing, southwest wing, drive circle, quadrangle with corner towers and chimney, glass tower and 21st Ave wings are all present and well placed. The top render is too fogged to check small notches.

**Heights (MATCH, 14/15).** Round Wing level with the link wing, three storey southwest wing, tall block, towers and glass tower all read correctly. No error over 10 percent seen.

**Roofs (CLOSE, 8/10).** Flat roofs, penthouse, cooling towers and plant read well. Glass tower roof renders orange brown; photos show light warm grey.

**Facade (CLOSE, 10/13).**
| Zone | Result | Fix |
|---|---|---|
| Round Wing | CLOSE | Stair strip panels dark teal, should be pale mint. No brick base or louvred grille under the first ribbon windows (about 0 to 2 m above grade). |
| Link wing and hospital entrance | CLOSE | 4 ribbon rows modelled, 2025 view and 1979 photo show 3. Remove the y=20.2 row (keep 23.6, 27.0, 30.4), leaving about 8 m of blank brick above the canopy. |
| Southwest wing and main doors | MATCH | Lettering, paired windows, piers and canopy match. |
| 1920s core | CLOSE | Stone sills, lintels and bands read faint; widen or lighten them (about 0.2 m white). Chimney upper shaft reads pale in Google Earth, render is all brick. |
| Glass tower | CLOSE | Missing dark lettering on the south face near the upper third (about 8 x 1.5 m, y about 40 m; position estimated). |
| 21st Ave brick wings | CLOSE | Judged from aerials only. |
| Chapman Quad porch and wings | Could not judge | No render camera. |

**Site parts (10/20).** 14 parts seen in photos, 11 judged.
| Part | Result | Fix |
|---|---|---|
| Southwest wing door canopy and piers | MATCH | none |
| Hospital entrance canopy | MATCH | none |
| Round Wing entry canopy and walk | MATCH | none |
| Round Wing low podium wall | CLOSE | White upper band reads mid grey; lighten. |
| South lawn path | CLOSE | Path exists; edge planting absent (counted under planting). |
| Round Wing sidewalk and curb | CLOSE | Add 0.15 m curb along the west walk. |
| Drive circle island | CLOSE | Grass in render; photo shows a paved aggregate island with a raised curb (0.15 m). |
| South court plaza (southwest wing to glass tower) | OFF | Add red brick paving about 50 x 25 m with 3 to 4 planting beds and 6 trees; replace the brown dirt patches. |
| Hedges, shrubs, small trees | OFF | Round Wing west: 1.0 m hedge about 15 m long, one 5 m conical evergreen, five 1.2 m shrubs. Drive circle corner: two 6 m young trees and 1 m deep beds along the walls. |
| Lamp posts and sign stand | OFF | Add 2 posts 4.5 m tall on the drive circle walk and one 1.5 m sign stand. |
| Low brick wall at drive circle corner | OFF | Add about 10 m of 1.0 m brick wall with stone cap. |
| Low block walk canopy (2013) | Could not judge | In the data, no matching render view. |
| Roof stair by penthouse | Could not judge | Too small in renders. |
| Chapman Quad steps, walk, benches, urns, lanterns, sculpture plinth | Could not judge | No render view. From the 2018 photo, check for 2 wall lanterns, 2 urns, 3 benches and a 1.4 m sculpture plinth. |

**Colors and materials (CLOSE, 7/10).** Brick reads darker maroon than the photos on shaded south and west faces. Round Wing is a cool grey, photos show warm cream. Stair strip, chimney and glass tower roof as above.

**Visible defects (CLOSE, 4/5).** A small white shard sits on the south lawn (se render near pixel 435,535; sw render near 835,543). Check whether it is stray geometry or an intended prop. No floating or clipping building parts seen.

## Ranked fixes
1. South court: brick plaza about 50 x 25 m, beds, 6 trees, no dirt patches.
2. Planting: 15 m hedge, 5 m evergreen, 5 shrubs, 2 young trees.
3. Two 4.5 m lamp posts and a 1.5 m sign stand.
4. 10 m x 1.0 m brick wall with cap at the drive circle corner.
5. Link wing: 3 ribbon rows, not 4 (drop y=20.2).
6. Glass tower: light warm grey roof and south face lettering.
7. Round Wing: mint stair panels, warm cream concrete, brick base and grille to about 2 m.
8. Drive circle island: paved, 0.15 m curb, no grass.
9. Stone trim on the 1920s core and a pale upper chimney shaft.
10. Curb on the Round Wing walk; check the white shard.

## Unusable or missing angles
- No render matches `web/chapman-quad-2018.jpg`. This is the most detailed facade on the building and it is unscored. Add a quad camera looking south at the porch.
- No render matches `sv-south.png` (partly tree blocked) or `ge-close-sw.png`. Add both cameras.
- `sv-east.png` is mostly the Werthan Building. A 21st Ave view of the brick wings north and south of it would let that zone be judged at street level.
- Aerial and top renders are heavily fogged. Capture them with fog off.
- The 1979 photos were used only where newer views agree.

## Round 2 (2026-12-14, not re-scored)
Applied: three ribbon rows on the link wing; glass tower roof light warm grey; Round Wing warm cream concrete, mint stair panels,
brick base and grille, brighter podium band; paved drive circle island with curb; low wall and sign stand at the drive circle
corner; hedge, evergreen, shrubs and entrance beds; south court brick paving and beds (which also covers the grey shard on the
lawn); taller stone courses, no longer cut into dashes on blank walls; pale upper chimney shaft; lighter brick. From our own
check of the two unscored angles: Chapman Quad wings no longer show tiled sashes between the fitted windows, stone panels
between storeys, paler porch and oriel with side lights, lanterns, urns, third bench, sculpture plinth, side path to the west;
roof stair moved to the south face of the tall block, with the brown roof, duct and penthouse door from the close view.

## Refine (2026-12-15, not re-scored)
User request. Round Wing: the ribbon windows now lean out at the top under their ledges on every bay but the upright stair and
entrance strip (opt-in `canted`), five storeys instead of six as in Street View and Google Earth, tan brick spandrels, deeper
fins and roof rim, brick base and grille raised above the ground. Trees: around this building and Zerfoss, a tree whose crown
would poke into a wall, canopy or sail is shrunk to fit or left out (`src/props/treeWalls.ts`, 35 shrunk and 31 left out).

## Still open
- Glass tower lettering: the dark patches low on the south face (about y 27, not the upper third) cannot be read as letters in
  any frame, so nothing was added.
- Lamp posts and the young trees were not added. The campus lamp and tree data already place them there (clean renders hide them).
- Curb on the Round Wing walk skipped: walks and their edges belong to the campus path system.
- The brown beds south of the court are a campus planting area outside this footprint and were left.
- South court: the small parking apron with cars, raised bed edges and the lawn square are not modelled. Paving outlines are estimates.
- Chapman Quad porch: carved crest, arch mouldings, tracery and carved pinnacles are still flat or missing; oriel sides are square.
- No camera among the seven for the Chapman Quad, the south lawn, the close roof view or a street view of the 21st Ave brick wings.
- Aerial and top renders are heavily fogged, so small roof items cannot be judged from the sheets.
- Brick and pale concrete still read darker than the photos on shaded faces.
- Round Wing lean (0.55 m), floor lines and base heights are estimates from photos.
- Other buildings can still have tree crowns brushing their walls: only the ids in `CONFIG.trees.crownKeepOut` are kept clear.

The [December 17 south plaza pass](medical-drive.md) updates the entrance canopy, landscape, bronze marker and loop sculpture.
