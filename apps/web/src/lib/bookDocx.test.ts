import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { chaptered, gapped, scene, type HeadedScene } from "../test/scenes";
import { bookDocx } from "./bookDocx";
import { manuscript, type ManuscriptOptions } from "./bookMarkdown";

/** The manuscript of scenes written with their headings: the chapters are made of them, as an import does. */
const manuscriptOf = (title: string, headed: HeadedScene[], options?: ManuscriptOptions) => {
  const { chapters, scenes } = chaptered(headed);
  return manuscript(title, chapters, scenes, options);
};

/** The parts of a docx: it is a zip of XML files. */
const parts = (file: Uint8Array): Record<string, string> =>
  Object.fromEntries(Object.entries(unzipSync(file)).map(([name, data]) => [name, strFromU8(data)]));

const unescaped = (xml: string) =>
  xml.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/**
 * The document part, a line a paragraph, as `style|text`: the paragraph style
 * (`-` for none, so Word's Normal), `center` when centred, and the runs with
 * their marks spelled as markdown.
 */
function paragraphs(documentXml: string): string[] {
  return [...documentXml.matchAll(/<w:p>([\s\S]*?)<\/w:p>/g)].map(([, body = ""]) => {
    const style = /<w:pStyle w:val="([^"]*)"\/>/.exec(body)?.[1] ?? "-";
    const centred = /<w:jc w:val="center"\/>/.test(body) ? " center" : "";
    const runs = [...body.matchAll(/<w:r>([\s\S]*?)<\/w:r>/g)].map(([, r = ""]) => {
      const text = unescaped([...r.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((t) => t[1]).join(""));
      const mark = (/<w:b\/>/.test(r) ? "**" : "") + (/<w:i\/>/.test(r) ? "*" : "");
      return /<w:highlight /.test(r) ? `==${mark}${text}${mark}==` : `${mark}${text}${mark}`;
    });
    return `${style}${centred}|${runs.join("")}`;
  });
}

/** Given out of order on purpose: the narrative order decides. */
const scenes = [
  scene("c", 2, { content: "Second of the *prologue*.\n\n- a list\n- of two" }),
  scene("a", 0, { content: "Before any chapter." }),
  scene("b", 1, { content: "The <mark>old</mark> days.\n\n<!-- check the year -->\n\nShe **left**. <!-- too short? -->", chapterKind: "prologue" }),
  scene("d", 3, { content: "The harbour.", chapterKind: "chapter" }),
  scene("p", 4, { content: "A proposal, not the book.", status: "proposed" }),
  scene("f", 5, { content: "Thunder.", chapterKind: "chapter", chapterTitle: "The storm" }),
  scene("g", 6, { content: "Rain." }),
];

