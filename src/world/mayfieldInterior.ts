import { gridPoint } from "../../shared/grid";
import { gridSeat, type FurnitureSeat } from "../props/furnitureSeats";
import { MAYFIELD_LODGES, type LodgeInfo } from "../../shared/mayfieldFit";
import {
  BEDROOMS, CHASE, EXIT_OPENING, FLOOR1, FLOOR2, GUARDS, LEVEL1_WALLS, LEVEL2_WALLS, LODGE, STAIR, VOID, WET1, WET2, X, Y,
  livingCeilingAt, lodgeToGrid, type Bedroom, type LodgeRect, type LodgeWall, type Span,
} from "../../shared/mayfieldInteriorPlan";
import { CONFIG } from "../core/config";
import { ramp } from "./alumniFloors";
import type { BuildingEntrance } from "./buildingEntrances";
import { emptyMesh, type MeshData } from "./buildingGeometry";
import { addBeam, addPolygon, uwBox, type InteriorBuild, type InteriorLight, type InteriorStorey } from "./interiorParts";

const M = CONFIG.mayfieldInterior;
const C = M.colors;
type Item = readonly [x0: number, x1: number, y0: number, y1: number, base: number, height: number, color: string, solid: number];
const BEDROOM_ITEMS = M.bedroom.items as readonly Item[];
type Seat = readonly [a: number, b: number, fa: number, fb: number, height: number, kind: FurnitureSeat["kind"]];
const BEDROOM_SEATS = M.bedroom.seats as unknown as readonly Seat[];

interface Level { solid: MeshData; detail: MeshData; glow: MeshData; glass: MeshData }
const level = (): Level => ({ solid: emptyMesh(), detail: emptyMesh(), glow: emptyMesh(), glass: emptyMesh() });
const sorted = (a: number, b: number): Span => (a < b ? [a, b] : [b, a]);

/** A solid box in interior grid space, for walking checks: where the player cannot stand. */
export interface Blocker { u: Span; w: Span; y0: number; y1: number }

export interface MayfieldLodge {
  build: InteriorBuild;
  blockers: Blocker[];
  /** Level 1 and level 2 floor heights above the interior's floor datum. */
  levels: readonly [number, number];
}

class LodgeBuilder {
  readonly walk = emptyMesh();
  /** See-through glass: the big living window shows the outdoors. Level 1 only, as storeys have no clear layer. */
  readonly clear = emptyMesh();
  readonly one = level();
  readonly two = level();
  readonly blockers: Blocker[] = [];
  readonly exits: BuildingEntrance[] = [];
  /** Every chair, sofa and toilet; y is the floor it stands on, above the interior's datum. */
  readonly seats: FurnitureSeat[] = [];
  readonly mirrored: boolean;

  constructor(readonly info: LodgeInfo) {
    this.mirrored = info.hand === "M";
  }

  rect(a: Span, b: Span): { u: Span; w: Span } {
    const p = lodgeToGrid(a[0], b[0], this.mirrored), q = lodgeToGrid(a[1], b[1], this.mirrored);
    return { u: sorted(p.u, q.u), w: sorted(p.w, q.w) };
  }

  box(mesh: MeshData, a: Span, b: Span, y0: number, h: number, color: readonly number[], blocks = false): void {
    if (h < 0.002) return;
    const r = this.rect(a, b);
    uwBox(mesh, M.grid, r.u[0], r.u[1], r.w[0], r.w[1], y0, h, color);
    if (blocks) this.blockers.push({ u: r.u, w: r.w, y0, y1: y0 + h });
  }

  world(a: number, b: number): [number, number] {
    const { u, w } = lodgeToGrid(a, b, this.mirrored);
    return gridPoint(M.grid, u, w);
  }

