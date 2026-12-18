import { gridPoint } from "../../shared/grid";
import { detailOf, tri, vert, type MeshData, type V } from "./buildingGeometry";
import { addBox, addCylinder, addDome } from "./buildingParts";
import type { HeightAt } from "./buildingBase";

// Guardian Spirit, the bronze on the Medical Center North lawn. Hand measured
// silhouette from IMG_5715 at 40 s looking north. The reverse, scale and exact
// position are estimates. Each section gives horizontal offset, elevation,
// depth, half width, half depth in the frame's proportions, relative to the foot.
type Section = [number, number, number, number, number];
const FORM: Section[][] = [
  // The asymmetric trunk rolls to the right, doubles back, then leans forward.
  [[0, 0, 0, 29, 24], [0, 8, 0, 31, 27], [-3, 26, -1, 33, 27],
    [1, 49, 1, 27, 25], [3, 76, 1, 24, 20], [0, 97, 0, 28, 25],
    [-3, 117, 1, 40, 31], [-8, 128, 1, 46, 32], [-20, 143, 4, 34, 26],
    [-22, 158, 6, 24, 19], [-15, 172, 7, 31, 23], [-4, 190, 6, 40, 37],
    [5, 206, 4, 37, 33], [14, 219, 5, 22, 18], [15, 225, 6, 1, 1]],
  // The small tilting head.
  [[14, 199, 2, 12, 13], [29, 210, 2, 19, 16], [37, 217, 4, 21, 17], [52, 225, 5, 21, 20],
    [57, 236, 8, 20, 19], [59, 246, 8, 14, 14], [60, 251, 9, 1, 1]],
  // The far wing sweeps up, the near one folds down and toward the viewer.
  [[-20, 179, 18, 11, 8], [-32, 199, 21, 32, 14], [-28, 224, 28, 36, 15],
    [-27, 246, 34, 32, 13], [-26, 269, 40, 28, 11], [-22, 296, 44, 19, 8],
    [-19, 311, 46, 11, 4], [-17, 315, 46, 1, 1]],
  [[-88, 135, -48, 1, 1], [-82, 143, -49, 9, 6], [-68, 163, -47, 16, 9],
    [-57, 178, -44, 25, 10], [-32, 191, -33, 39, 14], [-9, 205, -20, 39, 18],
    [3, 216, -14, 29, 15], [7, 222, -7, 1, 1]],
];

const CENTER = [-559.8, 143.9] as const;
const SEGMENTS = 20, STEP = 0.0072;

function sections(keys: Section[]): number[][] {
  const last = keys.length - 1;
  return Array.from({ length: 3 * last + 1 }, (_, i) => {
    const k = Math.min(last - 1, Math.floor(i / 3)), t = i / 3 - k;
    return keys[k]!.map((p, j) => {
      const q = keys[k + 1]![j]!, a = (q - keys[Math.max(0, k - 1)]![j]!) / 2;
      const b = (keys[Math.min(last, k + 2)]![j]! - p) / 2;
      return p + (q - p) * (3 - 2 * t) * t * t + (a * (1 - t) - b * t) * t * (1 - t);
    });
  });
}

function normal(a: V, b: V, c: V, d: V): V {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
  const u = d[0] - c[0], v = d[1] - c[1], w = d[2] - c[2];
  const n: V = [y * w - z * v, z * u - x * w, x * v - y * u];
  const length = Math.hypot(...n);
  return [n[0] / length, n[1] / length, n[2] / length];
}

export function addGuardianSpirit(roofs: MeshData, grid: number, groundAt: HeightAt): void {
  const [x, z] = gridPoint(grid, ...CENTER);
  const ground = groundAt(x, z), foot = ground + 0.15, yaw = grid * Math.PI / 180;
  const detail = detailOf(roofs);
  addBox(roofs, x, ground - 0.16, z, 0.87, 0.31, 0.76, yaw, [0.69, 0.60, 0.46, 1]);
  const [dx, dz] = gridPoint(grid, -0.39, 0.14);
  addBox(detail, x + dx, ground + 0.05, z + dz, 0.24, 0.076, 0.024, yaw, [0.19, 0.37, 0.31, 1]);

  for (const side of [-1, 1]) {
    const [px, pz] = gridPoint(grid, CENTER[0] - side * 1.4, CENTER[1] + 1.44);
    const y = groundAt(px, pz);
    addCylinder(detail, px, y - 0.08, pz, 0.17, 0.11, 12, [0.48, 0.47, 0.45, 1]);
    addDome(detail, px, y + 0.03, pz, 0.13, 0.095, [0.21, 0.21, 0.2, 1], 12, 3);
  }

  for (const keys of FORM) {
    const rings = sections(keys).map((k, i) => Array.from({ length: SEGMENTS }, (_, j): V => {
      const a = 2 * Math.PI * j / SEGMENTS;
      const irregularity = 1 + 0.057 * Math.sin(3 * a + i * 0.43) + 0.024 * Math.cos(5 * a - i * 0.37);
      const [dx, dz] = gridPoint(grid, (k[2]! + k[4]! * Math.sin(a) * irregularity) * STEP,
        (k[0]! + k[3]! * Math.cos(a) * irregularity) * STEP);
      return [x + dx, foot + k[1]! * STEP, z + dz];
    }));
    const first = detail.positions.length / 3;
    for (const [i, ring] of rings.entries()) {
      for (const [j, p] of ring.entries()) {
        const next = (j + 1) % SEGMENTS;
        const n = normal(rings[Math.max(0, i - 1)]![j]!, rings[Math.min(rings.length - 1, i + 1)]![j]!,
          ring[(j + SEGMENTS - 1) % SEGMENTS]!, ring[next]!);
        // Slightly greener on upward planes and polished at the folded edges.
        const light = Math.max(n[1], 0), rim = Math.pow(Math.abs(n[0]), 5);
        vert(detail, p, n, [0, 0], [0.23 + 0.35 * light + 0.13 * rim,
          0.204 + 0.38 * light + 0.11 * rim, 0.163 + 0.41 * light + 0.09 * rim, 1]);
      }
    }
    for (let i = 1; i < rings.length; i++) for (let j = 0; j < SEGMENTS; j++) {
      const a = first + (i - 1) * SEGMENTS + j, b = first + (i - 1) * SEGMENTS + (j + 1) % SEGMENTS;
      // Each section runs clockwise in Babylon coordinates. Keep the winding
      // consistent on the inside of the sharply raked wing and neck.
      detail.indices.push(a, b, b + SEGMENTS, a, b + SEGMENTS, a + SEGMENTS);
    }
    const last = first + (rings.length - 1) * SEGMENTS;
    for (let i = 1; i < SEGMENTS - 1; i++) {
      tri(detail, first, first + i, first + i + 1, [0, -1, 0]);
      tri(detail, last, last + i, last + i + 1, [0, 1, 0]);
    }
  }
}
