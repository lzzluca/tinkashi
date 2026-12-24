import { describe, expect, it } from "vitest";
import { chaptered, gapped, scene, type HeadedScene } from "../test/scenes";
import { bookMarkdown, manuscript, type ManuscriptOptions } from "./bookMarkdown";

/** The manuscript of scenes written with their headings: the chapters are made of them, as an import does. */
const manuscriptOf = (title: string, headed: HeadedScene[], options?: ManuscriptOptions) => {
  const { chapters, scenes } = chaptered(headed);
  return manuscript(title, chapters, scenes, options);
};

/** Given out of order on purpose: the narrative order decides. */
const scenes = [
  scene("c", 2, { content: "Second of the prologue.", }),
  scene("a", 0, { content: "Before any chapter." }),
  scene("b", 1, { content: "The <mark>old</mark> days.\n\n<!-- check the year -->\n\nShe left. <!-- too short? -->", chapterKind: "prologue" }),
  scene("d", 3, { content: "The harbour.", chapterKind: "chapter" }),
  scene("p", 4, { content: "A proposal, not the book.", status: "proposed" }),
  scene("e", 5, { content: "   " }),
  scene("f", 6, { content: "Thunder.", chapterKind: "chapter", chapterTitle: "The storm" }),
  scene("g", 7, { content: "Rain." }),
];

describe("the book as one markdown file", () => {
  it("is the title, then each chapter as a heading with its scenes in narrative order and a break between them", () => {
    expect(bookMarkdown(manuscriptOf("The Harbour", scenes))).toBe(
      [
        "# The Harbour",
        "Before any chapter.",
        "## Prologue",
        "The old days.\n\nShe left.",
        "* * *",
        "Second of the prologue.",
        "## Chapter 1",
        "The harbour.",
        "## The storm",
        "Thunder.",
        "* * *",
        "Rain.",
      ].join("\n\n") + "\n",
    );
  });

  it("keeps highlights and notes when asked", () => {
    const text = bookMarkdown(manuscriptOf("The Harbour", scenes, { keepMarks: true }));
    expect(text).toContain("The <mark>old</mark> days.\n\n<!-- check the year -->\n\nShe left. <!-- too short? -->");
  });

  it("splits the book into chapters and texts before any rendering", () => {
    expect(manuscriptOf("T", scenes)).toEqual({
      title: "T",
      sections: [
        { heading: null, texts: ["Before any chapter."] },
        { heading: "Prologue", texts: ["The old days.\n\nShe left.", "Second of the prologue."] },
        { heading: "Chapter 1", texts: ["The harbour."] },
        { heading: "The storm", texts: ["Thunder.", "Rain."] },
      ],
    });
  });

  it("leaves out a chapter with no scene and a chapter of proposals only, and numbers the chapters it prints", () => {
    const { chapters, scenes } = gapped();
    expect(bookMarkdown(manuscript("T", chapters, scenes))).toBe("# T\n\n## Chapter 1\n\nOne.\n\n## Chapter 2\n\nTwo.\n");
  });

  it("has no headings for a book without chapters, and only the title for an empty one", () => {
    expect(bookMarkdown(manuscriptOf("T", [scene("a", 0, { content: "One." }), scene("b", 1, { content: "Two." })]))).toBe(
      "# T\n\nOne.\n\n* * *\n\nTwo.\n",
    );
    expect(bookMarkdown(manuscriptOf("T", []))).toBe("# T\n");
  });
});
