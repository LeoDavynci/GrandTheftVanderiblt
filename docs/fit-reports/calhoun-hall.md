# Calhoun Hall fit report, round 6 (validator, judged cold)

Previous scores: R1 78, R2 83, R3 87, R4 86.5, R5 87.7. User focus: the east gable arch "is the main feature of Calhoun".

## Scale and freshness
`.claude/skills/building-fit/rubric.md`, 100 points: plan 20, heights 15, roofs 10, facade 15, site parts 25, colors 10, no regressions 5.
MATCH = full points, CLOSE = half or more, OFF = under half. Lidar wins on height. `tools/fit/score.ts` does not exist, so the score is
rubric-only. Arch scores are out of 10 each; the arch share sits inside facade and site parts.

**Total: 88.5 / 100** (denominator 100, nothing excluded). Pass bar 90 not met. Tests and build pass.

Freshness: `shared/fitCalhoun.ts` last written 05:33:29. All 15 `fit-calhoun-*-clean.png` are dated 05:38:13 to 05:40:03, after the code, so fresh
(uncommitted diff: fitCalhoun.ts, config.ts, building-specs.json). Measured on the gable-arch-clean crop (x 540..760, y 300..560, 4x) against
zoom-east-gable-arch.jpg; also ge-e, ge-se, se, portico, ne clean renders. Earth views are from about 19 m up, so ratios carry about +/-0.05.

## ARCHES (user focus)

### (a) East gable arch: 9.0 / 10 (R5 8.8)

| Measure | Reference | R6 render | R5 | Verdict |
|---|---|---|---|---|
| Rise / outer width | 0.45 to 0.50 | 0.49 (215 px over 437 px) | 0.52 | MATCH (fixed) |
| Tympanum (intrados crown to window heads) / window height | 0.85 to 0.87 | 0.86 (180 px over 210 px) | 1.0 | MATCH (fixed) |
| Window h / w | 2.5 | 2.47 (210 px over 85 px) | 2.3 | MATCH (fixed) |
| Window w / arch w ; pitch ; row pitch | 0.17 to 0.19 ; 0.29 ; 0.89 | 0.19 ; 0.28 ; 0.86 | same | MATCH |
| Ring thickness / width | 0.09 to 0.10 | 0.09 to 0.10 | same | MATCH |
| Head shape | gentle point | gentle point, a little more pointed than the round head, reads right | | MATCH |
| Ring colour | near white, about (245,240,230) | sampled (207,211,197), cool pale grey | (205,205,195) | CLOSE: the tone change had no visible effect |
| Sill colour | bright white blocks | sampled (182,187,177), mid grey, darker than the ring | light grey | CLOSE/OFF on tone: still not white |
| Outline, recess crescent, jamb strips | brown line, shaded left intrados, dark left jamb | all present and consistent | same | MATCH |
| Pane look | single dark pane | two-light sash with mullion | same | CLOSE |

Form is now essentially right (rise, tympanum and window proportions all inside the +/-0.05 measurement error). The one real gap left is tone:
raising `calhounRing` to 1.3 and `calhounSill` to 1.25 changed nothing on screen (ring about 207, sill about 183, same as round 5), so the values
above 1 are being clamped or the lighting multiplies them down (the east face is in partial shade at the grazing sun angle). Sills are darker than the ring,
so the sill is lit differently (a downward-facing or shaded facet) or the sill tone is not being used.

Numeric fixes for (a):
1. Tone: find why the vertex tone is not reaching the screen. Either the facade shader clamps colour to 1 (then lift the ring through an emissive or unlit
   term of about +0.18, or add a flat white face with no lighting), or the ring and sill take a different tone path. Target rendered ring (240,238,228) and sills (235,235,228).
2. Mullion: thin the sash centre bar to 0.03 m for the Calhoun sashes only (a per-spec override), or leave as is.
3. Optional: shade crescent 0.4 to 0.3 (it is a touch wide at the foot).

### (b) Other gable arches: 8.0 / 10 (R5 7.8)
- The taller sashes keep the same relations on the wing south and north faces and the main gables: window heads still meet the ring spring, tympanum and slit still read as in the photo (se-clean, ge-se, ne-clean).
- Rings are still cream-grey and are not as white as the photo rings; pavilion rings are still about 0.5 rise/width against 0.58 to 0.6 in the photos; no recess crescent on the south and north wing gables. Sills are thin on the small gables.
- Fixes: tone as (a) 1; pavilion ring point 0.32 and drop 0.12; add `shade` 0.3 on the south and north wing gables.

