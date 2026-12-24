/** Seconds with no new text before Ink says it is slow, and between one line and the next. */
export const WAITING_INTERVAL_S = 30;

const FIRST = "This one is taking some thought: I'm slower than usual. If you'd rather not wait, press Stop.";
const LATER = ["Thank you for waiting. I haven't got it straight yet.", "Still on it. Stop is there if you want it."] as const;

/**
 * What Ink says while a turn has shown no new text for `quietSeconds`: nothing at first, then one line
 * for each interval. No call is ended for being slow: the user waits or presses Stop
 * (docs/codebase/model-thinking.md).
 */
export function waitingLine(quietSeconds: number): string | null {
  const intervals = Math.floor(quietSeconds / WAITING_INTERVAL_S);
  if (intervals < 1) return null;
  return intervals === 1 ? FIRST : LATER[intervals % LATER.length]!;
}
