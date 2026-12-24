import { generateText, streamText, type ModelMessage } from "ai";
import type { Note } from "@ink/shared";
import { AppError } from "../lib/errors.js";
import { BudgetEndedError } from "../lib/llm-budget.js";
import { notesToHandOver, type BookSnapshot } from "./book-snapshot.js";
import type { Turn } from "./turn.js";

// ============================================================
// A call to a sub-agent — the writer, the reviewer, the summary model — made
// inside a tool, and what the tool hands it. Every call ends the same way,
// whatever its shape:
//
// - a refusal for lack of budget, and a Stop, stay themselves: the turn ends
//   on its own line;
// - any other failure goes to the server's log, once, and what is thrown is a
//   line of our own: what a tool throws the AI SDK hands to the chat model as
//   the tool's result, and a provider's error may echo the key;
// - what the call used is added to the turn's usage;
// - an answer with no text is asked for once more: a model that thinks before
//   it writes can spend its whole cap on the thinking and return nothing
//   (3 runs in 14 on the trial's model, 2026-12-02), and a second call writes
//   what the first did not. Both calls are paid, and counted;
// - an answer the output cap stopped is counted, for the user to be told, and
//   one that has no text the second time too is a failure, which says which
//   of the two it was.
// ============================================================

/** What a tool hands a sub-agent with its instruction: the book as it is now, and the notes of the turn. */
export interface HandOver {
  /** The book the tool read: the sub-agent's context is cut from it. */
  book: BookSnapshot;
  /** The notes the chat read in the turn and those the tool names, whole. */
  notes: Note[];
}

/**
 * The hand-over of one tool call, built once: one snapshot of the book, and
 * the notes of the turn out of it. A note id that names no note hands over
 * nothing: the chat is told, and calls again.
 */
export async function handOver(turn: Turn, noteIds: readonly string[] | undefined): Promise<HandOver | { error: string }> {
  const book = await turn.store.snapshot();
  const handed = notesToHandOver(book, turn.notesRead, noteIds);
  return "error" in handed ? handed : { book, notes: handed.notes };
}

/** What a sub-agent is asked: its prompt, and the tool's instruction as the last message of the conversation. */
export interface SubAgentCall {
  model: Turn["llm"]["writer"];
  system: string;
  user: string;
}

export interface Answer {
  text: string;
  /** The output cap stopped the answer: the text ends where the cap fell. */
  cut: boolean;
}

/** The last turns of the chat, user and assistant text only: tool chatter is noise here. */
function recentConversation(history: ModelMessage[]): ModelMessage[] {
  return history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content }) as ModelMessage);
}

const messagesOf = (turn: Turn, call: SubAgentCall): ModelMessage[] => [...recentConversation(turn.history), { role: "user", content: call.user }];

/** What a call with no answer is called. The user reads it too, after the tool's name, so it tells the chat model nothing to do. */
export const NOT_ANSWERED = "the model did not answer";

/**
 * How an answer ended. One the output cap stopped is counted, for the user to
 * be told: a model that thinks before it writes can spend the whole cap on the
 * thinking, and the provider then answers with half a text or with none, and
 * no error. An answer with no text is a failure, and says which.
 */
function ended(turn: Turn, finishReason: string, text: string): Answer {
  const cut = finishReason === "length";
  if (cut) turn.usage.cutAnswers += 1;
  if (text.trim()) return { text, cut };
  throw new AppError(502, cut ? "the answer was cut before any text was written: it was too long for one answer" : NOT_ANSWERED);
}

/** What one call returned, before it is judged. */
interface Returned {
  text: string;
  finishReason: string;
}

/** The answer of a call, asked for once more when it came back with no text. Nothing was shown of an empty one. */
async function withOneMoreTry(turn: Turn, attempt: () => Promise<Returned>): Promise<Answer> {
  const first = await attempt();
  const { text, finishReason } = first.text.trim() || turn.signal.aborted ? first : await attempt();
  return ended(turn, finishReason, text);
}

/** One call whose answer comes back whole. */
export const ask = (turn: Turn, call: SubAgentCall): Promise<Answer> => withOneMoreTry(turn, () => asked(turn, call));

async function asked(turn: Turn, call: SubAgentCall): Promise<Returned> {
  let result;
  try {
    result = await generateText({
      model: call.model,
      system: call.system,
      messages: messagesOf(turn, call),
      abortSignal: turn.signal,
    });
  } catch (error) {
    if (error instanceof BudgetEndedError || turn.signal.aborted) throw error;
    turn.failed(error);
    throw new AppError(502, NOT_ANSWERED);
  }
  turn.usage.add(result.usage);
  return { text: result.text, finishReason: result.finishReason };
}

/** One call whose text is handed over as it is written: `onText` takes the text so far and the piece that just arrived. */
export const askStreaming = (turn: Turn, call: SubAgentCall, onText: (text: string, delta: string) => void): Promise<Answer> =>
  withOneMoreTry(turn, () => streamed(turn, call, onText));

async function streamed(turn: Turn, call: SubAgentCall, onText: (text: string, delta: string) => void): Promise<Returned> {
  let failed = false;
  // A stream that fails says only "no output" when read: the refusal of a call
  // for lack of budget is kept here, to be thrown as itself.
  let refused: BudgetEndedError | undefined;
  const result = streamText({
    model: call.model,
    // To the server's log: the SDK's own handler prints the raw error on the console.
    onError: ({ error }) => {
      failed = true;
      if (error instanceof BudgetEndedError) refused = error;
      else turn.failed(error);
    },
    system: call.system,
    messages: messagesOf(turn, call),
    abortSignal: turn.signal,
  });
  let text = "";
  for await (const delta of result.textStream) {
    text += delta;
    onText(text, delta);
  }
  // Logged above, once: what is thrown here is our own error, which is not logged again.
  if (failed) throw refused ?? new AppError(502, NOT_ANSWERED);
  turn.usage.add(await result.usage);
  return { text, finishReason: await result.finishReason };
}

/**
 * A small call on the summary model, for a line or two about a text: the
 * answer, or nothing when the cap cut it (half a sentence would mislead).
 * What it used is added to the turn's usage. A failure is the caller's to
 * weigh: these lines are never what a tool was asked for.
 */
export async function askBriefly(turn: Turn, call: { system: string; prompt: string; maxOutputTokens: number }): Promise<string> {
  const result = await generateText({ model: turn.llm.summary, ...call, abortSignal: turn.signal });
  turn.usage.add(result.usage);
  return result.finishReason === "length" ? "" : result.text;
}
