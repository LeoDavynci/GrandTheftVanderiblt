# Buttrick Hall fit report, round 3 (final)

Commit 6ad7653, branch fit/buttrick. Scale 100, rubric .claude/skills/building-fit/rubric.md. Rubric-only score (tools/fit/score.ts does not exist).

## Total: 77 / 100 (round 1 = 59, round 2 = 64, delta +13). Does NOT reach 90.

npm test: PASS (62 files, 360 tests). npm run build: PASS (only the existing chunk-size warning).

| Item | Max | R2 | R3 | Delta | Verdict | Fix |
|---|---|---|---|---|---|---|
| Plan and silhouette | 20 | 13 | 15 | +2 | CLOSE | Plan sits on the OSM ring and bird-plan reads right. Roof tops in plan are pale grey-green, not dark green metal. North end and the east strip outline are unverifiable (no photos). |
| Heights within 10% | 15 | 11 | 12 | +1 | CLOSE | Lidar eaves 16 to 18.5 m, penthouse 21.6 m, four floors read correctly. Pavilion peak (ridge 2.2 m) and parapets are estimates. Needs a measured elevation to tighten. |
| Roof shapes and colors | 10 | 7 | 7 | 0 | CLOSE | Shapes present, copper-green oriel cap added. Pitched roofs use sage [0.62,0.68,0.64] and render pale; ext03, ext06, gallery4 show dark standing-seam metal. Change sage on body volumes to about [0.30,0.40,0.36]. |
| Facade | 15 | 9 | 12 | +3 | CLOSE | brick_buttrick, tall 1.2 x 2.6 m windows with stone sills and limestone base now match ext03 rhythm. Open: glass is blue-grey but ext03 windows are dark green (about [0.12,0.2,0.18]); arch hood is a flat tracery panel, ext03 has a thick stone surround (about 0.3 m); no continuous 1.8 m limestone course on the new wing. |
| Site parts | 25 | 17 | 20 | +3 | CLOSE | Judged against ext03 and the project page. Terrace, 1.1 m limestone rim, stair and two pointed arched doors now sit at the pavilion on the west face, which matches ext03 (oriel beside two arches, terrace with retaining wall). Present: terrace, rim, stair, doors, oriel with copper cap, crow steps, areaway fence. Missing: timber bench against the oriel base (ext03), planting beds outside the rim, terrace-edge iron rail. Areaway fence side is unconfirmed (w=30.5, u -298 to -286). |
| Colors and materials | 10 | 5 | 7 | +2 | CLOSE | Brick and limestone match well. Roof green and window glass are the open items. |
| No regressions | 5 | 2 | 4 | +2 | CLOSE | Round 2 views still match. Floating slab is not Buttrick, see note. |

## Scope checks
- git diff c209ea5 -- shared/buildingSpecs.ts: only the BUTTRICK import, two new SlabTone members, and the single Buttrick Hall entry (wall brick_buttrick, massing BUTTRICK). No other building's wall setting changed.
- brick_buttrick is reachable only via the Buttrick spec: the facadeKey branch matches the exact string and the "tall" style is returned only from it. Other walls fall through unchanged.
- limestone and copperGreen are new keys in CONFIG.massing.tones. The shared "stone" tone [0.8,0.77,0.68,1] is unchanged. The existing "limestone" wall kind (Furman) is a different table and untouched.
- Diff vs c209ea5 also touches docs/building-plan-coverage.md and public/world/building-specs.json (uncommitted working-tree changes, generated or doc only).

## Render freshness
Last source edit 19:28 (shared/fitButtrick.ts 19:28:19). Clean set 19:30:14 to 19:30:34, normal set 19:33:16 to 19:36:14. Nothing is stale.

## Floating dark grey slab (west clean view)
Still a visible defect: a large dark grey box hangs in the sky at upper right of fit-buttrick-w-clean.png. It is not Buttrick geometry (builder traced it to another building or tree proxy), so it is not scored against Buttrick, but it spoils the west view. Fix: lower that proxy to terrain, or move the west eye 10 m north to frame it out.

## Could not judge
- North end and east and west long sides at ground level (no photos; trees block Street View). East oculus row, east strip hip roof and north wing are unverified. Unblock with full-height photos from the lawn east of the building and from the north service road.
- True terrace length (27 m is an estimate): one straight-on photo of the pavilion terrace.
- Exact roof and glass colour (web images are small and compressed).

## Top 5 remaining fixes
1. Pitched roof colour: sage to dark standing-seam green, about [0.30,0.40,0.36] (roof +3, colors +1).
2. Window glass on brick_buttrick: dark green about [0.12,0.2,0.18] (facade +2, colors +1).
3. Terrace furniture: 6 m x 0.5 m x 0.5 m timber bench against the oriel base at u -252, plus 0.4 m planting bed outside the rim (site +2).
4. Confirm and move the areaway iron fence to the correct side with one ground photo; length 30 m if confirmed (site +1, plan +1).
5. Arch hood: 0.3 m stone surround instead of a flat panel, plus a 1.8 m continuous limestone course on the new wing (facade +1, site +1).

Reaching 90 needs 13 more points. Fixes 1 to 5 recover about 12 at most and several need photos that do not exist, so 90 is not reachable on this reference set.
