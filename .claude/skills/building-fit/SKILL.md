---
name: building-fit
description: Photo-fit one or more campus buildings so the game model matches real photos. Collects references, has a builder agent write the massing, renders fixed camera angles, has a separate validator agent score it against a rubric, and loops until the score is 90 or 3 rounds pass. Use when asked to fit, fix, redo or validate a building's look (stairs, ramps, patios, fences, roofs, elevation), or to fit a list of buildings.
---

# Building fit loop

Input: one or more building names exactly as in `LANDMARKS` / OSM (for example "Kirkland Hall"). For a list, run the loop per building, in parallel only when each builder touches its own massing const (see Parallel runs).

Background: `docs/photo-fit.md` (workflow and Kirkland status), `src/world/buildingMassing.ts` (renderer), `shared/buildingSpecs.ts` (`Massing` data), `tests/e2e/views.ts` and `tests/e2e/screenshots.ts` (render harness). Google imagery is private reference only. Never copy it into assets or textures (PRD data licensing).

## 0. Pre-flight
- `git status` must be clean. Work on a branch or worktree per building when running more than one.
- Start from the lidar massing: `public/world/lidar-massing.json` has a fitted box-and-roof massing and fit quality for the building (`npm run data:roofs`, `npm run build:lidar-massing`). Copy it into the builder's brief as the first draft, then add stairs, patios, doors and trim from photos. Lidar heights beat photo estimates; do not lower them without evidence.

