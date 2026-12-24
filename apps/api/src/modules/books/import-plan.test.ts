import { describe, expect, it } from "vitest";
import type { BookImportInto, ImportChoice } from "@ink/shared";
import { planImportInto, type StoredBook } from "./import-plan.js";

/** What an import into a book does with each file, before anything is written (GitHub issue #322, 34-import-into-book/01). */

const scene = (title: string, content = "", heading: object = {}) => ({ title, content, category: "other" as const, beat: null, ...heading });

const folder = (data: Partial<BookImportInto> = {}): BookImportInto => ({
  plot: "",
  instructions: "",
  framework: "none",
  characters: [],
  notes: [],
  scenes: [],
  choices: {},
  ...data,
});

const stored = (book: Partial<StoredBook> = {}): StoredBook => ({
  scenes: [],
  notes: [],
  characters: [],
  chapters: [],
  plot: "",
  instructions: "",
  ...book,
});

const ids = () => {
  let n = 0;
  return () => `new-${++n}`;
};
const plan = (book: Partial<StoredBook>, data: Partial<BookImportInto>) => planImportInto(stored(book), folder(data), ids());

const theFerry = { id: "s1", title: "The ferry", content: "Elena waits." };
const withChoice = (choice: ImportChoice) => ({ "scene:the ferry": choice });

