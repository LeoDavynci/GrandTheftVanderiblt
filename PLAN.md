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

## Status
Approved 2026-12-04. M1 done; M2a merged; web swing next; M3 merged (styling pending open-design pass).
