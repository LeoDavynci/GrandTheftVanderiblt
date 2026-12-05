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
import { patchNoise } from "./groundTextures";
import { brownAmount, dirtAmount } from "./terrainMath";
import { fittedTerracePaths, type PathJson } from "./paths";

const G = CONFIG.grass;
type HeightAt = (x: number, z: number) => number;

const hash = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** One tuft variant: blades with their own angle, spread, length, lean and width, dark at the root and light at the tip. Normals point up so tufts light like the ground. */
function tuftMesh(scene: Scene, variant: number): Mesh {
  const V = G.variants[variant]!, pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let b = 0; b < V.blades; b++) {
    const k = variant * 50 + b * 7, a = hash(k) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), rr = V.spread * Math.sqrt(hash(k + 1)), ar = hash(k + 5) * Math.PI * 2, rx = Math.cos(ar) * rr, rz = Math.sin(ar) * rr, lean = G.lean * V.lean * (0.5 + hash(k + 2));
    const h = G.height * V.height * (0.55 + 0.6 * hash(k + 3)), w = G.width * (0.7 + 0.7 * hash(k + 4)), tx = -sa * w / 2, tz = ca * w / 2, n = pos.length / 3;
    // Three rings up the blade: narrow at the root, widest in the middle, a blunt narrow tip. The blade curves outward along its lean and the tip droops.
    G.profile.forEach((pw, ring) => {
      const t = ring / (G.profile.length - 1), out = lean * G.bend * t * t, // roots are scattered over a disc, independent of the direction each blade leans
         y = h * t * (1 - G.droop * t), c = G.root.map((v, i) => v + (G.tip[i]! - v) * t);
      pos.push(rx + ca * out - tx * pw, y, rz + sa * out - tz * pw, rx + ca * out + tx * pw, y, rz + sa * out + tz * pw);
      col.push(...c, 1, ...c, 1); nor.push(0, 1, 0, 0, 1, 0);
      if (ring) { const q = n + (ring - 1) * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    });
  }
  const m = new Mesh("grassTuft" + variant, scene), vd = new VertexData();
  vd.positions = pos; vd.colors = col; vd.normals = nor; vd.indices = idx;
  vd.applyToMesh(m);
  return m;
}

