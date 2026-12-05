// The two portals, vaulted chamber, and lateral door reveals share a graded floor.
import { passageDoor, passageGrade } from "../../shared/buildingPassage";
import type { CoveredPassage, VaultSection } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import type { MeshData, Pt, V } from "./buildingGeometry";
import { face, gothicArch } from "./buildingMasonry";

const M = CONFIG.massing;
const detail = M.collegiate.passage;
const trim = CONFIG.landmarkParts;

function arch({ width, spring, height }: VaultSection): Pt[] {
  const samples = M.masonry.archSegments;
  return Array.from({ length: samples + 1 }, (_, i): Pt => {
    const t = 2 * i / samples - 1;
    return [width * t / 2, spring + (height - spring) * gothicArch(t)];
  });
}

function outline(section: VaultSection, grow = 0): Pt[] {
  const width = section.width + grow * 2;
  return [[-width / 2, 0], ...arch({ width, spring: section.spring, height: section.height + grow }), [width / 2, 0]];
}

export function addCoveredVault(walls: MeshData, mesh: MeshData, grid: number, p: CoveredPassage,
  baseY: number, texture?: { width: number; height: number }): void {
  const [start, end] = p.u;
  const center = (p.w[0] + p.w[1]) / 2;
  const [ux, uz] = gridPoint(grid, 1, 0), [wx, wz] = gridPoint(grid, 0, 1);
  const at = (u: number, w: number, y: number): V => {
    const [x, z] = gridPoint(grid, u, center + w);
    return [x, baseY + passageGrade(p, u) + y, z];
  };
  const brick = (points: readonly V[], normal: V, x: number, z: number): void => {
    if (texture) face(walls, points, normal, undefined, (p) => [(p[0] * x + p[2] * z) / texture.width, p[1] / texture.height]);
    else face(mesh, points, normal, M.tones.brick);
  };
  const mouth = outline(p.mouth), chamber = outline(p.vault);
  const throatStart = start + detail.throat, throatEnd = end - detail.throat;
  const innerStart = throatStart + detail.transition, innerEnd = throatEnd - detail.transition;

  function connect(from: number, to: number, a: readonly Pt[], b: readonly Pt[], color: readonly number[], sides = true): void {
    const first = sides ? 0 : 1, last = a.length - (sides ? 1 : 2);
    for (let i = first; i < last; i++) {
      const [w0, y0] = a[i]!, [w1, y1] = a[i + 1]!;
      const [w2, y2] = b[i]!, [w3, y3] = b[i + 1]!;
      const dw = w1 - w0, dy = y1 - y0, length = Math.hypot(dw, dy);
      const n: V = [wx * dy / length, -dw / length, wz * dy / length];
      face(mesh, [at(from, w0, y0), at(to, w2, y2), at(to, w3, y3), at(from, w1, y1)], n, color);
    }
  }

  connect(start, throatStart, mouth, mouth, M.tones.stone);
  connect(throatStart, innerStart, mouth, chamber, M.tones.stone);
  connect(innerStart, innerEnd, chamber, chamber, M.tones.patio, false);
  connect(innerEnd, throatEnd, chamber, mouth, M.tones.stone);
  connect(throatEnd, end, mouth, mouth, M.tones.stone);

  for (const u of p.u) {
    const sign = u === start ? -1 : 1, n: V = [sign * ux, 0, sign * uz];
    const top = p.top - passageGrade(p, u);
    const half = p.mouth.width / 2;
    for (const [left, right] of [[p.w[0] - center, -half], [half, p.w[1] - center]]) {
      brick([at(u, left!, -detail.foundation), at(u, right!, -detail.foundation),
        at(u, right!, top), at(u, left!, top)], n, wx, wz);
    }
    for (let i = 1; i < mouth.length - 2; i++) {
      const [a, ay] = mouth[i]!, [b, by] = mouth[i + 1]!;
      brick([at(u, a, ay), at(u, b, by), at(u, b, top), at(u, a, top)], n, wx, wz);
    }
    let inner = mouth;
    let previous = u;
    for (const [i, thickness] of detail.portalTrim.entries()) {
      const outer = outline(p.mouth, thickness);
      const plane = u + sign * trim.bandOut * (detail.portalTrim.length - i);
      connect(previous, plane, inner, inner, M.tones.stone);
      for (let j = 0; j < inner.length - 1; j++) {
        face(mesh, [at(plane, ...inner[j]!), at(plane, ...inner[j + 1]!),
          at(plane, ...outer[j + 1]!), at(plane, ...outer[j]!)], n, i % 2 ? M.tones.patio : M.tones.stone);
      }
      inner = outer;
      previous = plane;
    }
  }

  const rib = outline({ width: p.vault.width - 2 * detail.ribDepth, spring: p.vault.spring, height: p.vault.height - detail.ribDepth });
  for (const t of detail.vaultRibs) {
    const from = innerStart + (innerEnd - innerStart - detail.ribWidth) * t, to = from + detail.ribWidth;
    connect(from, to, rib, rib, M.tones.stone, false);
    for (const [u, sign] of [[from, -1], [to, 1]] as const) {
      const n: V = [sign * ux, 0, sign * uz];
      for (let i = 1; i < chamber.length - 2; i++) {
        face(mesh, [at(u, ...chamber[i]!), at(u, ...chamber[i + 1]!),
          at(u, ...rib[i + 1]!), at(u, ...rib[i]!)], n, M.tones.stone);
      }
    }
  }

  for (const side of [-1, 1] as const) {
    const wall = side * p.vault.width / 2;
    const n: V = [-side * wx, 0, -side * wz];
    const wallStrip = (a: number, b: number, aw: number, bw: number): void => {
      brick([at(a, aw, 0), at(b, bw, 0), at(b, bw, p.vault.spring), at(a, aw, p.vault.spring)], n, ux, uz);
      band(a, b, aw, bw);
    };
    const band = (a: number, b: number, aw: number, bw: number): void => {
      for (const y of p.bands) {
        const ya = y - passageGrade(p, a), yb = y - passageGrade(p, b);
        if (Math.min(ya, yb) <= 0 || Math.max(ya, yb) + trim.bandH >= p.mouth.spring) continue;
        const outside = side * trim.bandOut;
        face(mesh, [at(a, aw - outside, ya), at(b, bw - outside, yb),
          at(b, bw - outside, yb + trim.bandH), at(a, aw - outside, ya + trim.bandH)], n, trim.stone);
      }
    };
    const mouthWall = side * p.mouth.width / 2;
    band(start, throatStart, mouthWall, mouthWall);
    band(throatStart, innerStart, mouthWall, wall);
    band(innerEnd, throatEnd, wall, mouthWall);
    band(throatEnd, end, mouthWall, mouthWall);
    let cursor = innerStart;
    for (const recess of p.recesses.filter((r) => r.side === side).sort((a, b) => a.u - b.u)) {
      const door = passageDoor(p, recess);
      const back = door.w - center;
      const [left, right] = [door.u - door.width / 2, door.u + door.width / 2];
      const section = { width: door.width, spring: door.height - recess.rise, height: door.height };
      const opening = outline(section);
      const frame = outline(section, detail.recessTrim);
      const lip = wall - side * trim.bandOut;
      wallStrip(cursor, left, wall, wall);
      for (const [a, dir] of [[left, 1], [right, -1]] as const) {
        face(mesh, [at(a, lip, 0), at(a, back, 0), at(a, back, section.spring),
          at(a, lip, section.spring)], [dir * ux, 0, dir * uz], M.tones.stone);
      }
      for (let i = 0; i < opening.length - 1; i++) {
        const [offsetA, ya] = opening[i]!, [offsetB, yb] = opening[i + 1]!;
        const a = door.u + offsetA, b = door.u + offsetB;
        const [outerA, oa] = frame[i]!, [outerB, ob] = frame[i + 1]!;
        if (b > a) {
          const run = b - a, rise = yb - ya, length = Math.hypot(run, rise);
          brick([at(a, wall, ya), at(b, wall, yb), at(b, wall, p.vault.spring), at(a, wall, p.vault.spring)], n, ux, uz);
          face(mesh, [at(a, lip, ya), at(a, back, ya), at(b, back, yb), at(b, lip, yb)],
            [ux * rise / length, -run / length, uz * rise / length], M.tones.stone);
        }
        face(mesh, [at(a, lip, ya), at(b, lip, yb), at(door.u + outerB, lip, ob),
          at(door.u + outerA, lip, oa)], n, M.tones.stone);
      }
      brick([at(left, back, 0), at(right, back, 0), at(right, back, door.height + detail.recessTrim),
        at(left, back, door.height + detail.recessTrim)], n, ux, uz);
      cursor = right;
    }
    wallStrip(cursor, innerEnd, wall, wall);
  }
}
