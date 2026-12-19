// Local IndexedDB cache for procedurally built building chunk geometry, keyed by a content hash so stale data invalidates automatically.
import type { BuildingEntrance } from "./buildingEntrances";
import type { MeshData } from "./buildingGeometry";
import type { PlacedSign } from "./buildingSigns";
import type { FacadeKey } from "./facade";

export interface PackedMesh {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
}

export interface CachedBuildingChunk {
  walls: Array<{ id: string; key: FacadeKey; mesh: PackedMesh }>;
  roofs: PackedMesh;
  roofDetail: PackedMesh | null;
  lamps?: PackedMesh;
  glass?: PackedMesh;
  roofAccent: PackedMesh | null;
  signs: PlacedSign[];
  casters: { positions: Float32Array; normals: Float32Array; indices: Uint32Array } | null;
  entrances: BuildingEntrance[];
}

/** 32-bit FNV-1a string hash for cache version keys. */
export function fnv1a(s: string, seed = 0x811c9dc5): number {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function packMesh(d: Pick<MeshData, "positions" | "normals" | "uvs" | "colors" | "indices">): PackedMesh {
  return {
    positions: new Float32Array(d.positions),
    normals: new Float32Array(d.normals),
    uvs: new Float32Array(d.uvs),
    colors: new Float32Array(d.colors),
    indices: new Uint32Array(d.indices),
  };
}

const DB_NAME = "vandy-world-cache";
const STORE = "chunks";
const SCHEMA = 1;

interface StoredEntry { key: string; version: string; chunk: CachedBuildingChunk }

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, SCHEMA);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** In-browser persistent chunk cache backed by IndexedDB. Gracefully no-ops when unavailable. */
export class BuildingChunkCache {
  private db: Promise<IDBDatabase | null>;

  constructor() {
    this.db = openDb();
  }

  /** Load all cached chunks matching `version`; drops any entries from older builds. */
  async loadAll(version: string): Promise<Map<string, CachedBuildingChunk>> {
    const out = new Map<string, CachedBuildingChunk>();
    const db = await this.db;
    if (!db) return out;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        const store = tx.objectStore(STORE);
        const req = store.openCursor();
        req.onsuccess = () => {
          const cur = req.result;
          if (!cur) return;
          const v = cur.value as StoredEntry;
          if (v.version === version) out.set(v.key, v.chunk);
          else cur.delete();
          cur.continue();
        };
        tx.oncomplete = () => resolve(out);
        tx.onerror = tx.onabort = () => resolve(out);
      } catch {
        resolve(out);
      }
    });
  }

  /** Persist a built chunk in the background; errors (e.g. quota) are ignored. */
  async put(version: string, key: string, chunk: CachedBuildingChunk): Promise<void> {
    const db = await this.db;
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put({ key, version, chunk } satisfies StoredEntry);
        tx.oncomplete = () => resolve();
        tx.onerror = tx.onabort = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}
