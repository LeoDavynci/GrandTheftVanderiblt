# Plan: match the Stanford Simulator look (grass, ground, trees)

Hand this file to the implementing agent. It is self-contained. Read CLAUDE.md first and follow it (strict TypeScript, no `any`, tunables only in src/core/config.ts, pure functions for math so they can be unit tested, no em dashes in comments, docs or commits, one task at a time, run `npm test` and `npm run build` before calling a task done).

## Goal

The game should read as bright, soft, stylized daytime, like the Stanford Simulator reference screenshots. The gap is not geometry. It is lighting, color, and the shape and scale of the grass and tree leaves.

Reference observations (from the Stanford screenshots):
- Late morning, clear blue sky, strong sun. Ours was shown at dusk or night in most captures.
- Grass: small fine slender blades, smooth taper, two or three greens (dark base, light tip), a few tiny white and yellow flowers, thin tan dry strips along path edges, bright warm yellow-green ground with soft light and dark patches.
- Grass is optimized in three zones around the player: real blades close, soft round blobs in a middle band, nothing beyond.
- Trees: crowns made of many small clumps, each clump made of many small leaves. Clumps shrink and vanish as the camera approaches. Leaves never dither. Only the trunk and branches dither (gray dot pattern).

## Current state (verified in code)

Grass, src/world/grass.ts and the `grass` and `terrain` blocks in src/core/config.ts:
- One ring of tufts. `radiusCells: 4` with `cell: 12` m is about 48 m. Density thins with distance by a fixed random rank against a falloff (`taperNear`, `taperFar`, `taperPow`). Extra bunches inside `denseDist`. Nothing beyond the ring.
- Tuft mesh built in `tuftMesh`: 4 variants, each with `blades`, `spread`, `lean`, `height`. Blade size `height: 0.2`, `width: 0.08`. Blades are three rings (`profile`), colored root to tip (`G.root`, `G.tip`).
- Thin instances, cap `grass.max: 30000`. Per-cell scatter cached from `grassCell` in src/props/grassField.ts. Rebuild every `refreshStep` meters. Each tuft also gets a flat shadow spot (`spotMesh`).
- Ground color is `terrain.color: [0.35, 0.5, 0.22]`, a muted green. Path lawn color is `paths.colors.lawn`. Ground texture patch contrast is `patchContrast: 0.12` (very flat).

Trees, src/world/trees.ts, src/world/foliageMaterial.ts, `trees` and `foliage` config:
- `billboardCrown()` scatters camera-facing six-pointed stars through each shape's ellipsoid lobes. `clumps.near: 320`, `clumps.mid: 100`, star `size: 0.1` of the tree, up to 4x near the core (`coreBoost`), `petalLen: 0.5`, `petalWidth: 0.3`. On a 6 m crown radius one star is 0.3 to 1 m long, so each "leaf" is huge.
- Each star vertex stores the star center in position, its offset in uv, and the star radius in `color.a` (below 0.99 marks a leaf vertex, 1 marks bark). The vertex shader in `WindPlugin.getCustomCode` rebuilds the star facing the camera.
- The fragment shader dithers (Bayer 4x4) EVERYTHING by camera distance between `foliage.fadeNear: 0.9` and `fadeFar: 4.5`. This includes leaves, which is wrong.
- Tree LOD: three levels (near crown, mid crown, cone impostor) via InstanceSet with `props.treeLodFar`.

Lighting and time: TimeOfDay (src/systems/timeOfDay.ts), Lighting (src/systems/lighting.ts), PostProcess (src/systems/postProcess.ts). Bloom and night grading are always on and warm.

## Order of work

Do the tasks in this order. After each one: `npm test`, `npm run build`, take dev preview screenshots, stop and report before starting the next. The user checks frame rate on their laptop. Frame rate cannot be judged in headless Chrome.

0. Daytime review default
1. Grass blades
2. Grass ground and colors
3. Grass three-zone layout (blades, blobs, nothing)
4. Tree shrink on approach
5. Dither trunk and branches only
6. Small leaves grouped into clumps
7. Tree color layering and LOD match

---

## Task 0: Daytime review default

Purpose: judge everything else under correct light.
- Default start time about 10:30 to 11:00 AM and clear weather for NEW saves. Do not overwrite an existing save's time. Find where `save.timeOfDay` default is set (src/core/save.ts) and where TimeOfDay reads it.
- For daytime only, reduce bloom and warm grading in PostProcess so greens stay saturated and shadows stay slightly blue instead of black. Night behavior must not change (`post.setNight` already drives night values).
- Accept: dev preview screenshot at 11 AM looks bright and clear. Night still looks as before.

## Task 1: Grass blades

