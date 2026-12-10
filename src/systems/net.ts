import type { Scene } from "@babylonjs/core";
import { CONFIG } from "../core/config";
import type { System } from "../core/game";
import type { Look } from "../player/character";
import type { Walker } from "../player/walker";
import { AloneWatch } from "../net/alone";
import { decodeRelayed, encodePose, parseServerMsg } from "../net/protocol";
import { RemoteKit, RemotePlayer } from "./remotePlayer";

const N = CONFIG.net;
export interface NetOptions { url: string; name: string; look?: Look }

// Multiplayer client: sends our pose about sendHz times a second, draws everyone else in the room. Idle until join() is called.
// Pose only for now: NPCs, cars and hits are still each player's own.
export class Net implements System {
  runWhenPaused = true; // stay in the room while the menu is open
  /** Called whenever someone joins or leaves, or we connect or drop: the names of the other players here, and whether we are in. */
  onChange: (others: readonly string[], online: boolean) => void = () => {};
  /** Alone in the room for CONFIG.net.aloneSec, so we left: the game says so and carries on in singleplayer. */
  onIdle: () => void = () => {};
  private ws: WebSocket | null = null;
  private alone = new AloneWatch(N.aloneSec * 1000, () => { this.leave(); this.onIdle(); });
  private room: string | null = null;
  private remotes = new Map<number, RemotePlayer>();
  private kit: RemoteKit | null = null; // built when the first player appears
  private selfId = 0;
  private sendT = 0;
  private retry: ReturnType<typeof setTimeout> | null = null;

  constructor(private scene: Scene, private walker: Walker, private opts: NetOptions) {}

  get name(): string { return this.opts.name; }
  get online(): boolean { return this.ws?.readyState === WebSocket.OPEN; }
  get others(): string[] { return [...this.remotes.values()].map((r) => r.name); }

  /** Enter a room, under `name` if given. Reconnects by itself if the connection drops, until leave(). */
  join(room: string, name?: string): void {
    if (this.room === room && (!name || name === this.opts.name)) return;
    this.leave();
    if (name) this.opts = { ...this.opts, name };
    this.room = room;
    this.connect();
  }

  leave(): void {
    this.room = null;
    if (this.retry) clearTimeout(this.retry);
    this.retry = null;
    const ws = this.ws;
    this.ws = null;
    ws?.close();
    this.clear();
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
    if (this.room === null) return;
    const ws = (this.ws = new WebSocket(`${this.opts.url}?room=${encodeURIComponent(this.room)}`));
    ws.binaryType = "arraybuffer";
    ws.onopen = () => { this.sendT = 0; this.hi(); this.changed(); };
    ws.onmessage = (e) => this.onMessage(e.data as string | ArrayBuffer);
    ws.onclose = () => {
      if (this.ws !== ws) return; // we left on purpose
      this.ws = null;
      this.clear();
      this.retry = setTimeout(() => this.connect(), N.retrySec * 1000);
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
    if (m.t === "hello") { this.selfId = m.id; return; }
    if (m.t === "leave") { this.remove(m.id); this.changed(); return; }
    if (m.id === this.selfId) return;
    this.remove(m.id); // a join for someone we know is a new look
    this.kit ??= new RemoteKit(this.scene);
    this.remotes.set(m.id, new RemotePlayer(this.scene, this.kit, m.id, m.name, m.look));
    this.changed();
  }

  /** Someone came or went, or we connected: tell the game, and start or stop the alone clock. */
  private changed(): void {
    this.alone.set(this.online && this.remotes.size === 0);
    this.onChange(this.others, this.online);
  }

  private remove(id: number): void {
    this.remotes.get(id)?.dispose();
    this.remotes.delete(id);
  }

  private clear(): void {
    this.alone.set(false);
    const had = this.remotes.size > 0;
    for (const r of this.remotes.values()) r.dispose();
    this.remotes.clear();
    if (had || this.room === null) this.onChange([], false);
  }

  update(dt: number): void {
    const now = performance.now();
    for (const r of this.remotes.values()) r.update(dt, now);
    if (!this.online) return;
    this.sendT += dt;
    if (this.sendT < 1 / N.sendHz) return;
    this.sendT -= 1 / N.sendHz;
    const p = this.walker.pose, s = this.walker.netState;
    this.ws!.send(encodePose({ x: p.x, y: p.y, z: p.z, yaw: s.yaw, speed: s.speed, vy: s.vy, grounded: s.grounded, slide: s.slide, glide: s.glide, squirrel: s.squirrel, ride: s.ride }));
  }

  dispose(): void { this.leave(); }
}
