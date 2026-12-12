import type { Cache, SquirrelStats } from "../player/squirrelActs";
import { CONFIG } from "./config";
import type { Tier } from "../systems/qualityMath";
import type { Mix } from "./mixer";
import type { Look } from "../player/character";

export type FunToy = "swing" | "wallRun" | "doubleJump" | "glider" | "ledgeGrab" | "charge";
export interface FunSettings { enabled: boolean; toys: Record<FunToy, boolean>; keys: Record<FunToy, string | null> }

const TOYS: readonly FunToy[] = ["swing", "wallRun", "doubleJump", "glider", "ledgeGrab", "charge"];

export const defaultFun = (): FunSettings => {
  const k = CONFIG.funMode.keys;
  return {
    enabled: false,
    toys: { swing: true, wallRun: true, doubleJump: true, glider: true, ledgeGrab: true, charge: true },
    keys: { swing: k.swing, wallRun: k.wallRun, doubleJump: null, glider: k.glider, ledgeGrab: k.ledgeGrab, charge: k.charge },
  };
};

/**
 * Resolves a missing or partial fun block to full defaults per field. An explicit null key is kept.
 * The ledgeGrab toggle applies regardless of the master `enabled` switch; callers must not gate it on `enabled`.
 */
export function funSettings(save: Pick<SaveData, "settings">): FunSettings {
  const d = defaultFun();
  const f = save.settings.fun as Partial<{ enabled: boolean; toys: Partial<FunSettings["toys"]>; keys: Partial<FunSettings["keys"]> }> | undefined;
  if (!f) return d;
  for (const t of TOYS) {
    d.toys[t] = f.toys?.[t] ?? d.toys[t];
    const key = f.keys?.[t];
    const moved = (t === "glider" && key === "KeyX") || (t === "ledgeGrab" && key === "KeyC"); // old defaults now belong to slide and zoom
    if (key !== undefined && !moved) d.keys[t] = key;
  }
  d.enabled = f.enabled ?? d.enabled;
  return d;
}

export interface SaveData {
  version: 1;
  position: { x: number; y: number; z: number };
  mode: string;
  timeOfDay: number;
  discovered: string[];
  goldenSquirrels?: number[]; // indexes of the hidden golden squirrels found so far
  squirrel?: { stats: SquirrelStats; caches: Cache[] }; // squirrel mode: lifetime counts and the snacks buried around campus
  bestRunSec?: number;
  bestSnowScore?: number;
  name?: string;
  look?: Look; // character screen choice, normalized on load
  settings: { sensitivity: number; volume: number; mix?: Mix; fov?: number; speedFov?: boolean; firstPerson: boolean; quality?: Tier; resolution?: number; renderDistance?: number; showFps?: boolean; showHints?: boolean; northUp?: boolean; fun?: FunSettings }; // quality unset means pick from hardware
}

export const defaultSave = (): SaveData => ({
  version: 1,
  position: { x: 0, y: 0, z: 0 },
  mode: "student",
  timeOfDay: CONFIG.time.startHour,
  discovered: [],
  settings: { sensitivity: 1, volume: 0.7, firstPerson: false, resolution: CONFIG.ui.resolutionDefault },
});

// A missing, corrupt, or wrong-version save starts fresh and never throws.
export function loadSave(store: Pick<Storage, "getItem"> = localStorage): SaveData {
  try {
    const raw = store.getItem(CONFIG.save.key);
    const data = raw ? (JSON.parse(raw) as SaveData) : null;
    const d = defaultSave();
    return data?.version === 1 ? { ...d, ...data, settings: { ...d.settings, ...data.settings } } : d;
  } catch {
    return defaultSave();
  }
}

export function writeSave(data: SaveData, store: Pick<Storage, "setItem"> = localStorage): void {
  try {
    store.setItem(CONFIG.save.key, JSON.stringify(data));
  } catch {
    // Quota or private mode: losing a save must never crash the game.
  }
}
