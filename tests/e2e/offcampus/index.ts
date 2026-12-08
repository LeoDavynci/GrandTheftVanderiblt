import type { View } from "../views";
import { HILLSBORO_ROW_VIEWS } from "./hillsboro-row";
import { PANCAKE_BELCOURT_VIEWS } from "./pancake-belcourt";
import { MIDTOWN_STRIP_VIEWS } from "./midtown-strip";
import { WESTEND_STRIP_VIEWS } from "./westend-strip";
import { TOWERS_WESTEND_VIEWS } from "./towers-westend";
import { TOWERS_ELLISTON_VIEWS } from "./towers-elliston";
import { TOWERS_LOEWS_VIEWS } from "./towers-loews";
import { TOWERS_MIDTOWN_VIEWS } from "./towers-midtown";

export const OFFCAMPUS_VIEWS: View[] = [...TOWERS_WESTEND_VIEWS, ...TOWERS_ELLISTON_VIEWS, ...TOWERS_LOEWS_VIEWS, ...TOWERS_MIDTOWN_VIEWS, ...HILLSBORO_ROW_VIEWS, ...PANCAKE_BELCOURT_VIEWS, ...MIDTOWN_STRIP_VIEWS, ...WESTEND_STRIP_VIEWS];
