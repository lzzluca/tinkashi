// Exercises the import/export library on a folder shaped like a real book:
// Italian folder names, one of them not in the table of words, given their
// roles as in the preview, unnumbered scenes, an ideas file, prose and plan, then a
// full round trip through the zip. Run with `pnpm --filter web test`.
import { scanFolder, guessRole, planImport, exportBookZip, titleOf, splitFrontMatter, splitSections, type FolderRole } from "./bookFiles";
import { IMPORT_WORDS, type ImportWordKey } from "./importWords";
import { fold } from "./search";
import { BOOK_INSTRUCTIONS_MAX_LENGTH, chaptersFromHeadings } from "@ink/shared";
import { unzipSync, strFromU8 } from "fflate";
import { gapped } from "../test/scenes";
import assert from "node:assert/strict";

const files = [
  { path: "README.md", text: "readme" },
  { path: "book.json", text: "{}" },
  { path: ".obsidian/workspace.json", text: "{}" },
  { path: "scene/1. intro.md", text: "Prosa lunga dell'intro." },
  { path: "scene/Luca-demotivato.md", text: "Luca è demotivato." },
  { path: "scene/Luca-challenge-esercito.md", text: "---\ncategory: climax\nbeat: Midpoint\n---\nLa sfida." },
  { path: "scene/_idee per scene.md", text: "idee" },
  { path: "scene/03-hacking.md", text: "hack" },
  { path: "personaggi/Luca Ferrin.md", text: "---\nrole: protagonist\n---\nUn tipo." },
  { path: "personaggi/Ksenia.md", text: "Una tipa." },
  { path: "trama/outline.md", text: "Il plot." },
  { path: "trama/cerchi.md", text: "Rinascita, isolamento." },
  { path: "trama/timeline.md", text: "1998 ... 2025" },
  { path: "diario_autore/01-06-2025.md", text: "oggi" },
  { path: "locations/map.png", text: "" },
];

const scan = scanFolder(files);
assert.deepEqual(scan.folders.map((f) => f.name), ["scene", "personaggi", "trama", "diario_autore"]);
assert.deepEqual(scan.rootFiles.map((f) => f.path), ["README.md"]); // book.json is not text
// Roles are guessed from the table of words, one list per language; a name
// in none of them is left for the user to give a role in the preview.
const guessed = Object.fromEntries(scan.folders.map((f) => [f.name, guessRole(f.name)]));
assert.deepEqual(guessed, { scene: "scenes", personaggi: "characters", trama: "plot", diario_autore: "ignore" });
assert.deepEqual(["scene", "personnages", "Notizen", "trama"].map(guessRole), ["scenes", "characters", "notes", "plot"]);
// Case and accents are ignored, as the list search does.
assert.deepEqual(["SCÈNES", "scenes", "Personajes", "PERSONNAGES"].map(guessRole), ["scenes", "scenes", "characters", "characters"]);
// Only the four roles' own words: a diary or research is not one outside English.
for (const name of ["diario", "ricerche", "diario_autore", "locations", "szkice"]) assert.equal(guessRole(name), "ignore", name);

// The whole table: no word stands for two roles or two chapter kinds, in one
// language or across them, once case and accents are gone.
const ROLE_KEYS: ImportWordKey[] = ["scenes", "characters", "notes", "plot"];
const KIND_KEYS: ImportWordKey[] = ["chapter", "prologue", "interlude", "epilogue"];
for (const keys of [ROLE_KEYS, KIND_KEYS]) {
  const meanings = new Map<string, Set<ImportWordKey>>();
  for (const words of Object.values(IMPORT_WORDS)) {
    for (const key of keys) {
      for (const word of words[key] ?? []) meanings.set(fold(word), (meanings.get(fold(word)) ?? new Set()).add(key));
    }
  }
  assert.ok(meanings.size > 0);
  assert.deepEqual([...meanings].filter(([, set]) => set.size > 1).map(([word, set]) => [word, [...set]]), []);
}
// The closed list: the 24 official languages of the European Union and Norwegian, less the ones with no confirmed word.
assert.ok(Object.keys(IMPORT_WORDS).every((code) => "bg hr cs da nl en et fi fr de el hu ga it lv lt mt pl pt ro sk sl es sv no".split(" ").includes(code)));
assert.deepEqual(
  ["Scenes", "scene", "characters", "Character", "cast", "notes", "note", "journal", "research", "plot", "outline", "story"].map(guessRole),
  ["scenes", "scenes", "characters", "characters", "characters", "notes", "notes", "notes", "notes", "plot", "plot", "plot"],
);
const roles: Record<string, FolderRole> = { scene: "scenes", personaggi: "characters", trama: "plot", diario_autore: "notes" };

