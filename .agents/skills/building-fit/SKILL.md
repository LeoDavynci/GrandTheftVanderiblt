---
name: building-fit
description: Rebuild, refine, or validate Vanderbilt campus buildings in the game using floor plans, reference photography, OpenStreetMap, and LiDAR. Use for full exterior fits and targeted fixes to façades, roofs, openings, passages, and site approaches.
---

# Rebuild and refine campus buildings

Use the existing hand fit as the starting point for a targeted fix. For a full fit, establish the plan, roof and grade before modeling individual façades and checking the complete building. Review each full round independently. Targeted fixes need matched views and gameplay checks of the affected features. Run the full rubric for a targeted fix when requested.

## Locate and reproduce

- Resolve the building name to every matching OSM record in `public/world/buildings.json`. Find the assigned `Massing` in `shared/buildingSpecs.ts` or the matching `shared/campusFits*.ts`. For a complex that spans records, establish a common grid and account for offsets between their baked terrain datums before matching roofs, windows, or walkable surfaces across seams. Keep unrelated edits intact. Use a dedicated branch or worktree when requested or when isolation is needed.
- Identify the actual face in the reference using orientation, neighboring buildings, distinctive roof or window bays, and the sidewalk beside it. The nearest door prompt may name a different building. Use `toLocal` in `shared/coords.ts` and `toGrid` in `shared/grid.ts` to align the footprint, current path network in `public/world/paths.json`, and proposed details.
- For a targeted fix, capture a before view from street level and an oblique showing the affected site. For a full fit, capture the elevations, overhead, at least two obliques, and close views of the entrances and grade changes. Record occlusion, imagery date, and uncertain features. Add matching `fit-<slug>-<angle>` cameras in `tests/e2e/views.ts`. Camera Y values are above the terrain at each point.

## Gather fresh references

Start gathering references as soon as the building is identified. Check the local reference archive, capture current overhead and oblique images in Google Maps 3D, and capture street-level details in Street View. Look up publicly available photos from the university, architects, photographers, contractors, and social posts, along with any available floor plans. Collect distinct views of the elevations, courts, roof breaks, approaches, and any passage interiors. Use any files the user supplies as additional evidence. Ask for a specific missing reference only if it blocks the requested fit after checking available sources.

Use the browser's Satellite globe and 3D controls for obliques. In Street View, set viewpoint, heading and field of view, wait for the panorama to resolve, then verify the date and angle.

Compare imagery by the date it depicts. A screenshot taken today can show a 2013 Street View panorama. For parts of campus that have since changed, use the newer Google Maps 3D view to fit the current building and site. Use older Street View for close-up details only when the newer view corroborates that those features are still there. If the 3D imagery date is unavailable, use visible changes to resolve conflicts and record the uncertainty. Mark ground details that only appear in stale or obscured coverage as unverified.

Keep the plan and reference pictures together in the private, ignored `data/reference/<slug>/` folder. Index each source, view direction, capture date, and imagery date when available. For a fresh capture pass, use current captures and identify older views as superseded. Use Google imagery for visual comparison. Keep it out of shipped assets and textures and avoid extracting geometry from tiles.

## Fit the shell and the site

- Register available floor plans to OSM and the campus grid. Confirm orientation, scale and alignment against recognizable corners and courtyard edges. Check the floor or sublevel that actually meets grade for entrances and passage routes. Use LiDAR for roof heights where it captures the current building. If classified returns miss a tower or other high detail, check the full surface model. Use photographs for elevation details and sections the plans cannot show, and baked terrain for thresholds and walks. Record which dimensions are measured, photo-estimated, or unverified. Keep modeled interiors within the PRD scope.
- Build the perimeter, wings, roofs, courtyard voids, and grade connections before fitting the façades. Compare nearby elevations as well as the building's silhouette. Author window patterns, trim, and materials by face when stock bays would be visibly wrong. Read [Openings and passages](references/openings-and-passages.md) when fitting windows, doors, or covered routes.
- Reuse the renderer's massing parts. Use `pavements` for terrain-following approaches, `slabs` for level terrace decks and retaining walls, `stairs` or `ramps` for level changes, and fitted `doors` for interactive entrances. Use the elevation above the building's lowest baked footprint vertex for fixed heights. Match the actual exterior wall, outward axis, and walkable threshold.
- Treat each approach as one continuous route. Join an existing sidewalk to the door and link adjacent patios through a clear opening. Check ramp ends, stair landings, retaining caps, and the actual loaded path near the join. Flag walkable patio decks with `facadeGrade: true` where they touch the building so windows clear the deck. Leave a solid wall buffer where the first window row would intersect grass or paving.
- Keep building-specific facade and site changes scoped to that building. Parallelize full fits only when agents have distinct edit regions and access to the ignored reference and world data. Run regeneration and captures serially when jobs share output files or the screenshot server.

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
