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

## NPC life (branch feat/npc-life, PR #128)
Makes the crowd react and move like people. Barks are text only. NPC-only code lives in src/npc to avoid conflicts with #82 (src/player/*). Each player's client simulates its own crowd, so reactions are local. N1 to N6 are all written and tested; the perf check on the real laptop (F3 fps and frame time in a dense, reacting crowd) is still owed for all of them.
- N1 Attention and reactions, #122: shared stimulus (bop, honk, crash, scrape, squirrel bite); nearby people look or stop, neighbors copy. Deferred: the pointing arm (needs a hand pose in src/player/avatarAnim.ts), emote and scooter near-miss sources.
- N2 Text barks, #123: line table, one atlas, a pool of 6 plates. Lines are mine, edit src/npc/barkLines.ts freely.
- N3 Gaze, #124: idle glances at the player, a walking companion or a passerby; far more for an odd player (squirrel, flying) with a double-take.
- N4 Motion polish, #125: pivot before setting off, pace drift (friends keep step), hurry at class change. Idle fidgets and start/stop lean already existed in avatarAnim, so they were left alone.
- N5 Flow and spatial grid, #126: grid replaces the O(n^2) neighbor loops (tested identical to the old ones), plus keep-right for oncoming walkers.
- N6 Grudge memory, #127: a person you knock down stays wary for 3 minutes (stares, says a line, gives room). It is forgotten when they are recycled out of range.
- Follow-up after playtest: heads now tip down at a squirrel (and up at someone in a tree) and an odd player is noticed from any side within 5 m; walkers keep more personal space (1.4 m), each keeps a lane, drift sideways at a walking pace and arrive with a gap; chat partners step in to about 1.5 m; the "give up when stuck" timer finally works (it cancelled itself) and nobody respawns where a walker could not move.
- Scared people (second playtest): about half of the people you knock down run away (6 s, up to 28 m, at 0.9 of their own run) instead of chasing; chasers now run 3.5 to 6.5 m/s, so nobody catches a sprint (8.25) and the slow ones cannot catch a run (5.5); walkers you shove into say a line and turn to face you; people in the path of a bike or scooter run sideways, or dive when it is under 0.45 s away. All numbers in `CONFIG.crowd` (flee, bump, dodge); the pure maths is `src/npc/dodgeMath.ts`

## Status
Approved 2026-12-04. M1, M2a, M2b, M3 merged; user playtest pending.
