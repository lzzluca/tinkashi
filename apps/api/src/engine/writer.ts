import { BudgetEndedError } from "../lib/llm-budget.js";
import { wordCount } from "../lib/words.js";
import {
  SCENE_CATEGORIES,
  beatLabels,
  type Scene,
  type SceneCategory,
  type SceneProposalInput,
} from "@ink/shared";
import { WRITER_CONCURRENCY } from "./llm.js";
import { ask, askBriefly, askStreaming, type HandOver, type SubAgentCall } from "./sub-agent.js";
import type { Turn } from "./turn.js";
import {
  charactersSection,
  notesHandedOver,
  plotSection,
  resolveBeat,
  sceneIndex,
} from "./book-snapshot.js";
import { readsText, REVIEW_CHECKS, type ReviewCheck } from "./review-checks.js";
import { structuralFacts } from "./structural-review.js";
import { withInstructions } from "./instructions.js";
import { loadPrompt } from "./prompts.js";

// ============================================================
// The writer — the sub-agent that produces narrative.
//
// One prompt, always the same, with the holes filled by code: the book, the
// scene, the scenes around it, what the user and the chat said, and the
// instruction the chat wrote. It returns the scene's new content and nothing
// else. The chat never writes prose itself (docs/product/agent.md, "Roles").
// ============================================================

const WRITER_SYSTEM_PROMPT = loadPrompt("writer.system.md");
/** The questions a plot answers: one file, read whole by the chat and by the reviewer. */
export const PLOT_QUESTIONS = loadPrompt("plot-questions.md");
const REVIEWER_SYSTEM_PROMPT = loadPrompt("reviewer.system.md");
/** What each check of a review asks of the reviewer: a file of its own, read after the book. */
const REVIEWER_CHECKS = Object.fromEntries(
  REVIEW_CHECKS.map((check) => [check, loadPrompt(`reviewer-checks/${check}.md`).replace("{{plotQuestions}}", PLOT_QUESTIONS)]),
) as Record<ReviewCheck, string>;
const SUMMARY_SYSTEM_PROMPT = loadPrompt("summary.system.md");
const SAMPLE_SYSTEM_PROMPT = loadPrompt("sample.system.md");
const CLOSING_LINES_SYSTEM_PROMPT = loadPrompt("closing-lines.system.md");
// What a tool asks of the writer, before the chat's own instruction.
const CREATE_SCENES_TASK = loadPrompt("writer-tasks/createScenes.md");
const SPLIT_SCENE_TASK = loadPrompt("writer-tasks/splitScene.md");
const WRITE_PLOT_TASK = loadPrompt("writer-tasks/writePlot.md");

/**
 * The writer closes a scene with two lines: what happens in it, kept as the
 * scene's summary and shown in the index of the book, and what it did, for
 * the chat (which never sees the prose). The markers and what follows them
 * are cut from the content on save.
 */
const SUMMARY_MARK = "\n## Summary";
const CHANGES_MARK = "\n## Changes";
const SUMMARY_FORMAT = loadPrompt("writer-tasks/summary.format.md");
export interface WriteRequest extends HandOver {
  /** The scene to produce new content for. A proposal is edited in place. */
  target: Scene;
  instruction: string;
  /** Whether the new text is an outline or prose, as the chat asked for it. */
  outline: boolean;
}

export interface WriteResult {
  /** The proposal holding the new content (the target itself, for a proposal). */
  scene: Scene;
  words: number;
  /** The writer's one line on what happens in the scene, kept as its summary. */
  summary: string;
  /** The writer's one line on what it did to the text, for the chat to pass on. */
  changes: string;
}

/**
 * Produces new content for one scene as a proposal in the timeline. The
 * proposal is created empty first, so the user sees where it lands and
 * watches the text arrive; it is saved whole when the writer is done.
 */
