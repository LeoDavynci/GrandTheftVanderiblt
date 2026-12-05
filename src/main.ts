import { Color3, Color4, MeshBuilder, StandardMaterial } from "@babylonjs/core";
import { chunkOf } from "../shared/coords";
import { chunkKey } from "./world/chunkStreamer";
import { SPAWN } from "../shared/world";
import { CONFIG } from "./core/config";
import { Game } from "./core/game";
import { Input } from "./core/input";
import { Walker } from "./player/walker";
import { chunkAvailable } from "./ui/mapMath";
import { SafeGround } from "./systems/safeGround";
import { BuildingAccess } from "./systems/buildingAccess";
import { SoloModes } from "./systems/soloModes";
import { SnowFight } from "./systems/snowFight";
import { Lighting } from "./systems/lighting";
import { Colliders } from "./props/colliders";
import { PostProcess } from "./systems/postProcess";
import { nightAmount } from "./world/nightMath";
import { skyState } from "./world/sky";
import { Quality, resolveTier, tierSettings } from "./systems/quality";
import { Weather } from "./systems/weather";
import { loadLamps } from "./world/lamps";
import { loadStreetProps } from "./world/streetProps";
import { Rides } from "./systems/rides";
import { Drone } from "./systems/drone";
import { DebugOverlay } from "./ui/debugOverlay";
import { loadBuildingChunks } from "./world/buildings";
import { terrainSurfaceAt } from "./world/buildingFacadeGrade";
import { loadPathChunks } from "./world/paths";
import { loadTerrain } from "./world/terrain";
import { ChunkManager } from "./world/chunkManager";
import { loadTrees } from "./world/trees";
import { loadGrass } from "./world/grass";
import { loadAmbientLife } from "./systems/ambientLife";
import { Crowd } from "./systems/crowd";
import { funSettings, loadSave } from "./core/save";
import { Hud } from "./ui/hud";
import { Crosshair } from "./ui/crosshair";
import { LoadingScreen } from "./ui/loading";
import { Menus, type MenuHost } from "./ui/menus";
import { Backdrop } from "./ui/backdrop";
import { MapData } from "./ui/mapView";
import { LandmarkDiscovery } from "./systems/landmarks";
import { TimeOfDay } from "./systems/timeOfDay";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const game = new Game(canvas);
const { scene } = game;

// Placeholder world until terrain chunks land (P1-2): flat ground, sky color, light.
scene.clearColor = new Color4(0.55, 0.75, 0.95, 1);

const ground = MeshBuilder.CreateGround("ground", { width: 2000, height: 2000 }, scene);
const mat = new StandardMaterial("grass", scene);
mat.diffuseColor = new Color3(0.3, 0.5, 0.25);
ground.material = mat;
ground.checkCollisions = true;