const { book, skipped, files: listed } = planImport({ scan, roles, plotFile: "trama/outline.md" });
assert.equal(book.plot, "Il plot.");
assert.equal(book.framework, "three_acts");
assert.deepEqual(book.scenes.map((s) => s.title), ["intro", "hacking", "Luca-challenge-esercito", "Luca-demotivato"]);
assert.equal(book.scenes[2]!.category, "climax");
assert.equal(book.scenes[2]!.beat, "Midpoint");
assert.equal(book.scenes[2]!.content, "La sfida.");
assert.equal(book.scenes[1]!.category, "other");
assert.deepEqual(book.characters.map((c) => [c.name, c.role]), [["Ksenia", ""], ["Luca Ferrin", "protagonist"]]);
assert.deepEqual(book.notes.map((n) => n.title).sort(), ["01-06-2025", "idee per scene", "cerchi", "timeline"].sort());
// Not text: listed, with the reason, before the files that are text.
assert.deepEqual(skipped.map((s) => s.path), ["book.json", "locations/map.png", "README.md"]);
// The plan names the file behind every entry, for the preview: scenes in the
// book's order, and why a note is a note.
assert.deepEqual(listed.scenes, ["scene/1. intro.md", "scene/03-hacking.md", "scene/Luca-challenge-esercito.md", "scene/Luca-demotivato.md"]);
assert.deepEqual(listed.characters, ["personaggi/Ksenia.md", "personaggi/Luca Ferrin.md"]);
assert.deepEqual(listed.notes, [
  { name: "scene/_idee per scene.md", reason: "underscore in front of the name" },
  { name: "trama/cerchi.md", reason: "in the plot folder, not the plot file" },
  { name: "trama/timeline.md", reason: "in the plot folder, not the plot file" },
  { name: "diario_autore/01-06-2025.md", reason: "in a notes folder" },
]);
assert.equal(listed.plot, "trama/outline.md");

assert.equal(titleOf("scene/12_La fuga.md"), "La fuga");
assert.equal(titleOf("scene/2025.md"), "2025"); // a number alone is the title, not a prefix
assert.deepEqual(splitFrontMatter("no front matter"), { meta: {}, body: "no front matter" });

// The other layout: one file per type at the root, one entity per heading —
// and the two layouts mix.
const byType = planImport({
  scan: scanFolder([
    { path: "plot.md", text: "Plot." },
    { path: "scenes.md", text: "intro text\n\n## 1. Apertura\n---\ncategory: exposition\n---\nElena torna.\n\n## Il notaio\n\nLa busta.\n\n## 3. La chiave\nUna chiave." },
    { path: "Characters.md", text: "## Elena\n---\nrole: protagonist\n---\nTrentacinque anni.\n## Nadia\nSocia del padre." },
    { path: "notes.md", text: "## Idee\nsparse" },
    { path: "personaggi/Marius.md", text: "Un tipo." },
  ]),
  roles: { personaggi: "characters" },
  plotFile: null,
});
assert.equal(byType.book.plot, "Plot.");
assert.deepEqual(byType.book.scenes.map((s) => [s.title, s.category, s.content]), [
  ["Apertura", "exposition", "Elena torna."],
  ["La chiave", "other", "Una chiave."],
  ["Il notaio", "other", "La busta."],
]);
assert.deepEqual(byType.book.characters.map((c) => [c.name, c.role]), [["Elena", "protagonist"], ["Nadia", ""], ["Marius", ""]]);
assert.deepEqual(byType.book.notes, [{ title: "Idee", content: "sparse" }]);
assert.deepEqual(byType.skipped, [{ path: "scenes.md", reason: "text before the first ## heading" }]);
assert.deepEqual(byType.files.scenes, ["scenes.md › 1. Apertura", "scenes.md › 3. La chiave", "scenes.md › Il notaio"]);
assert.deepEqual(byType.files.characters, ["Characters.md › Elena", "Characters.md › Nadia", "personaggi/Marius.md"]);
assert.deepEqual(byType.files.notes, [{ name: "notes.md › Idee", reason: "a heading in notes.md" }]);
assert.deepEqual(splitSections("no headings"), { preamble: "no headings", sections: [] });