  // ---- shell --------------------------------------------------------------------------------------------------------------
  wall(lv: Level, w: LodgeWall, y0: number, top: number): void {
    const across = (extra = 0): Span => [w.at - w.t / 2 - extra, w.at + w.t / 2 + extra];
    const put = (mesh: MeshData, from: number, to: number, base: number, h: number, color: readonly number[], blocks: boolean, extra = 0, thick?: number): void => {
      if (to - from < 0.003) return;
      const side: Span = thick === undefined ? across(extra) : [w.at - thick / 2, w.at + thick / 2];
      if (w.dir === "a") this.box(mesh, [from, to], side, base, h, color, blocks);
      else this.box(mesh, side, [from, to], base, h, color, blocks);
    };
    const full = top - y0;
    let cursor = w.from;
    for (const o of [...(w.openings ?? [])].sort((p, q) => p.from - q.from)) {
      put(lv.solid, cursor, o.from, y0, full, C.wall!, true);
      cursor = o.to;
      const width = o.to - o.from;
      if (o.kind === "door") {
        put(lv.solid, o.from, o.to, y0 + LODGE.doorHeight, full - LODGE.doorHeight, C.wall!, true);
        // Wood casing, a little proud of the wall on both faces.
        const t = M.doorHeaderTrim;
        put(lv.detail, o.from - t, o.from, y0, LODGE.doorHeight + t, C.oak!, false, 0.01);
        put(lv.detail, o.to, o.to + t, y0, LODGE.doorHeight + t, C.oak!, false, 0.01);
        put(lv.detail, o.from, o.to, y0 + LODGE.doorHeight, t, C.oak!, false, 0.01);
      } else if (o.kind === "window") {
        const sill = o.sill ?? 0.9, head = o.head ?? 2.1;
        put(lv.solid, o.from, o.to, y0, sill, C.wall!, true);
        put(lv.solid, o.from, o.to, y0 + head, full - head, C.wall!, true);
        const seeThrough = o.panes !== undefined && lv === this.one;
        put(seeThrough ? this.clear : lv.glass, o.from, o.to, y0 + sill, head - sill, seeThrough ? C.glass! : C.wall!, true, 0, M.windowGlassThickness);
        const f = M.windowFrame;
        put(lv.detail, o.from - f / 2, o.from + f / 2, y0 + sill - f, head - sill + 2 * f, C.frame!, false, 0.015);
        put(lv.detail, o.to - f / 2, o.to + f / 2, y0 + sill - f, head - sill + 2 * f, C.frame!, false, 0.015);
        put(lv.detail, o.from, o.to, y0 + sill - f, f, C.frame!, false, 0.03);
        put(lv.detail, o.from, o.to, y0 + head, f, C.frame!, false, 0.015);
        put(lv.detail, o.from, o.to, y0 + sill + (head - sill) * M.transomAt - f / 4, f / 2, C.frame!, false, 0.015); // the exterior sash puts its bar at 42% of the height
        const bars = (o.panes ?? Math.max(1, Math.round(width / 0.9))) - 1;
        for (let k = 1; k <= bars; k++) {
          const at = o.from + (width * k) / (bars + 1);
          put(lv.detail, at - f / 4, at + f / 4, y0 + sill, head - sill, C.frame!, false, 0.015);
        }
      } else if (o.kind === "exit") {
        put(lv.solid, o.from, o.to, y0, LODGE.exitHeight, C.exitDoor!, true);
        put(lv.solid, o.from, o.to, y0 + LODGE.exitHeight, full - LODGE.exitHeight, C.wall!, true);
        this.exits.push(this.exitAt(w, (o.from + o.to) / 2, width));
      }
    }
    put(lv.solid, cursor, w.to, y0, full, C.wall!, true);
  }

  /** The front door: the exit entrance faces into the lodge, which is +a, so toward +w on a T lodge and -w on an M one. */
  exitAt(w: LodgeWall, mid: number, width: number): BuildingEntrance {
    const [x, z] = this.world(w.at, mid);
    const nx = this.mirrored ? -1 : 1;
    return {
      building: this.blockId(), name: `Exit ${this.info.name}`, x: x + (nx * w.t) / 2, y: M.elevation, z, nx, nz: 0,
      width, height: LODGE.exitHeight,
    };
  }

