import type { ModelMessage } from "ai";
import type { AgentProposal, AgentUsage, ChatTurn, CardDecision } from "@ink/shared";

/** A `chat_turn` row, as far as the transcript needs it. */
export interface SavedTurn {
  id: string;
  messages: ModelMessage[];
  usage: AgentUsage;
  truncated: boolean;
  decisions: Record<string, CardDecision>;
  createdAt: string;
}

/**
 * Reads a turn's messages back into what the user saw: the text parts are
 * the reply, a tool call is a tool, a card tool's result is a card. A review
 * or a sample went to the user as it was written and is saved in its tool's
 * result: it joins the reply at its place.
 */
export function toChatTurn(turn: SavedTurn): ChatTurn {
  let message = "";
  const said: string[] = [];
  let review: string | null = null;
  const tools: string[] = [];
  const proposals: ChatTurn["proposals"] = [];
  for (const m of turn.messages) {
    if (m.role === "user") {
      message += typeof m.content === "string" ? m.content : textOf(m.content);
    } else if (m.role === "assistant") {
      if (typeof m.content === "string") {
        said.push(m.content);
        continue;
      }
      said.push(textOf(m.content));
      for (const part of m.content) {
        if (part.type === "tool-call") tools.push(part.toolName);
      }
    } else if (m.role === "tool") {
      for (const part of m.content) {
        if (part.type !== "tool-result" || part.output.type !== "json") continue;
        const shown = shownText(part.output.value);
        if (shown) said.push(shown.text);
        if (shown?.review) review = shown.text;
        const proposal = toProposal(part.output.value);
        if (proposal) {
          proposals.push({ id: part.toolCallId, proposal, state: turn.decisions[part.toolCallId] ?? "pending" });
        }
      }
    }
  }
  return {
    id: turn.id,
    message,
    // Each piece was a text of its own: a blank line between them, as between paragraphs.
    reply: said.filter((text) => text !== "").join("\n\n"),
    tools,
    proposals,
    usage: turn.usage,
    truncated: turn.truncated,
    review,
    createdAt: turn.createdAt,
  };
}

const textOf = (parts: { type: string; text?: string }[]) =>
  parts.map((p) => (p.type === "text" ? p.text : "")).join("");


/** The text a tool showed the user word for word, when its result carries one: a review, or a sample of prose. */
function shownText(output: unknown): { text: string; review: boolean } | null {
  if (typeof output !== "object" || output === null) return null;
  const { review, sample } = output as { review?: unknown; sample?: unknown };
  if (typeof review === "string") return { text: review, review: true };
  return typeof sample === "string" ? { text: sample, review: false } : null;
}

/** The card a write tool asked for, when its result carries one. */
export function toProposal(output: unknown): AgentProposal | null {
  return typeof output === "object" && output !== null && "proposal" in output
    ? (output as { proposal: AgentProposal }).proposal
    : null;
}
