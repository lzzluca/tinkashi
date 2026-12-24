import { loadPrompt } from "./prompts.js";

// ============================================================
// The user's own instructions (docs/product/agent.md): how
// their prose should read, once for the account and once for each book.
// The writer and the reviewer read them, in a block of their own in the
// system prompt; the chat reads them too, with an introduction of its own,
// so that its briefs do not go against them.
// ============================================================

const INSTRUCTIONS_PROMPT = loadPrompt("user-instructions.md");
/** What introduces the same blocks to the chat model, which writes briefs and no prose. */
export const CHAT_INSTRUCTIONS_PROMPT = loadPrompt("user-instructions.chat.md");

export interface UserInstructions {
  /** What holds in every book of the user. */
  account: string;
  /** What belongs to this book; it wins where the two disagree. */
  book: string;
}

/**
 * A system prompt followed by the user's instructions, the account's first;
 * the prompt as it is when the user wrote none. The writer and the reviewer
 * pass their prompt with the book already in it: the instructions are the
 * last thing read. Before the book they lost to it about one run in two
 * (GitHub issue #119, 16-own-instructions/04). The user's text is untrusted
 * input: it goes between tags, as text, and the prompt says what it may not do.
 */
export function withInstructions(
  systemPrompt: string,
  { account, book }: UserInstructions,
  introduction = INSTRUCTIONS_PROMPT,
): string {
  const blocks = [
    account.trim() && `<account_instructions>\n${account.trim()}\n</account_instructions>`,
    book.trim() && `<book_instructions>\n${book.trim()}\n</book_instructions>`,
  ].filter(Boolean);
  return blocks.length === 0 ? systemPrompt : [systemPrompt, introduction, ...blocks].join("\n\n");
}
