// Pure, deterministic grass tuft scatter. A tuft is one jittered point per grid step, kept by hash and by the ground test.
import { rand01, type PropPoint } from "./streetProps";

export interface GrassCfg { cell: number; spacing: number; keep: number; seed: number }

/** Tufts of one square cell (cell index cx, cz, size cfg.cell meters). Same inputs always give the same tufts. */
export function grassCell(cx: number, cz: number, cfg: GrassCfg, free: (x: number, z: number) => boolean): PropPoint[] {
  const out: PropPoint[] = [], n = Math.floor(cfg.cell / cfg.spacing), base = (cx * 73856093) ^ (cz * 19349663);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const k = base + i * 31 + j * 1009;
    if (rand01(cfg.seed, k) > cfg.keep) continue;
    const x = cx * cfg.cell + (i + rand01(cfg.seed + 1, k)) * cfg.spacing, z = cz * cfg.cell + (j + rand01(cfg.seed + 2, k)) * cfg.spacing;
    if (free(x, z)) out.push({ x, z, yaw: rand01(cfg.seed + 3, k) * Math.PI * 2, t: rand01(cfg.seed + 4, k) });
  }
  return out;
}
