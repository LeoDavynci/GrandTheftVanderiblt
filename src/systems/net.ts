import type { Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Look } from "../player/character";
import type { Walker } from "../player/walker";
import { fetchStatus, isFull } from "../net/lobby";
import { hasRoom, seatSpot } from "../net/seat";
import { aboard, padHeli, type HeliPose, type HeliState } from "../net/heli";
import { decodeRelayed, encodePose, parseServerMsg, type NetPose, type RideCode } from "../net/protocol";
import { RemoteKit, RemotePlayer } from "./remotePlayer";

const N = CONFIG.net;
export type LobbyState = "connecting" | "online" | "full" | "unavailable" | "quota";
export interface NetOptions { url: string; name: string; look?: Look }

// Multiplayer client: sends our pose at a rate based on room occupancy, draws everyone else in the room. Idle until join() is called.
// Pose only for now: NPCs, cars and hits are still each player's own.
export class Net implements System {
  runWhenPaused = true; // stay in the room while the menu is open
  /** Called whenever someone joins or leaves, or we connect or drop: the names of the other players here, and whether we are in. */
  onChange: (others: readonly string[], online: boolean) => void = () => {};
  /** The relay explicitly reported that its daily quota was exhausted. */
  onQuota: () => void = () => {};
  /** Someone landed a punch or a ram on us: where they were facing, and which move. */
  onHit: (yaw: number, move: number) => void = () => {};
  /** Someone in the room said something. */
  onChat: (name: string, text: string) => void = () => {};
  /** The shared helicopter changed. `take` is the rider who now flies, 0 otherwise. Also called with the pad state when we leave the room. */
  onHeli: (state: HeliState, take: number) => void = () => {};
  heli: HeliState = padHeli();
  private ws: WebSocket | null = null;
  private connection: LobbyState = "connecting";
  private quotaUntil = 0;
  private room: string | null = null;
  private remotes = new Map<number, RemotePlayer>();
  private kit: RemoteKit | null = null; // built when the first player appears
  private selfId = 0;
  private sendT = 0;
  private lastFlags = "";
  private seats = new Map<number, number>(); // passenger id to driver id, for everyone in the room
  private boardWait = 0; // seconds until another board request may go out
  private retry: ReturnType<typeof setTimeout> | null = null;

  constructor(private scene: Scene, private walker: Walker, private opts: NetOptions) {}

  get name(): string { return this.opts.name; }
  /** Our id in the room, 0 when not in one. */
  get id(): number { return this.online ? this.selfId : 0; }
  /** Where another player is drawn now (feet), for the helicopter to follow its pilot. */
  poseOf(id: number): { x: number; y: number; z: number; yaw: number } | null { return this.remotes.get(id)?.shown ?? null; }
  nameOf(id: number): string { return this.remotes.get(id)?.name ?? "someone"; }
  heliBoard(): void { if (this.online) this.ws!.send(JSON.stringify({ t: "hboard" })); }
  heliLeave(grounded: boolean, at: HeliPose | null): void { if (this.online) this.ws!.send(JSON.stringify({ t: "hleave", grounded, at })); }
  private setHeli(state: HeliState, take: number): void {
    this.heli = state;
    for (const [id, r] of this.remotes) r.hidden = aboard(state, id); // they are inside it
    this.onHeli(state, take);
  }
  get lobbyState(): LobbyState { return this.connection; }
  get online(): boolean { return this.ws?.readyState === WebSocket.OPEN; }
  /** Where each other player is drawn now, for the maps. */
  get positions(): { id: number; name: string; x: number; z: number }[] {
    return [...this.remotes].flatMap(([id, r]) => (r.shown ? [{ id, name: r.name, x: r.shown.x, z: r.shown.z }] : []));
  }
  get others(): string[] { return [...this.remotes.values()].map((r) => r.name); }

  /** Enter a room, under `name` if given. Reconnects by itself if the connection drops, until leave(). */
  join(room: string, name?: string): void {
    if (this.room === room && (!name || name === this.opts.name)) return;
    this.leave();
    if (name) this.opts = { ...this.opts, name };
    this.room = room;
    if (Date.now() < this.quotaUntil) {
      this.connection = "quota";
      this.retry = setTimeout(() => this.connect(), this.quotaUntil - Date.now());
    } else this.connect();
  }

  leave(): void {
    this.room = null;
    this.connection = "connecting";
    if (this.retry) clearTimeout(this.retry);
    this.retry = null;
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.clear();
    this.changed();
  }

  /** Our own ride as another player would see it, or null on foot. */
  private mine(): { x: number; y: number; z: number; yaw: number; speed: number; ride: RideCode } | null {
    const p = this.walker.pose, s = this.walker.netState;
    return s.ride ? { x: p.x, y: p.y, z: p.z, yaw: s.yaw, speed: s.speed, ride: s.ride } : null;
  }

