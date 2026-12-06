# Plan: Stanford-style grass and ground (grass only)

Hand this file to the implementing agent. It is self-contained. Read CLAUDE.md first and follow it (strict TypeScript, no `any`, tunables only in src/core/config.ts, pure functions for math so they can be unit tested, no em dashes in comments, docs or commits, one task at a time, run `npm test` and `npm run build` before calling a task done).

Another agent is working on a separate branch on the TREES. Stay out of their files (see "Do not touch").

## Goal

Grass and ground should look like the Stanford Simulator reference: bright, soft, stylized, and cheap. Observations from the reference:
- Small fine slender blades with a smooth taper, two or three greens (dark base, light tip), a few tiny white and yellow flowers.
- Thin tan dry-grass strips along path edges.
- Bright warm yellow-green ground with soft light and dark patches.
- Three zones around the player: real blades close, soft round blobs in a middle band, nothing beyond.

Our current grass at 4:30 PM in full sun still looks bad: blades are large hard-edged shards, one flat olive tone, dry patches look like leaf litter, and the ground is a muted dull green. So this is not only a lighting problem.

## Current state (verified in code)

src/world/grass.ts plus the `grass`, `terrain`, `terrainLook` and `paths.colors.lawn` config in src/core/config.ts:
- One ring of tufts: `radiusCells: 4` with `cell: 12` m, about 48 m. Density thins with distance by a fixed random rank against a falloff (`taperNear`, `taperFar`, `taperPow`). Extra bunches inside `denseDist`. Nothing beyond the ring.
- `tuftMesh`: 4 variants (`blades`, `spread`, `lean`, `height`). Blade size `height: 0.2`, `width: 0.08`. Blades are rings from `profile` (root, middle, tip), colored by `G.root` to `G.tip`.
- Thin instances, cap `grass.max: 30000`. Per-cell scatter cached from `grassCell` in src/props/grassField.ts, rebuilt every `refreshStep` meters. Each tuft also gets a flat shadow spot (`spotMesh`).
- Color logic in `place()`: green mix by `t` from `G.colors`, brown patches (`brownAmount`), dry straw only where terrain shows bare dirt (`dirtAmount`, `G.dryAt`, `G.bareGain`).
- Ground: `terrain.color: [0.35, 0.5, 0.22]` (muted), `paths.colors.lawn: [0.4, 0.58, 0.25]`, `patchContrast: 0.12` (very flat).

## Order of work

After each task: `npm test`, `npm run build`, dev preview screenshots, then stop and report before the next. Frame rate cannot be judged in headless Chrome, so the user checks fps on their laptop.

1. Blades
2. Ground color and patches
3. Three-zone layout (blades, blobs, nothing)

## Task 1: Blades

Files: src/world/grass.ts (`tuftMesh`, `place`), `grass` config.
- Roughly half as wide and shorter, with more blades per tuft so coverage stays similar. Start from `width` about 0.04, `height` about 0.12, variant blade counts about 8, 12, 6, 9. Tune by eye.
- Smoother shape: 4 or 5 entries in `profile` so each blade tapers to a point and the tip droops. Keep the dark root to light tip vertex gradient and widen the gap between `G.root` and `G.tip` a little.
- Two or three greens per tuft, not one (use `G.colors`, already indexed by `t`). Keep the brown and dry logic.
- Flowers: a small flat white or yellow quad or tiny 4-point shape, thin instanced, about 1 in 150 tufts near the player only, size about 3 to 5 cm. Own layer, own unlit material.
- Dry grass: thin tan blades using the slimmer shapes. Add a narrow dry strip along path edges (the `pathMargin` area) so edges are not hard cuts.
- Budget: triangles per tuft rise at most about 1.5x. Report instance and triangle counts before and after.
- Accept: close-up screenshot at noon shows fine layered blades, no large angular shards.

## Task 2: Ground color and patches

Files: terrain and lawn color config, src/world/groundTextures.ts, src/world/terrainMath.ts.
- Brighter, warmer yellow-green for `terrain.color` and `paths.colors.lawn`. Start near [0.42, 0.6, 0.25] and tune against the Stanford reference.
- Raise `patchContrast` (about 0.12 to 0.25) so the lawn has soft light and dark patches.
- Optional: faint mowing stripes, low contrast, only on lawn polygons (paths of kind `lawn`). If it looks wrong, skip and report.
- Accept: the ground under the grass reads as a bright lawn even where tufts are thin.

