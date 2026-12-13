export const EMOTES = ["wave", "clap", "cheer", "dance"] as const;
export type Emote = typeof EMOTES[number];

export interface PlayingEmote {
  kind: Emote;
  elapsed: number;
}
