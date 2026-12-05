import type { Massing, Ramp, Slab, SlabTone } from "./buildingSpecs";

type Span = [number, number];
type WallRun = { axis: "u" | "w"; face: number; outer: -1 | 1; along: Span; base: number;
  portal?: { opening: Span; mouth: number; head: number; top: number }; grille?: { top: number; bottom: number } };

// OpenStreetMap way/511889986, registered to the 6.5° LiDAR grid. Heights use the baked footprint datum.
const mainU: Span = [-768.5, -658.05];
const mainW: Span = [-250.1, -166.02];
const wingU: Span = [-769.73, -712.82];
const wingW: Span = [-166.02, -141.33];
const southCoreU: Span = [-773.57, -764.9];
const southCoreW: Span = [-168.15, -154.02];
const roof = 31.55;
const coping = 32.42;
const deckPitch = 3.12;
const deckFascia = 1.32;
const lobbyW = -159.05;
const lobbyY = 0.57;

const box = (u: Span, w: Span, bottom: number, top: number, tone: SlabTone): Slab =>
  ({ u, w, y0: bottom, h: top - bottom, tone });

function wallBox(run: WallRun, along: Span, near: number, far: number, bottom: number, top: number, tone: SlabTone): Slab {
  const depth: Span = run.outer === 1 ? [run.face + near, run.face + far] : [run.face - far, run.face - near];
  return run.axis === "u" ? box(depth, along, bottom, top, tone) : box(along, depth, bottom, top, tone);
}

const walls: WallRun[] = [
  { axis: "w", face: mainW[0], outer: -1, along: mainU, base: 0.94, grille: { bottom: 0.94, top: 3.02 },
    portal: { opening: [-753.5, -739.3], mouth: 0.8, head: 3.62, top: 5.68 } },
  { axis: "u", face: mainU[1], outer: 1, along: mainW, base: 4.43,
    portal: { opening: [-189.5, -174.8], mouth: 1.35, head: 7.43, top: 9.18 } },
  { axis: "w", face: mainW[1], outer: 1, along: [wingU[1], mainU[1]], base: 4.65 },
  { axis: "u", face: wingU[1], outer: 1, along: wingW, base: 3.95 },
  { axis: "w", face: wingW[1], outer: 1, along: wingU, base: 2.9 },
  { axis: "u", face: wingU[0], outer: -1, along: [southCoreW[1], wingW[1]], base: 5.1,
    portal: { opening: [-154.02, -143.2], mouth: 1.05, head: 4.12, top: 6.08 } },
  { axis: "u", face: mainU[0], outer: -1, along: [mainW[0], southCoreW[0]], base: 6.75 },
];

