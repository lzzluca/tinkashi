// ============================================================
// AGENT — NDJSON stream contract between api and web
// ============================================================
// POST /api/agent/chat streams one AgentStreamEvent per line.

import type { ChapterRow } from "./chapters";
import type { Character, Note, NovelMeta, Scene } from "./novel";

/**
 * A write the agent offers as a card in the chat; the user applies it by
 * accepting. New scenes, splits and edits are not cards: they are proposed
 * scenes in the timeline (`Scene.status`), so only the label is left here.
 */
export type AgentProposal =
  | {
      kind: "label_scene";
      sceneId: string;
      beat: string;
    }
  /** The plot the writer drafted from the user's idea. */
  | {
      kind: "plot";
      plot: string;
    }
  /**
   * What Ink saved by itself (pitch 32): the exact text, and where it went.
   * Not a proposal, though it travels as one and is kept with the turn: it is
   * applied already, and its card has no button. `id` is the character's or
   * the note's (a card saved before 2026-12-06 has none), `name` its name or
   * title. In the plot, `text` opens with the name of the question it answers.
   */
  | {
      kind: "saved";
      where: "instructions" | "character" | "note" | "plot";
      id?: string;
      name?: string;
      text: string;
    }
  /**
   * A change to text that exists, in the book's instructions, its plot, a
   * character's description or a note (pitch 32): `find`, as it stood once in that text,
   * becomes `replaceWith`. Accepting it is the user's own save. `id` is the
   * character's or the note's; `name` its name or title.
   */
  | {
      kind: "change";
      where: "instructions" | "plot" | "character" | "note";
      id?: string;
      name?: string;
      find: string;
      replaceWith: string;
    };

/** What a turn cost; the `usage` event of the stream, kept with the turn. */
export type AgentUsage = Extract<AgentStreamEvent, { type: "usage" }>;

/**
 * A completed turn of the chat as the user reads it back: their message and
 * the reply, with the tools called and the cards offered along the way.
 * GET /api/agent/history?bookId= returns them oldest first.
 */
export type CardDecision = "applied" | "discarded";
/** What the user did with a card, once they did it. */
export type ProposalState = "pending" | CardDecision;

export interface ChatTurn {
  id: string;
  message: string;
  reply: string;
  tools: string[];
  proposals: { id: string; proposal: AgentProposal; state: ProposalState }[];
  usage: AgentUsage;
  truncated: boolean;
  /** The review the turn showed, word for word, when it ran one: what the chat offers as a file. It is in `reply` too, where it was shown. */
  review: string | null;
  createdAt: string;
}

/**
 * Where an account's trial on the owner's key stands
 * (docs/product/inventory.md, "Agent").
 */
export interface TrialStatus {
  /** Whole, rounded down: 100 only when nothing is left. */
  percentUsed: number;
  /** Past 85% used: the bar changes colour. */
  low: boolean;
  /** Ink's first message of the trial, while nothing of it is spent. */
  welcome: string | null;
}

/** GET /api/agent/model: the model that answers the caller, and their trial when they are on one. */
export interface AgentModelAnswer {
  /** The chat model's name; empty when none answers. */
  model: string;
  /** The writer model's name: the chat's when one model does both, empty when none answers. */
  writerModel: string;
  trial: TrialStatus | null;
}

export type AgentStreamEvent =
  | { type: "text_delta"; text: string }
  | { type: "tool_call"; toolName: string }
  /** A card the user may accept. `id` is the tool call it came from. */
  | { type: "proposal"; id: string; proposal: AgentProposal }
  /** The model hit the output cap: the reply above stops mid-sentence. */
  | { type: "truncated" }
  /** The review that has just gone by as `text_delta`, whole: which text of the reply is the review. */
  | { type: "review"; text: string }
  /**
   * What the turn cost, so the user — who pays for their own model — sees it.
   * `inputTokens` and `outputTokens` are summed over every step of the turn
   * (each step re-sends the whole prompt, so that sum is the bill);
   * `peakInputTokens` is the largest single request, the one to compare with
   * `contextTokens`, the window the model is served with (configured, never
   * reported by a provider).
   */
  | {
      type: "usage";
      inputTokens: number;
      outputTokens: number;
      peakInputTokens: number;
      contextTokens: number;
    }
  | { type: "error"; message: string }
  /**
   * The book's scenes changed under the agent's hand — a proposal was created
   * (proposals are scenes, `docs/product/agent.md`) or finished — so here is
   * the whole list, positions included.
   */
  | { type: "scenes"; scenes: Scene[] }
  /** The book's chapters changed under the agent's hand (it moved one): here is the whole list, in order. */
  | { type: "chapters"; chapters: ChapterRow[] }
  /**
   * Ink saved into the book by itself (pitch 32): the book's planning data,
   * its characters or its notes, each whole, as it is now.
   */
  | { type: "meta"; meta: NovelMeta }
  | { type: "characters"; characters: Character[] }
  | { type: "notes"; notes: Note[] }
  /** The writer's text arriving into a proposed scene, as it is generated. */
  | { type: "scene_delta"; sceneId: string; text: string }
  /** Where the caller's trial stands after this turn: the last line of a stream on the trial. */
  | { type: "trial"; trial: TrialStatus }
  /**
   * The turn is running and has nothing to say yet: sent at a fixed pace
   * while its stream is silent, so that silence means the connection or the
   * server is gone. Never saved, never shown.
   */
  | { type: "alive" }
  /** The turn is saved; decisions on its cards go to `turnId`. */
  | { type: "done"; turnId: string };
