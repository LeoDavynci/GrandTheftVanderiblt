import type { WaveRoof } from "../../shared/buildingSpecs";
import { gridPoint } from "../../shared/grid";
import { CONFIG } from "../core/config";
import type { MeshData, V } from "./buildingGeometry";
import { face } from "./buildingMasonry";

import { waveSection } from "../../shared/waveRoof";

export function addWaveRoof(
  mesh: MeshData,
  grid: number,
  base: number,
  r: WaveRoof,
) {
  const tone = CONFIG.massing.tones;
  function at(offset: number, depth: number, y: number): V {
    const [x, z] = gridPoint(grid, r.u + offset, r.w + depth);
    return [x, base + y, z];
  }
  function normal(u: number, y: number, w: number): V {
    const len = Math.hypot(u, y, w);
    const [x, z] = gridPoint(grid, u / len, w / len);
    return [x, y / len, z];
  }
  const lip = 0.16;
  const run = r.canopyHalfWidth;
  const breaks = [
    -r.halfWidth,
    ...Array.from({ length: 49 }, (_, i) => run * (i / 24 - 1)),
    r.halfWidth,
  ];
  for (let i = 1; i < breaks.length; i++) {
    const a = breaks[i - 1]!,
      b = breaks[i]!;
    const wing = a >= run || b <= -run;
    const l = waveSection(r, a),
      h = waveSection(r, b);
    const dl = wing ? r.halfDepth : l.depth,
      dh = wing ? r.halfDepth : h.depth;
    const gradient = (h.y - l.y) / (b - a);
    for (const top of [true, false]) {
      const dy = top ? lip : 0,
        s = top ? 1 : -1;
      face(
        mesh,
        [
          at(a, -dl, l.y + dy),
          at(b, -dh, h.y + dy),
          at(b, dh, h.y + dy),
          at(a, dl, l.y + dy),
        ],
        normal(-gradient * s, s, 0),
        top ? tone.white : tone.garlandBronze,
      );
    }
    for (const side of [-1, 1]) {
      function edge(
        d1: number,
        d2: number,
        lo: number,
        hi: number,
        color: readonly number[],
      ) {
        face(
          mesh,
          [
            at(a, side * d1, l.y + lo),
            at(b, side * d2, h.y + lo),
            at(b, side * d2, h.y + hi),
            at(a, side * d1, l.y + hi),
          ],
          normal((d1 - d2) / (b - a), 0, side),
          color,
        );
      }
      edge(dl, dh, 0, lip - 0.04, tone.garlandMetal);
      edge(dl, dh, lip - 0.04, lip + 0.012, tone.white);
      if (wing) continue;
      // A second, deeper structural arch is set back behind the fascia.
      edge(r.halfDepth + 1.86, r.halfDepth + 1.86, -0.41, 0, tone.limestone);
      edge(r.halfDepth + 1.62, r.halfDepth + 1.62, -0.41, 0, tone.white);
      face(
        mesh,
        [
          at(a, side * (r.halfDepth + 1.86), l.y - 0.41),
          at(b, side * (r.halfDepth + 1.86), h.y - 0.41),
          at(b, side * (r.halfDepth + 1.62), h.y - 0.41),
          at(a, side * (r.halfDepth + 1.62), l.y - 0.41),
        ],
        normal(gradient, -1, 0),
        tone.stone,
      );
      const wall = side * (r.halfDepth - 1.15);
      face(
        mesh,
        [
          at(a, wall, r.shoulder - 0.12),
          at(b, wall, r.shoulder - 0.12),
          at(b, wall, h.y),
          at(a, wall, l.y),
        ],
        normal(0, 0, side),
        tone.garlandGlass,
      );
      edge(r.halfDepth - 1.12, r.halfDepth - 1.12, -0.22, 0, tone.stone);
    }
  }
  for (const side of [-1, 1]) {
    for (const x of [r.halfWidth, run]) {
      const d = x === run ? r.halfDepth + r.projection : r.halfDepth;
      const start = x === run ? r.halfDepth : -d;
      for (const end of x === run ? [-1, 1] : [1]) {
        face(
          mesh,
          [
            at(x * side, start * end, r.shoulder),
            at(x * side, d * end, r.shoulder),
            at(x * side, d * end, r.shoulder + lip),
            at(x * side, start * end, r.shoulder + lip),
          ],
          normal(side, 0, 0),
          tone.garlandMetal,
        );
      }
    }
  }
}
