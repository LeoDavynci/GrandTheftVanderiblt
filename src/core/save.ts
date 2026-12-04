import { CONFIG } from "./config";
import type { Tier } from "../systems/qualityMath";

export interface SaveData {
  version: 1;
  position: { x: number; y: number; z: number };
  mode: string;
  timeOfDay: number;
  discovered: string[];
  bestRunSec?: number;
  bestSnowScore?: number;
  settings: { sensitivity: number; volume: number; firstPerson: boolean; quality?: Tier; resolution?: number }; // quality unset means pick from hardware
}

export const defaultSave = (): SaveData => ({
  version: 1,
  position: { x: 0, y: 0, z: 0 },
  mode: "student",
  timeOfDay: CONFIG.time.startHour,
  discovered: [],
  settings: { sensitivity: 1, volume: 0.7, firstPerson: false },
});

// A missing, corrupt, or wrong-version save starts fresh and never throws.
export function loadSave(store: Pick<Storage, "getItem"> = localStorage): SaveData {
  try {
    const raw = store.getItem(CONFIG.save.key);
    const data = raw ? (JSON.parse(raw) as SaveData) : null;
    return data?.version === 1 ? { ...defaultSave(), ...data } : defaultSave();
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