## 1. Collect (you, main session)
Rules from the user:
- Never use anything already in `data/reference/`. It is old and out of date.
- If `data/reference/<slug>/` exists for this building, delete everything in it first (list the files to the user in one line, then `rm`), then capture fresh.
- Primary captures come from Google Earth on the web (https://earth.google.com/web) for all 3D views, photorealistic and untextured, not the Google Maps 3D view, plus Google Street View. Take multiple angles of each, not one per side.
- Save 12 to 20 shots in `data/reference/<slug>/` (gitignored) with a README line per file (angle, source, capture date): four sides at eye level, two or more obliques from 3D view (high and low, ideally one per corner), one top-down, and a close shot of each stair, ramp, patio, fence or level change.
- Structure shots (untextured 3D buildings layer in Google Earth): 4 corner obliques plus 1 top-down of the grey massing, saved under `data/reference/<slug>/structure/` with a README line each. Use them for volumes, wing layout, roof shapes and relative heights, not for exterior look. Satellite or photorealistic 3D and Street View stay the source for stairs, patios, doors, trim and materials. Lidar still wins on height.
- Street View: walk the whole perimeter. Capture from at least 2 spots per side (near and far, and along any path or street that passes), and look back at the building from each approach, at several headings per spot.
- Supplemental web references, to fill gaps the Google shots cannot (blocked sides, interiors, entrances, trim, materials, roof detail, level changes): search the web for the building by name (campus and official pages, architect or project pages, news, event photos, real estate or housing pages, maps and review sites, public social posts, image search). Use WebSearch and the browser pane. Save each under `data/reference/<slug>/web/` with a README line (url, what it shows, rough date). Prefer recent dated photos, and discard anything of an older, since-renovated state of the building.
- Floor plans and site plans: search for evacuation maps, campus building plans, architect drawings, and accessibility or facilities maps. Use them only to read footprint, level count, stair and ramp placement, and room layout. Mark any dimension taken from a plan as an estimate and cross-check it against lidar.
- Vanderbilt floor plans (main session only, layout reference): open https://ready.app.vanderbilt.edu/ready in the browser pane, ask the user to sign in, then Floor Plans, pick the building and each floor that meets the ground or a terrace. Zoom in until wall detail is readable (scroll down zooms in).
  - Symbols: thin lines recessed in a wall and parallel to it are windows; swing arcs are doors; rows of treads are stairs, with an arrow marked UP or DN giving direction from that floor; outlines outside the walls are terraces or edge walls.
  - Plans decide layout (footprint, wings, window and door positions, stairs, terraces). Photos decide appearance and heights, and whether an edge is a parapet, wall or railing. Mark anything unclear as unknown.
  - Never save or commit the drawings. Write what you read as text in `data/reference/<slug>/plans.md`, one line per side, and give that file to the builder and validator. If the plans and photos disagree, say so in the report.
- Web references are lower trust than Google shots and lidar. Lidar heights still win. Say in the README which facts came only from web images.
- Street View URL: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<lat>,<lon>&heading=<deg>&pitch=10&fov=90`, wait about 18 s for it to sharpen. Note which sides trees block instead of guessing.
- Private reference only, including web and social images. Never copy into assets or textures, never extract geometry (PRD data licensing). No real people, logos or marks end up in the game.

## 2. Fit (builder agent)
Spawn a `general-purpose` agent with `model: "opus"` (not `builder`: that one runs in an isolated worktree that lacks the gitignored references and generated `public/world`, so it cannot render) with: the building name, the reference folder, the file list it may touch (only that building's `Massing` const in `shared/buildingSpecs.ts`, plus new part functions in `src/world/buildingParts2.ts` if a part type is missing), and the acceptance rule below. The brief must tell it to model, not just box: every stair, ramp, patio, fence, retaining wall, level change and distinct roof, using existing parts (`stair`, `portal`, `arc`, `tower`, volumes with flat, gable or hip roofs) and adding a data-driven part only when none fits. Heights from lidar when available, else from photo angles, and mark estimates in a code comment.
Facade textures are part of the fit. Before modelling, the builder lists each distinct facade zone in the photos (wings, tower, ground floor, atrium) and the window tile each one uses (for example triple window bays, one big arched window, small windows three wide, ribbon). If an existing wall kind does not match a zone, the builder may also edit `src/world/facade.ts` and the `palette` and `facadeStyles.window` entries in `src/core/config.ts` to add an opt-in wall kind and window style (see `brick_fgh` triple and `brick_fgh_tower` slot, the Featheringill example), and set a per-volume `facade` wall kind and `bayWidth` on the `Volume` in `Massing` (for example `bayWidth: 1.8` gives three small windows across a 5.4 m tower face). Never change an existing wall kind's look; other buildings use it. Per-floor tiles: set `groundFacade` on a `Volume` to give its lowest storey its own wall kind (Featheringill: `brick_fgh_ground`, one big round-headed `bigArch` window per bay under the `brick_fgh` triple-window upper floors), and set the massing `baseH: 0` when the photo shows brick to grade. Only the ground storey can differ today; upper floors share the volume's tile. Set `floors` on a `Volume` when the photos or the user give a storey count (it overrides eave height divided by the spec floor height), and raise a volume with `y0` over limestone pier slabs for a walk-through passage (Featheringill tower). Stone arch hoods over recessed panels go in `Massing.hoods` (`ArchHood`, drawn by `addArchHood`); small stone blocks and string courses are limestone `slabs`.
Custom doors and textures are allowed and expected when the photos show something the stock options do not. Doors are vertex-colored geometry, no texture: use the `FittedDoor` flags that exist (`arch`, `pointed`, `fanlight`, `glazed`, `iron`, `hood`, `storefront`) and, when none fits, add one more opt-in flag the same way `storefront` was added (field on `FittedDoor` in `shared/buildingSpecs.ts`, `BuildingEntrance` and `fittedEntrance` in `src/world/buildingEntrances.ts`, a branch in `addEntranceDoor` or `addSitedEntranceDoor` in `src/world/buildingParts3.ts`, tunables in `CONFIG.entrances`). Window and wall textures are canvas tiles in `src/world/facade.ts`; new ones follow the opt-in wall kind rule above. For every custom door or texture add a close-up camera view (`fit-<slug>-door-<name>`, 7 m out at 1.8 m height) so the validator can judge it. Keep all of it private-reference-derived: redraw the pattern, never copy photo pixels.
It must also add fixed camera views to `tests/e2e/views.ts` named `fit-<slug>-<angle>`: 8 headings at 2.5 m eye height plus 2 birds-eye, positioned from the reference photo coordinates via `toLocal`.

## 3. Render
```bash
npm run build:specs && npx tsx tests/e2e/screenshots.ts fit-<slug> && npx tsx tests/e2e/screenshots.ts fit-<slug> --clean
```
Output: `tests/e2e/out/fit-<slug>-*.png` (normal, with trees and HUD) and `fit-<slug>-*-clean.png` (trees, props, people, weather and HUD hidden, so only buildings, ground and sky). The validator judges the `-clean` set first and uses the normal set only for context.

## 4. Validate (validator agent, separate from the builder)
Spawn `validator` fresh each round with `model: "sonnet"`. It never sees the builder's reasoning and never edits code. Give it the reference folder (including `structure/`: it must compare the render's massing against those grey shots from the same angle), the render folder and the rubric in `.claude/skills/building-fit/rubric.md`; tell it to read that file. It writes `docs/fit-reports/<slug>.md` and returns a score out of 100.

It must also list per item MATCH, CLOSE or OFF with a concrete numeric fix (for example "tower top 44 to 47 m"), say what it could not judge from blurry or blocked photos, and run `npm test` and `npm run build`. If `tools/fit/score.ts` exists, run it and include the silhouette and edge scores; if it does not, say the score is rubric-only.

## 5. Loop
- Score 90 or more and tests plus build pass: go to Lock.
- Otherwise send the ranked fixes back to a builder, re-render, re-validate. Maximum 3 rounds.
- After round 3 under 90: stop, report the score, the remaining mismatches and what reference imagery would unblock them (usually phone photos). Do not keep looping.
- Items the validator marks "could not judge" do not count against the score but go in the report.

## 6. Lock
- Record the building for the `/buildings` page: add or update `docs/building-status/<slug>.json` (same slug as the fit report, format in `docs/building-status/README.md`) with the final score and branch, and commit it with the work. Do this when the loop is finished, including when it stopped under 90.
- Keep unit tests passing, set `needsPhoto` false for the building, update the building's status in `docs/photo-fit.md`, add any new asset or reference source to `CREDITS.md` if something shipped.
- Commit per building: message names the building and final score, no em dashes, mention any new dependency (should be none).
- Never push unless the user says so.

## Lessons from Alumni Hall (9 rounds, 55 to 91.6)
- Get two Google Earth photorealistic 3D obliques before fitting (the user can supply them; Google Earth's URL encodes camera position, heading and tilt, so try the browser pane first; if it will not render, ask for them). Add camera views that match them (place by bearing and distance from the building center) and have the builder compare those renders side by side every pass.
- Keep the validator scale identical across rounds and state it up front, or scores are not comparable. Have it check PNG modification times, because partial renders leave stale images.
- The 3-round cap is a default; the user may lift it. Plan on about 6 to 9 rounds for a complex building.
- Per-building facade needs go in opt-in wall kinds (like `brick_rect`), never the shared textures. Every zone with a different window pattern gets its own tile or volume override, not the nearest existing wall kind (Featheringill first shipped with generic punched windows and the user had to point out the triple-window bays and the small-window tower).

## Parallel runs
Several buildings at once is fine when each builder edits only its own `Massing` const and its own views. Run builders in separate worktrees and merge sequentially; `shared/buildingSpecs.ts` conflicts are the usual problem, so resolve them by keeping both consts. Validators can all run at once. Run `npm test` once on the merged result.

## Report to the user
One table: building, rounds, score, biggest remaining mismatch, what is blocked. Frame rate is not judged here; the user runs the perf check on the laptop.
