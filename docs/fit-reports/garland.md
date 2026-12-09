# Garland Hall (slug garland) fit report, round 4, exterior only

Rubric-only score (tools/fit/score.ts does not exist). Denominator 100, same scale as rounds 1 to 3.

## Score: 85 / 100 (round 3: 83, round 2: 77, round 1: 70). Reaches 90? no.

Freshness: shared/fitGarland.ts last edited 09:55:11. All `-clean.png` frames used are dated 10:10 to 10:14, after the edit.

Checks: `npm run build` pass (chunk size warning only). `npm test`: 583 pass, 9 fail. One is the known Kissam "climbs the main stair" timeout. The other eight are tests/unit/boulders.test.ts ("Cannot read properties of undefined (reading 'bumps')"): untracked src/world/boulderGeometry.ts and tests/unit/boulders.test.ts are work in progress for the boulder garden, and the matching CONFIG entry is missing or not yet wired. Not a Garland massing regression, but npm test is not green and must be fixed or the new files held back before locking.

## Per-item table

| Item | Pts | Got | Verdict | Notes and fix |
|---|---|---|---|---|
| Plan and silhouette | 20 | 18 | MATCH | Overhead matches earth-topdown: slate hip west, flat white block east, four skylights in a line, south pavilion, north pavilion, mechanical box. NE corner is now a faceted glass wrap with a red wing stopping about 2.8 m short, as in IMG_0901. Remaining: in Earth the skylights sit in a gap between slate and a raised white inner strip; in the render they sit on the white block directly, and the roof has no raised 3 m wide inner strip (small). The north pavilion roof cream strip is still missing (about 0.5 pt). |
| Heights within 10 percent | 15 | 14 | MATCH | The curtain wall now tops out below a 2.8 m grey panel band (GLASS_TOP 20.7, WHITE_TOP 23.5), which matches the band proportion in IMG_0901 and img0897. Red parapet, pavilion and white storey agree with h225/h270/h315. Residual: in IMG_0901 the glass top reads level with the historic brick cornice (about 17 to 18 m at that corner); render glass looks 1 to 2 m taller than the historic wing next to it from the 0901 camera. Check that 20.7 is not about 1.5 m high; lowering GLASS_TOP to 19.5 and WHITE_TOP to 22.3 would keep the band ratio. |
| Roof shapes and colors | 10 | 8 | CLOSE | Hip, vents, parapet gables with kneelers and stone arches all read. Slate is flat blue-grey (#6c7078); Earth is a mottled dark/light grey. Membrane roof is flat grey-white, good. Fix: slate tone a touch darker plus a faint scale texture if a roof tile exists; add the raised inner white strip (w 150 to 158, u -186 to -150, +0.6 m) seen in earth-topdown. |
| Facade | 15 | 12 | CLOSE | Per zone. Red wing: 10 bays, 3 rows, paired windows in proud vertical strips, joints every 1.2 m, pale sills: MATCH on layout, CLOSE on colour (see below). North glass: grid of about 1.5 m bays with floor transoms, reads like IMG_0901 now: MATCH. Ground floor of the atrium: dark; IMG_0901 shows a 2 storey recessed glazed lobby with white columns and a door, render has only a dark band (CLOSE). South pavilion: two slot columns over three short windows, plain brick piers, MATCH. North pavilion east gable: single/triple/single sashes, limestone ground storey with 4 big windows, arch hood on gable: MATCH. North pavilion north face (img0897): windows grouped in threes with stone sills, MATCH; but the real face has a row of three round-arched brick corbel panels under the cornice and a tall brick pier with a stone corbel at the NW corner, both missing (OFF, about 0.8 pt). West wing and portal: window rhythm MATCH; portal is CLOSE (below). |
| Site parts | 25 | 20 | CLOSE | Parts counted: west stair (MATCH), north ramp with black rails (MATCH), north curved beds (CLOSE, flat brown ovals, no shrubs), north paver walk bending east (CLOSE, grey not paver pattern, 5 m wide vs about 3.5 m in IMG_0901), south plaza and beds (CLOSE, not judgeable at eye level), east strip with curb and terrace walls (CLOSE, not judgeable), portal retaining walls (MATCH). Missing from the render but present in IMG_0901: cut limestone seating steps at the far north-east (outdoor classroom, about 4 steps, 2.5 m wide), and shrub masses on every bed. Boulders and rock garden excluded on instruction. |
| Colors and materials | 10 | 8 | CLOSE | Glass now a light blue-grey with dark mullions, close to IMG_0901. Brick historic wing, limestone base, cream coping good. Red cladding renders as saturated orange-brown (looks like #b5532f); IMG_0901 and Earth show coral-terracotta, closer to #c8553d with a lighter, pinker highlight. Slate flat. Paved walks are grey flat, real is grey-brown pavers. |
| No regressions | 5 | 5 | MATCH | Portal, historic windows, gables, plan and ramp all hold. photo-0897 and photo-0901 renders still frame correctly. |

Total 18 + 14 + 8 + 12 + 20 + 8 + 5 = 85.

## Photo comparisons
- photo-0901 vs IMG_0901: good match. Composition, the pointed arch on the gable, the wrapped glass corner, the white band, the red wing receding west and the railed ramp all read. Differences: the real glass is brighter with reflections; render ground storey of the atrium is solid dark; render lacks tree and shrub volume on the beds; real NE corner of the red wing shows a coral return panel.
- photo-0897 vs img0897: good match on glass block plus white band against the brick pavilion. Missing corbel arch frieze and brick pier (see Facade). The real glass lower storeys are set behind a deep recess with white columns; render is flush.
- Structure shots: none in data/reference/garland (no structure/ folder); massing compared against Earth obliques h225/h270/h315 and corner-ne/se instead. Volumes agree.

## Ranked fixes (points recoverable)
1. Atrium ground storey: replace the flat dark band with a recessed two storey lobby. Set the ground glass back 1.5 m from the north face (u -150 to -151.5) for w 141 to 158, add 3 pale columns 0.5 x 0.5 m at w 144, 150, 156, height 0 to 9.2 m, and a door gap at the ramp end. (+1.5 Facade, +0.5 Colors)
2. Red cladding colour: shift garlandCoral from the current orange-brown to about #c9573f and garlandCoralDeep to #a84632 for joints. (+1.0 Colors)
3. North approach planting: add 5 to 6 low shrub blobs (0.6 to 0.9 m, mid green) per bed along u -148 to -140, w 112 to 135, plus 3 ferns clumps (0.4 m); pine-straw tone slightly redder. Narrow the north walk from 5 m to about 3.5 m outside the door apron. (+1.0 Site)
4. Limestone seating steps (outdoor classroom) at the north-east of the approach, about u -138 to -134, w 105 to 108, 4 steps rising 0.3 m each running north-west to south-east, limestone tone. (+0.8 Site)
5. North pavilion north face: add three round-arched brick corbel panels (about 1.2 m wide, 0.8 m tall) under the cornice and a 0.5 m brick pier with stone corbel at the NW corner, per img0897. (+0.8 Facade)
6. Portal (img0872): real arch is a deep limestone surround about 5.5 m wide and 7 m tall with a ribbed vault, oak double doors with 3 glazed lights per leaf, and three tall windows above the Garland Hall lettering. Render has a smaller arch inside a flat pale tower and a 4 pane square window. Change the window above to three tall panes (0.9 x 2.2 m) and deepen the recess to 2 m. (+0.7 Facade/Site)
7. Heights check: GLASS_TOP 20.7 to about 19.5, WHITE_TOP 23.5 to 22.3 if the 0901 camera still shows glass above the historic cornice (about 17.6 m at that corner). Needs lidar or a measured photo to confirm; estimate only. (+0.5 Heights)
8. Roof detail: raised 3 m wide inner white strip, slate tone darker, cream strip on the north pavilion roof (2 m wide, u -158 to -150). (+0.7 Roof/Plan)

Also: before locking, fix the boulders unit-test failure (config entry missing) so npm test is green apart from the Kissam timeout.

## Boulders and rock garden (not penalized, noted)
Not built, as instructed. When added: granite boulder 1.6 x 1.1 m beside the atrium corner and ramp, pitted limestone pillar about 2 m under the young tree, dark rounded boulder 1.2 m in the bed, east rain-garden check-dam cells (3 weirs) with 8 to 12 pale stones 0.4 to 1 m.

## Could not judge (denominator kept at 100)
- East face of the red wing at eye level: Earth h45/h90/h135 and earth2 east frames are canopy covered. A phone photo from the east walk would unblock pane size, strip planting and walk curve.
- South plaza and beds: tree covered. A ground photo facing north from the south lawn would unblock them.
- Mechanical box, vents: a few pixels in Earth topdown.
- Heights rest on Earth proportions (about plus or minus 1 m) for the addition; no lidar after 2025 and no structure shots.

## Facts resting on a single image
- Glass grid, white band, ramp rails, beds, seating steps: img0897 / IMG_0901 only.
- West portal: img0872-west-entrance.jpg only.
- White storey windows, skylights, bay rhythm: Earth frames only.
