import { describe, expect, it } from "vitest";
import { INK_HEADING, inkDate, withInkLine } from "@ink/shared";

/** Ink's lines in a text the user edits as theirs (pitch 32, `32-ink-memory/02`, issue #307). Pure. */

const MINE = "Present tense, first person.\n  Dry, no metaphors.\n\n- a list of mine\n";

describe("a line of Ink's added to a text", () => {
  it("makes the heading the first time, after a blank line, and leaves the user's text byte for byte", () => {
    const text = withInkLine(MINE, "The narrator never names the city.", "2026-12-02");
    expect(text).toBe(`${MINE}\n${INK_HEADING}\n- 2026-12-02: The narrator never names the city.`);
    expect(INK_HEADING).toBe("## Saved by Ink");
  });

  it.each([
    ["an empty text", "", ""],
    ["a text with no line break at its end", "Past tense.", "Past tense.\n\n"],
    ["a text that ends with a blank line already", "Past tense.\n\n", "Past tense.\n\n"],
  ])("puts one blank line before the heading, whatever the text ends with: %s", (_name, mine, before) => {
    expect(withInkLine(mine, "A line.", "2026-12-02")).toBe(`${before}${INK_HEADING}\n- 2026-12-02: A line.`);
  });

  it("puts the second line under the first, with its own date", () => {
    const once = withInkLine(MINE, "First.", "2026-12-02");
    expect(withInkLine(once, "Second.", "2026-12-03")).toBe(`${once}\n- 2026-12-03: Second.`);
  });

  it("goes after the last line under the heading, also when blank lines trail it", () => {
    const text = `${MINE}\n${INK_HEADING}\n- 2026-12-02: First.\n\n\n`;
    expect(withInkLine(text, "Second.", "2026-12-03")).toBe(`${MINE}\n${INK_HEADING}\n- 2026-12-02: First.\n- 2026-12-03: Second.`);
  });

  it("takes for the heading a line that is the heading, not a sentence that quotes it", () => {
    const quoting = `I call it "${INK_HEADING}" in my notes.`;
    expect(withInkLine(quoting, "A line.", "2026-12-02")).toBe(`${quoting}\n\n${INK_HEADING}\n- 2026-12-02: A line.`);
  });
});

describe("a text of several lines saved by Ink", () => {
  // `11-real-book-test/39` (#338) and `/41` (#340): an answer on the plot and a note's text keep their paragraphs.
  it("is one item under the heading: its first line dated, the others indented under it, blank lines left blank", () => {
    const text = withInkLine("My plot.", "Protagonist: Elena, a pilot.\nShe lacks a home.\n\nShe does not know it.", "2026-12-06");
    expect(text).toBe(`My plot.\n\n${INK_HEADING}\n- 2026-12-06: Protagonist: Elena, a pilot.\n  She lacks a home.\n\n  She does not know it.`);
    expect(withInkLine(text, "Desire: to leave.", "2026-12-06")).toBe(`${text}\n- 2026-12-06: Desire: to leave.`);
  });

  it("carries the day of the instant it is given, in UTC", () => {
    expect(inkDate(new Date("2026-12-06T23:59:59Z"))).toBe("2026-12-06");
  });
});
