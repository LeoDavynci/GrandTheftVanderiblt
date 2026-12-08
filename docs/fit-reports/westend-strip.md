# West End strip fit report, round 1

Date: 2026-12-08. Commit scored: 31a37da (branch fit/westend-strip). Renders: `tests/e2e/out/fit-westend-strip-*-clean.png`, written 00:11, after the last source edit (00:07) and spec build (00:08). Normal set (00:10) used for context.

**Overall: 52 / 100. Below the 90 pass bar.** Rubric-only (`tools/fit/score.ts` does not exist).
`npm test`: pass (76 files, 420 tests). `npm run build`: pass (chunk size warning only).

## Scale
Judged out of 75, then scaled to 100. Heights 15, roof 10, facade 15, site parts 25, colors 10.
Excluded: plan and silhouette (20, no top-down, 3D or structure reference), no regressions (5, first round). Signs, logos, murals, sign lettering and Chuy's roof figures do not count.

| Building | Heights /15 | Roof /10 | Facade /15 | Site /25 | Colors /10 | Raw /75 | Score |
|---|---|---|---|---|---|---|---|
| Chuy's | 12 CLOSE | 6 CLOSE | 6 OFF | 22 CLOSE | 8 CLOSE | 54 | **72** |
| Velvet Taco | 12 CLOSE | 9 CLOSE | 6 OFF | 14 CLOSE | 7 CLOSE | 48 | **64** |
| Stillery | 11 CLOSE | 6 CLOSE | 6 OFF | 13 CLOSE | 6 CLOSE | 42 | **56** |
| Baked Bear | 11 CLOSE | 6 CLOSE | 8 CLOSE | 7 OFF | 7 CLOSE | 39 | **52** |
| Winners | 11 CLOSE | 6 CLOSE | 6 OFF | 8 OFF | 3 OFF | 34 | **45** |
| Losers | 6 OFF | 3 OFF | 1 OFF | 3 OFF | 2 OFF | 15 | **20** |
| Overall (mean) | 10.5 CLOSE | 6 CLOSE | 5.5 OFF | 11.2 OFF | 5.5 CLOSE | 38.7 | **52** |

Heights are eyeball ratios from single street photos, so treat them as weak.

## Does the Losers photo show a neighbouring building?
No neighbouring business: the near tan building carries the Loser's Midtown sign. But in OSM terms it is a different polygon from the one fitted. The foreground building in `sv-losers-division-h210.jpg` (tan clapboard, concrete base, side stair, deck rail) lines up by bearing (about 169 to 216 degrees) with **way/820346890**, an unnamed 18 x 6.5 m polygon, 7 m tall, spanning u 543.3 to 561.3, w 169.1 to 175.6 on grid 54.7. It has no override and renders as a generic red brick gabled house with shutters. The Losers massing is on way/683962460, behind and southwest of it, and its stair at u 542.1 sits against that annex where it is hidden.

