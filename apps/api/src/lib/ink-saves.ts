import { BOOK_INSTRUCTIONS_FULL, BOOK_INSTRUCTIONS_MAX_LENGTH, inkDate, withInkLine } from "@ink/shared";
import { Errors } from "./errors.js";

// What a text becomes when Ink saves into it by itself (pitch 32): the same
// for this API's store and for the one in memory, which differ in where the
// text lives and not in what is done to it. The same in every place Ink
// saves to: the book's instructions, its plot, a character, a note.

/**
 * A text after Ink saved into it: `saved` added under Ink's heading with the
 * day's date. Ink only adds: a change to text that is there is the user's to
 * apply (`proposeChange`).
 */
export function inkSaved(text: string, saved: string, now: Date): string {
  return withInkLine(text, saved, inkDate(now));
}

/** A book's instructions after a line of Ink's; the 400 of a save of the user's when the text would pass its limit. */
export function instructionsAfter(text: string, line: string, now: Date): string {
  const next = inkSaved(text, line, now);
  if (next.length > BOOK_INSTRUCTIONS_MAX_LENGTH) throw Errors.badRequest(BOOK_INSTRUCTIONS_FULL);
  return next;
}
