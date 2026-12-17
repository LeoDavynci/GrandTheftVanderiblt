import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseCredits } from "../../src/ui/credits";

describe("credits", () => {
  it("splits headings, tables, bullets and text, dropping the title, table header and comments", () => {
    const md = "# Credits\n<!-- note -->\nHello.\n\n| Item | Source | License |\n| --- | --- | --- |\n| Font | [Anton](https://example.com) | OFL |\n\n## More\n- One";
    expect(parseCredits(md)).toEqual([
      { kind: "text", text: "Hello." },
      { kind: "row", cells: ["Font", "[Anton](https://example.com)", "OFL"] },
      { kind: "heading", text: "More" },
      { kind: "bullet", text: "One" },
    ]);
  });

  it("reads every row of CREDITS.md as item, source and license", () => {
    const rows = parseCredits(readFileSync("CREDITS.md", "utf8")).flatMap((b) => (b.kind === "row" ? [b.cells] : []));
    expect(rows.length).toBeGreaterThan(20);
    for (const cells of rows) expect(cells).toHaveLength(3);
  });
});
