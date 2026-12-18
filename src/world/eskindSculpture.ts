import { gridPoint } from "../../shared/grid";
import type { HeightAt } from "./buildingBase";
import { detailOf, type Earcut, type MeshData, type Pt, type V } from "./buildingGeometry";
import { face } from "./buildingMasonry";
import { addBox, addDome } from "./buildingParts";
import { addBeam } from "./interiorParts";

const vermilion = [1.01, 0.112, 0.194, 1];
const edge = [0.81, 0.084, 0.156, 1];
const iron = [0.19, 0.2, 0.21, 1];
const stone = [0.72, 0.69, 0.62, 1];

// Based on the walk around the red steel piece in IMG_5716, 13 to 20 s.
// The two side views locate the crook over the beam and triangular rear leg
// in depth. Sizes are estimates relative to the entry and adjacent bollards.
export function addEskindSculpture(m: MeshData, grid: number, groundAt: HeightAt, earcut: Earcut): void {
  const d = detailOf(m), yaw = grid * Math.PI / 180;
  const u = -565.05, w = 131.93;
  const [x, z] = gridPoint(grid, u, w), base = groundAt(x, z) + 0.34;
  addBox(m, x, base - 0.62, z, 2.55, 0.62, 3.68, yaw, stone);
  for (const side of [-1, 1]) {
    const [lx, lz] = gridPoint(grid, u + 1.44 * side, w + 0.91);
    addDome(d, lx, base, lz, 0.149, 0.095, iron, 12, 3);
  }
  const [px, pz] = gridPoint(grid, u, w + 1.105);
  addBox(d, px, base, pz, 0.235, 0.027, 0.46, yaw, iron);
  const strut = (a: V, b: V, width: number, depth = width) =>
    addBeam(d, grid, [u + a[0], w + a[1], base + a[2]], [u + b[0], w + b[1], base + b[2]], width, depth, vermilion);
  // Extrude a local profile in the plane of the artwork. Turning it 90
  // degrees gives the thick bent piece that curls back over the beam.
  function plate(profile: Pt[], atU: number, atW: number, bearing: number, depth: number): void {
    const direction = grid + bearing;
    const [nx, nz] = gridPoint(direction, 0, 1);
    const [cx, cz] = gridPoint(grid, u + atU, w + atW);
    const point = ([r, h]: Pt, sign: number): V => {
      const [dx, dz] = gridPoint(direction, r, depth * sign / 2);
      return [cx + dx, base + h, cz + dz];
    };
    const tris = earcut(profile.flat());
    for (const sign of [-1, 1]) {
      const points = profile.map(p => point(p, sign));
      for (let i = 0; i < tris.length; i += 3) {
        face(d, [points[tris[i]!]!, points[tris[i + 1]!]!, points[tris[i + 2]!]!], [nx * sign, 0, nz * sign], vermilion);
      }
    }
    let area = 0;
    for (let i = 0; i < profile.length; i++) {
      const a = profile[i]!, b = profile[(i + 1) % profile.length]!;
      area += a[0] * b[1] - a[1] * b[0];
    }
    for (let i = 0; i < profile.length; i++) {
      const a = profile[i]!, b = profile[(i + 1) % profile.length]!;
      const dr = b[0] - a[0], dh = b[1] - a[1];
      const scale = Math.sign(area) / Math.hypot(dr, dh);
      const [dx, dz] = gridPoint(direction, dh * scale, 0);
      face(d, [point(a, -1), point(a, 1), point(b, 1), point(b, -1)], [dx, -dr * scale, dz], edge);
    }
  }

  // Horizontal steel box with the open, splayed leg welded under one end.
  addBox(m, x, base + 1.99, z, 0.48, 0.64, 2.95, yaw, vermilion);
  strut([0.73, -0.69, 0.05], [1.03, 0, 2.03], 0.104);
  strut([1.35, 0.27, 0.05], [1.03, 0, 2.03], 0.104);
  strut([0.71, -0.72, 0.054], [1.37, 0.29, 0.054], 0.108);
  // Curved blade in front, two staggered cuboids and the round hinge.
  const blade: Pt[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i * Math.PI / 36;
    blade.push([1.06 * Math.sin(t), 1.17 * (1 - Math.cos(t))]);
  }
  plate(blade, -1.16, 0.87, -21, 0.11);
  strut([-0.25, -0.04, 1.91], [-0.005, 0.26, 1.18], 0.59, 0.59);
  strut([-0.005, 0.26, 1.18], [0.19, -0.13, 0.75], 0.55, 0.6);
  const circle = Array.from({ length: 16 }, (_, i): Pt =>
    [0.133 * Math.cos(i * Math.PI / 8), 1.16 + 0.133 * Math.sin(i * Math.PI / 8)]);
  plate(circle, 0.035, 0.4, 27, 0.73);

  const hook: Pt[] = [[0.53, 2.34], [0.38, 2.83], [0.09, 2.68]];
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI * i / 12;
    hook.push([-0.22 * Math.sin(t), 2.9 - 0.22 * Math.cos(t)]);
  }
  hook.push([0.4, 3.24], [0.03, 4.16], [0.25, 4.16], [0.65, 3.1], [0.07, 2.94]);
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * i / 8;
    hook.push([0.075 - 0.055 * Math.sin(t), 2.88 + 0.055 * Math.cos(t)]);
  }
  hook.push([0.51, 3.07], [0.75, 2.4]);
  plate(hook, -0.21, -0.12, 90, 0.227);
  // Short canted pin at the end of the crook.
  const pin = Array.from({ length: 12 }, (_, i): Pt =>
    [0.08 * Math.cos(i * Math.PI / 6), 4.14 + 0.08 * Math.sin(i * Math.PI / 6)]);
  // Circular cross sections rising on a diagonal.
  const ends = [[-0.21, 0.02, 0], [-0.42, 0.04, 0.34]] as const;
  const rings = ends.map(([du, dw, dy]) => pin.map(([r, h]): V => {
    const [cx, cz] = gridPoint(grid, u + du + r * 0.85, w + dw + h - 4.14);
    return [cx, base + 4.14 + dy + r * 0.52, cz];
  }));
  const [ax, az] = gridPoint(grid, -0.525, 0.05);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    face(d, rings[i]!, [s * ax, s * 0.85, s * az], edge);
  }
  for (let i = 0; i < pin.length; i++) {
    const j = (i + 1) % pin.length, a = (i + 0.5) * Math.PI / 6;
    const [dx, dz] = gridPoint(grid, 0.85 * Math.cos(a), Math.sin(a));
    face(d, [rings[0]![i]!, rings[0]![j]!, rings[1]![j]!, rings[1]![i]!],
      [dx, 0.52 * Math.cos(a), dz], vermilion);
  }
}
