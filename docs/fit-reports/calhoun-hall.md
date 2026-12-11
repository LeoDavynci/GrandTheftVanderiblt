# Calhoun Hall fit report, round 4 (validator, judged cold)

Previous scores: R1 78, R2 83, R3 87. User focus this round: "make sure the arch is made just right, that is the main feature of Calhoun".

## Scale
`.claude/skills/building-fit/rubric.md`, 100 points: plan 20, heights 15, roofs 10, facade 15, site parts 25, colors 10, no regressions 5.
MATCH = full points, CLOSE = half or more, OFF = under half. Lidar wins on height. `tools/fit/score.ts` does not exist, so the score is
rubric-only (no silhouette or edge numbers). Arch scores below are out of 10 each and are a separate judgement; the arch share inside the
rubric is part of facade and site parts.

**Total: 86.5 / 100** (denominator 100, nothing excluded). Round 3 gave 87; this round is a slightly stricter read of the arches (see below), not
a regression. Pass bar 90 not met. Tests and build pass.

## Freshness
`shared/fitCalhoun.ts` written 2026-12-11 04:59:58. Clean renders `fit-calhoun-*-clean.png` written 05:06:35 to 05:08:18, all after the code, so
they are fresh and (per the screenshots.ts change) forced to clear weather. The non-clean set is 04:54 to 04:58, older than the code, and was used
for context only. Pairs used: gable-arch-clean vs zoom-east-gable-arch.jpg, ge-e-clean vs ge-arch-e-h270-t78, ge-se-clean vs ge-arch-se-h315-t80 and
ge-portico-se-h315-t60, s-clean vs ge-arch-s-h0-t76, portico-clean vs ge-portico-se-h315-t72, se-clean vs ge-arch-se-h330-t78.
Caveat: Earth clamps the camera about 19 m over grade, so every reference arch is seen from above at tilt 76 to 80. Ratios below were measured on
the 2x crop (reference, 1090 px wide pair) and on a 4x crop of the render (x 540..760, y 300..560), so they carry about +/-0.05 error.

## ARCHES (user focus)

### (a) East gable arch of the east wing: 8.5 / 10
Measured on zoom-east-gable-arch.jpg (both halves) vs fit-calhoun-gable-arch-clean.png.

| Measure | Reference | Render | Verdict |
|---|---|---|---|
| Ring outer width : window column width | arch is about 1.15 x the three-window column | about 1.15 | MATCH |
| Rise / outer width (crown over mean foot height) | 0.45 to 0.50 (left 0.49, right 0.44) | 0.52 | CLOSE, render about 0.04 high |
| Head shape | gentle point, straight upper legs, left leg runs straight into the jamb | slight point present (point 0.18, drop 0.08), reads almost round at this scale | CLOSE: ref reads more pointed than render |
| Ring thickness / width | 0.09 to 0.10 | 0.093 | MATCH |
| Ring colour | near white cream, about (245,240,230) | pale grey cream, about (205,205,195) in shade | CLOSE: too grey and too dark |
| Dark outline | brown-black line about 0.015 x width on both sides of the ring | thin 1 px black line, correct side, but weaker | CLOSE |
| Dark jamb strip | left side only, about 0.06 to 0.075 x width, from ring spring to base; right side hairline | left 0.07, right hairline | MATCH |
| Ring foot vs top-row window heads | feet land at about the head line of the top row (within 0.05 of window height) | lands at head line, 0.03 above | MATCH |
| Tympanum (ring intrados crown to window heads) / window height | 0.85 | 1.00 | CLOSE: render tympanum about 15 percent too tall |
| Windows per row | 3 | 3, in 3 rows visible | MATCH |
| Window width / arch width, height / width | 0.17 to 0.19, 2.5 | 0.20, 2.3 | CLOSE (render about 10 percent wide, short) |
| Window pitch / arch width | 0.29 | 0.28 | MATCH |
| Row pitch (head to head) / arch width | 0.89 | 0.86 | MATCH |
| Sills | individual white blocks, about 1.15 x window width, about 0.2 x window height, proud | individual blocks, about 1.1 x width, 0.18 x height, grey tinted | MATCH shape, CLOSE colour |
| Pane look | single dark pane, pale frame, no visible mullion | two-light sash with centre mullion | CLOSE (blurry in ref, may hide a mullion) |