  blockId(): string { return this.info.block; }

  // ---- floors and ceilings ---------------------------------------------------------------------------------------------------
  floors(): void {
    for (const r of FLOOR1) this.box(this.one.solid, r.a, r.b, -LODGE.slab, LODGE.slab, C.floorWood!);
    this.box(this.one.detail, WET1.a, WET1.b, 0, 0.01, C.floorTile!);
    const plate = 0.02, deck = LODGE.storey - plate;
    for (const r of FLOOR2) {
      // The slab belongs to level 1's lights, which reach only level 1's meshes, so its underside (the level 1 ceiling) is lit.
      this.box(this.one.solid, r.a, r.b, LODGE.storey - LODGE.slab, LODGE.slab - plate, C.ceiling!);
      this.box(this.two.solid, r.a, r.b, deck, plate, C.floorWood!);
    }
    this.box(this.two.detail, WET2.a, WET2.b, LODGE.storey, 0.01, C.floorTile!);
    this.box(this.two.solid, CHASE.a, CHASE.b, LODGE.storey, LODGE.ceiling2 - LODGE.storey, C.wall!, true); // the chase east of the bath is solid
    // Green ground under everything, with an invisible floor on it so a fall outside lands.
    const R = M.groundReach;
    uwBox(this.one.detail, M.grid, -R, R, -R, R, -LODGE.slab - M.groundThickness, M.groundThickness, C.grass!);
    ramp(this.walk, { axis: "u" }, -R, -LODGE.slab, R, -LODGE.slab, [-R, R], [1, 1, 1, 1], M.grid);
  }

  ceilings(): void {
    const top = LODGE.ceiling2, t = LODGE.ceilingThickness;
    const flat: LodgeRect[] = [
      { a: [X.west, X.hallW], b: [Y.closetN, Y.centerN] },
      { a: [X.hallW, X.hallE], b: [Y.south, Y.closet28N] },
      { a: [X.hallE, X.bath], b: [Y.south, Y.bedroom13N] },
      { a: [X.hallE, X.living], b: [Y.bedroom13N, LODGE.slopeBack] },
      { a: [X.living, X.east], b: [Y.bedroom14S, Y.bedroom15N] },
    ];
    for (const r of flat) this.box(this.two.solid, r.a, r.b, top, t, C.ceiling!);
    // The living room ceiling slopes up from the window wall under the bay's shed roof.
    const pts: [number, number][] = [[X.hallE, LODGE.slopeBack], [X.living, LODGE.slopeBack], [X.living, Y.livingN], [X.hallE, Y.livingN]];
    addPolygon(this.two.solid, M.grid, pts.map(([a, b]) => {
      const { u, w } = lodgeToGrid(a, b, this.mirrored);
      return [u, w, livingCeilingAt(b)] as const;
    }), C.ceiling!);
    // L1 sees its ceiling as the slab above; the bay ceiling needs its side gaps closed above the north wall.
    void VOID;
  }

