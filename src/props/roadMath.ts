// Pure road-following math for traffic: where a car is on a road polyline and where it goes at the end.

export interface Road { width: number; points: readonly (readonly [number, number])[] }
interface Line extends Road { at: number[]; length: number }
/** A place on the network: road index, meters along it, travel direction. */
export interface Spot { road: number; s: number; dir: 1 | -1 }
export interface RoadNet { lines: Line[]; joints: Map<string, { road: number; s: number }[]> }

const key = (p: readonly [number, number]): string => `${Math.round(p[0])},${Math.round(p[1])}`;

export function buildRoadNet(roads: readonly Road[]): RoadNet {
  const joints: RoadNet["joints"] = new Map();
  const lines = roads.map(({ width, points }, road) => {
    const at = [0];
    for (let i = 1; i < points.length; i++) at.push(at[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
    points.forEach((p, i) => {
      const list = joints.get(key(p)) ?? [];
      list.push({ road, s: at[i]! });
      joints.set(key(p), list);
    });
    return { width, points, at, length: at[at.length - 1]! };
  });
  return { lines, joints };
}

/** World position and heading (0 is north, positive toward east), shifted a quarter width into the right-hand lane. */
export function lanePose(net: RoadNet, { road, s, dir }: Spot): { x: number; z: number; yaw: number } {
  const l = net.lines[road]!;
  let i = 1;
  while (i < l.points.length - 1 && l.at[i]! < s) i++;
  const [ax, az] = l.points[i - 1]!, [bx, bz] = l.points[i]!;
  const t = (s - l.at[i - 1]!) / Math.max(l.at[i]! - l.at[i - 1]!, 1e-6);
  const yaw = Math.atan2((bx - ax) * dir, (bz - az) * dir), side = l.width / 4;
  return { x: ax + (bx - ax) * t + Math.cos(yaw) * side, z: az + (bz - az) * t - Math.sin(yaw) * side, yaw };
}

/** Drive d meters. At the end of a road take any road touching that point, or turn round at a dead end. */
export function advance(net: RoadNet, spot: Spot, d: number, rand: () => number): Spot {
  const l = net.lines[spot.road]!, s = spot.s + spot.dir * d;
  if (s >= 0 && s <= l.length) return { ...spot, s };
  const end = spot.dir > 0 ? l.points[l.points.length - 1]! : l.points[0]!;
  const exits: Spot[] = [];
  for (const j of net.joints.get(key(end)) ?? []) {
    if (j.road === spot.road) continue;
    if (j.s < net.lines[j.road]!.length - 1) exits.push({ road: j.road, s: j.s, dir: 1 });
    if (j.s > 1) exits.push({ road: j.road, s: j.s, dir: -1 });
  }
  return exits[Math.floor(rand() * exits.length)] ?? { road: spot.road, s: Math.min(l.length, Math.max(0, spot.s)), dir: spot.dir > 0 ? -1 : 1 };
}

/** True if (x, z) lies in the box `reach` meters ahead of the car and `half` meters to each side. */
export function inPath(car: { x: number; z: number; yaw: number }, x: number, z: number, reach: number, half: number): boolean {
  const dx = x - car.x, dz = z - car.z, s = Math.sin(car.yaw), c = Math.cos(car.yaw);
  const ahead = dx * s + dz * c;
  return ahead > 0 && ahead < reach && Math.abs(dx * c - dz * s) < half;
}
