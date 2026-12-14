# DECISIONS
Format: date | decision | reason
2026-12-04 | Nesting test: worked (normal mode, orchestrator spawns lead and expert only) | lead successfully launched a quick agent
2026-12-04 | Fun Mode added as new scope (not in PRD), user approved | user request with screenshot
2026-12-04 | Double-tap Space toggles flight only while grounded; in air the second press is double jump | user choice
2026-12-04 | Charge jump gets its own default key Q, not C; C keeps slide, ledge let-go, fly down | user choice
2026-12-04 | Settings become tabs Controls / Fun Mode / Display plus Reset keys and Resume; skip Online, Sign in, Character, Main menu | user choice, avoids auth scope
2026-12-04 | ledgeGrab toggle applies regardless of Fun Mode master switch | keeps existing ledge grab behavior when Fun Mode is off
2026-12-09 | Multiplayer: one authoritative sim on a Cloudflare Durable Object at 10 Hz (poses and NPC ticks), world budget of NPCs and cars shared across players | user choice after a live relay test (experiments/do-relay); a free-tier request limit rules out 20 Hz
2026-12-09 | Headless sims live in src/sim/ with no engine imports (enforced by a test) and the server imports them from there; the client systems become thin renderers | the pure helpers (roadMath, junctions, campusSchedule, sidewalkGraph, config) already import no engine, so moving them to shared/ would be churn
2026-12-14 | Vanderbilt V, logos and lettering are allowed in the game; the V is saved in shared/veeMark.ts | user decision, replaces the no logos rule
