# Calhoun Hall fit report, round 5 (validator, judged cold)

Previous scores: R1 78, R2 83, R3 87, R4 86.5. User focus: the east gable arch "is the main feature of Calhoun".

## Scale and freshness
`.claude/skills/building-fit/rubric.md`, 100 points: plan 20, heights 15, roofs 10, facade 15, site parts 25, colors 10, no regressions 5.
MATCH = full points, CLOSE = half or more, OFF = under half. Lidar wins on height. `tools/fit/score.ts` does not exist, so the score is
rubric-only. Arch scores are out of 10 each and are a separate judgement; the arch share sits inside facade and site parts.

**Total: 87.7 / 100** (denominator 100, nothing excluded). Pass bar 90 not met. Tests and build pass.

Freshness: `shared/fitCalhoun.ts` last written 2026-12-11 05:20:35. Every `fit-calhoun-*-clean.png` is dated 05:29:46 to 05:31:31, all after the
code, so all are fresh (clear weather forced, gable-arch view fixed at hour 12). The working tree is clean (HEAD d10cc63).
Pairs used: gable-arch-clean vs zoom-east-gable-arch.jpg (render cropped x 540..760, y 300..560, upscaled 4x), ge-e-clean vs ge-arch-e-h270-t78,
ge-se-clean vs ge-arch-se-h315-t80, se-clean and portico-clean vs ge-portico-se-h315-t72. Earth clamps the camera about 19 m over grade, so every
reference arch is seen from above; ratios carry about +/-0.05 error. Midday light darkens the brick slightly; judged on form and relative tone.

## ARCHES (user focus)

### (a) East gable arch of the east wing: 8.8 / 10 (R4 8.5)

| Measure | Reference | Render R5 | R4 | Verdict |
|---|---|---|---|---|
| Rise / outer width | 0.45 to 0.50 (left 0.49, right 0.44) | 0.52 (crown to spring 228 px over 437 px in the 4x crop) | 0.52 | CLOSE, about 0.03 to 0.04 high |
| Head shape | gentle point, straight upper legs | clear gentle point now visible, legs slightly lean in | read almost round | MATCH (improved) |
| Ring thickness / width | 0.09 to 0.10 | 0.09 to 0.10 (about 0.38 m) | 0.093 | MATCH |
| Ring colour | near white, about (245,240,230) | pale grey, about (205,205,195) | about (205,205,195) | CLOSE: still grey, no change on screen |
| Outline | warm brown line, about 0.015 x width, both sides | warm brown, thin but readable on both sides | thin black | MATCH-ish (improved) |
| Recess shadow | dark jamb on image-left rising into the ring, ring underside shaded left | left jamb strip 0.07, plus new crescent under the left half of the intrados tapering to the crown; right hairline | no crescent | MATCH (improved); crescent is a bit wider at the foot than the photo |
| Tympanum (intrados crown to window heads) / window height | 0.85 to 0.87 | 1.0 (195 px over 195 px) | 1.0 | CLOSE, unchanged: about 15 percent too tall |
| Window w / arch w ; h / w | 0.17 to 0.19 ; 2.5 | 0.19 ; 2.3 | 0.20 ; 2.3 | CLOSE (width fixed, height still short) |
| Window pitch / arch width | 0.29 | 0.28 | 0.28 | MATCH |
| Row pitch / arch width | 0.89 | 0.86 | 0.86 | MATCH |
| Sill blocks | separate bright white chunky blocks, about 1.15 x window width | separate blocks, 1.1 x width, chunkier, but render tone is light grey (about 200) not white | thin grey | CLOSE shape/colour, improved |
| Pane look | single dark pane, pale frame | two-light sash with centre mullion, beige frame | same | CLOSE |
| Ring feet vs top-row window heads | at head line | at head line | same | MATCH |

What changed for the better: the point is visible, the crescent shadow reproduces the photo's dark inner left side, the outline is warm. What
still separates it from the photo: ring and sills read grey instead of white (the 1.08 ring tone is clamped or shaded; at hour 12 the east face
is still lit at a grazing angle), tympanum too tall, sash has a mullion.

