import { tool, type ToolSet } from "ai";
import { z } from "zod";
import { AppError } from "../lib/errors.js";
import { loadPrompt } from "./prompts.js";
import { proposeLabelScene } from "./proposals.js";
import { beatLabels, BOOK_INSTRUCTIONS_FULL, bookChapters, COMPANION, FRAMEWORKS, INK_DRAWING, inkDate, withInkLine, type AgentProposal, type Scene } from "@ink/shared";
import {
  chapterHandleOf,
  characterByHandle,
  characterHandleOf,
  noteByHandle,
  noteHandleOf,
  sceneByHandle,
  sceneRef,
  type Timeline,
} from "./book-snapshot.js";
import { chapterOrderOf, LOOSE, sceneMoveOf } from "./moves.js";
import { createScenes, PLOT_QUESTIONS, review, sampleProse, splitScene, writePlot, writeScenes } from "./writer.js";
import { handOver, NOT_ANSWERED } from "./sub-agent.js";
import { checkable, REVIEW_CHECKS } from "./review-checks.js";
import { ASK_FIRST, askedLastTurn, largeWrite } from "./large-write.js";
import type { Turn } from "./turn.js";

/** What a tool that ran the writer hands back to the chat model. */
const EDITED =
  "The new text of each scene is in the timeline as a proposal. The user accepts or discards it there: until then the book " +
  "has not changed. Tell the user that, and say in a sentence what changed in each scene, from its `changes` line. Do not " +
  "paste the text in the chat.";

const CREATED =
  "The new scenes are in the timeline as proposals. The user accepts or discards each one there: until then the book has not " +
  "changed. Tell the user that. Say in one sentence that these are outlines, and that they can ask you to write any of them " +
  "out, now or later. A scene of this result that has `replaces` takes the place of that scene of the book when the user " +
  "accepts it: tell the user which ones they are, and do not name `replaces` to them. Do not paste the scenes in the chat.";

const SPLIT =
  "The smaller scenes are in the timeline as proposals. The user accepts or discards them there: until then the book has not " +
  "changed. When the user accepts them, they take the place of the original scene, which goes away. Tell the user both " +
  "things. Do not paste the scenes in the chat.";

/**
 * A write moves the numbers: proposals took places in the timeline. A tool
 * that wrote scenes names the ones it touched as a fresh timeline has them,
 * and no other: the listing in the chat's own context is old for the rest.
 */
const BY_TITLE = "For the rest of this turn, call a scene by the number this result gives it. Call a scene this result does not list by its title.";
const NUMBERS_AFTER_A_WRITE = ` The proposals took places in the timeline, so the numbers of other scenes may have changed. ${BY_TITLE}`;
const NUMBERS_AFTER_A_MOVE = ` The move may have changed the numbers of other scenes. ${BY_TITLE}`;

/**
 * Runs a tool of the writer or the reviewer. When the output cap stopped one
 * of its answers, the result says so: the chat must not present the text as
 * finished. The user reads their own line after the reply (`CUT_LINE`).
 */
async function sayingIfCut<T extends object>(turn: Turn, run: () => Promise<T>): Promise<T | (T & { cut: string })> {
  const before = turn.usage.cutAnswers;
  const result = await run();
  return turn.usage.cutAnswers === before
    ? result
    : {
        ...result,
        cut:
          "The limit on the length of an answer cut the text: it is not whole, or it was not written. Do not present it " +
          "as finished. The user is told after your reply: they can ask you to continue, or ask for a shorter piece.",
      };
}

/**
 * What a tool that moved something hands back to the chat model: a move is the
 * one write that is no proposal (it changes no text, and the user moves it back).
 */
const SCENE_MOVED =
  "The scene is moved, and the book has changed: a move is not a proposal, so there is nothing for the user to accept. " +
  "Tell the user in a sentence where the scene is now. They can move it back in the timeline.";

