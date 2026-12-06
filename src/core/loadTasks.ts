// Startup work shown on the loading screen, in the order it is listed. The id is what main.ts reports.
export const LOAD_TASKS = {
  terrain: "Shaping the terrain",
  buildings: "Raising buildings",
  paths: "Paving paths",
  lamps: "Lighting lamps",
  props: "Setting out benches and signs",
  trees: "Planting trees",
  grass: "Growing grass",
  ambient: "Releasing squirrels",
  map: "Drawing the map",
  crowd: "Enrolling students",
  area: "Streaming the starting area",
} as const;

export type LoadTaskId = keyof typeof LOAD_TASKS;
export type LoadTaskState = "start" | "done";
