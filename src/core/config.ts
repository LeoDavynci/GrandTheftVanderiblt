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
  paths: {
    // Default widths in meters by highway tag, used when OSM has no width tag.
    widths: { motorway: 12, trunk: 10, primary: 9, secondary: 8, tertiary: 7, residential: 6, unclassified: 6, living_street: 5, service: 3.5, pedestrian: 4, footway: 2, path: 1.5, cycleway: 2, track: 3, steps: 2 } as Record<string, number>,
    defaultRoadWidth: 6,
    defaultPathWidth: 1.5,
    laneWidth: 3.2, // used when OSM gives lanes but no width
    // Heights above the base ground, meters. Ordered so layers never z-fight.
    heights: { lawn: 0.03, plaza: 0.04, road: 0.06, sidewalk: 0.12, steps: 0.13, curb: 0.16 },
    curbWidth: 0.25,
    maxMitre: 3, // mitre length cap as a multiple of half width, then the join is bevelled
    colors: { lawn: [0.3, 0.52, 0.24], plaza: [0.72, 0.66, 0.55], road: [0.2, 0.2, 0.22], sidewalk: [0.78, 0.78, 0.76], steps: [0.6, 0.6, 0.58], curb: [0.5, 0.5, 0.5] } as Record<string, readonly [number, number, number]>,
  },
  terrain: { manifest: "/world/terrain.json", color: [0.3, 0.5, 0.25], buildingSkirt: 4 },
  save: { key: "vandy-game-save-v1", intervalSec: 30 },
  props: { nearRadius: 70, cosHalf: 0.4, refillSec: 0.25, treeLodFar: [120, 260, 380], benchLodFar: [60, 150] } // last far distances stay under streaming.loadRadiusChunks * 128 m so props never draw over unloaded ground,
} as const;