Numeric fixes for (a), in order of visual weight:
1. Ring tone to near white: calhounStone/RING base from about (0.90,0.87,0.79) to (0.96,0.94,0.88), and light the ring a touch brighter (it renders 0.2 darker than the base because it faces away from the sun at 270 deg). Biggest single visible difference.
2. Tympanum 1.0 to 0.85 window heights (about 0.3 m shorter on a 2.3 m sash): lower the crown by 0.3 m, or raise the top row up by 0.3 m. Keep the ring feet on the head line.
3. Point: increase `point` 0.18 to 0.24 and `drop` 0.08 to 0.10, which brings rise/width from 0.52 down to about 0.48 and makes the legs straighter, as in the photo.
4. Outline: widen ringLines outer from 0.07 to 0.10 m and tone a warm dark brown (0.28,0.17,0.12) rather than near-black so it reads as the ref's brown shadow line.
5. Sash width 1.0 to 0.9 m, height 2.3 to 2.4 m (ratio 2.5); drop the centre mullion or thin it to 0.03 m.
6. Sill block tone about 0.93 white instead of grey.

### (b) Other gable arches: 7.5 / 10
- Wing south gable (ge-arch-se-h315-t80, ge-portico-se-h315-t72): ring over a paired window group is present on the wing south face and the pavilion gables, same cream ring with jamb and arched sash heads. Reference rings read thicker and whiter and the heads are visibly pointed; render heads are rounder. Ring/width about 0.08 in the render vs 0.10 in the ref. CLOSE, 8 / 10 for this face.
- Wing north and main block east, south, north (ge-arch-s-h0-t76, ge-arch-se-h290-t78, ge-arch-se-h330-t78): rings exist on all three main block gables with three lights below. In ge-arch-s the ref arch is a tall pointed ring (rise/width about 0.6) over only two tall windows with a stone-framed pair below; render (s-clean) is lower (about 0.5) over three lights with a pale stone column. Count of lights is a possible mismatch (ref shows 2 in the pavilion top row, 3 in the wing gable); the ref is blurry, so this is unproven. CLOSE, 7 / 10.
- Common to all: ring too grey, outline too thin, heads about 0.05 to 0.1 less pointed than the photo, and the sill blocks under the windows of the other gables are thin strips not chunky blocks.
- Numeric fixes: same ring tone and outline as (a); pavilion gable ring rise/width 0.50 to 0.58 (point 0.3); keep three lights until a close photo shows two.

### (c) Ground-level stone portico arches at the SE corner: 8.0 / 10
- Topology matches ge-portico-se-h315-t72/t60: round south arch, stone corner pier, east wall with two doorways, second round arch under the east gable, three brick floors above. Both arches are open with soffit depth and the new `calhounSoffit` tone gives dark undersides, closer to the weathered soffits in the ref.
- Crown ratio: south arch 6.1 m crown, 5.6 m wide, east 5.8 m, 5.4 m wide; ratio crown-over-spring to width about 0.48 to 0.5, ref arches look the same, slightly flatter on the east arch.
- Ref stone is whiter and stained; render is a uniform cream-beige (0.9,0.86,0.76), a little yellow. Ref pier at the foot is bulkier (about 2.1 m vs 1.8 m).
- Interior (mural wall, floor) is not visible in any ref; trees hide the rest. Cannot judge.
- Fixes: east pier 1.8 to 2.1 m; stone tone toward (0.93,0.9,0.84); add 0.3 m plinth strip proud 0.1 m on the east face; east arch crown 5.8 to 5.6 m.

## Rubric table

