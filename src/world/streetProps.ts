import { distanceToPeabodyBridge } from "./peabodyBridgeLayout";
import type { Colliders } from "../props/colliders";
import { CAMPUS_FITS_COMMONS } from "../../shared/campusFitsCommons";
import { WYATT_CENTER } from "../../shared/wyattCenterFit";
import { COMMONS_CENTER } from "../../shared/commonsCenterFit";
import { CAMPUS_FITS_CORE } from "../../shared/campusFitsCore";
import { CARMICHAEL, CARMICHAEL_SHRUBS } from "../../shared/carmichaelFit";
import { gridPoint, toGrid } from "../../shared/grid";
import { KISSAM_BIKE_RACKS, inKissamFront } from "../../shared/kissamFrontFit";
import { inPlayZone } from "../../shared/playZone";
import { ZEPPOS } from "../../shared/zepposFit";
import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, Vector3, VertexBuffer } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import { writeMatrix } from "../props/instanceLod";
import { InstanceSet } from "../props/instanceSet";
import { massingKeepOuts } from "../props/massingKeepOut";
import { makeGroundTest, placeStreetProps, type PropPoint } from "../props/streetProps";
import { pointInRing } from "./buildingParts";
import { buildingBase } from "./buildingBase";
import { terrainSurfaceAt } from "./buildingFacadeGrade";
import { fittedTerracePaths, type PathJson } from "./paths";

const S = CONFIG.streetProps;
type HeightAt = (x: number, z: number) => number;
type Rgb = readonly [number, number, number];

function paint(m: Mesh, [r, g, b]: Rgb): Mesh {
  const c: number[] = [];
  for (let i = 0; i < m.getTotalVertices(); i++) c.push(r, g, b, 1);
  m.setVerticesData(VertexBuffer.ColorKind, c);
  return m;
}

function merged(name: string, parts: Mesh[]): Mesh {
  const m = Mesh.MergeMeshes(parts, true, true, undefined, false, false) as Mesh;
  m.name = name;
  return m;
}

// Unit meshes sit on y=0. Hedges and flower beds share one white blob that instance colors tint.
function blobLevels(scene: Scene): Mesh[] {
  return [6, 3].map((seg, k) => {
    const s = MeshBuilder.CreateSphere("b", { diameter: 1, segments: seg }, scene);
    s.position.y = 0.4; s.bakeCurrentTransformIntoVertices();
    return merged(`street_blob_${k}`, [paint(s, [1, 1, 1])]);
  });
}

// Bins and bollards: one cylinder tinted per instance.
function postLevels(scene: Scene): Mesh[] {
  return [10, 5].map((tess, k) => {
    const c = MeshBuilder.CreateCylinder("p", { height: 1, diameter: 1, tessellation: tess }, scene);
    c.position.y = 0.5; c.bakeCurrentTransformIntoVertices();
    return merged(`street_post_${k}`, [paint(c, [1, 1, 1])]);
  });
}

// Bike rack: three hoops close up, one slab far away.
function rackLevels(scene: Scene): Mesh[] {
  const metal: Rgb = [0.55, 0.57, 0.6];
  const box = (w: number, h: number, d: number, x: number, y: number) => {
    const b = MeshBuilder.CreateBox("r", { width: w, height: h, depth: d }, scene);
    b.position.set(x, y, 0); b.bakeCurrentTransformIntoVertices();
    return paint(b, metal);
  };
  const near: Mesh[] = [];
  for (const x of [-0.4, 0, 0.4]) near.push(box(0.04, 0.7, 0.04, x, 0.35), box(0.04, 0.04, 0.5, x, 0.7));
  near.push(box(1, 0.03, 0.03, 0, 0.35));
  return [merged("street_rack_0", near), merged("street_rack_1", [box(1, 0.7, 0.05, 0, 0.35)])];
}

