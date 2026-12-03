import proj4 from "proj4";
import { CHUNK_SIZE, ORIGIN, UTM_16N } from "./world";

// Axes: +x east, +y up, +z north. Meters from ORIGIN.
export interface LatLon { lat: number; lon: number }
export interface Local { x: number; z: number }
export interface ChunkId { cx: number; cz: number }

const [e0, n0] = proj4(UTM_16N).forward([ORIGIN.lon, ORIGIN.lat]) as [number, number];

export function toLocal({ lat, lon }: LatLon): Local {
  const [e, n] = proj4(UTM_16N).forward([lon, lat]) as [number, number];
  return { x: e - e0, z: n - n0 };
}

export function toLatLon({ x, z }: Local): LatLon {
  const [lon, lat] = proj4(UTM_16N).inverse([x + e0, z + n0]) as [number, number];
  return { lat, lon };
}

export const chunkOf = ({ x, z }: Local): ChunkId => ({
  cx: Math.floor(x / CHUNK_SIZE),
  cz: Math.floor(z / CHUNK_SIZE),
});

// South-west corner of the chunk, in local meters.
export const chunkOrigin = ({ cx, cz }: ChunkId): Local => ({ x: cx * CHUNK_SIZE, z: cz * CHUNK_SIZE });

export const chunkName = ({ cx, cz }: ChunkId): string => `chunk_${cx}_${cz}`;