## Ranked fixes (points are on the 100 scale of that building)
1. **Losers, about +50.** Add an override for way/820346890 (grid 54.7, u 543.3 to 561.3, w 169.1 to 175.6): `siding_tan`, 2 storeys, eave about 7 m, flat roof, concrete base 1.2 m, 3 to 4 wide black-framed windows per floor (about 2.4 x 1.3 m), deck rail 1.05 m. Move the stair to the northeast end (u 561.3), rising about 3.5 m to a landing, 1.3 m wide, open iron with rails, over a tan clapboard enclosure about 4 m wide. This polygon is outside the six listed ids.
2. **Winners colors and facade, about +20.** Front wall is tan lap siding, not charcoal: switch the front to `siding_tan` and keep charcoal on the side returns only. Remove or narrow the 0.5 m tan pilasters. Windows: black frames, 3 bays x 2 floors, each about 3.0 x 2.4 m with a 3 x 4 pane grid, no white trim. Move the door from u 529 to the far end of the front (the photo shows a window in the middle bay).
3. **Winners site, about +8.** Add the 0.6 m concrete base wall with piers behind the black rail, and a recessed entry porch about 3 m wide at the entry end.
4. **Baked Bear site, about +15.** Move the red stair to the far end of the long wing (currently at the wing and front block junction), make it open with rails instead of a solid wedge. Add 1.0 m rails on the wing deck. Replace the solid black cap on the front block with a 1.1 m open deck: thin posts, glazed or railed, red pergola rafters at about 2.8 m above the deck.
5. **Stillery facade, about +10.** End block: replace the ribbon window with one 1.8 x 2.4 m diamond lattice window with white sill and lintel, sill about 3.8 m, and add a 1.2 x 2.2 m dark service door at grade. Give the glazed upper room mullions every 1.5 m instead of a flat teal box. Replace the black cap and rail with a 1.1 m wood slat rail.
6. **Stillery site, about +9.** Add the Division St entry stair (about 6 risers, 2 m wide, rails) at the northeast end, a separate 1.6 m patio fence in front of the dark enclosure, and the 0.3 m planter curb on 20th Ave. Break the porch front into wood plank panels plus 3 m of glass panel. Remove the visible brick strip between the wood sign band and the glass rail on Division.
7. **Velvet Taco site, about +8.** Add the 0.9 m pale patio wall along the pergola front (w 235.5) and sides.
8. **Chuy's facade, about +10.** Replace the tall narrow white-trimmed windows with 2 to 3 wide dark windows (about 2.5 x 1.2 m) plus doors under the patio roof, and remove the two windows that rise above the blue fascia.
9. **Velvet Taco facade, about +8.** Add corner entry glazing on the blank side face (about 4 m wide x 2.8 m) with a canopy at 3.2 m, and split the front glass with mullions every 1.2 m.
10. **Chuy's roof, about +5.** Replace the single raised block with a stepped parapet (3 steps of about 0.4 m each) with blue-green coping, highest toward the right end as seen from Broadway.
11. **Colors, about +3 each.** Velvet Taco pergola beams from `paving` tan to yellow. Baked Bear wall to a brighter red board siding instead of dark brick. Stillery concrete wall slightly lighter and warmer.

## Per building notes
- **Stillery:** concrete wall, porch roof, posts, Division dark enclosure and wood sign band are present and recognisable.
- **Velvet Taco:** white box, coping, green base and pergola posts match. Side face is blank.
- **Winners:** two storeys, black sign band, rail and steeple are present. Wall color is inverted.
- **Losers:** scored as seen from the reference spot. The features modelled on way/683962460 are mostly not visible there.
- **Baked Bear:** low wing plus taller front block reads correctly.
- **Chuy's:** patio roof, blue fascia, posts, tile base and green rail are all present. Check the front: the render shows the base wall at the road edge with no clear sidewalk, while the photo has a sidewalk in front.

## Could not judge
- Plan and outline from above for all six. The bird renders have nothing to compare against.
- Every rear and alley side, roof surfaces and mechanical units.
- Exact heights.
- `sv-stillery-w-h150-blurry.jpg` and `sv-velvettaco-division-h330-blurry.jpg` are too soft for detail. Winners right half is washed out by sun glare.

Captures that would unblock: one Google Earth top-down and two to four obliques of the block, a sharp second Street View angle per building (especially the Losers northeast end, Winners entry end without glare, Baked Bear from the north and south), and alley views.

## Repo note
`public/world/building-specs.json` and `docs/building-plan-coverage.md` were already modified and uncommitted at the start of this check.

# Round 2

Date: 2026-12-08. Commit scored: d802c15. Clean renders written 08:19:19 to 08:19:26, after the last source edit (08:15:45), spec build (08:15:46) and commit (08:19:01), so none are stale. `public/world/building-specs.json` and `docs/building-plan-coverage.md` are modified and uncommitted in the worktree.

**Overall: 71 / 100 (round 1: 52). Below the 90 pass bar.** Rubric-only (`tools/fit/score.ts` does not exist).
`npm test`: pass (76 files, 420 tests). `npm run build`: pass (chunk size warning only).

Same scale and exclusions as round 1: judged out of 75 and scaled to 100; plan and silhouette (20) and no regressions (5) excluded; signs, logos, murals and roof figures ignored. Losers is way/820346890 plus way/683962460 behind it.