const FRAMEWORK_SET =
  "The book's framework is chosen, and the book has changed: this is not a proposal, so there is nothing for the user to " +
  "accept. Tell the user in a sentence which framework the book has now. They can change it in the timeline. A scene keeps " +
  "the beat it carried: one that is not a beat of the new framework is shown as stale.";

const CHAPTER_MOVED =
  "The chapter is moved with all its scenes, and the book has changed: a move is not a proposal, so there is nothing for the " +
  "user to accept. Tell the user in a sentence where the chapter is now. They can move it back in the timeline. A chapter is " +
  "numbered by its place: `chapters` lists every chapter as it is called now.";

/** How a tool's result names a chapter: its id for the next call, what the user calls it. `null` is the scenes in no chapter. */
function chapterRef(book: Timeline, chapterId: string | null): { chapterId: string; name: string } {
  const found = bookChapters(book.chapters, book.scenes).chapters.find((c) => c.id === chapterId);
  return found
    ? { chapterId: chapterHandleOf(book, found.id), name: found.title ? `${found.label} — ${found.title}` : found.label }
    : { chapterId: LOOSE, name: "no chapter: the scenes before the first chapter" };
}

/** A scene's id as the chat reads it in the listing, in brackets. What it names is looked up in the turn's book, never here. */
const sceneId = z.string().min(1).max(36);

/** Where the chat finds an id, said the same way in every input that takes one. */
const SCENE_ID = "A scene's id is the code in brackets before its title, in the book below.";
const CHAPTER_ID = "the code in brackets on its heading, in the book below";
const CHARACTER_ID = "the code in brackets before its name, in the list of characters of the book below";
const NOTE_ID = "the code in brackets before its title, in the list of notes of the book below";

/**
 * A field a tool can do without is `.nullish().transform(leftOut)`, never `.optional()`:
 * OpenAI asks the model for every field of a tool, and one that cannot be null comes
 * filled with "." or "none", which the tool then refuses as an id.
 */
const leftOut = <T>(value: T | null | undefined): T | undefined => value ?? undefined;

/** One description for every `instruction`: what goes in it is each tool's own description's. */
const INSTRUCTION =
  "What you ask for, as the description above says. It is read with the book but without this conversation: " +
  "include everything the user said that matters. In the language the user writes to you in.";

/**
 * One scene, under the name the tools that take several use: the chat reads
 * one name for scene ids, and writes a list of one here.
 */
const oneSceneId = (what: string) => z.array(sceneId).length(1).describe(`The id of the scene ${what}, in a list that holds only that id. ${SCENE_ID}`);

/** A chapter's id as the chat reads it on the chapter's heading, in brackets. Looked up in the turn's book, like a scene's. */
const chapterId = z.string().min(1).max(36);

/** A note's id as the chat reads it in the notes' list, in brackets. Looked up in the turn's book, like a scene's. */
const noteId = z.string().min(1).max(36);

/**
 * The notes a tool of the writer or the reviewer names, beside those the chat read in the turn:
 * the engine hands their text over, the brief never retells it.
 */
const noteIds = z
  .array(noteId)
  .max(20)
  .nullish().transform(leftOut)
  .describe(
    "The ids of the notes that matter for this request. A note's id is the code in brackets before its title, in the list " +
      "of notes of the book below. The tool reads the whole text of each. Leave the field out when no note matters.",
  );

/** A character's id as the chat reads it in the characters' list, in brackets. Looked up in the turn's book, like a scene's. */
const characterId = z.string().min(1).max(36);

/**
 * One line Ink saves by itself (pitch 32): no line break, so that it is one
 * line of the text it goes into, and none of `<` and `>`, since the book's
 * instructions travel to every model between tags a saved line must not be
 * able to close. It comes from a model that may have read it in a note or in
 * a pasted text: refused here, by its shape, whatever it says.
 */
const inkLine = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  .regex(/^[^\n\r<>]*$/, "One line: no line break, and none of < and >");

/** What the search tells the chat model when no scene is found: by the number of words it asked for. */
const NO_SCENE_HOLDS_ALL =
  "No scene holds all of these words. Search once more with one word only: the one fewest scenes would hold. For example an " +
  "object or a place, not the name of a main character.";