// A heading is a name, not a path: a slash in it makes no chapter folder and
// cuts nothing off the title, in a scene, a character or a note.
const slashed = planImport({
  scan: scanFolder([
    { path: "scenes.md", text: "## Letter of 1/2/1968\nDear Anna." },
    { path: "characters.md", text: "## Anna/Hanna\nTwo names." },
    { path: "notes.md", text: "## Either/or\nA thought." },
  ]),
  roles: {},
  plotFile: null,
});
assert.deepEqual(slashed.book.scenes, [
  { title: "Letter of 1/2/1968", content: "Dear Anna.", category: "other", beat: null, chapterKind: null, chapterTitle: null },
]);
assert.deepEqual(slashed.files.scenes, ["scenes.md › Letter of 1/2/1968"]);
assert.deepEqual(slashed.book.characters.map((c) => c.name), ["Anna/Hanna"]);
assert.deepEqual(slashed.book.notes.map((n) => n.title), ["Either/or"]);

// Round trip: export what we imported, import it again, same book.
const zip = exportBookZip({
  title: "Keyboard",
  meta: { id: "", bookId: "", plot: book.plot, instructions: "Short sentences.\n\n## Saved by Ink\n- Present tense.", framework: "save_the_cat", createdAt: "", updatedAt: "" },
  characters: book.characters.map((c, i) => ({ ...c, id: "", bookId: "", orderIndex: i, createdAt: "", updatedAt: "" })),
  notes: [{ title: "Ideas", content: "a" }, { title: "Ideas", content: "b" }].map((n, i) => ({ ...n, id: "", bookId: "", orderIndex: i, createdAt: "", updatedAt: "" })),
  chapters: [],
  scenes: book.scenes.map(({ chapterKind: _kind, chapterTitle: _title, ...s }, i) => ({ ...s, id: "", bookId: "", chapterId: null, orderInChapter: i, chronologicalOrder: i, status: "accepted" as const, replaces: null, summary: null, outline: false, createdAt: "", updatedAt: "" })),
});
const out = unzipSync(zip);
const paths = Object.keys(out).sort();
console.log(paths.join("\n"));
assert.ok(paths.includes("notes/Ideas.md") && paths.includes("notes/Ideas (2).md"));
assert.ok(paths.includes("scenes/1. intro.md") && paths.includes("scenes/3. Luca-challenge-esercito.md"));
assert.equal(strFromU8(out["scenes/3. Luca-challenge-esercito.md"]!), "---\ncategory: climax\nbeat: Midpoint\n---\nLa sfida.");
assert.equal(strFromU8(out["plot.md"]!), "---\nframework: save_the_cat\n---\nIl plot.");

