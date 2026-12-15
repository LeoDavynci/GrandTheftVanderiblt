/** In wheel order, clockwise from the top. The network codes them by this order, so only ever add to the end. */
export const EMOTES = ["wave", "clap", "cheer", "dance", "point", "laugh", "crawl", "sixSeven"] as const;
export type Emote = typeof EMOTES[number];
export const EMOTE_LABELS: Readonly<Record<Emote, string>> = {
  wave: "Wave", clap: "Clap", cheer: "Cheer", dance: "Dance", point: "Point", laugh: "Laugh", crawl: "All fours", sixSeven: "6-7",
};

export interface PlayingEmote {
  kind: Emote;
  elapsed: number;
}
