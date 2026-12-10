# Multiplayer relay

A Cloudflare Durable Object, one room per name. It tells players who is in the room and passes poses between them (10 per second each). Rooms hold up to 16 players. `GET /status?room=lobby` returns `{ online, max }` for the title screen.

The wire format is in `src/net/protocol.ts`, shared with the game.

```bash
cd server && npm install
npm run dev          # local server on http://localhost:8788
node test.mjs        # checks against it (URL=wss://... to test a deployed one)
npm run deploy       # needs `npx wrangler login` once
```

To point the game at a local server: `http://localhost:5173/?mp=ws://localhost:8788/ws`. `?room=name&name=Ann` joins a room without the title screen.
