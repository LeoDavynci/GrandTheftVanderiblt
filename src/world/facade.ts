import { DynamicTexture, Scene, StandardMaterial, Texture, Color3 } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const F = CONFIG.facade;
const FS = CONFIG.facadeStyles;
export type WallKind = "brick_red" | "brick_warm" | "brick_rect" | "brick_red_dark" | "concrete" | "limestone";
export type TrimKind = "white" | "stone" | "glass";
export type WindowStyle = "punched" | "gothic" | "arch" | "house" | "ribbon" | "rect";
export interface FacadeKey { wall: WallKind; trim: TrimKind; style: WindowStyle }

/** Collapse the spec vocabulary into the few facade textures we draw. Family picks the window style; trim is normalised per style to keep the material count small. */
export function facadeKey(wall: string, trim: string, family?: string): FacadeKey {
  const w: WallKind = wall === "brick_red_dark" || wall === "brick_warm" || wall === "brick_rect" || wall === "concrete" || wall === "limestone" ? wall : "brick_red";
  let t: TrimKind = trim === "white_column" ? "white" : trim === "glass" ? "glass" : "stone";
  const fam = family ? FS.byFamily[family] : undefined;
  const style: WindowStyle = fam === "gothic" || fam === "arch" || fam === "house" || fam === "ribbon" ? fam : t === "glass" ? "ribbon" : "punched";
  if (w === "brick_rect") return { wall: w, trim: "white", style: "rect" }; // opt-in: Alumni Hall rectangular 3 x 4 pane windows, cream stone surround
  if (style === "gothic" || style === "arch") t = "stone";
  else if (style === "house") t = "white";
  else if (style === "ribbon" && t === "white") t = "stone";
  return { wall: w, trim: t, style };
}
/** Punched keeps the original id so older ids stay stable. */
export const facadeId = (k: FacadeKey): string => `${k.wall}/${k.trim}${k.style === "punched" ? "" : "/" + k.style}`;

type C3 = readonly [number, number, number];
const css = (c: C3, k = 1): string => `rgb(${Math.round(Math.min(1, c[0] * k) * 255)},${Math.round(Math.min(1, c[1] * k) * 255)},${Math.round(Math.min(1, c[2] * k) * 255)})`;

// Deterministic jitter so textures are identical every load.
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** Window rect inside one bay cell (cell = size of one bay by one floor in pixels). */
function windowRect(k: FacadeKey, cell: number): { modern: boolean; ww: number; wh: number; wx: number; wy: number } {
  const d = FS.window[k.style];
  const ww = (cell * d.w) / F.bayWidth, wh = (cell * d.h) / F.floorHeight;
  // Canvas y grows downward; the cell's floor line is at the bottom. Window bottom sits d.sill above it.
  return { modern: k.style === "ribbon", ww, wh, wx: (cell - ww) / 2, wy: cell - (cell * d.sill) / F.floorHeight - wh };
}