export async function writeScene(turn: Turn, { target, instruction, outline, ...hand }: WriteRequest): Promise<WriteResult> {
  const { store, emit } = turn;

  // Editing a proposal changes the proposal; editing a scene of the book
  // proposes a replacement for it.
  const proposal =
    target.status === "proposed"
      ? target
      : (await store.proposeScenes([{ replaces: target.id, title: target.title, content: "", outline }]))[0]!;
  emit({ type: "scenes", scenes: await store.scenes() });

  try {
    let shown = 0;
    const { text, cut } = await askStreaming(
      turn,
      {
        model: turn.llm.writer,
        system: withInstructions(`${WRITER_SYSTEM_PROMPT}\n\n${writerContext(hand, target)}`, turn.instructions),
        user: `Apply this instruction to the scene, and only to it:\n${instruction}\n\n${SUMMARY_FORMAT}`,
      },
      (soFar) => {
        // The summary is for the chat, not the scene: hold back the marker,
        // what follows it, and a tail that could still turn out to be it.
        const mark = soFar.indexOf(SUMMARY_MARK);
        const visible = mark === -1 ? Math.max(shown, soFar.length - SUMMARY_MARK.length) : mark;
        if (visible > shown) {
          emit({ type: "scene_delta", sceneId: proposal.id, text: soFar.slice(shown, visible) });
          shown = visible;
        }
      },
    );
    const own = splitSummary(text);
    const { title, content } = splitTitle(own.body, target.title);
    // A cut scene has no closing lines by nature, and a summary of half a scene would mislead.
    const { summary, changes } =
      cut || (own.summary && own.changes) ? own : await closingLines(turn, { before: target.content, content, instruction }, own);
    const saved = await store.writeProposal(proposal.id, { title, content, summary: summary || null, outline });
    emit({ type: "scenes", scenes: await store.scenes() });
    return { scene: saved, words: wordCount(content), summary, changes };
  } catch (err) {
    // A failed or stopped write leaves no empty proposal behind. Only a proposal:
    // accepted meanwhile, it is a scene of the book and is the user's.
    if (proposal.id !== target.id) {
      await store.deleteProposal(proposal.id);
      emit({ type: "scenes", scenes: await store.scenes() });
    }
    throw err;
  }
}

/**
 * The two lines the writer closes a scene with, asked on their own when it
 * left them out: it does about one scene in five, whatever the wording of the
 * request (measured on DeepSeek V4.1 Flash, GitHub issue #24, 24-eval-stability/01).
 * What the writer did write is kept. This call failing costs the lines, never
 * the scene: the summary job gives the scene one on a later turn.
 */
async function closingLines(
  turn: Turn,
  scene: { before: string; content: string; instruction: string },
  own: { summary: string; changes: string },
): Promise<{ summary: string; changes: string }> {
  try {
    const text = await askBriefly(turn, {
      system: CLOSING_LINES_SYSTEM_PROMPT,
      prompt: `# The instruction\n${scene.instruction}\n\n# The scene as it was\n${scene.before || "(empty)"}\n\n# The scene now\n${scene.content}`,
      // Two sentences, but a reasoning model thinks inside this budget too.
      maxOutputTokens: 2048,
    });
    const line = (name: string) => new RegExp(`^${name}:[ \\t]*(.+)$`, "im").exec(text)?.[1]?.trim() ?? "";
    return { summary: own.summary || line("Summary"), changes: own.changes || line("Changes") };
  } catch (error) {
    // A budget that ended or a Stop ends the turn by itself, on its own line.
    if (!(error instanceof BudgetEndedError) && !turn.signal.aborted) turn.failed(error);
    return own;
  }
}

/** Runs writes with a few in flight at a time; the order of results is kept. */
export async function writeScenes(
  turn: Turn,
  requests: WriteRequest[],
): Promise<PromiseSettledResult<WriteResult>[]> {
  const results = await mapWithConcurrency(requests, (req) =>
    writeScene(turn, req).then(
      (value) => ({ status: "fulfilled", value }) as const,
      (reason: unknown) => ({ status: "rejected", reason }) as const,
    ),
  );
  turn.usage.scenesLeftOut += results.filter((r) => r.status === "rejected" && r.reason instanceof BudgetEndedError).length;
  return results;
}

/**
 * Gives each scene a summary, saved for good: prose written outside the
 * writer — imported, typed, edited by hand — so the index says what happens
 * in it. Returns the scenes with their summaries filled in.
 */
