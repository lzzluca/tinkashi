import { scenesIfAccepted, type BookSnapshot } from "./book-snapshot.js";

// ============================================================
// The checks of a review (pitch 36, docs/proposals-design-docs/36-review-in-parts.md):
// a review makes one of them, in a call of its own. Each reads the scenes
// whole or by their summaries, and each can be refused before any call is
// made when the book does not hold what it needs.
// ============================================================

export const REVIEW_CHECKS = ["plot", "coverage", "scenes", "causes", "pace", "framework"] as const;
export type ReviewCheck = (typeof REVIEW_CHECKS)[number];

/** Whether a check reads every scene's text; the others read a title and a summary for each. */
export const readsText = (check: ReviewCheck): boolean => check === "scenes" || check === "causes" || check === "pace";

/** Why the book cannot be given this check, as the chat is told it; null when it can. Pure. */
export function checkable(book: BookSnapshot, check: ReviewCheck): string | null {
  const scenes = scenesIfAccepted(book.scenes);
  const hasPlot = book.plot.trim() !== "";
  const hasSomethingToRead = scenes.some((s) => s.content.trim() !== "" || (s.summary ?? "").trim() !== "");
  switch (check) {
    case "plot":
      return hasPlot || scenes.length > 0 ? null : "The book has no plot and no scenes: there is nothing to review yet.";
    case "coverage":
      return hasPlot && scenes.length > 0 ? null : "This check sets the scenes against the plot: the book needs a plot and scenes.";
    case "scenes":
    case "causes":
    case "pace":
      return hasSomethingToRead ? null : "This check reads the scenes: the book has none with a text or a summary.";
    case "framework":
      if (book.framework === "none") return "No framework is chosen for this book: there are no beats to check.";
      return scenes.length > 0 ? null : "This check sets the scenes against the framework's beats: the book has no scenes.";
  }
}
