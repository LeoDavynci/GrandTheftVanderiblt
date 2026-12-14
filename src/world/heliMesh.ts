import type { Mesh, Scene, StandardMaterial } from "@babylonjs/core";
import { ellipseZ, Geo, plate, type RGB, type V } from "./meshGeo";

// A light utility helicopter, nose toward +z and about one unit long, scaled up by its users: rounded cabin with a wraparound canopy, engine
// cowling over the cabin, tapering tail boom, swept fin with a ventral strake, horizontal stabilizer, tubular skids, four bladed main rotor
// and a two bladed tail rotor. Three meshes, so the rotors can spin: one draw call each.

/** Where the rotors sit in the body's frame: parent the rotor meshes to nodes placed here. */
export const HELI_ROTOR_AT: V = [0, 0.31, -0.02];
export const HELI_TAIL_AT: V = [0.04, 0.17, -0.8];

export interface HeliPaint { hull: RGB; stripe: RGB; belly: RGB }
const GLASS: RGB = [0.13, 0.19, 0.25], DARK: RGB = [0.14, 0.15, 0.17], METAL: RGB = [0.42, 0.43, 0.46], BLADE: RGB = [0.2, 0.2, 0.22], TIP: RGB = [0.9, 0.85, 0.2];

const N = 12; // points per fuselage ring; point 0 on top

function body(g: Geo, p: HeliPaint): void {
  // Fuselage: z, half width, floor and roof.
  const S: [number, number, number, number][] = [
    [0.5, 0.03, -0.06, 0.0], [0.47, 0.1, -0.12, 0.07], [0.4, 0.145, -0.15, 0.14], [0.28, 0.17, -0.165, 0.19], [0.12, 0.178, -0.17, 0.21],
    [-0.04, 0.174, -0.168, 0.212], [-0.17, 0.16, -0.15, 0.205], [-0.27, 0.115, -0.08, 0.18], [-0.36, 0.055, 0.0, 0.13], [-0.6, 0.036, 0.04, 0.115], [-0.82, 0.022, 0.07, 0.11],
  ];
  const zs = S.map(([z]) => z);
  const rings = S.map(([z, hw, yb, yt]) => ellipseZ([0, (yb + yt) / 2, z], hw, (yt - yb) / 2, N));
  g.loft(rings, (i, j) => {
    if (i < 0) return p.hull;
    const z = (zs[i]! + zs[i + 1]!) / 2, up = Math.cos(((j + 0.5) / N) * Math.PI * 2); // 1 on top, -1 underneath
    if (z > 0.1 && up > -0.55 && !(z < 0.3 && up > 0.8)) return GLASS; // canopy wraps over the front and down to the chin bubbles
    if (z < 0.1 && z > -0.13 && up > 0.05 && up < 0.75) return GLASS; // rear cabin side windows
    if (up < -0.8) return p.belly;
    if (up > -0.5 && up < -0.1 && z > -0.36) return p.stripe;
    return p.hull;
  }, { caps: true });
  // Door frames between the front and rear windows, and a step under each door.
  for (const s of [-1, 1]) {
    g.box([s * 0.172, 0.07, 0.11], 0.012, 0.22, 0.02, p.hull);
    g.box([s * 0.19, -0.18, 0.08], 0.04, 0.01, 0.1, METAL);
  }
  // Engine cowling and mast fairing on the roof, exhaust stub pointing aft.
  g.loft([ellipseZ([0, 0.215, 0.14], 0.05, 0.02, 8), ellipseZ([0, 0.24, 0.06], 0.085, 0.04, 8), ellipseZ([0, 0.245, -0.18], 0.085, 0.045, 8), ellipseZ([0, 0.2, -0.32], 0.04, 0.03, 8)], p.hull, { caps: true });
  g.rod([0, 0.27, -0.02], [0, HELI_ROTOR_AT[1] - 0.01, -0.02], 0.018, METAL, 8);
  for (const s of [-1, 1]) g.box([s * 0.087, 0.245, 0.0], 0.004, 0.02, 0.08, DARK); // intake grilles
  g.rod([0.035, 0.23, -0.26], [0.04, 0.22, -0.36], 0.018, DARK, 6, true);
  // Swept fin with a ventral strake and tail skid, horizontal stabilizer with small endplates.
  plate(g, [[0, 0.1, -0.66], [0, 0.29, -0.79], [0, 0.29, -0.85], [0, 0.1, -0.84]], [1, 0, 0], 0.012, p.hull);
  plate(g, [[0, 0.07, -0.74], [0, -0.03, -0.81], [0, 0.07, -0.83]], [1, 0, 0], 0.01, p.hull);
  g.rod([0, -0.025, -0.8], [0, -0.03, -0.76], 0.004, METAL, 4);
  plate(g, [[-0.13, 0.09, -0.58], [0.13, 0.09, -0.58], [0.13, 0.09, -0.65], [-0.13, 0.09, -0.65]], [0, 1, 0], 0.01, p.hull);
  for (const s of [-1, 1]) plate(g, [[s * 0.13, 0.06, -0.57], [s * 0.13, 0.13, -0.59], [s * 0.13, 0.13, -0.65], [s * 0.13, 0.06, -0.65]], [1, 0, 0], 0.008, p.stripe);
  g.rod([0.004, HELI_TAIL_AT[1], HELI_TAIL_AT[2]], [HELI_TAIL_AT[0] - 0.008, HELI_TAIL_AT[1], HELI_TAIL_AT[2]], 0.014, METAL, 6, true); // tail rotor gearbox
  // Skids: two tubes with upturned toes, two arched cross tubes up to the belly.
  for (const s of [-1, 1]) {
    const x = s * 0.18, y = -0.205;
    g.rod([x, y, -0.22], [x, y, 0.27], 0.01, METAL, 6, true);
    g.rod([x, y, 0.27], [x, y + 0.03, 0.33], 0.01, METAL, 6, true);
    for (const z of [0.16, -0.12]) {
      g.rod([x, y, z], [s * 0.16, -0.17, z], 0.009, METAL, 6);
      g.rod([s * 0.16, -0.17, z], [s * 0.1, -0.155, z], 0.009, METAL, 6);
    }
  }
}

