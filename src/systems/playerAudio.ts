import { CONFIG } from "../core/config";
import type { CritterSound, EventBus } from "../core/events";
import { mixLevel, type Mix } from "../core/mixer";
import type { System } from "../core/game";
import type { Colliders } from "../props/colliders";
import { airGain, rustleGain, smooth, stepInterval, SurfaceMap, type SurfacePath } from "./playerAudioMath";

const K = CONFIG.audio;
const DIR = "/assets/audio/sfx/";
const FILES = {
  stoneL: ["stone-L1.ogg", "stone-L2.ogg", "stone-L3.ogg"],
  stoneR: ["stone-R1.ogg", "stone-R2.ogg", "stone-R3.ogg"],
  stepL: ["step-L1.ogg", "step-L2.ogg", "step-L3.ogg"],
  stepR: ["step-R1.ogg", "step-R2.ogg", "step-R3.ogg"],
  thwip: ["thwip-3.mp3", "thwip-4.mp3", "thwip-5.mp3"],
  rustle: ["rustle-01.mp3", "rustle-02.mp3", "rustle-03.mp3", "rustle-04.mp3"],
  air: ["air.ogg"],
} as const;
type Bank = keyof typeof FILES;
type Bus = "steps" | "web" | "impacts" | "horns" | "ambience";
const BUSES: readonly Bus[] = ["steps", "web", "impacts", "horns", "ambience"];
const BANK_BUS: Record<Bank, Bus> = { stoneL: "steps", stoneR: "steps", stepL: "steps", stepR: "steps", rustle: "steps", thwip: "web", air: "web" };
interface Motion { hs: number; speed: number; grounded: boolean; swinging: boolean; riding: boolean; shots: number }
const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]!;

/** Recorded sound effects (CC0, see CREDITS.md): footsteps that change between grass and pavement, web thwip, wind rush in the air, rustling leaves near trees. */
export class PlayerAudio implements System {
  readonly runWhenPaused = true;
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bus: Partial<Record<Bus, GainNode>> = {}; // one slider each in the Sound tab, all feed the master
  private mix: Mix | undefined;
  private banks: Partial<Record<Bank, AudioBuffer[]>> = {};
  private air: { gain: GainNode; src: AudioBufferSourceNode } | null = null;
  private volume: number;
  private paused = false;
  private stepT = 0;
  private rustleT = 0;
  private lastShots = 0;
  private left = false;
  private surface: SurfaceMap | null = null;

  constructor(events: EventBus, volume: number, mix: Mix | undefined, private motion: () => Motion, private pos: () => { x: number; z: number }, private colliders: Colliders, private indoors: () => boolean) {
    this.volume = volume;
    this.mix = mix;
    events.on("settingsChanged", (s) => { this.volume = s.volume; this.mix = s.mix; this.setMaster(); });
    events.on("pauseChanged", ({ paused }) => { this.paused = paused; this.setMaster(); });
    events.on("bop", ({ slap }) => this.bop(slap));
    events.on("honk", ({ x, z }) => this.honk(x, z));
    events.on("crash", ({ force }) => this.crash(force));
    events.on("critter", ({ kind, x, z }) => this.critter(kind, x, z));
    const start = () => {
      window.removeEventListener("pointerdown", start); window.removeEventListener("keydown", start);
      void this.build();
    };
    window.addEventListener("pointerdown", start); window.addEventListener("keydown", start);
  }

  private setMaster(): void {
    if (!this.master) return;
    this.master.gain.value = this.paused ? 0 : this.volume;
    for (const b of BUSES) { const g = this.bus[b]; if (g) g.gain.value = mixLevel(this.mix, b); }
  }

  private async build(): Promise<void> {
    const ctx = new AudioContext();
    this.master = ctx.createGain(); this.master.connect(ctx.destination);
    for (const b of BUSES) { const g = ctx.createGain(); g.connect(this.master); this.bus[b] = g; }
    this.setMaster();
    await Promise.all((Object.keys(FILES) as Bank[]).map(async (k) => {
      this.banks[k] = await Promise.all(FILES[k].map(async (f) => {
        try { return await ctx.decodeAudioData(await (await fetch(DIR + f)).arrayBuffer()); } catch { return null; }
      })).then((list) => list.filter((b): b is AudioBuffer => b !== null));
    }));
    const wind = this.banks.air?.[0];
    if (wind) {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = wind; src.loop = true; gain.gain.value = 0;
      src.connect(gain).connect(this.bus.web!); src.start(0, Math.random() * wind.duration);
      this.air = { gain, src };
    }
    try { this.surface = new SurfaceMap((await (await fetch("/world/paths.json")).json()) as SurfacePath[], K.step.hardEdge); } catch { /* no paths: everything is grass */ }
    this.ctx = ctx; // update() starts once everything is decoded
    void ctx.resume();
  }

  private play(bank: Bank, gain: number, rate = 1): void {
    const ctx = this.ctx, buf = this.banks[bank] ? pick(this.banks[bank]!) : null;
    if (!ctx || !buf) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = gain;
    src.connect(g).connect(this.bus[BANK_BUS[bank]]!); src.start();
  }

