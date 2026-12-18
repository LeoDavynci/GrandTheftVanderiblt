import { describe, expect, it } from "vitest";
import { parseServerMsg, parseSkyOut } from "../../src/net/protocol";

describe("sky messages", () => {
  it("wraps and validates the relayed sky", () => {
    expect(parseServerMsg(JSON.stringify({ t: "sky", offset: -2, weather: "snow" }))).toEqual({ t: "sky", offset: 22, weather: "snow" });
    expect(parseServerMsg(JSON.stringify({ t: "sky", offset: 1, weather: "hail" }))).toBeNull();
    expect(parseSkyOut(JSON.stringify({ t: "sky", offset: 1, weather: null, token: "a.b.c" }))).toEqual({ offset: 1, weather: null, token: "a.b.c" });
    expect(parseSkyOut(JSON.stringify({ t: "sky", offset: 1, weather: null }))).toBeNull();
  });
});
