import type { Mesh, Scene, StandardMaterial } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import { Geo, plate, type RGB, type V } from "./meshGeo";

// A student Formula SAE style race car: carbon tub with a pointed nose, sidepods, roll hoop behind the driver, multi-element front and rear
// wings on endplates, exposed wishbones and slick tires on 13 inch wheels. Black with gold accents, no team marks.
// Local +z is forward, origin on the ground under the middle of the wheelbase, meters.

const F = CONFIG.fsae;
const BODY: RGB = F.body, ACCENT: RGB = F.accent, CARBON: RGB = [0.11, 0.11, 0.12], COCKPIT: RGB = [0.04, 0.04, 0.05];
const METAL: RGB = [0.55, 0.56, 0.58], TIRE: RGB = [0.07, 0.07, 0.08], WHITE: RGB = [0.92, 0.92, 0.9], SEAT: RGB = [0.18, 0.18, 0.2];
const SUIT: RGB = F.suit, VISOR: RGB = [0.05, 0.07, 0.1];

/** Rounded box section at z: half width hw, from yb to yt. Strip 4 is the top, 2 and 6 the upper flanks. */
function section(z: number, hw: number, yb: number, yt: number): V[] {
  const h = yt - yb;
  return [[-hw * 0.7, yb, z], [hw * 0.7, yb, z], [hw, yb + h * 0.3, z], [hw, yb + h * 0.72, z], [hw * 0.72, yt, z], [-hw * 0.72, yt, z], [-hw, yb + h * 0.72, z], [-hw, yb + h * 0.3, z]];
}

/** Wing element in the side (y, z) plane, leading edge at (y0, z0), chord running back (-z), trailing edge raised by angle rad. */
function element(g: Geo, y0: number, z0: number, chord: number, angle: number, thick: number, span: number, rgb: RGB): void {
  const c = Math.cos(angle), s = Math.sin(angle);
  const p = (u: number, v: number): V => [0, y0 + u * s + v * c, z0 - u * c + v * s]; // u along the chord, v up from it
  plate(g, [p(0, 0), p(chord * 0.12, thick * 0.9), p(chord * 0.45, thick), p(chord, thick * 0.15), p(chord, 0), p(chord * 0.4, -thick * 0.25)], [1, 0, 0], span, rgb);
}

function sidePlate(g: Geo, x: number, outline: readonly (readonly [number, number])[], rgb: RGB): void {
  plate(g, outline.map(([y, z]): V => [x, y, z]), [1, 0, 0], 0.012, rgb);
}

