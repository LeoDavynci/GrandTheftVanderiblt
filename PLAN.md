# PLAN

## App goal
Browser open-world GTA-style comedy game on a 1:1 Vanderbilt campus. Full spec in docs/PRD.md.

## Target users
The developer and friends, laptops only, private.

## Stack
TypeScript strict, Babylon.js, Vite, Vitest (detected, please confirm).

## How to run tests
npm test (Vitest unit tests in tests/unit), npm run build (type check and production build).

## Milestones
- M1 Fun Mode settings contract: save shape, config numbers, key bindings
- M2 Fun Mode traversal moves in the player (web swing, wall run, double jump, glider, ledge grab, charge jump)
- M3 Fun Mode settings tab UI

## NPC life (branch feat/npc-life)
Makes the crowd react and move like people. Each milestone ships alone and must pass its acceptance test, including a perf check on the laptop, before the next starts. Barks are text only. NPC-only animation stays in src/npc to avoid conflicts with #82 (src/player/*). Each player's client simulates its own crowd, so reactions are local.
- N1 Attention and reactions, #122: a shared stimulus (bop, honk, crash, scrape, squirrel bite); nearby people look or stop, neighbors copy. Emote, scooter near-miss and the pointing arm are deferred.
- N2 Text barks, #123: line table plus a pool of about 6 billboards on one atlas.
- N3 Gaze, #124: idle gaze targets and double-takes.
- N4 Motion polish, #125: turn first, lean, pace drift, fidgets, matched pace for pairs.
- N5 Flow and spatial grid, #126: replace the O(n^2) neighbor loops, then lane keeping.
- N6 Grudge memory, #127: shoved NPCs stay wary.

## Status
Approved 2026-12-04. M1, M2a, M2b, M3 merged; user playtest pending.