  // ---- stair, guards -----------------------------------------------------------------------------------------------------------
  stair(): void {
    const { foot, top, across, risers } = STAIR;
    const rise = LODGE.storey / risers, treads = risers - 1, run = (foot - top) / treads;
    const [b0, b1] = across;
    // Where the flight is high enough, the space under it is open: you walk from the front door under the stair to the hall.
    // Those treads become thin slabs. The first one that clears a standing player is where the opening starts.
    const slabFrom = Array.from({ length: treads }, (_, i) => i).find((i) => rise * (i + 1) - M.stairSoffit >= M.stairClearance) ?? treads;
    for (let i = 0; i < treads; i++) {
      const open = i >= slabFrom;
      this.box(this.one.detail, [foot - (i + 1) * run, foot - i * run], [b0, b1], open ? rise * (i + 1) - M.stairSoffit : 0, open ? M.stairSoffit : rise * (i + 1), C.carpet!);
    }
    const underFrom = foot - slabFrom * run; // east edge of the opening along a
    // The invisible ramp the walker climbs, from the bottom tread to the level 2 hall.
    const g = (a: number, b: number): { u: number; w: number } => lodgeToGrid(a, b, this.mirrored);
    const [bu0, bu1] = sorted(g(foot, b0).u, g(foot, b1).u);
    ramp(this.walk, { axis: "w" }, g(foot, b0).w, 0, g(top, b0).w, LODGE.storey, [bu0, bu1], [1, 1, 1, 1], M.grid);
    // South side: a wall up to the gallery guard. North side: balusters and a sloped oak handrail.
    this.box(this.one.solid, [underFrom, STAIR.foot + 0.05], [b0 - 0.1, b0], 0, LODGE.storey, C.wall!, true);
    this.box(this.one.solid, [top, underFrom], [b0 - 0.1, b0], M.stairClearance, LODGE.storey - M.stairClearance, C.wall!, true); // over the opening
    const post = 0.035, rail = 0.95;
    const posts = Math.round((foot - top) / 0.2);
    for (let k = 0; k <= posts; k++) {
      const a = top + ((foot - top) * k) / posts;
      const y = ((a - top) / (foot - top)) * -LODGE.storey + LODGE.storey; // tread height under this baluster, roughly
      this.box(this.one.solid, [a - post, a + post], [b1 - post * 2, b1], y, rail, C.oak!, true);
    }
    const p = (a: number, y: number): readonly [number, number, number] => {
      const { u, w } = g(a, b1 - 0.035);
      return [u, w, y];
    };
    addBeam(this.one.detail, M.grid, p(foot + 0.05, rail + 0.02), p(top - 0.05, LODGE.storey + rail + 0.02), 0.07, 0.06, C.oak!);
    this.box(this.one.detail, [foot - 0.05, foot + 0.1], [b1 - 0.1, b1 + 0.02], 0, rail + 0.05, C.oak!); // newel at the foot
  }

  guards(): void {
    for (const r of GUARDS) {
      this.box(this.two.solid, r.a, r.b, LODGE.storey, LODGE.rail, C.wall!, true);
      this.box(this.two.detail, [r.a[0] - 0.02, r.a[1] + 0.02], [r.b[0] - 0.02, r.b[1] + 0.02], LODGE.storey + LODGE.rail, M.guardCap, C.oak!);
    }
  }

  // ---- furniture ----------------------------------------------------------------------------------------------------------------
  seat([a, b, fa, fb, height, kind]: Seat, base = 0): void {
    const at = lodgeToGrid(a, b, this.mirrored), ahead = lodgeToGrid(a + fa, b + fb, this.mirrored);
    this.seats.push(gridSeat(M.grid, at.u, at.w, base, ahead.u - at.u, ahead.w - at.w, height, kind));
  }

  bedroom(r: Bedroom): void {
    const lv = r.floor === 1 ? this.one : this.two;
    const base = r.floor === 1 ? 0 : LODGE.storey;
    for (const [x0, x1, y0, y1, h0, h, color, solid] of BEDROOM_ITEMS) {
      const a: Span = r.doorWall === "W" ? [r.a[0] + x0, r.a[0] + x1] : [r.a[1] - x1, r.a[1] - x0];
      const b: Span = r.doorSide === "S" ? [r.b[0] + y0, r.b[0] + y1] : [r.b[1] - y1, r.b[1] - y0];
      this.box(solid ? lv.solid : lv.detail, a, b, base + h0, h, C[color]!, solid === 1);
    }
    for (const [x, y, fx, fy, height, kind] of BEDROOM_SEATS) {
      const west = r.doorWall === "W", south = r.doorSide === "S";
      this.seat([west ? r.a[0] + x : r.a[1] - x, south ? r.b[0] + y : r.b[1] - y, west ? fx : -fx, south ? fy : -fy, height, kind], base);
    }
  }

