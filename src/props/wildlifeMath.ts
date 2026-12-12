// Pure math for the lawn rabbits and the birds of prey. Axes: +x east, +z north, yaw 0 faces north.
import { ringPoint, type Rng } from "./ambientMath";
import { pointInPolygon } from "./streetProps";

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const range = (rng: Rng, r: readonly [number, number]): number => lerp(r[0], r[1], rng());
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- Lawns ----------

export interface Lawn { pts: readonly [number, number][]; x0: number; z0: number; x1: number; z1: number }

export function makeLawns(polys: readonly (readonly [number, number][])[]): Lawn[] {
  return polys.filter((p) => p.length >= 3).map((pts) => ({
    pts, x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])),
    z0: Math.min(...pts.map((p) => p[1])), z1: Math.max(...pts.map((p) => p[1])),
  }));
}

export const onLawn = (lawns: readonly Lawn[], x: number, z: number): boolean =>
  lawns.some((l) => x >= l.x0 && x <= l.x1 && z >= l.z0 && z <= l.z1 && pointInPolygon(x, z, l.pts));

/** A random point on a lawn in the ring min..max around (cx, cz), or null after a few misses. */
export function lawnSpot(lawns: readonly Lawn[], cx: number, cz: number, min: number, max: number, rng: Rng, blocked?: (x: number, z: number) => boolean): { x: number; z: number } | null {
  for (let k = 0; k < 16; k++) {
    const p = ringPoint(cx, cz, min, max, rng);
    if (onLawn(lawns, p.x, p.z) && !blocked?.(p.x, p.z)) return p;
  }
  return null;
}

// ---------- Rabbits ----------

export type RabbitState = "gone" | "graze" | "hop" | "freeze" | "bolt" | "binky";
export interface Rabbit { state: RabbitState; t: number; x: number; z: number; heading: number; zig: number; zigSign: number; seed: number }
export interface RabbitParams {
  hopDist: number; hopSec: number; hopHeight: number; chainHop: number; turn: number; grazeMin: number; grazeMax: number;
  freezeDist: number; boltDist: number; freezeSec: number; boltSpeed: number; boltSec: number; boltHz: number; boltHeight: number;
  zigSec: number; zigAngle: number; binkyChance: number; binkySec: number; binkyHeight: number;
  spawnMin: number; spawnMax: number; leash: number; respawnMin: number; respawnMax: number;
}
/** fear scales the freeze and bolt distances (small when the player is a squirrel: rabbits barely mind one). */
export interface RabbitCtx { px: number; pz: number; fear: number; lawns: readonly Lawn[]; rng: Rng; blocked?: (x: number, z: number) => boolean }

export const newRabbit = (rng: Rng): Rabbit => ({ state: "gone", t: rng() * 3, x: 0, z: 0, heading: 0, zig: 0, zigSign: 1, seed: rng() * 10 });

/** Run away from (fx, fz), zig-zagging. */
export const boltRabbit = (r: Rabbit, fx: number, fz: number, P: RabbitParams): Rabbit =>
  ({ ...r, state: "bolt", t: P.boltSec, heading: Math.atan2(r.x - fx, r.z - fz), zig: P.zigSec * 0.5, zigSign: r.zigSign });