File: src/world/grass.ts (`tuftMesh`), config `grass`.
- Make blades roughly half as wide and shorter, and add more blades per tuft so coverage stays similar. Start from `width` about 0.04, `height` about 0.12, variants blade counts about 8, 12, 6, 9. Tune by eye.
- Smoother shape: more rings in `profile` (4 or 5) so the blade tapers to a point and the tip droops. Keep the dark-root to light-tip vertex gradient (`G.root`, `G.tip`), widen the gap a little.
- Give each tuft two or three greens, not one (use `G.colors` already indexed by `t`). Keep the existing brown and dry color logic.
- Add flowers: a small flat white or yellow quad or tiny 4-point shape, thin instanced, about 1 in 150 tufts near the player only, size about 3 to 5 cm. Own layer, own material, unlit.
- Dry grass: thin tan blades. Today dry tufts reuse the same shapes taller (`dryTall`). Keep that but make sure dry blades use the slimmer shapes too, and add a narrow dry strip along path edges (`pathMargin` area) so edges are not hard cuts.
- Budget: blade triangles per tuft should not rise more than about 1.5x. Report instance and triangle counts.
- Accept: close-up screenshot at noon shows fine layered blades, no large angular shards.

## Task 2: Ground color and patches

Files: terrain color config, src/world/groundTextures.ts, src/world/terrainMath.ts, `terrain` and `paths.colors.lawn` config.
- Brighter, warmer yellow-green for `terrain.color` and `paths.colors.lawn`. Start near [0.42, 0.6, 0.25] and tune against the Stanford screenshot.
- Raise `patchContrast` (start 0.12 to about 0.25) so the lawn has soft light and dark patches.
- Optionally add faint mowing stripes on the big lawns, low contrast, only on lawn polygons (`paths` of kind `lawn`), as a texture or vertex tint. If it looks wrong, skip and report.
- Accept: ground under the grass reads as a bright lawn even where tufts are thin.

## Task 3: Grass three-zone layout

Files: src/world/grass.ts, src/props/grassField.ts, src/core/config.ts. This is the main structural change.

Zones, measured from the camera (use `scene.activeCamera.globalPosition`, same as today):

| Zone | Distance | Draw |
|---|---|---|
| Near | 0 to 25 m | Real blade tufts (Task 1) |
| Mid | 25 to 90 m | Soft round blobs |
| Far | beyond 90 m | Nothing; terrain color only |

Steps:
1. Add a pure function `grassZone(dist: number, c: { nearM: number; farM: number; blendM: number }): { zone: "blade" | "blob" | "none"; weight: number }` in src/props (or grassField.ts). `weight` goes 0 to 1 across the blend band so layers cross-fade. Unit test boundaries and monotonic weight.
2. Blade zone: set the reach by distance, not by `radiusCells`. Blades only within `nearM` plus a short blend (about 5 m). The blade cell radius can drop to about 3 cells. Keep the existing rank-based density taper inside this zone.
3. Blob layer: one low-poly mesh (about 12 to 20 triangles) of a squashed hemisphere or low sphere, thin instanced, own `StandardMaterial` like `mat` (specular black, vertex colors, normals up). Size about 1 to 2 m wide, squash about 0.4 to 0.5, with slight random per-instance scale and yaw. Vertex gradient dark at the base, lighter at the top.
4. Blob scatter: coarse spacing about 3 to 5 m. Use a separate cell cache keyed by blob cell (reuse `grassCell` with its own cfg: larger `spacing`, same `free` ground test so blobs avoid paths, buildings and plazas). Build blob cells out to `farM` plus a margin, a few cells per frame like the tuft cells.
5. Blob color: reuse the same color function the tufts use (green mix by `t`, brown patches, dry straw), so a blob matches the blades beside it. Instance color goes in the same RGBA thin-instance buffer pattern as tufts.
6. Cross-fade: in the blend band, blob scale grows from 0 to full as distance passes `nearM`, and shrinks to 0 toward `farM`, driven by the same fixed per-instance random rank trick so nothing pops. Blades fade out at the inner edge of the same band.
7. No shadow spots for blobs. Keep spots for blades.
8. Give blobs their own instance cap (`grass.blob.max`) so they never starve the blades under `grass.max`.
9. Config (all in src/core/config.ts, documented in one comment line): `grass.nearM: 25`, `grass.blob: { farM: 90, blendM: 8, spacing: 4, size: 1.5, squash: 0.45, max: 6000 }`. The user approved 25 m and 90 m as starting distances.

Accept:
- Standing on a lawn: blades near, blobs in the middle, plain ground beyond, no visible seam or pop when walking.
- Instance counts reported for blades and blobs. Total draw calls added: at most one mesh for blobs (plus the flower layer from Task 1).
- Unit tests for `grassZone` pass.

## Task 4: Tree clumps shrink near the camera