function kissamRackLevels(scene: Scene): Mesh[] {
  const { size: [width, height, depth], collarRadius, collar } = S.kissamRack;
  const [r, g, b] = CONFIG.massing.tones.iron;
  const metal: Rgb = [r, g, b];
  return [true, false].map((close, level) => {
    const post = MeshBuilder.CreateBox("rackPost", { width, height, depth }, scene);
    post.position.y = height / 2;
    post.bakeCurrentTransformIntoVertices();
    const parts = [post];
    if (close) for (const side of [-1, 1]) {
      const path = collar.map(([x, y]) => new Vector3(side * x, y, 0));
      parts.push(MeshBuilder.CreateTube("rackCollar", { path, radius: collarRadius, tessellation: 6 }, scene));
    }
    return merged(`street_kissamRack_${level}`, parts.map((part) => paint(part, metal)));
  });
}

const HEDGE: readonly Rgb[] = [[0.16, 0.36, 0.14], [0.2, 0.42, 0.16], [0.13, 0.3, 0.12]];
const FLOWER: readonly Rgb[] = [[0.9, 0.2, 0.3], [0.95, 0.8, 0.2], [0.7, 0.35, 0.85], [0.95, 0.95, 0.9]];
const BIN: Rgb = [0.12, 0.25, 0.18], BOLLARD: Rgb = [0.35, 0.36, 0.38];

interface Item { p: PropPoint; y?: number; size: readonly number[]; color: Rgb }

function makeSet(scene: Scene, levels: Mesh[], items: Item[], heightAt: HeightAt, mat: StandardMaterial): InstanceSet | null {
  if (!items.length) { levels.forEach((l) => l.dispose()); return null; }
  const m = new Float32Array(items.length * 16), col = new Float32Array(items.length * 4);
  items.forEach(({ p, y, size, color }, i) => {
    writeMatrix(m, i, p.x, y ?? heightAt(p.x, p.z), p.z, p.yaw, size[0]!, size[1]!, size[2]!);
    col.set([color[0], color[1], color[2], 1], i * 4);
  });
  levels.forEach((l) => (l.material = mat));
  return new InstanceSet(scene, levels, m, col, { farDist: S.lodFar, nearRadius: CONFIG.props.nearRadius, cosHalf: CONFIG.props.cosHalf, refillSec: CONFIG.props.refillSec });
}

const vary = (size: readonly number[], t: number): readonly number[] => size.map((v) => v * (0.8 + 0.4 * t));
const pick = <T>(a: readonly T[], t: number): T => a[Math.min(a.length - 1, Math.floor(t * a.length))]!;