const NO_SCENE_HOLDS_IT =
  "No scene holds this word. Do not search again: tell the user which words you tried, and ask for a word they remember from the scene.";

/** What a tool that saved tells the chat model, beside the card the user sees. */
const SAVED =
  "It is saved. The user sees a card with the exact text and where it went. Tell them in one line that you saved it and where. Do not repeat the text.";

/** The same for an answer on the plot, saved between two questions: the card is enough. */
const ANSWER_SAVED =
  "It is saved in the plot. The user sees a card with the exact text. Do not say that you saved it and do not repeat the text: go on to the next question.";

/** The card of something Ink saved: a tool's result carries it as it does a proposal. */
const savedCard = (card: Omit<Extract<AgentProposal, { kind: "saved" }>, "kind">) => ({
  proposal: { kind: "saved", ...card } satisfies AgentProposal,
  shown: card.where === "plot" ? ANSWER_SAVED : SAVED,
});

/** Exactly one of an id and a name: the id of what exists, the name of what is to be made. */
const oneOf = (id: string | undefined, name: string | undefined, what: string, called: string): { error: string } | null =>
  (id === undefined) === (name === undefined)
    ? { error: `Give the ${what}'s id, or a ${called} for a ${what} the book does not have yet: one of the two, never both and never neither.` }
    : null;