describe("the book as a Word file", () => {
  it("unzips to a document with the title, the chapters as Heading 1, the paragraphs with their emphasis and the scene breaks, in order", async () => {
    const file = parts(await bookDocx(manuscriptOf("The Harbour", scenes)));
    expect(paragraphs(file["word/document.xml"]!)).toEqual([
      "Title|The Harbour",
      "-|Before any chapter.",
      "Heading1|Prologue",
      "-|The old days.",
      "-|She **left**.",
      "- center|* * *",
      "-|Second of the *prologue*.",
      "-|- a list",
      "-|- of two",
      "Heading1|Chapter 1",
      "-|The harbour.",
      "Heading1|The storm",
      "-|Thunder.",
      "- center|* * *",
      "-|Rain.",
    ]);
    expect(file["[Content_Types].xml"]).toContain("wordprocessingml.document.main+xml");
  });

  it("leaves out a chapter with no scene and a chapter of proposals only, and numbers the chapters it prints", async () => {
    const { chapters, scenes } = gapped();
    const file = parts(await bookDocx(manuscript("T", chapters, scenes)));
    expect(paragraphs(file["word/document.xml"]!)).toEqual(["Title|T", "Heading1|Chapter 1", "-|One.", "Heading1|Chapter 2", "-|Two."]);
  });

  it("is only the title for an empty book", async () => {
    const file = parts(await bookDocx(manuscriptOf("T", [])));
    expect(paragraphs(file["word/document.xml"]!)).toEqual(["Title|T"]);
  });

  it("writes the user's text as escaped text, never as markup of the file", async () => {
    const hostile = 'Tom & "Jerry" </w:t></w:r></w:p><w:p><w:r><w:t>injected <b>x</b> ]]>';
    const file = parts(await bookDocx(manuscriptOf(`A <w:br/> & B`, [scene("a", 0, { content: hostile, chapterKind: "chapter", chapterTitle: "<w:p>One</w:p>" })])));
    const xml = file["word/document.xml"]!;
    expect(xml).not.toContain("injected <b>");
    expect(xml).not.toContain("<w:br/>");
    expect(paragraphs(xml)).toEqual(["Title|A <w:br/> & B", "Heading1|<w:p>One</w:p>", `-|${hostile}`]);
    expect(file["docProps/core.xml"]).not.toContain("<w:br/>");
  });

  it("sets no font, size or spacing of its own on the text", async () => {
    const xml = parts(await bookDocx(manuscriptOf("The Harbour", scenes)))["word/document.xml"]!;
    expect(xml).not.toMatch(/<w:(rFonts|sz|szCs|spacing|ind|color)\b/);
  });

  it("carries highlights as highlighted text and notes in square brackets when the manuscript keeps them, with no comments part", async () => {
    const file = parts(await bookDocx(manuscriptOf("The Harbour", scenes, { keepMarks: true })));
    const lines = paragraphs(file["word/document.xml"]!);
    expect(lines.slice(2, 6)).toEqual(["Heading1|Prologue", "-|The ==old== days.", "-|[check the year]", "-|She **left**. [too short?]"]);
    expect(file["word/document.xml"]).not.toMatch(/mark&gt;|&lt;!--/);
    expect(Object.keys(file).filter((name) => name.includes("comments"))).toEqual([]);
  });

  it("holds neither highlights nor notes without the option", async () => {
    const xml = parts(await bookDocx(manuscriptOf("The Harbour", scenes)))["word/document.xml"]!;
    expect(xml).not.toMatch(/<w:highlight|check the year|too short/);
  });

  describe("with a table of contents", () => {
    it("opens, after the title, with the chapter titles, each a link to the bookmark on its chapter's heading", async () => {
      const file = parts(await bookDocx(manuscriptOf("The Harbour", scenes), { contents: true }));
      const xml = file["word/document.xml"]!;
      expect(paragraphs(xml).slice(0, 6)).toEqual([
        "Title|The Harbour",
        "-|Prologue",
        "-|Chapter 1",
        "-|The storm",
        "-|Before any chapter.",
        "Heading1|Prologue",
      ]);
      const links = [...xml.matchAll(/<w:hyperlink [^>]*w:anchor="([^"]*)"[^>]*>[\s\S]*?<w:t[^>]*>([^<]*)<\/w:t>[\s\S]*?<\/w:hyperlink>/g)].map((m) => [m[1], m[2]]);
      const bookmarks = [...xml.matchAll(/<w:pStyle w:val="Heading1"\/><\/w:pPr><w:bookmarkStart w:name="([^"]*)"[^>]*\/>[\s\S]*?<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => [m[1], m[2]]);
      expect(links).toEqual([["chapter_1", "Prologue"], ["chapter_2", "Chapter 1"], ["chapter_3", "The storm"]]);
      expect(bookmarks).toEqual(links);
      expect(xml.match(/<w:bookmarkEnd /g)).toHaveLength(3);
    });

    it("links inside the file only: no external target, no field to update", async () => {
      const file = parts(await bookDocx(manuscriptOf("T", [scene("a", 0, { content: "One.", chapterKind: "chapter", chapterTitle: "https://example.com/x" })]), { contents: true }));
      expect(file["word/document.xml"]).not.toMatch(/<w:hyperlink [^>]*r:id=|<w:fldChar|<w:instrText/);
      for (const [name, xml] of Object.entries(file)) if (name.endsWith(".rels")) expect(xml, name).not.toMatch(/TargetMode="External"|hyperlink/);
    });

    it("has no list and no bookmarks without the option, or for a book without chapters", async () => {
      const without = parts(await bookDocx(manuscriptOf("The Harbour", scenes)))["word/document.xml"]!;
      expect(without).not.toMatch(/<w:hyperlink|<w:bookmarkStart/);
      const noChapters = parts(await bookDocx(manuscriptOf("T", [scene("a", 0, { content: "One." })]), { contents: true }))["word/document.xml"]!;
      expect(paragraphs(noChapters)).toEqual(["Title|T", "-|One."]);
    });
  });
});
