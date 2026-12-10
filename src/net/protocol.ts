// Wire format shared by the game and the multiplayer server. No engine imports. Units are meters and seconds.
// Poses are binary and sent about 10 times a second; everything else is a small JSON message.

export const POSE = 1;
export const POSE_BYTES = 20; // client to server: kind, x, y, z, yaw (f32 each), speed, vy, flags
export const RELAYED_BYTES = 21; // server to clients: kind, id, then the same 19 bytes after kind

/** 0 on foot, 1 scooter, 2 bike, 3 car. */
export type RideCode = 0 | 1 | 2 | 3;
export interface NetPose {
  x: number; y: number; z: number; yaw: number; // feet position and facing
  speed: number; vy: number; // horizontal speed, vertical speed
  grounded: boolean; slide: boolean; glide: boolean; squirrel: boolean; ride: RideCode;
}

const SPEED_SCALE = 8, VY_SCALE = 4;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export function encodePose(p: NetPose): ArrayBuffer {
  const b = new DataView(new ArrayBuffer(POSE_BYTES));
  b.setUint8(0, POSE);
  b.setFloat32(1, p.x); b.setFloat32(5, p.y); b.setFloat32(9, p.z); b.setFloat32(13, p.yaw);
  b.setUint8(17, Math.round(clamp(p.speed, 0, 31.9) * SPEED_SCALE));
  b.setInt8(18, Math.round(clamp(p.vy, -31, 31) * VY_SCALE));
  b.setUint8(19, +p.grounded | (+p.slide << 1) | (+p.glide << 2) | (+p.squirrel << 3) | (p.ride << 4));
  return b.buffer;
}

/** Reads the pose that starts at byte `at` (the kind byte). Null when the buffer is too short or not a pose. */
function readPose(b: DataView, at: number): NetPose | null {
  if (b.byteLength < at + POSE_BYTES || b.getUint8(at) !== POSE) return null;
  const f = b.getUint8(at + 19);
  const p: NetPose = {
    x: b.getFloat32(at + 1), y: b.getFloat32(at + 5), z: b.getFloat32(at + 9), yaw: b.getFloat32(at + 13),
    speed: b.getUint8(at + 17) / SPEED_SCALE, vy: b.getInt8(at + 18) / VY_SCALE,
    grounded: !!(f & 1), slide: !!(f & 2), glide: !!(f & 4), squirrel: !!(f & 8), ride: ((f >> 4) & 3) as RideCode,
  };
  return [p.x, p.y, p.z, p.yaw].every(Number.isFinite) ? p : null;
}

export const decodePose = (buf: ArrayBuffer): NetPose | null => readPose(new DataView(buf), 0);

/** The server prefixes the sender's id so the others know who moved: [POSE, id, ...19 bytes]. */
export function relayPose(buf: ArrayBuffer, id: number): ArrayBuffer | null {
  if (buf.byteLength !== POSE_BYTES || new Uint8Array(buf)[0] !== POSE) return null;
  const out = new Uint8Array(RELAYED_BYTES);
  out[0] = POSE; out[1] = id; out.set(new Uint8Array(buf, 1), 2);
  return out.buffer;
}

export function decodeRelayed(buf: ArrayBuffer): { id: number; pose: NetPose } | null {
  if (buf.byteLength !== RELAYED_BYTES) return null;
  const v = new DataView(buf), id = v.getUint8(1);
  // Rebuild the 20-byte client layout so one reader serves both.
  const c = new Uint8Array(POSE_BYTES);
  c[0] = POSE; c.set(new Uint8Array(buf, 2), 1);
  const pose = readPose(new DataView(c.buffer), 0);
  return pose ? { id, pose } : null;
}

// JSON messages
export interface Hi { t: "hi"; name: string; look: unknown }
export interface Hello { t: "hello"; id: number }
export interface Join { t: "join"; id: number; name: string; look: object | null }
export interface Leave { t: "leave"; id: number }
export type ServerMsg = Hello | Join | Leave;

export const NAME_MAX = 16, LOOK_MAX_CHARS = 1500;
/** Players per room. Each remote player is about 15 draw calls against the 500 budget, so 16 is the ceiling. */
export const MAX_PLAYERS = 16;

/** What the server says about a room without joining it. */
export interface Status { online: number; max: number }
export function parseStatus(raw: unknown): Status | null {
  const m = raw as Partial<Status> | null;
  return m && Number.isInteger(m.online) && Number.isInteger(m.max) && m.online! >= 0 && m.max! > 0 ? { online: m.online!, max: m.max! } : null;
}

/** A name the server will relay: printable characters only, trimmed, at most NAME_MAX. Empty when nothing usable is left. */
export const tidyName = (raw: unknown): string => (typeof raw === "string" ? raw.replace(/[^\p{L}\p{N} _.-]/gu, "").trim().slice(0, NAME_MAX) : "");
export const cleanName = (raw: unknown): string => tidyName(raw) || "Student";

/** A look the server will relay: a plain object of modest size, or null (the client then normalizes it). */
export function cleanLook(raw: unknown): object | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return JSON.stringify(raw).length <= LOOK_MAX_CHARS ? raw : null;
}

export function parseHi(text: string): Hi | null {
  try {
    const m = JSON.parse(text) as Partial<Hi>;
    return m && m.t === "hi" ? { t: "hi", name: cleanName(m.name), look: cleanLook(m.look) } : null;
  } catch { return null; }
}

export function parseServerMsg(text: string): ServerMsg | null {
  try {
    const m = JSON.parse(text) as Record<string, unknown>;
    if (typeof m.id !== "number") return null;
    if (m.t === "hello") return { t: "hello", id: m.id };
    if (m.t === "leave") return { t: "leave", id: m.id };
    if (m.t === "join") return { t: "join", id: m.id, name: cleanName(m.name), look: cleanLook(m.look) };
  } catch { /* not ours */ }
  return null;
}
