import { DynamicTexture, Scene, StandardMaterial, Texture, Color3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const F = CONFIG.facade;
export type WallKind = "brick_red" | "brick_red_dark" | "concrete" | "limestone";
export type TrimKind = "white" | "stone" | "glass";
export interface FacadeKey { wall: WallKind; trim: TrimKind }

/** Collapse the spec vocabulary into the few facade textures we draw. */
export function facadeKey(wall: string, trim: string): FacadeKey {
  const w: WallKind = wall === "brick_red_dark" || wall === "concrete" || wall === "limestone" ? wall : "brick_red";
  const t: TrimKind = trim === "white_column" ? "white" : trim === "glass" ? "glass" : "stone";
  return { wall: w, trim: t };
}
export const facadeId = (k: FacadeKey): string => `${k.wall}/${k.trim}`;

type C3 = readonly [number, number, number];
const css = (c: C3, k = 1): string => `rgb(${Math.round(Math.min(1, c[0] * k) * 255)},${Math.round(Math.min(1, c[1] * k) * 255)},${Math.round(Math.min(1, c[2] * k) * 255)})`;

// Deterministic jitter so textures are identical every load.
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** Window rect inside one bay cell (cell = size of one bay by one floor in pixels). */
function windowRect(k: FacadeKey, cell: number): { modern: boolean; ww: number; wh: number; wx: number; wy: number } {
  const modern = k.trim === "glass";
  const ww = (cell * (modern ? 3.0 : 1.3)) / F.bayWidth, wh = (cell * (modern ? 1.5 : 1.9)) / F.floorHeight;
  // Canvas y grows downward; the cell's floor line is at the bottom. Window bottom 0.9 m above it.
  return { modern, ww, wh, wx: (cell - ww) / 2, wy: cell - (cell * (modern ? 1.1 : 0.9)) / F.floorHeight - wh };
}

export interface BayStyle {
  tint: number; // wall brightness multiplier
  blind: number; // 0 none, else fraction of the pane covered by a lowered blind
  curtain: boolean;
  dark: boolean; // unlit, deeper glass
  lit: boolean; // glows at night
  warm: number; // 0 amber .. 1 pale yellow, tints the night glow
}

/** Pure: the style of each bay cell of a tile (row-major, tileBays squared), same for the day and glow textures. */
export function bayStyles(seed: number, count = F.tileBays * F.tileBays): BayStyle[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const blind = r() < 0.3 ? 0.35 + r() * 0.45 : 0, curtain = blind === 0 && r() < 0.3, dark = r() < 0.2;
    return { tint: 0.9 + r() * 0.2, blind, curtain, dark, lit: r() < F.litFraction, warm: r() };
  });
}

/** Night glow: black except the lit window panes, each with its own warm tint. */
function drawGlow(ctx: CanvasRenderingContext2D, k: FacadeKey, size: number, styles: BayStyle[]): void {
  const n = F.tileBays, cell = size / n;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  const { wx, wy, ww, wh } = windowRect(k, cell);
  styles.forEach((s, i) => {
    if (!s.lit) return;
    const ox = (i % n) * cell, oy = Math.floor(i / n) * cell;
    ctx.fillStyle = `rgb(255,${Math.round(185 + 45 * s.warm)},${Math.round(105 + 70 * s.warm)})`;
    ctx.fillRect(ox + wx, oy + wy, ww, wh);
    if (s.blind > 0) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(ox + wx, oy + wy, ww, wh * s.blind); }
  });
}

function drawWall(ctx: CanvasRenderingContext2D, k: FacadeKey, size: number, r: () => number): void {
  const pal = F.palette[k.wall], cell = size / F.tileBays;
  if (k.wall.startsWith("brick")) {
    ctx.fillStyle = css(pal.line);
    ctx.fillRect(0, 0, size, size);
    const ch = cell / 40, bw = cell / 16; // course height and brick length (about 22 cm bricks)
    for (let row = 0; row < size / ch; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -bw; x < size + bw; x += bw) {
        ctx.fillStyle = css(pal.line, 0.88 + r() * 0.2); // mortar variance
        ctx.fillRect(x + off, row * ch, bw, ch);
        ctx.fillStyle = css(pal.base, 0.85 + r() * 0.3);
        ctx.fillRect(x + off + 1, row * ch + 1, bw - 2, ch - 2);
      }
    }
  } else {
    ctx.fillStyle = css(pal.base);
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = css(pal.line);
    ctx.lineWidth = 2;
    const step = k.wall === "limestone" ? cell / 8 : cell / 2; // ashlar blocks or big panels
    for (let y = 0; y <= size; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke(); }
    for (let x = 0; x <= size; x += step * 2) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke(); }
  }
}