  items(lv: Level, rows: readonly Item[], base = 0): void {
    for (const [a0, a1, b0, b1, h0, h, color, solid] of rows) this.box(solid ? lv.solid : lv.detail, [a0, a1], [b0, b1], base + h0, h, C[color]!, solid === 1);
  }

  /** Flush ceiling lamps on the level 1 and level 2 lights that hang just under a ceiling. */
  fixtures(lv: Level, lights: readonly (readonly number[])[], ceiling: number): void {
    for (const [a, b, y] of lights as readonly (readonly [number, number, number])[]) {
      if (y < ceiling - 0.5 || y > ceiling - 0.2) continue;
      this.box(lv.glow, [a - 0.17, a + 0.17], [b - 0.17, b + 0.17], ceiling - 0.04, 0.04, C.lamp!);
    }
  }

  lights(rows: readonly (readonly number[])[]): InteriorLight[] {
    return (rows as readonly (readonly [number, number, number, number, number])[]).map(([a, b, y, range, intensity]) => {
      const [x, z] = this.world(a, b);
      return { x, y: M.elevation + y, z, range, intensity };
    });
  }
}

/** One lodge, in its own space: level 1 and the stair up to level 2. The lodge is chosen by the front door the player used. */
export function buildMayfieldLodge(info: LodgeInfo): MayfieldLodge {
  const b = new LodgeBuilder(info);
  for (const w of LEVEL1_WALLS) b.wall(b.one, w, 0, LODGE.storey);
  for (const w of LEVEL2_WALLS) b.wall(b.two, w, LODGE.storey, LODGE.ceiling2 + LODGE.ceilingThickness);
  b.floors();
  b.ceilings();
  b.stair();
  b.guards();
  for (const r of BEDROOMS) b.bedroom(r);
  b.items(b.one, M.living as readonly Item[]);
  b.items(b.one, M.kitchen as readonly Item[]);
  b.items(b.one, M.bath as readonly Item[]);
  b.items(b.two, M.bath as readonly Item[], LODGE.storey);
  for (const seat of M.livingSeats as unknown as readonly Seat[]) b.seat(seat);
  for (const seat of M.bathSeats as unknown as readonly Seat[]) { b.seat(seat); b.seat(seat, LODGE.storey); }
  b.fixtures(b.one, M.lights.level1, LODGE.ceiling1);
  b.fixtures(b.two, M.lights.level2, LODGE.ceiling2);

  const exit = b.exits[0]!;
  const upstairs: InteriorStorey = { id: "2", y: LODGE.storey, ...b.two, lights: b.lights(M.lights.level2) };
  const build: InteriorBuild = {
    ...b.one,
    lights: b.lights(M.lights.level1),
    walk: b.walk,
    exits: [exit],
    storeys: [upstairs],
    seats: b.seats,
    clear: b.clear.positions.length ? b.clear : undefined,
    isolateLights: true,
    outsideFor: (inside, doors) => doors.find((d) => `Exit ${d.name}` === inside.name),
    spawn: () => ({ x: exit.x + exit.nx * M.spawnStep, y: exit.y, z: exit.z + exit.nz * M.spawnStep, yaw: Math.atan2(exit.nx, exit.nz) }),
  };
  return { build, blockers: b.blockers, levels: [0, LODGE.storey] };
}

/** The interior for the front door the player stepped through. Doors that are not lodge doors get the block's first lodge. */
export function buildMayfieldInterior(door: BuildingEntrance): InteriorBuild {
  const info = MAYFIELD_LODGES.find((l) => l.name === door.name) ?? MAYFIELD_LODGES.find((l) => l.block === door.building)!;
  return buildMayfieldLodge(info).build;
}

export { EXIT_OPENING };
