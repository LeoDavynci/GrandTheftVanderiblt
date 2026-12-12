import { Color3, Mesh, type Scene, StandardMaterial, VertexData } from "@babylonjs/core";
import { cone, ell, Geo } from "./squirrelMesh";

// Low poly rabbits, falcons and owls in the same flat shaded, vertex colored style as the squirrels. Each is one rigid mesh for thin instances.
// +z is forward, meters. Rabbits stand on y = 0. Flying birds are centered on the body; perched birds stand on y = 0 (the branch).

type V = readonly [number, number, number];
type RGB = V;

const EYE: RGB = [0.03, 0.03, 0.035];

function toMesh(g: Geo, name: string, scene: Scene): Mesh {
  const m = new Mesh(name, scene), vd = new VertexData();
  vd.positions = g.pos; vd.normals = g.nrm; vd.colors = g.col;
  vd.indices = Array.from({ length: g.pos.length / 3 }, (_, i) => i);
  vd.applyToMesh(m);
  const mat = new StandardMaterial(name, scene);
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  mat.twoSidedLighting = true;
  m.material = mat;
  m.isPickable = false;
  m.alwaysSelectAsActiveMesh = true; // matrices are rewritten each frame, skip bounds
  return m;
}

/** Eastern cottontail: round brown body, long ears, a white powder puff tail. About 0.4 m long. */
export function rabbitGeo(): Geo {
  const g = new Geo();
  const coat: RGB = [0.5, 0.4, 0.3], back: RGB = [0.38, 0.3, 0.22], belly: RGB = [0.86, 0.83, 0.77], pink: RGB = [0.78, 0.56, 0.54], white: RGB = [0.95, 0.95, 0.93];
  const fur = (d: V): RGB => (d[1] < -0.4 ? belly : d[1] > 0.5 ? back : coat);
  ell(g, { c: [0, 0.13, -0.02], r: [0.085, 0.09, 0.15], paint: fur, seg: 10, rings: 7, egg: -0.12, jitter: 0.04, seed: 1 });
  for (const s of [-1, 1]) {
    ell(g, { c: [s * 0.055, 0.11, -0.08], r: [0.045, 0.07, 0.08], paint: fur, seg: 8, rings: 5, jitter: 0.04, seed: 2 + s }); // haunches
    ell(g, { c: [s * 0.055, 0.02, -0.03], r: [0.022, 0.018, 0.07], paint: coat, seg: 6, rings: 4 }); // big hind feet
    ell(g, { c: [s * 0.03, 0.035, 0.1], r: [0.017, 0.035, 0.022], paint: coat, seg: 6, rings: 4 }); // front paws
    ell(g, { c: [s * 0.043, 0.235, 0.155], r: [0.012, 0.013, 0.01], paint: EYE, seg: 6, rings: 4 });
    ell(g, { c: [s * 0.022, 0.32, 0.1], r: [0.018, 0.08, 0.011], paint: (d) => (d[2] > 0.4 ? pink : back), yaw: s * 0.18, pitch: -0.3, seg: 6, rings: 5 }); // ears
  }
  ell(g, { c: [0, 0.22, 0.13], r: [0.055, 0.055, 0.065], paint: (d) => (d[1] < -0.4 ? belly : coat), seg: 9, rings: 6, jitter: 0.03, seed: 7 });
  ell(g, { c: [0, 0.205, 0.185], r: [0.03, 0.028, 0.03], paint: belly, seg: 6, rings: 4 });
  ell(g, { c: [0, 0.215, 0.213], r: [0.008, 0.006, 0.005], paint: pink, seg: 6, rings: 4 });
  ell(g, { c: [0, 0.16, -0.17], r: [0.038, 0.038, 0.032], paint: white, seg: 7, rings: 5, jitter: 0.12, seed: 9 }); // the tail, cartoonishly white
  return g;
}

interface BirdLook { back: RGB; under: RGB; hood: RGB; tail: RGB; beak: RGB; feet: RGB; eye: RGB; pupil: RGB | null; tufts: boolean; size: number; face: RGB | null }

const FALCON: BirdLook = { back: [0.34, 0.37, 0.43], under: [0.88, 0.85, 0.78], hood: [0.14, 0.15, 0.18], tail: [0.27, 0.29, 0.34], beak: [0.3, 0.28, 0.2], feet: [0.95, 0.78, 0.2], eye: EYE, pupil: null, tufts: false, size: 1, face: null };
const OWL: BirdLook = { back: [0.42, 0.32, 0.22], under: [0.74, 0.63, 0.48], hood: [0.42, 0.32, 0.22], tail: [0.35, 0.26, 0.18], beak: [0.2, 0.18, 0.16], feet: [0.62, 0.55, 0.45], eye: [0.98, 0.78, 0.1], pupil: EYE, tufts: true, size: 1.35, face: [0.8, 0.62, 0.43] };

