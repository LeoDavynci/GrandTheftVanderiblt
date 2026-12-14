import type { Massing, Override, Volume } from "./buildingSpecs";

type Point = [number, number];
type Edge = "north" | "south" | "east" | "west";

// All spans are in metres relative to the site's survey center. Heights
// are independent of the grid origin and use the lowest terrain vertex.
export function site(grid: number, u: number, w: number) {
  const point = ([a, b]: Point): Point => [u + a, w + b];
  const bounds = (a: number, b: number, c: number, d: number): Pick<Volume, "u" | "w"> =>
    ({ u: [u + a, u + b], w: [w + c, w + d] });
  const flat = (a: number, b: number, c: number, d: number, eave: number, options: Partial<Volume> = {}): Volume =>
    ({ ...bounds(a, b, c, d), eave, roof: "flat", roofColor: "gravel", ...options });
  const roof = (a: number, b: number, c: number, d: number, eave: number, ridge: number, shape: "hip" | "gable" = "hip"): Volume =>
    flat(a, b, c, d, eave, { roof: shape, ridge, ridgeAlong: b - a > d - c ? "u" : "w", roofColor: "slate", smoothRoof: true });
  const polygon = (outline: Point[], eave: number, options: Partial<Volume> = {}): Volume => {
    const xs = outline.map(p => p[0]), zs = outline.map(p => p[1]);
    return flat(Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), eave, { outline: outline.map(point), ...options });
  };
  const plant = (a: number, b: number, c: number, d: number, y0: number, top: number): Volume =>
    flat(a, b, c, d, top, { y0, solidWall: "towerConcrete", roofColor: "membrane" });
  function entry(face: Edge, at: Point, y: number, path: Point[], width: number, height: number, canopy: number): Massing {
    const [x, z] = point(at);
    const alongU = face === "north" || face === "south";
    const flip = face === "south" || face === "west";
    const sign = flip ? -1 : 1;
    const half = width / 2 + 1.12;
    const reach: Point = flip ? [-canopy, 0] : [0, canopy];
    const cover = alongU ? bounds(at[0] + reach[0], at[0] + reach[1], at[1] - half, at[1] + half)
      : bounds(at[0] - half, at[0] + half, at[1] + reach[0], at[1] + reach[1]);
    const last = path[path.length - 1]!;
    const run = Math.min(1, Math.hypot(last[0] - at[0], last[1] - at[1]) * 0.75);
    const landing: Point = [at[0] + (alongU ? sign * run : 0), at[1] + (alongU ? 0 : sign * run)];
    return {
      grid, volumes: [],
      doors: [{ u: x, w: z, axis: alongU ? "u" : "w", flip, width, height, y, glazed: width >= 1.6, storefront: width >= 2 ? true : undefined }],
      slabs: canopy ? [{ ...cover, y0: y + height + 0.25, h: 0.18, tone: "limestone" }] : [],
      walks: [{ points: [...path, landing, at].map(point), width: Math.max(1.45, width + 0.5), tone: "sidewalk" }],
    };
  }
  return { grid, point, bounds, flat, roof, polygon, plant, entry };
}

export function exterior(recipe: string, family: Override["family"], wall: string, levels: number, massing: Massing): Override {
  return { recipe, family, wall, levels, massing, confidence: "low", needsPhoto: true, parts: [] };
}
