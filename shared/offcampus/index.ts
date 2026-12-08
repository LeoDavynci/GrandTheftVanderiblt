import type { Override } from "../buildingSpecs";
import { HILLSBORO_ROW } from "./hillsboro-row";
import { PANCAKE_BELCOURT } from "./pancake-belcourt";
import { MIDTOWN_STRIP } from "./midtown-strip";
import { WESTEND_STRIP } from "./westend-strip";
import { TOWERS_WESTEND } from "./towers-westend";
import { TOWERS_ELLISTON } from "./towers-elliston";
import { TOWERS_LOEWS } from "./towers-loews";
import { TOWERS_MIDTOWN } from "./towers-midtown";

export const OFFCAMPUS: Record<string, Override> = { ...TOWERS_WESTEND, ...TOWERS_ELLISTON, ...TOWERS_LOEWS, ...TOWERS_MIDTOWN, ...HILLSBORO_ROW, ...PANCAKE_BELCOURT, ...MIDTOWN_STRIP, ...WESTEND_STRIP };