/** One tick. Grazes and hops about a lawn, freezes when the player is near, bolts zig-zagging when very near, does the odd happy binky. */
export function stepRabbit(r: Rabbit, dt: number, c: RabbitCtx, P: RabbitParams): Rabbit {
  const rnd = (a: number, b: number): number => lerp(a, b, c.rng());
  const d = Math.hypot(r.x - c.px, r.z - c.pz);
  if (r.state === "gone") {
    if (r.t - dt > 0) return { ...r, t: r.t - dt };
    const p = lawnSpot(c.lawns, c.px, c.pz, P.spawnMin, P.spawnMax, c.rng, c.blocked);
    return p ? { ...r, state: "graze", t: rnd(P.grazeMin, P.grazeMax), x: p.x, z: p.z, heading: c.rng() * Math.PI * 2 } : { ...r, t: P.respawnMin };
  }
  if (d > P.leash) return { ...r, state: "gone", t: rnd(P.respawnMin, P.respawnMax) };
  const bolt = P.boltDist * c.fear, freeze = P.freezeDist * c.fear;
  if (r.state !== "bolt" && d < bolt) return boltRabbit(r, c.px, c.pz, P);
  if ((r.state === "graze" || r.state === "hop") && d < freeze) return { ...r, state: "freeze", t: P.freezeSec };
  const t = r.t - dt;
  switch (r.state) {
    case "freeze": // still as a statue until the player has been out of range a while
      return d < freeze ? { ...r, t: P.freezeSec } : t <= 0 ? { ...r, state: "graze", t: rnd(P.grazeMin, P.grazeMax) } : { ...r, t };
    case "graze": {
      if (t > 0) return { ...r, t };
      if (c.rng() < P.binkyChance) return { ...r, state: "binky", t: P.binkySec };
      return startHop(r, c, P);
    }
    case "hop": {
      const step = (P.hopDist / P.hopSec) * Math.min(dt, Math.max(0, r.t));
      const moved = { ...r, t, x: r.x + Math.sin(r.heading) * step, z: r.z + Math.cos(r.heading) * step };
      if (c.blocked?.(moved.x, moved.z)) return { ...r, state: "graze", t: rnd(P.grazeMin, P.grazeMax), heading: r.heading + Math.PI };
      if (t > 0) return moved;
      return c.rng() < P.chainHop ? startHop(moved, c, P) : { ...moved, state: "graze", t: rnd(P.grazeMin, P.grazeMax) };
    }
    case "binky":
      return t <= 0 ? { ...r, state: "graze", t: rnd(P.grazeMin, P.grazeMax) } : { ...r, t };
    case "bolt": {
      let { heading, zig, zigSign } = r;
      zig -= dt;
      if (zig <= 0) { // cut sideways, alternating, around the line straight away from the player
        zigSign = -zigSign;
        heading = Math.atan2(r.x - c.px, r.z - c.pz) + zigSign * P.zigAngle;
        zig = P.zigSec;
      }
      const step = P.boltSpeed * dt;
      let x = r.x + Math.sin(heading) * step, z = r.z + Math.cos(heading) * step;
      if (c.blocked?.(x, z)) { heading = wrap(heading + Math.PI); x = r.x; z = r.z; }
      const moved = { ...r, t, heading, zig, zigSign, x, z };
      return t <= 0 ? { ...moved, state: "freeze", t: P.freezeSec } : moved; // rabbits freeze after a sprint
    }
  }
  return r;
}

/** Next hop: a small turn, turned back if it would leave the lawn. */
function startHop(r: Rabbit, c: RabbitCtx, P: RabbitParams): Rabbit {
  let heading = r.heading + (c.rng() * 2 - 1) * P.turn;
  const ahead = (h: number): boolean => onLawn(c.lawns, r.x + Math.sin(h) * P.hopDist * 2, r.z + Math.cos(h) * P.hopDist * 2);
  if (!ahead(heading) && ahead(heading + Math.PI)) heading += Math.PI;
  return { ...r, state: "hop", t: P.hopSec, heading: wrap(heading) };
}

export interface RabbitPose { lift: number; pitch: number; twist: number; squash: number }

/** Body offsets for drawing: the hop arc, the bounding sprint, a binky's twisting leap, a crouch when frozen, nose down to nibble. */
export function rabbitPose(r: Rabbit, time: number, P: RabbitParams): RabbitPose {
  const arc = (u: number): number => 4 * u * (1 - u);
  switch (r.state) {
    case "hop": { const u = Math.min(1, Math.max(0, 1 - r.t / P.hopSec)); return { lift: P.hopHeight * arc(u), pitch: (0.5 - u) * 0.6, twist: 0, squash: 1 }; }
    case "bolt": { const u = (time * P.boltHz + r.seed) % 1; return { lift: P.boltHeight * arc(u), pitch: (0.5 - u) * 0.8, twist: 0, squash: 1 }; }
    case "binky": { const u = Math.min(1, Math.max(0, 1 - r.t / P.binkySec)); return { lift: P.binkyHeight * arc(u), pitch: 0.3 * Math.sin(u * Math.PI), twist: 0.9 * Math.sin(u * Math.PI * 2), squash: 1 }; }
    case "freeze": return { lift: 0, pitch: 0, twist: 0, squash: 0.82 };
    case "graze": return { lift: 0, pitch: Math.sin(time * 1.3 + r.seed) > 0.3 ? -0.15 : 0, twist: 0, squash: 1 };
    default: return { lift: 0, pitch: 0, twist: 0, squash: 1 };
  }
}

