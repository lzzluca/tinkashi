import type { JSONValue, ModelMessage } from "ai";
import type { RecentTurn } from "./ports.js";

/** The tools whose result carries a scene's text: `content`, of the result or of each of its `scenes`. */
const SCENE_TEXT_TOOLS: ReadonlySet<string> = new Set(["readScene", "createScenes", "splitScene"]);

/** What stands where a scene's text was, in a tool result of an earlier turn. */
export const SCENE_TEXT_DROPPED =
  "[Text dropped from the history: it may have changed since. Read the scene again with readScene if you need it.]";

const isObject = (value: JSONValue): value is Readonly<Record<string, JSONValue>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function withoutContent(value: JSONValue): JSONValue {
  if (!isObject(value)) return value;
  return {
    ...value,
    ...(typeof value.content === "string" && value.content !== "" && { content: SCENE_TEXT_DROPPED }),
    ...(Array.isArray(value.scenes) && { scenes: value.scenes.map(withoutContent) }),
  };
}

/**
 * The tools whose result carried `timeline`, the numbered listing of the whole
 * book, while a tool took scene numbers. Turns saved then still hold it.
 */
const LISTING_TOOLS: ReadonlySet<string> = new Set(["editScenes", "createScenes", "splitScene"]);

function withoutListing(value: JSONValue): JSONValue {
  if (!isObject(value)) return value;
  const { timeline: _timeline, ...rest } = value;
  return rest;
}

/** A tool's result of an earlier turn, without what is not worth sending again. */
function trimmed(toolName: string, value: JSONValue): JSONValue {
  const kept = SCENE_TEXT_TOOLS.has(toolName) ? withoutContent(value) : value;
  return LISTING_TOOLS.has(toolName) ? withoutListing(kept) : kept;
}

/**
 * The messages of earlier turns as the chat model gets them back: a scene's
 * text read or made then is paid again on every request and may no longer be
 * the scene's, so a line stands in its place and the model reads the scene
 * again when it needs it. Id, number and title stay. The listing of the whole
 * book an old result carries goes: its numbers are old and it names no id.
 * Nothing saved changes.
 */
export function withoutSceneText(messages: ModelMessage[]): ModelMessage[] {
  return messages.map((message) =>
    message.role !== "tool"
      ? message
      : {
          ...message,
          content: message.content.map((part) =>
            part.type === "tool-result" && part.output.type === "json"
              ? { ...part, output: { ...part.output, value: trimmed(part.toolName, part.output.value) } }
              : part,
          ),
        },
  );
}

/** A part without the id OpenAI gave it: a message sent back under its id is refused without the reasoning it came with. */
function withoutItemId<T extends object>(part: T): T {
  if (!("providerOptions" in part)) return part;
  const options = part.providerOptions as Record<string, Record<string, JSONValue>> | undefined;
  if (!options?.openai) return part;
  const { itemId: _itemId, ...openai } = options.openai;
  return { ...part, providerOptions: { ...options, openai } };
}

/**
 * The messages of earlier turns without the model's thinking. A provider ties
 * a thinking block to all that came before it, and refuses it (Claude, with a
 * 400) when any of that changed; here it always has: the system prompt holds
 * the book as it is now, and the functions of this file rewrite old results.
 * The turn in progress keeps its own, which its next step needs. Nothing
 * saved changes.
 */
export function withoutReasoning(messages: ModelMessage[]): ModelMessage[] {
  return messages.flatMap((message): ModelMessage[] => {
    if (message.role !== "assistant" || typeof message.content === "string") return [message];
    const content = message.content.filter((part) => part.type !== "reasoning").map(withoutItemId);
    return content.length === 0 ? [] : [{ ...message, content }];
  });
}

/** What a card's result says once the user applied it, where it said that nothing is saved until then. */
export const CARD_APPLIED = "After your reply, the user applied this card: what it proposed is saved now.";
/** The same, once the user discarded it. */
export const CARD_DISCARDED = "After your reply, the user discarded this card: nothing of it was saved.";

/**
 * The messages of earlier turns, each card's result saying what the user did
 * with it. A card's result was saved when the card was made, and says that
 * nothing is saved until the user applies it: the model would believe it for
 * the rest of the chat. A card still waiting keeps it. Nothing saved changes.
 */
export function withDecisions(turns: readonly RecentTurn[]): ModelMessage[] {
  return turns.flatMap(({ messages, decisions }) =>
    messages.map((message) =>
      message.role !== "tool"
        ? message
        : {
            ...message,
            content: message.content.map((part) => {
              const decision = part.type === "tool-result" ? decisions[part.toolCallId] : undefined;
              if (!decision || part.type !== "tool-result" || part.output.type !== "json" || !isObject(part.output.value) || !("proposal" in part.output.value)) return part;
              const shown = decision === "applied" ? CARD_APPLIED : CARD_DISCARDED;
              return { ...part, output: { ...part.output, value: { ...part.output.value, shown } } };
            }),
          },
    ),
  );
}

/**
 * The characters and notes the cards of earlier turns were about that the
 * book no longer has: the user deleted them since. By kind and name, in the
 * order the cards came.
 */
export function goneSince(
  messages: readonly ModelMessage[],
  book: { characters: readonly { id: string }[]; notes: readonly { id: string }[] },
): string[] {
  const there = new Set([...book.characters, ...book.notes].map((thing) => thing.id));
  const gone = messages.flatMap((message) =>
    message.role !== "tool"
      ? []
      : message.content.flatMap((part) => {
          if (part.type !== "tool-result" || part.output.type !== "json" || !isObject(part.output.value)) return [];
          const proposal = part.output.value["proposal"];
          if (!proposal || !isObject(proposal) || typeof proposal.id !== "string" || there.has(proposal.id)) return [];
          if (proposal.where !== "character" && proposal.where !== "note") return [];
          return [`the ${proposal.where} "${String(proposal.name ?? "")}"`];
        }),
  );
  return [...new Set(gone)];
}

/** What stands for the result of a tool call that has none. */
export const NOT_RUN =
  "This call did not run: the reply was cut by the output limit before it. Nothing was made or saved. Call the tool again if it is still wanted, with fewer calls in one reply.";

/**
 * The messages of earlier turns with a result for every tool call. A reply the
 * output cap stops while it calls tools runs none of them, and is saved with
 * calls that have no result: the SDK refuses such a history, and the provider
 * would. Each of those calls gets a result that says it did not run, in a
 * tool message right after the calls. Nothing saved changes.
 */
export function withMissingResults(messages: ModelMessage[]): ModelMessage[] {
  const answered = new Set(
    messages.flatMap((m) => (m.role === "tool" ? m.content.flatMap((part) => (part.type === "tool-result" ? [part.toolCallId] : [])) : [])),
  );
  return messages.flatMap((message): ModelMessage[] => {
    if (message.role !== "assistant" || typeof message.content === "string") return [message];
    const unanswered = message.content.flatMap((part) => (part.type === "tool-call" && !answered.has(part.toolCallId) ? [part] : []));
    if (unanswered.length === 0) return [message];
    return [
      message,
      {
        role: "tool",
        content: unanswered.map((call) => ({
          type: "tool-result",
          toolCallId: call.toolCallId,
          toolName: call.toolName,
          output: { type: "error-text", value: NOT_RUN },
        })),
      },
    ];
  });
}
