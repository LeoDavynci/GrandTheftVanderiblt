# Fit report: Lupton House (relation/14043732), pre-demolition, round 2

**Score: 94.2 / 98, normalised 96.1 / 100. Meets the 90 pass bar.**

Round 1 history: 82.5 / 100 (main gap: ground storey 3.3 to 3.8 m instead of 5.0 m).

- Build passes. Tests pass apart from `tests/unit/building-status.test.ts`, expected until the lock step, counted as passing. Both as run by the orchestrator.
- `tools/fit/score.ts` does not exist, so this score is rubric only.
- Judged from `fit-branscomb-lupton-*-clean.png` against `data/reference/branscomb-lupton/`, with `public/world/lidar-massing.json` for heights.
- Denominator 98: the NE end face zone (2 points) is unjudgeable. The only photo of it (web 092) is of uncertain identity. The model's two end window columns agree with plans.md and are not counted either way.

| Item | Result | Points |
|---|---|---|
| Plan and silhouette from above | MATCH | 20 / 20 |
| Heights within 10 percent | MATCH | 15 / 15 |
| Roof shapes and colors | CLOSE | 9 / 10 |
| Facade | MATCH | 12.75 / 13 |
| Site parts | CLOSE | 24.4 / 25 |
| Colors and materials | CLOSE | 8 / 10 |
| No regressions | MATCH | 5 / 5 |

## Plan and silhouette: MATCH (20)
The slab, the two projecting stair towers, both roof plant roofs, the bowed bay, the NE connector, the quad walk and the SW canopy court match both top-downs.

## Heights: MATCH (15)
Eave 21.4 m, towers 24.6 m, screens, bay roof and street canopy 5.0 m, all matching the lidar. In `sv-nw` the screen top sits at 0.27 of eave height (photo 0.28), with six window rows above it at the photo's spacing.

## Roof: CLOSE (9)
Flat brown membrane, thin overhanging eaves, roof railing, tower and plant roofs all match. The quad walk roof and the SW canopy tops render bright white from above, a broad white band in `top-2022sep` and `bird-se`. Both Google top-downs show brown-red there, with only a thin white edge (medium confidence: the images are small at that spot).
Fix: brown membrane 0.03 m thick on the walk and both SW canopies, inset 0.1 m so a white edge remains.

## Facade: MATCH (12.75 / 13)
| Zone | Result | Points | Note |
|---|---|---|---|
| NW face upper floors | MATCH | 4 / 4 | Columns 2, 4, 2 with portrait windows. |
| SW end face | MATCH | 2 / 2 | Three columns, six rows (002, 019, 030). |
| NE end face | not judged | 0 / 0 | No reliable photo. |
| Stair towers | MATCH | 2 / 2 | Blank brick with full height glass strips. |
| NW lounge bay | MATCH | 2.5 / 2.5 | Curve, tall windows, lattice pilasters, white band, balustrade and louvres all present. |
| Quad face | CLOSE | 2.25 / 2.5 | Rooms, three door sets and taller floor 1 windows are right. The end segments use narrower, thick framed, darker windows than the middle tile, visible in `bird-se` and `quad`. Photos show one window type. Fix: same 1.2 m width, frame width and glass tint on both. |

## Site parts: CLOSE (24.4)
Seven parts, about 3.57 points each.

| Part | Result | Points | Note |
|---|---|---|---|
| SW breeze screen | MATCH | 3.57 | 5.0 m, right extent. Colour is scored below. |
| NE breeze screen | MATCH | 3.57 | Same. |
| Porte-cochere canopy on lattice posts | MATCH | 3.57 | Level with the screen top, reaches the Market. |
| Black picket fence | MATCH | 3.57 | |
| SW porch and steps | CLOSE | 3.0 | Brick deck, steps and planter are there, but in `door-porch` the steps cannot be read: treads, risers and deck are one flat brick colour. Fix: a pale nosing about 0.05 m high on each 0.16 m step. |
| Quad covered walk | MATCH | 3.57 | Optional: photos 009 and 036 suggest closer posts (about 2 m, not 2.6 m). Not scored. |
| Canopy court paving and umbrellas | MATCH | 3.57 | |

The curved terrace wall in front of the bay is kept: plans.md calls for it, so it is not counted against the model.

## Colors and materials: CLOSE (8)
Brick hue is right. The breeze screens still read as flat mid grey speckle on the NW face, and eave edges, soffits and window trim read olive grey. Photos (001, 002, 005, SV) show clearly white openwork and white trim, even in shade.
Fix: lift screens and white trim on shaded faces (emissive about 0.25, target at least RGB 180,180,175 on the NW face), darken the screen holes (`breezeHole` 0.64 to about 0.4), and add white vertical ribs about 0.1 m wide every 1.0 m.

## No regressions: MATCH (5)
Everything that matched in round 1 still matches. Not scored: a few tiny white slivers show near the foot of the NW face by the towers (`n`, `sv-nw`); worth a check for geometry poking through.

## Ranked fixes by points recoverable
1. White screens, trim and soffits on shaded faces, with legible openwork: +2.
2. Brown membrane on the quad walk and SW canopy tops: +1.
3. Readable porch steps (pale nosings): +0.6.
4. One window type across the quad face: +0.25.

## Could not judge, and unusable angles
- NE end face: needs a closer pre-2025 photo from 24th Ave S.
- Renders `nw` (a neighbouring house blocks it), `sw` (camera against a building wall) and `se` (under the quad walk roof) do not show enough of Lupton. Move or raise those cameras.
- Quad face ground floor: trees hide most of it in the photos. The terrace edge and step down in the plans could not be judged.
- No 3D structure shots exist, since the site is now cleared.