describe("planImportInto", () => {
  it("adds everything of a folder to an empty book and asks nothing", () => {
    const p = plan({}, {
      plot: "A plot",
      instructions: "Present tense.",
      scenes: [scene("a", "A."), scene("b", "B.")],
      notes: [{ title: "Ideas", content: "One." }],
      characters: [{ name: "Ada", description: "Tall.", role: "lead" }],
    });
    expect(p).toMatchObject({ answered: true, conflicts: [], same: [], added: 6, replaced: 0, skipped: 0, meta: { plot: "A plot", instructions: "Present tense." } });
    expect(p.scenes.add.map((s) => s.title)).toEqual(["a", "b"]);
    expect(p.notes.add).toEqual([{ title: "Ideas", content: "One." }]);
    expect(p.characters.add).toEqual([{ name: "Ada", description: "Tall.", role: "lead" }]);
  });

  it("lists a thing with the same text as the same, and neither writes nor asks about it", () => {
    const p = plan(
      { scenes: [theFerry], notes: [{ id: "n1", title: "Ideas", content: "One." }], characters: [{ id: "c1", name: "Ada", description: "Tall.", role: "lead" }] },
      { scenes: [scene("The ferry", "Elena waits.\n")], notes: [{ title: "Ideas", content: "One." }], characters: [{ name: "Ada", description: "Tall.", role: "lead" }] },
    );
    expect(p.same).toEqual([{ kind: "scene", title: "The ferry" }, { kind: "note", title: "Ideas" }, { kind: "character", title: "Ada" }]);
    expect(p).toMatchObject({ answered: true, conflicts: [], added: 0, replaced: 0, skipped: 0 });
    expect([p.scenes.add, p.scenes.replace, p.notes.add, p.characters.add]).toEqual([[], [], [], []]);
  });

  it("asks about a thing the book has with another text, whatever the case and the spaces of its title", () => {
    const p = plan(
      { scenes: [theFerry], notes: [{ id: "n1", title: "Ideas", content: "One." }], characters: [{ id: "c1", name: "Ada", description: "Tall.", role: "lead" }] },
      {
        scenes: [scene(" the FERRY ", "Elena leaves.")],
        notes: [{ title: "ideas", content: "Two." }],
        // The same description under another role is another text.
        characters: [{ name: "ADA", description: "Tall.", role: "villain" }],
      },
    );
    expect(p.answered).toBe(false);
    expect(p.conflicts).toEqual([{ kind: "scene", title: "the FERRY" }, { kind: "note", title: "ideas" }, { kind: "character", title: "ADA" }]);
  });

  it("matches nothing by an empty title", () => {
    const p = plan({ scenes: [{ id: "s1", title: "", content: "One." }], notes: [{ id: "n1", title: " ", content: "x" }] }, { scenes: [scene("", "Two.")], notes: [{ title: "", content: "y" }] });
    expect(p).toMatchObject({ answered: true, conflicts: [], same: [], added: 2 });
  });

  it("replaces the book's text on Replace, by the row's id", () => {
    const p = plan({ scenes: [theFerry] }, { scenes: [scene("The ferry", "Elena leaves.")], choices: withChoice("replace") });
    expect(p).toMatchObject({ answered: true, added: 0, replaced: 1, skipped: 0 });
    expect(p.scenes.replace).toEqual([{ id: "s1", content: "Elena leaves." }]);
    expect(p.scenes.add).toEqual([]);
  });

  it("replaces a note's content, and a character's description and role", () => {
    const p = plan(
      { notes: [{ id: "n1", title: "Ideas", content: "One." }], characters: [{ id: "c1", name: "Ada", description: "Tall.", role: "lead" }] },
      {
        notes: [{ title: "Ideas", content: "Two." }],
        characters: [{ name: "Ada", description: "Short.", role: "villain" }],
        choices: { "note:ideas": "replace", "character:ada": "replace" },
      },
    );
    expect(p.notes.replace).toEqual([{ id: "n1", content: "Two." }]);
    expect(p.characters.replace).toEqual([{ id: "c1", description: "Short.", role: "villain" }]);
    expect(p.replaced).toBe(2);
  });

  it("adds the file under a numbered title on Keep both: the first number free in the book and in the folder", () => {
    const p = plan(
      { scenes: [theFerry, { id: "s2", title: "The ferry (1)", content: "" }] },
      { scenes: [scene("The ferry", "Elena leaves."), scene("the ferry (2)", "Another.")], choices: withChoice("keepBoth") },
    );
    expect(p.scenes.add.map((s) => s.title)).toEqual(["The ferry (3)", "the ferry (2)"]);
    expect(p).toMatchObject({ answered: true, added: 2, replaced: 0 });
  });

  it("writes nothing of a file on Skip, and counts it", () => {
    const p = plan({ scenes: [theFerry] }, { scenes: [scene("The ferry", "Elena leaves.")], choices: withChoice("skip") });
    expect(p).toMatchObject({ answered: true, added: 0, replaced: 0, skipped: 1 });
    expect([p.scenes.add, p.scenes.replace]).toEqual([[], []]);
  });

  describe("the plot and the instructions", () => {
    it("are ignored when the folder's are empty", () => {
      const p = plan({ plot: "Mine", instructions: "Rules" }, {});
      expect(p).toMatchObject({ meta: {}, conflicts: [], added: 0 });
    });

    it("are taken when the book's are empty", () => {
      const p = plan({}, { plot: "Theirs", instructions: "Rules" });
      expect(p).toMatchObject({ meta: { plot: "Theirs", instructions: "Rules" }, conflicts: [], added: 2 });
    });

    it("are nothing when equal", () => {
      const p = plan({ plot: "One", instructions: "Rules" }, { plot: "One\n", instructions: "Rules" });
      expect(p).toMatchObject({ meta: {}, conflicts: [], same: [], added: 0 });
    });

    it("are a conflict when different: replaced or skipped", () => {
      const different = { plot: "Theirs", instructions: "Other rules" };
      const book = { plot: "Mine", instructions: "Rules" };
      const asked = plan(book, different);
      expect(asked.answered).toBe(false);
      expect(asked.conflicts).toEqual([{ kind: "plot", title: "" }, { kind: "instructions", title: "" }]);

      const answered = plan(book, { ...different, choices: { "plot:": "replace", "instructions:": "skip" } });
      expect(answered).toMatchObject({ answered: true, meta: { plot: "Theirs" }, replaced: 1, skipped: 1 });
      expect(answered.meta).not.toHaveProperty("instructions");
    });
  });

  describe("two with one title", () => {
    it("in the book: the first is the one compared and replaced", () => {
      const p = plan(
        { scenes: [theFerry, { id: "s2", title: "The ferry", content: "Later." }] },
        { scenes: [scene("The ferry", "Later.")], choices: withChoice("replace") },
      );
      expect(p.scenes.replace).toEqual([{ id: "s1", content: "Later." }]);
    });

    it("in the folder: each is compared with the book's, and the conflict is asked once", () => {
      const p = plan({ scenes: [theFerry] }, { scenes: [scene("The ferry", "Elena waits."), scene("The ferry", "Elena leaves.")] });
      expect(p.same).toEqual([{ kind: "scene", title: "The ferry" }]);
      expect(p.conflicts).toEqual([{ kind: "scene", title: "The ferry" }]);

      const twice = plan({ scenes: [theFerry] }, { scenes: [scene("The ferry", "One."), scene("THE FERRY", "Two.")] });
      expect(twice.conflicts).toEqual([{ kind: "scene", title: "The ferry" }]);
    });

    it("in the folder alone: both are new", () => {
      expect(plan({}, { scenes: [scene("a", "One."), scene("a", "Two.")] })).toMatchObject({ conflicts: [], added: 2 });
    });
  });

  describe("chapters", () => {
    const one = { id: "ch1", kind: "chapter" as const, title: "One" };

    it("puts a new scene in the book's chapter of the same kind and title, without case", () => {
      const p = plan(
        { chapters: [one], scenes: [{ id: "s1", title: "a", content: "A." }] },
        { scenes: [scene("loose", "L."), scene("a", "A.", { chapterKind: "chapter", chapterTitle: " one " }), scene("b", "B.")] },
      );
      expect(p.chapters).toEqual([]);
      expect(p.scenes.add.map((s) => [s.title, s.chapterId])).toEqual([["loose", null], ["b", "ch1"]]);
    });

    it("makes a chapter the book does not have, only when a scene goes into it", () => {
      const p = plan(
        { chapters: [one], scenes: [{ id: "s1", title: "a", content: "A." }] },
        {
          scenes: [
            scene("a", "A.", { chapterKind: "chapter", chapterTitle: "Empty here" }),
            scene("b", "B.", { chapterKind: "prologue", chapterTitle: "One" }),
            scene("c", "C."),
          ],
        },
      );
      expect(p.chapters).toEqual([{ id: "new-1", kind: "prologue", title: "One" }]);
      expect(p.scenes.add.map((s) => [s.title, s.chapterId])).toEqual([["b", "new-1"], ["c", "new-1"]]);
    });

    it("matches chapters with one name in order: the second of the folder is the second of the book", () => {
      const untitled = (id: string) => ({ id, kind: "chapter" as const, title: null });
      const p = plan(
        { chapters: [untitled("ch1"), untitled("ch2")] },
        { scenes: [scene("a", "", { chapterKind: "chapter" }), scene("b", "", { chapterKind: "chapter" }), scene("c", "", { chapterKind: "chapter" })] },
      );
      expect(p.scenes.add.map((s) => s.chapterId)).toEqual(["ch1", "ch2", "new-1"]);
      expect(p.chapters).toEqual([{ id: "new-1", kind: "chapter", title: null }]);
    });
  });
});
