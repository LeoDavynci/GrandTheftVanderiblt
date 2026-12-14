---
name: building-fit
description: Photo-fit one or more campus buildings so the game model matches real photos. Collects references, has a builder agent write the massing, renders fixed camera angles, has a separate validator agent score it once against a rubric, and has the builder apply those fixes in a second round that is not re-scored. For a building that is already fitted use building-refine. Use when asked to fit, redo or validate a building's look (stairs, ramps, patios, fences, roofs, elevation), or to fit a list of buildings.
---

# Building fit loop

Input: one or more building names exactly as in `LANDMARKS` / OSM (for example "Kirkland Hall"). For a list, run the loop per building, in parallel only when each builder touches its own massing const (see Parallel runs).

The loop is fixed and short, to save tokens: **build, validate once, fix, lock**. No second validation.

Google imagery is private reference only. Never copy it into assets or textures (PRD data licensing).
Builders read [parts.md](parts.md) instead of the large source files.
Helpers are described by job in [helpers.md](../helpers.md). Read [details.md](details.md) only when the building has covered passages, entrance lettering or banners, several OSM records, or new walkable approaches.

**Already fitted?** If the scaffold refuses a building as hand fitted, or a file in `docs/building-status/` lists its OSM id, use the `building-refine` skill instead. Run this one on it only if the user asks for a redo.

## 0. Pre-flight
- `git status` must be clean. Work on a branch.
- The lidar massing in `public/world/lidar-massing.json` (keyed by OSM id) is the builder's first draft. Lidar heights beat photo estimates; do not lower them without evidence.
- Pick `<slug>`. For a building with no hand fit yet, start it with one command:
  ```bash
  npx tsx tests/e2e/scaffold.ts <slug> "<Building Name>"
  ```
  It writes `shared/fit<Name>.ts` from the current massing, points the `LANDMARKS` entry at it, adds `tests/e2e/views<Name>.ts` with the five standard views, and prints the capture command with the centre and `reach` filled in. It refuses a building that is already hand fitted: for a refit, edit its file and take the centre and `reach` from its footprint.

## 1. Collect (keep it light)
Rules from the user:
- Never use anything already in `data/reference/`. It is old and out of date: list the files to the user in one line, `rm` them, then capture fresh. Photos the user adds for this run are the exception. Never delete references for a demolished building: they cannot all be captured again.
- At most 12 images per building, each with a README line (angle, source, capture date). No untextured structure shots: lidar gives the volumes.

1. **Google Earth, 5 shots (four corner obliques and a top-down):** one command, run it yourself. Do not drive Earth by hand.
   ```bash
   npx tsx tests/e2e/capture.ts <slug> <lat> <lon> <reach>
   ```
   It also starts `data/reference/<slug>/pairs.json`, which pairs each shot with a render view. Glance at one image per building; if popups cover it, fix `DISMISS` in the script.
