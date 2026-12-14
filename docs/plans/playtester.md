# Overnight AI playtester: implementation plan

Status: proposal. Nothing is built. Measured on the ThinkPad on 2026-12-13 at commit 94246af.

## 1. What was measured

| Item | Result |
| --- | --- |
| Headless Chromium on the Radeon 680M (ANGLE GL-EGL, 1280x720) | Game loads and plays. About 45 fps, 49 s to the title screen, 2.5 GB resident, 0.2 s per screenshot |
| Ollama | CPU only (the ROCm device is dropped: gfx1035 is unsupported) |
| qwen3:14b, 8k context | 10.9 GB loaded, 13 s load, 4.5 tokens/s out, about 15 tokens/s on new prompt text |
| gemma4:12b, 8k context | 6.7 GB loaded, 13 s load, 5.6 tokens/s out, 16 to 45 s per screenshot |
| gemma4:12b accuracy | One screenshot, asked twice: both runs reported a floating object and clipping feet. Neither is a real bug on inspection |
| Network | The title screen calls the live multiplayer worker (blocked during the probe) |
| Rendering | 40 "Unable to compile effect" log entries (`poissonSamplers` above the per-stage sampler limit), then Babylon fell back. Not yet checked in headed Chrome |
| Unit tests | Full run: 703 pass, 2 fail (`alumni-floors`, `kissam-interior`). Both files pass when run alone, so they look load sensitive |

Model numbers come from a few short calls. Treat them as rough.

## 2. Three design consequences

1. **Browser and model never run together.** The planner model plus the browser is about 13.4 GB of 14.4 GB, and CPU inference would slow the game enough to create false physics bugs.
2. **The model is a strategist, not the driver.** A model call per action would give about one action a minute. Qwen picks missions; scripted controllers carry them out at game speed.
3. **Code detects bugs, models describe and rank them.** A Gemma report alone never becomes a GitHub issue.

So the observe, plan, act, evaluate loop runs at two speeds:

- Inner loop (about 10 Hz, no model): read state, steer, check oracles, record.
- Outer loop (about every 30 minutes):

| Phase | Browser | Model | Rough time |
| --- | --- | --- | --- |
| Play: run the queued missions | open | none | 20 min |
| Triage and plan the next missions | closed | qwen3:14b | 3 to 4 min |
| Review a batch of screenshots | closed | gemma4:12b | 3 to 4 min |
| Reproduce candidates | open | none | 2 to 3 min |

In 8 hours that is about 16 cycles and 5 hours of actual play.

## 3. Layout

| Path | Contents |
| --- | --- |
| `src/dev/testHooks.ts` | Test interface. Imported only when `import.meta.env.DEV`, so it is not in the build |
| `tools/playtest/` | Orchestrator, driver, missions, oracles, model client, issue filer, dashboard, CLI |
| `tools/playtest/systemd/` | User service and timer |
| `tests/unit/playtest-*.test.ts` | Oracles, coverage, scheduling, dedupe |
| `~/gtv-playtest/worktree` | Detached worktree at `origin/main`, refreshed each session |
| `~/.local/share/gtv-playtest/` | SQLite database, screenshots, logs, checkpoints |

No new dependencies: `playwright-core` is already a dev dependency, Node 24 has `node:sqlite`, and the dashboard uses `node:http`.

## 4. Test interface

`src/dev/testHooks.ts` is type checked against the real classes, so a rename breaks the build instead of silently blinding the tester. `main.ts` gains a few lines.

- `state()`: position, height above terrain, velocity, mode (walk, bike, scooter, car, drone, helicopter, squirrel, indoors), visible prompt, chunk, time, weather.
- `nearby(radius)`: doors, parked rides, riders, cars, landmarks, golden squirrels.
- `events(since)`: event bus traffic, console errors, page errors, and every `walker.rescue` call. `SafeGround` currently hides falls through the world, so this is the most important hook.
- `perf()`: frame times, draw calls, triangles, heap, and counts of meshes, materials, lights and textures.
- Setup only: teleport, face a direction, set time and weather, load a save.

Actions go through real Playwright keyboard input so the input code is tested too. Mouse look and click need a faked pointer lock.

## 5. Missions, matched to the game as it is

| Mission | Covers |
| --- | --- |
| Explore | Walk and sprint along the sidewalk graph into unvisited 32 m cells (2,160 in the play zone), with side probes into walls, corners and the 40 stair ways |
| Parkour | Jump, slide, ledge grab and climb, K reset |
| Interiors | EBI, Alumni Hall (elevators and floors), Kissam, Kirkland, Mayfield: enter, walk, ride, exit |
| Vehicles | Call bike, rack rides, hijack a rider, hijack and drive a car, drone and missile, Zeppos helicopter |
| Squirrel | Run, leap, climb trees |
| Fun mode | Web swing, wall run, double jump, glider, charge jump |
| Menus and saves | Map teleport, settings, character screen, landmark log, persistence across reload |
| Sweep | Fixed views across time of day and weather for visual review |
| Mash | Unusual combinations: mode switches during transitions, E and P and V spam |

