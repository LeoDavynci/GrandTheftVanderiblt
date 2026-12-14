# Movement, swinging and driving: refinement plan

Status: proposal. Nothing is built. Branch `feat/movement-physics`, cut from `main` at d5b29bd.

Goal: on foot should feel like a modern battle royale third person shooter (fast default run, momentum, snappy jumps, slides, auto mantle).
Web swinging should feel like a modern open world superhero swing (automatic anchors, a pendulum that builds speed, a release window,
a camera that sells the speed). The car should drive like a light arcade sim (real tire grip, weight transfer, handbrake drift, skid marks).

All three are mechanics and feel only. No names, characters, art or sounds from those games.

## 1. Where things are today

Everything player side lives in `src/player/walker.ts` (1,201 lines). Physics is kinematic, driven by Babylon's `moveWithCollisions`,
with a variable `dt` straight from the frame.

| Area | Today | Main gap |
| --- | --- | --- |
| Walk / run | Default is a 2.0 m/s walk, Shift sprints at 8.25. One `accel` (40) for speeding up, slowing down and turning around. Air accel 18 | Default pace is a stroll, so you hold Shift all the time. Turning around feels the same as starting up. No difference between stopping and starting |
| Jump | Fixed 0.9 m, gravity 20 up and down, coyote 0.1 s, buffer 0.13 s | No variable height, no apex hang, no faster fall, no terminal velocity. Floaty on the way down |
| Slide | X at 4 m/s or more, fixed 0.9 s, flat friction | Not tied to crouch, ignores slopes, cannot jump out of it with the speed kept |
| Ledges | Hold Space or W in the air to grab, then climb | No automatic mantle or vault over waist high things (benches, low walls, railings) |
| Swing | Fire at the crosshair (aim assisted scan), rope pendulum with reel in, steer in world space, release keeps 1.1x speed, hard cap 40 m/s | You must aim every web. No perfect release window, no jump off the web, no dive. Hard speed cap flattens the curve. The camera only gets the generic speed FOV |
| Camera | Over the head, fixed offset, speed FOV up to +24 degrees with a 0.4 dolly | No shoulder offset, no lag or look ahead, wall pull in snaps, no state specific FOV (swing, dive, drift) |
| Car | Scalar speed and heading. Turn rate is constant above 3 m/s. Drift is a hand made slip angle while Space is held. Hitting something head on sets speed to 0 | No tire model, no weight transfer, steering is as sharp at 90 mph as at 10, no body roll, no skid marks or smoke, stops dead on walls |

`src/vehicles/` exists and is empty.

## 2. Design principles

1. **Fixed step physics.** Move all player and car physics to a 120 Hz fixed step with an accumulator and render interpolation. Feel
   then does not change between a 60 Hz laptop and a 144 Hz screen, and pure step functions become exactly testable.
2. **Pure math, thin systems.** New physics goes in pure functions under `src/player/` and `src/vehicles/`, unit tested with Vitest.
   `walker.ts` shrinks: it keeps orchestration and hands each mode to its own file.
3. **Every number in `config.ts`.** New blocks `CONFIG.locomotion`, `CONFIG.swing2` (folded into `funMode.swing` once accepted),
   `CONFIG.carPhysics`, `CONFIG.skid`, `CONFIG.cameraRig`.
4. **Live tuning.** A dev only tuning panel (behind F3) with sliders bound to those config blocks, so feel is tuned by playing, not
   by edit and reload. Not shipped in the build.

## 3. On foot

### 3.1 Speeds and acceleration
- Default pace becomes a **run** of about 5.5 m/s. Shift is a sprint (about 8.25 m/s, unchanged). A walk toggle (Left Alt or Caps Lock)
  drops to 2.0 m/s for strolling and photo mode.
- Separate `groundAccel` (about 55), `groundDecel` (about 70) and `turnAccel`: reversing direction uses a higher rate so a quick
  turn feels instant, and stopping takes about 0.1 s.