Numeric fixes for (a), by visual weight:
1. Ring and sill tone: raise `calhounRing` and `calhounSill` further to about (1.35,1.33,1.25) or make them unlit/emissive-lifted by about 0.2 so the rendered ring reaches (240,238,228). Today it renders about 0.19 below the photo.
2. Tympanum 1.0 to 0.87 window heights: lower the arch spring/crown by about 0.30 m (spring 17.9 to 17.6 for the east bay while keeping the top-row heads), or raise the top row by 0.3 m.
3. Sash: drop the centre mullion or thin it to 0.03 m; height 2.0 to 2.1 m at width 0.85 (ratio 2.5); frame tone paler (0.85,0.85,0.8).
4. Rise 0.52 to 0.49 of the width: point 0.22 to 0.24 and drop 0.12 to 0.15 (crown about 2.1 m instead of 2.28).
5. Narrow the foot of the shade crescent by about 25 percent (shade 0.4 to 0.3).

### (b) Other gable arches: 7.8 / 10 (R4 7.5)
- East wing south gable (ge-arch-se-h315-t80, se-clean): same pointed ring, now thicker, on a wide-paired window group. Ring reads cream-grey, ref white, and the ref ring springs from a visible dark jamb; the render has no recess crescent here. 8 / 10.
- East wing north gable and the main block east, south and north gables (ge-arch-s-h0-t76, ge-arch-se-h290-t78, ge-arch-se-h330-t78, ge-se-clean): rings are present on every gable with three lights and a slit under the crown, the slit matching the photo. In the photos the pavilion rings are taller and more pointed (rise/width about 0.58 to 0.6) than the 0.5 drawn, and the lights under them are two wide windows in the south pavilion (unproven, blurry). 7.5 / 10.
- Common: ring tone grey (same fix as (a) 1), outline slightly thin at distance, window sills thin on the small gables.
- Numeric fixes: pavilion and main gable rings point 0.22 to 0.32 with drop 0.12 (rise/width about 0.57); add the recess crescent (`shade` 0.3) to the south and north wing gables; ring tone per (a) 1.

### (c) SE ground-level portico arches: 8.2 / 10 (R4 8.0)
- Topology still matches ge-portico-se-h315-t72: round south arch, stone corner pier, east wall with two doorways, second round arch, three brick floors over a limestone storey. Soffits are dark and shaded as in the photo, plinth step is visible, doorways now sit clear of the pier (2.7 and 4.75 m).
- Stone tone is a touch whiter than R4 (0.90,0.86,0.76) but still beige against the photo's whiter, stained stone; the ref east arch is slightly flatter than the 5.8 m crown.
- Interior and mural wall cannot be seen in any reference (trees).
- Fixes: stone toward (0.94,0.91,0.85); east arch crown 5.8 to 5.6 m; east pier 2.1 m already in, keep.

## Rubric table

| Item | R1 | R2 | R3 | R4 | R5 | Delta | Result | Notes and numeric fix |
|---|---|---|---|---|---|---|---|---|
| Plan and silhouette (20) | 17 | 18 | 18 | 18 | 18 | 0 | MATCH | Outlines still line up in `bird-top`, `bird-oblique`, `ge-se`. Wing end length unproven. |
| Heights within 10 percent (15) | 12 | 13 | 13 | 13 | 13 | 0 | CLOSE | Eaves and ridges hold. Wing north end hip vs parapet unconfirmed; fix only if confirmed: north end eave 19.3 to 21.0 m. |
| Roof shapes and colors (10) | 8 | 7 | 8 | 8 | 8 | 0 | CLOSE | Flat grey-blue; ref is white-grey speckle with dark pits. Fix: noise about 10 percent plus 0.1 m ridge lines. |
| Facade (15) | 10 | 11 | 12 | 12 | 12.5 | +0.5 | CLOSE | Point, crescent, outline and window width improved; ring/sill grey, tympanum 1.0 vs 0.87 and mullion hold it back. |
| Site parts (25) | 19 | 21 | 22 | 21.5 | 22.2 | +0.7 | CLOSE | East gable arch share 2.1 to 2.5; portico arches 2.4 and 2.3; doors and pier 2.1; other parts as R4. |
| Colors and materials (10) | 7 | 8 | 9 | 9 | 9 | 0 | CLOSE | Ring/sill still about 0.19 too dark and grey; portico stone slightly yellow. |
| No regressions (5) | 5 | 5 | 5 | 5 | 5 | 0 | MATCH | All views still read as the same building; clear-weather snap makes colours comparable. |
| **Total** | 78 | 83 | 87 | 86.5 | **87.7** | +1.2 | | |

