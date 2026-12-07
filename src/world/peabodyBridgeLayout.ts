import { CHUNK_SIZE, TERRAIN_SPACING } from "../../shared/world";
import { CONFIG } from "../core/config";

export const PEABODY_BRIDGE_WAY = "way/203006126";
const WERTHAN_WALK = "way/742727373";
const WERTHAN_STAIRS = "way/742727375";
export const isPeabodyBridgeWay = (id: string): boolean =>
  id === PEABODY_BRIDGE_WAY || id === WERTHAN_WALK || id === WERTHAN_STAIRS;

// The Nashville planning report gives an eight-foot clear walk and seventeen feet below the bridge.
export const BRIDGE_CLEAR_WIDTH = 2.4384;
const ROAD_CLEARANCE = 5.1816;
export const BRIDGE_STRUCTURE_DEPTH = 0.50;
export interface BridgePoint { x: number; y: number; z: number }
type PlanPoint = readonly [x: number, z: number];
type HeightAt = (x: number, z: number) => number;

// Centerline from the campus OSM snapshot, in meters east/north of the game origin.
const mainEntry: PlanPoint = [243.29, -430.65];
const bend: PlanPoint = [238.93, -464.78];
const junction: PlanPoint = [246.69, -465.67];
const peabodyEntry: PlanPoint = [325.66, -474.74];
const roadX = 266.17;
const axisSlope = (peabodyEntry[1] - bend[1]) / (peabodyEntry[0] - bend[0]);
const axisZ = (x: number): number => bend[1] + (x - bend[0]) * axisSlope;
const axisPoint = (x: number): PlanPoint => [x, axisZ(x)];
const spanHalfX = 15.1 / Math.hypot(1, axisSlope);
const crossWest = axisPoint(roadX - spanHalfX);
const crossEast = axisPoint(roadX + spanHalfX);

// The original side walk centerline falls just inside the game's solid Werthan building.
// Move it outside the east wall while preserving its connection and the foot of its public stair.
const sideTurn: PlanPoint = [248.92, -469.64];
const stairTop: PlanPoint = [241.05, -539.15];
const stairFoot: PlanPoint = [228.27, -537.22];
const mainPlan = [mainEntry, bend, junction, peabodyEntry];
const sidePlan = [junction, sideTurn, stairTop, stairFoot];
// Public stair from the lawn up to the south end of the MRB gallery, beside the walk (user's marked screenshot).
const mrbStairTop: PlanPoint = [246.4, -430.9];
const mrbStairFoot: PlanPoint = [244.7, -444.2];

export function distanceToPeabodyBridge(x: number, z: number): number {
  let nearest = Infinity;
  for (const route of [mainPlan, sidePlan, [mrbStairTop, mrbStairFoot]]) {
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1]!, b = route[i]!, dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)));
      nearest = Math.min(nearest, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz));
    }
  }
  return nearest;
}

/** Remove the deck return baked into the ground grid. Reconstruct only the narrow strip under the
 * east-west crossing, interpolating between undisturbed samples along the avenue on either side. */
export function peabodyGroundVertex(x: number, z: number, ground: number, sample: HeightAt): number {
  const section = axisZ(x), offset = z - section;
  const influence = Math.min(1, (x - 246) / 4, (325 - x) / 5, (8 - Math.abs(offset)) / 2);
  if (influence <= 0) return ground;
  const south = sample(x, section - 8), north = sample(x, section + 8);
  if (!Number.isFinite(south) || !Number.isFinite(north)) return ground;
  const surface = south + (north - south) * (offset + 8) / 16;
  return ground + influence * Math.min(0, surface - ground);
}

/** Correct both copies of a vertex on a chunk seam. The raw input stays intact while sampling
 * the shoulders, so a corrected surface never becomes a reference for a neighboring vertex. */
