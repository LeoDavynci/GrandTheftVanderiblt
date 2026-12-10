// Multiplayer relay: one Durable Object per room. It tells players who is here and passes poses between them.
// Poses are relayed as they arrive (about 10 a second per player), so a room with nobody in it does no work.
import { cleanLook, cleanName, MAX_PLAYERS, parseHi, relayPose, type Join, type Leave, type Hello, type Status } from "../../src/net/protocol";

export interface Env { ROOM: DurableObjectNamespace }
const CORS = { "access-control-allow-origin": "*" }; // the game page is on another origin
interface Player { id: number; name: string; look: object | null; hi: boolean }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const room = (url.searchParams.get("room") ?? "").replace(/[^\w-]/g, "").slice(0, 32);
    if (url.pathname === "/status") { // the title screen asks how full a room is before anyone joins
      if (!room) return new Response("missing room", { status: 400, headers: CORS });
      const r = await env.ROOM.get(env.ROOM.idFromName(room)).fetch(req);
      return new Response(r.body, { status: r.status, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
    }
    if (url.pathname !== "/ws") return new Response("Vanderbilt Simulator multiplayer relay", { status: 200 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    if (!room) return new Response("missing room", { status: 400 });
    return env.ROOM.get(env.ROOM.idFromName(room)).fetch(req);
  },
};

export class Room implements DurableObject {
  private players = new Map<WebSocket, Player>();
  private ids = new Set<number>();

  async fetch(req: Request): Promise<Response> {
    if (new URL(req.url).pathname === "/status") return Response.json({ online: this.players.size, max: MAX_PLAYERS } satisfies Status);
    if (this.players.size >= MAX_PLAYERS) return new Response("room full", { status: 503 });
    const [client, server] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket];
    server.accept();
    server.binaryType = "arraybuffer"; // newer compatibility dates default to Blob
    const player: Player = { id: this.freeId(), name: "Student", look: null, hi: false };
    this.players.set(server, player);
    this.ids.add(player.id);
    server.send(JSON.stringify({ t: "hello", id: player.id } satisfies Hello));
    for (const other of this.players.values()) if (other.hi) server.send(JSON.stringify({ t: "join", id: other.id, name: other.name, look: other.look } satisfies Join));
    server.addEventListener("message", (e) => this.onMessage(server, player, e.data));
    const drop = (): void => this.drop(server, player);
    server.addEventListener("close", drop);
    server.addEventListener("error", drop);
    return new Response(null, { status: 101, webSocket: client });
  }

  private freeId(): number {
    for (let id = 1; id < 255; id++) if (!this.ids.has(id)) return id;
    return 255;
  }

  private onMessage(from: WebSocket, me: Player, data: string | ArrayBuffer): void {
    if (typeof data === "string") {
      const hi = parseHi(data);
      if (!hi) return;
      me.name = cleanName(hi.name); me.look = cleanLook(hi.look);
      me.hi = true;
      this.broadcast(JSON.stringify({ t: "join", id: me.id, name: me.name, look: me.look } satisfies Join), from); // a changed look is a join again
      return;
    }
    if (!me.hi) return; // poses count only from players who have introduced themselves
    const out = relayPose(data, me.id);
    if (out) this.broadcast(out, from);
  }

  private broadcast(msg: string | ArrayBuffer, except: WebSocket): void {
    for (const s of this.players.keys()) if (s !== except) { try { s.send(msg); } catch { /* closing */ } }
  }

  private drop(ws: WebSocket, p: Player): void {
    if (!this.players.delete(ws)) return;
    this.ids.delete(p.id);
    if (p.hi) this.broadcast(JSON.stringify({ t: "leave", id: p.id } satisfies Leave), ws);
  }
}
