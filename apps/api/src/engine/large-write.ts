import type { ModelMessage } from "ai";
import type { Scene } from "@ink/shared";
import { wordCount } from "../lib/words.js";

// ============================================================
// A write that is large (issue #314). `editScenes` takes any number of scenes
// and costs one writer call each: a whole book in one message. How many
// scenes says little (a book may have few, a scene may be as long as a book),
// so the measure is the text, which the tool has before it calls anyone.
// Nothing is refused: past a measure the tool writes nothing and answers with
// the figures, Ink tells the user and asks, and the user's yes runs it.
//
// The numbers are reasoned, not measured (2026-12-02): to set again after a
// scene of known length has been written on a real key.
// ============================================================

/** Words of the scenes named past which Ink asks first: about a tenth of a trial, at some 5 tokens a word with the context. */
export const ASK_ABOVE_WORDS = 20_000;
/** Scenes in one call past which Ink asks first: a scene still outlined is short, and becomes long when written. */
export const ASK_ABOVE_SCENES = 15;
/**
 * The longest scene one answer of the writer holds: the output cap is about
 * 6,000 words, less the model's thinking and the two closing lines. A longer
 * one would come back cut, and paid for.
 */
export const ONE_ANSWER_WORDS = 4_500;

/** What a write would take, when it is large: how much, and the scenes one answer cannot hold. */
export interface LargeWrite {
  scenes: number;
  words: number;
  tooLong: { scene: Scene; words: number }[];
}

/** The measure of a write over these scenes, or null when it is under every one of them. */
export function largeWrite(targets: readonly Scene[]): LargeWrite | null {
  const sized = targets.map((scene) => ({ scene, words: wordCount(scene.content) }));
  const words = sized.reduce((sum, s) => sum + s.words, 0);
  const tooLong = sized.filter((s) => s.words > ONE_ANSWER_WORDS);
  return words > ASK_ABOVE_WORDS || targets.length > ASK_ABOVE_SCENES || tooLong.length > 0 ? { scenes: targets.length, words, tooLong } : null;
}

/** The mark of a tool's answer that asked the user first, in the history of the chat. */
export const ASK_FIRST = "askFirst";

/**
 * Whether the turn before this one ended on that question: only then is a
 * `confirmed` the user's yes. It is read in the saved history, never taken
 * from the model's word: a model that sets `confirmed` by itself, or on a
 * question of some turns ago, is asked again.
 */
export function askedLastTurn(history: readonly ModelMessage[]): boolean {
  const roles = history.map((m) => m.role);
  const thisTurn = Math.max(roles.lastIndexOf("user"), 0);
  const turnBefore = roles.lastIndexOf("user", thisTurn - 1);
  return history.slice(Math.max(turnBefore, 0), thisTurn).some(
    (m) =>
      m.role === "tool" &&
      m.content.some(
        (part) =>
          part.type === "tool-result" &&
          part.output.type === "json" &&
          typeof part.output.value === "object" &&
          part.output.value !== null &&
          !Array.isArray(part.output.value) &&
          (part.output.value as Readonly<Record<string, unknown>>)[ASK_FIRST] === true,
      ),
  );
}
