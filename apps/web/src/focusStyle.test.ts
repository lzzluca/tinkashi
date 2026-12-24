import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The stylesheet's text, comments removed. What this proves is that the rule
// is there and where the cascade lets it win; how it looks is for the eye.
const css = readFileSync(new URL("./index.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("the focus style", () => {
  const rules = [...css.matchAll(/([^{}]*:focus-visible[^{}]*)\{([^}]*)\}/g)];

  it("is one :focus-visible rule that draws an outline", () => {
    expect(rules).toHaveLength(1);
    expect(rules[0]![1]!.trim()).toBe(":focus-visible");
    expect(rules[0]![2]).toMatch(/outline:\s*\d+px solid/);
  });

  it("sits outside any @layer, after every rule that removes an outline: Tailwind's outline-none cannot defeat it", () => {
    const at = rules[0]!.index;
    const before = css.slice(0, at);
    const depth = before.split("{").length - before.split("}").length;
    expect(depth).toBe(0);
    expect(css.lastIndexOf("outline: none")).toBeLessThan(at);
  });
});

// GitHub issue #325 (the owner's choice of 2026-12-06): the outline is the one mark of the focus.
describe("a focused field", () => {
  it("changes no border colour: no component sets one on focus", () => {
    const sources = import.meta.glob("./**/*.tsx", { eager: true, query: "?raw", import: "default" }) as Record<string, string>;
    expect(Object.keys(sources).length).toBeGreaterThan(40);
    const setting = Object.entries(sources).filter(([path, text]) => !path.includes(".test.") && /focus:border-/.test(text));
    expect(setting.map(([path]) => path)).toEqual([]);
  });
});

// GitHub issue #325: Login, Register, the head of a scene card and every other button.
describe("the cursor on a button", () => {
  it("is a pointer on every button that can be pressed, by one rule of the base layer, which a utility still overrides", () => {
    const rule = /@layer base\s*\{\s*button:not\(:disabled\),\s*\[role="button"\]:not\(\[aria-disabled="true"\]\)\s*\{\s*cursor:\s*pointer;\s*\}\s*\}/;
    expect(css).toMatch(rule);
    expect(css.match(/cursor:\s*pointer/g)).toHaveLength(1);
  });
});