## Task 3: Three-zone layout (main structural change)

Files: src/world/grass.ts, src/props/grassField.ts, src/core/config.ts.

Distances are measured from the camera (`scene.activeCamera.globalPosition`, as today). The user approved these starting values:

| Zone | Distance | Draw |
|---|---|---|
| Near | 0 to 25 m | Real blade tufts |
| Mid | 25 to 90 m | Soft round blobs |
| Far | beyond 90 m | Nothing, terrain color only |

Steps:
1. Add a pure `grassZone(dist, { nearM, farM, blendM })` returning `{ zone: "blade" | "blob" | "none"; weight: number }`. `weight` runs 0 to 1 across the blend band so layers cross-fade. Put it in src/props (for example grassField.ts). Unit test the boundaries and that weight is monotonic.
2. Blade zone: limit reach by distance (`nearM` plus about 5 m blend), not by `radiusCells`. Blade cell radius can drop to about 3 cells. Keep the rank-based density taper inside this zone.
3. Blob layer: one low-poly mesh (about 12 to 20 triangles), a squashed hemisphere or low sphere, thin instanced, with its own `StandardMaterial` like `mat` (specular black, vertex colors, normals up). About 1 to 2 m wide, squash about 0.4 to 0.5, random per-instance scale and yaw. Vertex gradient dark at the base, lighter on top. The user approved plain soft blobs.
4. Blob scatter: coarse spacing about 3 to 5 m. Reuse `grassCell` with its own cfg (larger `spacing`, same `free` ground test so blobs avoid paths, buildings and plazas) and a separate cell cache. Build blob cells out to `farM` plus a margin, a few cells per frame like the tuft cells.
5. Blob color: reuse the same color function as the tufts (green mix by `t`, brown patches, dry straw) so a blob matches the blades beside it. Instance color in the same RGBA thin-instance pattern.
6. Cross-fade: in the blend band blob scale grows from 0 to full as distance passes `nearM`, and shrinks to 0 toward `farM`, using the same fixed per-instance random rank trick so nothing pops. Blades fade out at the inner edge of the same band.
7. No shadow spots for blobs. Keep spots for blades.
8. Blobs get their own instance cap (`grass.blob.max`) so they never starve the blades under `grass.max`.
9. Config in src/core/config.ts with a one-line comment: `grass.nearM: 25`, `grass.blob: { farM: 90, blendM: 8, spacing: 4, size: 1.5, squash: 0.45, max: 6000 }`.
- Accept: standing on a lawn you see blades near, blobs in the middle, plain ground beyond, with no visible seam or pop when walking. Report instance counts for blades and blobs. At most one new mesh for blobs plus the flower layer from Task 1. `grassZone` tests pass.

## Time of day for review

Judge grass in daylight. The trees agent or the user may change the default time of day. If it is still a dusk or night default when you test, use the dev console helpers or the in-game time setting to view it at about 11 AM. Do not change the global time-of-day default, lighting, post-processing, or night grading as part of this plan.

## Verification checklist (every task)

- `npm test` and `npm run build` pass.
- Dev preview (`.claude/launch.json` config `dev`): check console for errors, take close, mid and far screenshots at about 11 AM. Add named views to tests/e2e/views.ts only by appending at the end of the list, to avoid merge conflicts.
- Report instance counts, triangles, and draw calls before and after. Budgets: draw calls under 500, triangles on screen under 2M.
- No new dependencies. No new assets.

## Do not touch (the tree agent owns these)

- src/world/trees.ts, src/world/foliageMaterial.ts (grass.ts imports `tileNoise` from it, only read it, do not change it), the `trees` and `foliage` blocks of src/core/config.ts, tests for trees and foliage.
- Keep your config edits inside the `grass`, `terrain`, `terrainLook` blocks and `paths.colors.lawn` only, so merges with the tree branch stay clean.
- Do not change PostProcess, Lighting, TimeOfDay, or night behavior.

## Known risks

- Blobs must avoid paths, buildings and plazas via the same `free` test as tufts, or they will sit on sidewalks.
- A mesh with zero instances must not render (see the `isVisible = T.n > 0` comment in `rebuild`): Babylon compiles an instance-color shader without INSTANCES and fails. Keep that guard for the blob and flower layers.
- More small blades can raise overdraw up close. If fps drops, reduce blade count before changing zone distances.