- Facing: the avatar turns toward the move direction at a fast but finite rate (already smoothed in `updateAvatar`; tune the rate).

### 3.2 Jump and air
- **Variable jump height**: release Space early and upward speed is cut (multiply `vy` by about 0.5). Tap 0.6 m, hold 1.3 m.
- **Gravity curve**: gravity 20 on the way up, about 1.6x after the apex, a short low gravity band around the apex for hang time,
  and terminal velocity around 30 m/s.
- **Air control**: keep the horizontal speed you jumped with (no drag back to run speed), steer at the current air accel, and only
  allow speed above run pace to bleed off slowly.
- **Landing**: no stun. Small camera dip and a dust puff scaled by fall speed. A hard landing (over about 14 m/s) does a roll that
  keeps momentum.

### 3.3 Slide
- Sprint plus crouch (C or Left Ctrl, keep X as an alias) starts a slide. Downhill slopes add speed, uphill slopes and flat ground
  bleed it. Light steering during the slide.
- Jump out of a slide keeps the slide speed (slide hop). Cooldown so it cannot be spammed into infinite speed.

### 3.4 Mantle and vault
- **Auto mantle**: while moving into a ledge with W held, if the top is 0.5 to 2.2 m above the feet and there is headroom, climb
  over in about 0.35 s with no hang. Above 2.2 m and within reach, keep today's grab and hang.
- **Vault**: waist high obstacles (benches, rails, low walls, about 0.5 to 1.2 m, thinner than 1.5 m) are hopped over in stride
  at sprint, keeping speed.
- Uses the same ray probes as `tryGrab`, moved to a pure `mantle.ts` that classifies a probe result.

## 4. Web swinging

### 4.1 Controls
- **Hold to swing** (R or right mouse): the game picks the anchor. Release lets go. Mouse look steers the arc.
- **Aimed web** (left click with the crosshair on a target) stays as the zip and point launch, as today.
- **Space while swinging**: let go with a jump boost (up and along the swing).
- **Dive** (Q, the charge key, held in the air): tuck and fall faster, building speed to convert into the next swing.
- **Web zip** (E or middle mouse, optional): pull to the closest perch ahead.

### 4.2 Automatic anchor choice
Pure `pickAnchor()` scores candidate hits from a fan of rays cast up and forward along the velocity and camera direction:
- height 8 to 30 m above the player, ahead of the player along velocity, alternating sides (left, then right) for a natural rhythm;
- prefers anchors that give a rope of 12 to 25 m and a swing bottom at least 2.5 m above the ground below the arc;
- trees and lamp posts count, as now. With nothing in range, hold does nothing (or a short zip if a wall is close). Open quads do not
  let you swing from the sky.
- Reuses the scan grid and the cast budget that already exist (one to two rays a frame), so no new perf cost.

### 4.3 Pendulum
- **Downswing pump**: extra gravity on the downswing (about 1.3x) and normal on the upswing, so each swing builds speed without a
  motor.
- **Tangential steering**: steering pushes along the arc, not in world space, so A and D swing wide instead of dragging sideways.
- **Soft cap**: replace the hard 40 m/s cap with quadratic air drag that starts to bite near 30 m/s. Peak near 45 m/s with a chain
  of good releases.
- **Release window**: letting go while past the bottom and rising (velocity pitched up 10 to 45 degrees) gives a perfect release
  boost (about 1.25x and a lift) with a short flash on the HUD. Elsewhere 1.0x.
- **Ground clearance**: if the arc bottom would hit the ground, the rope reels in harder rather than dragging the feet.
- **Wall contact**: hitting a wall mid swing starts a wall run up or along it instead of stopping dead.

