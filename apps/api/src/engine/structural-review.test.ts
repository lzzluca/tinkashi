import { describe, expect, it } from "vitest";
import { isProse } from "@ink/shared";
import type { SceneCategory } from "@ink/shared";
import { chaptered, type HeadedScene } from "../test/headings.js";
import type { BookSnapshot } from "./book-snapshot.js";
import { structuralFacts } from "./structural-review.js";

const scene = (title: string, category: SceneCategory, over: Partial<HeadedScene> = {}): HeadedScene => ({
  id: title,
  bookId: "book",
  title,
  content: `What happens in ${title}.`,
  summary: null,
  category,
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

const book = (scenes: HeadedScene[]): BookSnapshot => ({
  plot: "",
  framework: "save_the_cat_beats",
  notes: [],
  characters: [],
  ...chaptered(scenes),
});

const prose = Array.from({ length: 160 }, () => "word").join(" ");

describe("the counts the reviewer is handed", () => {
  // Timeline: 1 A, 2 a new proposal, 3 B, 4 a proposal that replaces B, 5 C.
  const counts = structuralFacts(
    book([
      scene("A", "clue", { beat: "Catalyst (10%)", content: prose }),
      scene("P", "climax", { status: "proposed", beat: "Midpoint (50%)" }),
      scene("B", "clue", { beat: "Finale (80-99%)" }),
      scene("R", "clue", { status: "proposed", replaces: "B" }),
      scene("C", "clue", { content: "" }),
    ]),
    "framework",
  );

  it("count the scenes as if every proposal were accepted, and how many have their text written", () => {
    // B is left out: the proposal that replaces it stands for it. An outline is not a written text.
    expect(counts).toContain("Scenes: 4, 1 with its text written.");
  });

  it("name the proposals by their numbers in the timeline, and say nothing of them when none waits", () => {
    expect(counts).toContain("Proposals, read here as accepted: scenes 2, 4.");
    expect(structuralFacts(book([scene("A", "clue")]), "framework")).not.toContain("Proposals");
  });

  it("list the beats no scene has: a proposal's beat is had, the beat of a scene that is replaced is not", () => {
    const line = counts.split("\n").find((l) => l.startsWith("Beats no scene has:"))!;
    expect(line).not.toContain("Catalyst (10%)");
    expect(line).not.toContain("Midpoint (50%)");
    expect(line).toContain("Finale (80-99%)");
    expect(line).toContain("Opening Image (1%)");
  });

  it("say nothing of beats for a book with no framework, and name the framework otherwise", () => {
    expect(counts).toContain("Framework: save_the_cat_beats (15 beats)");
    const none = structuralFacts({ ...book([scene("A", "clue", { beat: "Midpoint (50%)" })]), framework: "none" }, "framework");
    expect(none).toContain("Framework: none");
    expect(none).not.toContain("Beats");
  });

  it("say that a book has no scenes, and nothing else of them", () => {
    const empty = structuralFacts(book([]), "framework");
    expect(empty).toContain("Scenes: none.");
    expect(empty).not.toContain("Proposals");
  });

  it("hold nothing the review does not use: no pace by category, no words per chapter, no capacity", () => {
    expect(counts).not.toMatch(/category|Capacity|Chapters|Unlabelled/);
  });

  it("keep the framework and its beats for the check on the framework: the others get the scenes and the proposals alone", () => {
    const one = book([scene("A", "clue", { content: prose }), scene("P", "climax", { status: "proposed" })]);
    for (const check of ["plot", "coverage", "scenes", "causes", "pace"] as const) {
      const said = structuralFacts(one, check);
      expect(said).toContain("Scenes: 2, 1 with its text written.");
      expect(said).toContain("Proposals, read here as accepted: scene 2.");
      expect(said).not.toMatch(/Framework|Beats/);
    }
  });
});
