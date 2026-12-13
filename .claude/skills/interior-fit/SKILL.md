---
name: interior-fit
description: Build a walkable, scaled interior for a campus building from its floor plans, with floors, stairs, elevators and doors that match the outside. Use when asked to make or fix the inside of a building, trace floor plans, or add stairs, elevators or rooms. For the outside of a building use building-fit.
---

# Interior fit

Goal: a clean simplification, not a copy. Alumni Hall is the worked example: `shared/alumniInteriorPlan.ts` (level 1), `shared/alumniFloorsPlan.ts` (other floors), `shared/alumniRooms.ts`, `src/world/alumniInterior.ts`, `src/world/alumniFloors.ts`, `CONFIG.alumniInterior`.

## 1. Collect
- Fit the exterior first (building-fit). Footprint and level count must agree with the plans.
- Floor plans: https://ready.app.vanderbilt.edu/ready, the user signs in. Every floor. Never save drawings in the repo.
- Matterport or other tour, if one exists. In Matterport the floor plan view plus the ruler button gives room dimensions and areas; inside view plus ruler gives ceiling, sill and window heights. Take measurements from it before guessing any height.
- Never reproduce logos, marks or real people seen in references.

## 2. Ask before building
Ask the user to mark these on the plan image, in one message:
- stair directions (up and down) and where each flight starts
- raised floors, steps and ramps
- elevator doors
- edges that could be a full wall, half wall, glass or railing

If still unsure about a wall, leave it out.

## 3. Trace
- One straight line per wall, in that screenshot's pixels, with openings (window, door, open, exit) cut into it. Do not extract walls from pixels.
- Two thicknesses only, thin ones about 9 cm. Rooms feel tighter in game than on paper.
- Run ends through `shared/snapWalls.ts` and stop each end inside the wall it meets.
- Anything under about 1 m wide that leads nowhere gets closed or removed.
- A bay window opening has its lintel at window head height, not door height.
- Add a room list (number, floor, point inside) like `shared/alumniRooms.ts`, with a test that no point is inside a wall. Name only rooms whose use is certain.

## 4. Build
- Each wall face takes the finish of the room it looks into.
- Walls and ceilings reach the slab above, so no slot or ledge shows between storeys.
- Floor lines, lights and rugs are cut out of stair openings (`rectMinus`).
- Stairs: invisible ramp to walk on plus visible treads. The approach at each end is at least as wide as the flight. Straight sloped handrails, and a rail across every open drop, including between the up and down flights.
- Elevators: reuse `src/world/elevatorPart.ts`.
- Put green ground under the building; the indoor backdrop is already sky blue.
- Every inside exit uses `outsideFor` to come out of the outside door on the same face. Every inside exit needs an outside door.
- All tunable numbers in `src/core/config.ts`.
- The Alumni stair and storey code reads `CONFIG.alumniInterior` directly. For a second building, make those functions take the config as an argument instead of copying them.

## 5. Check before showing the user
Tests (copy the patterns in `tests/unit/alumni-*.test.ts`):
- every stair walks up and down with the physics replica
- each elevator reaches the stairs on every floor
- ceilings sit below the slab above
- each inside exit maps to a different outside door

Then `npm test`, `npm run build`, and look in game on every floor, at each stair from top and bottom, and at each elevator. To jump around, temporarily append to `src/main.ts`:

`(window as unknown as Record<string, unknown>).dbg = { walker, buildingAccess, input };`

then use `dbg.buildingAccess.enter(door, pos)` and `dbg.walker.placeAt(x, y, z, yaw)`. Remove the line afterwards and check `git diff src/main.ts`.

When the interior is finished, add a push line for it in `docs/building-status/` (format in the README there), in the same branch. That keeps the building green on the `/buildings` page.

Report what is guessed, what was not looked at, and ask the user to walk it and send marked screenshots. Frame rate is the user's laptop check. Add the reference sources to `CREDITS.md`.
