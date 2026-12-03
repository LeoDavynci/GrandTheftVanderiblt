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

function windowRect(k: FacadeKey, size: number): { modern: boolean; ww: number; wh: number; wx: number; wy: number } {
  const modern = k.trim === "glass";
  const ww = (size * (modern ? 3.0 : 1.3)) / F.bayWidth, wh = (size * (modern ? 1.5 : 1.9)) / F.floorHeight;
  // Canvas y grows downward; the tile's floor line is at the bottom. Window bottom 0.9 m above it.
  return { modern, ww, wh, wx: (size - ww) / 2, wy: size - (size * (modern ? 1.1 : 0.9)) / F.floorHeight - wh };
}

/** Night glow: black except a warm window pane. */
function drawGlow(ctx: CanvasRenderingContext2D, k: FacadeKey, size: number): void {
  const { ww, wh, wx, wy } = windowRect(k, size);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgb(255,214,140)";
  ctx.fillRect(wx, wy, ww, wh);
}

/** Draw one tile: one window bay on one floor (bayWidth by floorHeight meters). */
function draw(ctx: CanvasRenderingContext2D, k: FacadeKey, size: number): void {
  const pal = F.palette[k.wall];
  const trim = F.palette.trim[k.trim];
  const r = rng(k.wall.length * 977 + k.trim.length * 131);

  if (k.wall.startsWith("brick")) {
    ctx.fillStyle = css(pal.line);
    ctx.fillRect(0, 0, size, size);
    const ch = size / 40, bw = size / 16; // course height and brick length (about 22 cm bricks)
    for (let row = 0; row < 40; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -bw; x < size + bw; x += bw) {
        ctx.fillStyle = css(pal.base, 0.85 + r() * 0.3);
        ctx.fillRect(x + off + 1, row * ch + 1, bw - 2, ch - 2);
      }
    }
  } else {
    ctx.fillStyle = css(pal.base);
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = css(pal.line);
    ctx.lineWidth = 2;
    const step = k.wall === "limestone" ? size / 8 : size / 2; // ashlar blocks or big panels
    for (let y = 0; y <= size; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke(); }
    for (let x = 0; x <= size; x += step * 2) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke(); }
  }

  const { modern, ww, wh, wx, wy } = windowRect(k, size);
  const fr = Math.max(3, size / 40);
  ctx.fillStyle = css(trim);
  ctx.fillRect(wx - fr, wy - fr, ww + fr * 2, wh + fr * 2);
  const g = ctx.createLinearGradient(0, wy, 0, wy + wh);
  g.addColorStop(0, css(F.palette.glassDay, 1.15));
  g.addColorStop(1, css(F.palette.glassDay, 0.7));
  ctx.fillStyle = g;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = css(trim);
  if (!modern) { // double-hung mullions
    ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
    ctx.fillRect(wx, wy + wh / 2 - 1.5, ww, 3);
    ctx.fillRect(wx - fr * 1.6, wy + wh + fr, ww + fr * 3.2, fr * 1.4); // sill
    ctx.fillRect(wx - fr * 1.6, wy - fr * 2.4, ww + fr * 3.2, fr * 1.4); // lintel
  } else ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
}

/** One lit material per facade kind, created on first use. */
export class FacadeMaterials {
  private cache = new Map<string, StandardMaterial>();
  constructor(private scene: Scene) {}

  get(k: FacadeKey): StandardMaterial {
    const id = facadeId(k);
    let m = this.cache.get(id);
    if (m) return m;
    const size = F.texSize;
    const tex = new DynamicTexture(`facade_${id}`, size, this.scene, true);
    draw(tex.getContext() as unknown as CanvasRenderingContext2D, k, size);
    tex.update(true);
    tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
    tex.anisotropicFilteringLevel = 8;
    m = new StandardMaterial(`facadeMat_${id}`, this.scene);
    m.diffuseTexture = tex;
    const glow = new DynamicTexture(`glow_${id}`, size, this.scene, true);
    drawGlow(glow.getContext() as unknown as CanvasRenderingContext2D, k, size);
    glow.update(true);
    glow.wrapU = glow.wrapV = Texture.WRAP_ADDRESSMODE;
    m.emissiveTexture = glow;
    m.emissiveColor = new Color3(0, 0, 0); // Lighting raises this after dark
    m.metadata = { glow: [1, 1, 1] };
    m.specularColor = new Color3(0.05, 0.05, 0.05);
    this.cache.set(id, m);
    return m;
  }
}