function buildBody(g: Geo): void {
  const { axleF, axleR, wheelX } = F;
  // Tub and nose: front to back, half width, floor and top.
  const tub: [number, number, number, number][] = [
    [1.42, 0.05, 0.17, 0.23], [1.32, 0.11, 0.12, 0.31], [1.1, 0.17, 0.08, 0.39], [0.82, 0.21, 0.06, 0.45], [0.45, 0.26, 0.05, 0.52],
    [0.3, 0.29, 0.05, 0.54], [-0.3, 0.3, 0.05, 0.56], [-0.42, 0.28, 0.05, 0.62], [-0.62, 0.25, 0.06, 0.55], [-0.95, 0.2, 0.08, 0.46], [-1.12, 0.14, 0.1, 0.36],
  ];
  const zs = tub.map(([z]) => z);
  g.loft(tub.map(([z, hw, yb, yt]) => section(z, hw, yb, yt)), (i, j) => {
    if (i < 0) return BODY;
    const z = (zs[i]! + zs[i + 1]!) / 2;
    if (j === 4 && z < 0.4 && z > -0.36) return COCKPIT; // the open cockpit
    if (j === 0) return CARBON;
    if ((j === 2 || j === 6) && z > -0.36) return ACCENT; // gold flank stripe from the nose to the cockpit
    return BODY;
  }, { caps: true });
  // Cockpit rim, seat back, headrest, and the steering wheel on its column.
  for (const s of [-1, 1]) g.rod([s * 0.25, 0.555, 0.36], [s * 0.27, 0.575, -0.34], 0.018, CARBON, 5, true);
  g.rod([-0.25, 0.555, 0.37], [0.25, 0.555, 0.37], 0.018, CARBON, 5, true);
  g.box([0, 0.36, -0.33], 0.42, 0.5, 0.05, SEAT);
  g.box([0, 0.68, -0.4], 0.26, 0.14, 0.1, SEAT);
  g.rod([0, 0.42, 0.62], [0, 0.48, 0.32], 0.015, METAL);
  g.box([0, 0.5, 0.3], 0.24, 0.13, 0.03, CARBON);
  // Number roundels on the nose flanks, blank.
  for (const s of [-1, 1]) g.box([s * 0.19, 0.27, 0.95], 0.012, 0.16, 0.22, WHITE);
  // Sidepods: radiator inlets facing forward, tapering into the tub.
  for (const s of [-1, 1]) {
    const pod = (z: number, xi: number, xo: number, yb: number, yt: number): V[] => [[s * xi, yb, z], [s * xo, yb, z], [s * xo, yt, z], [s * (xo - 0.04), yt + 0.03, z], [s * xi, yt + 0.03, z]];
    g.loft([pod(0.22, 0.27, 0.6, 0.08, 0.38), pod(0.1, 0.27, 0.62, 0.07, 0.42), pod(-0.4, 0.26, 0.6, 0.07, 0.42), pod(-0.7, 0.24, 0.42, 0.08, 0.32)], (i, j) => {
      if (i < 0) return i === -1 ? COCKPIT : BODY;
      return j === 2 || j === 3 ? ACCENT : BODY;
    }, { caps: true });
  }
  // Floor and diffuser.
  g.box([0, 0.035, -0.2], 1.2, 0.02, 1.1, CARBON);
  plate(g, [[0, 0.035, -0.75], [0, 0.035, -0.95], [0, 0.18, -1.25], [0, 0.2, -1.25]], [1, 0, 0], 0.9, CARBON);
  // Main roll hoop and its back braces, the intake plenum and the exhaust.
  const hoop: V[] = [[-0.26, 0.56, -0.44], [-0.2, 0.92, -0.45], [-0.12, 1.0, -0.45], [0.12, 1.0, -0.45], [0.2, 0.92, -0.45], [0.26, 0.56, -0.44]];
  for (let i = 0; i < hoop.length - 1; i++) g.rod(hoop[i]!, hoop[i + 1]!, 0.017, METAL, 6);
  for (const s of [-1, 1]) g.rod([s * 0.14, 0.98, -0.47], [s * 0.15, 0.5, -0.95], 0.013, METAL, 5);
  g.loft([section(-0.5, 0.08, 0.55, 0.7), section(-0.65, 0.1, 0.5, 0.74), section(-0.9, 0.06, 0.46, 0.56)], CARBON, { caps: true });
  g.rod([0.2, 0.32, -0.8], [0.26, 0.42, -1.18], 0.035, METAL, 8, true);
  g.rod([0.255, 0.41, -1.16], [0.27, 0.44, -1.24], 0.045, CARBON, 8, true);
  // Wishbones: upper and lower A arms from the tub to each upright, and a pushrod.
  for (const s of [-1, 1]) for (const [z, inner] of [[axleF, 0.17], [axleR, 0.2]] as const) {
    const out = s * (wheelX - 0.11);
    for (const [y0, y1] of [[0.1, 0.12], [0.33, 0.36]] as const) {
      g.rod([s * inner, y0, z + 0.16], [out, y1, z], 0.011, METAL, 5);
      g.rod([s * inner, y0, z - 0.16], [out, y1, z], 0.011, METAL, 5);
    }
    g.rod([out * 0.95, 0.13, z], [s * (inner + 0.03), 0.46, z - 0.05], 0.01, METAL, 5); // pushrod up to the rocker
    g.box([out + s * 0.02, 0.24, z], 0.05, 0.28, 0.07, CARBON); // upright
    g.rod([s * inner * 0.8, 0.2, z + 0.12], [out, 0.2, z + 0.1], 0.008, METAL, 4); // tie rod or toe link
  }
  // Front wing: three elements between endplates, hung from the nose on two pylons.
  const fw = F.frontWingSpan;
  element(g, 0.075, 1.68, 0.36, 0.05, 0.035, fw, BODY);
  element(g, 0.13, 1.36, 0.2, 0.42, 0.025, fw, ACCENT);
  element(g, 0.22, 1.2, 0.14, 0.75, 0.02, fw * 0.96, BODY);
  for (const s of [-1, 1]) {
    sidePlate(g, s * fw / 2, [[0.04, 1.72], [0.3, 1.5], [0.34, 1.1], [0.04, 1.08]], CARBON);
    g.rod([s * 0.06, 0.2, 1.38], [s * 0.08, 0.11, 1.45], 0.012, CARBON, 4); // nose pylons
  }
  // Rear wing: three stacked elements high behind the rear axle, big endplates, two swan pylons to the frame.
  const rw = F.rearWingSpan, ry = F.rearWingY;
  element(g, ry, -1.05, 0.42, 0.18, 0.04, rw, BODY);
  element(g, ry + 0.16, -1.36, 0.22, 0.6, 0.028, rw, ACCENT);
  element(g, ry + 0.33, -1.5, 0.16, 0.95, 0.022, rw, BODY);
  for (const s of [-1, 1]) {
    sidePlate(g, s * rw / 2, [[ry - 0.18, -1.0], [ry + 0.3, -1.0], [ry + 0.42, -1.35], [ry + 0.4, -1.68], [ry - 0.18, -1.62]], CARBON);
    g.box([s * rw / 2 + s * 0.008, ry + 0.3, -1.3], 0.004, 0.05, 0.36, ACCENT);
    g.rod([s * 0.13, 0.48, -0.95], [s * 0.15, ry, -1.18], 0.016, METAL, 5);
    g.rod([s * 0.15, 0.38, -1.1], [s * 0.15, ry, -1.28], 0.014, METAL, 5);
  }
}

