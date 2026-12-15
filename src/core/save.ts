import { CONFIG } from "./config";
import type { Tier } from "../systems/qualityMath";
import type { Mix } from "./mixer";
import type { Look } from "../player/character";

export type FunToy = "swing" | "doubleJump" | "glider" | "ledgeGrab" | "dive";
export interface FunSettings { toys: Record<FunToy, boolean>; keys: Record<FunToy, string | null> }

const TOYS: readonly FunToy[] = ["swing", "doubleJump", "glider", "ledgeGrab", "dive"];

export const defaultFun = (): FunSettings => {
  const k = CONFIG.funMode.keys;
  return {
    toys: { swing: true, doubleJump: true, glider: true, ledgeGrab: true, dive: true },
    keys: { swing: k.swing, doubleJump: null, glider: k.glider, ledgeGrab: k.ledgeGrab, dive: k.dive },
  };
};

/**
 * Resolves a missing or partial fun block to full defaults per field. An explicit null key is kept.
 * Fun mode itself is not a setting: the swing slot on the hotbar turns it on (Walker.swingMode). Ledge grab works in every mode.
 */
export function funSettings(save: Pick<SaveData, "settings">): FunSettings {
  const d = defaultFun();
  const f = save.settings.fun as Partial<{ toys: Partial<FunSettings["toys"]>; keys: Partial<FunSettings["keys"]> }> | undefined;
  if (!f) return d;
  for (const t of TOYS) {
    d.toys[t] = f.toys?.[t] ?? d.toys[t];
    const key = f.keys?.[t];
    const moved = (t === "glider" && key === "KeyX") || (t === "ledgeGrab" && key === "KeyC"); // old defaults now belong to slide and zoom
    if (key !== undefined && !moved) d.keys[t] = key;
  }
  return d;
}

export interface SaveData {
  version: 1;
  position: { x: number; y: number; z: number };
  mode: string;
  timeOfDay: number;
  discovered: string[];
  goldenSquirrels?: number[]; // indexes of the hidden golden squirrels found so far
  bestRunSec?: number;
  bestSnowScore?: number;
  swingTipSeen?: boolean; // the first-time web swing tip has been shown
  name?: string;
  look?: Look; // character screen choice, normalized on load
  settings: { sensitivity: number; volume: number; mix?: Mix; fov?: number; speedFov?: boolean; reduceMotion?: boolean; firstPerson: boolean; quality?: Tier; resolution?: number; fpsCap?: number; autoResolution?: boolean; renderDistance?: number; showFps?: boolean; showHints?: boolean; northUp?: boolean; fun?: FunSettings }; // quality unset means pick from hardware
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
