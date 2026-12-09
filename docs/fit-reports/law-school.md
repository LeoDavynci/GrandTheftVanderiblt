# Vanderbilt Law School (relation/7779786): fit validation, round 1

**Score: 71 / 100** (rubric only; `tools/fit/score.ts` does not exist). Below the 90 pass bar. Same 100 point scale as owen.md.

- `npm test`: PASS (95 files, 588 tests). `npm run build`: PASS (large chunk warning only).
- Renders fresh: clean set 01:50, specs json 01:50, newest source (campusFitsAcademic.ts) 01:41, views.ts 01:49. No re-render needed.
- `structure/` and `web/` in data/reference/law-school are empty, so no grey massing comparison and no plans. Comment in campusFitsAcademic.ts cites "12-sv-northeast", which does not exist (README lists 12-sv-west).

## Rubric

| Item | Pts | Verdict | Fix |
|---|---|---|---|
| Plan and silhouette | 16 / 20 | CLOSE | Overall tilted rectangle, stepped north blocks, library wing, SW wing match 01-top and Earth 05. Courtyard hole in the render reads as a closed square; in 01-top the south west wing court is more open and the glazed walk roof is a narrow strip. Re-check court outline against 01-top. |
| Heights | 12.5 / 15 | CLOSE | From lidar, plausible against Earth 02/07. Stone bay top (LAW_STONE 8.3) is an estimate: the Owen side photo puts the stone/brick change near 2/3 of the wall; try 7.5. |
| Roof | 8 / 10 | CLOSE | Tan gravel and grey glass roofs good. Plant boxes and units are small guesses. |
| Facade | 10 / 15 | CLOSE | See zones. Biggest gap: Owen side has no brick base course. |
| Site parts | 12 / 25 | OFF | See parts. |
| Colors and materials | 7.5 / 10 | CLOSE | Brick good. Stone bays render cold grey with near black panes; photo is warm pale grey with light mullioned glass. |
| No regressions | 5 / 5 | MATCH | First round, nothing to regress against. |

## Facade by zone

| Zone | Verdict | Note |
|---|---|---|
| Owen side stone bays (10-sv-owen-side) | CLOSE | Rhythm and two storey bays good. Photo has a ~1.5 m brick base course under the stone and brick band above; render stone runs to grade. Panes too dark. Add 1.5 m brick base. |
| East wall stone bays | CLOSE | Same as above, 21st Ave face not checked against a clear photo (14-sv-21st is tree blocked). |
| West and south west brick, tall triple windows (11-sv-south) | CLOSE | Tall windows over grey panels present. Photo has three panes over grey panels with brick sills; render windows are narrower and fewer per bay. Widen to ~1.6 m, three vertical panes. |
| North wing and tower (13-sv-north) | CLOSE | Stone base and brick tower with single windows present. Photo base is rougher, bush hammered, with a coping band; render base is regular blocks. |
| North stone strip under glass roof | CLOSE | Present; reference is blurry. |

## Site parts (7 visible, about 3.5 points each)

| Part | Mark | Note |
|---|---|---|
| Owen side wide stair flight, rails, retaining wall (10-sv-owen-side, u8) | 0.5 / 3.5 | Photo shows a wide flight about 6 m wide climbing from the drive along the stone wall with rails; render shows only a small brick stub at the corner. Biggest miss. |
| Ivy slope and brick retaining wall along Owen side | 1 / 3.5 | Terrain is a plain grass slope; photo has a low brick wall with ivy bank. |
| Globe lamp posts (u8, 10) | 0 / 3.5 | Not present in views. |
| North entrance flight and landing (13-sv-north) | 2 / 3.5 | Present but its sides read as a pale block at door-tower view; photo has a stone stair with iron rail and cheek walls. |
| North entrance court and canopy | 2.5 / 3.5 | Present. |
| Courtyard and glazed walk roof | 3 / 3.5 | Present. |
| Roof plant boxes and screens | 3 / 3.5 | Present, sizes guessed. |

## Ranked fixes

1. Owen side stair flight: 6 m wide, rise to the stone bay floor, steel rails, stone cheek walls, starting near u 150 to 160 on the drive side (+3 pts).
2. Brick base course 1.5 m under the Owen side and east stone bays (+2.5 pts facade).
3. Ivy slope and low brick retaining wall along the Owen side, plus 2 to 3 globe lamps at ~3.5 m (+3 pts site).
4. Stone bay colors: warm pale grey, lighter glass (+1.5 pts colors).
5. West brick windows: three panes over grey panels, ~1.6 m wide (+1.5 pts).
6. North tower base: coping band and rough stone texture (+1 pt).

## Could not judge