function facade(run: WallRun): Slab[] {
  const { along, base, portal } = run;
  const result: Slab[] = [];
  const brick = (part: Span) => {
    if (part[1] - part[0] < 0.1) return;
    const plinth = wallBox(run, part, -0.62, -0.09, 0, base, "alumniBrick");
    result.push({ ...plinth, foundation: true });
    if (base > 5.5) result.push(wallBox(run, part, -0.12, 0.04, 3.6, 3.77, "towerConcrete"));
  };

  if (portal) {
    const [a, b] = portal.opening, jamb = 1.14;
    const left = Math.max(along[0], a - jamb), right = Math.min(along[1], b + jamb);
    brick([along[0], left]);
    brick([right, along[1]]);
    for (const end of [[left, a], [b, right]] satisfies Span[]) {
      if (end[1] > end[0]) result.push({ ...wallBox(run, end, -3.75, portal.mouth, 0, portal.head, "alumniBrick"), foundation: true });
    }
    const headerTop = portal.head + 0.53;
    result.push(wallBox(run, [left, right], -3.75, portal.mouth, headerTop, portal.top, "alumniBrick"));
    result.push(wallBox(run, [left, right], -3.75, portal.mouth - 0.22, portal.head - 0.37, headerTop, "towerConcrete"));
  } else {
    brick(along);
  }

  const beamBottom = portal?.top ?? base;
  const firstBand = run.grille?.top ?? base;
  for (let top = coping; top > firstBand; top -= deckPitch) {
    const bottom = Math.max(top - deckFascia, firstBand);
    if (top <= bottom) continue;

    // Keep the portal headroom clear even where the deck bands cross that bay.
    const pieces: Span[] = portal && bottom < beamBottom
      ? [[along[0], portal.opening[0]], [portal.opening[1], along[1]]]
      : [along];
    for (const span of pieces) {
      if (span[1] > span[0]) result.push(wallBox(run, span, -1.28, 0, bottom, top, "towerConcrete"));
    }
    if (portal && bottom < beamBottom && top > beamBottom) {
      result.push(wallBox(run, portal.opening, -1.28, 0, beamBottom, top, "towerConcrete"));
    }
  }

  if (run.grille && portal) {
    const { bottom, top } = run.grille;
    const width = 0.055;
    const spacing = 0.43;
    for (const [start, end] of [[along[0], portal.opening[0] - 1.14], [portal.opening[1] + 1.14, along[1]]] satisfies Span[]) {
      result.push(wallBox(run, [start, end], -0.64, -0.54, bottom, bottom + 0.10, "deck"));
      for (let u = start + spacing; u + width < end; u += spacing) {
        const bar = wallBox(run, [u, u + width], -0.64, -0.54, bottom, top, "towerConcrete");
        result.push({ ...bar, faceW: -1 });
      }
    }
  }

  const bays = Math.max(1, Math.round((along[1] - along[0]) / 10.7));
  const pier = 0.48;
  for (let i = 0; i <= bays; i++) {
    const center = along[0] + (along[1] - along[0]) * i / bays;
    const span: Span = [Math.max(along[0], center - pier / 2), Math.min(along[1], center + pier / 2)];
    const crossesPortal = portal && span[0] < portal.opening[1] && span[1] > portal.opening[0];
    result.push(wallBox(run, span, -1.57, -0.24, crossesPortal ? beamBottom : base, coping, "towerConcrete"));
  }
  return result;
}

const roofRamps: Ramp[] = [
  { u: [-766.7, -752.2], w: [-213.0, -166.02], y: [roof, 28.68], axis: "w", tone: "patio" },
  { u: [-752.2, -731.1], w: [-200.1, -145.1], y: [28.48, roof], axis: "w", tone: "patio" },
  { u: [-714.8, -695.4], w: [-236.3, -181.8], y: [roof, 28.6], axis: "w", tone: "patio" },
  { u: [-695.4, -679.6], w: [-237.1, -181.8], y: [28.68, roof], axis: "w", tone: "patio" },
];

function roofSlabs(): Slab[] {
  const result: Slab[] = [];
  const deck = (u: Span, w: Span) => result.push(box(u, w, roof - 0.34, roof, "patio"));
  const divider = (u: number, w: Span) => result.push(box([u - 0.16, u + 0.16], w, 28.32, roof + 0.62, "towerConcrete"));
  let start = mainU[0];
  for (const ramp of roofRamps) {
    if (start < ramp.u[0]) deck([start, ramp.u[0]], mainW);
    deck(ramp.u, [mainW[0], ramp.w[0]]);
    if (ramp.w[1] < mainW[1]) deck(ramp.u, [ramp.w[1], mainW[1]]);
    start = ramp.u[1];
  }
  deck([start, mainU[1]], mainW);
  // The second ramp reaches into the extension. Keep its sloping span uncovered.
  const wingRamp = roofRamps[1]!;
  deck([wingU[0], wingRamp.u[0]], wingW);
  deck(wingRamp.u, [wingRamp.w[1], wingW[1]]);
  deck([wingRamp.u[1], wingU[1]], wingW);
  divider(-752.2, [-211.7, -153.4]);
  divider(-731.1, [-199.8, -150.8]);
  divider(-714.8, [-234.3, -182.5]);
  divider(-695.4, [-234.3, -182.5]);
  divider(-679.6, [-233.5, -182.5]);

  for (const [u, w, count] of [[-671, -233, 17], [-723, -221, 15], [-763, -239, 10]] as const) {
    for (let i = 0; i < count; i++) {
      const mark = w + i * 2.65;
      result.push(box([u, u + 4.8], [mark, mark + 0.09], roof, roof + 0.014, "white"));
    }
  }
  for (const [u, w] of [[-670, -207], [-723, -207], [-724, -153], [-762, -220], [-725, -244]] as const) {
    result.push(box([u, u + 0.12], [w, w + 0.12], roof, roof + 4.05, "deck"));
    result.push(box([u - 0.45, u + 0.57], [w - 0.15, w + 0.27], roof + 3.96, roof + 4.09, "deck"));
  }
  return result;
}

