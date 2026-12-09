# Garland Hall (slug garland) fit report, round 5, exterior only

Rubric-only score (tools/fit/score.ts does not exist). Denominator 100, same scale as rounds 1 to 4.

## Score: 89 / 100 (round 4: 85, round 3: 83, round 2: 77, round 1: 70). Reaches 90? no, 1 point short.
## Rock garden: 7 / 10 (also scored inside Site parts below)

Freshness: shared/fitGarland.ts and shared/fitGarlandGarden.ts last edited 11:10:50. Every normal render is dated 11:19 or later and every -clean render 12:23 or later, so all frames post-date the source. No re-render needed. Clean renders hide vegetation, so planting was judged from the normal frames.

Checks: `npm run build` pass (chunk size warning only). `npm test`: 593 pass, 1 fail, the known Kissam "climbs the main stair" timeout. The boulder test failures from round 4 are gone.

## Per-item table

| Item | Pts | Got | Verdict | Notes and fix |
|---|---|---|---|---|
| Plan and silhouette | 20 | 18 | MATCH | Overhead agrees with earth-topdown: slate hip west with north and south gable pavilions, flat white block east, four skylights in a line, atrium corner at north-east. Still missing the raised 3 m wide inner white strip between slate and skylights and the cream strip on the north pavilion roof. |
| Heights within 10 percent | 15 | 14 | MATCH | Glass, grey band, red parapet and pavilion agree with IMG_0901 and Earth. Glass top may still read 1 m above the historic cornice from the 0901 camera (GLASS_TOP 20.7, try 19.8). Estimate only. |
| Roof shapes and colors | 10 | 8 | CLOSE | Hip, vents and gables read. Slate is one flat blue-grey (Earth is a mottled dark/light scale). Membrane roof good. |
| Facade | 15 | 14 | MATCH/CLOSE | Red wing strips and window pairs MATCH. Atrium glass now recessed behind three pale columns with a door gap, as in IMG_0901: MATCH. North pavilion north face now has the three arched corbel panels and the NW brick pier from img0897: MATCH. North pavilion east gable and pointed arch: MATCH. South pavilion slots: MATCH. West portal still CLOSE: img0872 shows a deep limestone surround about 5.5 m wide, ribbed brick vault, oak double doors with 3 lights per leaf, three tall windows over the lettering; render has a shallow arch in a flat pale tower, a plain arched door and three small windows, no lettering band or vault. Costs about 1 pt. |
| Site parts | 25 | 22 | CLOSE | West stair and portal walls MATCH, north ramp with black rails MATCH, north beds now with shrubs, boulders, ferns and a tree: MATCH on layout, CLOSE on plants. North walk: CLOSE (flat grey, no paver pattern, curve a little wide). Limestone seating steps at the north end of the east strip now exist (IMG_0901 shows them at the far left, i.e. north-east of the approach; the render puts them against the wall near u -157, plausible). East rain garden present, see section below, 7/10. South plaza and beds: could not judge. Share lost mostly to paver texture and the east garden's remaining differences. |
| Colors and materials | 10 | 8 | CLOSE | Brick, limestone and glass good. Red cladding still reads dusty brick-red in dams and top frames; IMG_0901 and Earth show coral-terracotta (about #c9573f, a pinker highlight). Walks are flat grey, real is grey-brown brick pavers. Slate flat. |
| No regressions | 5 | 5 | MATCH | Portal, windows, gables, ramp and plan hold. photo-0897 and photo-0901 still frame correctly and look closer to the photos than in round 4. |

Total 18 + 14 + 8 + 14 + 22 + 8 + 5 = 89.

## Photo comparisons
- photo-0901 vs IMG_0901: strong. Wrapped glass corner, grey band, kneelered gable with pointed arch, ramp rails, boulders and dark rounded stone in the bed all read. Differences: real bed is deep red-brown pine straw with ferns and dense low shrubs; render is sparse with a few clumps and flat grey walk instead of pavers; glass has no reflection.
- photo-0897 vs img0897: now very close; corbel arches, brick pier, recessed glass with columns all present. Render glass base slightly too uniform.
- West portal vs img0872: CLOSE (see Facade).
- Structure shots: none in data/reference/garland; Earth obliques h225/h270/h315 and corner-ne/se used instead.

## Rock garden: 7 / 10 (against IMG_0901 and earth2/corner-ne)

Sub-scores:
- East bed layout, 1.5 / 2. Bed runs the full red-wing length between a pale wall-foot strip and a walk-side curb, about 2.4 m wide mulch. Reference says 4 to 5 m including strips, so the total width (w 160 to 163.3 = 3.3 m) is about 1 m too narrow. In the top frame a green grass strip shows between the building base and the gravel; Earth shows no lawn there. The wall is at w 160 but the gravel strip begins at 160, so the green is likely the glass base setback or ground colour: fill it.
- Curbs, 1.5 / 2. Walk-side curb 0.3 m wide, 0.35 m tall, pale concrete, correct and reads well in garden-walk and dams. The low 0.2 m wide edge on the gravel side is invisible; fine.
- Check-dam cells, 1 / 2. Four weirs with dark faces and cobble floors read clearly in garden-dams. Reference says three terraced cells with a visible step down and wet drop. Weirs here are thin slabs 0.28 m deep, spaced 3.5 m, heights 0.75 to 0.4 m. Reference cells are wider, boxier (about 3 m between walls, walls about 0.4 m thick) with a lower flat mulch floor. Count one too many. Placement at the south (far) end of the wing agrees with corner-ne (the README text says north end, but the image shows cells at the far, south end from a north-east camera, and the model follows the image).
- Stones, 1 / 2. 12 scattered pale stones plus cobbles, sizes 0.4 to 1.0 m plus a flat slab: count and size match. Shapes are low-poly faceted blobs with sharp edges; reference stones are rounded and warm-pale. Several sit on the curb line.
- Grasses and planting, 1 / 1. Two staggered rows of clumps with straw accents, sedges in cells: reads like corner-ne.
- North approach boulders, 1 / 1. Pale granite 1.7 m boulder by the ramp corner, dark rounded 1.25 m stone, small stones, ferns and shrubs: close to IMG_0901. Ramp rails, bed shape and tree correct. Real bed has more shrub mass and red pine straw.
- Limestone pillar, 0.5 / 1. In garden-pillar the pillar is a broad grey faceted slab (about 0.95 m wide at the base) that reads as a boulder, not a slim pitted water-worn pillar; IMG_0901 shows it narrow (about 0.5 m), warm cream-brown, with holes, sitting on a flat low plinth beside the ramp-side tree at the left of the frame. In the render it sits at the north end of the east strip, near the wall, not on the north approach bed under the young tree.

Total: 1.5 + 1.5 + 1 + 1 + 1 + 1 + 0.5 = 7.5, rounded down to 7 for the missing walk curve and paver tone (see fixes).

## Ranked fixes

Garden and site (grid: u north-ish, w east-ish, red wing east face at w 160, Divinity School west wall about w 165.7):
1. Walk surface: replace the flat grey east walk (w 163.3 to 166, u -196 to -150) and the north approach walk with a brick paver tone, grey-brown about #8f8780 with a faint 0.2 m herringbone line texture if the tile exists; bend the east walk west by about 1 m around u -152 to -148 as in corner-ne. (+1.0 Site, +0.5 Colors)
2. Pillar: change the stone at (-152.7, 161.9) from [0.95, 2.1, 0.8] to about [0.5, 2.0, 0.45], warm cream-brown "karst" with pitting, and move it onto the north approach bed beside the ramp-side tree near (-146, 157.3), on the low plinth. (+0.8 Garden)
3. Check dams: use three cells, not four. Walls at u -186, -182.5, -179, each 0.4 m thick (u +-0.2), heights 0.75, 0.55, 0.4, with a 0.25 m lower mulch floor in each cell and a dark vertical drop on the south face. (+0.6 Garden)
4. Widen the bed by about 0.8 m: move the curb from w 163 to 163.8 (curb 163.8 to 164.1, walk 164.1 to 166) and fill the green strip at the wall foot with the gravel tone starting exactly at w 160. (+0.5 Garden, +0.3 Site)
5. Red cladding: shift garlandCoral to about #c9573f and garlandCoralDeep to about #a84632. Still reads dusty brick-red in photo-0901 and dams. (+1.0 Colors)
6. Stones: use rounded boulder geometry (subdivide once, soften edges) and a warmer pale tone (#d8d0bf); keep them off the curb line, at w 161.0 to 162.4 only. (+0.4 Garden)
7. North approach planting: add 6 to 8 low evergreen shrub blobs (0.6 to 0.9 m) along u -148 to -140, w 112 to 135 and a redder pine-straw mulch tone (#6a3a22). (+0.5 Site)
8. West portal (img0872): deepen the recess to 2 m, widen the surround to 5.5 m, add a ribbed brick vault, oak double doors with 3 glazed lights per leaf, and a "GARLAND HALL" lettering band under three tall windows (0.9 x 2.2 m). (+1.0 Facade)
9. Roof: raised inner white strip (w 150 to 158, u -186 to -150, +0.6 m), slate tone darker with scale texture, cream strip on the north pavilion roof (2 m wide, u -158 to -150). (+0.7 Roof/Plan)
10. Glass top 20.7 to about 19.8 if a measured photo confirms. (+0.3 Heights)

## Could not judge (denominator kept at 100)
- East face of the red wing at eye level in Earth (tree canopy). Phone photo from the east walk would unblock pane size and strip depth.
- South plaza and beds (tree covered).
- Check-dam depth and wall thickness: corner-ne is oblique and about 30 px per cell; a ground photo of the east garden looking south would settle it.
- Heights rest on Earth proportions (about plus or minus 1 m); no post-2025 lidar.

## Facts resting on a single image
- Glass grid, white band, ramp rails, beds, pillar, seating steps: IMG_0901 and img0897 only.
- West portal: img0872 only.
- East rain garden: earth2/corner-ne only.