- Heights to 10 percent beyond lidar: no elevation photos; stone/brick change heights are by eye.
- East (21st Ave) wall: 14-sv-21st blocked by trees and fence. Capture a phone photo from the sidewalk in winter.
- West face and the southwest court: 12-sv-west is 2013 and tree blocked.
- Structure comparison: `structure/` empty.
- Round to round comparison: none, first round.

---

# Round 2 (same 100 point scale)

**Score: 78.5 / 100** (rubric only), up from 71. Still below 90. `npm test` PASS (95 files, 588 tests), `npm run build` PASS (chunk warning only). Renders (02:16 to 02:20) are newer than all source, specs json and views.ts: fresh.

| Item | R1 | R2 | Note |
|---|---|---|---|
| Plan and silhouette | 16 | 16 | Unchanged. Courtyard hole still a closed square vs open SW court in 01-top. |
| Heights | 12.5 | 13 | Stone to brick change now sits lower, closer to 10-sv. |
| Roof | 8 | 8 | Unchanged. |
| Facade | 10 | 13 | Brick base course now under Owen side bays, lighter panes, warm stone. West brick triple windows and tower bush hammer base not visibly changed. |
| Site parts | 12 | 15 | Per part below. |
| Colors and materials | 7.5 | 8.5 | Stone bays warm pale, glass light. |
| No regressions | 5 | 5 | None seen. |

Site parts (3.5 each): Owen stair flight 2 (rails and brick cheek walls present, but it is several small stepped flights, not one ~6 m flight climbing along the wall as in 10-sv); ivy slope and retaining wall 2 (dark ivy-green slope in owen-walk, brick wall only partly reads, no ivy texture on the bank); globe lamps 0 (none visible in owen-walk, owen-side, se; u8 shows two at about 3.5 m); north flight 2.5 (stone cheek wall visible at far end of -north, iron rail not seen); north court and canopy 2.5; courtyard and glazed walk 3; roof plant 3.

## Remaining mismatches, by points
1. Globe lamps missing: add 2 to 3 at ~3.5 m beside the Owen stair and on the ivy bank (+3).
2. Owen stair: merge into one ~6 m wide flight along the stone wall, rails both sides (+1.5).
3. Ivy bank: ivy texture and a continuous low brick retaining wall at the bank foot (+1.5).
4. Courtyard outline still closed against 01-top; open the SW court (+2 plan).
5. West brick bays: three panes ~1.6 m wide; tower base coping and rough stone (+2 facade).
6. North stair iron rail (+0.5).

Could not judge: east (21st Ave) wall, west face (blocked photos); `structure/` still empty.

---

# Round 3 (same 100 point scale)

**Score: 83.5 / 100** (rubric only), up from 78.5. Below the 90 pass bar. `npm test` PASS, `npm run build` PASS (chunk warning only). Renders (02:26 to 02:30) are newer than source (02:22) and specs json: fresh. `structure/` still empty, so no grey massing comparison.

| Item | R2 | R3 | Note |
|---|---|---|---|
| Plan and silhouette | 16 | 16.5 | Court judged below. West opening not modelled. |
| Heights | 13 | 13 | Unchanged. |
| Roof | 8 | 8 | Unchanged. |
| Facade | 13 | 13.5 | Stone base band on tower added. West brick bays still two panes over grey panel, reference has three (11-sv-south vs fit-law-school-sw-clean). |
| Site parts | 15 | 19 | Lamps 3 (two globe lamps visible in owen-walk, matches u8), Owen stair 2.5 (one wide railed flight now, close to u8), ivy bank and brick wall 2.5 (continuous brick wall, ivy still plain dark green), north flight 2.5 (stone cheek wall, iron rail not seen), north court 2.5, courtyard walk 3, roof plant 3. |
| Colors and materials | 8.5 | 8.5 | Unchanged. |
| No regressions | 5 | 5 | None seen. |

## Southwest court: builder vs lidar and photos
The builder is right about the south edge. 01-top and 08-earth-low-h225 both show a tan 10 m roof strip along the court's south side, matching lidar. Render has that roof. The builder is wrong, or at least unproven, on the west side: in 01-top the court is open to trees and the Bishops Common path on its west, bounded only by the white glazed walk to the north. Render closes it with the west wing block (u 146.65..158.2). Court should be U shaped, open west. Not verifiable from 12-sv-west (trees, 2013), so rated CLOSE, not OFF.

## Remaining mismatches, by points
1. Court west side closed; open it, keep the south roof (+1.5 plan).
2. West brick bays: three vertical panes over grey panels, about 1.6 m wide (+1.5 facade).
3. Ivy texture on the Owen bank (+1).
4. North flight iron rail (+1).
5. Stone texture/bush hammer on tower base is flat blocks (+0.5).

Could not judge: east (21st Ave) wall, west face, structure comparison.