// ---------- Birds of prey ----------

export type RaptorKind = "falcon" | "owl";
export type RaptorState = "gone" | "soar" | "toPerch" | "perch" | "stalk" | "dive" | "climb" | "leave";
export interface Raptor {
  kind: RaptorKind; state: RaptorState; t: number; x: number; y: number; z: number; heading: number; pitch: number;
  cx: number; cz: number; radius: number; alt: number; ang: number; tx: number; ty: number; tz: number; prey: string | null; cool: number;
}
export interface RaptorKindParams {
  soarRadius: readonly [number, number]; soarAlt: readonly [number, number]; soarSec: readonly [number, number]; cruise: number;
  perchRate: number; perchMin: number; perchMax: number; huntRate: number; stalkSec: number; stalkAlt: number; diveSpeed: number; callRate: number;
}
export interface RaptorParams {
  huntRange: number; playerShare: number; cooldownSec: number; catchR: number; diveSec: number;
  spawnMin: number; spawnMax: number; leash: number; respawnMin: number; respawnMax: number; leaveSec: number; perchSearch: number; climbRate: number;
  falcon: RaptorKindParams; owl: RaptorKindParams;
}
/** Something a raptor can hunt. id "player" is the player squirrel. safe means it reached cover: the raptor gives up. */
export interface Prey { id: string; x: number; y: number; z: number; safe?: boolean }
export interface Perch { x: number; z: number; height: number }
export interface RaptorCtx { px: number; pz: number; night: boolean; groundAt: (x: number, z: number) => number; prey: readonly Prey[]; perches: readonly Perch[]; rng: Rng }
export type RaptorEventKind = "call" | "spot" | "dive" | "miss" | "abort" | "perch";
export interface RaptorEvent { kind: RaptorEventKind; prey: string | null; x: number; y: number; z: number }

export const newRaptor = (rng: Rng): Raptor => ({
  kind: "falcon", state: "gone", t: 5 + rng() * 20, x: 0, y: 0, z: 0, heading: 0, pitch: 0,
  cx: 0, cz: 0, radius: 20, alt: 30, ang: 0, tx: 0, ty: 0, tz: 0, prey: null, cool: 0,
});

/** Falcons hunt by day, owls by night. */
export const raptorKindFor = (night: boolean): RaptorKind => (night ? "owl" : "falcon");

/** Fly straight at (tx, ty, tz). arrived once within one step. */
function flyTo(r: Raptor, tx: number, ty: number, tz: number, speed: number, dt: number): { r: Raptor; arrived: boolean } {
  const dx = tx - r.x, dy = ty - r.y, dz = tz - r.z, d = Math.hypot(dx, dy, dz), step = speed * dt;
  const heading = Math.hypot(dx, dz) > 1e-3 ? Math.atan2(dx, dz) : r.heading, pitch = Math.atan2(dy, Math.hypot(dx, dz) || 1e-3);
  if (d <= step) return { r: { ...r, x: tx, y: ty, z: tz, heading, pitch }, arrived: true };
  return { r: { ...r, x: r.x + (dx / d) * step, y: r.y + (dy / d) * step, z: r.z + (dz / d) * step, heading, pitch }, arrived: false };
}

/** Start circling (cx, cz). The bird flies in from wherever it is. */
function soarAround(r: Raptor, cx: number, cz: number, c: RaptorCtx, K: RaptorKindParams): Raptor {
  return { ...r, state: "soar", t: range(c.rng, K.soarSec), cx, cz, radius: range(c.rng, K.soarRadius), alt: range(c.rng, K.soarAlt), ang: Math.atan2(r.x - cx, r.z - cz), prey: null };
}

/** Pick prey within huntRange: the player squirrel playerShare of the time when it is in range, else any other. */
function pickPrey(r: Raptor, c: RaptorCtx, P: RaptorParams): Prey | null {
  const near = c.prey.filter((p) => !p.safe && Math.hypot(p.x - r.x, p.z - r.z) <= P.huntRange);
  if (!near.length) return null;
  const player = near.find((p) => p.id === "player"), others = near.filter((p) => p.id !== "player");
  if (player && (!others.length || c.rng() < P.playerShare)) return player;
  return others[Math.floor(c.rng() * others.length)] ?? null;
}

