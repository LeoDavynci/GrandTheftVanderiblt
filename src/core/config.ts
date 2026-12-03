// All tunable numbers live here. Units: meters, seconds. Start values, tune by playtesting.
export const CONFIG = {
  student: { walk: 2.0, sprint: 5.5, jumpHeight: 0.9, stepHeight: 0.35, slopeLimitDeg: 40, radius: 0.35, height: 1.75, eyeHeight: 1.65, gravity: 20, accel: 40 },
  // Parkour and air feel, values borrowed from the reference game's tuning (meters, seconds).
  moves: { coyoteSec: 0.1, jumpBufferSec: 0.13, airAccel: 18, ledgeReach: 2.15, ledgeMin: 0.7, hangDrop: 1.8, ledgeInset: 0.25, climbSec: 0.55, shimmySpeed: 1.2, regrabSec: 0.4, wallProbe: 0.7, slideSec: 0.9, slideBoost: 1.5, slideMinSpeed: 4, groundGraceM: 0.01 },
  lighting: { shadowMapSize: 2048, shadowHalfExtent: 80, sunDistance: 300, shadowBias: 0.0006, normalBias: 0.02, groundColor: [0.28, 0.26, 0.22] as const, fogStart: 0.38, fogEnd: 1 }, // fog start and end are fractions of the stream radius
  facade: {
    bayWidth: 3.6, floorHeight: 4, texSize: 512, tileBays: 2, litFraction: 0.55, minFloor: 2.8, maxFloor: 6,
    gableMinRect: 0.8, ridgeFrac: 0.3, ridgeMax: 4.5, ridgeMinHeight: 3, // gable only when the footprint is box-like and the wall is tall enough
    roofSlate: [0.27, 0.29, 0.33, 1] as const, roofFlat: [0.4, 0.4, 0.39, 1] as const,
    // base, mortar or panel line, trim, glass
    palette: {
      brick_red: { base: [0.58, 0.27, 0.2], line: [0.72, 0.68, 0.6] },
      brick_red_dark: { base: [0.42, 0.18, 0.14], line: [0.6, 0.56, 0.5] },
      concrete: { base: [0.66, 0.65, 0.62], line: [0.5, 0.5, 0.48] },
      limestone: { base: [0.82, 0.76, 0.62], line: [0.68, 0.62, 0.5] },
      trim: { white: [0.93, 0.92, 0.88], stone: [0.8, 0.74, 0.62], glass: [0.3, 0.33, 0.36] },
      glassDay: [0.35, 0.48, 0.6],
    },
  },
  landmarkParts: {
    stone: [0.82, 0.77, 0.66, 1] as const, copper: [0.42, 0.56, 0.5, 1] as const, brick: [0.45, 0.2, 0.15, 1] as const, mechGray: [0.5, 0.5, 0.5, 1] as const, white: [0.94, 0.93, 0.9, 1] as const, slate: [0.25, 0.27, 0.3, 1] as const,
    plinthH: 1.5, bandH: 0.25, bandOut: 0.07, merlon: { w: 0.5, h: 0.5, pitch: 0.9, band: 0.35 },
    tower: { size: 5, minShaft: 14, cap: 4.5, faceSize: 2.6, bandEvery: 4 },
    colonnade: { radius: 0.45, spacing: 3.5, depth: 2.4, stylobate: 1.0, maxHeight: 9, entablature: 0.9, pediment: 0.2 },
    dome: { maxRadius: 7, drum: 3 },
    mech: { areaPer: 500, min: 2, max: 4 },
    chimney: { size: 0.8, rise: 1.5 },
  },
  ground: {
    grassTile: 8, speckleTile: 3, texSize: 256, patchScale: 0.045, // meters per texture tile, noise frequency for big grass patches
    grassBlades: 1800, speckles: 2200,
  },
  sky: { domeRadius: 3000, sunDiscPower: 900, sunHaloPower: 10, sunHaloStrength: 0.3 },
  lamps: { spacing: 28, kinds: ["sidewalk"] as readonly string[], sideGap: 0.6, height: 4.2, lodFar: [90, 200], glow: [1, 0.85, 0.5] as const },
  clouds: { scale: 1.6, wind: [0.006, 0.0025] as const, coverage: 0.5, softness: 0.28, horizonFade: [0.02, 0.28] as const, nightOpacity: 0.06, sunsetTint: 0.6 },
  postProcess: { enabled: true, fxaa: true, bloom: { threshold: 0.95, weight: 0.25, kernel: 48, scale: 0.5 }, exposure: 1.1, contrast: 1.05, vignette: { weight: 1.5, stretch: 0.4 }, warmGrade: { enabled: true, globalHue: 30, globalDensity: 8, globalSaturation: 6 } },
  streetProps: {
    seed: 4417, hedgeSpacing: 4.5, hedgeGap: 0.9, hedgeKeep: 0.4, hedgeReach: 7, flowerKeep: 0.05, flowerReach: 3.5,
    binSpacing: 70, rackSpacing: 110, bollardSpacing: 5, sideGap: 0.7, pathMargin: 0.4, maxInstances: 3000,
    lodFar: [70, 150] as readonly number[], hedgeSize: [1.8, 0.8, 0.9] as const, flowerSize: [1.1, 0.25, 0.7] as const,
    binSize: [0.5, 0.9, 0.5] as const, bollardSize: [0.16, 0.85, 0.16] as const, rackSize: [0.8, 0.8, 0.8] as const,
  },
  // Extra landmark parts (src/world/buildingParts2.ts): P01 stair, P03 porch, P21 mansard, P22 bell tower, P23 Gothic tower.
  landmarkParts2: {
    stair: { rise: 0.16, tread: 0.3, maxRise: 2, minWidth: 2.6, maxWidth: 6, landing: 2, cheekW: 0.5, cheekTop: 0.9 },
    porch: { width: 2.4, depth: 1.6, deckH: 0.45, steps: 3, post: 0.12, roofH: 2.6, roofT: 0.12 },
    mansard: { lowerH: 2.4, lowerAngleDeg: 70, upperRun: 1.6, upperH: 0.9, dormerEvery: 3.5, dormerSize: 1.2, minTopHalf: 0.8, dormerCap: 0.9 },
    bell: { size: 3.2, shaft: 12, ventGrid: 4, ventSize: 0.4, ventPitch: 0.6, spire: 6 },
    gothic: { size: 4, shaft: 20, bandAt: 0.75, bandH: 0.5, slotW: 0.6, slotH: 2.2, cap: 7 },
    tan: [0.72, 0.6, 0.42, 1] as const, dark: [0.12, 0.12, 0.14, 1] as const,
  },
  trees: { coniferAspect: 6, coniferMinHeight: 7, autumnFrac: 0.07, lightFrac: 0.1, darkFrac: 0.1 }, // conifer when height/crownRadius and height pass these; color variant fractions
  // Window architecture per building family (src/world/facade.ts). Sizes in meters inside one bay by one floor cell.
  facadeStyles: {
    byFamily: { F1: "gothic", F5: "gothic", F11: "gothic", F2: "arch", F7: "house", F3: "ribbon", F4: "ribbon", F6: "ribbon" } as Readonly<Record<string, string>>,
    window: {
      punched: { w: 1.3, h: 1.9, sill: 0.9 }, gothic: { w: 1.3, h: 2.5, sill: 0.8 }, arch: { w: 1.4, h: 2.5, sill: 0.7 },
      house: { w: 0.95, h: 1.6, sill: 0.9 }, ribbon: { w: 3.0, h: 1.4, sill: 1.1 },
    },
    shutter: [0.2, 0.3, 0.24] as const, spandrel: [0.36, 0.4, 0.42] as const, tracery: 0.42, // tracery is the fraction of window height where the transom sits
  },
  ambient: {
    radius: 60, treeSearch: 25, seed: 1851, // everything lives within radius of the player
    squirrelCount: 12, speed: 1.2, fleeSpeed: 5.5, freezeDist: 6, boltDist: 2.5, trunkReach: 0.4, climbSpeed: 2.5, climbMax: 3.5,
    respawnMin: 3, respawnMax: 8, spawnMin: 20, spawnMax: 55, leash: 70, idleMin: 1, idleMax: 3, forageMin: 1, forageMax: 3, noTreeFleeSec: 2,
    hopHz: 6, hopHeight: 0.08, squirrelScale: 1,
    birdCount: 20, radiusMin: 25, radiusMax: 70, speedMin: 0.1, speedMax: 0.25, altMin: 35, altMax: 65, flapHz: 3, minElevDeg: 3, birdSize: 1.2,
    leafCount: 40, leafRadius: 30, fallSpeed: 0.7, sway: 0.6, leafSize: 0.12,
  },
  // Procedural student avatar and ride models. Angles in radians, swing is positive forward.
  avatar: {
    strideM: 1.5, walkSwing: 0.6, runSwing: 1.0, armScale: 0.8, leanRun: 0.2, stepBob: 0.03, breathHz: 0.3, breathAmp: 0.008,
    yawRate: 14, turnMinSpeed: 0.3, vyRef: 6, airArm: 1.0, airArmRise: 1.2, airArmOut: 0.5, airLeg: 0.5,
    slideDrop: 0.45, slideLean: -0.5, slideLeg: 1.2, slideArm: -0.6, hangArm: 2.9, climbArm: 2.4, climbSwing: 0.5, hangSway: 0.1,
    ride: {
      bike: { lean: 0.3, arm: 0.8, legL: 0.5, legR: 0.5, pedal: 0.4, shiftZ: -0.15, drop: -0.08 },
      scooter: { lean: 0.2, arm: 0.8, legL: 0.1, legR: -0.35, pedal: 0, shiftZ: -0.15, drop: 0.14 },
    },
  },
  rideModel: {
    scooter: { wheelR: 0.1, frontZ: 0.5, rearZ: -0.5, deckY: 0.12, barY: 1.0, barZ: 0.45 },
    bike: { wheelR: 0.34, frontZ: 0.7, rearZ: -0.55, seatY: 0.8, seatZ: -0.15, barY: 0.98, barZ: 0.56 },
  },
  pathStyle: {
    markY: 0.08, crosswalkY: 0.14, // lines sit 2 cm over the road; zebra bars clear the footway ribbons that end on the centerline
    marks: { edgeMinWidth: 5, centerMinWidth: 6, laneMinWidth: 12, edgeInset: 0.45, dash: 3, gap: 6, edgeLen: 3, clear: 0.5, zebraDepth: 3 },
    lineWidth: 0.12,
    yellow: [0.9, 0.72, 0.15] as const, white: [0.9, 0.9, 0.88] as const,
    zebra: { bar: 0.5, pitch: 1, depth: 3, margin: 0.8 },
    cross: { minRoad: 5, maxCos: 0.6, tol: 1, dedupe: 5 }, // maxCos: reject footways that run along the road
    road: { edgeInset: 0.5, edgeMul: 0.8, wornHalf: 0.9, wornMul: 1.15, step: 6, tint: 0.12 },
    sidewalk: { edgeInset: 0.12, edgeMul: 0.86, joint: 2, jointHalf: 0.03, jointMul: 0.72, tint: 0.04 },
    steps: { joint: 0.32, jointHalf: 0.03, jointMul: 0.6 }, // treads as dark nosing lines, not real risers
  },
  // Ground-level entrance parts (src/world/buildingParts3.ts): doors, P32 canopy, P33 loading dock, P36 steeple.
  entrances: {
    door: { w: 1.8, h: 2.6, proud: 0.1, surround: 0.35, lintel: 0.4, houseW: 1.0, houseH: 2.1, houseOffset: 0.2, minWallH: 2.8 },
    canopy: { depth: 2.5, overhang: 0.8, thick: 0.14, clear: 3.1, post: 0.14, minWallH: 3.6 },
    dock: { bayW: 3.2, bayH: 3.0, platformH: 1.1, platformDepth: 1.2, bumper: 0.25, minWallH: 4.2, sideOffset: 0.25 },
    steeple: { minH: 3, maxH: 8, hFrac: 0.4, maxRadius: 1.5, radiusFrac: 0.3, drumFrac: 0.35, seg: 8 },
    wood: [0.36, 0.22, 0.12, 1] as const, glass: [0.45, 0.62, 0.7, 1] as const, steel: [0.22, 0.24, 0.27, 1] as const,
    houseDoor: [0.5, 0.18, 0.15, 1] as const, rollDoor: [0.62, 0.64, 0.66, 1] as const, bumper: [0.08, 0.08, 0.08, 1] as const,
    slab: [0.62, 0.6, 0.56, 1] as const, cap: [0.3, 0.42, 0.38, 1] as const,
  },
  // Terrain look: normalY above grassNy is pure grass, below rockNy full rock. Dirt noise above dirtThreshold ramps in worn bare patches. Tints are target colors.
  terrainLook: { grassNy: 0.94, rockNy: 0.78, rockColor: [0.46, 0.4, 0.32] as const, dirtScale: 0.11, dirtThreshold: 0.68, dirtMax: 0.75, dirtColor: [0.5, 0.39, 0.27] as const, detailTile: 1.4, detailBlend: 0.45 },
  // Shadows: cascades false falls back to the single follow-player map. Blob is the soft contact shadow under the player.
  shadowFx: { cascades: true, cascadeCount: 2, cascadeMapSize: 1024, cascadeDistance: 200, cascadeLambda: 0.6, cascadeBias: 0.0004, cascadeNormalBias: 0.03, blobRadius: 0.75, blobAlpha: 0.4 },
  crowd: {
    count: 60, seed: 4242, range: 80, recycleRange: 92, spawnMin: 25, nearLod: 35, // meters from the player
    speedMin: 1.2, speedMax: 1.6, heightVar: 0.07, hipY: 0.8, legX: 0.09, torsoH: 0.6, farWidth: 1.3, // far LOD stretches the torso box to the full height
    polyRadius: 130, polyRefreshSec: 2, joinDist: 6, sidewalkKinds: ["sidewalk"] as readonly string[],
    sepRadius: 0.9, sepStrength: 1.2, offsetMax: 1.4, offsetRate: 4, // separation push and its smoothing, meters and 1/s
    sidestep: { radius: 7, minSpeed: 3.5, offset: 1.6 }, // step aside when the player or a ride comes at speed
    chat: { dist: 2.2, chancePerSec: 0.25, minSec: 4, maxSec: 9, cooldownSec: 15 },
    shirts: [[0.8, 0.25, 0.2], [0.25, 0.45, 0.8], [0.9, 0.8, 0.25], [0.3, 0.65, 0.4], [0.85, 0.85, 0.85], [0.55, 0.3, 0.7], [0.15, 0.15, 0.18], [0.9, 0.5, 0.2]] as const,
    pants: [[0.2, 0.23, 0.32], [0.12, 0.12, 0.14], [0.45, 0.38, 0.28], [0.55, 0.58, 0.65]] as const,
    skins: [[1.0, 0.85, 0.72], [0.95, 0.72, 0.55], [0.78, 0.55, 0.38], [0.55, 0.37, 0.25], [0.38, 0.25, 0.17]] as const,
  },
  grass: {
    seed: 7715, radius: 25, cell: 0.65, keep: 0.9, flowerChance: 0.05, maxTufts: 6000, maxFlowers: 500, fadeBand: 6,
    heightMin: 0.1, heightMax: 0.2, widthMin: 0.07, widthMax: 0.12, flowerSize: 0.05, flowerHeight: 0.15,
    rebuildDist: 1.5, pathMargin: 0.3, windAmp: 0.22, windSpeed: 1.6,
  },
  fog: { start: 160, end: 420 }, // ends inside the streamed radius (3 chunks, 384 m) so the world edge never shows
  modes: { checkpointRadiusM: 8, targetsHintM: 400 },
  snow: { durationSec: 60, npcCount: 12, npcSpeed: 1.4, npcTurn: 1.2, npcHitRadius: 0.9, stunSec: 1.5, ringMin: 12, ringMax: 45, leash: 70, ballSpeed: 18, ballGravity: 9, ballRadius: 0.12, cooldownSec: 0.35, maxBalls: 12, ballLifeSec: 4 },
  scooter: { maxSpeed: 8, accel: 5, brake: 10, curbBump: 0.15, turnRate: 1.9, hopHeight: 0.5, drag: 1.5 },
  bike: { maxSpeed: 10, accel: 3.5, brake: 8, turnRate: 1.5, hopHeight: 0.3, drag: 1 },
  // Parked rides, meters east and north of the spawn point. Press E nearby to mount, E again to hop off.
  rides: { mountRange: 2, dismountSide: 1.2, racks: [
    { kind: "scooter", dx: 6, dz: 0 }, { kind: "scooter", dx: 7.2, dz: 0 }, { kind: "scooter", dx: 8.4, dz: 0 },
    { kind: "bike", dx: -6, dz: 0 }, { kind: "bike", dx: -7.2, dz: 0 }, { kind: "bike", dx: -8.4, dz: 0 },
  ] as ReadonlyArray<{ kind: "scooter" | "bike"; dx: number; dz: number }> },
  squirrel: { run: 7, jumpHeight: 1.5, jumpDist: 3, climbSpeed: 3, eyeHeight: 0.25 },
  drone: { maxSpeed: 14, boost: 2.5, verticalSpeed: 5, accel: 20, minAltitude: 1.5, maxAltitude: 120, range: 300, spawnAhead: 2, radius: 0.4 }, // range: max meters from the player, inside the streamed radius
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
    colors: { lawn: [0.3, 0.52, 0.24], plaza: [0.72, 0.66, 0.55], road: [0.12, 0.12, 0.14], sidewalk: [0.78, 0.78, 0.76], steps: [0.6, 0.6, 0.58], curb: [0.5, 0.5, 0.5] } as Record<string, readonly [number, number, number]>,
  },
  terrain: { manifest: "/world/terrain.json", color: [0.3, 0.5, 0.25], buildingSkirt: 4 },
  save: { key: "vandy-game-save-v1", intervalSec: 30 },
  props: { nearRadius: 70, cosHalf: 0.4, refillSec: 0.25, treeLodFar: [120, 260, 380], benchLodFar: [60, 150] } // last far distances stay under streaming.loadRadiusChunks * 128 m so props never draw over unloaded ground,
} as const;
