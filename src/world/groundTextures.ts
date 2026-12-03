import { DynamicTexture, Scene, Texture } from "@babylonjs/core";
import { CONFIG } from "../core/config";

const G = CONFIG.ground;

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

/** Draw a shape, repeating it across the tile edges so the texture wraps without seams. */
function wrapped(size: number, x: number, y: number, r: number, draw: (x: number, y: number) => void): void {
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    const px = x + dx * size, py = y + dy * size;
    if (px > -r && px < size + r && py > -r && py < size + r) draw(px, py);
  }
}

function make(scene: Scene, name: string, fill: (ctx: CanvasRenderingContext2D, size: number, r: () => number) => void, seed: number): DynamicTexture {
  const size = G.texSize;
  const tex = new DynamicTexture(name, size, scene, true);
  fill(tex.getContext() as unknown as CanvasRenderingContext2D, size, rng(seed));
  tex.update(true);
  tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
  tex.anisotropicFilteringLevel = 8;
  return tex;
}

/** Mottled lawn: soft color blobs for patches plus short blade strokes. Average color is near the config grass color. */
export function grassTexture(scene: Scene, base: readonly [number, number, number]): DynamicTexture {
  return make(scene, "grass", (ctx, size, r) => {
    const c = (k: number, a = 1) => `rgba(${Math.round(Math.min(1, base[0] * k) * 255)},${Math.round(Math.min(1, base[1] * k) * 255)},${Math.round(Math.min(1, base[2] * k) * 255)},${a})`;
    ctx.fillStyle = c(1);
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) {
      const x = r() * size, y = r() * size, rad = 14 + r() * 40, k = 0.85 + r() * 0.3;
      wrapped(size, x, y, rad, (px, py) => {
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, c(k, 0.5));
        g.addColorStop(1, c(k, 0));
        ctx.fillStyle = g;
        ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      });
    }
    ctx.lineWidth = 1.2;
    for (let i = 0; i < G.grassBlades; i++) {
      const x = r() * size, y = r() * size, len = 3 + r() * 5, lean = (r() - 0.5) * 3;
      ctx.strokeStyle = c(0.72 + r() * 0.5, 0.8);
      wrapped(size, x, y, len, (px, py) => { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + lean, py - len); ctx.stroke(); });
    }
  }, 11);
}

/** Fine neutral-grey blade noise for the terrain detail map. Mid grey (red channel 0.5) leaves the base color unchanged. */
export function detailTexture(scene: Scene): DynamicTexture {
  return make(scene, "grassDetail", (ctx, size, r) => {
    ctx.fillStyle = "rgb(128,128,128)";
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 1;
    for (let i = 0; i < G.grassBlades; i++) {
      const x = r() * size, y = r() * size, len = 2 + r() * 4, v = Math.round(70 + r() * 120);
      ctx.strokeStyle = `rgba(${v},${v},${v},0.7)`;
      wrapped(size, x, y, len, (px, py) => { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (r() - 0.5) * 2, py - len); ctx.stroke(); });
    }
  }, 37);
}

/** Neutral grey speckle for pavement and asphalt. Multiplied by the vertex color of each path kind. */
export function speckleTexture(scene: Scene): DynamicTexture {
  return make(scene, "speckle", (ctx, size, r) => {
    ctx.fillStyle = "rgb(235,235,235)";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < G.speckles; i++) {
      const v = Math.round(190 + r() * 65);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      const x = r() * size, y = r() * size, s = 1 + r() * 2.5;
      wrapped(size, x, y, s, (px, py) => ctx.fillRect(px, py, s, s));
    }
    ctx.strokeStyle = "rgba(150,150,150,0.5)"; // slab joints about every 2 m at the speckle tile size
    ctx.lineWidth = 2;
    for (const p of [0, size / 2]) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
    }
  }, 23);
}

/** Cheap smooth value noise in 0..1, used for large grass patches. */
export function patchNoise(x: number, z: number): number {
  const h = (ix: number, iz: number) => { const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453; return n - Math.floor(n); };
  const fx = x - Math.floor(x), fz = z - Math.floor(z), ix = Math.floor(x), iz = Math.floor(z);
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = h(ix, iz), b = h(ix + 1, iz), c = h(ix, iz + 1), d = h(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
