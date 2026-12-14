// Usage: node recv.mjs data/ready/<bldg>-f<floor>-geom.json
// Writes the first POST body to that path (data/ is gitignored). Stop it with pkill -f recv.mjs.
import http from "node:http";
import fs from "node:fs";
const out = process.argv[2];
http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") { res.end(); return; }
  const c = [];
  req.on("data", (d) => c.push(d));
  req.on("end", () => {
    const b = Buffer.concat(c);
    fs.writeFileSync(out, b);
    console.log("wrote", b.length);
    res.end("ok");
  });
}).listen(8765, "127.0.0.1");
