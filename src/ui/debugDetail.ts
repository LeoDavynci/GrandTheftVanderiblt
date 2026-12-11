import type { Engine, Scene } from "@babylonjs/core";
import { groupMeshes, percentile, short, type MeshRow } from "./debugFormat";

const W = 400, H = 600, LINE = 13;
const GOOD = "#5ad17a", WARN = "#f2c14e", BAD = "#ef6461", DIM = "#aab", HEAD = "#8cf";

// Second F3 panel: where the triangles and draw calls go, what the rays cost, frame time percentiles and scene counts.
// Everything is gathered a few times a second and only while the overlay is open.
export class DebugDetail {
  private el: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rays = 0;
  private rayMs = 0;

  constructor(private scene: Scene, private engine: Engine, left: number) {
    this.el = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    this.el.width = W * dpr;
    this.el.height = H * dpr;
    Object.assign(this.el.style, {
      position: "fixed", top: "8px", left: `${left}px`, width: `${W}px`, height: `${H}px`, display: "none",
      background: "rgba(0,0,0,0.7)", borderRadius: "6px", pointerEvents: "none", zIndex: "10",
    });
    this.ctx = this.el.getContext("2d")!;
    this.ctx.scale(dpr, dpr);
    document.body.appendChild(this.el);
  }

  setVisible(on: boolean): void {
    this.el.style.display = on ? "block" : "none";
    this.rays = 0; this.rayMs = 0;
    const s = this.scene;
    if (on) { // count every pickWithRay while open, the aim and camera rays are the costly ones
      const orig = s.pickWithRay.bind(s);
      s.pickWithRay = ((...a: Parameters<Scene["pickWithRay"]>) => {
        const t = performance.now(), r = orig(...a);
        this.rayMs += performance.now() - t; this.rays++;
        return r;
      }) as Scene["pickWithRay"];
    } else delete (s as Partial<Scene>).pickWithRay;
  }

  draw(history: number[], seconds: number): void {
    const s = this.scene, e = this.engine, c = this.ctx;
    const active = s.getActiveMeshes(), rows: MeshRow[] = [];
    let thin = 0, collidable = 0;
    for (let i = 0; i < active.length; i++) {
      const m = active.data[i];
      if (!m) continue;
      const n = (m as { thinInstanceCount?: number }).thinInstanceCount || 1;
      thin += n > 1 ? n : 0;
      rows.push({ name: m.name, tris: (m.getTotalIndices() / 3) * n, calls: m.subMeshes?.length || 1 });
    }
    for (const m of s.meshes) if (m.checkCollisions) collidable++;
    const groups = groupMeshes(rows, 14);
    const totalTris = rows.reduce((a, r) => a + r.tris, 0);
    const p50 = percentile(history, 0.5), p95 = percentile(history, 0.95), p99 = percentile(history, 0.99);
    const hitches = history.filter((ms) => ms > 33).length;
    const heap = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize;
    const gl = e.getGlInfo(), sec = Math.max(0.001, seconds);
    const casters = s.lights.reduce((a, l) => a + (l.getShadowGenerator()?.getShadowMap()?.renderList?.length ?? 0), 0);
    const cam = s.activeCamera;
    const ms = (v: number): string => (v > 33 ? BAD : v > 18 ? WARN : GOOD);

    c.clearRect(0, 0, W, H);
    c.font = "11px ui-monospace, Menlo, monospace";
    let y = 6;
    const line = (t: string, color = "#fff"): void => { c.fillStyle = color; c.fillText(t, 8, (y += LINE)); };
    const head = (t: string): void => { y += 5; line(t, HEAD); };

    head("FRAME TIME");
    line(`p50 ${p50.toFixed(1)}  p95 ${p95.toFixed(1)}  p99 ${p99.toFixed(1)} ms`, ms(p99));
    line(`1% low ${(1000 / Math.max(1, p99)).toFixed(0)} fps   hitches over 33 ms: ${hitches}`, hitches ? WARN : GOOD);

    head("DRAWN THIS FRAME (triangles, ~calls, meshes)");
    line(`${short(totalTris)} tris   ${rows.length} active of ${s.meshes.length} meshes   thin inst ${short(thin)}`, DIM);
    for (const g of groups) line(`${g.key.slice(0, 22).padEnd(22)} ${short(g.tris).padStart(7)} ${String(g.calls).padStart(4)}c ${String(g.meshes).padStart(4)}m  ${((g.tris / Math.max(1, totalTris)) * 100).toFixed(0).padStart(2)}%`);

    head("RAYS (pickWithRay)");
    const per = this.rays ? this.rayMs / this.rays : 0;
    line(`${(this.rays / sec).toFixed(0)}/s   ${(this.rayMs / sec).toFixed(1)} ms/s   ${per.toFixed(2)} ms each`, this.rayMs / sec > 100 ? BAD : this.rayMs / sec > 30 ? WARN : GOOD);

    head("SCENE");
    line(`collidable meshes ${collidable}   materials ${s.materials.length}   textures ${s.textures.length}`);
    line(`lights ${s.lights.length}   shadow casters ${casters}   bones ${s.getActiveBones()}   particles ${s.getActiveParticles()}`);
    line(`shadows ${s.shadowsEnabled ? "on" : "off"}   collisions ${s.collisionsEnabled ? "on" : "off"}   fog ${s.fogMode ? "on" : "off"}`);
    line(`vertices in scene ${short(s.getTotalVertices())}   active indices ${short(s.getActiveIndices())}`);

    head("RENDER");
    line(`${e.getRenderWidth()}x${e.getRenderHeight()}   scale ${e.getHardwareScalingLevel().toFixed(2)}   dpr ${(window.devicePixelRatio || 1).toFixed(1)}`);
    if (cam) line(`fov ${((cam.fov * 180) / Math.PI).toFixed(0)} deg   near ${cam.minZ}   far ${cam.maxZ}`);
    line(`gpu ${String(gl.renderer).slice(0, 44)}`, DIM);
    line(`webgl ${e.webGLVersion}   js heap ${heap ? `${(heap / 1048576).toFixed(0)} MB` : "n/a"}`, DIM);

    this.rays = 0; this.rayMs = 0;
  }

  dispose(): void {
    this.setVisible(false);
    this.el.remove();
  }
}
