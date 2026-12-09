# Garland Hall (slug garland) fit report, round 3 (final), branch fit/garland-exterior-new, exterior only

Rubric-only score (tools/fit/score.ts does not exist). Denominator 100, same scale as rounds 1 and 2.

## Score: 83 / 100 (round 2: 77, delta +6; round 1: 70). Reaches 90? no.

Freshness: shared/fitGarland.ts last edited 06:12:04. All `-clean.png` frames used are dated 06:14 to 06:17, after the edit.

Checks: `npm run build` pass (chunk size warning only). `npm test`: 581 pass, 1 fail, the Kissam "climbs the main stair" test, which still times out at 5 s on this machine, also when run alone (8 of 9 in that file). It is an environment timeout, not a Garland regression (round 2 showed it passes with --testTimeout=30000). Strictly, npm test is not green here.

## Per-item table

| Item | Pts | Got | Verdict | Fix |
|---|---|---|---|---|
| Plan and silhouette | 20 | 18 | MATCH | Overhead matches earth-topdown: slate hip west, white block east, 4 skylights in a line, south pavilion, north pavilion. Skylights now sit closer to the middle. Remaining: skipped 2 m cream strip on the north pavilion roof is a small miss. Skip was acceptable (about 0.5 pt). |
| Heights within 10 percent | 15 | 13 | CLOSE | White storey and setback read right at h225, h270, h315; south pavilion eave matches. North glass still runs to the white storey with no white band; in img0897 glass tops out about 2 m below the brick cornice with a pale panel band above. Skipping this was wrong for the score: lower glazing top by 2 m and add a 3 m white band (+1 to 2). |
| Roof shapes and colors | 10 | 8 | CLOSE | Vents added on the east slope (small triangular, closer to Earth than the old boxes). Slate still flat blue-grey; Earth is mottled. Skipping mottle was defensible (needs a texture, not massing); at game distance flat slate #6c7078 is acceptable. Vents: Earth has two at about 25 and 80 percent along the slope, check spacing. |
| Facade | 15 | 12 | CLOSE | Red wing: 3 rows right, panes still read as narrow black slits in pairs/triples (h270 shows about 0.5 m wide dark slots); Earth panes are squarer pairs with red between. Bay count about 10, acceptable (builder is right to keep 10). Fix: pane width 0.8 to 0.9 m with 0.7 m red between pairs, pane colour lighter (#2a3a44 not black). North glass: mullions thinner now, but surface reads as an opaque grey grid. South pavilion: slots and cap right, cream corner piers missing; skipping them was OK (Earth h0 shows plain brick corners, I would not add them). West wing and portal: MATCH. |
| Site parts | 25 | 20 | CLOSE | Six parts, about 4.2 each. West stair: MATCH 4.2. North ramp with rails: MATCH 3.8. North beds: now curved ellipses, MATCH 3.6, though they read as flat brown ovals with no shrubs. North walk: grey, straight; reference curves east, CLOSE 3.2. South plaza beds: present but hard to see under tree cover in h0 and south-close; CLOSE 2.6. East strip: strip, curb, walk present, CLOSE 2.6; not judgeable at eye level. Skipping the walk curve was right to defer (about 0.8 pt): to fix, bend the walk 6 m east over its last 10 m. Add 4 to 5 low shrub blobs (0.6 m, green) on each north bed (+0.5). |
| Colors and materials | 10 | 7 | CLOSE | Brick, limestone, cream cap, red panels good. North glass still flat dark grey-green (about #5a6a6a); reference is light teal with sky reflection. The builder said exact colours need shared/buildingSpecs.ts: change the towerGlass tone for Garland only to #7a9aa4, opacity 0.75, mullions #3a3f42 (+1.5). Slate flat. |
| No regressions | 5 | 5 | MATCH | Portal, historic windows, gables, plan all hold. |

Total 18 + 13 + 8 + 12 + 20 + 7 + 5 = 83.

## Judging the builder's skips
- Curving the north walk east: wrong to skip, small (0.8 pt), still do it.
- Cream corner piers on the south pavilion: right to skip; Earth h0 shows brick corners.
- Lowering north glazing with a white band: wrong to skip, worth 1 to 2 pts.
- Mottled slate: right to skip at this scale.
- 2 m cream roof strip at the north pavilion: right to skip, 3 px in Earth topdown.
- Red wing 11 to 12 bays vs 10: builder is right.

## Ranked remaining mismatches (points recoverable)
1. North glass: lower glazing top 2 m, add 3 m white panel band, change glass to #7a9aa4 at 0.75 opacity (needs buildingSpecs.ts edit): +3.
2. Red wing panes: widen to 0.8 to 0.9 m, lighter pane colour, red between pairs: +2.
3. North walk curve 6 m east, shrubs on beds: +1.
4. Mottled slate and vent spacing (25 and 80 percent): +1.
5. 2 m cream strip at north pavilion roof: +0.5.

Reaching 90 needs 7 more; the list above caps at about 7.5 only if all land in full and the unjudgeable site parts score full. Unlikely without better imagery.

## Could not judge (denominator kept at 100)
- East face of the red wing at eye level: Earth h45, h90, h135 tree-blocked. An eye-level photo from the Divinity School side would unblock pane size, strip planting and walk.
- South end: plaza beds and step, tree covered in Earth h0 and h315. A ground photo facing north from the south lawn would unblock them.
- Mechanical box and vents: a few pixels in Earth topdown.
- Heights rest on Earth proportions (plus or minus 1 m); no lidar or structure folder.

## Facts resting on a single image
- North glass grid, white band, ramp rails, beds: img0897.jpg only.
- West portal: img0872-west-entrance.jpg only.
- White storey windows, skylights, bay rhythm: Earth frames only.
