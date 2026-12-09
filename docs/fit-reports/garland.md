# Garland Hall (slug garland) fit report, round 6, exterior only

Rubric-only score (tools/fit/score.ts does not exist). Denominator 100, same scale as rounds 1 to 5.

## Score: 92 / 100 (round 5: 89, round 4: 85, round 3: 83, round 2: 77, round 1: 70). Reaches 90? yes.
## Rock garden: 8 / 10 (round 5: 7; also scored inside Site parts below)

Freshness: shared/fitGarland.ts and shared/fitGarlandGarden.ts last edited 13:48. I re-rendered both sets: normal frames 14:04 to 14:14 and all 24 -clean frames 14:17 to 14:21, so every frame post-dates the source. Clean renders hide vegetation, so planting was judged from the normal frames.

Checks: `npm run build` pass (chunk size warning only). `npm test`: 594 pass, 0 fail (the Kissam flake did not occur this run).

## Per-item table

| Item | Pts | Got | Verdict | Notes and fix |
|---|---|---|---|---|
| Plan and silhouette | 20 | 19 | MATCH | Overhead agrees with earth-topdown: slate hip west, north and south gable pavilions, flat white east block, four skylights, atrium corner at north-east. The raised white strip between slate and skylights now reads in the bird view. Remaining: the cream strip on the north pavilion roof is not visible. |
| Heights within 10 percent | 15 | 14 | MATCH | Glass, grey band, red parapet and pavilion agree with IMG_0901 and Earth. Glass top may read about 1 m high against the historic cornice from the 0901 camera (GLASS_TOP 20.7, try 19.8). Estimate only. |
| Roof shapes and colors | 10 | 9 | MATCH/CLOSE | Hip, vents, gables and the raised white strip read. Slate is still one flat blue-grey; Earth shows a mottled dark/light scale. |
| Facade | 15 | 14 | MATCH/CLOSE | Red wing strips and window pairs, recessed atrium glass with pale columns, north pavilion arched panels and pointed gable arch, south pavilion slots all MATCH. West portal still CLOSE (img0872: deeper limestone surround, ribbed vault, oak doors). The lettering band is skipped on purpose (project rule) and is not penalised. |
| Site parts | 25 | 23 | CLOSE | Paver walks on the east walk and north approach now read grey-brown with a block pattern (garden-walk, photo-0901): MATCH on tone, CLOSE on pattern scale (blocks are larger and softer than the real 0.2 m herringbone). West stair, portal walls and black ramp rails MATCH. North beds with boulders, shrubs, young tree MATCH. East rain garden see below. Pillar now on the north approach bed under a young tree, as in IMG_0901. East walk is still a straight line; corner-ne and IMG_0901 show a curve that bends west near the north end. South plaza: could not judge. |
| Colors and materials | 10 | 8 | CLOSE | Brick, limestone, glass and now walks good. Coral kept deliberately; in the sunlit photo-0901 frame it reads close to IMG_0901, but in shade (garden-dams, garden-walk) it goes dusty rose-brown, flatter than the real saturated terracotta. Slate flat. Glass has no reflection. |
| No regressions | 5 | 5 | MATCH | Portal, windows, gables, ramp and plan hold. photo-0897 and photo-0901 still frame correctly. |

Total 19 + 14 + 9 + 14 + 23 + 8 + 5 = 92.

## Photo comparisons
- photo-0901 vs IMG_0901: strong. Wrapped glass corner, grey band, kneelered gable with pointed arch, ramp rails, boulders, dark stone all read. Differences: real bed is deep red-brown pine straw with ferns and dense low shrubs (render: sparse, flat brown); the walk is a real curve in the photo and a flat wedge here; glass has no reflection; the slim pillar and young tree at left are present but small.
- photo-0897 vs img0897: very close, unchanged.
- West portal vs img0872: CLOSE.
- Structure shots: none in data/reference/garland; Earth obliques h225/h270/h315 and corner-ne/se used instead.

