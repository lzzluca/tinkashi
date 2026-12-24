import { beatLabels } from "@ink/shared";
import { isWritten } from "@ink/shared";
import { scenesIfAccepted, type BookSnapshot } from "./book-snapshot.js";
import type { ReviewCheck } from "./review-checks.js";

// ============================================================
// What the reviewer is handed beside the book: the counts of the check it
// makes, and nothing else. For every check, how many scenes have their text
// written and which scenes are proposals; for the framework's, which beats no
// scene has. A count is evidence for a check
// of the review (docs/product/structural-review.md), never a verdict: the
// judgement, and what would fix a problem, are the reviewer's.
//
// The book is counted as the reviewer reads it: as if every proposal were
// accepted, each scene under its number in the timeline.
// ============================================================

const sceneNumbers = (numbers: readonly number[]): string => `${numbers.length === 1 ? "scene" : "scenes"} ${numbers.join(", ")}`;

export function structuralFacts(book: BookSnapshot, check: ReviewCheck): string {
  const { framework } = book;
  const scenes = scenesIfAccepted(book.scenes);
  const out = ["# Counts"];
  if (check === "framework") out.push(`Framework: ${framework}${framework === "none" ? "" : ` (${beatLabels(framework).length} beats)`}`);
  if (scenes.length === 0) return [...out, "Scenes: none."].join("\n");

  const written = scenes.filter(isWritten).length;
  out.push(`Scenes: ${scenes.length}, ${written} with ${written === 1 ? "its" : "their"} text written.`);

  const proposals = book.scenes.flatMap((s, i) => (s.status === "proposed" ? [i + 1] : []));
  if (proposals.length > 0) out.push(`Proposals, read here as accepted: ${sceneNumbers(proposals)}.`);

  if (check === "framework" && framework !== "none") {
    const had = new Set(scenes.map((s) => s.beat));
    const missing = beatLabels(framework).filter((label) => !had.has(label));
    out.push(`Beats no scene has: ${missing.length > 0 ? missing.join("; ") : "none"}.`);
  }
  return out.join("\n");
}
