// Pure helpers for the walking student crowd. No Babylon imports so Vitest can run them.
export type Pt = readonly [number, number];
export interface Poly { pts: Pt[]; cum: number[]; len: number; minX: number; maxX: number; minZ: number; maxZ: number }
export interface Next { poly: number; s: number; dir: 1 | -1 }

export function buildPoly(pts: Pt[]): Poly {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return { pts, cum, len: cum[cum.length - 1]!, minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
}

/** Point and travel yaw (0 faces +z, positive toward +x) at arc length s. dir -1 walks the polyline backwards. */
export function polyAt(p: Poly, s: number, dir: 1 | -1): { x: number; z: number; yaw: number } {
  s = Math.min(Math.max(s, 0), p.len);
  let i = 1;
  while (i < p.pts.length - 1 && p.cum[i]! < s) i++;
  const a = p.pts[i - 1]!, b = p.pts[i]!, seg = p.cum[i]! - p.cum[i - 1]!;
  const t = seg > 0 ? (s - p.cum[i - 1]!) / seg : 0;
  const dx = (b[0] - a[0]) * dir, dz = (b[1] - a[1]) * dir;
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(dx, dz) };
}

/** Indices of polylines whose bounding box comes within radius of (x, z). */
export function nearbyPolys(polys: readonly Poly[], x: number, z: number, radius: number): number[] {
  const out: number[] = [];
  polys.forEach((p, i) => {
    const dx = Math.max(p.minX - x, 0, x - p.maxX), dz = Math.max(p.minZ - z, 0, z - p.maxZ);
    if (p.len > 0 && dx * dx + dz * dz <= radius * radius) out.push(i);
  });
  return out;
}

/** At an end of polyline cur, pick another polyline with an endpoint within joinDist and walk away from it. Null means turn around. */
export function chooseNext(polys: readonly Poly[], cur: number, atEnd: boolean, joinDist: number, rnd: number): Next | null {
  const c = polys[cur]!, e = atEnd ? c.pts[c.pts.length - 1]! : c.pts[0]!;
  const opts: Next[] = [];
  polys.forEach((p, i) => {
    if (i === cur || p.len <= 0) return;
    if (Math.hypot(p.pts[0]![0] - e[0], p.pts[0]![1] - e[1]) <= joinDist) opts.push({ poly: i, s: 0, dir: 1 });
    if (Math.hypot(p.pts[p.pts.length - 1]![0] - e[0], p.pts[p.pts.length - 1]![1] - e[1]) <= joinDist) opts.push({ poly: i, s: p.len, dir: -1 });
  });
  return opts.length ? opts[Math.min(Math.floor(rnd * opts.length), opts.length - 1)]! : null;
}

/** Push for student i away from every neighbour closer than radius, strongest when touching. */
export function separationPush(i: number, xs: ArrayLike<number>, zs: ArrayLike<number>, live: ArrayLike<boolean>, radius: number): { x: number; z: number } {
  let px = 0, pz = 0;
  for (let j = 0; j < xs.length; j++) {
    if (j === i || !live[j]) continue;
    const dx = xs[i]! - xs[j]!, dz = zs[i]! - zs[j]!, d = Math.hypot(dx, dz);
    if (d >= radius) continue;
    const w = 1 - d / radius;
    if (d < 1e-6) { px += w * (i < j ? 1 : -1); continue; } // exactly stacked: split by index
    px += (dx / d) * w; pz += (dz / d) * w;
  }
  return { x: px, z: pz };
}

/** Sideways displacement away from the path of a fast mover (player or ride) heading at the student. */
export function sidestepTarget(sx: number, sz: number, px: number, pz: number, vx: number, vz: number, radius: number, minSpeed: number, offset: number): { x: number; z: number } {
  const sp = Math.hypot(vx, vz);
  if (sp < minSpeed) return { x: 0, z: 0 };
  const hx = vx / sp, hz = vz / sp, rx = sx - px, rz = sz - pz, d = Math.hypot(rx, rz);
  if (d > radius || rx * hx + rz * hz <= 0) return { x: 0, z: 0 }; // out of range or behind the mover
  const rightX = hz, rightZ = -hx, lat = rx * rightX + rz * rightZ;
  if (Math.abs(lat) > offset * 2) return { x: 0, z: 0 }; // already well clear of the line
  const k = (lat >= 0 ? 1 : -1) * offset * (1 - d / radius);
  return { x: rightX * k, z: rightZ * k };
}

/** Pair up eligible students standing within dist of each other. chance is the per-call probability for each close pair. */
export function findChatPairs(xs: ArrayLike<number>, zs: ArrayLike<number>, eligible: ArrayLike<boolean>, dist: number, chance: number, rnd: () => number): [number, number][] {
  const used = new Set<number>(), out: [number, number][] = [];
  for (let i = 0; i < xs.length; i++) {
    if (!eligible[i] || used.has(i)) continue;
    for (let j = i + 1; j < xs.length; j++) {
      if (!eligible[j] || used.has(j) || Math.hypot(xs[i]! - xs[j]!, zs[i]! - zs[j]!) > dist) continue;
      if (rnd() < chance) { used.add(i); used.add(j); out.push([i, j]); break; }
    }
  }
  return out;
}

/** Leg swing angle in radians (positive forward) from gait phase and speed. */
export const legSwing = (phase: number, speed: number, walkSpeed: number, amp: number): number =>
  Math.sin(phase) * amp * Math.min(speed / walkSpeed, 1);

/**
 * Babylon row-major matrix: scale, then swing about local x (positive swings +z forward), then yaw, then translate.
 * With swing 0 it equals writeMatrix. Zero scale hides the instance.
 */
export function partMatrix(out: Float32Array, i: number, x: number, y: number, z: number, yaw: number, swing: number, sx: number, sy: number, sz: number): void {
  const o = i * 16, c = Math.cos(yaw), s = Math.sin(yaw), ca = Math.cos(swing), sa = Math.sin(swing);
  out.fill(0, o, o + 16);
  out[o] = c * sx; out[o + 2] = -s * sx;
  out[o + 4] = -sa * s * sy; out[o + 5] = ca * sy; out[o + 6] = -sa * c * sy;
  out[o + 8] = ca * s * sz; out[o + 9] = sa * sz; out[o + 10] = ca * c * sz;
  out[o + 12] = x; out[o + 13] = y; out[o + 14] = z; out[o + 15] = 1;
}