/** One tick of a falcon or owl: soar, perch on a crown, call now and then, pick prey, circle low over it, dive, always miss, climb away. */
export function stepRaptor(r0: Raptor, dt: number, c: RaptorCtx, P: RaptorParams): { r: Raptor; ev: RaptorEvent | null } {
  let r = { ...r0, cool: Math.max(0, r0.cool - dt) };
  const K = P[r.kind], ev = (kind: RaptorEventKind, prey: string | null = r.prey): RaptorEvent => ({ kind, prey, x: r.x, y: r.y, z: r.z });
  const gone = (): Raptor => ({ ...r, state: "gone", t: range(c.rng, [P.respawnMin, P.respawnMax]), prey: null });
  if (r.state === "gone") {
    if (r.t - dt > 0) return { r: { ...r, t: r.t - dt }, ev: null };
    const kind = raptorKindFor(c.night), KK = P[kind], p = ringPoint(c.px, c.pz, P.spawnMin, P.spawnMax, c.rng);
    const born: Raptor = { ...r, kind, x: p.x, z: p.z, y: c.groundAt(p.x, p.z) + KK.soarAlt[1], cool: P.cooldownSec * 0.5 };
    const center = ringPoint(c.px, c.pz, 5, 30, c.rng);
    return { r: soarAround(born, center.x, center.z, c, KK), ev: null };
  }
  const flying = r.state !== "perch" && r.state !== "dive" && r.state !== "stalk";
  if (Math.hypot(r.x - c.px, r.z - c.pz) > P.leash) return { r: gone(), ev: null };
  if (r.kind !== raptorKindFor(c.night) && (flying || r.state === "perch") && r.state !== "leave") // the shift is over: fly off
    return { r: { ...r, state: "leave", t: P.leaveSec, heading: Math.atan2(r.x - c.px, r.z - c.pz), prey: null }, ev: null };
  const hunt = (): { r: Raptor; ev: RaptorEvent | null } | null => {
    if (r.cool > 0 || c.rng() >= K.huntRate * dt) return null;
    const p = pickPrey(r, c, P);
    if (!p) return null;
    r = { ...r, state: "stalk", t: K.stalkSec, prey: p.id };
    return { r, ev: ev("spot", p.id) };
  };
  const climbOut = (): Raptor => ({ ...r, state: "climb", prey: null });
  switch (r.state) {
    case "soar": {
      const ang = r.ang + (K.cruise / r.radius) * dt;
      const cx = r.cx + (c.px - r.cx) * Math.min(1, dt * 0.05), cz = r.cz + (c.pz - r.cz) * Math.min(1, dt * 0.05); // drift along with the player
      const tx = cx + Math.sin(ang) * r.radius, tz = cz + Math.cos(ang) * r.radius;
      r = { ...flyTo(r, tx, c.groundAt(tx, tz) + r.alt, tz, K.cruise * 1.6, dt).r, ang, cx, cz, t: r.t - dt };
      r.pitch *= 0.3; // banking circles read as level flight
      const h = hunt(); if (h) return h;
      if (c.rng() < K.callRate * dt) return { r, ev: ev("call", null) };
      if (c.rng() < K.perchRate * dt || r.t <= 0) {
        const trees = c.perches.filter((t) => Math.hypot(t.x - r.x, t.z - r.z) <= P.perchSearch);
        const tree = trees[Math.floor(c.rng() * trees.length)];
        if (tree) return { r: { ...r, state: "toPerch", tx: tree.x, ty: c.groundAt(tree.x, tree.z) + tree.height * 0.95, tz: tree.z }, ev: null };
        if (r.t <= 0) return { r: soarAround(r, c.px + (c.rng() - 0.5) * 30, c.pz + (c.rng() - 0.5) * 30, c, K), ev: null };
      }
      return { r, ev: null };
    }
    case "toPerch": {
      const f = flyTo(r, r.tx, r.ty, r.tz, K.cruise, dt);
      return f.arrived ? { r: { ...f.r, state: "perch", pitch: 0, t: lerp(K.perchMin, K.perchMax, c.rng()) }, ev: { kind: "perch", prey: null, x: r.tx, y: r.ty, z: r.tz } } : { r: f.r, ev: null };
    }
    case "perch": {
      r = { ...r, t: r.t - dt };
      const h = hunt(); if (h) return h;
      if (c.rng() < K.callRate * dt) return { r, ev: ev("call", null) };
      if (r.t <= 0) return { r: { ...climbOut(), alt: range(c.rng, K.soarAlt) }, ev: null };
      return { r, ev: null };
    }
    case "stalk": { // circle low and tight over the prey, then commit
      const p = c.prey.find((q) => q.id === r.prey);
      if (!p) return { r: climbOut(), ev: null }; // it got up a tree
      const ang = r.ang + (K.cruise / 6) * dt, tx = p.x + Math.sin(ang) * 6, tz = p.z + Math.cos(ang) * 6;
      r = { ...flyTo(r, tx, p.y + K.stalkAlt, tz, K.cruise * 1.4, dt).r, ang, t: r.t - dt };
      if (r.t > 0) return { r, ev: null };
      if (p.safe) return { r: { ...climbOut(), cool: P.cooldownSec }, ev: ev("abort", p.id) };
      return { r: { ...r, state: "dive", t: P.diveSec }, ev: ev("dive", p.id) };
    }
    case "dive": {
      const p = c.prey.find((q) => q.id === r.prey);
      const tx = p?.x ?? r.tx, ty = (p?.y ?? r.ty) + 0.15, tz = p?.z ?? r.tz;
      r = { ...r, tx, ty, tz, t: r.t - dt };
      const dist = Math.hypot(tx - r.x, ty - r.y, tz - r.z);
      if (p?.safe && dist > 3) return { r: { ...climbOut(), cool: P.cooldownSec }, ev: ev("abort", p.id) };
      const f = flyTo(r, tx, ty, tz, K.diveSpeed, dt);
      r = f.r;
      const low = r.y <= c.groundAt(r.x, r.z) + 0.3;
      if (f.arrived || dist <= P.catchR || low || r.t <= 0) { // talons close on nothing: always a miss
        const prey = r.prey;
        return { r: { ...climbOut(), y: Math.max(r.y, c.groundAt(r.x, r.z) + 0.4), cool: P.cooldownSec }, ev: { kind: "miss", prey, x: tx, y: ty, z: tz } };
      }
      return { r, ev: null };
    }
    case "climb": { // flap up and onward, then circle where it levels out
      const step = K.cruise * dt;
      r = { ...r, x: r.x + Math.sin(r.heading) * step, z: r.z + Math.cos(r.heading) * step, y: r.y + P.climbRate * dt, pitch: Math.atan2(P.climbRate, K.cruise) };
      if (r.y >= c.groundAt(r.x, r.z) + r.alt) return { r: soarAround(r, r.x + Math.sin(r.heading) * 12, r.z + Math.cos(r.heading) * 12, c, K), ev: null };
      return { r, ev: null };
    }
    case "leave": {
      const step = K.cruise * 1.3 * dt;
      r = { ...r, t: r.t - dt, x: r.x + Math.sin(r.heading) * step, z: r.z + Math.cos(r.heading) * step, y: r.y + P.climbRate * dt, pitch: 0.3 };
      return { r: r.t <= 0 ? gone() : r, ev: null };
    }
  }
  return { r, ev: null };
}

/** Wing drawing: spread is the span scale (tucked in a dive), flap the wing height scale from -0.6 (down) to 1 (up), perched folds them away. */
export function raptorWings(r: Raptor, time: number, flapHz: number, i: number): { perched: boolean; spread: number; flap: number } {
  const beat = Math.sin(time * flapHz * Math.PI * 2 + i * 2.1);
  switch (r.state) {
    case "perch": case "gone": return { perched: true, spread: 0, flap: 0 };
    case "dive": return { perched: false, spread: 0.45, flap: 0.5 };
    case "soar": return { perched: false, spread: 1, flap: Math.sin(time * 0.37 + i) > 0.85 ? 0.2 + 0.8 * beat : 0.45 + 0.05 * beat }; // mostly gliding, a few beats now and then
    case "stalk": return { perched: false, spread: 1, flap: 0.4 + 0.1 * beat };
    default: return { perched: false, spread: 1, flap: 0.2 + 0.8 * beat };
  }
}