/** Window outline: pointed (two arcs), segmental arch, or plain rectangle. */
function winPath(ctx: CanvasRenderingContext2D, style: WindowStyle, x: number, y: number, w: number, h: number): void {
  ctx.beginPath();
  if (style === "gothic") {
    const rise = w * Math.sin(Math.PI / 3);
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + rise);
    ctx.arc(x + w, y + rise, w, Math.PI, (4 * Math.PI) / 3);
    ctx.arc(x, y + rise, w, (5 * Math.PI) / 3, 2 * Math.PI);
    ctx.lineTo(x + w, y + h);
  } else if (style === "arch") {
    const r = w * 0.28;
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x + w / 2, y - r, x + w, y + r); ctx.lineTo(x + w, y + h);
  } else ctx.rect(x, y, w, h);
  ctx.closePath();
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
    winPath(ctx, k.style, ox + wx, oy + wy, ww, wh);
    ctx.fill();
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
  drawWall(ctx, k, size, rng(k.wall.length * 977 + k.trim.length * 131 + k.style.length * 17));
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
    const arched = k.style === "gothic" || k.style === "arch";
    if (k.style === "ribbon") { // spandrel panel under the glass band
      ctx.fillStyle = css(FS.spandrel);
      ctx.fillRect(ox, oy + wy + wh, cell, cell - wy - wh);
    }
    if (k.style === "house") { // shutters
      ctx.fillStyle = css(FS.shutter);
      ctx.fillRect(ox + wx - ww * 0.5 - fr, oy + wy, ww * 0.5, wh);
      ctx.fillRect(ox + wx + ww + fr, oy + wy, ww * 0.5, wh);
    }
    ctx.fillStyle = css(trim, arched ? 0.92 : 1);
    if (arched) { // stone surround with voussoir joints
      const e = fr * 2.2;
      winPath(ctx, k.style, ox + wx - e, oy + wy - e, ww + e * 2, wh + e);
      ctx.fill();
      ctx.strokeStyle = css(trim, 0.6); ctx.lineWidth = e * 0.9; ctx.setLineDash([fr * 1.4, fr * 1.6]);
      ctx.stroke(); ctx.setLineDash([]);
    } else { const sr = k.style === "rect" ? fr * 2 : fr; ctx.fillRect(ox + wx - sr, oy + wy - sr, ww + sr * 2, wh + sr * 2); } // rect: wider cream surround
    const g = ctx.createLinearGradient(0, oy + wy, 0, oy + wy + wh);
    const dk = s.dark ? 0.45 : 1;
    g.addColorStop(0, css(F.palette.glassDay, 1.15 * dk));
    g.addColorStop(1, css(F.palette.glassDay, 0.7 * dk));
    ctx.fillStyle = g;
    winPath(ctx, k.style, ox + wx, oy + wy, ww, wh);
    ctx.fill();
    ctx.save();
    winPath(ctx, k.style, ox + wx, oy + wy, ww, wh);
    ctx.clip();
    if (s.blind > 0) { ctx.fillStyle = "rgb(222,214,192)"; ctx.fillRect(ox + wx, oy + wy, ww, wh * s.blind); }
    if (s.curtain) { ctx.fillStyle = "rgba(150,70,70,0.75)"; ctx.fillRect(ox + wx, oy + wy, ww * 0.28, wh); ctx.fillRect(ox + wx + ww * 0.72, oy + wy, ww * 0.28, wh); }
    ctx.fillStyle = css(trim);
    if (k.style === "ribbon") for (let m = 1; m < 4; m++) ctx.fillRect(ox + wx + (ww * m) / 4 - 1.5, oy + wy, 3, wh);
    else if (k.style === "rect") { // 3 columns by 4 rows of panes
      for (let m = 1; m < 3; m++) ctx.fillRect(ox + wx + (ww * m) / 3 - 1, oy + wy, 2, wh);
      for (let m = 1; m < 4; m++) ctx.fillRect(ox + wx, oy + wy + (wh * m) / 4 - 1, ww, 2);
    } else {
      ctx.fillRect(ox + wx + ww / 2 - 1.5, oy + wy, 3, wh); // center mullion
      ctx.fillRect(ox + wx, oy + wy + wh * (arched ? FS.tracery : 0.5) - 1.5, ww, 3); // transom or meeting rail
      if (k.style === "gothic") { ctx.fillRect(ox + wx + ww / 4 - 1, oy + wy + wh * 0.1, 2, wh * 0.3); ctx.fillRect(ox + wx + (ww * 3) / 4 - 1, oy + wy + wh * 0.1, 2, wh * 0.3); } // tracery lights
    }
    ctx.restore();
    if (k.style !== "ribbon") ctx.fillRect(ox + wx - fr * 1.6, oy + wy + wh + fr, ww + fr * 3.2, fr * 1.4); // sill
    if (k.style === "punched" || k.style === "house" || k.style === "rect") ctx.fillRect(ox + wx - fr * 1.6, oy + wy - fr * 2.4, ww + fr * 3.2, fr * 1.4); // lintel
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