| Building | Heights /15 | Roof /10 | Facade /15 | Site /25 | Colors /10 | Raw /75 | Score | Round 1 |
|---|---|---|---|---|---|---|---|---|
| Velvet Taco | 12 CLOSE | 9 CLOSE | 11 CLOSE | 22 CLOSE | 7 CLOSE | 61 | **81** | 64 |
| Chuy's | 12 CLOSE | 7 CLOSE | 10 CLOSE | 22 CLOSE | 7 CLOSE | 58 | **77** | 72 |
| Winners | 12 CLOSE | 7 CLOSE | 10 CLOSE | 19 CLOSE | 7 CLOSE | 55 | **73** | 45 |
| Stillery | 11 CLOSE | 7 CLOSE | 9 CLOSE | 19 CLOSE | 7 CLOSE | 53 | **71** | 56 |
| Baked Bear | 11 CLOSE | 8 CLOSE | 8 CLOSE | 13 CLOSE | 7 CLOSE | 47 | **63** | 52 |
| Losers | 12 CLOSE | 6 CLOSE | 9 CLOSE | 12 OFF | 7 CLOSE | 46 | **61** | 20 |
| Overall (mean) | 11.7 | 7.3 | 9.5 | 17.8 | 7.0 | 53.3 | **71** | 52 |

## Ranked fixes (points on that building's 100 scale)
1. **Losers site and roof, about +18.** The stair is a solid grey mass with pale treads. Make it an open iron stair over a tan clapboard enclosure about 4 m wide and 3.5 m tall. Add the mid-level black balcony rail on the street face (deck about 4 m, rail 1.05 m, roughly the far half of the front). Remove the full-length roof rail at 7 m; the photo shows a plain dark roof edge there.
2. **Baked Bear stair, about +10.** No stair appears in the reference-angle render. The code puts it on the north face at u 677.5, w 79.1, near the rear of the short block, while the photo shows it facing 19th Ave at the left end of a long wing. Face it toward -u and extend the wing north so the end is about 2.5 front block widths left of the block's right edge, as in the photo (estimate, check against lidar). Widen the `bakedbear` view so the whole wing is in frame.
3. **Stillery facade, about +8.** The end window has only vertical bars: add the diagonal diamond lattice in the 1.8 x 2.4 m opening. Break the porch front into planks (about 0.2 m boards with 0.03 m gaps) and move the 3 m glass panel from the far end toward the middle. Give the Division mezzanine a translucent curtain tone instead of flat grey.
4. **Winners facade and colors, about +8.** Add a 3 x 4 pane grid to each large window. Make the side returns charcoal (they render tan because `siding_tan_black` covers the whole front volume). Make the entry a real recess about 3 m wide and 1 m deep, not a flat dark slab.
5. **Losers facade, about +7.** Ground floor: one even row of 4 windows about 2.4 x 1.3 m, all clear of the 1.2 m base, and no centre storefront door. Upper floor: a door near the stair landing.
6. **Chuy's roof and facade, about +8.** The stepped parapet reads as three thin stacked stripes: make it one solid salmon wall about 1.4 m above the 5.2 m coping, with 3 steps and a blue-green outline, shifted toward the right end. Remove the dark rectangle still showing above the fascia over the door.
7. **Baked Bear facade, about +5.** Wing windows should be white framed grouped bands, without the dark panels under the sills. The front block lower storey should be vertical red boards with one small window. Grass also rises over the base of the front block at its right and left corners; flatten the pad.
8. **Colors, about +3 each.** Velvet Taco pergola beams are still tan; make them yellow. Chuy's fascia a more saturated blue and the salmon a bit lighter. Stillery sign band a warmer orange wood, planter curb rust brown.

## Regressions
None found in the seven street views.

## Could not judge
- Plan and outline from above for all buildings: no top-down, 3D or structure reference. The two bird renders have nothing to compare against.
- way/683962460 (the Losers rear building): mostly hidden in the only reference photo.
- Rear and alley sides, roof surfaces, mechanical units, exact heights.
- Baked Bear stair as built: outside the render frame, so placement comes from code.
- Velvet Taco: the render camera shows more of the side face and fewer pergola posts than the photo; the front posts were cross-checked in the `losers` render.
- The two blurry references, and the glare-washed right half of Winners and the upper middle of Losers.

Captures that would unblock: one Google Earth top-down and two to four obliques of the block, a sharp second Street View angle for Losers (northeast end and rear building), Winners (entry end, no glare) and Baked Bear (full wing and stair).

# Round 3 (final)

Date: 2026-12-08. Commit scored: 696501b. Clean renders written 08:30:23 to 08:30:33, after the last source edit (08:27:47) and spec build (08:27:48), so none are stale. They use the worktree `public/world/building-specs.json`, which (with `docs/building-plan-coverage.md`) is still uncommitted.