## Rock garden: 8 / 10 (against IMG_0901 and earth2/corner-ne)

- East bed layout, 1.75 / 2. Bed now runs to w 163.5, curb 163.5 to 163.8, walk 163.8 to 166. About 3.5 m of bed against 4 to 5 m in the reference, so close. A thin green strip still shows at the wall foot in garden-top and garden-walk (grass or glass-base ground colour); fill it with the gravel tone. The walk does not bend west at the north end.
- Curbs, 1.5 / 2. Pale 0.3 m curb reads well and is continuous; the gravel-side edge is invisible. Fine.
- Check-dam cells, 1.5 / 2. Three cells at u -186, -182.5, -179 with dark drops on the downhill faces; step-down and wet drop read in garden-dams. They are still thin slab weirs with little depth; corner-ne cells are boxier, about 3 m between walls, with a visibly lower mulch floor.
- Stones, 1 / 2. Count and size fine, shapes still faceted low-poly with sharp edges, tone slightly cool. Reference stones are rounded and warm-pale.
- Grasses and planting, 1 / 1. Staggered clumps with straw accents read like corner-ne.
- North approach boulders, 1 / 1. Pale granite boulder, dark rounded stone, small stones, shrubs, ramp rails and tree close to IMG_0901.
- Limestone pillar, 0.75 / 1. Now slim, on a small bed at the corner by the curved walk under a young tree: placement MATCH. It still reads as a grey faceted lump with a triangulated surface; IMG_0901 shows warm cream-brown with deep pits and a rough, water-worn silhouette, standing on a low plinth.

Total 1.75 + 1.5 + 1.5 + 1 + 1 + 1 + 0.75 = 8.5, rounded down to 8 for the straight walk and flat planting.

## Ranked fixes

1. Walk curve: bend the east walk about 1 m west between u -152 and -148 and curve the north approach walk to follow the bed edge as in corner-ne and IMG_0901 (the walk is a straight wedge in photo-0901). (+0.7 Site, +0.3 Garden)
2. Cladding shade: raise saturation and warmth of the coral for shadowed faces (add a warmer ambient or lift garlandCoralDeep from dusty rose toward #b8503a); in garden-dams and garden-walk the wing is rose-brown, not terracotta. (+0.8 Colors)
3. Pillar surface: warm the pillar to cream-brown (about #c8b08a), add 6 to 8 dark pit hollows, and set it on a 0.1 m flat slab; reduce the facet count so it reads as water-worn. (+0.25 Garden)
4. Stones: subdivide once and soften edges, warmer pale tone (#d8d0bf), keep them off the curb line. (+0.5 Garden)
5. Check dams: widen to cells about 3 m with 0.4 m thick walls and a 0.25 m lower mulch floor in each. (+0.4 Garden)
6. Planting and mulch: north approach bed to redder pine-straw (#6a3a22) plus 6 to 8 low evergreen shrub blobs (0.6 to 0.9 m) along u -148 to -140, w 112 to 135 (IMG_0901 foreground); fill the green strip at the east wall foot with the gravel tone. (+0.5 Site)

Also open: west portal depth and vault (+0.6 Facade), slate scale texture (+0.5 Roof), cream strip on north pavilion roof (+0.3 Plan), glass top 20.7 to about 19.8 if measured (+0.3 Heights).

## Could not judge (denominator kept at 100)
- East face of the red wing at eye level in Earth (tree canopy). A phone photo from the east walk would unblock pane size and strip depth.
- South plaza and beds (tree covered).
- Check-dam depth and wall thickness: corner-ne is oblique; a ground photo of the east garden looking south would settle it.
- Heights rest on Earth proportions (about plus or minus 1 m); no post-2025 lidar.

## Facts resting on a single image
- Glass grid, white band, ramp rails, beds, pillar, seating steps: IMG_0901 and img0897 only.
- West portal: img0872 only.
- East rain garden: earth2/corner-ne only.
