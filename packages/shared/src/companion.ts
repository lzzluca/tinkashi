// ============================================================
// COMPANION — who the assistant is, for the prompt and the UI
// ============================================================
// Ink is a drawing (apps/web/src/ink) and a voice (apps/api/prompts); this
// is the one place that says what the drawing shows, so the voice can say
// what it is. A second mascot is a second entry, not a second prompt.

export interface Companion {
  name: string;
  /** The species, a noun: "cat", "dog". */
  kind: string;
  /** What the drawing shows, in a sentence, for the system prompt. */
  looks: string;
}

export const COMPANION: Companion = {
  name: "Ink",
  kind: "cat",
  looks:
    "small and white, almost all head, with big dark eyes, pink cheeks, petal ears and a black ink drop on the forehead",
};
