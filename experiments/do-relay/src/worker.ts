// Throwaway: a Worker routes /ws?room=x to one Durable Object per room, which relays poses
// and broadcasts a fake NPC snapshot on a tick, so we can measure real latency and free-tier cost.
export interface Env { ROOM: DurableObjectNamespace; ASSETS: Fetcher }

const POSE = 1, NPCS = 2, PING = 3, PONG = 4;
const TICK_MS = 100;     // 10 Hz
const NPC_COUNT = 60;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname !== "/ws") return env.ASSETS.fetch(req);
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    const room = (url.searchParams.get("room") ?? "main").slice(0, 32);
    return env.ROOM.get(env.ROOM.idFromName(room)).fetch(req);
  },
};

export class Room implements DurableObject {
  private sockets = new Map<WebSocket, number>();
  private nextId = 1;
  private timer: ReturnType<typeof setInterval> | null = null;
  private tick = 0;
  private msgIn = 0; private msgOut = 0; private bytesOut = 0; private cpuMs = 0;

  async fetch(_req: Request): Promise<Response> {
    const [client, server] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
    server.accept();
    server.binaryType = "arraybuffer"; // newer compat dates default to Blob
    const id = this.nextId++ & 255;
    this.sockets.set(server, id);
    server.send(JSON.stringify({ t: "hello", id, tickMs: TICK_MS, npcs: NPC_COUNT }));
    server.addEventListener("message", (e) => this.onMessage(server, id, e.data));
    const drop = () => { this.sockets.delete(server); if (!this.sockets.size) this.stop(); };
    server.addEventListener("close", drop);
    server.addEventListener("error", drop);
    this.start();
    return new Response(null, { status: 101, webSocket: client });
  }

  private onMessage(from: WebSocket, id: number, data: string | ArrayBuffer): void {
    this.msgIn++;
    if (typeof data === "string" || data.byteLength < 1) return;
    const kind = new Uint8Array(data)[0];
    if (kind === PING) { const out = new Uint8Array(data.slice(0)); out[0] = PONG; from.send(out); this.count(out.length); return; }
    if (kind !== POSE || data.byteLength !== 21) return;
    // relay: [POSE, id, ...20 bytes of x y z yaw t]
    const out = new Uint8Array(22);
    out[0] = POSE; out[1] = id; out.set(new Uint8Array(data, 1), 2);
    for (const [s] of this.sockets) if (s !== from) { s.send(out); this.count(out.length); }
  }

  private count(bytes: number): void { this.msgOut++; this.bytesOut += bytes; }

  private start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.step(), TICK_MS);
  }
  private stop(): void { if (this.timer) clearInterval(this.timer); this.timer = null; }

  // Stand-in for the crowd sim: 60 NPCs on circles, 5 bytes each (u16 x, u16 z, u8 yaw).
  private step(): void {
    const t0 = performance.now();
    this.tick++;
    const buf = new DataView(new ArrayBuffer(1 + 4 + NPC_COUNT * 5));
    buf.setUint8(0, NPCS); buf.setUint32(1, this.tick);
    for (let i = 0; i < NPC_COUNT; i++) {
      const a = this.tick * 0.02 + i, r = 50 + i * 3, o = 5 + i * 5;
      buf.setUint16(o, Math.round((Math.cos(a) * r + 300) * 100)); buf.setUint16(o + 2, Math.round((Math.sin(a) * r + 300) * 100)); buf.setUint8(o + 4, Math.round(((a % 6.283) / 6.283) * 255));
    }
    for (const [s] of this.sockets) { s.send(buf.buffer); this.count(buf.byteLength); }
    this.cpuMs += performance.now() - t0;
    if (this.tick % 10 === 0) {
      const stats = JSON.stringify({ t: "stats", players: this.sockets.size, msgIn: this.msgIn, msgOut: this.msgOut, bytesOut: this.bytesOut, tickCpuMs: +this.cpuMs.toFixed(2) });
      for (const [s] of this.sockets) s.send(stats);
    }
  }
}
