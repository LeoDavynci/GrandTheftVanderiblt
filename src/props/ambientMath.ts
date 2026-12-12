// Pure math for ambient life: squirrel state machine, bird orbits, falling leaves. Axes: +x east, +z north, yaw 0 faces north.
export type Rng = () => number;

/** Small seeded generator so tests and spawns are deterministic. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TreeLite { x: number; z: number; height: number; crownRadius: number; genus?: string; color?: readonly [number, number, number] }
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const hash = (i: number, k: number): number => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export const nearbyTrees = (trees: readonly TreeLite[], x: number, z: number, r: number): TreeLite[] =>
  trees.filter((t) => Math.hypot(t.x - x, t.z - z) <= r);

export function nearestTree(trees: readonly TreeLite[], x: number, z: number, maxDist: number): TreeLite | null {
  let best: TreeLite | null = null, bd = maxDist;
  for (const t of trees) { const d = Math.hypot(t.x - x, t.z - z); if (d <= bd) { bd = d; best = t; } }
  return best;
}

export function ringPoint(cx: number, cz: number, min: number, max: number, rng: Rng): { x: number; z: number } {
  const a = rng() * Math.PI * 2, r = lerp(min, max, rng());
  return { x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r };
}

export type SquirrelState = "idle" | "forage" | "flee" | "climb" | "gone";
export interface Squirrel {
  state: SquirrelState; t: number; x: number; z: number; heading: number; climbY: number;
  hasTree: boolean; treeX: number; treeZ: number;
}
export interface SquirrelParams {
  speed: number; fleeSpeed: number; freezeDist: number; boltDist: number; trunkReach: number;
  climbSpeed: number; climbMax: number; respawnMin: number; respawnMax: number; spawnMin: number; spawnMax: number;
  leash: number; idleMin: number; idleMax: number; forageMin: number; forageMax: number; noTreeFleeSec: number;
}
/** blocked is true inside a building: squirrels never spawn, forage or flee into one. */
export interface SquirrelCtx { px: number; pz: number; findTree: (x: number, z: number) => TreeLite | null; rng: Rng; blocked?: (x: number, z: number) => boolean }

export const newSquirrel = (rng: Rng): Squirrel =>
  ({ state: "gone", t: rng() * 2, x: 0, z: 0, heading: 0, climbY: 0, hasTree: false, treeX: 0, treeZ: 0 });

/** One tick. Idle and forage freeze when the player is near, bolt for the nearest tree when very near, climb a bit, vanish, respawn out of sight. */
export function stepSquirrel(s: Squirrel, dt: number, c: SquirrelCtx, P: SquirrelParams): Squirrel {
  const range = (a: number, b: number): number => lerp(a, b, c.rng());
  const dP = Math.hypot(s.x - c.px, s.z - c.pz);
  const respawn = (): Squirrel => {
    let p = ringPoint(c.px, c.pz, P.spawnMin, P.spawnMax, c.rng);
    for (let k = 0; k < 8 && c.blocked?.(p.x, p.z); k++) p = ringPoint(c.px, c.pz, P.spawnMin, P.spawnMax, c.rng);
    return { ...s, state: "idle", t: range(P.idleMin, P.idleMax), x: p.x, z: p.z, heading: c.rng() * Math.PI * 2, climbY: 0, hasTree: false };
  };
  if (s.state === "gone") return s.t - dt <= 0 ? respawn() : { ...s, t: s.t - dt };
  if (dP > P.leash) return respawn();
  if (s.state === "idle" || s.state === "forage") {
    if (dP < P.boltDist) return boltFrom(s, c.px, c.pz, c.findTree(s.x, s.z), P);
    if (dP < P.freezeDist) return s; // freeze, staring at the player
    const t = s.t - dt;
    if (s.state === "idle") return t <= 0 ? { ...s, state: "forage", t: range(P.forageMin, P.forageMax), heading: c.rng() * Math.PI * 2 } : { ...s, t };
    const moved = { ...s, t, x: s.x + Math.sin(s.heading) * P.speed * dt, z: s.z + Math.cos(s.heading) * P.speed * dt };
    if (c.blocked?.(moved.x, moved.z)) return { ...s, state: "idle", t: range(P.idleMin, P.idleMax) }; // stop at a wall
    return t <= 0 ? { ...moved, state: "idle", t: range(P.idleMin, P.idleMax) } : moved;
  }
  if (s.state === "flee") {
    const step = P.fleeSpeed * dt;
    if (!s.hasTree) {
      const t = s.t - dt;
      const moved = { ...s, t, x: s.x + Math.sin(s.heading) * step, z: s.z + Math.cos(s.heading) * step };
      if (c.blocked?.(moved.x, moved.z)) return { ...s, state: "gone", t: range(P.respawnMin, P.respawnMax) }; // ducks out of sight at a wall
      return t <= 0 ? { ...moved, state: "gone", t: range(P.respawnMin, P.respawnMax) } : moved;
    }
    const dx = s.treeX - s.x, dz = s.treeZ - s.z, d = Math.hypot(dx, dz);
    if (d <= P.trunkReach + step) return { ...s, state: "climb", climbY: 0, heading: Math.atan2(dx, dz) };
    const nx = s.x + (dx / d) * step, nz = s.z + (dz / d) * step;
    if (c.blocked?.(nx, nz)) return { ...s, hasTree: false, heading: Math.atan2(s.x - c.px, s.z - c.pz), t: P.noTreeFleeSec };
    return { ...s, heading: Math.atan2(dx, dz), x: nx, z: nz };
  }
  const climbY = s.climbY + P.climbSpeed * dt; // climb
  return climbY >= P.climbMax ? { ...s, state: "gone", climbY: 0, t: range(P.respawnMin, P.respawnMax) } : { ...s, climbY };
}