export async function summarizeScenes(turn: Turn, scenes: Scene[]): Promise<Scene[]> {
  const summarize = async (s: Scene): Promise<Scene> => {
    const answer = await askBriefly(turn, {
      system: SUMMARY_SYSTEM_PROMPT,
      prompt: `# ${s.title || "Untitled"}\n\n${s.content}`,
      // One sentence, but a reasoning model thinks inside this budget too.
      maxOutputTokens: 1024,
    });
    const summary = answer.trim();
    // A cut sentence would mislead the index: better none, and another try next turn.
    return summary ? turn.store.saveSummary(s.id, summary) : s;
  };
  return mapWithConcurrency(scenes, summarize);
}

/** Runs `fn` over `items` with a few in flight at a time; the order of results is kept. */
async function mapWithConcurrency<T, R>(items: T[], fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(WRITER_CONCURRENCY, items.length) }, worker));
  return results;
}

/** The content before the summary marker, and the two sentences after it. */
function splitSummary(text: string): { body: string; summary: string; changes: string } {
  const at = text.indexOf(SUMMARY_MARK);
  if (at === -1) return { body: text, summary: "", changes: "" };
  const tail = text.slice(at + SUMMARY_MARK.length);
  const changesAt = tail.indexOf(CHANGES_MARK);
  return {
    body: text.slice(0, at),
    summary: (changesAt === -1 ? tail : tail.slice(0, changesAt)).trim(),
    changes: changesAt === -1 ? "" : tail.slice(changesAt + CHANGES_MARK.length).trim(),
  };
}

/**
 * The writer returns the title on a first line starting with "# " when it
 * changes it (a translation does), then the content. No such line: the
 * title stays.
 */
function splitTitle(text: string, fallbackTitle: string): { title: string; content: string } {
  const match = /^#\s+(.+)\n+/.exec(text);
  if (!match) return { title: fallbackTitle, content: text.trim() };
  return { title: match[1]!.trim(), content: text.slice(match[0].length).trim() };
}

/**
 * What the writer sees: plot, the notes (voice and style live
 * there), the characters, the scene before and after the target in the
 * book, and the target itself. Not the whole book — the chat is the one
 * choosing; today it chooses the neighbours.
 */
