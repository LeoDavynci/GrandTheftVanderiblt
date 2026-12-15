import { Color3, Mesh, MeshBuilder, StandardMaterial, TransformNode, type Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { merge, paint, vertexColorMaterial } from "../player/avatar";

// The quadcopter, shared by the player's own drone (src/systems/drone.ts) and the ones other players fly (src/systems/remoteDrone.ts).
// Local +z is forward and the root sits on the ground under the skids. The frame and one prop are built once; every drone is a root, a tilt
// node and instances of those, so ten drones in a room still draw as two instanced meshes.
const D = CONFIG.drone;
type RGB = [number, number, number];

/** Motor positions on the frame: x, z, and whether it is a front motor (orange LED; the rear ones are teal). */
export const DRONE_MOTORS: readonly (readonly [number, number, boolean])[] = [[0.33, 0.33, true], [-0.33, 0.33, true], [0.33, -0.33, false], [-0.33, -0.33, false]];
/** Height of the tilt node over the root, and of the props over the tilt node. */
export const DRONE_TILT_Y = 0.13, DRONE_PROP_Y = 0.085;

export interface DroneMats { body: StandardMaterial; prop: StandardMaterial }
/** The meshes every drone is instanced from. Their own copies never draw. */
export interface DroneSources { frame: Mesh; prop: Mesh; mats: DroneMats }
/** One drone in the scene: root (position and yaw), tilt (lean about the body center), and the four props to spin. */
export interface DroneRig { root: TransformNode; tilt: TransformNode; props: TransformNode[] }

export function droneMaterials(scene: Scene): DroneMats {
  const prop = new StandardMaterial("dronePropMat", scene);
  prop.diffuseColor = new Color3(0.75, 0.78, 0.82); prop.alpha = 0.55; prop.backFaceCulling = false; prop.specularColor = Color3.Black();
  return { body: vertexColorMaterial(scene, "droneBody"), prop };
}

// Quadcopter: shell, four arms with motors, skids, a camera gimbal and nose LEDs in one merged mesh, plus one spinning prop (a disc and a blade).
export function buildDroneSources(scene: Scene, mats: DroneMats = droneMaterials(scene)): DroneSources {
  const SHELL: RGB = [0.2, 0.21, 0.25], TOP: RGB = [0.33, 0.35, 0.4], DARK: RGB = [0.07, 0.07, 0.09];
  const box = (w: number, h: number, d: number, c: RGB, x: number, y: number, z: number, ry = 0) => {
    const m = paint(MeshBuilder.CreateBox("b", { width: w, height: h, depth: d }, scene), c, x, y, z); m.rotation.y = ry; return m;
  };
  const parts: Mesh[] = [
    box(0.3, 0.09, 0.44, SHELL, 0, 0, 0), box(0.22, 0.05, 0.3, TOP, 0, 0.065, -0.02), box(0.14, 0.06, 0.12, SHELL, 0, 0.02, -0.26), // body, shell, battery
    box(0.95, 0.03, 0.05, SHELL, 0, 0.0, 0, Math.PI / 4), box(0.95, 0.03, 0.05, SHELL, 0, 0.0, 0, -Math.PI / 4), // arms along the diagonals
    paint(MeshBuilder.CreateSphere("gimbal", { diameter: 0.11, segments: 8 }, scene), DARK, 0, -0.06, 0.25), // camera
    paint(MeshBuilder.CreateCylinder("lens", { diameter: 0.05, height: 0.04, tessellation: 8 }, scene), [0.1, 0.2, 0.4], 0, -0.06, 0.31),
  ];
  parts[parts.length - 1]!.rotation.x = Math.PI / 2;
  for (const [x, z, front] of DRONE_MOTORS) {
    parts.push(paint(MeshBuilder.CreateCylinder("motor", { diameter: 0.08, height: 0.07, tessellation: 10 }, scene), DARK, x, 0.03, z));
    parts.push(box(0.045, 0.02, 0.045, front ? [1, 0.45, 0.1] : [0.25, 0.9, 0.6], x, -0.02, z)); // LED: orange front, teal rear
    parts.push(box(0.03, 0.1, 0.03, DARK, x * 0.7, -0.07, z * 0.7)); // leg
  }
  for (const z of [0.23, -0.23]) parts.push(box(0.5, 0.02, 0.03, DARK, 0, -0.12, z * 1.0, Math.PI / 2)); // skids
  const frame = merge(parts, "droneFrame", mats.body);
  const disc = MeshBuilder.CreateDisc("propDisc", { radius: 0.17, tessellation: 20 }, scene);
  disc.rotation.x = Math.PI / 2;
  const blade = MeshBuilder.CreateBox("blade", { width: 0.36, height: 0.006, depth: 0.03 }, scene);
  const prop = Mesh.MergeMeshes([disc, blade], true, true, undefined, false, true) as Mesh;
  prop.name = "droneProp"; prop.material = mats.prop; prop.isPickable = false; prop.checkCollisions = false;
  for (const m of [frame, prop]) m.isVisible = false; // only the instances draw
  return { frame, prop, mats };
}

/** A drone made of instances of the sources, scaled like the player's. Dispose the root (with its children) to remove it; the sources stay. */
export function assembleDrone(scene: Scene, src: DroneSources, name = "drone"): DroneRig {
  const root = new TransformNode(name, scene), tilt = new TransformNode(name + "Tilt", scene);
  tilt.parent = root; tilt.position.y = DRONE_TILT_Y;
  root.scaling.setAll(D.scale); // bigger than a real one so it reads from the chase camera
  const frame = src.frame.createInstance(name + "Frame");
  frame.parent = tilt; frame.isPickable = false;
  const props = DRONE_MOTORS.map(([x, z], i) => {
    const p = src.prop.createInstance(`${name}Prop${i}`);
    p.parent = tilt; p.isPickable = false; p.position.set(x, DRONE_PROP_Y, z);
    return p;
  });
  return { root, tilt, props };
}