  /** A driver's ride, wherever they are: ours, or a remote's as drawn now. */
  private rideOf(id: number): { x: number; y: number; z: number; yaw: number; speed: number; ride: RideCode } | null {
    if (id === this.selfId) return this.mine();
    const s = this.remotes.get(id)?.shown;
    return s && s.ride ? s : null;
  }

  /** Server says `id` now sits with driver `on`, or (0) got off. */
  private seated(id: number, on: number): void {
    if (on) this.seats.set(id, on); else this.seats.delete(id);
    const anchor = (d: number) => () => { const r = this.rideOf(d); return r ? { ...r, ...seatSpot(r.x, r.z, r.yaw, r.ride) } : null; };
    if (id === this.selfId) {
      if (!on) { this.walker.leaveSeat(); return; }
      const r = this.rideOf(on);
      if (r) this.walker.board(r.ride === 3 ? CONFIG.car : r.ride === 2 ? CONFIG.bike : CONFIG.scooter, anchor(on));
      else this.seats.delete(id); // their ride is not on our screen yet: stay out and let them ask again
      if (!r) this.ws?.send(JSON.stringify({ t: "unboard" }));
      return;
    }
    const r = this.remotes.get(id);
    if (r) r.anchor = on ? () => this.rideOf(on) : null;
  }

  private seatedWith(driver: number): number { let n = 0; for (const d of this.seats.values()) if (d === driver) n++; return n; }

  /** The ride of a player close enough to climb onto that has room, if any. */
  private rideTarget(): number {
    if (!this.online || this.seats.has(this.selfId) || this.walker.riding || this.walker.squirrel || this.walker.indoors) return 0;
    const p = this.walker.pose;
    let best = 0, near: number = CONFIG.rides.mountRange;
    for (const [id, r] of this.remotes) {
      const s = r.shown;
      if (!s || !s.ride || this.seats.has(id) || !hasRoom(s.ride, this.seatedWith(id))) continue;
      const d = Math.hypot(s.x - p.x, s.z - p.z);
      if (d < near && Math.abs(s.y - p.y) < 2) { best = id; near = d; }
    }
    return best;
  }

  /** What E would do about another player's ride right now: "Ride with Ann", or "Get off" while seated, or nothing. */
  seatOffer(): string {
    if (this.seats.has(this.selfId)) return "Get off";
    const id = this.rideTarget();
    return id ? `Ride with ${this.remotes.get(id)!.name}` : "";
  }

  /** E: climb onto the nearest ride that has room, or get off. True when it did something. */
  seatAction(): boolean {
    if (this.seats.has(this.selfId)) { this.ws?.send(JSON.stringify({ t: "unboard" })); this.seated(this.selfId, 0); return true; }
    const id = this.rideTarget();
    if (!id || this.boardWait > 0) return false;
    this.boardWait = 0.5;
    this.ws!.send(JSON.stringify({ t: "board", to: id }));
    return true;
  }

