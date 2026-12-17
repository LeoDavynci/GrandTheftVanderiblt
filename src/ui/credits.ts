// The credits screen: CREDITS.md laid out for reading. Only the markdown that file uses: headings, paragraphs, bullets, tables and links.
import { el } from "./dom";

export type CreditBlock = { kind: "heading" | "text" | "bullet"; text: string } | { kind: "row"; cells: string[] };

/** One block per line. The page title, table header rows and HTML comments are left out. */
export function parseCredits(markdown: string): CreditBlock[] {
  const lines = markdown.replace(/<!--[\s\S]*?-->/g, "").split("\n").map((line) => line.trim());
  const isRule = (line: string): boolean => /^\|[\s|:-]+\|$/.test(line);
  return lines.flatMap((line, i): CreditBlock[] => {
    if (!line || line.startsWith("# ") || isRule(line) || isRule(lines[i + 1] ?? "")) return [];
    if (line.startsWith("|")) return [{ kind: "row", cells: line.slice(1, -1).split("|").map((cell) => cell.trim()) }];
    if (line.startsWith("#")) return [{ kind: "heading", text: line.replace(/^#+\s*/, "") }];
    if (line.startsWith("- ")) return [{ kind: "bullet", text: line.slice(2) }];
    return [{ kind: "text", text: line }];
  });
}

/** Append text, turning [label](https://...) into links. */
function inline(parent: HTMLElement, text: string): void {
  const parts = text.split(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
  for (let i = 0; i < parts.length; i += 3) {
    parent.append(parts[i]!);
    if (i + 2 >= parts.length) break;
    const a = el("a", "", parts[i + 1]!, parent);
    a.href = parts[i + 2]!; a.target = "_blank"; a.rel = "noopener";
  }
}

export function buildCredits(markdown: string): HTMLElement {
  const root = el("div", "u-body u-credits");
  for (const block of parseCredits(markdown)) {
    if (block.kind === "row") {
      const [item = "", source = "", license = ""] = block.cells, entry = el("div", "u-credit-entry", "", root);
      inline(el("div", "u-val", "", entry), item);
      inline(el("div", "", "", entry), source);
      inline(el("div", "u-credit-license", "", entry), license);
    } else inline(el(block.kind === "heading" ? "h3" : "p", block.kind === "bullet" ? "u-credit-bullet" : "", "", root), block.text);
  }
  return root;
}
