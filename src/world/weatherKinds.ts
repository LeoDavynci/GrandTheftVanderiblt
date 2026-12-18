// The weather kinds on their own, so the relay can use them without pulling in the game's config.
export type WeatherKind = "clear" | "cloudy" | "rain" | "fog" | "snow";
export const WEATHER_KINDS: readonly WeatherKind[] = ["clear", "cloudy", "rain", "fog", "snow"];