/** Draw one tile: tileBays by tileBays cells, each one window bay on one floor (bayWidth by floorHeight meters). */
function draw(ctx: CanvasRenderingContext2D, k: FacadeKey, size: number, styles: BayStyle[]): void {
  const trim = F.palette.trim[k.trim];
  const n = F.tileBays, cell = size / n;
  drawWall(ctx, k, size, rng(k.wall.length * 977 + k.trim.length * 131));
  const { modern, ww, wh, wx, wy } = windowRect(k, cell);
  const fr = Math.max(3, cell / 40);
  styles.forEach((s, i) => {
    const ox = (i % n) * cell, oy = Math.floor(i / n) * cell;
    ctx.fillStyle = s.tint < 1 ? `rgba(0,0,0,${(1 - s.tint) * 1.2})` : `rgba(255,240,220,${(s.tint - 1) * 0.8})`; // per-bay brightness
    ctx.fillRect(ox, oy, cell, cell);
    if (!modern) { // weathering streak under the sill
      const sg = ctx.createLinearGradient(0, oy + wy + wh, 0, oy + wy + wh + cell * 0.3);
      sg.addColorStop(0, "rgba(20,15,10,0.3)"); sg.addColorStop(1, "rgba(20,15,10,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(ox + wx - fr, oy + wy + wh + fr, ww + fr * 2, cell * 0.3);
    }
    ctx.fillStyle = css(trim);
    ctx.fillRect(ox + wx - fr, oy + wy - fr, ww + fr * 2, wh + fr * 2);
    const g = ctx.createLinearGradient(0, oy + wy, 0, oy + wy + wh);
    const dk = s.dark ? 0.45 : 1;
    g.addColorStop(0, css(F.palette.glassDay, 1.15 * dk));
    g.addColorStop(1, css(F.palette.glassDay, 0.7 * dk));
    ctx.fillStyle = g;
    ctx.fillRect(ox + wx, oy + wy, ww, wh);
    if (s.blind > 0) { ctx.fillStyle = "rgb(222,214,192)"; ctx.fillRect(ox + wx, oy + wy, ww, wh * s.blind); }
    if (s.curtain) { ctx.fillStyle = "rgba(150,70,70,0.75)"; ctx.fillRect(ox + wx, oy + wy, ww * 0.28, wh); ctx.fillRect(ox + wx + ww * 0.72, oy + wy, ww * 0.28, wh); }
    ctx.fillStyle = css(trim);
    if (!modern) { // double-hung mullions
      ctx.fillRect(ox + wx + ww / 2 - 1.5, oy + wy, 3, wh);
      ctx.fillRect(ox + wx, oy + wy + wh / 2 - 1.5, ww, 3);
      ctx.fillRect(ox + wx - fr * 1.6, oy + wy + wh + fr, ww + fr * 3.2, fr * 1.4); // sill
      ctx.fillRect(ox + wx - fr * 1.6, oy + wy - fr * 2.4, ww + fr * 3.2, fr * 1.4); // lintel
    } else ctx.fillRect(ox + wx + ww / 2 - 1.5, oy + wy, 3, wh);
  });
}

/** One lit material per facade kind, created on first use. */
export class FacadeMaterials {
  private cache = new Map<string, StandardMaterial>();
  constructor(private scene: Scene) {}

  get(k: FacadeKey): StandardMaterial {
    const id = facadeId(k);
    let m = this.cache.get(id);
    if (m) return m;
    const size = F.texSize, styles = bayStyles(id.length * 7919 + id.charCodeAt(0) * 31 + id.charCodeAt(id.length - 1));
    const tex = new DynamicTexture(`facade_${id}`, size, this.scene, true);
    draw(tex.getContext() as unknown as CanvasRenderingContext2D, k, size, styles);
    tex.update(true);
    tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
    tex.uScale = tex.vScale = 1 / F.tileBays; // the tile spans tileBays bays and floors, geometry UVs stay in single bays
    tex.anisotropicFilteringLevel = 8;
    m = new StandardMaterial(`facadeMat_${id}`, this.scene);
    m.diffuseTexture = tex;
    const glow = new DynamicTexture(`glow_${id}`, size, this.scene, true);
    drawGlow(glow.getContext() as unknown as CanvasRenderingContext2D, k, size, styles);
    glow.update(true);
    glow.wrapU = glow.wrapV = Texture.WRAP_ADDRESSMODE;
    glow.uScale = glow.vScale = 1 / F.tileBays;
    m.emissiveTexture = glow;
    m.emissiveColor = new Color3(0, 0, 0); // Lighting raises this after dark
    m.metadata = { glow: [1, 1, 1] };
    m.specularColor = new Color3(0.05, 0.05, 0.05);
    this.cache.set(id, m);
    return m;
  }
}
