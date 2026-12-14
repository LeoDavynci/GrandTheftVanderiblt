---
name: building-fit
description: Rebuild, refine, or validate Vanderbilt campus buildings in the game using floor plans, reference photography, OpenStreetMap, and LiDAR. Use for full exterior fits and targeted fixes to façades, roofs, openings, passages, and site approaches.
---

# Rebuild and refine campus buildings

Use the existing hand fit as the starting point for a targeted fix. For a full fit, establish the plan, roof and grade before modeling individual façades and checking the complete building. Review each full round independently. Targeted fixes need matched views and gameplay checks of the affected features. Run the full rubric for a targeted fix when requested.

## Locate and reproduce

- Resolve the building name to every matching OSM record in `public/world/buildings.json`. Find the assigned `Massing` in `shared/buildingSpecs.ts` or the matching `shared/campusFits*.ts`. For a complex that spans records, establish a common grid and account for offsets between their baked terrain datums before matching roofs, windows, or walkable surfaces across seams. Keep unrelated edits intact. Use a dedicated branch or worktree when requested or when isolation is needed (a fresh worktree lacks gitignored `data/reference/`, `node_modules/`, and local intermediates unless linked or copied from the main checkout).
- Identify the actual face in the reference using orientation, neighboring buildings, distinctive roof or window bays, and the sidewalk beside it. The nearest door prompt may name a different building. Use `toLocal` in `shared/coords.ts` and `toGrid` in `shared/grid.ts` to align the footprint, current path network in `public/world/paths.json`, and proposed details.
- For a targeted fix, capture a before view from street level and an oblique showing the affected site. For a full fit, capture the elevations, overhead, at least two obliques, and close views of the entrances and grade changes. Record occlusion, imagery date, and uncertain features. Add matching `fit-<slug>-<angle>` cameras in `tests/e2e/views.ts`. Camera Y values are above the terrain at each point.

## Gather fresh references

Start gathering references as soon as the building is identified. Check the local reference archive, capture current overhead and oblique images in Google Maps 3D, and capture street-level details in Street View. Look up publicly available photos from the university, architects, photographers, contractors, and social posts, along with any available floor plans. Collect distinct views of the elevations, courts, roof breaks, approaches, and any passage interiors. Use any files the user supplies as additional evidence. Ask for a specific missing reference only if it blocks the requested fit after checking available sources.

Use the `browser` subagent for browser captures: Satellite globe and 3D controls for obliques, and `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<lat>,<lon>&heading=<deg>&pitch=10&fov=90` for Street View (wait 15 to 18 s for the panorama to sharpen, then verify the date and angle).

For Vanderbilt floor plans (main session only via the `browser` subagent, layout reference), open `https://ready.app.vanderbilt.edu/ready`, pause and ask the user to sign in, then resume the same `browser` subagent to open **Floor Plans**, pick the building and each floor that meets the ground or a terrace, and zoom in until wall detail is readable (scroll down zooms in):

- Symbols: thin lines recessed in a wall and parallel to it are windows; swing arcs are doors; rows of treads are stairs, with an arrow marked `UP` or `DN` giving direction from that floor; outlines outside the walls are terraces or edge walls.
- Plans decide layout (footprint, wings, window and door positions, stairs, terraces). Photos decide appearance and heights, and whether an edge is a parapet, wall, or railing. Mark anything unclear as unknown.
- Never save or commit the Ready drawings. Write what you read as text in `data/reference/<slug>/plans.md`, one line per side, and share that file with the builder and validator. If the plans and photos disagree, say so in the report.

Compare imagery by the date it depicts. A screenshot taken today can show a 2013 Street View panorama. For parts of campus that have since changed, use the newer Google Maps 3D view to fit the current building and site. Use older Street View for close-up details only when the newer view corroborates that those features are still there. If the 3D imagery date is unavailable, use visible changes to resolve conflicts and record the uncertainty. Mark ground details that only appear in stale or obscured coverage as unverified.

Keep public or user-supplied plans and reference pictures together in the private, ignored `data/reference/<slug>/` folder (never save Vanderbilt Ready drawings; keep only text notes in `plans.md`). Index each source, view direction, capture date, and imagery date when available. For a fresh capture pass, use current captures and identify older views as superseded. Use Google imagery for visual comparison. Keep it out of shipped assets and textures and avoid extracting geometry from tiles.

## Fit the shell and the site

