// Run `npm run dev` first, then `node test.mjs`. Checks join, leave, pose relay and the rules around them.
const base = process.env.URL ?? "ws://localhost:8788/ws";
const room = "t" + Date.now();
const open = (name, r = room) => new Promise((resolve) => {
  const ws = new WebSocket(`${base}?room=${r}`); ws.binaryType = "arraybuffer";
  const c = { ws, name, id: 0, joins: [], leaves: [], poses: [] };
  ws.onmessage = (e) => {
    if (typeof e.data === "string") { const m = JSON.parse(e.data); if (m.t === "hello") c.id = m.id; else if (m.t === "join") c.joins.push(m); else if (m.t === "leave") c.leaves.push(m.id); }
    else c.poses.push(new Uint8Array(e.data));
  };
  ws.onopen = () => resolve(c);
});
const pose = (x) => { const b = new DataView(new ArrayBuffer(20)); b.setUint8(0, 1); b.setFloat32(1, x); b.setFloat32(5, 1); b.setFloat32(9, 2); b.setFloat32(13, 0.5); return b.buffer; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = true;
const check = (cond, msg) => { console.log((cond ? "PASS " : "FAIL ") + msg); ok &&= cond; };

const a = await open("A"); await wait(200);
a.ws.send(pose(1)); await wait(100); // before hi
const b = await open("B"); await wait(200);
check(a.id > 0 && b.id > 0 && a.id !== b.id, "players get different ids");
check(b.joins.length === 0, "a player who has not said hi is not announced");
a.ws.send(JSON.stringify({ t: "hi", name: "  Ann<>  ", look: { hair: 2 } })); await wait(200);
check(b.joins.some((j) => j.id === a.id && j.name === "Ann" && j.look.hair === 2), "B hears A join, with a cleaned name and the look");
b.ws.send(JSON.stringify({ t: "hi", name: "Bo", look: "not an object" })); await wait(200);
const bj = a.joins.find((j) => j.id === b.id);
check(bj && bj.name === "Bo" && bj.look === null, "a bad look is dropped, not relayed");
const late = await open("C"); await wait(300);
check(late.joins.length === 2, "a late joiner is told about everyone already here");
check(b.poses.length === 0, "a pose sent before hi was not relayed");
a.ws.send(pose(7)); await wait(200);
const got = b.poses.at(-1);
check(got && got.length === 21 && got[0] === 1 && got[1] === a.id && late.poses.length === 1, "A's pose reaches B and C with A's id");
check(a.poses.length === 0, "A does not get its own pose back");
a.ws.send(new Uint8Array(30).buffer); a.ws.send("garbage"); await wait(150);
check(b.poses.length === 1, "malformed packets are not relayed");
a.ws.close(); await wait(300);
check(b.leaves.includes(a.id) && late.leaves.includes(a.id), "others are told when A leaves");
const status = async (r) => (await fetch(`${base.replace(/^ws/, "http").replace(/\/ws$/, "/status")}?room=${r}`)).json();
const s1 = await status(room);
check(s1.online === 2 && s1.max === 16, "status counts who is connected and reports the cap");
const full = "full" + Date.now(), crowd = [];
for (let i = 0; i < 16; i++) crowd.push(await open("p" + i, full));
await wait(200);
check((await status(full)).online === 16, "a full room reports 16 online");
const over = await new Promise((res) => { const w = new WebSocket(`${base}?room=${full}`); w.onopen = () => res(true); w.onerror = () => res(false); w.onclose = () => res(false); });
check(over === false, "the 17th player is turned away");
crowd[0].ws.close(); await wait(300);
check((await status(full)).online === 15, "a seat frees up when someone leaves");
const noRoom = await fetch(`${base.replace(/^ws/, "http").replace(/\/ws$/, "/status")}`);
check(noRoom.status === 400 && noRoom.headers.get("access-control-allow-origin") === "*", "status without a room is a 400, and answers cross-origin");
b.ws.close(); late.ws.close(); crowd.forEach((c) => c.ws.close());
process.exit(ok ? 0 : 1);