Files: src/world/foliageMaterial.ts (WindPlugin vertex shader), `foliage` config.
- Add pure `clumpScale(dist, near, far)` in foliageMaterial.ts next to `windOffset`, with the same documented-GLSL-mirror pattern. Returns 0 at or below `near`, 1 at or above `far`, smoothstep between. Unit test it.
- In the vertex shader's billboard branch (where `bs = color.a * length(finalWorld[0].xyz)`), compute the distance from the clump center (`bc`) to the camera and multiply `bs` by `clumpScale`. The clump center is already available as `bc`. Camera position in the vertex stage is `vEyePosition.xyz` (verify it is exposed in the vertex shader of StandardMaterial; if not, add a uniform like `windTime` in `getUniforms`).
- Config: `foliage.shrinkNear: 1.5`, `foliage.shrinkFar: 6` (meters). Tune by eye. Remove nothing yet.
- Accept: walking into a crown, clumps shrink and vanish, you are not blinded, no popping.

## Task 5: Dither only trunk and branches

File: src/world/foliageMaterial.ts, fragment shader in `getCustomCode`.
- Today `CUSTOM_FRAGMENT_MAIN_BEGIN` dithers everything. Wrap the discard so it only runs for bark: bark vertices have `color.a == 1`, leaf vertices have `color.a < 0.99`. Use `vColor.a` in the fragment shader (VERTEXCOLOR must be defined, it is for this material). If `vColor.a` is not reliable after interpolation, pass a varying from the vertex stage.
- Keep `fadeNear` and `fadeFar` for the bark dither only.
- Accept: under a tree, leaves are solid and shrink via Task 4, branches show the gray dot dither.

## Task 6: Small leaves grouped into clumps

File: src/world/trees.ts (`billboardCrown`), `trees.clumps` and `trees.leaves` config.
- Today each billboard is one six-pointed star. Change each billboard into a clump of 6 to 10 small oval leaves laid out in 2D in the billboard plane, with a pointed tip. Real leaf shape (oval, one pointed end), not a star.
- Keep the vertex data contract so Tasks 4 and 5 keep working: vertex position = clump center, uv = offset in clump radii (0.5 + 0.5 * offset), `color.a` = clump radius (below 0.99). Each leaf's own vertices carry their offset inside the clump.
- Leaf size about one fifth to one quarter of today's (leaf length about 0.03 to 0.05 of tree height). Clump size stays about the current star size so crown coverage is similar.
- Layout inside a clump: denser and darker toward the middle, lighter and sparser at the rim, random spin per leaf, 3 to 4 tones from `leaves.tones`.
- Counts: start with about 400 clumps in the near level, 8 leaves each, 4 outline points per leaf so 4 triangles per leaf. That is about 12,800 triangles per near tree, which is about 1.1x today. Mid level keeps fewer, larger, simpler clumps (about 100 clumps, 3 or 4 leaves each).
- Config: `clumps.leavesPerClump`, `clumps.leafLen`, `clumps.leafWidth`. Retire `petalLen`, `petalWidth`, and `leaves.perNear` and `leaves.perMid` if unused. Keep `clumps.near`, `clumps.mid`, `size`, `coreBoost`, `reach`, `inward`, `brownFrac`.
- Accept: unit tests that every leaf lies inside its clump radius, and triangle count per level stays within the stated budget. Close and distant screenshots look like many small leaves.

## Task 7: Tree color layering and LOD match

- Add an inner-dark tone and keep lit-top and shaded-bottom shading; let clumps lighten toward the sun side. Autumn variants keep their baked colors.
- Mid level: fewer, larger simpler clumps so the switch at `props.treeLodFar` does not pop. Far cone impostor: tint to the new average crown color so the silhouette and color match across levels.
- Accept: walking away from a tree, size and color stay the same across the LOD switches.

---

## Verification checklist (every task)

- `npm test` and `npm run build` pass.
- Dev preview (`.claude/launch.json` config `dev`): check console for errors, take close, mid and far screenshots. Add named views to tests/e2e/views.ts if useful (for example `tree-under-crown`, `grass-lawn-noon`, `grass-zone-far`).
- Report instance counts, triangles, and draw calls before and after. The frame rate check is the user's, on their laptop, per CLAUDE.md.
- Respect budgets: draw calls under 500, triangles on screen under 2M, initial download under 40 MB.
- No new dependencies. Every added asset (none expected) needs a CREDITS.md entry.

## Out of scope

- No changes to building geometry, characters, the map, menus, or the title screen tour.
- Do not change night lighting values other than what Task 0 states.
- Do not touch existing saves' time of day.

## Known risks

- Overdraw: many small leaves cost fragment work up close. If fps drops, reduce clump count before leaf count.
- Shadow pass: shadow casters do not sway or shrink, so shadows may look fuller than the visible crown. Acceptable.
- Blob layer must avoid paths, buildings and plazas via the same `free` test as tufts, or blobs will sit on sidewalks.
- Vertex-stage camera position: confirm `vEyePosition` or add a uniform before relying on it for Task 4.
