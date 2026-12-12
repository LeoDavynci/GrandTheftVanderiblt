import { inPlayZone } from "../../shared/playZone";
import { CONFIG } from "../core/config";
import { roadTest } from "../props/roadSurface";
import type { Road } from "../props/roadMath";
import { treeHitsBuilding } from "../props/treeClearance";
import { makeGroundTest } from "../props/streetProps";

/** A tree the game plants: where its trunk stands, how tall it is and how wide the crown. */
export interface CampusTree { x: number; z: number; height: number; crownRadius: number }

export interface CampusTreeData { trees: CampusTree[]; inBuilding: (x: number, z: number) => boolean }

let cache: Promise<CampusTreeData | null> | null = null;

/** The trees the game plants (inside the play zone, off the roads, clear of walls), read once and shared by the animal systems. Null without data. */
export function loadCampusTrees(): Promise<CampusTreeData | null> {
  cache ??= (async () => {
    try {
      const [tr, br, pr] = await Promise.all([fetch("/world/trees.json"), fetch("/world/buildings.json"), fetch("/world/paths.json")]);
      if (!tr.ok || !br.ok || !pr.ok) return null;
      const { trees } = (await tr.json()) as { trees: (CampusTree & { genus?: string })[] };
      const footprints = ((await br.json()) as { footprint: [number, number][] }[]).map((b) => b.footprint);
      const onRoad = roadTest(((await pr.json()) as (Road & { kind: string; area?: boolean })[]).filter((q) => q.kind === "road" && !q.area));
      const kept = trees.filter((t) => inPlayZone(t.x, t.z) && !onRoad(t.x, t.z, 2)
        && !treeHitsBuilding(t.x, t.z, t.crownRadius, footprints, t.genus ? 0 : CONFIG.trees.buildingClearFrac));
      return { trees: kept.map(({ x, z, height, crownRadius }) => ({ x, z, height, crownRadius })), inBuilding: makeGroundTest(footprints, [], 0).inBuilding };
    } catch {
      return null;
    }
  })();
  return cache;
}