/** Run for the tree, or straight away from (fx, fz) with no tree in reach. */
export function boltFrom(s: Squirrel, fx: number, fz: number, tree: TreeLite | null, P: Pick<SquirrelParams, "noTreeFleeSec">): Squirrel {
  return tree
    ? { ...s, state: "flee", hasTree: true, treeX: tree.x, treeZ: tree.z, heading: Math.atan2(tree.x - s.x, tree.z - s.z) }
    : { ...s, state: "flee", hasTree: false, heading: Math.atan2(s.x - fx, s.z - fz), t: P.noTreeFleeSec };
}

export interface BirdParams {
  radiusMin: number; radiusMax: number; speedMin: number; speedMax: number; altMin: number; altMax: number; flapHz: number; minElevDeg: number;
}
export interface BirdPose { x: number; y: number; z: number; yaw: number; flap: number }

/** Bird i of n circling (cx, cz) at time t. flap is a wing height scale from -0.6 (down) to 1 (up). */
export function birdPose(i: number, t: number, cx: number, cz: number, P: BirdParams): BirdPose {
  const r = lerp(P.radiusMin, P.radiusMax, hash(i, 1)), w = lerp(P.speedMin, P.speedMax, hash(i, 2));
  const a = hash(i, 3) * Math.PI * 2 + w * t;
  const wing = Math.sin(t * P.flapHz * Math.PI * 2 + hash(i, 4) * 6.28);
  return {
    x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r,
    y: lerp(P.altMin, P.altMax, hash(i, 5)) + Math.sin(t * 0.3 + i) * 2,
    yaw: Math.atan2(-Math.sin(a), Math.cos(a)), // heading along the counter-clockwise tangent
    flap: 0.2 + 0.8 * wing,
  };
}

/** Birds fly only in daylight. */
export const birdsAbroad = (elevationDeg: number, P: BirdParams): boolean => elevationDeg > P.minElevDeg;

export interface Leaf { x: number; y: number; z: number; phase: number; color?: TreeLite["color"] }
export interface LeafParams { fallSpeed: number; sway: number }

/** New leaf in a tree's crown. startFrac 1 is the crown top, smaller starts lower (used to stagger the first batch). */
export function spawnLeaf(tree: TreeLite, baseY: number, rng: Rng, startFrac = 1): Leaf {
  const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * tree.crownRadius;
  return { x: tree.x + Math.cos(a) * r, z: tree.z + Math.sin(a) * r, y: baseY + tree.height * 0.8 * startFrac, phase: rng() * 6.28, color: tree.color };
}

/** Drift and fall. landed is true once the leaf reaches groundY. */
export function stepLeaf(l: Leaf, dt: number, groundY: number, P: LeafParams): { leaf: Leaf; landed: boolean } {
  const phase = l.phase + dt * 2.5, y = l.y - P.fallSpeed * dt;
  return {
    leaf: { ...l, x: l.x + Math.cos(phase) * P.sway * dt, z: l.z + Math.sin(phase * 1.3) * P.sway * dt, y, phase },
    landed: y <= groundY,
  };
}
