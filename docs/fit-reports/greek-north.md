# Greek row north block fit report

Branch claude/greek-row-d9b319, commit c626d66. Round 1. Spec: `shared/offcampus/greek-north.ts`. References: `data/reference/greek-north` (Street View Jan 2025, Maps satellite).

**Block score: 50 / 100** (mean of the four houses). Below the 90 pass bar.

| House | Points of 95 | Score | Worst mismatch |
|---|---|---|---|
| Sigma Chi | 47 | 49 | Porch end walls tower over the colonnade; porch openings buried |
| Chi Omega | 40 | 42 | Entry bay renders as a tall tower |
| Alpha Chi Omega | 53 | 56 | Shuttered punched grid where the photo has grouped tall glazing |
| Alpha Delta Pi | 48 | 51 | Gable wing window bank replaced by a shuttered punched grid |

`npm test` and `npm run build`: pass per the caller, not rerun. `tools/fit/score.ts` does not exist, so the score is rubric-only. No regressions (5) is excluded for all houses: first round, nothing to compare.

## Items

| Item (max) | Sigma Chi | Chi Omega | AXO | ADPi |
|---|---|---|---|---|
| Plan and silhouette (20) | CLOSE 14 | CLOSE 14 | CLOSE 15 | CLOSE 14 |
| Heights (15) | OFF 7 | OFF 6 | CLOSE 12 | CLOSE 11 |
| Roof (10) | CLOSE 8 | CLOSE 6 | CLOSE 8 | CLOSE 7 |
| Facade (15) | OFF 5 | OFF 5 | OFF 5 | OFF 6 |
| Site parts (25) | OFF 8 | OFF 3 | OFF 6 | OFF 4 |
| Colors and materials (10) | CLOSE 5 | CLOSE 6 | CLOSE 7 | CLOSE 6 |

## Page errors

**Critical Bug: Front slabs and openings do not share a ground level**

Sigma Chi's porch end walls stand well above the colonnade roof, and Chi Omega's entry bay rises like a tower. Sigma Chi's porch windows show only as slits, and the lawn mounds over the foot of Chi Omega's front. Likely cause: `slabSpan` (`src/world/buildingMassing.ts` line 214) tops a slab without `y0` at `max(baseY, ground) + h`, while volumes, roof slabs and windows measure from `baseY`. Where the front ground is above `baseY`, those slabs rise and the openings sink.

**Fix Required:** level the front ground to `baseY` (or lift the whole house to front grade), then check the Sigma Chi end walls top out at 6.2 m and the Chi Omega bay at 7.0 m.

(-8 points Sigma Chi, -9 points Chi Omega, across heights and facade)

**Bug: No front walks on any house**

The satellite and Street View show a paved walk from the Vanderbilt Pl sidewalk to each front door or terrace. None is rendered.

**Fix Required:** add one walk per house, about 1.8 m wide (2.5 m at Sigma Chi), from the sidewalk to the entry.

(-5 points per house, site)

**Bug: Generic shuttered windows on AXO and ADPi**

The photos show no shutters. AXO has tall grouped windows and glazed doors with transoms; ADPi has a banded grid of small square panes.

**Fix Required:** replace the street-face punched windows with `featureWindows` (sizes below).

(-7 points AXO, -6 points ADPi, facade)

## Numeric fixes, ranked by points recovered

Sizes marked "about" are photo estimates.

### Sigma Chi
1. Add the front walk, 2.5 m wide through the terrace wall gap (u -472.2 to -468.8); add the rear east stairs and north paved court seen from above. (site, 10)
2. End walls and porch openings: ground level fix above. Doors and four windows should be fully visible, with the round openings above them (about 0.8 m diameter at y 3.8). (heights and facade, 8)
3. West wall: cream fluted panels, ribs about every 0.8 m; wall renders flat dark grey. Porch walls white to cream. (colors, 4)

### Chi Omega
1. Add front walk, brick entry steps and patio (about 5 x 3 m), the low white planter walls, and the rear patio. (site, 12)
2. Entry bay: top from the apparent 9 m or more down to 7.5 m including pediment, with a shaped pediment; door red. (heights, 7)
3. Front windows: four of 1.4 x 2.5 m to six tall grouped windows, three each side, about 1.4 x 3.0 m, sill 0.8 m. (facade, 6)
4. Add the dark sloped roof edge about 1.0 m tall (now a 0.6 m flat band); wall renders grey in the clean views, make it read white. (roof and colors, 4)

### Alpha Chi Omega
1. Add the walk, the brick front terrace with low wall and steps (about 8 x 3 m). (site, 12)
2. East gable: three upper windows about 0.9 x 2.0 m at y 3.4; ground floor a row of glazed doors 2.4 m tall with 0.5 m transoms. Centre upper: one triple window about 2.4 x 1.6 m. No shutters. (facade, 7)
3. Add narrow white louvre vents (0.4 x 2.0 m) in the front gables. (facade, 2)
4. Brick from saturated red to red-brown. (colors, 2)

### Alpha Delta Pi
1. Add the front walk and foundation planting; check whether the stoop and cheek walls belong on this face, the photo shows none. (site, 10)
2. Gable wing: 3 columns by 3 rows of square panes, about 0.9 x 0.8 m with white lintels, over y 0.6 to 4.2; half-round window lower and larger, about 2.6 x 1.3 m at y 5.0; small attic vent above. (facade, 7)
3. Add the second, taller gable stepped behind the front one, and the low east porch roof seen from above. (plan and roof, 5)
4. Chimney: widen from 1.3 to about 2.2 m with a pale stone base; roof from blue-grey to brown-grey. (colors, 3)

## Could not judge

- Rears of all four houses and Sigma Chi's east side: no Street View. Photos from the campus path or an oblique aerial from the north-west would unblock them.
- `sigmachi-sv-front-east-h010` and `h260`: too blurry for facade detail. `sv-west-25th-h060`: blurry and tree covered; a leaf-off sharp shot would settle the panel spacing.
- Heights are judged by eye against photos, not measured.
- Frame rate: not judged.
