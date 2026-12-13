// Starts nothing: run `npm run dev` first, then `npm test`. Three clients, 8 seconds, then asserts.
const URL_ = process.env.URL ?? "ws://localhost:8788/ws?room=test-" + Date.now();
const mk = (name) => new Promise((resolve) => {
  const ws = new WebSocket(URL_); ws.binaryType = "arraybuffer";
  const c = { name, ws, id: 0, poses: new Set(), poseCount: 0, npcs: 0, rtts: [], lastTick: 0, tickGaps: 0 };
  ws.onmessage = (e) => {
    if (typeof e.data === "string") { const m = JSON.parse(e.data); if (m.t === "hello") c.id = m.id; return; }
    const v = new DataView(e.data), k = v.getUint8(0);
    if (k === 1) { c.poses.add(v.getUint8(1)); c.poseCount++; }
    else if (k === 2) { c.npcs++; const t = v.getUint32(1); if (c.lastTick && t !== c.lastTick + 1) c.tickGaps++; c.lastTick = t; }
    else if (k === 4) c.rtts.push(performance.now() - v.getFloat64(1));
  };
  ws.onopen = () => {
    c.poseTimer = setInterval(() => { const b = new DataView(new ArrayBuffer(21)); b.setUint8(0, 1); b.setFloat32(1, 1); ws.send(b.buffer); }, 100);
    c.pingTimer = setInterval(() => { const b = new DataView(new ArrayBuffer(9)); b.setUint8(0, 3); b.setFloat64(1, performance.now()); ws.send(b.buffer); }, 250);
    resolve(c);
  };
});
const cs = [await mk("A"), await mk("B"), await mk("C")];
await new Promise((r) => setTimeout(r, 8000));
let ok = true;
const check = (cond, msg) => { console.log((cond ? "PASS " : "FAIL ") + msg); ok &&= cond; };
for (const c of cs) {
  clearInterval(c.poseTimer); clearInterval(c.pingTimer); c.ws.close();
  const sorted = [...c.rtts].sort((a, b) => a - b), p50 = sorted[sorted.length >> 1], p99 = sorted[Math.floor(sorted.length * 0.99)];
  console.log(`${c.name} id=${c.id} sees ids [${[...c.poses]}] poses=${c.poseCount} npc=${c.npcs} gaps=${c.tickGaps} rtt p50=${p50?.toFixed(1)}ms p99=${p99?.toFixed(1)}ms`);
  check(c.poses.size === 2 && !c.poses.has(c.id), `${c.name} receives exactly the other two players, never itself`);
  check(c.npcs > 60 && c.npcs < 95, `${c.name} gets ~10 NPC snapshots/s (${c.npcs} in 8 s)`);
}
process.exit(ok ? 0 : 1);