let streamer: ChunkManager | null = null; // set once terrain is loaded
const input = new Input(canvas);
const walker = game.add(new Walker(scene, input, { x: SPAWN.x, y: 0, z: SPAWN.z }));
game.add(new DebugOverlay(game.engine, scene, input, game.events, {
  chunks: () => streamer?.loadedCount ?? 0,
  position: () => ({ x: walker.body.position.x, y: walker.body.position.y - CONFIG.student.height / 2, z: walker.body.position.z }),
}));
if (import.meta.env.DEV) Object.assign(window, { game, walker, streamerStats: () => streamer && { loaded: streamer.loadedCount, maxOpMs: streamer.maxOpMs } }); // console debugging only
new LoadingScreen(game.events);
const save = loadSave();
const hud = game.add(new Hud(game.events, { settings: save.settings, pose: () => walker.pose, weather: () => weather.kind }));
game.add(new Crosshair(() => walker.webAim, () => walker.webMarkers));
const buildingAccess = game.add(new BuildingAccess(scene, input, walker, game.events));
let groundAt: (x: number, z: number) => number = () => 0; // swapped for the terrain once it loads
let mapInfo: ReturnType<MenuHost["map"]> = null;
const backdrop = game.add(new Backdrop(walker, SPAWN, (x, z) => groundAt(x, z)));
game.add(new Menus(game.events, save, canvas, {
  backdrop: (on) => (on ? backdrop.start() : backdrop.stop()),
  front: (on) => {
    if (on && backdrop.active) { backdrop.hold(); walker.placeAt(SPAWN.x, groundAt(SPAWN.x, SPAWN.z), SPAWN.z, 0); }
    walker.showFront(on);
  },
  look: (l) => walker.setLook(l),
  map: () => mapInfo,
  pose: () => walker.pose,
  teleport: (x, z) => {
    if (walker.indoors) return "Step outside first";
    walker.placeAt(x, groundAt(x, z) + 0.3, z, walker.pose.yaw);
    return null;
  },
}));
game.add({ // K: reset when stuck, to the closest open ground
  update: () => {
    if (!input.pressed("KeyK") || walker.indoors) return;
    const p = walker.body.position, spot = mapInfo?.data.landing(p.x, p.z, (x, z) => chunkAvailable(mapInfo!.available, x, z)) ?? { x: p.x, z: p.z };
    walker.placeAt(spot.x, groundAt(spot.x, spot.z) + 0.3, spot.z, walker.pose.yaw);
  },
});
const discovery = game.add(new LandmarkDiscovery(game.events, save.discovered, () => walker.body.position));
game.add(new SoloModes(game.events, input, discovery, save, () => walker.body.position));
const time = game.add(new TimeOfDay(game.events, save.timeOfDay));
const tier = resolveTier(save.settings.quality);
const lighting = game.add(new Lighting(scene, time, () => walker.body.position, tierSettings(tier).shadowMapMul, tierSettings(tier).cascades));
const weather = game.add(new Weather(scene, lighting));
if (import.meta.env.DEV) Object.assign(window, { setWeather: (k: "clear" | "cloudy" | "rain" | "fog" | null) => weather.setWeather(k) });
// Pipeline needs the camera, so it comes after the walker. Other cameras (drone) attach themselves.
const post = new PostProcess(scene, walker.camera);
if (import.meta.env.DEV) Object.assign(window, { postFx: (on?: boolean) => post.setEnabled(on ?? !post.enabled) });
game.add({ update: () => post.setNight(nightAmount(skyState(time.hour).elevationDeg)) }); // bloom and exposure rise after dark
const colliders = new Colliders();
walker.colliders = colliders;
const quality = new Quality(game.engine, post);
quality.apply(tier, save.settings.resolution);
walker.sensitivityScale = save.settings.sensitivity;
walker.setFirstPerson(save.settings.firstPerson, true);
walker.setFun(funSettings(save));
game.events.on("pauseChanged", (p) => { if (!p.paused) input.clearTaps(); });
game.events.on("settingsChanged", (s) => { walker.setFun(s.fun ?? funSettings(save)); walker.sensitivityScale = s.sensitivity; quality.apply(resolveTier(save.settings.quality), save.settings.resolution); });
game.events.emit("modeChanged", { mode: "student" });
game.events.emit("loadProgress", { done: 0, total: 1 });
// Terrain first, so paths and trees can be draped on it. Without a baked terrain everything stays on the flat placeholder.
void loadTerrain(scene).then((terrain) => {
  const heightAt = terrain?.heightAt;
  if (heightAt) groundAt = heightAt;
  if (import.meta.env.DEV) Object.assign(window, { heightAt: heightAt ?? (() => 0) }); // screenshot harness places cameras relative to ground
  if (terrain) {
    // Stream terrain meshes by distance. The first ring is built now so there is ground under the player on frame one.
    streamer = new ChunkManager(() => walker.body.position, terrain.available, [terrain.layer]);
    streamer.prime(1);
    game.add(streamer);
    ground.dispose();
    game.add(new SafeGround(walker, terrain.available, terrain.heightAt));
    walker.body.position.y += terrain.heightAt(SPAWN.x, SPAWN.z); // lift spawn onto the terrain
    void MapData.load(terrain.available).then((d) => { if (d) { mapInfo = { data: d, available: terrain.available }; hud.minimap.setData(d); } });
  }
  game.add(new SnowFight(scene, game.events, input, walker, save, heightAt ?? (() => 0)));
  game.add(new Drone(scene, game.events, input, walker, heightAt ?? (() => 0)));
  game.add(new Rides(scene, input, walker, SPAWN, heightAt ?? (() => 0)));
  const groundHeight = heightAt ?? (() => 0);
  let blocked = (_x: number, _z: number, _y: number) => false;
  let fittedFloorAt = (_x: number, _z: number) => -Infinity;
  void loadBuildingChunks(scene, groundHeight, (b) => discovery.setBuildings(b), (key, doors) => buildingAccess.setChunk(key, doors),
    (obstacles, surfaces) => { blocked = obstacles; fittedFloorAt = surfaces; })
    .then((layer) => {
      if (layer) streamer?.addLayer(layer);
      const crowd = game.add(new Crowd(scene, (x, z) => terrainSurfaceAt(groundHeight, x, z), () => walker.body.position, colliders, (x, z) => {
        if (!terrain) return true;
        const { cx, cz } = chunkOf({ x, z });
        return terrain.available.has(chunkKey(cx, cz));
      }, blocked, fittedFloorAt));
      colliders.addDynamic(crowd.colliderSource);
    })
    .finally(() => game.events.emit("loadProgress", { done: 1, total: 1 }));
  void loadPathChunks(scene, heightAt).then((layer) => { if (layer) streamer?.addLayer(layer); });
  void loadLamps(scene, heightAt, colliders).then((l) => { if (l) game.add(l.system); });
  void loadStreetProps(scene, heightAt, colliders).then((s) => { if (s) game.add(s); });
  void loadTrees(scene, heightAt, tierSettings(tier).lodMul, colliders).then((t) => { if (t) game.add(t); });
  void loadGrass(scene, heightAt).then((g) => { if (g) game.add(g); });
  void loadAmbientLife(scene, heightAt ?? (() => 0), () => walker.body.position, () => time.hour).then((a) => game.add(a));
});
game.start();