### 4.4 Camera for swinging
A camera rig (new `src/player/cameraRig.ts`, pure, then used by `placeCamera`):
- **FOV by state**, all eased with the existing critically damped spring:
  - base 70 degrees;
  - swing: plus up to 18 degrees with speed, peaking at the bottom of the arc;
  - release kick: plus 6 degrees that fades over 0.4 s, bigger on a perfect release;
  - dive: plus up to 22 degrees with fall speed;
  - total ceiling stays at 100 (today's `maxTotalDeg`).
- **Spring arm**: the camera position lags the body with a spring (stiffer at low speed), looks ahead along velocity, and pulls back
  from 3 m to about 5.5 m at full swing speed. A dolly share holds the player's size in frame as FOV widens.
- **Roll**: a small roll toward the anchor side (up to 4 degrees) during the swing, back to level on release.
- **Height**: during a dive the camera rises above and pitches down. On a swing it sits slightly below the player at the bottom of
  the arc and above at the top.
- **Optional speed lines** in the existing post process pass above about 30 m/s (one full screen pass, off in low quality).
- A setting to reduce camera motion (roll and kick off), for anyone who gets motion sick.

## 5. Driving

### 5.1 Car model
New pure `src/vehicles/carPhysics.ts`: a 2D bicycle model stepped at 120 Hz with 2 to 4 substeps.

- **State**: position, heading, forward and side speed, yaw rate, engine rpm, gear.
- **Tires**: front and rear axle slip angles. Lateral force uses a simplified tire curve (linear to a peak around 8 degrees of slip,
  then falls off to a sliding value of about 0.7 of peak). Grip comes from a friction circle, so braking or full throttle leaves less
  grip for cornering.
- **Weight transfer**: braking moves load to the front (more front grip, a looser rear), throttle moves it to the rear. This is what
  makes lift off and trail brake turn-in work.
- **Handbrake** (Space): locks the rear, rear grip drops to the sliding value, so the tail comes out. Countersteer and throttle hold
  the drift. Power oversteer is possible with throttle in a slow corner.
- **Steering**: input eases in, and the max steer angle shrinks with speed (about 35 degrees parked, about 6 at top speed). Light
  self aligning assist that pulls the wheels toward the travel direction during a slide, so drifts are catchable on a keyboard.
- **Engine**: torque curve, 5 automatic gears, aero drag plus rolling resistance. Same 90 mph top speed, about 0 to 60 mph in 6 s.
  Rpm and gear drive the engine sound pitch.
- **Surfaces**: grip multiplier by ground type (road 1.0, grass 0.6, snow 0.45 when weather is snowing). Road and path data already
  exist.
- **Collisions**: two collision circles (front and rear) instead of one. Impact on a wall removes the speed along the normal (with a
  small bounce) and keeps the speed along the wall, scaled by angle. A glancing hit scrapes, a head on hit stops.
- The bike and scooter keep today's simple model, with a smaller grip curve pass later if wanted.

### 5.2 Visuals and feedback
- **Body roll and pitch**: spring damped from lateral and forward acceleration, a few degrees at most. Front wheels show the steer
  angle, wheels spin with speed.
- **Skid marks**: new `src/vehicles/skidMarks.ts` system. When a tire's slip (angle or ratio) passes a threshold, it lays a strip
  segment at the contact patch on the ground height plus 2 cm. One mesh with a ring buffer of about 2,000 quads and a dynamic vertex
  buffer, so it is one draw call total. Marks fade with age (alpha in vertex colors), the oldest are overwritten. Darker on road, a
  brown churn on grass.
- **Tire smoke**: one capped particle system on the rear wheels while sliding fast (soft cap of about 200 particles, off in low
  quality).
- **Audio**: tire squeal whose volume and pitch follow slip, scrape on wall contact.
- **Camera**: chase spring that swings toward the slide direction in a drift, look ahead in turns, FOV by speed (already there via
  `chaseView`), a little shake over 30 m/s.
- **Multiplayer**: add a slip byte to the net ride state so other players see our skid marks and smoke.

### 5.3 Comedy hooks (cheap, on theme)
- A drift score popup ("+340 ACADEMIC PROBATION DRIFT") that grows with angle times speed times time, with silly campus titles.
- Hubcaps that pop off on hard hits and roll away. No damage beyond that, nothing that hurts anyone.

## 6. Other gameplay improvements (ranked by value for effort)

1. **Fixed step physics** (section 2). Needed for everything above, and it removes frame rate dependent feel.
2. **Dev tuning panel** for all movement numbers, with a copy to config button.
3. **Third person camera**: shoulder offset with a swap key, smoothed wall pull in (no snap), auto recenter behind a ride.
4. **Traversal challenges**: swing races between landmarks, drift trials in stadium parking lots, a parkour line across the
   Commons. Builds on `soloModes.ts` (the speedrun already has timers and routes).
5. **Input replay tests**: record inputs plus the start state and assert where you end up. Catches feel regressions without a GPU and
   feeds the planned overnight playtester.
6. **Landing and impact juice**: dust, camera shake, footstep sounds by surface.
7. **Gamepad support** for driving and swinging (analog steer and throttle matter a lot for drifting). Laptops can still pair a pad.
8. **Keybind remapping** in settings, now that the key list is growing.
9. **Split `walker.ts`** into `locomotion.ts`, `swing.ts`, `rideControl.ts` and `cameraRig.ts`, which this plan does as it goes.

## 7. Tasks and acceptance tests

Each task is one commit. Do not start the next until the acceptance test passes. Every task ends with `npm test` and `npm run build`
green, and a feel check on the real laptop by you (frame rate and feel cannot be judged headless).

| # | Task | Acceptance |
| --- | --- | --- |
| M1 | Fixed 120 Hz step with interpolation for the walker and rides | Unit test: same inputs at 30, 60 and 144 fps end within 1 cm. No visible jitter on the laptop |
| M2 | Dev tuning panel bound to movement config | Changing a slider changes feel live. Not in the production bundle |
| M3 | Run by default, walk toggle, separate accel, decel and turn rates | Tests on the pure step: 0 to run in under 0.12 s, reverse in under 0.15 s. Laptop feel check |
| M4 | Variable jump, gravity curve, apex hang, terminal velocity, momentum in air | Tests: tap and hold heights, fall speed capped. Feel check |
| M5 | Crouch slide with slope, slide hop | Tests on slope gain and loss. Feel check |
| M6 | Auto mantle and vault | Test on `classifyLedge`. Walk into benches and low walls on the Commons and vault without stopping |
| M7 | Camera rig: spring arm, shoulder offset, smooth pull in | No snap through walls in Kirkland quad. Reduce motion setting works |
| M8 | Automatic swing anchors | Test on `pickAnchor` with fixture hits. Holding swing on West End chains 10 swings with no aiming |
| M9 | Pendulum v2: pump, tangential steer, soft cap, release window, jump off, dive | Tests for energy gain per swing and release boost. Feel check |
| M10 | Swing camera: FOV by state, roll, look ahead, speed lines | Tests on the FOV curve. Feel check, and the swing reads as fast on video |
| M11 | Car physics model | Tests: top speed, 0 to 60, stopping distance, steady state turn radius, handbrake turn produces a slide. Drive around the stadium |
| M12 | Body roll, wheel steer and spin, car chase camera v2 | Feel check |
| M13 | Skid marks and tire smoke | Still under 500 draw calls on F3 with marks everywhere. Marks fade and never z fight |
| M14 | Tire and scrape audio, drift score popup, net slip byte | Two browsers see each other's skid marks |

Suggested order: M1, M2, then on foot (M3 to M7), then swinging (M8 to M10), then the car (M11 to M14). The car work does not depend
on on foot or swinging, so it can be swapped earlier if you want it first.

## 8. Budget impact

- Draw calls: plus 1 (skid mesh) and plus 1 (smoke). Speed lines reuse the existing post process pipeline.
- Triangles: plus about 4,000 at most (skid ring buffer).
- CPU: 120 Hz stepping runs at most 2 to 3 player steps a frame at 60 fps. The anchor scan keeps today's ray budget.
- No new dependencies. Babylon already includes the particle system and dynamic meshes.

## 9. Decisions needed before building

1. **Default pace**: run by default with a walk toggle (recommended), or keep walk by default?
2. **Swing controls**: hold for automatic anchors with aimed webs kept for zips (recommended), or keep aiming every web?
3. **Car realism**: light sim as described (recommended), or stay arcade and only add the drift feel and skid marks?
4. **Key changes**: crouch on C conflicts with hold C binocular zoom and fly down. Ctrl is out: Ctrl+W closes the browser tab. Built
   so far: dive is the charge key (Q) held in the air, since charge only works on the ground. Crouch for M5 is still open (X today).
5. **Order**: start with M1 to M2 then on foot, or jump to the car first?
6. **PRD**: these change on foot speeds and controls in the PRD. Update `docs/PRD.md` and `docs/decisions.md` as each task lands?

## 10. Status and handoff

Done on this branch (Opus): M1 (at 60 Hz, see below), M8, M9, M11, M13 (skid marks in `src/vehicles/skidMarks.ts`, tire smoke in
`src/vehicles/tireSmoke.ts`), the net slip part of M14 (a car's front and rear skid ride in the pose's slide and glide bits, so the
server is unchanged), and a round speedometer (`src/ui/speedometer.ts`). Left: M2 to M7, M10, M12, the audio and drift score of M14. Each still needs its laptop feel check.

What the remaining tasks can build on:

| Hook | Where | Use it for |
| --- | --- | --- |
| `CONFIG.physics` (`hz`, `maxSteps`, `snapDist`) | `src/core/config.ts` | M3 to M6 run inside `Walker.step(h)`, never per frame. Anything that moves the body belongs there |
| `walker.physicsMs`, `walker.physicsSteps` | `src/player/walker.ts` | Already on F3 as "player physics" |
| `walker.webRelease` (`age` s, `perfect`) | walker | M10 release FOV kick and the perfect release flash |
| `walker.diving`, `walker.funState` | walker | M10 dive FOV and camera height |
| `CONFIG.funMode.swing` (pump, drag, perfect, dive, `auto`) | config | Tuning panel (M2) |
| `walker.carState` (`vLong`, `vLat`, `yawRate`, `steer`, `gear`, `rpm`, `ax`, `ay`, `slipF`, `slipR`, `skidF`, `skidR`) | `src/vehicles/carPhysics.ts` | M12 body roll (`ay`) and pitch (`ax`), M13 marks and smoke (`skidF`, `skidR` per axle, 0 to 1), M14 squeal and engine pitch (`rpm`) |
| `CONFIG.carPhysics` | config | Tuning panel (M2) |
| `walker.steer` | walker | Car front wheel angle, -1 to 1 at full lock |

Measured in headless Chrome on the dev server's Radeon 680M (Vulkan), sprinting from spawn, player update per frame:
`main` 6.5 ms, this branch at 60 Hz 7.2 ms, at 120 Hz 13.2 ms (frames 20, 21 and 29 ms). Hence `CONFIG.physics.hz` is 60, not the
120 in section 2. Most of that time is collision against the building north of spawn; it predates this branch and is worth a look.
On campus: R swing chained anchors with no aiming; the car reached 16 m/s in 3 s and a handbrake flick at 16 m/s slid the tail out.

Notes:
- Babylon's `moveWithCollisions` reads the cached world matrix. Inside the walker always move through `collide(d)`, which refreshes it.
- The body is drawn one physics step behind (blended). Tests that measure motion in a single frame must allow for that.
- The car still collides as one circle (radius 1.1); the two circle collider from section 5.1 is not done.
- Keys: never Ctrl (Ctrl+W closes the tab). Dive is the charge key held in the air.
