/** The words of a text: its runs of characters between whitespace, the writer's notes (`<!-- … -->`, hidden in reading) left out. */
export const wordCount = (text: string): number =>
  text.replace(/<!--[\s\S]*?-->/g, " ").split(/\s+/).filter(Boolean).length;

/** A text this long is read as prose when nothing else says (an import, the scenes saved before the outline flag). */
const PLAN_MAX_WORDS = 150;

/**
 * Whether a text is long enough to be prose. Only a guess for a text with no
 * outline flag, and the measure of how much of a scene Ink reads: whether a
 * scene is an outline is its flag (`isOutline`).
 */
export const isProse = (content: string): boolean => wordCount(content) >= PLAN_MAX_WORDS;

/** Whether a scene is an outline: flagged as one, and saying what happens in its text or its summary. */
export const isOutline = (scene: { content: string; summary: string | null; outline: boolean }): boolean =>
  scene.outline && wordCount(scene.content) + wordCount(scene.summary ?? "") > 0;

/** Whether a scene is written: prose, not flagged as an outline, with a text. */
export const isWritten = (scene: { content: string; outline: boolean }): boolean =>
  !scene.outline && wordCount(scene.content) > 0;