/** A faint round shadow under each tuft: a flat fan, darkest at the middle and transparent at the rim. */
function spotMesh(scene: Scene): Mesh {
  const pos = [0, 0, 0], col: number[] = [...G.spotColor, G.spotAlpha], nor = [0, 1, 0], idx: number[] = [], N = 8;
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2;
    pos.push(Math.cos(a), 0, Math.sin(a)); col.push(...G.spotColor, 0); nor.push(0, 1, 0);
    idx.push(0, 1 + ((k + 1) % N), 1 + k); // wound so the face points up
  }
  const m = new Mesh("grassSpot", scene), vd = new VertexData();
  vd.positions = pos; vd.colors = col; vd.normals = nor; vd.indices = idx;
  vd.applyToMesh(m);
  m.hasVertexAlpha = true;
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
  const mat = new StandardMaterial("grassMat", scene), spotMat = new StandardMaterial("grassSpotMat", scene);
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  spotMat.specularColor = Color3.Black();
  spotMat.disableLighting = true;
  spotMat.emissiveColor = Color3.White(); // vertex color is the whole look, not lit
  spotMat.zOffset = -2; // wins the depth test against the ground it lies on
  spotMat.disableDepthWrite = true;
  spotMat.alphaMode = 2;
  spotMat.needDepthPrePass = false;
  // One mesh per tuft variant plus the shadow spots, each with its own instance buffers.
  const layers = [...G.variants.map((_, v) => ({ mesh: tuftMesh(scene, v), m: new Float32Array(G.max * 16), c: new Float32Array(G.max * 4), n: 0, mat })), { mesh: spotMesh(scene), m: new Float32Array(G.max * 16), c: new Float32Array(G.max * 4).fill(1), n: 0, mat: spotMat }];
  for (const L of layers) {
    L.mesh.material = L.mat;
    L.mesh.isPickable = false;
    L.mesh.alwaysSelectAsActiveMesh = true;
    L.mesh.isVisible = false;
    L.mesh.thinInstanceSetBuffer("matrix", L.m, 16, false);
    L.mesh.thinInstanceSetBuffer("color", L.c, 4, false);
    L.mesh.thinInstanceCount = 0;
  }
  const spots = layers[layers.length - 1]!;
  const cache = new Map<string, PropPoint[]>(), cfg = { cell: G.cell, spacing: G.spacing, keep: G.keep, seed: G.seed };
  let lastKey = "";

  let total = 0;
  const place = (x: number, z: number, t: number, yaw: number): void => {
        // Dry straw grows in big coherent patches (low-frequency noise, wrapped every 240 m), taller than the green lawn, like the Stanford fields.
        const u = ((x / 240) % 1 + 1) % 1, v = ((z / 240) % 1 + 1) % 1;
        const nz = 0.65 * tileNoise(u, v, 6, G.seed) + 0.35 * tileNoise(u, v, 24, G.seed + 1);
        // Straw only grows where the terrain itself shows bare dirt (same noise as the ground tint), so grass over green ground stays green.
        const L = CONFIG.terrainLook, bare = Math.min(1, dirtAmount(patchNoise(x * L.dirtScale + 37.5, z * L.dirtScale - 91.25), L.dirtThreshold, L.dirtMax) / L.dirtMax * G.bareGain);
        const dry = Math.min(1, Math.max(0, (nz - G.dryAt) / 0.08)) * bare, d = G.dryColors[Math.floor(((t * 13) % 1) * G.dryColors.length)]!;
        // Perlin-style noise: broad patches turn the lawn from green toward brown, fine noise jitters each tuft's shade.
        const fine = tileNoise(u, v, 160, G.seed + 7);
        const brown = brownAmount(x, z), gi = t * G.colors.length * 0.999, g0 = G.colors[Math.floor(gi)]!, g1 = G.colors[Math.min(G.colors.length - 1, Math.floor(gi) + 1)]!, bi = G.browns[Math.floor(((t * 5) % 1) * G.browns.length)]!, jit = 1 + G.jitter * (fine - 0.5) * 2 + G.tuftJitter * (hash(t * 977) - 0.5) * 2;
        const g = [0, 1, 2].map((c) => (g0[c]! + (g1[c]! - g0[c]!) * (gi % 1) + (bi[c]! - g0[c]!) * brown) * jit) as [number, number, number];
        // Every tuft gets its own variant, width, depth, height and a little lean-free yaw, so no two clusters match.
        const t1 = hash(t * 313 + 1), t2 = hash(t * 313 + 2), t3 = hash(t * 313 + 3), vi = Math.floor(hash(t * 313 + 4) * G.variants.length);
        const base = (0.7 + 0.8 * t1) * (1 + dry * G.dryTall), sx = base * (0.7 + 0.6 * t2), sz = base * (0.7 + 0.6 * t3), sy = base * (0.65 + 0.7 * hash(t * 313 + 5));
        const y = heightAt(x, z), T = layers[vi]!;
        writeMatrix(T.m, T.n, x, y, z, yaw, sx, sy, sz);
        T.c.set([g[0] + (d[0] - g[0]) * dry, g[1] + (d[1] - g[1]) * dry, g[2] + (d[2] - g[2]) * dry, 1], T.n * 4);
        T.n++;
        const r = G.spotRadius * (0.8 + 0.5 * hash(t * 313 + 6)) * Math.max(sx, sz);
        writeMatrix(spots.m, spots.n++, x, y + 0.02, z, 0, r, 1, r);
        total++;
  };

  const rebuild = (cx: number, cz: number, camX: number, camZ: number): void => {
    total = 0;
    for (const L of layers) L.n = 0;
    for (let i = -G.radiusCells; i <= G.radiusCells && total < G.max; i++) for (let j = -G.radiusCells; j <= G.radiusCells && total < G.max; j++) {
      if (i * i + j * j > G.radiusCells * G.radiusCells + 1) continue; // round, not square
      for (const p of cache.get(`${cx + i},${cz + j}`) ?? []) {
        if (total >= G.max) break;
        // Density tapers with distance from the camera: each tuft has a fixed random rank and survives while its rank is under the falloff, so far lawns thin out smoothly instead of popping.
        const dist = Math.hypot(p.x - camX, p.z - camZ), keepFrac = Math.min(1, Math.max(0, (G.taperFar - dist) / (G.taperFar - G.taperNear))) ** G.taperPow;
        if (hash(p.t * 211 + 9) >= keepFrac) continue;
        place(p.x, p.z, p.t, p.yaw);
        if (dist < G.denseDist && total < G.max) { // extra bunches close to the camera, at an offset with their own random look
          const t2 = (p.t * 7.31 + 0.37) % 1, a2 = hash(p.t * 53 + 1) * Math.PI * 2, o = G.denseOffset * (0.5 + hash(p.t * 53 + 2));
          place(p.x + Math.cos(a2) * o, p.z + Math.sin(a2) * o, t2, p.yaw + 2.1);
        }
      }
    }
    for (const T of layers) {
      T.mesh.thinInstanceCount = T.n;
      T.mesh.isVisible = T.n > 0; // a mesh with no instances must not render: Babylon compiles an instance-color shader without INSTANCES and fails
      T.mesh.thinInstancePartialBufferUpdate("matrix", T.m.subarray(0, T.n * 16), 0);
      T.mesh.thinInstancePartialBufferUpdate("color", T.c.subarray(0, T.n * 4), 0);
    }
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
      const gx = cam.globalPosition.x, gz = cam.globalPosition.z, key = `${Math.floor(gx / G.refreshStep)},${Math.floor(gz / G.refreshStep)},${need.length > G.cellsPerFrame ? "p" : "d"}`; // the taper follows the camera, so refresh every few meters
      if (need.length > 0 || key !== lastKey) { rebuild(cx, cz, gx, gz); lastKey = key; }
      if (cache.size > 400) for (const k of cache.keys()) { const [x, z] = k.split(",").map(Number) as [number, number]; if (Math.abs(x - cx) > G.radiusCells + 3 || Math.abs(z - cz) > G.radiusCells + 3) cache.delete(k); }
    },
    dispose() { layers.forEach((L) => L.mesh.dispose()); mat.dispose(); spotMat.dispose(); },
  };
}