| Item | R1 | R2 | R3 | R4 | Delta | Result | Notes and numeric fix |
|---|---|---|---|---|---|---|---|
| Plan and silhouette (20) | 17 | 18 | 18 | 18 | 0 | MATCH | `bird-top-clean`, `bird-oblique-clean`, `ge-se-clean` outlines still line up with the references. Wing end length unproven. |
| Heights within 10 percent (15) | 12 | 13 | 13 | 13 | 0 | CLOSE | Eaves and ridges hold. Wing north end hip vs parapet gable still unconfirmed (new `ge-north-end-*` frames are tree-heavy). Fix only if confirmed: north end eave 19.3 to 21.0 m. |
| Roof shapes and colors (10) | 8 | 7 | 8 | 8 | 0 | CLOSE | Base is now (0.64,0.66,0.68), a lit flat grey-blue. Ref is a white-grey speckle with dark pits and visible ridges (`ge-roof-top-close`). Fix: roof noise about 10 percent plus 0.1 m ridge lines. |
| Facade (15) | 10 | 11 | 12 | 12 | 0 | CLOSE | Arch rings and dark jambs now closer to the photo, but ring colour, tympanum height and sash proportion (see (a)) hold this at 12. |
| Site parts (25) | 19 | 21 | 22 | 21.5 | -0.5 | CLOSE | East gable arch share 2.4 to 2.1 after stricter measurement; other parts unchanged (portico arches 2.3 and 2.3, pier and doors 2.0, mural 1.6, west bay 2.3, south entrance 2.0, recess 2.2, base 2.2, gable arches 2.2). |
| Colors and materials (10) | 7 | 8 | 9 | 9 | 0 | CLOSE | Brick OK in clear weather. Ring and portico stone still about 0.05 to 0.08 too yellow/grey vs the near white ref. |
| No regressions (5) | 5 | 5 | 5 | 5 | 0 | MATCH | All eight ring views and the bird views still read as the same building. |
| **Total** | 78 | 83 | 87 | **86.5** | -0.5 | | |

The -0.5 is a calibration change, not a code regression: the builder did improve the arches this round (pointed two-centre head, dark outline lines,
soffit tone, ring on all gables), but round 3 scored (a) at 9.7 / 10 which the zoom-east-gable-arch crop does not support.

## Ranked remaining fixes (about +3.5 to reach 90)
1. Ring tone near white plus brighter light on its face, all gables: ring (0.96,0.94,0.88). +0.8 (facade and colors).
2. East gable tympanum 1.0 to 0.85 window heights, point 0.24, outline 0.10 m warm brown. +0.7.
3. Roof speckle noise about 10 percent and ridge lines. +0.8.
4. Portico: east pier 2.1 m, whiter stone, 0.3 m plinth, east crown 5.6 m. +0.5.
5. Sash 0.9 x 2.4 m, thin or no mullion, sills whiter and chunkier on all gable windows. +0.4.
6. Pavilion gable arch rise 0.58 of width. +0.3.
7. Wing north end hip and 0.8 m end trim, West row count 4 vs 5: only with new imagery. +1.0 at risk.

## Could not judge, and what would unblock it
| Item | Why | Imagery that unblocks |
|---|---|---|
| Arch tilt/rise precision | Every ref arch is seen from 19 m up at tilt 76 to 86; rise measure has +/-0.05 | Eye-level or telephoto phone photo straight on to the east gable, or Street View |
| Count of lights under the pavilion gable arches (2 vs 3) | Blurry mesh texture | Close phone photos of the south and north gables |
| Portico interior, doors, mural wall | Trees and canopy clamp | Phone photos from inside the portico, and a straight-on mural photo |
| Wing north end hip vs parapet | Tree-heavy `ge-north-end-*` and `ge-h225-t65` | Leaf-off Earth frame or NE courtyard phone photo |
| West row count (4 vs 5) | `ge-west-h60-t75`, `ge-west-h90-t80` still blurry | Eye-level photo from the west lawn |
| Roof ridge lines and texture | Smooth in render | Top-down Earth view at tilt 0 (`ge-roof-top-close` exists; needs a ridge-line trace) |
| Wing end length | OSM and lidar only | Top-down Earth with scale bar, or survey plan |

## Checks
- `npm test`: PASS, 106 files, 666 of 666 tests (full run, no kissam-interior timeout).
- `npm run build`: PASS (existing large-chunk warning only).
- Opt-in safety (`git diff HEAD` on `shared/buildingSpecs.ts`, `src/world/buildingMassing.ts`, `src/core/config.ts`, `tests/e2e/screenshots.ts`): PASS.
  New `ArchHood.point/drop/ringLines` and `ArchOpening.soffitTone` are optional fields; the two-centre arc is only taken when `hood.ring === true && hood.point !== undefined`;
  `ringLines` only read when `hood.ring === true`; the `inset > 0` to `inset !== 0` ring test is also gated by `hood.ring === true`; the added `panelOver` multiplier is 1 without lines; `soffitTone` falls back to the old colour. New and changed tones (`calhounSlate`, `calhounJamb`, `calhounStone`, `limestone_calhoun`) appear only in `shared/fitCalhoun.ts`, the Calhoun entry of `public/world/building-specs.json`, facade routing, config and type unions. `screenshots.ts` only calls the dev hook `setWeather("clear")` in clean mode. No other building changes.
- Score is rubric-only: `tools/fit/score.ts` is absent.