const again = planImport({
  scan: scanFolder(Object.entries(out).map(([path, data]) => ({ path, text: strFromU8(data) }))),
  roles: { scenes: "scenes", characters: "characters", notes: "notes" },
  plotFile: null,
});
assert.equal(again.book.framework, "save_the_cat");
// No file for objectives (pitch 35): the field is gone, and so is its file.
assert.equal("objectives.md" in out, false);
// The book's instructions are a file of the zip, beside the plot's, and come back whole (#293).
assert.equal(strFromU8(out["instructions.md"]!), "Short sentences.\n\n## Saved by Ink\n- Present tense.");
assert.equal(again.book.instructions, "Short sentences.\n\n## Saved by Ink\n- Present tense.");
assert.equal(again.files.instructions, "instructions.md");
// A folder with no such file: the book starts with none. One too long for the field is left out, and said.
assert.equal(book.instructions, "");
assert.equal(listed.instructions, null);
const tooLong = planImport({ scan: scanFolder([{ path: "instructions.md", text: "x".repeat(BOOK_INSTRUCTIONS_MAX_LENGTH + 1) }, { path: "one.md", text: "A scene." }]), roles: {}, plotFile: null });
assert.equal(tooLong.book.instructions, "");
assert.deepEqual(tooLong.skipped, [{ path: "instructions.md", reason: "longer than a book's instructions can be (200,000 characters)" }]);
assert.deepEqual(again.book.scenes, book.scenes);
assert.deepEqual(again.book.characters, book.characters);
assert.deepEqual(again.skipped, []);

// ---- Chapters ----

// A folder per chapter inside the scenes folder: each folder is a heading on
// its first scene, in folder order; files directly in the scenes folder stay
// before the first heading. A numbered name is no title; a kind's name is a kind.
const byChapter = planImport({
  scan: scanFolder([
    { path: "scenes/02 The storm/2. thunder.md", text: "Thunder." },
    { path: "scenes/02 The storm/1. clouds.md", text: "Clouds." },
    { path: "scenes/00 Prologo/old days.md", text: "Old days." },
    { path: "scenes/0. loose.md", text: "Loose." },
    { path: "scenes/01 Chapter 1/harbour.md", text: "---\ncategory: clue\n---\nThe harbour." },
    { path: "scenes/03 Epilogue/end.md", text: "---\nchapter: Years later\n---\nThe end." },
  ]),
  roles: { scenes: "scenes" },
  plotFile: null,
});
const headings = (scenes: typeof byChapter.book.scenes) =>
  scenes.map((s) => [s.title, s.chapterKind ?? null, s.chapterTitle ?? null]);
assert.deepEqual(headings(byChapter.book.scenes), [
  ["loose", null, null],
  ["old days", "prologue", "Prologo"],
  ["harbour", "chapter", null],
  ["clouds", "chapter", "The storm"],
  ["thunder", null, null],
  ["end", "epilogue", "Years later"], // the file's own front matter names the chapter its folder opens
]);
assert.equal(byChapter.book.scenes[2]!.category, "clue");

// The chapter words in the other languages of the table: a word with a number
// is a numbered chapter with no title, a kind's word is that kind and stays
// as the title, whatever its case and accents. A name in none of the
// languages is a chapter with that name as its title, as before.
const worded = planImport({
  scan: scanFolder(
    ["Prólogo", "Capitolo 3", "Kapitel 3", "Chapitre 3", "CAPITULO 12", "Interludio", "Rozdział pierwszy", "Zazpigarren atala", "Atala 3", "Epilog"].map((name, i) => ({
      path: `scenes/${String(i + 1).padStart(2, "0")} ${name}/a.md`,
      text: name,
    })),
  ),
  roles: { scenes: "scenes" },
  plotFile: null,
});
assert.deepEqual(worded.book.scenes.map((s) => [s.chapterKind, s.chapterTitle]), [
  ["prologue", "Prólogo"],
  ["chapter", null],
  ["chapter", null],
  ["chapter", null],
  ["chapter", null],
  ["interlude", "Interludio"],
  ["chapter", "Rozdział pierwszy"],
  ["chapter", "Zazpigarren atala"],
  ["chapter", "Atala 3"],
  ["epilogue", "Epilog"],
]);
// The same words in a scene's front matter.
const wordedMeta = planImport({
  scan: scanFolder([
    { path: "scenes/1.md", text: "---\nchapter: Épilogue\n---\nA." },
    { path: "scenes/2.md", text: "---\nchapter: Hoofdstuk 2\n---\nB." },
  ]),
  roles: { scenes: "scenes" },
  plotFile: null,
});
assert.deepEqual(wordedMeta.book.scenes.map((s) => [s.chapterKind, s.chapterTitle]), [["epilogue", "Épilogue"], ["chapter", null]]);