2. **Street View and web:** hand this to one collector helper, covering every building in the request, so the browser output stays out of your context (each browser snapshot returns page and network logs). Brief it: up to 4 Street View shots per building, the sides that matter most (entrance, stairs, patios), saved as `sv-<side>.png`; up to 3 web photos under `web/` only for what Street View cannot show; no bulk image downloads; reply with file names and one line each, nothing else. Street View URL: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<lat>,<lon>&heading=<deg>&pitch=10&fov=90`, wait about 18 s. It renders black in headless Chrome, so it needs the preview browser. If the helper has no browser tools, capture these yourself. Check each panorama's date: where campus has changed since, trust the newer 3D view.
3. **Vanderbilt floor plans (you, only when layout matters):** https://ready.app.vanderbilt.edu/ready in the browser pane, ask the user to sign in, then Floor Plans. Read the ground floor and one typical floor, no more.
   - Symbols: thin lines recessed in a wall and parallel to it are windows; swing arcs are doors; rows of treads are stairs, with an arrow marked UP or DN; outlines outside the walls are terraces or edge walls.
   - Plans decide layout. Photos decide appearance and heights. Mark anything unclear as unknown.
   - Never save or commit the drawings. Write what you read in `data/reference/<slug>/plans.md`, one line per side.

Demolished building: Earth 3D shows a cleared site, so use Earth's historical imagery, older Street View dates, web photos and lidar.

## 2. Build, round 1 (builder agent)
Spawn a builder helper. Put in the brief:
- the building, the reference folder, `plans.md`, and "read `.claude/skills/building-fit/parts.md` instead of the large source files; grep for the one type you need";
- the files it may touch (the scaffold already made the first three, so it starts at the details): the building's `shared/fit<Name>.ts`, its `LANDMARKS` entry, its views, and new part functions or opt-in wall kinds only when nothing fits;
- model it, do not just box it: every stair, ramp, patio, fence, retaining wall, level change and distinct roof, and a matching window tile per facade zone. Mark estimates in a code comment;
- exactly seven views: the scaffold's `fitViews` (four corners and the top) plus two `photoView` matches of the most informative photos. A custom door may take one of the two. Add the two photo pairs to `pairs.json`;
- render and compare with the contact sheets, not the separate images, at most three render passes:
  ```bash
  npm run build:specs && npx tsx tests/e2e/screenshots.ts fit-<slug>- --clean && npx tsx tests/e2e/sheet.ts <slug>
  ```
  Only clean renders. Sheets are `tests/e2e/out/sheet-<slug>-*.png`, reference left, render right;
- finish with `npm test 2>&1 | tail -20` and `npm run build 2>&1 | tail -5` (`building-status.test.ts` fails until the lock step), and reply briefly.

## 3. Validate (once)
Spawn a fresh checker helper. It never sees the builder's reasoning and never edits code. Give it the rubric (`.claude/skills/building-fit/rubric.md`, tell it to read it), `plans.md` and the contact sheets. It opens a full-size image only when a sheet leaves real doubt, and does not run renders, tests or the build. It writes `docs/fit-reports/<slug>.md` (keeping a short history if the report already exists) and replies with a score out of 100 and ranked numeric fixes.

## 4. Fix, round 2 (builder agent)
- Score 90 or more: skip to Lock.
- Otherwise spawn a builder with the report path. It checks each fix against the evidence (the validator can be wrong), applies them, renders once, looks at the sheets for anything broken, and runs the tests and build. It lists what it applied and what it skipped and why, and writes the skipped or unfinished items under `## Still open` in the report, so a later refine starts there.
- **Do not validate again.** Do not start a third round unless the user asks (complex buildings have taken 6 to 9).

## 5. Lock
- Add or update `docs/building-status/<slug>.json` (same slug as the fit report, format in `docs/building-status/README.md`). The score is the validator's score; if no validator ran, keep the old one. If a builder changed the model after that score, end the push line with "fixes applied, not re-scored".
- In the report, add a dated line saying what changed, and bring `## Still open` up to date.
- Set `needsPhoto` false, update the building's status in `docs/photo-fit.md`, add any new reference source to `CREDITS.md` if something shipped.
- `npm test 2>&1 | tail -8` and `npm run build 2>&1 | tail -3` must pass.
- Commit per building: message names the building and score, no em dashes, mention any new dependency (should be none). Never push unless the user says so.

## Lessons
- Every facade zone with a different window pattern gets its own tile or volume override, not the nearest existing wall kind (Featheringill first shipped with generic punched windows and the user had to point out the triple-window bays and the small-window tower).
- Per-building facade needs go in opt-in wall kinds (like `brick_rect`), never the shared textures.
- Check the render times on the sheet labels; partial renders leave stale images.

## Parallel runs
Buildings that share a design go to one builder with a shared kit file. Otherwise run builders one after another: `shared/buildingSpecs.ts` and the render output folder are shared. Validators can all run at once.

## Report to the user
One table: building, round 1 score, what round 2 fixed or skipped, biggest remaining mismatch, what is blocked. Say that the fixes were not re-scored. Frame rate is not judged here; the user runs the perf check on the laptop.
