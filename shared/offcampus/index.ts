import type { Override } from "../buildingSpecs";
import { HILLSBORO_ROW } from "./hillsboro-row";
import { PANCAKE_BELCOURT } from "./pancake-belcourt";
import { MIDTOWN_STRIP } from "./midtown-strip";
import { WESTEND_STRIP } from "./westend-strip";

export const OFFCAMPUS: Record<string, Override> = { ...HILLSBORO_ROW, ...PANCAKE_BELCOURT, ...MIDTOWN_STRIP, ...WESTEND_STRIP };
