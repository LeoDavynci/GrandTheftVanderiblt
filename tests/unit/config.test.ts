import { describe, expect, it } from "vitest";
import { CHUNK_SIZE } from "../../shared/world";
import { CONFIG } from "../../src/core/config";

describe("config consistency", () => {
  it("streaming unload radius is larger than load radius (hysteresis)", () => {
    expect(CONFIG.streaming.unloadRadiusChunks).toBeGreaterThan(CONFIG.streaming.loadRadiusChunks);
  });
  it("props never draw farther than the streamed ground", () => {
    const reach = CONFIG.streaming.loadRadiusChunks * CHUNK_SIZE;
    expect(Math.max(...CONFIG.props.treeLodFar)).toBeLessThanOrEqual(reach);
    expect(Math.max(...CONFIG.props.benchLodFar)).toBeLessThanOrEqual(reach);
  });
});
