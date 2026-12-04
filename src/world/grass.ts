import { Color3, Mesh, Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { massingKeepOuts } from "../props/massingKeepOut";
import { grassCell } from "../props/grassField";
import { writeMatrix } from "../props/instanceLod";
import { makeGroundTest, type PropPoint } from "../props/streetProps";
import type { Massing } from "../../shared/buildingSpecs";
import { inPlayZone } from "../../shared/playZone";
import { tileNoise } from "./foliageMaterial";
import { fittedTerracePaths, type PathJson } from "./paths";

const G = CONFIG.grass;
type HeightAt = (x: number, z: number) => number;

/** One tuft: a few flat tapered blades fanned out, dark at the root and light at the tip. Normals point up so tufts light like the ground. */
function tuftMesh(scene: Scene): Mesh {
  const pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let b = 0; b < G.blades; b++) {
    const a = (b / G.blades) * Math.PI * 2 + b * 0.7, ca = Math.cos(a), sa = Math.sin(a), r = 0.1, lean = G.lean, h = G.height * (0.75 + 0.25 * ((b * 37) % 5) / 4);
    const tx = -sa * G.width / 2, tz = ca * G.width / 2, n = pos.length / 3;
    pos.push(ca * r - tx, 0, sa * r - tz, ca * r + tx, 0, sa * r + tz, ca * (r + lean), h, sa * (r + lean));
    col.push(0.62, 0.62, 0.62, 1, 0.62, 0.62, 0.62, 1, 1.18, 1.18, 1.18, 1);
    nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    idx.push(n, n + 1, n + 2);
  }
  const m = new Mesh("grassTuft", scene), vd = new VertexData();
  vd.positions = pos; vd.colors = col; vd.normals = nor; vd.indices = idx;
  vd.applyToMesh(m);
  return m;
}

/** Instanced grass tufts on free ground near the camera, rebuilt a few cells at a time as the camera moves. */
export async function loadGrass(scene: Scene, heightAt: HeightAt = () => 0): Promise<System | null> {
  let paths: PathJson[], buildings: { footprint: [number, number][] }[];
  try {
    const [pr, br] = await Promise.all([fetch("/world/paths.json"), fetch("/world/buildings.json")]);
    if (!pr.ok || !br.ok) throw new Error("missing world data");
    paths = await pr.json(); buildings = await br.json();
  } catch { return null; } // optional data, no grass tufts without it
  let specs: { id: string; massing?: Massing }[] = [];
  try { const sr = await fetch("/world/building-specs.json"); if (sr.ok) specs = await sr.json(); } catch { /* grass still avoids OSM paths and plazas */ }
  const { free } = makeGroundTest(buildings.map((b) => b.footprint), [...paths.flatMap(fittedTerracePaths), ...specs.flatMap((sp) => massingKeepOuts(sp.massing))], G.pathMargin);
  const mesh = tuftMesh(scene), mat = new StandardMaterial("grassMat", scene);
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  mesh.material = mat;
  mesh.isPickable = false;
  mesh.alwaysSelectAsActiveMesh = true;
  mesh.isVisible = false;
  const matrices = new Float32Array(G.max * 16), colors = new Float32Array(G.max * 4);
  mesh.thinInstanceSetBuffer("matrix", matrices, 16, false);
  mesh.thinInstanceSetBuffer("color", colors, 4, false);
  mesh.thinInstanceCount = 0;
  const cache = new Map<string, PropPoint[]>(), cfg = { cell: G.cell, spacing: G.spacing, keep: G.keep, seed: G.seed };
  let lastKey = "";

  const rebuild = (cx: number, cz: number): void => {
    let n = 0;
    for (let i = -G.radiusCells; i <= G.radiusCells && n < G.max; i++) for (let j = -G.radiusCells; j <= G.radiusCells && n < G.max; j++) {
      if (i * i + j * j > G.radiusCells * G.radiusCells + 1) continue; // round, not square
      for (const p of cache.get(`${cx + i},${cz + j}`) ?? []) {
        if (n >= G.max) break;
        // Dry straw grows in big coherent patches (low-frequency noise, wrapped every 240 m), taller than the green lawn, like the Stanford fields.
        const u = ((p.x / 240) % 1 + 1) % 1, v = ((p.z / 240) % 1 + 1) % 1;
        const nz = 0.65 * tileNoise(u, v, 6, G.seed) + 0.35 * tileNoise(u, v, 24, G.seed + 1);
        const dry = Math.min(1, Math.max(0, (nz - G.dryAt) / 0.08)), g = G.colors[Math.floor(p.t * G.colors.length * 0.999)]!, d = G.dryColors[Math.floor(((p.t * 13) % 1) * G.dryColors.length)]!;
        const s = (0.8 + 0.6 * ((p.t * 7) % 1)) * (1 + dry * G.dryTall);
        writeMatrix(matrices, n, p.x, heightAt(p.x, p.z), p.z, p.yaw, s, s, s);
        colors.set([g[0] + (d[0] - g[0]) * dry, g[1] + (d[1] - g[1]) * dry, g[2] + (d[2] - g[2]) * dry, 1], n * 4);
        n++;
      }
    }
    mesh.thinInstanceCount = n;
    mesh.isVisible = n > 0; // a mesh with no instances must not render: Babylon compiles an instance-color shader without INSTANCES and fails
    mesh.thinInstancePartialBufferUpdate("matrix", matrices.subarray(0, n * 16), 0);
    mesh.thinInstancePartialBufferUpdate("color", colors.subarray(0, n * 4), 0);
  };

  return {
    update() {
      const cam = scene.activeCamera;
      if (!cam) return;
      const cx = Math.floor(cam.globalPosition.x / G.cell), cz = Math.floor(cam.globalPosition.z / G.cell);
      const need: [number, number, number][] = [];
      for (let i = -G.radiusCells; i <= G.radiusCells; i++) for (let j = -G.radiusCells; j <= G.radiusCells; j++)
        if (i * i + j * j <= G.radiusCells * G.radiusCells + 1 && !cache.has(`${cx + i},${cz + j}`)) need.push([cx + i, cz + j, i * i + j * j]);
      need.sort((a, b) => a[2] - b[2]);
      for (const [x, z] of need.slice(0, G.cellsPerFrame)) cache.set(`${x},${z}`, grassCell(x, z, cfg, (px, pz) => inPlayZone(px, pz) && free(px, pz)));
      const key = `${cx},${cz},${need.length > G.cellsPerFrame ? "p" : "d"}`;
      if (need.length > 0 || key !== lastKey) { rebuild(cx, cz); lastKey = key; }
      if (cache.size > 400) for (const k of cache.keys()) { const [x, z] = k.split(",").map(Number) as [number, number]; if (Math.abs(x - cx) > G.radiusCells + 3 || Math.abs(z - cz) > G.radiusCells + 3) cache.delete(k); }
    },
    dispose() { mesh.dispose(); mat.dispose(); },
  };
}