export function repairPeabodyTerrainChunk(cx: number, cz: number, raw: Float32Array): Float32Array {
  const x0 = cx * CHUNK_SIZE, z0 = cz * CHUNK_SIZE;
  if (x0 + CHUNK_SIZE < junction[0] || x0 > peabodyEntry[0] ||
    z0 + CHUNK_SIZE < peabodyEntry[1] - 8 || z0 > junction[1] + 8) return raw;
  const side = CHUNK_SIZE / TERRAIN_SPACING + 1;
  const corrected = raw.slice();
  const sample: HeightAt = (x, z) => {
    const ix = Math.round((x - x0) / TERRAIN_SPACING);
    const gz = (z - z0) / TERRAIN_SPACING, iz = Math.floor(gz), f = gz - iz;
    return raw[iz * side + ix]! * (1 - f) + raw[(iz + 1) * side + ix]! * f;
  };
  for (let ix = 0; ix < side; ix++) {
    const x = x0 + ix * TERRAIN_SPACING, center = (axisZ(x) - z0) / TERRAIN_SPACING;
    const radius = 8 / TERRAIN_SPACING;
    for (let iz = Math.max(0, Math.ceil(center - radius)); iz < side && iz <= center + radius; iz++) {
      const k = iz * side + ix;
      corrected[k] = peabodyGroundVertex(x, z0 + iz * TERRAIN_SPACING, raw[k]!, sample);
    }
  }
  return corrected;
}

export function peabodyBridgeLayout(groundAt: HeightAt) {
  const pt = ([x, z]: PlanPoint, y: number): BridgePoint => ({ x, y, z });
  const atGrade = ([x, z]: PlanPoint): number => groundAt(x, z) + CONFIG.paths.heights.sidewalk;
  const roadTop = Math.max(...[-6, 0, 6].map(d => groundAt(roadX + d, axisZ(roadX + d)))) + CONFIG.paths.heights.road;
  const deck = roadTop + ROAD_CLEARANCE + BRIDGE_STRUCTURE_DEPTH;
  const near = pt(crossWest, deck), far = pt(crossEast, deck);
  // MRB gallery floor shares the building base datum at its low east corner.
  const start = pt(mainEntry, groundAt(250.8, -402.57) + 6.12);
  const turn = pt(bend, deck - 0.40), join = pt(junction, deck - 0.16);
  const sideTop = pt(stairTop, Math.max(deck, groundAt(241.55, -533.5) + 0.95));
  return {
    west: [start, turn, join, near],
    span: [near, far] as [BridgePoint, BridgePoint],
    east: [far, pt(peabodyEntry, atGrade(peabodyEntry))],
    werthan: [join, pt(sideTurn, join.y), sideTop],
    stair: [sideTop, pt(stairFoot, atGrade(stairFoot))] as [BridgePoint, BridgePoint],
    mrbStair: [pt(mrbStairTop, start.y), pt(mrbStairFoot, atGrade(mrbStairFoot))] as [BridgePoint, BridgePoint],
  };
}

/** The crowd's two-dimensional walk map follows the deck. Player collisions use the actual mesh,
 * so the roadway and the deck remain separate playable levels. */
export function peabodyPedestrianFloor(groundAt: HeightAt): HeightAt {
  const layout = peabodyBridgeLayout(groundAt);
  const segments = Object.values(layout).flatMap(points => points.slice(1).map((b, i) => {
    const a = points[i]!, dx = b.x - a.x, dz = b.z - a.z;
    return { a, b, dx, dz, length2: dx * dx + dz * dz };
  }));
  const half = BRIDGE_CLEAR_WIDTH / 2 - CONFIG.colliders.personR;
  const endpoints = segments.flatMap(s => [s.a, s.b]);
  const minX = Math.min(...endpoints.map(p => p.x)) - half, maxX = Math.max(...endpoints.map(p => p.x)) + half;
  const minZ = Math.min(...endpoints.map(p => p.z)) - half, maxZ = Math.max(...endpoints.map(p => p.z)) + half;
  return (x, z) => {
    if (x < minX || x > maxX || z < minZ || z > maxZ) return -Infinity;
    for (const { a, b, dx, dz, length2 } of segments) {
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / length2));
      if ((x - a.x - t * dx) ** 2 + (z - a.z - t * dz) ** 2 <= half * half) return a.y + (b.y - a.y) * t;
    }
    return -Infinity;
  };
}