function writerContext({ book, notes }: HandOver, target: Scene): string {
  const accepted = book.scenes.filter((s) => s.status === "accepted");

  // For a proposal, the neighbours are those of the scene it replaces.
  const anchorId = target.replaces ?? target.id;
  const at = accepted.findIndex((s) => s.id === anchorId);
  const before = at > 0 ? accepted[at - 1] : undefined;
  const after = at >= 0 && at < accepted.length - 1 ? accepted[at + 1] : undefined;

  const describe = (s: Scene | undefined, label: string) =>
    s
      ? `## ${label}: "${s.title || "Untitled"}" [${s.category}]\n${s.content.trim() || "(empty)"}`
      : `## ${label}\n(none)`;

  return [
    `# The novel`,
    plotSection(book),
    notesHandedOver(notes),
    charactersSection(book),
    describe(before, "The scene before"),
    describe(after, "The scene after"),
    `# The scene you are working on\n## "${target.title || "Untitled"}" [${target.category}]\n${target.content.trim() || "(empty: there is only the title)"}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

// ---- Outlines: new scenes, and the scenes a scene splits into ------------

/** A scene the writer outlined, as parsed from its `## Title` sections. */
interface Section {
  title: string;
  content: string;
  category: SceneCategory | null;
  beat: string | null;
  /** The number, in the listing, of the existing scene this one stands in for. */
  replaces: number | null;
}

const SECTIONS_FORMAT = loadPrompt("writer-tasks/sections.format.md").replace("{{categories}}", () => SCENE_CATEGORIES.join(", "));

/**
 * "## Title" sections into scenes, the way the importer reads a file with
 * one entity per heading. A category it does not know becomes "other"; a
 * beat is kept as written and resolved by the caller.
 */
export function parseSections(text: string): Section[] {
  const sections: Section[] = [];
  const parts = text.split(/^##\s+/m).slice(1);
  for (const part of parts) {
    const [titleLine = "", ...rest] = part.split("\n");
    let category: SceneCategory | null = null;
    let beat: string | null = null;
    let replaces: number | null = null;
    const body: string[] = [];
    for (const line of rest) {
      const meta = /^(category|beat|replaces):\s*(.*)$/i.exec(line.trim());
      if (meta && body.length === 0) {
        const value = meta[2]!.trim();
        const key = meta[1]!.toLowerCase();
        if (key === "category") {
          category = (SCENE_CATEGORIES as readonly string[]).includes(value) ? (value as SceneCategory) : null;
        } else if (key === "replaces") {
          const n = Number.parseInt(value, 10);
          replaces = Number.isInteger(n) && n > 0 ? n : null;
        } else if (value && !/^(none|null|-)$/i.test(value)) {
          beat = value;
        }
      } else {
        body.push(line);
      }
    }
    const title = titleLine.trim();
    const content = body.join("\n").trim();
    if (title || content) sections.push({ title, content, category, beat, replaces });
  }
  return sections;
}

/** One writer call that returns sections; the caller turns them into proposals. */
async function outline(turn: Turn, instruction: string, context: string, task: string): Promise<Section[]> {
  const { text } = await ask(turn, {
    model: turn.llm.writer,
    system: withInstructions(`${WRITER_SYSTEM_PROMPT}\n\n${context}`, turn.instructions),
    user: `${task}\n\n${instruction}\n\n${SECTIONS_FORMAT}`,
  });
  return parseSections(text);
}

/**
 * New scenes from the writer — the main scenes of a plot, the scenes that
 * fill a gap — as proposals after `afterSceneId` (null opens the book,
 * undefined appends), in the order written. A section that stands in for an
 * existing scene becomes a proposal replacing it, where that scene is.
 */
export async function createScenes(
  turn: Turn,
  req: HandOver & { instruction: string; afterSceneId: string | null | undefined },
): Promise<Scene[]> {
  const { book } = req;
  const sections = await outline(
    turn,
    req.instruction,
    bookOverview(req),
    CREATE_SCENES_TASK,
  );
  if (sections.length === 0) throw new Error("The writer returned no scene");

  // The writer's numbers are those of the snapshot it read. Only a scene of
  // the book can be replaced.
  const replaced = (n: number | null) => {
    const target = n === null ? undefined : book.scenes[n - 1];
    return target?.status === "accepted" ? target : undefined;
  };
  // Each proposal follows the previous one, so they are inserted one at a time.
  const created: Scene[] = [];
  let after = req.afterSceneId;
  for (const section of sections) {
    const target = replaced(section.replaces);
    const input: SceneProposalInput = {
      title: section.title,
      content: section.content,
      category: section.category ?? target?.category ?? "other",
      beat: (section.beat ? resolveBeat(book, section.beat) : null) ?? target?.beat ?? null,
      outline: true,
      ...(target ? { replaces: target.id } : { afterSceneId: after }),
    };
    const [row] = await turn.store.proposeScenes([input]);
    created.push(row!);
    after = row!.id;
  }
  turn.emit({ type: "scenes", scenes: await turn.store.scenes() });
  return created;
}

/**
 * The scenes a scene becomes, from the writer, as proposals replacing it:
 * accepting them deletes the original. Category and beat are inherited.
 */
export async function splitScene(turn: Turn, req: HandOver & { instruction: string; target: Scene }): Promise<Scene[]> {
  const sections = await outline(
    turn,
    req.instruction,
    writerContext(req, req.target),
    SPLIT_SCENE_TASK,
  );
  if (sections.length < 2) throw new Error("The writer returned fewer than two scenes: nothing to split");

  const created = await turn.store.proposeScenes(
    sections.map((s) => ({ title: s.title, content: s.content, outline: true, replaces: req.target.id })),
  );
  turn.emit({ type: "scenes", scenes: await turn.store.scenes() });
  return created;
}

/**
 * What the writer sees to outline new scenes: the book, and an index of the
 * scenes it already has — every scene, proposals marked, under its timeline
 * number — so the new ones fit between them and one that replaces a scene
 * names it by that number.
 */
function bookOverview(
  { book, notes }: HandOver,
  { wholeScenes = false, asAccepted = false }: { wholeScenes?: boolean; asAccepted?: boolean } = {},
): string {
  const labels = beatLabels(book.framework);
  const body = (s: Scene) =>
    wholeScenes
      ? `\n   ${s.content.trim() || "(empty)"}`
      : `: ${s.summary ?? (s.content.trim().split("\n")[0] || "(empty)")}`;

  return [
    `# The novel`,
    plotSection(book),
    `## Framework\n${book.framework}${labels.length > 0 ? `\nBeats, in order: ${labels.join("; ")}` : ""}`,
    notesHandedOver(notes),
    charactersSection(book),
    book.scenes.length > 0
      ? `## The scenes, in order\n${sceneIndex(book, body, { asAccepted })}`
      : "## The book has no scenes yet",
  ]
    .filter(Boolean)
    .join("\n\n");
}

// ---- The plot, from a few lines --------------------------------------------

/**
 * The plot from the user's idea: what happens, start to end, spoilers
 * included — it is the planning document, not the blurb.
 */
export async function writePlot(
  turn: Turn,
  { instruction, ...hand }: HandOver & { instruction: string },
): Promise<{ plot: string }> {
  const { text } = await ask(turn, {
    model: turn.llm.writer,
    system: withInstructions(`${WRITER_SYSTEM_PROMPT}\n\n${bookOverview(hand)}`, turn.instructions),
    user: WRITE_PLOT_TASK.replace("{{instruction}}", () => instruction),
  });
  const sections = parseSections(text);
  const plot = sections.find((s) => /^plot$/i.test(s.title))?.content ?? sections[0]?.content ?? "";
  // What is still open stays in the plot text, where the chat reads it next time.
  const missing = sections.find((s) => /^missing$/i.test(s.title))?.content.trim();
  if (!plot) throw new Error("The writer returned no plot");
  return { plot: missing ? `${plot.trim()}\n\n## Missing\n${missing}` : plot };
}

// ---- The reviewer -----------------------------------------------------------

/**
 * One check of a review. The reviewer reads the book as if every proposal
 * were accepted, and the counts of the check made on the same snapshot, so a
 * scene has the same number in both. The prompt opens with what every check
 * shares and the book, and the check comes after them: two checks that read
 * the book the same way open with the same text, which a provider's cache can
 * serve (docs/proposals-design-docs/36-review-in-parts.md). The user's
 * instructions stay last, as for the writer. Its
 * text streams straight into the chat — the chat model shows it verbatim, it
 * does not rewrite it — and comes back whole for the chat to know what was said.
 */
export async function review(turn: Turn, { instruction, check, ...hand }: HandOver & { instruction: string; check: ReviewCheck }): Promise<string> {
  const book = bookOverview(hand, { wholeScenes: readsText(check), asAccepted: true });
  return streamedToChat(turn, {
    model: turn.llm.reviewer,
    system: withInstructions(
      [REVIEWER_SYSTEM_PROMPT, book, REVIEWER_CHECKS[check], structuralFacts(hand.book, check)].join("\n\n"),
      turn.instructions,
    ),
    user: instruction || "Make the check.",
  });
}

// ---- A sample of prose, in the chat -----------------------------------------

/**
 * Prose the user asked to read in the conversation: an example, two versions
 * of a line. Written by the writer, on the user's instructions and the book's
 * prose, streamed into the chat as the review is. Nothing is saved: it is
 * conversation, not the book.
 */
export async function sampleProse(
  turn: Turn,
  { instruction, ...hand }: HandOver & { instruction: string },
): Promise<string> {
  // Its length is the prompt's to keep (a few paragraphs): a lower cap is spent by a model that thinks before it writes.
  return streamedToChat(turn, {
    model: turn.llm.writer,
    system: withInstructions(`${SAMPLE_SYSTEM_PROMPT}\n\n${bookOverview(hand, { wholeScenes: true })}`, turn.instructions),
    user: instruction,
  });
}

/**
 * A sub-agent whose text goes to the user as it is written, and comes back whole for the chat.
 * With no text nothing was shown, and the call fails: the chat must not speak of a text "above".
 */
async function streamedToChat(turn: Turn, call: SubAgentCall): Promise<string> {
  const { text } = await askStreaming(turn, call, (_soFar, delta) => turn.emit({ type: "text_delta", text: delta }));
  // What the chat says next is its own paragraph: the two texts are one reply, and a model does not always open with a break.
  turn.emit({ type: "text_delta", text: "\n\n" });
  return text;
}