/** Driver in the seat, shown only while someone drives: helmet, shoulders and arms reaching to the wheel. */
function buildDriver(g: Geo): void {
  g.box([0, 0.56, -0.24], 0.4, 0.14, 0.2, SUIT);
  for (const s of [-1, 1]) g.rod([s * 0.18, 0.56, -0.2], [s * 0.1, 0.5, 0.25], 0.04, SUIT, 6, true);
  g.rod([0, 0.6, -0.25], [0, 0.68, -0.24], 0.05, SUIT, 6);
  g.lathe([0, 0.78, -0.22], [[0.0, -0.13], [0.1, -0.13], [0.135, -0.06], [0.14, 0.04], [0.11, 0.12], [0.0, 0.13]], 10, ACCENT);
  g.box([0, 0.78, -0.12], 0.2, 0.06, 0.06, VISOR);
}

/** Slick tire on a gold 13 inch rim, hub facing +x. */
function buildWheel(g: Geo): void {
  const R = F.wheelR;
  g.lathe([0, 0, 0], [[R * 0.64, -0.1], [R * 0.93, -0.105], [R, -0.08], [R, 0.08], [R * 0.93, 0.105], [R * 0.64, 0.1]], 16, TIRE);
  g.rod([0.0, 0, 0], [0.07, 0, 0], R * 0.64, ACCENT, 12, true);
  g.rod([0.07, 0, 0], [0.09, 0, 0], 0.04, CARBON, 6, true);
}

export function buildFsaeMeshes(scene: Scene, mat: StandardMaterial): { body: Mesh; wheel: Mesh; driver: Mesh } {
  const b = new Geo(), w = new Geo(), d = new Geo();
  buildBody(b); buildWheel(w); buildDriver(d);
  return { body: b.toMesh("fsaeBody", scene, mat), wheel: w.toMesh("fsaeWheel", scene, mat), driver: d.toMesh("fsaeDriver", scene, mat) };
}