  /** Synthesized so there is no asset to credit: a slap is a sharp burst of bright noise, a punch a crack over a falling thump. */
  private bop(slap: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const B = slap ? K.slap : K.thud, t = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * B.sec), ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const noise = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
    noise.buffer = buf; filter.type = slap ? "highpass" : "lowpass"; filter.frequency.value = B.cutoff; g.gain.value = B.gain;
    noise.connect(filter).connect(g).connect(this.bus.impacts!); noise.start(t);
    if (slap) return;
    const crack = ctx.createBufferSource(), band = ctx.createBiquadFilter(), cg = ctx.createGain();
    crack.buffer = buf; band.type = "bandpass"; band.frequency.value = K.thud.crackHz; cg.gain.value = K.thud.crackGain;
    crack.connect(band).connect(cg).connect(this.bus.impacts!); crack.start(t); crack.stop(t + K.thud.crackSec);
    const tone = ctx.createOscillator(), tg = ctx.createGain();
    tone.frequency.setValueAtTime(K.thud.from, t); tone.frequency.exponentialRampToValueAtTime(K.thud.to, t + B.sec);
    tg.gain.setValueAtTime(B.gain, t); tg.gain.exponentialRampToValueAtTime(0.001, t + B.sec);
    tone.connect(tg).connect(this.bus.impacts!); tone.start(t); tone.stop(t + B.sec);
  }

  /** A short tone from f0 to f1 (Hz) with a quick attack and an exponential fade. */
  private tone(t: number, sec: number, f0: number, f1: number, type: OscillatorType, gain: number, bus: Bus, band = 0): void {
    const ctx = this.ctx!, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + sec);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.01, sec / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    let out: AudioNode = o.connect(g);
    if (band) { const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = band; f.Q.value = 2; out = out.connect(f); }
    out.connect(this.bus[bus]!); o.start(t); o.stop(t + sec + 0.02);
  }

  /** A burst of filtered noise. */
  private hiss(t: number, sec: number, cutoff: number, kind: BiquadFilterType, gain: number, bus: Bus): void {
    const ctx = this.ctx!, buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / data.length);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = kind; f.frequency.value = cutoff; g.gain.value = gain;
    src.connect(f).connect(g).connect(this.bus[bus]!); src.start(t);
  }

  /** Squirrel mode and wildlife noises, synthesized so there is no asset to credit. Quieter with distance; birds of prey carry farther. */
  private critter(kind: CritterSound, x: number, z: number): void {
    const ctx = this.ctx, A = K.critter;
    if (!ctx || this.indoors()) return;
    const me = this.pos(), range = kind === "screech" || kind === "hoot" ? A.farRange : A.range;
    const v = A.gain * Math.max(0, 1 - Math.hypot(x - me.x, z - me.z) / range);
    if (v <= 0.001) return;
    const t = ctx.currentTime, r = () => 0.9 + Math.random() * 0.2;
    switch (kind) {
      case "chitter": for (let i = 0; i < 9; i++) this.tone(t + i * 0.055, 0.04, 3400 * r(), 2300, "square", v * 0.25, "ambience", 3000); break;
      case "alarm": for (let i = 0; i < 5; i++) this.tone(t + i * 0.16, 0.07, 1900 * r(), 1300, "square", v * 0.25, "ambience", 1700); break;
      case "yelp": this.tone(t, 0.12, 700 * r(), 1350, "triangle", v * 0.6, "impacts"); this.tone(t + 0.11, 0.18, 1350, 650, "triangle", v * 0.5, "impacts"); break;
      case "crunch": for (let i = 0; i < 5; i++) this.hiss(t + i * 0.11 + Math.random() * 0.03, 0.05, 2600, "bandpass", v * 1.4, "steps"); break;
      case "rustle": this.hiss(t, 0.7, 1400, "lowpass", v * 1.2, "steps"); this.hiss(t + 0.35, 0.6, 2200, "bandpass", v, "steps"); break;
      case "dig": for (let i = 0; i < 6; i++) this.hiss(t + i * 0.13, 0.08, 800, "lowpass", v * 1.5, "steps"); break;
      case "pop": this.tone(t, 0.14, 280, 900, "sine", v * 0.5, "steps"); break;
      case "boot": this.hiss(t, 0.08, 500, "lowpass", v * 1.8, "impacts"); this.tone(t, 0.12, 180, 70, "sine", v * 0.7, "impacts"); this.tone(t + 0.08, 0.35, 900, 300, "sine", v * 0.3, "impacts"); break;
      case "screech": { // a hawk's kee-eeer: a falling scream with a wobble
        const o = ctx.createOscillator(), w = ctx.createOscillator(), wg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = "sawtooth"; o.frequency.setValueAtTime(2600, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.9);
        w.frequency.value = 28; wg.gain.value = 120; w.connect(wg).connect(o.frequency);
        f.type = "bandpass"; f.frequency.value = 2200; f.Q.value = 3;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        o.connect(f).connect(g).connect(this.bus.ambience!); o.start(t); w.start(t); o.stop(t + 1); w.stop(t + 1);
        break;
      }
      case "hoot": this.tone(t, 0.32, 400, 360, "sine", v * 0.5, "ambience"); this.tone(t + 0.45, 0.22, 380, 350, "sine", v * 0.4, "ambience"); this.tone(t + 0.72, 0.45, 390, 330, "sine", v * 0.5, "ambience"); break;
      case "flap": for (let i = 0; i < 3; i++) this.hiss(t + i * 0.12, 0.09, 600, "lowpass", v * 1.2, "ambience"); break;
    }
  }

  /** Two sawtooth horn notes. Quieter the farther the horn is from you. */
  private honk(x: number, z: number): void {
    const ctx = this.ctx, H = K.honk, me = this.pos(), near = 1 - Math.min(1, Math.hypot(x - me.x, z - me.z) / H.range);
    if (!ctx || near <= 0) return;
    const t = ctx.currentTime, g = ctx.createGain(), lp = ctx.createBiquadFilter(), detune = 0.94 + Math.random() * 0.12;
    lp.type = "lowpass"; lp.frequency.value = 1800;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(H.gain * near, t + 0.02); g.gain.setValueAtTime(H.gain * near, t + H.sec - 0.06); g.gain.linearRampToValueAtTime(0, t + H.sec);
    g.connect(lp).connect(this.bus.horns!);
    for (const hz of H.hz) { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz * detune; o.connect(g); o.start(t); o.stop(t + H.sec); }
  }

  /** A hit in a car: a dull noise burst, a falling thump and a metal clang, louder the harder the hit. */
  private crash(force: number): void {
    const ctx = this.ctx, C = K.crash;
    if (!ctx) return;
    const t = ctx.currentTime, vol = 0.4 + 0.6 * force;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * C.sec), ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
    const noise = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain();
    noise.buffer = buf; lp.type = "lowpass"; lp.frequency.value = C.cutoff; ng.gain.value = C.gain * vol;
    noise.connect(lp).connect(ng).connect(this.bus.impacts!); noise.start(t);
    const clang = ctx.createBufferSource(), band = ctx.createBiquadFilter(), cg = ctx.createGain();
    clang.buffer = buf; band.type = "bandpass"; band.frequency.value = C.clangHz; band.Q.value = 6; cg.gain.value = C.clangGain * vol;
    clang.connect(band).connect(cg).connect(this.bus.impacts!); clang.start(t);
    const tone = ctx.createOscillator(), tg = ctx.createGain();
    tone.frequency.setValueAtTime(C.thumpFrom, t); tone.frequency.exponentialRampToValueAtTime(C.thumpTo, t + C.sec);
    tg.gain.setValueAtTime(C.gain * vol, t); tg.gain.exponentialRampToValueAtTime(0.001, t + C.sec);
    tone.connect(tg).connect(this.bus.impacts!); tone.start(t); tone.stop(t + C.sec);
  }

  update(dt: number): void {
    const ctx = this.ctx;
    if (!ctx || this.paused) return;
    const m = this.motion(), t = ctx.currentTime;
    // Footsteps alternate feet; running is faster, louder and a little higher pitched.
    const running = m.hs >= K.step.runSpeed, every = m.grounded && !m.riding ? stepInterval(m.hs, running, K.step.walkLen, K.step.runLen) : Infinity;
    this.stepT += dt;
    if (this.stepT >= every) {
      this.stepT = 0; this.left = !this.left;
      const p = this.pos(), hard = this.indoors() || this.surface?.at(p.x, p.z) === "hard";
      this.play(hard ? (this.left ? "stoneL" : "stoneR") : this.left ? "stepL" : "stepR", running ? K.step.runGain : K.step.gain, (running ? 1.15 : 1) * (0.94 + Math.random() * 0.12));
    } else if (!Number.isFinite(every)) this.stepT = 0.05;
    // Web shot.
    if (m.shots !== this.lastShots) { this.lastShots = m.shots; this.play("thwip", K.thwip.gain, 0.95 + Math.random() * 0.1); }
    // Wind rush while flying through the air, faster playback and louder with speed.
    if (this.air) {
      this.air.gain.gain.setTargetAtTime(airGain(m.speed, !m.grounded || m.swinging, K.air.minSpeed, K.air.fullSpeed) * K.air.gain, t, 0.15);
      this.air.src.playbackRate.setTargetAtTime(0.9 + smooth(K.air.minSpeed, K.air.fullSpeed, m.speed) * 0.4, t, 0.3);
    }
    // Leaves: random rustles near trees, louder the closer the trunk.
    const p = this.pos(), near = rustleGain(this.colliders.nearestTree(p.x, p.z, K.rustle.range), K.rustle.range);
    this.rustleT -= dt;
    if (near > 0.05 && this.rustleT <= 0) {
      this.rustleT = K.rustle.minGapSec + Math.random() * (K.rustle.maxGapSec - K.rustle.minGapSec);
      this.play("rustle", near * K.rustle.gain, 0.9 + Math.random() * 0.2);
    }
  }
}