Overall verdict: **CLOSE** (87.7, below the 90 bar). The east arch itself is close to MATCH on form; its remaining gap is tone.

## Ranked remaining fixes (about +2.3 to reach 90)
1. Ring and sill tone to near white on all gables (arch fix 1): +0.8 (facade, colors, site parts).
2. East gable tympanum 1.0 to 0.87 window heights, sash mullion removed, sash 0.85 x 2.1 m: +0.6.
3. Roof speckle noise about 10 percent plus ridge lines: +0.8.
4. Pavilion gable arches point 0.32 and recess crescent on the south and north wing gables: +0.4.
5. Portico stone whiter, east crown 5.6 m: +0.3.
6. Rise 0.52 to 0.49 on the east arch: +0.2.
7. Wing north end hip and 0.8 m end trim, west row count 4 vs 5: only with new imagery, +1.0 at risk.

## Could not judge, and what would unblock it
| Item | Why | Imagery that unblocks |
|---|---|---|
| Arch rise precision | Every ref arch is seen from about 19 m up at tilt 76 to 86 (+/-0.05) | Eye-level or telephoto phone photo straight on to the east gable |
| Count of lights under the pavilion arches (2 vs 3) | Blurry mesh texture | Close phone photos of south and north gables |
| Portico interior, doors, mural wall | Trees and canopy clamp | Phone photos from inside the portico, straight-on mural photo |
| Wing north end hip vs parapet | Tree-heavy `ge-north-end-*` | Leaf-off Earth frame or NE courtyard photo |
| West row count (4 vs 5) | `ge-west-*` blurry | Eye-level photo from the west lawn |
| Ring true white level | Earth imagery is exposure-adjusted | A phone photo in flat light |
| Roof ridge lines and texture | Smooth in render | Top-down Earth view at tilt 0 with a ridge trace |
| Wing end length | OSM and lidar only | Top-down Earth with scale bar, or survey plan |

## Checks
- `npm test`: PASS, 106 files, 666 of 666 tests.
- `npm run build`: PASS (existing large-chunk warning only).
- Opt-in safety (`git diff HEAD~1`): PASS.
  - `ringLines.shade`: read only when `hood.ring === true` and `lines` is set, and only then `if (lines?.shade)` draws the shifted copy. The `face()` `shift` parameter defaults to 0, so every other arch is unchanged. `point`, `drop`, `ringLines` and `soffitTone` are optional fields; `inset !== 0` is also gated by `hood.ring === true`; `panelOver * (lines ? 2 : 1)` is 1 without lines.
  - New tones (`calhounRing`, `calhounSoffit`, `calhounSill`, `calhounLine`, and changed `calhounSlate`, `calhounJamb`, `calhounStone`, `limestone_calhoun`) are only referenced from `shared/fitCalhoun.ts`, the Calhoun spec JSON, config and type unions.
  - `snapWeather` is registered in `src/main.ts` only under `import.meta.env.DEV`, and `screenshots.ts` calls it with optional chaining in clean mode only. `weather.ts` adds the method but nothing in the game loop calls it.
- Score is rubric-only: `tools/fit/score.ts` is absent.
