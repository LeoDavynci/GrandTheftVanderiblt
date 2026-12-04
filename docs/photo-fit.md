# Photo-fit workflow

How a building goes from reference photos to a fitted model. Done so far: Kirkland Hall, Alumni Hall.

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

## Alumni Hall status
- Validator score 91.6/100 after 9 rounds (55, 70, 75, 74, 78, 85, 89.6, 91.6), rubric-only, report in docs/fit-reports/alumni-hall.md. The two Google Photorealistic 3D obliques were the decisive reference; camera views `fit-alumni-oblique-wsw` and `fit-alumni-oblique-ene` match their angles.
- Done: footprint decomposed into boxes (grid 59), teal standing-seam gables with brick gable ends, two stepped flat-roof tower blocks with skylights and units, raised patio with two stairs and umbrellas, capped curved wall, oriel bays, NNW entrance, rear plaza and stair, opt-in `brick_rect` wall with rectangular multi-pane windows.
- Estimated or unverified: rear stair and plaza position (south end blurry), tower heights 13.5 m (OSM 12.7), gable brick is a flat color, curved wall is elliptical where the photo shows a rectangular recess, apron reads as a stray slab.
- Lesson for the loop: camera-matched views of the 3D photos moved the score faster than any other change. Capture 3D obliques first.