### (c) SE portico arches: 8.3 / 10 (R5 8.2)
- Stone is a touch whiter (0.94,0.91,0.85) and now closer to the pale photo stone, though it still reads warm-beige against the white, stained original. Topology and proportions unchanged and matching: round south and east arches, corner pier, two doorways, plinth, shaded soffits.
- Interior and mural wall cannot be judged.
- Fixes: east arch crown 5.8 to 5.6 m; stone toward (0.96,0.93,0.88) with slight staining noise.

## Regression check for the taller sashes (SASH_H 2.0 to 2.15)
Checked se-clean, portico-clean, ne-clean, ge-e, ge-se, e/s views: the three rows on the wing east, south and north faces still fit between the stone top and the eave
(top-row heads reach the ring spring on every wing gable, sills still sit on their blocks, no overlap with the stone sill course or the parapet), the doors,
portico arches and main-block windows are unchanged. No clipped or overlapping windows found. NO REGRESSIONS.

## Rubric table

| Item | R1 | R2 | R3 | R4 | R5 | R6 | Delta | Result | Notes and numeric fix |
|---|---|---|---|---|---|---|---|---|---|
| Plan and silhouette (20) | 17 | 18 | 18 | 18 | 18 | 18 | 0 | MATCH | Outlines still match the bird and oblique views. Wing end length unproven. |
| Heights within 10 percent (15) | 12 | 13 | 13 | 13 | 13 | 13 | 0 | CLOSE | Hold. Wing north end hip vs parapet unconfirmed; only if confirmed, north end eave 19.3 to 21.0 m. |
| Roof shapes and colors (10) | 8 | 7 | 8 | 8 | 8 | 8 | 0 | CLOSE | Flat grey-blue; photo is a white-grey speckle with ridges. Fix: noise about 10 percent plus 0.1 m ridge lines. |
| Facade (15) | 10 | 11 | 12 | 12 | 12.5 | 13.3 | +0.8 | CLOSE | Rise, tympanum and window h/w now match; ring/sill grey and the mullion hold it below 15. |
| Site parts (25) | 19 | 21 | 22 | 21.5 | 22.2 | 22.9 | +0.7 | CLOSE | East gable arch share 2.5 to 2.8, portico arches 2.4 and 2.4; other parts as R5. |
| Colors and materials (10) | 7 | 8 | 9 | 9 | 9 | 9.3 | +0.3 | CLOSE | Portico stone whiter; ring and sill tone still about 0.15 too dark and grey. |
| No regressions (5) | 5 | 5 | 5 | 5 | 5 | 5 | 0 | MATCH | Taller sashes cause no clipping. |
| **Total** | 78 | 83 | 87 | 86.5 | 87.7 | **88.5** | +0.8 | | |

Overall verdict: **CLOSE** (88.5). The east arch form is now a MATCH; tone is the main thing left.

## Ranked remaining fixes (about +1.5 to reach 90)
1. Make ring and sill tones actually reach near white (diagnose the clamp or lighting; add an emissive or flat-white path), all gables: +0.9 (facade, colors, site parts).
2. Roof speckle noise about 10 percent plus 0.1 m ridge lines: +0.8.
3. Pavilion arches point 0.32, add crescent to south and north wing gables: +0.4.
4. Portico stone whiter and staining, east crown 5.6 m: +0.3.
5. Sash mullion thinned for Calhoun only: +0.2.
6. Wing north end hip, west row count: only with new imagery, +1.0 at risk.

## Could not judge, and what would unblock it
| Item | Why | Imagery that unblocks |
|---|---|---|
| Arch rise precision | Earth views from about 19 m up (+/-0.05) | Eye-level or telephoto photo of the east gable |
| Count of lights under pavilion arches | Blurry mesh texture | Close phone photos of south and north gables |
| Portico interior and mural wall | Trees block every angle | Phone photos from inside the portico |
| Wing north end hip vs parapet | Tree-heavy frames | Leaf-off Earth frame or NE courtyard photo |
| West row count (4 vs 5) | Blurry west frames | Eye-level photo from the west lawn |
| True ring whiteness | Earth imagery is exposure-adjusted | Phone photo in flat light |
| Roof ridges and texture | Smooth in render | Top-down Earth at tilt 0 with a ridge trace |
| Wing end length | OSM and lidar only | Top-down Earth with scale bar, or survey plan |

## Checks
- `npm test`: PASS, 106 files, 666 of 666 tests.
- `npm run build`: PASS (existing large-chunk warning only).
- Opt-in safety: unchanged from round 5 and still PASS. The round 6 diff touches only `shared/fitCalhoun.ts` (Calhoun arch and sash numbers), the Calhoun
  tones in `src/core/config.ts` (`calhounStone` is used only by Calhoun) and the Calhoun entry of `public/world/building-specs.json`.
- Score is rubric-only: `tools/fit/score.ts` is absent.