const cores = [
  { u: southCoreU, w: southCoreW, top: 40.55 },
  { u: [-672.1, -658.9] as Span, w: [-169.4, -158.72] as Span, top: 40.35 },
  { u: [-670.2, -658.05] as Span, w: [-250.1, -240.0] as Span, top: 40.35 },
  { u: [-769.73, -762.2] as Span, w: [-250.1, -243.1] as Span, top: 36.1 },
];

function coreStrip(u: number, w: number, top: number, outside: -1 | 1): Slab[] {
  const face: Span = [u + Math.min(0, 0.075 * outside), u + Math.max(0, 0.075 * outside)];
  const result = [box(face, [w - 0.87, w + 0.87], 3.15, top - 2.45, "towerGlass")];
  for (let y = 3.15; y < top - 2.6; y += deckPitch / 2) {
    result.push(box([face[0] - 0.04, face[1] + 0.04], [w - 0.89, w + 0.89], y, y + 0.085, "towerConcrete"));
  }
  return result;
}

export const HIGHLAND_GARAGE: Massing = {
  grid: 6.5,
  volumes: cores.map(({ u, w, top }) => ({ u, w, eave: top, roof: "flat", roofColor: "membrane", solidWall: "towerConcrete" })),
  doors: [{ u: southCoreU[0], w: lobbyW, y: lobbyY, width: 2.04, height: 2.18, flip: true, glazed: true }],
  pavements: [
    { points: [[-788.1, -161.6], [-782, -160.22], [-773.57, -160.33], [-773.57, -157.67], [-782, -157.65], [-787.8, -159.15]], tone: "paving" },
    { points: [[-752.9, -261.2], [-738.7, -261.2], [-738.7, -254.0], [-739.3, -245.8], [-753.5, -245.8]], tone: "patio" },
    { points: [[-658.1, -189.5], [-651, -188.8], [-645.8, -187.4], [-645.8, -176.9], [-651, -175.4], [-658.1, -174.8]], tone: "patio" },
    { points: [[-764.8, -153.75], [-775.4, -153.2], [-780.6, -151], [-781.4, -144.5], [-774.4, -143.25], [-764.8, -143.2]], tone: "cobble2" },
  ],
  stairs: [{ u: -740.63, w: -251.15, axis: "w", flip: true, width: 1.96, minW: 1.96,
    y0: 0.09, rise: 0.72, tread: 0.29, light: true, brickCheeks: true, slopedCheeks: true, cheekHeight: 0.38, cheekWidth: 0.23 }],
  ramps: roofRamps,
  slabs: [
    ...walls.flatMap(facade),
    // Recessed deck floors and dark inner walls leave a visible gap behind the façade.
    ...Array.from({ length: 9 }, (_, i) => {
      const y = roof - (i + 1) * deckPitch;
      // The lower floor plates sit back from the drive mouths to preserve the entrance headroom.
      const main = i >= 7 ? box([-767.4, -662.6], [-246.5, -166.04], y - 0.36, y, "deck")
        : box([-767.4, -659.15], [-249, -166.04], y - 0.36, y, "deck");
      const wing = box([i === 8 ? -765.3 : -768.5, -713.82], [-166, -142.43], y - 0.36, y, "deck");
      return [main, wing];
    }).flat(),
    { ...box([-761, -665], [-242, -171.5], 0, 28.29, "iron"), foundation: true },
    { ...box([-764, -718], [-170, -146.8], 0, 28.29, "iron"), foundation: true },
    box([-741.63, -739.63], [-251.15, -248.65], 0.57, 0.81, "towerConcrete"),
    // A recessed drive wall blocks the bright uphill ground beyond the south mouth.
    { ...box([-763.4, -762.8], [-154.02, -142.1], 0, 4.25, "iron"), foundation: true },
    ...roofSlabs(),
    ...coreStrip(southCoreU[0], lobbyW, cores[0]!.top, -1),
    ...coreStrip(cores[1]!.u[1], -164.4, cores[1]!.top, 1),
    ...coreStrip(cores[2]!.u[1], -244.3, cores[2]!.top, 1),
    box([-775.12, -773.55], [-162.7, -155.42], 3.0, 3.28, "towerConcrete"),
  ],
};
