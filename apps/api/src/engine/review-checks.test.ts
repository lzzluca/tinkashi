import { describe, expect, it } from "vitest";
import { isProse } from "@ink/shared";
import { chaptered, type HeadedScene } from "../test/headings.js";
import type { BookSnapshot } from "./book-snapshot.js";
import { checkable, readsText, REVIEW_CHECKS } from "./review-checks.js";

const scene = (over: Partial<HeadedScene> = {}): HeadedScene => ({
  id: "s",
  bookId: "book",
  title: "A scene",
  content: "",
  summary: null,
  category: "other",
  beat: null,
  // As a book saved before the flag: a text this short is an outline.
  outline: !isProse(over.content ?? ""),
  chapterId: null,
  orderInChapter: 0,
  chronologicalOrder: 0,
  status: "accepted",
  replaces: null,
  createdAt: "",
  updatedAt: "",
  ...over,
});

const book = (over: Partial<Pick<BookSnapshot, "plot" | "framework">>, scenes: HeadedScene[] = []): BookSnapshot => ({
  plot: "",
  framework: "none",
  notes: [],
  characters: [],
  ...chaptered(scenes),
  ...over,
});

describe("the checks of a review", () => {
  it("read the scenes whole when the check is on what happens in them, and by their summaries otherwise", () => {
    expect(REVIEW_CHECKS.filter(readsText)).toEqual(["scenes", "causes", "pace"]);
  });

  it("can all be made on a book with a plot, a framework and written scenes", () => {
    const whole = book({ plot: "A woman leaves.", framework: "save_the_cat_beats" }, [scene({ content: "She leaves." })]);
    expect(REVIEW_CHECKS.map((check) => checkable(whole, check))).toEqual([null, null, null, null, null, null]);
  });

  it("refuse the plot only when there is neither a plot nor a scene: scenes with no plot tell one", () => {
    expect(checkable(book({}), "plot")).toMatch(/nothing to review/);
    expect(checkable(book({}, [scene()]), "plot")).toBeNull();
    expect(checkable(book({ plot: "A woman leaves." }), "plot")).toBeNull();
  });

  it("refuse the scenes against the plot without one of the two", () => {
    expect(checkable(book({ plot: "A woman leaves." }), "coverage")).toMatch(/a plot and scenes/);
    expect(checkable(book({}, [scene({ content: "She leaves." })]), "coverage")).toMatch(/a plot and scenes/);
  });

  it.each(["scenes", "causes", "pace"] as const)("refuse %s when no scene has a text or a summary, and take a summary alone", (check) => {
    expect(checkable(book({ plot: "A woman leaves." }, [scene()]), check)).toMatch(/none with a text or a summary/);
    expect(checkable(book({}, [scene({ summary: "She leaves." })]), check)).toBeNull();
  });

  it("refuse the framework when none is chosen, or when there are no scenes", () => {
    expect(checkable(book({ plot: "A woman leaves." }, [scene({ content: "She leaves." })]), "framework")).toMatch(/No framework is chosen/);
    expect(checkable(book({ framework: "save_the_cat_beats" }), "framework")).toMatch(/no scenes/);
  });
});
