import { Color3, DynamicTexture, Mesh, MeshBuilder, Scene, StandardMaterial, VertexBuffer, Constants } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { writeMatrix } from "../props/instanceLod";
import { InstanceSet } from "../props/instanceSet";
import { lampPoints, type LampPoint } from "../props/lampPoints";
import type { PathJson } from "./paths";
import { poolAlpha } from "./nightMath";
import type { Colliders } from "../props/colliders";
import { inPlayZone } from "../../shared/playZone";
import { ROTHSCHILD_COURT_LAMPS } from "../../shared/rothschildFit";
import { KISSAM_FRONT_LAMPS, inKissamFront } from "../../shared/kissamFrontFit";

const L = CONFIG.lamps, N = CONFIG.night;
type HeightAt = (x: number, z: number) => number;

function paint(m: Mesh, [r, g, b]: readonly [number, number, number]): Mesh {
  const c: number[] = [];
  for (let i = 0; i < m.getTotalVertices(); i++) c.push(r, g, b, 1);
  m.setVerticesData(VertexBuffer.ColorKind, c);
  return m;
}

// Unit lamp: pole of height 1 and a head on top. Poles are dark metal, heads are a separate set so only they glow at night.
function levels(scene: Scene, kind: "pole" | "head"): Mesh[] {
  const make = (tess: number) => {
    const parts: Mesh[] = [];
    if (kind === "pole") {
      const pole = MeshBuilder.CreateCylinder("p", { height: 0.92, diameterTop: 0.012, diameterBottom: 0.022, tessellation: tess }, scene);
      pole.position.y = 0.46; pole.bakeCurrentTransformIntoVertices();
      parts.push(paint(pole, [0.12, 0.13, 0.14]));
      const base = MeshBuilder.CreateCylinder("b", { height: 0.06, diameter: 0.05, tessellation: tess }, scene);
      base.position.y = 0.03; base.bakeCurrentTransformIntoVertices();
      parts.push(paint(base, [0.1, 0.1, 0.11]));
    } else {
      const head = MeshBuilder.CreateSphere("h", { diameter: 0.07, segments: tess > 5 ? 6 : 3 }, scene);
      head.position.y = 0.96; head.bakeCurrentTransformIntoVertices();
      parts.push(paint(head, [1, 0.95, 0.8]));
    }
    return Mesh.MergeMeshes(parts, true, true, undefined, false, false) as Mesh;
  };
  const a = make(8), b = make(4);
  a.name = `lamp_${kind}_0`; b.name = `lamp_${kind}_1`;
  return [a, b];
}

/** Lamp positions for every qualifying path (pure given the data). */
export function allLamps(paths: readonly PathJson[]): LampPoint[] {
  const out: LampPoint[] = [];
  paths.forEach((p, i) => {
    if (p.area || !L.kinds.includes(p.kind)) return;
    out.push(...lampPoints(p.points, L.spacing, p.width / 2 + L.sideGap, i % 2 === 0));
  });
  return out;
}

export async function loadLamps(scene: Scene, heightAt: HeightAt = () => 0, colliders?: Colliders): Promise<{ system: System; glow: StandardMaterial } | null> {
  let paths: PathJson[];
  try {
    const res = await fetch("/world/paths.json");
    if (!res.ok) throw new Error(String(res.status));
    paths = await res.json();
  } catch {
    return null; // paths.json is optional, no lamps without it
  }
  const lamps = [
    ...allLamps(paths).filter((l) => !inKissamFront(l.x, l.z)).map((l) => ({ ...l, height: L.height })),
    ...KISSAM_FRONT_LAMPS.map((l) => ({ ...l, height: L.height })),
    ...ROTHSCHILD_COURT_LAMPS.map((l) => ({ ...l, height: L.rothschildHeight })),
  ].filter((l) => inPlayZone(l.x, l.z));
  if (!lamps.length) return null;
  for (const l of lamps) colliders?.add({ x: l.x, z: l.z, r: CONFIG.colliders.lampR, y0: heightAt(l.x, l.z), h: l.height });
  const m = new Float32Array(lamps.length * 16);
  lamps.forEach((l, i) => writeMatrix(m, i, l.x, heightAt(l.x, l.z), l.z, 0, l.height, l.height, l.height));
  const colors = new Float32Array(lamps.length * 4).fill(1);
  const opts = { farDist: L.lodFar, nearRadius: CONFIG.props.nearRadius, cosHalf: CONFIG.props.cosHalf, refillSec: CONFIG.props.refillSec };

  const poleMat = new StandardMaterial("lampPole", scene);
  poleMat.specularColor = Color3.Black();
  const glow = new StandardMaterial("lampGlow", scene);
  glow.specularColor = Color3.Black();
  glow.emissiveColor = Color3.Black(); // Lighting raises this after dark
  glow.metadata = { glow: [...L.glow] };
  const poles = levels(scene, "pole"), heads = levels(scene, "head");
  poles.forEach((p) => (p.material = poleMat));
  heads.forEach((h) => (h.material = glow));
  // One flat disc, thin-instanced under every lamp. Its alpha follows the lamp head emissive level that Lighting already drives.
  const tex = new DynamicTexture("lampPoolTex", 64, scene, false);
  const ctx = tex.getContext();
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 64); tex.hasAlpha = true; tex.update();
  const poolMat = new StandardMaterial("lampPool", scene);
  poolMat.disableLighting = true;
  poolMat.emissiveColor = new Color3(...N.poolColor);
  poolMat.opacityTexture = tex;
  poolMat.alphaMode = Constants.ALPHA_ADD;
  poolMat.alpha = 0;
  poolMat.backFaceCulling = false;
  poolMat.disableDepthWrite = true;
  poolMat.zOffset = -2;
  const pool = MeshBuilder.CreateDisc("lampPool", { radius: 1, tessellation: 24 }, scene);
  pool.rotation.x = Math.PI / 2; pool.bakeCurrentTransformIntoVertices(); // face up
  pool.material = poolMat; pool.isPickable = false; pool.alwaysSelectAsActiveMesh = true;
  const pm = new Float32Array(lamps.length * 16);
  lamps.forEach((l, i) => writeMatrix(pm, i, l.x, heightAt(l.x, l.z) + N.poolLift, l.z, 0, N.poolRadius, 1, N.poolRadius));
  pool.thinInstanceSetBuffer("matrix", pm, 16, true);
  pool.setEnabled(false);

  const sets = [new InstanceSet(scene, poles, m, colors, opts), new InstanceSet(scene, heads, m, colors, opts)];
  const update = (dt: number): void => {
    sets.forEach((s) => s.update(dt));
    const a = poolAlpha(glow.emissiveColor.r, L.glow[0]);
    poolMat.alpha = a;
    pool.setEnabled(a > 0.01);
  };
  return { system: { update, dispose: () => { sets.forEach((s) => s.dispose()); pool.dispose(); poolMat.dispose(); tex.dispose(); } }, glow };
}