Not tested: multiplayer (live shared server), speedrun, hunt and snowball (switched off in `CONFIG.features`), double-tap flight (localhost only), and PRD features that do not exist yet (heat, campus safety). Expected behavior comes from `config.ts`, `DECISIONS.md` and existing tests, not from unbuilt PRD items.

Priority score per mission: unvisited cells, time since last tested, past findings, and files changed since the last tested commit (for example `shared/fitBenson.ts` boosts Benson, `src/systems/rides.ts` boosts Vehicles).

## 6. Oracles

- Uncaught errors, and console errors not in the known baseline.
- Fall rescue fired, position below terrain, or non-finite position.
- Stuck: movement held with no displacement in any direction.
- Player inside solid geometry (raycast check, with breezeways allowed).
- Prompt shown but E does nothing, or a mode that cannot be left.
- Leak: mesh, light or material counts not returning after leaving an interior or landing the drone.
- Draw calls over 500 or triangles over 2M at a location.

Frame rate is logged as a trend but never filed, following the CLAUDE.md rule about headless Chrome.

## 7. Models

Both are called through Ollama with `think: false`, an explicit `num_ctx` and a JSON schema.

- Qwen: input is a compact summary (coverage gaps, changed files, new candidates), output is a ranked list of missions from a fixed set, severity, and issue wording.
- Gemma: input is one screenshot or crop plus what the game state says should be there. Output is flagged regions.

The orchestrator unloads one model before loading the other, and waits if a model it did not load is already in memory.

## 8. Verification and filing

1. A candidate gets a fingerprint: oracle, cell, building, and error signature.
2. Replay from a fresh page. The same oracle must fire 3 times out of 3. Anything less stays on the dashboard as flaky.
3. Visual-only candidates are rechecked from two other angles. Without support from game state they go to a "needs your eyes" list and are not filed.
4. Deduplicate against SQLite, then open and closed GitHub issues. The issue body carries a hidden fingerprint.
5. File with label `playtest`: severity, steps, coordinates, expected, actual, log excerpt, commit hash. Five per session at most.

Filing is dry run by default. Drafts appear on the dashboard until you switch it on.

## 9. Storage and dashboard

SQLite tables: `sessions`, `cells`, `mechanics`, `actions`, `candidates`, `issues`, `decisions`, `samples`.

The dashboard binds to 127.0.0.1 and is shared to your tailnet with `tailscale serve`. It shows status, heatmap over building footprints, mission coverage, screenshots, model decisions, findings and draft or filed issues, session history, and CPU, RAM, swap and temperature. It has pause and stop buttons.

## 10. Safety and reliability

- The models have no tools and no shell. They return JSON, which is validated against fixed lists before the orchestrator acts.
- The browser may only reach localhost. Everything else is aborted.
- The tester writes only to its worktree and data folder. It never commits, pushes or edits application code.
- User service with `MemoryMax`, `Nice`, `RuntimeMaxSec` and `KillMode=control-group`, so stopping it also stops Vite, Chromium and child processes. How far user units can restrict the filesystem on this Ubuntu still needs testing.
- Checkpoint after every mission. A restarted session resumes, and a crashed browser is relaunched with a limit on retries.
- `playtest pause`, `resume` and `stop`, plus a `STOP` file. Pause closes the browser and unloads models, freeing the memory.
- Preflight refuses to start without AC power, enough free memory and disk, or a hardware renderer.
- Docker is not used: a worktree and a user service are enough, and Docker access here needs root.

## 11. Build order

Each step is one task with its own check, per the working agreement.

| Step | Done when |
| --- | --- |
| 1. Worktree, data folder, CLI, pause, stop, cleanup | Killing a session leaves no processes and `git status` in your checkout is unchanged |
| 2. Test hooks and driver | A script walks, enters Alumni Hall and rides a bike headless, and the build contains no hook code |
| 3. Oracles and missions, no models | A 30 minute run produces coverage and candidates, and a planted bug is caught |
| 4. SQLite and dashboard | Heatmap and history are visible over Tailscale |
| 5. Qwen planning and Gemma review | One full cycle runs inside memory with no swap thrash |
| 6. Reproduction, dedupe, filing | Planted bug is reproduced and drafted once, not twice |
| 7. Manual demo session | You review the drafts and the dashboard |
| 8. Service and timer | Installed, and enabled only after you approve step 7 |

The timer would start at 23:00 and stop by 07:00.

## 12. Needed from you

- `sudo usermod -aG render $USER`, then log in again. GPU access currently seems to depend on your tty login, so a timer run could fall back to software rendering.
- `gh auth refresh -s project`. The task board could not be read, and CLAUDE.md requires checking it before starting.
- Decide on issue evidence. The repository is public and `gh` cannot attach images. Proposed: keep screenshots on the Tailscale dashboard and link them from the issue. Alternative: push them to a public `qa-evidence` branch.
- Decide whether `playtest` issues go on the project board. Proposed: no, you triage them first.

Optional experiment: `OLLAMA_IGPU_ENABLE=1` might let Ollama use the Radeon. Untested.