function rotor(g: Geo): void {
  g.rod([0, -0.01, 0], [0, 0.025, 0], 0.03, METAL, 8, true); // hub
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const at = (r: number, w: number, y: number): V => [c * r - s * w, y, s * r + c * w];
    const root = 0.04, tip = 0.72, chord = 0.024;
    plate(g, [at(root, -chord, 0.008), at(tip - 0.05, -chord, -0.004), at(tip - 0.05, chord, -0.004), at(root, chord, 0.008)], [0, 1, 0], 0.006, BLADE);
    plate(g, [at(tip - 0.05, -chord, -0.004), at(tip, -chord, -0.006), at(tip, chord, -0.006), at(tip - 0.05, chord, -0.004)], [0, 1, 0], 0.006, TIP);
  }
}

/** Two blades in the y-z plane, spinning about x. */
function tailRotor(g: Geo): void {
  g.rod([-0.008, 0, 0], [0.012, 0, 0], 0.012, METAL, 6, true);
  for (const s of [-1, 1]) plate(g, [[0.004, s * 0.01, -0.012], [0.004, s * 0.11, -0.01], [0.004, s * 0.11, 0.01], [0.004, s * 0.01, 0.012]], [1, 0, 0], 0.004, BLADE);
}

export function buildHeliMeshes(scene: Scene, mat: StandardMaterial, paint: HeliPaint, name: string): { body: Mesh; rotor: Mesh; tail: Mesh } {
  const b = new Geo(), r = new Geo(), t = new Geo();
  body(b, paint); rotor(r); tailRotor(t);
  const show = (m: Mesh): Mesh => { m.isVisible = true; return m; }; // drawn directly, not through instances
  return { body: show(b.toMesh(name + "Body", scene, mat)), rotor: show(r.toMesh(name + "Rotor", scene, mat)), tail: show(t.toMesh(name + "TailRotor", scene, mat)) };
}