**Overall: 77 / 100 (round 1: 52, round 2: 71). Does not reach the 90 pass bar.** Rubric-only (`tools/fit/score.ts` does not exist).
`npm test`: pass (76 files, 420 tests). `npm run build`: pass (chunk size warning only).

Same scale and exclusions as rounds 1 and 2: judged out of 75 and scaled to 100; plan and silhouette (20) and no regressions (5) excluded; signs, logos, murals and roof figures ignored.

| Building | Heights /15 | Roof /10 | Facade /15 | Site /25 | Colors /10 | Raw /75 | Score | Round 2 | Round 1 |
|---|---|---|---|---|---|---|---|---|---|
| Velvet Taco | 12 CLOSE | 9 CLOSE | 11 CLOSE | 22 CLOSE | 8 CLOSE | 62 | **83** | 81 | 64 |
| Winners | 12 CLOSE | 7 CLOSE | 12 CLOSE | 21 CLOSE | 8 CLOSE | 60 | **80** | 73 | 45 |
| Chuy's | 12 CLOSE | 7 CLOSE | 11 CLOSE | 22 CLOSE | 7 CLOSE | 59 | **79** | 77 | 72 |
| Stillery | 11 CLOSE | 7 CLOSE | 12 CLOSE | 19 CLOSE | 8 CLOSE | 57 | **76** | 71 | 56 |
| Losers | 12 CLOSE | 8 CLOSE | 12 CLOSE | 18 CLOSE | 7 CLOSE | 57 | **76** | 61 | 20 |
| Baked Bear | 11 CLOSE | 8 CLOSE | 9 CLOSE | 16 CLOSE | 7 CLOSE | 51 | **68** | 63 | 52 |
| Overall (mean) | 11.7 | 7.7 | 11.2 | 19.7 | 7.5 | 57.7 | **77** | 71 | 52 |

## Remaining mismatches (ranked, points on that building's 100 scale)
1. **Baked Bear stair, about +10.** Still out of frame at the reference angle. The `bakedbear-wide` context view shows it end-on as a narrow stack. The photo shows a run parallel to the 19th Ave face, rising toward the building to a railed landing over a red base. Turn it 90 degrees and lengthen the wing to match.
2. **Losers stair and enclosure, about +8.** The stair is now open iron, but it descends toward Division St; the photo's run climbs from the opposite side. Mirror it. Remove the two white-framed windows on the enclosure: the photo shows blank clapboard with one small low door.
3. **Baked Bear facade and pad, about +8.** Front block has a glass double door where the photo shows vertical boards and a small opening, and lacks the glazed upper deck band. Wing windows are separate pairs, not a continuous band. Grass still rises over the right base of the front block.
4. **Chuy's roof, about +4.** Parapet steps still read as thin layered stripes, centred left. Make a solid stepped wall about 1.4 m above the coping, carried toward the right end. The green rail is a solid band; give it posts and panels.
5. **Stillery Division face, about +7.** Panels above the sign band render near-white and opaque; the photo shows clear rail and dark glass. The space under the band is flat black and brown instead of curtains over a dark fence. The entry stair sits on bare grass.
6. **Stillery 20th Ave face, about +4.** Lattice is one diamond over three bars, the photo has a fine diamond mesh. The grade covers the left end of the planter curb.
7. **Winners entry and roof, about +5.** Entry is a narrow dark door; the photo shows a tan porch bay about 3 m wide.
8. **Velvet Taco, about +4.** Pergola reads as one olive-yellow beam from this angle with one post in frame; brighten it and check post spacing against the photo's three or more.

## Fixed since round 2
Losers open stair, mid-level balcony rail, roof rail removed and even ground-floor windows; Winners pane grid, charcoal side returns and entry recess; Stillery diamond, plank porch front and warmer wood; Velvet Taco yellow beam; Chuy's dark rectangle above the fascia removed; Baked Bear white-framed wing windows.

## Regressions
None found in the seven photo-paired views.

## Could not judge
- Plan and outline from above: no top-down, 3D or structure reference. Both bird renders are unpaired.
- `losers-front` and `bakedbear-wide` have no matching photo; used as context only.
- Losers rear building, all rear and alley sides, roof surfaces, mechanical units, exact heights.
- The two blurry references and the glare-washed parts of Winners and Losers.

Captures that would unblock: one Google Earth top-down and two to four obliques of the block, and a sharp second Street View angle for Losers, Winners and Baked Bear.
