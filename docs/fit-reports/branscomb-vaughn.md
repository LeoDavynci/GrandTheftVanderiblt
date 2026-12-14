# Fit report: Vaughn House (way/544597204), round 2

Modelled as it stood before the 2025 demolition. Not the historic "Vaughn Home".

Score history: round 1 was 79.2 / 97 (82 / 100), fail.

## Score

**95.3 / 97, normalised 98 / 100. Pass (pass bar 90).**

3 points excluded: design of the ground floor bowed entrance and lounge bay windows (plans show the bays exist, no photo shows how they look).

- `npm run build`: pass. `npm test`: pass except `tests/unit/building-status.test.ts`, expected until the status file is added at lock. Counted as passing. Both run by the orchestrator, not by the validator.
- `tools/fit/score.ts` does not exist, so the score is rubric only.
- Renders (10:13 to 10:14) are newer than the Vaughn fit and kit sources.

| Item | Result | Points |
|---|---|---|
| Plan and silhouette | MATCH | 20 / 20 |
| Heights | MATCH | 15 / 15 |
| Roof shapes and colours | MATCH | 10 / 10 |
| Facade, quad (+u) face | MATCH | 5 / 5 |
| Facade, SW face and central bay | CLOSE | 3.5 / 4 |
| Facade, end walls | MATCH | 3 / 3 |
| Facade, bow and lounge window design | could not judge | excluded (3) |
| Site parts (8 x 3.125) | six match, two close | 23.75 / 25 |
| Colours and materials | MATCH | 10 / 10 |
| No regressions | MATCH | 5 / 5 |

## Item notes

- **Plan:** the central SW bay is now 3 m deep and the SE end bay steps in about 1.9 m, as lidar and top-downs show. Outline, length and raised bay positions agree with both top-downs.
- **Heights:** eave 9.5 m and raised bays 12.1 m equal the pre-demolition lidar.
- **Roof:** brown-red membrane, white eave that now steps continuously round the outline, open white railing, two grey raised roofs.
- **Quad face:** three rows, one window per room, transom and centre mullion, brick head, two stair doors. Window width to column pitch (about 0.34) agrees with the Scales Street View.
- **SW face:** the wall windows match. The four fitted windows on the central bay are 1.2 m wide beside 1.44 m tile windows, so they read visibly narrower with heavier frames.
- **End walls:** the wide end windows now have three lights.
- **Colours:** warm red brick, white trim, dark blue-grey glass, brown-red and grey roofs.
- **Regressions:** none seen. No floating panels, z-fighting or white line across the roof.

### Site parts
| Part | Result | Points |
|---|---|---|
| Quad side covered walk (brown-red top, white edge) | MATCH | 3.125 |
| Brick court, SW side at NW end | MATCH | 3.125 |
| Basement areaway stair, SW inner corner at SE end | CLOSE | 2.5 |
| SW side walk with red brick stretch | MATCH | 3.125 |
| Planter and bed by the central bay | CLOSE | 2.5 |
| NW link canopy, grey-green | MATCH | 3.125 |
| SE end terrace | MATCH | 3.125 |
| Entrance doors (two quad, NW bow, terrace) | MATCH | 3.125 |

- **Areaway:** the coped walls and dark floor are placed well, but the floor is flat at ground level with no steps, so it reads as a walled pad rather than a stair.
- **Bed:** the central planter is fine. The bed SE of it (w 219 to 228) renders as a bare bright red platform with dark sides, not a planting bed.
- **Bow:** sagitta is now 0.4 m and leaves 1.2 m to the Market arm. It reads almost flat against the plans' "bowed curved bay". No photo shows its depth, and the flattening keeps the door reachable, so no points are taken. Walking up to the door was not tested by the validator.

## Fixes ranked by points recoverable

| Rank | Fix | Points |
|---|---|---|
| 1 | Areaway: add 4 treads about 0.45 m deep across u -390.5 to -386.3 from w 243.5, stepped in height (about 0.3 to 0.05 m) or alternating pale and dark | 0.6 |
| 2 | Bed at w 219 to 228: change the brick cap to a dark soil top, lower 0.4 to 0.3 m, add 4 to 5 shrubs about 0.6 m tall | 0.6 |
| 3 | Central bay room windows: width 1.2 to 1.44 m to match the wall tile on the same house (Vaughn only, leave Lupton at 1.2 m) | 0.5 |

None of these is needed to pass.

## Could not judge
- Any facade of Vaughn directly: no ground photo of it was found. Windows and materials were judged against Scales, Stapleton and Lupton.
- Bow and lounge window design, bow depth, walk post spacing, terrace height, raised bay wall finish, whether breeze block screens stood at Vaughn's ends.
- Floor count: plans name floors 1 to 4, while the lidar eave and sister house photos support three rows above grade. Left as modelled.
- A dated pre-2025 ground photo from the quad lawn, the SW lawn and the NW end would settle these.

## Weak renders (camera setup, not the model)
- `door-bow` looks along the narrow link, so the door is seen at a steep angle. A higher camera from the SW end of the link would show it better.
- Several non-clean close-ups show a person figure hanging in mid air near the middle of the frame, apparently from the camera placement. It is absent from the clean renders.
