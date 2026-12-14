// Claude Code reads .claude/skills, Codex reads .agents/skills. The instructions live in the first;
// the second only points there, so the two cannot drift apart.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const folders = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const read = (file: string): string => readFileSync(file, "utf8");
const frontmatter = (file: string): string => read(file).split("---\n")[1]!;

describe("agent skills", () => {
  const names = folders(".claude/skills");

  it("offers the same skills to both tools", () => {
    expect(folders(".agents/skills")).toEqual(names);
    for (const name of names) {
      const stub = `.agents/skills/${name}/SKILL.md`;
      expect(frontmatter(stub), name).toBe(frontmatter(`.claude/skills/${name}/SKILL.md`));
      expect(read(stub), name).toContain(`.claude/skills/${name}/SKILL.md`);
    }
  });

  it("names helper models only in the helpers table", () => {
    for (const name of names) {
      for (const file of readdirSync(`.claude/skills/${name}`).filter((f) => f.endsWith(".md"))) {
        expect(read(`.claude/skills/${name}/${file}`), `${name}/${file}`).not.toMatch(/\b(opus|sonnet|haiku)\b|model: "/i);
      }
    }
  });
});