/** Flying body: horizontal, head forward, tail fanned behind. Wings are a separate mesh. */
function flyingGeo(b: BirdLook): Geo {
  const g = new Geo(), k = b.size, K = (x: number, y: number, z: number): V => [x * k, y * k, z * k];
  ell(g, { c: K(0, 0, 0), r: K(0.06, 0.055, 0.17), paint: (d) => (d[1] < -0.2 ? b.under : b.back), seg: 8, rings: 6, egg: 0.1, jitter: 0.03, seed: 3 });
  ell(g, { c: K(0, 0.02, 0.17), r: K(0.05, 0.048, 0.05), paint: (d) => (d[1] > -0.1 ? b.hood : b.under), seg: 8, rings: 6 });
  if (b.face) ell(g, { c: K(0, 0.02, 0.205), r: K(0.042, 0.038, 0.02), paint: b.face, seg: 8, rings: 5 });
  for (const s of [-1, 1]) {
    ell(g, { c: K(s * 0.024, 0.032, 0.215), r: K(0.013, 0.013, 0.008), paint: b.eye, seg: 6, rings: 4 });
    if (b.tufts) cone(g, K(s * 0.03, 0.06, 0.17), K(s * 0.045, 0.1, 0.16), 0.012 * k, b.back);
  }
  cone(g, K(0, 0.012, 0.215), K(0, -0.005, 0.25), 0.011 * k, b.beak);
  ell(g, { c: K(0, 0, -0.2), r: K(0.055, 0.012, 0.1), paint: b.tail, seg: 6, rings: 4 });
  return g;
}

/** A V of two wings, tips up at y 0.25 so scaling y flaps them like the background birds. Falcons pointed, owls broad and round. */
function wingGeo(b: BirdLook, round: boolean): Geo {
  const g = new Geo(), k = b.size;
  const half: [number, number, number][] = round
    ? [[0.06, 0, 0.08], [0.3, 0.12, 0.08], [0.52, 0.22, 0.02], [0.58, 0.25, -0.08], [0.42, 0.19, -0.18], [0.06, 0, -0.1]]
    : [[0.05, 0, 0.06], [0.28, 0.12, 0.04], [0.54, 0.25, -0.14], [0.25, 0.12, -0.1], [0.05, 0, -0.06]];
  for (const s of [-1, 1]) {
    const p = half.map(([x, y, z]) => [s * x * k, y * k, z * k] as V);
    for (let i = 1; i + 1 < p.length; i++) {
      const tip = i >= p.length - 3; // the outer feathers a shade darker
      g.tri(p[0]!, p[i]!, p[i + 1]!, tip ? b.tail : b.back, [p[0]![0], p[0]![1] - 1, p[0]![2]]);
    }
  }
  return g;
}

/** Perched: upright on a branch, wings folded, feet gripping. */
function perchedGeo(b: BirdLook): Geo {
  const g = new Geo(), k = b.size, K = (x: number, y: number, z: number): V => [x * k, y * k, z * k];
  ell(g, { c: K(0, 0.16, 0), r: K(0.065, 0.14, 0.06), paint: (d) => (d[2] > 0.15 ? b.under : b.back), seg: 9, rings: 7, egg: 0, jitter: 0.04, seed: 5 });
  ell(g, { c: K(0, 0.31, 0.005), r: K(0.052, 0.05, 0.05), paint: (d) => (d[2] > 0.55 && d[1] < 0.1 && !b.face ? b.under : b.hood), seg: 9, rings: 6, jitter: 0.03, seed: 6 });
  if (b.face) ell(g, { c: K(0, 0.305, 0.04), r: K(0.044, 0.04, 0.02), paint: b.face, seg: 9, rings: 5 });
  for (const s of [-1, 1]) {
    const eyeR = b.pupil ? 0.016 : 0.009;
    ell(g, { c: K(s * 0.022, 0.318, 0.052), r: K(eyeR, eyeR, 0.006), paint: b.eye, seg: 8, rings: 5 });
    if (b.pupil) ell(g, { c: K(s * 0.022, 0.318, 0.058), r: K(0.007, 0.007, 0.003), paint: b.pupil, seg: 6, rings: 4 });
    ell(g, { c: K(s * 0.058, 0.16, -0.015), r: K(0.018, 0.12, 0.045), paint: b.back, seg: 6, rings: 5 }); // folded wing
    ell(g, { c: K(s * 0.022, 0.012, 0.02), r: K(0.014, 0.012, 0.022), paint: b.feet, seg: 6, rings: 4 });
    if (b.tufts) cone(g, K(s * 0.032, 0.35, 0), K(s * 0.05, 0.41, -0.01), 0.014 * k, b.back);
  }
  cone(g, K(0, 0.305, 0.05), K(0, 0.285, 0.075), 0.009 * k, b.beak);
  ell(g, { c: K(0, 0.04, -0.055), r: K(0.035, 0.08, 0.012), paint: b.tail, pitch: -0.25, seg: 6, rings: 4 });
  return g;
}

export interface RaptorMeshes { fly: Mesh; wings: Mesh; perched: Mesh }
export interface WildlifeMeshes { rabbit: Mesh; falcon: RaptorMeshes; owl: RaptorMeshes }

export function buildWildlifeMeshes(scene: Scene): WildlifeMeshes {
  const bird = (name: string, b: BirdLook, round: boolean): RaptorMeshes => ({
    fly: toMesh(flyingGeo(b), `${name}Fly`, scene), wings: toMesh(wingGeo(b, round), `${name}Wings`, scene), perched: toMesh(perchedGeo(b), `${name}Perched`, scene),
  });
  return { rabbit: toMesh(rabbitGeo(), "rabbit", scene), falcon: bird("falcon", FALCON, false), owl: bird("owl", OWL, true) };
}

export const wildlifeLooks = { falcon: FALCON, owl: OWL } as const;
export const birdGeos = { flyingGeo, wingGeo, perchedGeo } as const;