  /** The standing player nearest to (x, z) within `reach` and in front (dot of direction with yaw at least cosMin of the distance), on about the same floor as y. */
  private target(x: number, y: number, z: number, reach: number, yaw: number | null, cosMin: number): { id: number; x: number; y: number; z: number } | null {
    let best: { id: number; x: number; y: number; z: number } | null = null, near = reach;
    for (const [id, r] of this.remotes) {
      const s = r.shown;
      if (!s || s.down || this.seats.has(id) || Math.abs(s.y - y) >= CONFIG.colliders.personH) continue;
      const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz);
      if (d < near && (yaw === null || dx * Math.sin(yaw) + dz * Math.cos(yaw) >= d * cosMin)) { best = { id, x: s.x, y: s.y, z: s.z }; near = d; }
    }
    return best;
  }

  /** A standing player within punching reach of feet at (x, y, z), if any: the same test as for the crowd. */
  inReach(x: number, y: number, z: number): { x: number; y: number; z: number } | null {
    return this.online ? this.target(x, y, z, CONFIG.avatar.punch.reach, null, 0) : null;
  }

  /** A swing from (x, y, z) facing yaw lands on the nearest player in front, if any. True when it hit someone. */
  strike(x: number, y: number, z: number, yaw: number, move: number, reach: number, cosMin: number): boolean {
    const t = this.online ? this.target(x, y, z, reach, yaw, cosMin) : null;
    if (!t) return false;
    this.ws!.send(JSON.stringify({ t: "hit", to: t.id, yaw, move }));
    return true;
  }

  /** Send a chat line to the room. False when we are not in one. */
  say(text: string): boolean {
    if (!this.online) return false;
    this.ws!.send(JSON.stringify({ t: "say", text }));
    return true;
  }

  /** The character screen changed our look: tell the room. */
  setLook(look: Look): void {
    this.opts = { ...this.opts, look };
    this.hi();
  }

  private hi(): void {
    if (this.online) this.ws!.send(JSON.stringify({ t: "hi", name: this.opts.name, look: this.opts.look ?? null }));
  }

  private connect(): void {
    const room = this.room;
    if (room === null) return;
    this.retry = null;
    this.connection = "connecting";
    const ws = (this.ws = new WebSocket(`${this.opts.url}?room=${encodeURIComponent(room)}`));
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.connection = "online";
      this.quotaUntil = 0;
      this.sendT = 0;
      this.lastFlags = "";
      this.hi();
      this.changed();
    };
    ws.onmessage = (e) => { if (this.ws === ws) this.onMessage(e.data as string | ArrayBuffer); };
    ws.onclose = async () => {
      if (this.ws !== ws) return; // we left on purpose
      this.connection = "connecting";
      this.clear();
      this.changed();
      const status = await fetchStatus(this.opts.url, room);
      if (this.ws !== ws) return; // the player may have returned to the title during the request
      this.ws = null;
      if (status === "quota") {
        const reset = new Date();
        this.quotaUntil = reset.setUTCHours(24, 0, 0, 0);
        this.connection = "quota";
        this.retry = setTimeout(() => this.connect(), this.quotaUntil - Date.now());
        this.onQuota();
        return;
      }
      this.connection = status && isFull(status) ? "full" : "unavailable";
      this.retry = setTimeout(() => this.connect(), (this.connection === "full" ? N.statusPollSec : N.retrySec) * 1000);
    };
  }

  private onMessage(data: string | ArrayBuffer): void {
    const now = performance.now();
    if (typeof data !== "string") {
      const m = decodeRelayed(data);
      if (m && m.id !== this.selfId) this.remotes.get(m.id)?.push(m.pose, now);
      return;
    }
    const m = parseServerMsg(data);
    if (!m) return;
    if (m.t === "seat") { this.seated(m.id, m.on); return; }
    if (m.t === "heli") { this.setHeli(m.state, m.take); return; }
    if (m.t === "say") { if (m.id !== this.selfId) this.onChat(m.name, m.text); return; }
    if (m.t === "hit") { this.onHit(m.yaw, m.move); return; }
    if (m.t === "hello") { this.selfId = m.id; return; }
    if (m.t === "leave") { this.remove(m.id); this.seats.delete(m.id); this.changed(); return; }
    if (m.id === this.selfId) return;
    this.remove(m.id); // a join for someone we know is a new look
    this.kit ??= new RemoteKit(this.scene);
    const rp = new RemotePlayer(this.scene, this.kit, m.id, m.name, m.look);
    rp.hidden = aboard(this.heli, m.id);
    const d = this.seats.get(m.id);
    if (d) rp.anchor = () => this.rideOf(d); // they were already riding along when we arrived
    this.remotes.set(m.id, rp);
    this.changed();
  }

  /** Someone came or went, or our connection changed. */
  private changed(): void {
    this.onChange(this.others, this.online);
  }

  private remove(id: number): void {
    this.remotes.get(id)?.dispose();
    this.remotes.delete(id);
  }

  private clear(): void {
    this.seats.clear();
    if (this.heli.phase !== "parked" || this.heli.pilot) this.setHeli(padHeli(), 0); // the room is gone: the helicopter is back to its own
    this.walker.leaveSeat();
    for (const r of this.remotes.values()) r.dispose();
    this.remotes.clear();
  }

  update(dt: number): void {
    const now = performance.now();
    this.boardWait = Math.max(0, this.boardWait - dt);
    const sendHz = Math.max(N.minSendHz, N.sendHz - Math.floor(this.remotes.size / N.playersPerRateStep));
    const sendInterval = 1 / sendHz;
    const delayMs = N.delayMs + (sendInterval - 1 / N.sendHz) * 1000;
    for (const r of this.remotes.values()) r.update(dt, now, delayMs);
    if (!this.online) return;
    this.sendT += dt;
    const p = this.walker.pose, s = this.walker.netState, pose: NetPose = { x: p.x, y: p.y, z: p.z, ...s };
    const flags = `${+s.down}${+s.punch}${s.ride}${s.web?.mode ?? 0}${s.web?.hand ?? 0}`; // a swing or a fall is shorter than a send interval, so a change goes out at once
    if (this.sendT < sendInterval && flags === this.lastFlags) return;
    this.lastFlags = flags;
    this.sendT = this.sendT >= sendInterval ? this.sendT - sendInterval : 0;
    this.ws!.send(encodePose(pose));
  }

  dispose(): void { this.leave(); }
}
