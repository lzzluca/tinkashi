import type { TrialStatus } from "@ink/shared";

// ============================================================
// The arithmetic of the trial, and what Ink says about it: pure functions of
// the tokens an account has used and of the budget. Reading and counting are
// in `trial.service.ts`.
// ============================================================

/** Ink speaks of the trial when half of it is used, */
const HALF_AT = 0.5;
/** and again here, where the bar changes colour. */
const LOW_AT = 0.85;

/**
 * What an ordinary turn uses, input and output together, as measured on
 * DeepSeek V4.1 Flash on 2026-11-13: forty turns in a million tokens.
 */
const TOKENS_PER_TURN = 25_000;

/** About how many ordinary turns a number of tokens is good for: an estimate, and at least one. */
export const estimatedTurns = (tokens: number): number => Math.max(1, Math.round(tokens / TOKENS_PER_TURN));

/** A turn as the user is told of it: a new user does not know the word. */
const messages = (n: number): string => `${n} ${n === 1 ? "message" : "messages"} to me`;

/** Where a key is added, as Ink says it: a link the chat opens as Settings › Model (ChatAgent.tsx). */
export const SETTINGS = "[Settings › Model](#settings/model) (the gear at the bottom left)";

/**
 * Ink's first message of the trial, shown with no call to a model: the trial,
 * the key, the guide. The links to the videos wait for their addresses (pitch 17).
 */
export const trialWelcome = (budget: number, provider: string): string =>
  `I'm Ink. You are on a trial, with nothing to set up: it is good for about ${messages(estimatedTurns(budget))}. ` +
  `Until it ends, what you write here is sent to ${provider} through the account of the person who runs this app.\n\n` +
  `To go on after the trial, or to choose another provider now, add your own API key in ${SETTINGS}.\n\n` +
  "New here? Read the [guide](/guide/).";

/** The two moments Ink speaks of the trial after the first, once each. */
export type TrialMoment = "half" | "low";

export const TRIAL_SAYS: Record<TrialMoment, string> = {
  half: `Half of the trial is used. When it ends I will need your own API key to go on: you add it in ${SETTINGS}.`,
  low: `85% of the trial is used: a few messages are left. To go on after them, add your own API key in ${SETTINGS}.`,
};

/**
 * The moment a turn crossed, going from `before` to `after` tokens used: the
 * later one when it crossed both, none when it used the trial up — the end
 * has a message of its own. The count only grows, so each is crossed once.
 */
export function momentCrossed(before: number, after: number, budget: number): TrialMoment | null {
  if (after >= budget) return null;
  const crossed = (share: number) => before < share * budget && after >= share * budget;
  return crossed(LOW_AT) ? "low" : crossed(HALF_AT) ? "half" : null;
}

/** Where a trial stands, for the panel. */
export function trialStatus(used: number, budget: number, provider: string): TrialStatus {
  return {
    // Rounded down: 100 is said only when nothing is left.
    percentUsed: Math.floor((100 * Math.min(used, budget)) / budget),
    low: used >= LOW_AT * budget,
    welcome: used === 0 ? trialWelcome(budget, provider) : null,
  };
}
