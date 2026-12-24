import type { AgentProposal, AgentStreamEvent, ProposalState } from "@ink/shared";
import { useNovelStore } from "../store/useNovelStore";

/** A card the agent put in front of the user, and what became of it. */
export interface PendingProposal {
  id: string;
  proposal: AgentProposal;
  state: ProposalState;
}

export type TurnUsage = Extract<AgentStreamEvent, { type: "usage" }>;

export interface ChatMessage {
  id: string;
  /** The saved turn this reply belongs to, once the API has saved it; decisions on its cards go there. */
  turnId: string | null;
  role: "user" | "agent";
  text: string;
  /** Tools the agent called while answering. */
  tools: string[];
  proposals: PendingProposal[];
  /** The reply hit the model's output cap and stops mid-sentence. */
  truncated: boolean;
  /** What the turn cost, once the API has it. */
  usage: TurnUsage | null;
  done: boolean;
  /** The turn ended on an error: the reply's last line says which. */
  failed: boolean;
  /** The review this reply holds, when it holds one: what "Copy" copies. */
  review: string | null;
}

/** What a turn's failure reads as, at the end of its reply. */
export const failureLine = (message: string): string => `Error: ${message}`;

/**
 * Ink's reply after one more event of its turn. An event that is not the
 * reply's (the book's, the trial's, the one that says the turn is alive)
 * gives the same reply back, not a copy.
 */
export function replyAfter(reply: ChatMessage, evt: AgentStreamEvent): ChatMessage {
  switch (evt.type) {
    case "text_delta":
      return { ...reply, text: reply.text + evt.text };
    case "tool_call":
      return { ...reply, tools: [...reply.tools, evt.toolName] };
    case "proposal":
      return { ...reply, proposals: [...reply.proposals, { id: evt.id, proposal: evt.proposal, state: "pending" }] };
    case "truncated":
      return { ...reply, truncated: true };
    case "review":
      return { ...reply, review: evt.text };
    case "usage":
      return { ...reply, usage: evt };
    case "error":
      return { ...reply, text: `${reply.text}\n\n${failureLine(evt.message)}` };
    case "done":
      return { ...reply, turnId: evt.turnId };
    default:
      return reply;
  }
}

/**
 * What an event of a turn changes of the book, handed to the book's store:
 * the writer works in the timeline, where proposals appear and fill up as
 * the text arrives. Whole lists go through the store's one entry (`serverHas`).
 */
export function bookTakes(bookId: string, evt: AgentStreamEvent): void {
  const book = useNovelStore.getState();
  if (evt.type === "scenes") book.serverHas(bookId, { scenes: evt.scenes });
  else if (evt.type === "chapters") book.serverHas(bookId, { chapters: evt.chapters });
  // What Ink saved by itself: the open section shows it, unless the user is writing there (`serverHas`).
  else if (evt.type === "meta") book.serverHas(bookId, { meta: evt.meta });
  else if (evt.type === "characters") book.serverHas(bookId, { characters: evt.characters });
  else if (evt.type === "notes") book.serverHas(bookId, { notes: evt.notes });
  else if (evt.type === "scene_delta") book.appendSceneText(bookId, evt.sceneId, evt.text);
}