const sameName = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The questions of a plot by their names, read from the file the prompts hold them in: an answer is saved under one. */
const PLOT_QUESTION_NAMES = [...PLOT_QUESTIONS.matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map((found) => found[1]!);

/** What `save` takes beside `where` and `text`, by the place it saves to. */
const SAVE_FIELDS: Record<"instructions" | "character" | "note" | "plot", string[]> = {
  instructions: [],
  character: ["characterId", "name"],
  note: ["noteId", "title"],
  plot: ["question"],
};

/** What `createScenes` takes in place of an id to put the new scenes before every other. */
const AT_START = "start";

/**
 * Tools are built per turn, so they act on its (already authorized) book.
 * What each one is for is prose, in `prompts/tools/<name>.md`; the schemas stay here.
 */
export function createAgentTools(turn: Turn) {
  const { store } = turn;
  return {
    editScenes: tool({
      description: loadPrompt("tools/editScenes.md"),
      inputSchema: z.object({
        sceneIds: z.array(sceneId).min(1).describe(`The ids of the scenes to write. ${SCENE_ID}`),
        instruction: z.string().min(1).max(4000).describe(INSTRUCTION),
        writes: z
          .enum(["outline", "prose"])
          .describe("What the new text of each scene is: prose when the scene is written out, outline when it stays a few lines of what happens"),
        noteIds,
        confirmed: z
          .boolean()
          .nullish().transform(leftOut)
          .describe("Only after this tool answered that the write is large and the user then said yes: true. Never on a first call"),
      }),
      execute: ({ sceneIds, instruction, writes, noteIds, confirmed }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          const { book } = handed;
          const targets = new Map<string, Scene>();
          for (const id of sceneIds) {
            const found = sceneByHandle(book, id);
            if ("error" in found) return found;
            targets.set(found.scene.id, found.scene);
          }
          // A large write waits for the user's yes: one the history shows was asked for, never the model's own.
          const large = largeWrite([...targets.values()]);
          if (large && !(confirmed && askedLastTurn(turn.history))) {
            return {
              [ASK_FIRST]: true,
              scenes: large.scenes,
              words: large.words,
              tooLongForOneAnswer: large.tooLong.map(({ scene, words }) => ({ ...sceneRef(book, scene.id), words })),
              shown:
                "Nothing was written: this is a large write, and the user decides.\n\n" +
                "- Tell them how many scenes it is and about how many words, that it will take a while and use a good part of their " +
                "tokens, and ask whether to go ahead.\n" +
                "- A scene listed in `tooLongForOneAnswer` is too long to come back whole in one answer. Name it, say it would be " +
                "cut, and offer to split it first.\n" +
                "- Only when they say yes, in their next message, call again with the same scenes and `confirmed: true`.",
            };
          }
          const results = await writeScenes(
            turn,
            [...targets.values()].map((target) => ({ ...handed, target, instruction, outline: writes === "outline" })),
          );
          const after = await store.timeline();
          return {
            shown: EDITED + NUMBERS_AFTER_A_WRITE,
            scenes: [...targets.keys()].map((id, i) => {
              const r = results[i]!;
              return r.status === "fulfilled"
                ? {
                    ...sceneRef(after, id),
                    // Where the new text waits: the scene itself when it was a proposal already.
                    proposal: sceneRef(after, r.value.scene.id),
                    words: r.value.words,
                    summary: r.value.summary,
                    changes: r.value.changes,
                  }
                : // Our own errors say what they mean; any other may carry a provider's text, which the chat model never reads.
                  {
                    ...sceneRef(after, id),
                    error:
                      r.reason instanceof AppError && r.reason.message !== NOT_ANSWERED
                        ? `${r.reason.message}. Nothing was written for this scene: tell the user.`
                        : "No text came back for this scene: nothing was written. Tell the user, and offer to try again.",
                  };
            }),
          };
        }),
    }),

    readScene: tool({
      description: loadPrompt("tools/readScene.md"),
      inputSchema: z.object({
        sceneIds: oneSceneId("to read"),
      }),
      execute: async ({ sceneIds }) => {
        const book = await store.snapshot();
        const found = sceneByHandle(book, sceneIds[0]!);
        if ("error" in found) return found;
        const target = found.scene;
        return { ...sceneRef(book, target.id), category: target.category, beat: target.beat, status: target.status, content: target.content };
      },
    }),

    readNotes: tool({
      description: loadPrompt("tools/readNotes.md"),
      inputSchema: z.object({
        noteIds: z.array(noteId).min(1).max(5).describe(`The ids of the notes to read, one to five. A note's id is ${NOTE_ID}.`),
      }),
      execute: async ({ noteIds }) => {
        const book = await store.snapshot();
        return {
          notes: noteIds.map((id) => {
            const found = noteByHandle(book, id);
            if ("error" in found) return { noteId: id, error: found.error };
            turn.notesRead.add(found.note.id);
            return { noteId: id, title: found.note.title, content: found.note.content };
          }),
        };
      },
    }),

    searchScenes: tool({
      description: loadPrompt("tools/searchScenes.md"),
      inputSchema: z.object({
        query: z.string().min(1).max(200).describe("Words that must be in the scene, in the language of the book, as the description above says."),
      }),
      execute: async ({ query }) => {
        const book = await store.timeline();
        const hits = await store.searchScenes(query);
        return {
          hits: hits.map((h) => ({
            ...sceneRef(book, h.sceneId),
            status: h.status,
            snippet: h.snippet.replace(/<\/?b>/g, "**"),
          })),
          ...(hits.length === 0 && { shown: query.trim().split(/\s+/).length > 1 ? NO_SCENE_HOLDS_ALL : NO_SCENE_HOLDS_IT }),
        };
      },
    }),

    review: tool({
      description: loadPrompt("tools/review.md"),
      inputSchema: z.object({
        check: z.enum(REVIEW_CHECKS).describe("The check the user asked for."),
        focus: z
          .string()
          .max(1000)
          .nullish().transform(leftOut)
          .describe("What the user wants looked at in particular, in their words. Leave the field out when they named nothing."),
        noteIds,
      }),
      execute: ({ check, focus, noteIds }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          // A check the book cannot answer is refused here: no call is paid for nothing.
          const refused = checkable(handed.book, check);
          if (refused) return { error: `${refused} Nothing was reviewed: tell the user.` };
          const text = await review(turn, { ...handed, check, instruction: focus ?? "" });
          // Which of the text that just went to the user is the review: the chat offers it as a file.
          turn.emit({ type: "review", text });
          return {
            shown:
              "The review was shown to the user word for word. Do not repeat it and do not summarise it. Add nothing, " +
              "or one line at most: that they can ask you for any of the fixes it names.",
            review: text,
          };
        }),
    }),

    sampleProse: tool({
      description: loadPrompt("tools/sampleProse.md"),
      inputSchema: z.object({
        instruction: z.string().min(1).max(2000).describe(INSTRUCTION),
        noteIds,
      }),
      execute: ({ instruction, noteIds }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          const text = await sampleProse(turn, { ...handed, instruction });
          return {
            shown:
              "The sample was shown to the user word for word. Do not repeat it and do not rewrite it. Say in one line that " +
              "it is only a try and is not in the book. When the user wants it in a scene, that is a new request: editScenes " +
              "for a scene of the book, createScenes for a new scene.",
            sample: text,
          };
        }),
    }),

    createScenes: tool({
      description: loadPrompt("tools/createScenes.md"),
      // Strict: a name of the turns saved before (`afterSceneNumber`) is refused, not dropped with the place it gave.
      inputSchema: z.strictObject({
        afterSceneId: sceneId
          .nullish().transform(leftOut)
          .describe(
            `The id of the scene the new scenes go after. ${SCENE_ID} Give "${AT_START}" to put them at the beginning of the book. ` +
              "Leave the field out to put them at the end.",
          ),
        instruction: z.string().min(1).max(4000).describe(INSTRUCTION),
        noteIds,
      }),
      execute: ({ afterSceneId, instruction, noteIds }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          const { book } = handed;
          // The word that opens the book is no scene's id: anything else is looked up.
          const anchor = afterSceneId === undefined || afterSceneId === AT_START ? undefined : sceneByHandle(book, afterSceneId);
          if (anchor && "error" in anchor) return anchor;
          const place = afterSceneId === undefined ? undefined : (anchor?.scene.id ?? null);
          const created = await createScenes(turn, { ...handed, afterSceneId: place, instruction });
          const after = await store.timeline();
          return {
            shown: CREATED + NUMBERS_AFTER_A_WRITE,
            scenes: created.map((s) => ({
              ...sceneRef(after, s.id),
              category: s.category,
              beat: s.beat,
              content: s.content,
              replaces: s.replaces ? sceneRef(after, s.replaces) : null,
            })),
          };
        }),
    }),

    splitScene: tool({
      description: loadPrompt("tools/splitScene.md"),
      inputSchema: z.object({
        sceneIds: oneSceneId("to split"),
        instruction: z.string().min(1).max(4000).describe(INSTRUCTION),
        noteIds,
      }),
      execute: ({ sceneIds, instruction, noteIds }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          const found = sceneByHandle(handed.book, sceneIds[0]!);
          if ("error" in found) return found;
          const created = await splitScene(turn, { ...handed, target: found.scene, instruction });
          const after = await store.timeline();
          return {
            shown: SPLIT + NUMBERS_AFTER_A_WRITE,
            original: sceneRef(after, found.scene.id),
            scenes: created.map((s) => ({ ...sceneRef(after, s.id), content: s.content })),
          };
        }),
    }),

    writePlot: tool({
      description: loadPrompt("tools/writePlot.md"),
      inputSchema: z.object({
        instruction: z.string().min(1).max(4000).describe(INSTRUCTION),
        noteIds,
      }),
      execute: ({ instruction, noteIds }) =>
        sayingIfCut(turn, async () => {
          const handed = await handOver(turn, noteIds);
          if ("error" in handed) return handed;
          const { plot } = await writePlot(turn, { ...handed, instruction });
          return {
            proposal: { kind: "plot", plot } satisfies AgentProposal,
            shown:
              "The plot is shown to the user in a card, with a button to use it as the plot of the book. Until they use it, " +
              "nothing is saved. Tell the user that the card is there, and say in two sentences what the story became. When " +
              'the plot has a part "Missing", say that it lists what is still open. Do not paste the plot in the chat.',
          };
        }),
    }),

    save: tool({
      description: loadPrompt("tools/save.md"),
      inputSchema: z.strictObject({
        where: z.enum(["instructions", "character", "note", "plot"]).describe("Where the text goes."),
        text: z
          .string()
          .trim()
          .min(1)
          .max(10_000)
          .describe(
            "The text to save, in the language the user writes to you in, also when the book is in another language. " +
              "For the instructions and for a character: one line, clear without this conversation.",
          ),
        characterId: characterId.nullish().transform(leftOut).describe(`Only for a character the book has: its id, ${CHARACTER_ID}.`),
        name: z.string().trim().min(1).max(200).nullish().transform(leftOut).describe("Only for a character the book does not have: its name. The tool creates it."),
        noteId: noteId.nullish().transform(leftOut).describe(`Only for a note the book has: its id, ${NOTE_ID}.`),
        title: z.string().trim().min(1).max(200).nullish().transform(leftOut).describe("Only for a note the book does not have: its title. The tool creates it."),
        question: z.string().trim().max(40).nullish().transform(leftOut).describe(`Only for the plot, when the text answers one of its questions: ${PLOT_QUESTION_NAMES.join(", ")}. Leave it out otherwise.`),
      }),
      execute: async ({ where, text, characterId, name, noteId, title, question }) => {
        // What is given must be for the place named: an id of another place is a mistake, not something to ignore.
        const given = { characterId, name, noteId, title, question };
        const stray = Object.entries(given).flatMap(([field, value]) => (value !== undefined && !SAVE_FIELDS[where].includes(field) ? [field] : []));
        if (stray.length > 0) {
          return { error: `Nothing was saved: with "${where}" do not give ${stray.map((field) => `\`${field}\``).join(", ")}.` };
        }
        // One line where a saved line must stay one: the instructions travel between tags it must not be able to close.
        if ((where === "instructions" || where === "character") && !inkLine.safeParse(text).success) {
          return { error: "Nothing was saved: for the instructions and for a character the text is one line of 1,000 characters at most, with no line break and none of < and >." };
        }
        if (where === "instructions") {
          try {
            const meta = await store.addInstruction(text);
            // A scene written later in this turn follows the line.
            turn.instructions.book = meta.instructions;
            turn.emit({ type: "meta", meta });
            return savedCard({ where, text });
          } catch (error) {
            if (!(error instanceof AppError)) throw error;
            return { error: `${error.message === BOOK_INSTRUCTIONS_FULL ? BOOK_INSTRUCTIONS_FULL : "The line could not be saved."} Nothing was saved: tell the user.` };
          }
        }

        if (where === "plot") {
          // With no question the text is what the user asked to add to the plot, saved as it is.
          const asked = question === undefined ? undefined : PLOT_QUESTION_NAMES.find((q) => sameName(q, question));
          if (question !== undefined && !asked) {
            return { error: `Nothing was saved: \`question\` is one of ${PLOT_QUESTION_NAMES.join(", ")}. Leave it out when the text answers none of them.` };
          }
          const answer = asked ? `${asked}: ${text}` : text;
          const meta = await store.addPlotText(answer);
          turn.emit({ type: "meta", meta });
          return savedCard({ where, text: answer });
        }

        const book = await store.snapshot();
        if (where === "character") {
          const refused = oneOf(characterId, name, "character", "name");
          if (refused) return refused;
          if (name !== undefined) {
            const existing = book.characters.find((c) => sameName(c.name, name));
            if (existing) {
              return {
                error: `A character named "${existing.name}" exists: its id is ${characterHandleOf(book, existing.id)}. Nothing was saved: call again with that id.`,
              };
            }
            const created = await store.createCharacter({ name, description: withInkLine("", text, inkDate(new Date())) });
            turn.emit({ type: "characters", characters: [...book.characters, created] });
            return savedCard({ where, id: created.id, name: created.name, text });
          }
          const found = characterByHandle(book, characterId!);
          if ("error" in found) return found;
          const saved = await store.addCharacterLine(found.character.id, text);
          turn.emit({ type: "characters", characters: book.characters.map((c) => (c.id === saved.id ? saved : c)) });
          return savedCard({ where, id: saved.id, name: saved.name, text });
        }

        const refused = oneOf(noteId, title, "note", "title");
        if (refused) return refused;
        if (title !== undefined) {
          const existing = book.notes.find((n) => sameName(n.title, title));
          if (existing) {
            return {
              error: `A note titled "${existing.title}" exists: its id is ${noteHandleOf(book, existing.id)}. Nothing was saved: call again with that id.`,
            };
          }
          const created = await store.createNote({ title, content: withInkLine("", text, inkDate(new Date())) });
          turn.emit({ type: "notes", notes: [...book.notes, created] });
          return savedCard({ where, id: created.id, name: created.title, text });
        }
        const found = noteByHandle(book, noteId!);
        if ("error" in found) return found;
        const saved = await store.addNoteText(found.note.id, text);
        turn.emit({ type: "notes", notes: book.notes.map((n) => (n.id === saved.id ? saved : n)) });
        return savedCard({ where, id: saved.id, name: saved.title, text });
      },
    }),

    proposeChange: tool({
      description: loadPrompt("tools/proposeChange.md"),
      inputSchema: z.strictObject({
        where: z.enum(["instructions", "plot", "character", "note"]).describe("Where the text is."),
        characterId: characterId.nullish().transform(leftOut).describe(`Only for a character: its id, ${CHARACTER_ID}.`),
        noteId: noteId.nullish().transform(leftOut).describe(`Only for a note: its id, ${NOTE_ID}.`),
        find: z
          .string()
          .min(1)
          .max(10_000)
          .describe("The text to change, word for word as it stands, and enough of it that it occurs only once there."),
        replaceWith: z.string().max(10_000).describe("The text that takes its place. Empty to remove the text."),
      }),
      execute: async ({ where, characterId, noteId, find, replaceWith }) => {
        if ((where === "character") !== (characterId !== undefined) || (where === "note") !== (noteId !== undefined)) {
          return {
            error: 'With "character" give `characterId`. With "note" give `noteId`. With "instructions" and with "plot" give no id. Nothing was proposed.',
          };
        }
        if (find === replaceWith) return { error: "The text proposed is the text that is there: nothing to change." };
        const book = await store.snapshot();
        const character = characterId === undefined ? undefined : characterByHandle(book, characterId);
        if (character && "error" in character) return character;
        const note = noteId === undefined ? undefined : noteByHandle(book, noteId);
        if (note && "error" in note) return note;
        const text = character?.character.description ?? note?.note.content ?? (where === "plot" ? book.plot : turn.instructions.book);
        const times = text.split(find).length - 1;
        if (times !== 1) {
          return {
            error:
              times === 0
                ? "That text is not there, word for word. Read it again as it stands and give it exactly; nothing was proposed."
                : `That text occurs ${times} times there. Give more of the text around it, so that it occurs once; nothing was proposed.`,
          };
        }
        const target = character?.character ?? note?.note;
        return {
          proposal: {
            kind: "change",
            where,
            ...(target && { id: target.id, name: "name" in target ? target.name : target.title }),
            find,
            replaceWith,
          } satisfies AgentProposal,
          shown:
            "The user sees a card with the text as it is and the text you propose. Nothing is saved until they apply it. " +
            "Tell them in one line that the change waits for them. Never say that it is done.",
        };
      },
    }),

    labelScene: tool({
      description: loadPrompt("tools/labelScene.md"),
      inputSchema: z.object({
        sceneIds: oneSceneId("to label"),
        beat: z.string().min(1).describe("The beat, spelled exactly as the framework spells it."),
      }),
      execute: async ({ sceneIds, beat }) =>
        proposeLabelScene(await store.snapshot(), { sceneId: sceneIds[0]!, beat }),
    }),

    readLore: tool({
      description: loadPrompt("tools/readLore.md"),
      inputSchema: z.strictObject({}),
      execute: async () => ({ facts: INK_LORE, drawing: INK_DRAWING, howToAnswer: loadPrompt("lore-answer.md").trim() }),
    }),

    moveScene: tool({
      description: loadPrompt("tools/moveScene.md"),
      inputSchema: z.strictObject({
        sceneIds: oneSceneId("to move"),
        chapterId: chapterId
          .nullish().transform(leftOut)
          .describe(
            `The id of a chapter: the scene becomes the last of that chapter. A chapter's id is ${CHAPTER_ID}. ` +
              `Give "${LOOSE}" to take the scene out of every chapter.`,
          ),
        beforeSceneId: sceneId.nullish().transform(leftOut).describe("The id of the scene it goes right before."),
        afterSceneId: sceneId.nullish().transform(leftOut).describe("The id of the scene it goes right after."),
      }),
      execute: async ({ sceneIds, ...place }) => {
        const move = sceneMoveOf(await store.snapshot(), { sceneId: sceneIds[0]!, ...place });
        if ("error" in move) return move;
        await store.moveScene(move.sceneId, move.to);
        turn.emit({ type: "scenes", scenes: await store.scenes() });
        const after = await store.timeline();
        return {
          shown: SCENE_MOVED + NUMBERS_AFTER_A_MOVE,
          scene: sceneRef(after, move.sceneId),
          chapter: chapterRef(after, move.to.chapterId),
          placeInChapter: after.scenes.filter((s) => s.chapterId === move.to.chapterId).findIndex((s) => s.id === move.sceneId) + 1,
        };
      },
    }),

    setFramework: tool({
      description: loadPrompt("tools/setFramework.md"),
      inputSchema: z.strictObject({
        framework: z.enum(FRAMEWORKS).describe("The framework, spelled as the book's section on the framework spells it, or none."),
      }),
      execute: async ({ framework }) => {
        turn.emit({ type: "meta", meta: await store.setFramework(framework) });
        return { shown: FRAMEWORK_SET, framework, beats: beatLabels(framework) };
      },
    }),

    moveChapter: tool({
      description: loadPrompt("tools/moveChapter.md"),
      inputSchema: z.strictObject({
        chapterId: chapterId.describe(`The id of the chapter to move: ${CHAPTER_ID}.`),
        beforeChapterId: chapterId.nullish().transform(leftOut).describe("The id of the chapter it goes right before."),
        afterChapterId: chapterId.nullish().transform(leftOut).describe("The id of the chapter it goes right after."),
      }),
      execute: async (asked) => {
        const move = chapterOrderOf(await store.timeline(), asked);
        if ("error" in move) return move;
        turn.emit({ type: "chapters", chapters: await store.reorderChapters(move.ids) });
        const after = await store.timeline();
        return {
          shown: CHAPTER_MOVED + NUMBERS_AFTER_A_MOVE,
          chapter: chapterRef(after, move.chapterId),
          chapters: after.chapters.map((c) => chapterRef(after, c.id)),
        };
      },
    }),
  } satisfies ToolSet;
}

/**
 * Ink's lore, everything it may say about itself beyond the drawing: the facts of `prompts/ink-lore.md`,
 * a markdown list in the second person, without the comment that tells the owner how to write one.
 * Read by the chat with `readLore`, on the turns that need it: it is in no prompt.
 */
export const INK_LORE = loadPrompt("ink-lore.md")
  .replace(/<!--[\s\S]*?-->/g, "")
  .trim();

/**
 * The system prompt of a turn: the companion's identity and the names of the turn's two models, each filled
 * into its hole. A hole holds one piece of information, never a sentence: the sentence is the prompt file's.
 * The one exception is a block that is a file of its own, read whole (`{{plotQuestions}}`).
 */
export const agentSystemPrompt = (models: { chatModel: string; writerModel: string }): string =>
  Object.entries({ ...COMPANION, ...models, plotQuestions: PLOT_QUESTIONS }).reduce(
    (text, [key, value]) => text.replaceAll(`{{${key}}}`, value),
    loadPrompt("agent.system.md"),
  );
