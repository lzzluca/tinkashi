import { beatLabels, type AgentProposal } from "@ink/shared";
import { numberOf, resolveBeat, sceneByHandle, sceneRef, type BookSnapshot, type SceneRef } from "./book-snapshot.js";

// ============================================================
// Card proposals — what the agent offers in the chat rather than in the
// timeline. Only the label is left: new scenes, splits and edits are
// proposed scenes now (docs/product/agent.md). It writes nothing: it validates
// what the model asked for against the Book snapshot, resolves the id the
// model gave into the scene's own and hands
// back a card; the user's accept goes through the ordinary novel endpoint.
// ============================================================

/** What a write tool returns to the model: the card, and the scene it is about as the chat names it. */
export type ProposalResult =
  | (SceneRef & { proposal: AgentProposal; shown: string })
  | { error: string };

const SHOWN =
  "The user sees a card they can accept or discard. Nothing is saved until they accept it. Tell them in one line that " +
  "the card is there. Never say that the scene has the beat already.";

export function proposeLabelScene(
  book: BookSnapshot,
  input: { sceneId: string; beat: string },
): ProposalResult {
  const found = sceneByHandle(book, input.sceneId);
  if ("error" in found) return found;
  if (found.scene.status === "proposed") {
    return {
      error: `Scene ${numberOf(book, found.scene.id)} is a proposal, not a scene of the book yet: it cannot be given a beat. The user accepts or discards it in the timeline first.`,
    };
  }

  // What gets stored is always a label of the active framework — otherwise
  // the proposal would create a stale label at birth.
  const beat = resolveBeat(book, input.beat);
  if (!beat) {
    return {
      error:
        book.framework === "none"
          ? "This book has no framework, so a scene cannot be given a beat. Nothing was proposed: tell the user."
          : `"${input.beat}" is not a beat of ${book.framework}. Use one of: ${beatLabels(book.framework).join("; ")}.`,
    };
  }

  return {
    ...sceneRef(book, found.scene.id),
    proposal: { kind: "label_scene", sceneId: found.scene.id, beat },
    shown: SHOWN,
  };
}