// Round trip with chapters. An import gives headings on the scenes that open
// a chapter; the API stores them as chapter rows (`chaptersFromHeadings`, the
// function its import runs); the zip writes each chapter in the front matter
// of its first exported scene; and an import of that zip gives the same
// chapters back, with their kinds, titles and scenes.
const chaptered = [
  { title: "loose", chapterKind: null, chapterTitle: null },
  { title: "old days", chapterKind: "prologue" as const, chapterTitle: null },
  { title: "harbour", chapterKind: "chapter" as const, chapterTitle: null },
  { title: "second", chapterKind: null, chapterTitle: null },
  { title: "thunder", chapterKind: "chapter" as const, chapterTitle: "The storm: part 1" },
  { title: "pause", chapterKind: "interlude" as const, chapterTitle: "Intermezzo" },
  { title: "a proposal", chapterKind: null, chapterTitle: null, status: "proposed" as const },
  { title: "end", chapterKind: "epilogue" as const, chapterTitle: "Chapter 9" },
];
const stored = chaptersFromHeadings(
  chaptered.map((s, i) => ({
    id: String(i), bookId: "", content: `Text of ${s.title}.`, summary: null, category: "other" as const, beat: null, outline: false,
    chronologicalOrder: i, status: "accepted" as const, replaces: null, createdAt: "", updatedAt: "",
    ...s,
  })),
  (opener) => `chapter-${opener.id}`,
);
const chapterZip = unzipSync(
  exportBookZip({
    title: "T",
    meta: null,
    characters: [],
    notes: [],
    chapters: stored.chapters.map((c) => ({ ...c, bookId: "", createdAt: "", updatedAt: "" })),
    // Given backwards on purpose: the chapters and the places decide the order, not the list.
    scenes: stored.scenes.map(({ chapterKind: _kind, chapterTitle: _title, ...s }) => s).reverse(),
  }),
);
assert.equal(strFromU8(chapterZip["scenes/2. old days.md"]!), "---\ncategory: other\nchapter: Prologue\nchapter_kind: prologue\n---\nText of old days.");
assert.equal(strFromU8(chapterZip["scenes/3. harbour.md"]!), "---\ncategory: other\nchapter: Chapter 1\n---\nText of harbour.");
assert.equal(strFromU8(chapterZip["scenes/5. thunder.md"]!), "---\ncategory: other\nchapter: The storm: part 1\n---\nText of thunder.");
assert.equal(strFromU8(chapterZip["scenes/4. second.md"]!), "---\ncategory: other\n---\nText of second.");
const chaptersBack = planImport({
  scan: scanFolder(Object.entries(chapterZip).map(([path, data]) => ({ path, text: strFromU8(data) }))),
  roles: { scenes: "scenes" },
  plotFile: null,
});
assert.deepEqual(
  headings(chaptersBack.book.scenes),
  chaptered.filter((s) => s.status !== "proposed").map((s) => [s.title, s.chapterKind, s.chapterTitle]),
);

// A chapter with no scene and a chapter of proposals only are in no export,
// and the zip names the chapters it writes by the numbers of what is printed.
const gappedZip = unzipSync(exportBookZip({ title: "T", meta: null, characters: [], notes: [], ...gapped() }));
assert.deepEqual(Object.keys(gappedZip).filter((path) => path.startsWith("scenes/")).sort(), ["scenes/1. first.md", "scenes/2. last.md"]);
assert.equal(strFromU8(gappedZip["scenes/1. first.md"]!), "---\ncategory: other\nchapter: Chapter 1\n---\nOne.");
assert.equal(strFromU8(gappedZip["scenes/2. last.md"]!), "---\ncategory: other\nchapter: Chapter 2\n---\nTwo.");
// A character with no name is "Unnamed", as in the list (#304); two of them are two files.
const nameless = { id: "", bookId: "", name: "", role: "", description: "Tall.", orderIndex: 0, createdAt: "", updatedAt: "" };
const namelessZip = unzipSync(exportBookZip({ title: "T", meta: null, characters: [nameless, nameless], notes: [], chapters: [], scenes: [] }));
assert.deepEqual(Object.keys(namelessZip).filter((path) => path.startsWith("characters/")).sort(), ["characters/Unnamed (2).md", "characters/Unnamed.md"]);
// ---- A plain folder ----