export async function loadStreetProps(scene: Scene, heightAt: HeightAt = () => 0, colliders?: Colliders): Promise<System | null> {
  let paths: PathJson[], buildings: { id: string; footprint: [number, number][] }[];
  try {
    const [pr, br] = await Promise.all([fetch("/world/paths.json"), fetch("/world/buildings.json")]);
    if (!pr.ok || !br.ok) throw new Error("missing world data");
    paths = await pr.json(); buildings = await br.json();
  } catch {
    return null; // optional data, no street props without it
  }
  const raw = placeStreetProps(buildings.map((b) => b.footprint), paths.flatMap(fittedTerracePaths), S);
  const rand = CAMPUS_FITS_CORE["way/1465205768"];
  const deck = rand?.slabs?.filter((slab) => slab.facadeGrade) ?? [];
  const zepposGround = makeGroundTest([], massingKeepOuts(ZEPPOS), S.pathMargin);
  const commons = [...Object.values(CAMPUS_FITS_COMMONS), ...Object.values(COMMONS_CENTER), ...Object.values(WYATT_CENTER)];
  const commonsPaving = commons.flatMap((fit) => fit?.pavements?.map(({ points }) =>
    points.map(([u, w]) => gridPoint(fit.grid, u, w))) ?? []);
  const commonsDecks = commons.flatMap((fit) => fit?.slabs?.filter((slab) => slab.facadeGrade).map(({ u, w }) => ({
    minU: u[0], maxU: u[1], minW: w[0], maxW: w[1], grid: fit.grid,
  })) ?? []);
  const keep = <T extends { x: number; z: number }>(list: readonly T[]) => list.filter((p) => {
    if (!inPlayZone(p.x, p.z) || distanceToPeabodyBridge(p.x, p.z) <= CONFIG.peabodyBridge.vegetationClearance || !zepposGround.free(p.x, p.z)) return false;
    const lewis = S.lewisApproach;
    if (Math.hypot(p.x - lewis.x, p.z - lewis.z) < lewis.clearRadius) return false;
    if (commonsPaving.some((ring) => pointInRing(p.x, p.z, ring))) return false;
    if (commonsDecks.some(({ minU, maxU, minW, maxW, grid }) => {
      const [u, w] = toGrid(grid, p.x, p.z);
      return u >= minU && u <= maxU && w >= minW && w <= maxW;
    })) return false;
    if (!rand) return true;
    const [u, w] = toGrid(rand.grid, p.x, p.z);
    return !deck.some((slab) => u >= slab.u[0] && u <= slab.u[1] && w >= slab.w[0] && w <= slab.w[1]);
  });
  const r = { ...raw, hedges: keep(raw.hedges), flowers: keep(raw.flowers), bins: keep(raw.bins), bollards: keep(raw.bollards), racks: keep(raw.racks).filter(({ x, z }) => !inKissamFront(x, z)) };
  const CC = CONFIG.colliders;
  for (const [list, rad, h] of [[r.bins, CC.binR, S.binSize[1]], [r.bollards, CC.bollardR, S.bollardSize[1]], [r.racks, CC.rackR, S.rackSize[1]]] as const)
    for (const q of list) colliders?.add({ x: q.x, z: q.z, r: rad, y0: heightAt(q.x, q.z), h });
  const mat = new StandardMaterial("streetProps", scene);
  mat.specularColor = Color3.Black();
  const carmichael = buildings.find((building) => building.id === "relation/19167610");
  const campusShrubs: Item[] = [];
  if (carmichael) {
    const { baseY } = buildingBase(carmichael.footprint, heightAt);
    CARMICHAEL_SHRUBS.forEach((shrub, i) => {
      const [x, z] = gridPoint(CARMICHAEL.grid, shrub.u, shrub.w);
      const t = i % HEDGE.length / HEDGE.length;
      campusShrubs.push({ p: { x, z, t, yaw: 0 }, y: baseY + shrub.y, size: vary(S.hedgeSize, t), color: pick(HEDGE, t) });
    });
  }
  const blobs: Item[] = [
    ...campusShrubs,
    ...r.hedges.map((p) => ({ p, size: vary(S.hedgeSize, p.t), color: pick(HEDGE, p.t) })),
    ...r.flowers.map((p) => ({ p, size: S.flowerSize, color: pick(FLOWER, p.t) })),
  ];
  const posts: Item[] = [
    ...r.bins.map((p) => ({ p, size: S.binSize, color: BIN })),
    ...r.bollards.map((p) => ({ p, size: S.bollardSize, color: BOLLARD })),
  ];
  const racks: Item[] = r.racks.map((p) => ({ p, size: S.rackSize, color: [1, 1, 1] as Rgb }));
  const kissamRacks: Item[] = KISSAM_BIKE_RACKS.map((p) => {
    const { x, z } = p;
    const y = terrainSurfaceAt(heightAt, x, z) + CONFIG.massing.plazaLift - CONFIG.massing.checkerH;
    colliders?.add({ x, z, r: S.kissamRack.collisionRadius, y0: y, h: S.kissamRack.size[1] });
    return { p, y, size: [1, 1, 1], color: [1, 1, 1] };
  });
  const sets = [
    makeSet(scene, blobLevels(scene), blobs, heightAt, mat),
    makeSet(scene, postLevels(scene), posts, heightAt, mat),
    makeSet(scene, rackLevels(scene), racks, heightAt, mat),
    makeSet(scene, kissamRackLevels(scene), kissamRacks, heightAt, mat),
  ].filter((s): s is InstanceSet => s !== null);
  return { update: (dt) => sets.forEach((s) => s.update(dt)), dispose: () => { sets.forEach((s) => s.dispose()); mat.dispose(); } };
}
