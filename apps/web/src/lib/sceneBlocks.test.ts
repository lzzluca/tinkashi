import { describe, expect, it } from "vitest";
import { sceneBlocks } from "./sceneBlocks";

const p = (...runs: ReturnType<typeof run>[]) => ({ kind: "paragraph", runs });
const run = (text: string, style: { bold?: true; italics?: true; highlight?: true } = {}) => ({ text, ...style });

describe("a scene's markdown as paragraphs of runs", () => {
  it("splits paragraphs on blank lines and joins the lines of one", () => {
    expect(sceneBlocks("She left\nat dawn.\n\n\nNobody saw.")).toEqual([p(run("She left at dawn.")), p(run("Nobody saw."))]);
    expect(sceneBlocks("")).toEqual([]);
  });

  it("carries emphasis, strong and both, with either delimiter and nested", () => {
    expect(sceneBlocks("A *quiet* and _slow_ **storm** __came__, ***loud***.")).toEqual([
      p(
        run("A "),
        run("quiet", { italics: true }),
        run(" and "),
        run("slow", { italics: true }),
        run(" "),
        run("storm", { bold: true }),
        run(" "),
        run("came", { bold: true }),
        run(", "),
        run("loud", { bold: true, italics: true }),
        run("."),
      ),
    ]);
    expect(sceneBlocks("*it **both** it* and **b *both* b**")).toEqual([
      p(
        run("it ", { italics: true }),
        run("both", { bold: true, italics: true }),
        run(" it", { italics: true }),
        run(" and "),
        run("b ", { bold: true }),
        run("both", { bold: true, italics: true }),
        run(" b", { bold: true }),
      ),
    ]);
  });

  it("leaves alone what is not emphasis: lone and escaped delimiters, underscores inside words", () => {
    expect(sceneBlocks("2 * 3 * 4, snake_case_name, \\*not this\\*, a lone *star")).toEqual([
      p(run("2 * 3 * 4, snake_case_name, *not this*, a lone *star")),
    ]);
  });

  it("puts lists, quotes and headings in as plain paragraphs, one a line", () => {
    expect(sceneBlocks("## Later\n\n> He *said* so.\n> Twice.\n\n- one\n- two\n\n1. first\n2. second")).toEqual([
      p(run("Later")),
      p(run("He "), run("said", { italics: true }), run(" so. Twice.")),
      p(run("- one")),
      p(run("- two")),
      p(run("1. first")),
      p(run("2. second")),
    ]);
  });

  it("reads a rule the writer typed inside a scene as a break", () => {
    expect(sceneBlocks("Before.\n\n* * *\n\nAfter.\n***\nLast.")).toEqual([
      p(run("Before.")),
      { kind: "break" },
      p(run("After.")),
      { kind: "break" },
      p(run("Last.")),
    ]);
  });

  it("carries a marked passage as highlighted runs and a note as its text in square brackets", () => {
    expect(sceneBlocks("The <mark>old *grey*</mark> days. <!-- which year? -->\n\n<!-- cut\n\nthis? -->\n\n<!-- -->")).toEqual([
      p(
        run("The "),
        run("old ", { highlight: true }),
        run("grey", { italics: true, highlight: true }),
        run(" days. [which year?]"),
      ),
      p(run("[cut this?]")),
    ]);
  });

  it("leaves any other tag as the text it is", () => {
    expect(sceneBlocks("A <b>tag</b> and a <i>second</i>.")).toEqual([p(run("A <b>tag</b> and a <i>second</i>."))]);
  });

  it("drops a mark tag that has lost its other half, as the panel does, and keeps the words", () => {
    const words = (markdown: string) => sceneBlocks(markdown).flatMap((b) => ("runs" in b ? b.runs.map((r) => r.text) : [])).join("");
    expect(words("An unclosed <mark>passage.")).toBe("An unclosed passage.");
    expect(words("A closing</mark> tag alone.")).toBe("A closing tag alone.");
    expect(words("One <mark>pair</mark> and a lone <mark>tag.")).toBe("One pair and a lone tag.");
  });
});
