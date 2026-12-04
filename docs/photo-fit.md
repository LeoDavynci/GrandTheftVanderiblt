# Photo-fit workflow

How a building goes from reference photos to a fitted model. Done so far: Kirkland Hall.

1. Collect. Save 6 to 10 shots in `data/reference/<building>/` (gitignored): one oblique aerial, and Street View from each side. Google Maps URL trick for Street View: `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=<lat>,<lon>&heading=<deg>&pitch=10&fov=90`, then wait about 15 s for the image to sharpen. Private reference only, never textures or shipped (PRD data licensing).
2. Fit. Write a `Massing` in `shared/buildingSpecs.ts` and attach it to the landmark: a rotated grid (`grid` bearing, `u`, `w`), boxes with eave height, flat or gable roof, parapet flag, optional tower. Axes come from the OSM footprint: list its edge bearings, then the vertices in (u, w). Heights come from lidar and from photo angles.
3. Render. Add camera views to `tests/e2e/views.ts` at each photo position and heading (`toLocal` in `shared/coords.ts` converts lat/lon). Run `npx tsx tests/e2e/screenshots.ts fit-<building>`, then `npm run build:specs` first so the spec JSON is fresh. Images land in `tests/e2e/out/`.
4. Compare. Put the render beside the photo, list differences (roof shape, tower position and height, trim, colors), edit the numbers, re-render. Stop after 3 rounds.
5. Lock. Keep the unit test for the grid math, set `needsPhoto` false, note anything still approximate here.

## Kirkland Hall status
- Done: cross plan from the footprint, flat parapeted ends and wings, pitched slate roof over the crossing, tower at the east front end, stone plinth and floor bands.
- Estimated, not measured: tower top 40 m (from one Street View angle), roof pitch 5 m rise, eave 15.5 m.
- Entrance stair: done, faces +u via `massing.stair` and `GablePlan.front`. Rise is the plinth height, 1.5 m, not measured.
- Round 2 (validator report in docs/photo-fit-validation.md): hipped central roof, crenellated tower top, tower 44 m, 3 m gray stone base, light gray wing roofs.
- Missing: limestone quoins, tower belfry louvers, white window surrounds.
- Unsure: window rows under the eave (4 rendered, photos hint at 3 taller floors).
- Not fixed here: campus brick texture is darker and less orange than the real brick.
