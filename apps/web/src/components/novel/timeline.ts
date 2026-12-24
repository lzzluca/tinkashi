import type { Beat, Scene, SceneOrder } from "@ink/shared";

// What the timeline works out from the book, apart from how it is drawn:
// pure, so that each rule is tested without a screen (issue #303, item 5).

/** What a beat has to show for itself. */
export interface BeatClaim {
  /** Titles of the scenes claiming it — named, not numbered, since the
      numbering a card shows depends on the view and coverage does not. */
  titles: string[];
  /** Some claiming scene says what happens: the beat is planned, not just declared. */
  planned: boolean;
  /** Last scene claiming it, where another scene for this beat would go. */
  lastSceneId: string;
}

/** The claims on every beat, by label, read off the narrative order. */
export function beatCoverage(scenes: readonly Scene[]): Map<string, BeatClaim> {
  const coverage = new Map<string, BeatClaim>();
  for (const scene of scenes) {
    if (!scene.beat) continue;
    const previous = coverage.get(scene.beat);
    coverage.set(scene.beat, {
      titles: [...(previous?.titles ?? []), scene.title.trim() || "Untitled"],
      planned: (previous?.planned ?? false) || scene.content.trim().length > 0,
      lastSceneId: scene.id,
    });
  }
  return coverage;
}

/**
 * Where a scene claiming the beat at `index` goes: after the last scene
 * claiming it, or after the last scene claiming an earlier beat — which is
 * where that beat belongs in the telling. Null opens the book.
 */
export function insertionPoint(coverage: ReadonlyMap<string, BeatClaim>, beats: readonly Beat[], index: number): string | null {
  for (let i = index; i >= 0; i--) {
    const claim = coverage.get(beats[i]!.label);
    if (claim) return claim.lastSceneId;
  }
  return null;
}

/**
 * The proposals waiting to replace each scene, by that scene's id. Proposals
 * are not the book yet: they claim no beat and replace nothing until accepted.
 */
export function replacedBy(scenes: readonly Scene[]): Map<string, Scene[]> {
  const waiting = new Map<string, Scene[]>();
  for (const proposal of scenes) {
    if (proposal.status !== "proposed" || !proposal.replaces) continue;
    waiting.set(proposal.replaces, [...(waiting.get(proposal.replaces) ?? []), proposal]);
  }
  return waiting;
}

/**
 * Where scene `sourceId`, dragged over the card of `targetId`, would land in
 * `shown` (the full list in the view's order): after the card when dragged
 * down the list, before it when dragged up, as a drop places it. Null on its
 * own card, or for a scene the list does not hold.
 */
export function landingSide(shown: readonly Scene[], sourceId: string, targetId: string): "before" | "after" | null {
  const from = shown.findIndex((s) => s.id === sourceId);
  const to = shown.findIndex((s) => s.id === targetId);
  if (from === -1 || to === -1 || from === to) return null;
  return from < to ? "after" : "before";
}

/** What a scene dropped on a card asks for: a move in the telling, or the chronological order again. */
export type CardDrop = { move: { sceneId: string; ontoSceneId: string } } | { reorder: string[] };

/**
 * What dropping scene `sourceId` on the card of `targetId` means, in the view
 * shown. In the narrative view it is a move onto that card. In the
 * chronological view it is the whole order again, every scene of `shown` (the
 * full list in that order, never a filtered one, so that each keeps a place
 * of its own) with the dragged one in the card's place. Null when there is
 * nothing to do.
 */
export function cardDrop(view: SceneOrder, shown: readonly Scene[], sourceId: string, targetId: string): CardDrop | null {
  if (sourceId === targetId) return null;
  if (view === "narrative") return { move: { sceneId: sourceId, ontoSceneId: targetId } };
  const ids = shown.map((s) => s.id);
  const from = ids.indexOf(sourceId);
  const to = ids.indexOf(targetId);
  if (from === -1 || to === -1) return null;
  ids.splice(from, 1);
  ids.splice(to, 0, sourceId);
  return { reorder: ids };
}
