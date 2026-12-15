import { Mesh, MeshBuilder, type InstancedMesh, type Scene, type StandardMaterial, type TransformNode } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { merge, paint, vertexColorMaterial, type Avatar } from "./avatar";

// What a drone pilot wears and holds, as other players see it: FPV goggles (a visor over the eyes, a strap round the head, two antennas) and a two stick radio
// with an antenna held at the chest. Built once as sources and instanced per pilot, so the room shares two meshes. Goggles are in head space (origin at the neck
// base, +z forward, the eyes at y 0.197), the radio in torso space (origin at the hip). Both are made at scale 1 and ride the avatar's own scaling.
type RGB = [number, number, number];
const BODY: RGB = [0.1, 0.1, 0.13], PLATE: RGB = [0.2, 0.22, 0.28], LENS: RGB = [0.16, 0.42, 0.62], FOAM: RGB = [0.05, 0.05, 0.06];
const ORANGE: RGB = [1, 0.45, 0.1], STRAP: RGB = [0.13, 0.13, 0.16], SCREEN: RGB = [0.3, 0.75, 0.85], WHITE: RGB = [0.82, 0.84, 0.88];

/** Where the radio sits in torso space (meters) and how far its face tips back toward the pilot (radians). */
export const RADIO_AT = { x: 0, y: 0.31, z: 0.31, tilt: -0.5 } as const;

export interface DroneGearSources { goggles: Mesh; radio: Mesh; mat: StandardMaterial }

export function buildDroneGear(scene: Scene, mat: StandardMaterial = vertexColorMaterial(scene, "droneGear")): DroneGearSources {
  const box = (w: number, h: number, d: number, c: RGB, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): Mesh => {
    const m = paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, x, y, z);
    m.rotation.set(rx, ry, rz);
    return m;
  };
  const rod = (d: number, h: number, c: RGB, x: number, y: number, z: number, rx = 0, rz = 0): Mesh => {
    const m = paint(MeshBuilder.CreateCylinder("r", { diameter: d, height: h, tessellation: 8 }, scene), c, x, y, z);
    m.rotation.set(rx, 0, rz);
    return m;
  };
  const ball = (d: number, c: RGB, x: number, y: number, z: number): Mesh => paint(MeshBuilder.CreateSphere("o", { diameter: d, segments: 6 }, scene), c, x, y, z);

  // Goggles: a chunky visor box over the eyes (wider than the head), a dark foam gasket at the face, a lens plate and orange trim on the front, an elastic strap
  // round the head at eye level and two short antennas swept up and out from the top corners.
  const g: Mesh[] = [
    box(0.215, 0.085, 0.085, BODY, 0, 0.2, 0.135), // visor
    box(0.2, 0.072, 0.012, FOAM, 0, 0.2, 0.093), // gasket against the face
    box(0.19, 0.06, 0.012, PLATE, 0, 0.2, 0.183), // front plate
    box(0.07, 0.04, 0.006, LENS, -0.048, 0.2, 0.191), box(0.07, 0.04, 0.006, LENS, 0.048, 0.2, 0.191), // two lens windows
    box(0.2, 0.008, 0.088, ORANGE, 0, 0.246, 0.135), // trim along the top
    box(0.012, 0.07, 0.07, STRAP, -0.113, 0.2, 0.1), box(0.012, 0.07, 0.07, STRAP, 0.113, 0.2, 0.1), // side lugs the strap hooks to
  ];
  for (const side of [-1, 1]) {
    g.push(rod(0.01, 0.13, BODY, side * 0.095, 0.3, 0.14, 0, -side * 0.5), ball(0.016, ORANGE, side * 0.127, 0.358, 0.14)); // antennas
  }
  const SEG = 16, rx = 0.098, rz = 0.118; // strap: boxes round an ellipse hugging the head and hair
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2, x = Math.sin(a) * rx, z = Math.cos(a) * rz - 0.005;
    const len = (Math.PI * 2 * Math.hypot(rx, rz)) / SEG * 1.15; // a little overlap so no gaps show
    g.push(box(0.012, 0.034, len, STRAP, x, 0.205, z, 0, Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz)));
  }
  const goggles = merge(g, "droneGoggles", mat);

  // Radio, face up and level here (the instance tips it back): a wide body with a grip at each end, two gimbal sticks, a small screen, a few switches and a
  // folded antenna behind the right stick.
  const r: Mesh[] = [
    box(0.27, 0.04, 0.13, BODY, 0, 0, 0),
    box(0.05, 0.05, 0.11, STRAP, -0.125, -0.03, -0.01, 0.15), box(0.05, 0.05, 0.11, STRAP, 0.125, -0.03, -0.01, 0.15), // grips
    box(0.07, 0.008, 0.05, SCREEN, 0, 0.022, 0.0), box(0.075, 0.004, 0.055, FOAM, 0, 0.02, 0.0), // screen in its bezel
    box(0.05, 0.012, 0.014, ORANGE, 0, 0.022, -0.05), // a bar of status light
  ];
  for (const x of [-0.08, 0.08]) {
    r.push(rod(0.02, 0.012, FOAM, x, 0.024, 0.01), rod(0.009, 0.045, WHITE, x, 0.05, 0.01), ball(0.026, ORANGE, x, 0.078, 0.01)); // gimbal, stick, cap
  }
  for (const x of [-0.035, 0.035]) r.push(box(0.012, 0.02, 0.012, WHITE, x, 0.028, 0.055));
  r.push(rod(0.012, 0.15, BODY, 0.1, 0.1, -0.06, -0.35, -0.12), ball(0.02, FOAM, 0.112, 0.17, -0.098)); // antenna leaning back and out
  const radio = merge(r, "droneRadio", mat);
  for (const m of [goggles, radio]) { m.isVisible = false; m.layerMask = CONFIG.render.sharedLayerMask; } // only the instances draw
  return { goggles, radio, mat };
}

/** One pilot's goggles and radio: instances parented to the avatar's head and torso, so they move with the pose. Dispose before the avatar. */
export class DroneGear {
  private readonly parts: InstancedMesh[];
  constructor(src: DroneGearSources, avatar: Avatar) {
    const head = avatar.bones.head[0] as TransformNode, torso = avatar.bones.torso[0] as TransformNode;
    const goggles = src.goggles.createInstance("droneGoggles"), radio = src.radio.createInstance("droneRadio");
    goggles.parent = head;
    radio.parent = torso; radio.position.set(RADIO_AT.x, RADIO_AT.y, RADIO_AT.z); radio.rotation.x = RADIO_AT.tilt;
    this.parts = [goggles, radio];
    for (const m of this.parts) { m.isPickable = false; m.layerMask = CONFIG.render.sharedLayerMask; }
  }

  setVisible(on: boolean): void { for (const m of this.parts) m.setEnabled(on); }

  dispose(): void { for (const m of this.parts) m.dispose(); this.parts.length = 0; }
}
