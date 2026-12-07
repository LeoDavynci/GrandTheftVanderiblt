import type { View } from "../views";
import { HILLSBORO_ROW_VIEWS } from "./hillsboro-row";
import { PANCAKE_BELCOURT_VIEWS } from "./pancake-belcourt";
import { MIDTOWN_STRIP_VIEWS } from "./midtown-strip";
import { WESTEND_STRIP_VIEWS } from "./westend-strip";

export const OFFCAMPUS_VIEWS: View[] = [...HILLSBORO_ROW_VIEWS, ...PANCAKE_BELCOURT_VIEWS, ...MIDTOWN_STRIP_VIEWS, ...WESTEND_STRIP_VIEWS];