- Register available floor plans to OSM and the campus grid. Confirm orientation, scale and alignment against recognizable corners and courtyard edges. Check the floor or sublevel that actually meets grade for entrances and passage routes. Start new fits from the LiDAR draft in `public/world/lidar-massing.json` when available, and use LiDAR for roof heights where it captures the current building (LiDAR heights beat photo estimates; do not lower them without evidence). If classified returns miss a tower or other high detail, check the full surface model. Use photographs for elevation details and sections the plans cannot show, and baked terrain for thresholds and walks. Record which dimensions are measured, photo-estimated, or unverified. Keep modeled interiors within the PRD scope.
- Build the perimeter, wings, roofs, courtyard voids, and grade connections before fitting the façades. Compare nearby elevations as well as the building's silhouette. Author window patterns, trim, and materials by face when stock bays would be visibly wrong, using opt-in wall kinds or `groundFacade` overrides instead of altering shared wall kinds used by other buildings. Read [Openings and passages](references/openings-and-passages.md) when fitting windows, doors, signage, and covered routes.
- Reuse the renderer's massing parts. Use `pavements` for terrain-following approaches, `slabs` for level terrace decks, retaining walls, corbels, piers, lanterns, utility boxes, and brackets, `stairs` or `ramps` for level changes, `signs` for readable words, hanging banners, plaques, display posters, and allowed non-Vanderbilt graphic motifs, and fitted `doors` for interactive entrances. Use the elevation above the building's lowest baked footprint vertex for fixed heights. Match the actual exterior wall, outward axis, and walkable threshold.
- Include visible exterior small details once primary massing, roofs, and openings agree with references: building nameplates/friezes, vertical banners and brackets, storefront/display case graphics, lanterns with glass lenses, utility boxes, vent slits, pinnacles, keystones, curb guardrails, bollards, and plaza receptacles. Obey project IP/brand rules (no Vanderbilt University logos, crests, or marks; use building/venue titles, generic or comedic posters, and non-Vanderbilt tenant signage instead).
- Treat each approach as one continuous route. Join an existing sidewalk to the door and link adjacent patios through a clear opening. Check ramp ends, stair landings, retaining caps, and the actual loaded path near the join. Flag walkable patio decks with `facadeGrade: true` where they touch the building so windows clear the deck. Leave a solid wall buffer where the first window row would intersect grass or paving.
- Keep building-specific facade and site changes scoped to that building. See [Subagents and parallelization](#subagents-and-parallelization) before running steps concurrently.

## Verify in the game

Regenerate specs before capturing or playing. Use the smallest view prefix that covers the change.

```bash
npm run build:specs
node --import tsx tests/e2e/screenshots.ts fit-<slug> --clean
node --import tsx tests/e2e/screenshots.ts fit-<slug>
npm run validate:buildings
npm test
npm run build
```

If the package script hits a `tsx` IPC restriction, run `node --import tsx tools/build/specs.ts`. Check the new screenshot timestamps. Compare the clean shots with the reference, then inspect the normal shots for trees, furniture, railings, or landscape details that obstruct the approach.

For entrances, terraces, and passages, use a play-through or a headless Chromium player probe. Start on the existing sidewalk and walk each affected route through the actual collision geometry with prop collisions enabled. Verify that the player reaches the door and each affected patio or landing, that the **B** prompt names the correct building, and that entering and exiting returns the player to the exterior landing. Check door and ramp joins at walking height. When the shell changes, check courtyard openings from above. For an example, see the [EBI entrance and terrace follow-up](../../../docs/fit-reports/e-bronson-ingram-college.md#alumni-facing-entrance-and-terrace-follow-up).

## Validate a full fit

Give a fresh read-only validator the reference images, current clean renders, prior matched views, and [rubric](rubric.md). Require the same scoring scale and site item list across rounds. Include doors, their approach paths, and the walkable joins in the site review. Require the judgeable denominator, ranked mismatches, and what was obscured. Record gameplay separately from the photo score.

Repeat the highest-impact corrections and render again. Stop at 90/100 with the project checks passing, or after three full rounds unless the user requests more. Set `needsPhoto` false for a full fit only after it clears the bar. Record the result and remaining estimates in the [fit workflow](../../../docs/photo-fit.md) or the building's fit report. Share an in-game preview and the checks performed. Use the laptop performance check for frame rate. Commit or push when the user requests it.

## Subagents and parallelization

- **Discovery and capture in parallel:** Run a read-only `research` subagent locally to inspect OSM records (`public/world/buildings.json`), existing specs (`shared/buildingSpecs.ts`, `shared/campusFits*.ts`), `public/world/lidar-massing.json`, terrain datum offsets, `public/world/paths.json`, and `tests/e2e/views.ts` while the `browser` subagent captures Maps 3D, Street View, or Ready floor plans and the main session runs `search_web` for public photos (`research` has no network access). Keep one `browser` subagent for Ready so the user only signs in once.
- **Parallel builders for multi-building batches:** Spawn separate `self` subagents only when each building edits distinct files or `Massing` consts (or use isolated workspaces and land edits back into the main checkout before rendering, since isolated worktrees lack gitignored `data/reference/`, `public/world/`, and `node_modules/`).
- **Serial build and screenshot queue:** Run `npm run build:specs`, `tests/e2e/screenshots.ts` (which binds `FIT_PORT ?? 5199` with `strictPort: true` and writes to `tests/e2e/out/`), and `npm run validate:buildings` serially in the main workspace after parallel edits land.
- **Parallel validation and checks:** After rendering, run one fresh read-only `research` validator per building in parallel (comparing `fit-<slug>-*-clean.png` against `data/reference/<slug>/`, `plans.md`, and [rubric](rubric.md)) alongside the collision walkthrough probe, `npm test`, and `npm run build`.
