import { Mesh, MeshBuilder, type Scene, type StandardMaterial, VertexData } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { merge, paint, vertexColorMaterial } from "../player/avatar";
import { roundedBoxData } from "../player/roundedBox";

const T = CONFIG.traffic;
type RGB = readonly [number, number, number];
const COLORS: Record<"scooter" | "bike", RGB> = { scooter: [0.1, 0.7, 0.45], bike: [0.85, 0.3, 0.15] };
const TIRE: RGB = [0.08, 0.08, 0.09], SPOKE: RGB = [0.75, 0.75, 0.78], METAL: RGB = [0.3, 0.3, 0.33], SEAT: RGB = [0.1, 0.1, 0.12];

export function buildRideMeshes(scene: Scene, kind: "scooter" | "bike", mat: StandardMaterial): { frame: Mesh; wheel: Mesh } {
  const col = COLORS[kind];
  const box = (w: number, h: number, d: number, c: RGB, y: number, z: number) => paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, 0, y, z);
  // A rod between two points in the (y, z) plane, cylinders point along y so tilt about x.
  const rod = (y0: number, z0: number, y1: number, z1: number, rad: number, c: RGB) => {
    const m = paint(MeshBuilder.CreateCylinder("r", { diameter: rad * 2, height: Math.hypot(y1 - y0, z1 - z0), tessellation: 6 }, scene), c, 0, (y0 + y1) / 2, (z0 + z1) / 2);
    m.rotation.x = Math.atan2(z1 - z0, y1 - y0);
    return m;
  };
  const parts: Mesh[] = [];
  let wheelR: number, front: number, rear: number;
  if (kind === "scooter") {
    const M = CONFIG.rideModel.scooter;
    wheelR = M.wheelR; front = M.frontZ; rear = M.rearZ;
    parts.push(box(0.16, 0.04, front - rear - 0.1, col, M.deckY, (front + rear) / 2 - 0.05), rod(wheelR, front, M.barY, M.barZ, 0.02, METAL), box(0.5, 0.04, 0.04, METAL, M.barY, M.barZ), box(0.12, 0.02, 0.2, col, wheelR * 2 + 0.01, rear));
  } else {
    const M = CONFIG.rideModel.bike;
    wheelR = M.wheelR; front = M.frontZ; rear = M.rearZ;
    const bb: [number, number] = [0.3, -0.05], seat: [number, number] = [M.seatY - 0.05, M.seatZ], head: [number, number] = [M.barY - 0.1, M.barZ - 0.04];
    parts.push(
      rod(bb[0], bb[1], seat[0], seat[1], 0.022, col), rod(seat[0], seat[1], head[0], head[1], 0.022, col), rod(bb[0], bb[1], head[0], head[1], 0.025, col),
      rod(bb[0], bb[1], wheelR, rear, 0.018, col), rod(seat[0], seat[1], wheelR, rear, 0.018, col), rod(wheelR, front, M.barY, M.barZ, 0.02, METAL),
      box(0.16, 0.05, 0.26, SEAT, M.seatY, M.seatZ), box(0.55, 0.04, 0.04, METAL, M.barY, M.barZ), box(0.3, 0.03, 0.1, METAL, bb[0], bb[1]),
    );
  }
  const frame = merge(parts, kind + "Frame", mat);
  const tire = paint(MeshBuilder.CreateCylinder("t", { diameter: wheelR * 2, height: 0.05, tessellation: 14 }, scene), TIRE);
  const spokeA = box(0.07, wheelR * 1.7, 0.02, SPOKE, 0, 0), spokeB = box(0.07, 0.02, wheelR * 1.7, SPOKE, 0, 0);
  tire.rotation.z = Math.PI / 2; // axle along x
  const wheel = merge([tire, spokeA, spokeB], kind + "Wheel", mat);
  frame.isVisible = wheel.isVisible = false; // only the instances draw
  return { frame, wheel };
}

/** Local +z is forward, origin on the road under the middle of the car. */
export function buildCarMesh(scene: Scene, color: RGB): Mesh {
  const mat = vertexColorMaterial(scene, "car");
  const box = (w: number, h: number, d: number, c: RGB, x: number, y: number, z: number, r = 0.02) => {
    const m = new Mesh("c", scene), v = roundedBoxData(w, h, d, r), data = new VertexData();
    data.positions = v.positions; data.normals = v.normals; data.indices = v.indices;
    data.uvs = new Array((v.positions.length / 3) * 2).fill(0); // merge needs the same attributes as the cylinders
    data.applyToMesh(m);
    return paint(m, c, x, y, z);
  };
  const GLASS: RGB = [0.12, 0.17, 0.22], TIRE: RGB = [0.07, 0.07, 0.08], HUB: RGB = [0.72, 0.72, 0.76];
  const parts = [
    box(1.85, 0.55, 4.3, color, 0, 0.62, 0, 0.18),
    box(1.66, 0.52, 2.2, GLASS, 0, 1.12, -0.25, 0.2),
    box(1.7, 0.09, 1.55, color, 0, 1.4, -0.3, 0.04),
    box(1.7, 0.5, 0.1, color, 0, 1.12, -0.35), // door pillar
  ];
  for (const x of [-0.6, 0.6]) parts.push(box(0.38, 0.14, 0.06, [1, 0.96, 0.75], x, 0.68, 2.15), box(0.38, 0.14, 0.06, [0.8, 0.08, 0.06], x, 0.68, -2.15));
  for (const x of [-0.86, 0.86]) for (const z of [-T.axle, T.axle]) {
    for (const [d, w, c] of [[0.7, 0.28, TIRE], [0.36, 0.3, HUB]] as const) {
      const wheel = paint(MeshBuilder.CreateCylinder("w", { diameter: d, height: w, tessellation: 14 }, scene), c, x, 0.35, z);
      wheel.rotation.z = Math.PI / 2; // axle along x
      parts.push(wheel);
    }
  }
  const mesh = merge(parts, "carMesh", mat);
  mesh.isVisible = false; // only the instances draw
  return mesh;
}

