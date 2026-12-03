// All tunable numbers live here. Units: meters, seconds. Start values, tune by playtesting.
export const CONFIG = {
  student: { walk: 2.0, sprint: 5.5, jumpHeight: 0.9, stepHeight: 0.35, slopeLimitDeg: 40, radius: 0.35, height: 1.75, eyeHeight: 1.65, gravity: 20, accel: 40 },
  scooter: { maxSpeed: 8, accel: 5, brake: 10, curbBump: 0.15 },
  squirrel: { run: 7, jumpHeight: 1.5, jumpDist: 3, climbSpeed: 3, eyeHeight: 0.25 },
  drone: { maxSpeed: 14, verticalSpeed: 5, maxAltitude: 120, radius: 0.4 },
  camera: { distance: { student: 3.0, squirrel: 1.8, scooter: 4.5, drone: 6.0 }, pitchMinDeg: -60, pitchMaxDeg: 70, fovThirdDeg: 70, fovFirstDeg: 80, blendSec: 0.2, sensitivity: 0.0025 },
  time: { dayLengthMinutes: 24, startHour: 16 },
  streaming: { loadRadiusChunks: 3, unloadRadiusChunks: 4, maxLoadsPerFrame: 2 },
  ui: { discoverRadiusM: 15, discoverCheckSec: 0.25, toastSec: 4, fadeSec: 0.4, sensitivityRange: [0.2, 3], volumeRange: [0, 1] },
  save: { key: "vandy-game-save-v1", intervalSec: 30 },
} as const;