// A folder with no subfolders is the scenes folder: every file is a scene, in
// the order of the names, and an underscore in front of a name makes a note.
// The files that mean something at the root still do.
const plain = planImport({
  scan: scanFolder([
    { path: "the letter.md", text: "A letter." },
    { path: "2. harbour.md", text: "---\ncategory: clue\n---\nThe harbour." },
    { path: "_ideas.md", text: "Loose ideas." },
    { path: "1. arrival.txt", text: "She arrives." },
    { path: "plot.md", text: "A woman comes home." },
    { path: ".obsidian/workspace.md", text: "hidden" },
    { path: "images/map.png", text: "" },
  ]),
  roles: {},
  plotFile: null,
});
assert.deepEqual(plain.book.scenes.map((s) => [s.title, s.category, s.content]), [
  ["arrival", "other", "She arrives."],
  ["harbour", "clue", "The harbour."],
  ["the letter", "other", "A letter."],
]);
assert.deepEqual(plain.book.notes, [{ title: "ideas", content: "Loose ideas." }]);
assert.equal(plain.book.plot, "A woman comes home.");
// The hidden file is not listed; the image is, as not text.
assert.deepEqual(plain.skipped, [{ path: "images/map.png", reason: "not a text file (.md, .markdown, .txt)" }]);
assert.deepEqual(plain.files, {
  scenes: ["1. arrival.txt", "2. harbour.md", "the letter.md"],
  characters: [],
  notes: [{ name: "_ideas.md", reason: "underscore in front of the name" }],
  plot: "plot.md",
  instructions: null,
});

// With a subfolder it is not a plain folder: a stray file at the root is not a scene.
const notPlain = planImport({
  scan: scanFolder([
    { path: "stray.md", text: "Stray." },
    { path: "scenes/1. one.md", text: "One." },
  ]),
  roles: { scenes: "scenes" },
  plotFile: null,
});
assert.deepEqual(notPlain.book.scenes.map((s) => s.title), ["one"]);
assert.deepEqual(notPlain.skipped, [{ path: "stray.md", reason: "a file at the root, not in a folder" }]);
console.log("\nall assertions passed");

// The owner, 2026-12-15: 21 files picked, 18 imported, and nothing said why. Hidden files are counted and not listed;
// a file that is not text is listed as not imported, with the reason; an empty plot or instructions file is too.
const picked = scanFolder([
  { path: ".DS_Store", text: "" },
  { path: "notes/.DS_Store", text: "" },
  { path: "cover.png", text: "" },
  { path: "scenes/draft.docx", text: "" },
  { path: "plot.md", text: "---\nframework: none\n---\n" },
  { path: "instructions.md", text: "  \n" },
  { path: "scenes/One.md", text: "A scene." },
  { path: "notes/Ideas.md", text: "" },
]);
assert.equal(picked.hidden, 2);
assert.deepEqual(picked.notText, ["cover.png", "scenes/draft.docx"]);
const emptyOnes = planImport({ scan: picked, roles: { scenes: "scenes", notes: "notes" }, plotFile: null });
assert.deepEqual(emptyOnes.skipped, [
  { path: "cover.png", reason: "not a text file (.md, .markdown, .txt)" },
  { path: "scenes/draft.docx", reason: "not a text file (.md, .markdown, .txt)" },
  { path: "instructions.md", reason: "empty: the book's instructions stay as they are" },
  { path: "plot.md", reason: "empty: the book's plot stays as it is" },
]);
assert.equal(emptyOnes.files.plot, "plot.md");
assert.equal(emptyOnes.files.instructions, "instructions.md");
assert.equal(emptyOnes.book.plot, "");
assert.equal(emptyOnes.book.instructions, "");
// An empty note or scene still has its name for a title: it is imported.
assert.deepEqual(emptyOnes.book.notes, [{ title: "Ideas", content: "" }]);
assert.deepEqual(emptyOnes.book.scenes.map((s) => s.title), ["One"]);
