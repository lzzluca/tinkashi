import { useState } from "react";
import type { AgentProposal, ProposalState } from "@ink/shared";
import { useNovelStore } from "../store/useNovelStore";
import { useUIStore } from "../store/useUIStore";

export type { ProposalState };

function titleOf(scenes: { id: string; title: string }[], sceneId: string): string {
  const target = scenes.find((s) => s.id === sceneId);
  return target ? target.title || "Untitled" : "a scene that no longer exists";
}

/**
 * A write the agent asked for, waiting for the user. The card is the accept:
 * what it applies is exactly what it shows, and until the button is pressed
 * the novel is untouched. Scenes are not cards: they are proposals in the
 * timeline.
 */
export default function ProposalCard(props: {
  proposal: AgentProposal;
  bookId: string;
  state: ProposalState;
  onState: (state: ProposalState) => void;
}) {
  const { proposal } = props;
  return proposal.kind === "saved" ? <SavedCard card={proposal} /> : <OfferCard {...props} proposal={proposal} />;
}

type Saved = Extract<AgentProposal, { kind: "saved" }>;
type Change = Extract<AgentProposal, { kind: "change" }>;

const CHANGE_TO: Record<Change["where"], (name: string) => string> = {
  instructions: () => "Change to this book's instructions",
  plot: () => "Change to the plot",
  character: (name) => `Change to the character ${name}`,
  note: (name) => `Change to the note "${name}"`,
};
/** The section that shows what a change was applied to. */
const SECTION_OF = { instructions: "instructions", character: "characters", note: "notes", plot: "plot" } as const;

const SAVED_TO: Record<Saved["where"], (name: string) => string> = {
  instructions: () => "Saved to this book's instructions",
  character: (name) => `Saved to the character ${name}`,
  note: (name) => `Saved to the note "${name}"`,
  plot: () => "Saved to the plot",
};

/**
 * What Ink saved by itself (pitch 32): the exact text and where it went, so
 * that what the user reads is what was saved, not Ink's account of it. It is
 * in the book already: there is nothing to accept, and no button.
 */
function SavedCard({ card }: { card: Saved }) {
  return (
    <div className="mb-2 rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2">
      <PlaceHead place={card} head={SAVED_TO[card.where](card.name ?? "")} />
      <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--ink)]">{card.text}</p>
    </div>
  );
}

/**
 * The head of a card that names a place of the book: a button that opens it,
 * or, once its character or its note was deleted, the head alone and a line
 * that says so.
 */
function PlaceHead({ place, head }: { place: Pick<Saved, "where" | "id" | "name">; head: string }) {
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const setRowToOpen = useUIStore((s) => s.setRowToOpen);
  const loaded = useNovelStore((s) => s.loadState === "ready");
  // The character or the note: by its id, or by its name for a card saved before cards carried one.
  const row = useNovelStore((s) => {
    if (place.where !== "character" && place.where !== "note") return null;
    const named = (name: string) => name.trim().toLowerCase() === (place.name ?? "").trim().toLowerCase();
    const found = place.where === "character" ? s.characters.find((c) => (place.id ? c.id === place.id : named(c.name))) : s.notes.find((n) => (place.id ? n.id === place.id : named(n.title)));
    return found?.id ?? null;
  });
  const what = place.where === "character" || place.where === "note" ? place.where : null;
  const gone = what !== null && loaded && row === null;
  const HEAD = "text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]";

  const open = () => {
    setActiveSection(SECTION_OF[place.where]);
    if (what && row) setRowToOpen({ what, id: row });
  };

  return gone ? (
    <>
      <p className={HEAD}>{head}</p>
      <p className="text-[10px] italic text-[var(--ink-muted)]">This {what} is no longer in the book.</p>
    </>
  ) : (
    <button type="button" onClick={open} className={`${HEAD} block text-left underline decoration-dotted underline-offset-2 hover:text-[var(--ink)]`}>
      {head}
    </button>
  );
}

function OfferCard({
  proposal,
  bookId,
  state,
  onState,
}: {
  proposal: Exclude<AgentProposal, Saved>;
  bookId: string;
  state: ProposalState;
  onState: (state: ProposalState) => void;
}) {
  const scenes = useNovelStore((s) => s.scenes);
  const updateScene = useNovelStore((s) => s.updateScene);
  const applyPlot = useNovelStore((s) => s.applyPlot);
  const applyChange = useNovelStore((s) => s.applyChange);
  // The text a change was cut from is no longer there: said in place of the buttons.
  const [gone, setGone] = useState(false);
  const setExpandedSceneId = useNovelStore((s) => s.setExpandedSceneId);
  const setActiveSection = useUIStore((s) => s.setActiveSection);
  const showError = useUIStore((s) => s.showError);
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    setBusy(true);
    try {
      if (proposal.kind === "plot") {
        await applyPlot(bookId, proposal.plot);
        setActiveSection("plot");
      } else if (proposal.kind === "change") {
        if (!(await applyChange(bookId, proposal))) {
          setGone(true);
          onState("discarded");
          return;
        }
        setActiveSection(SECTION_OF[proposal.where]);
      } else {
        await updateScene(bookId, proposal.sceneId, { beat: proposal.beat });
        setActiveSection("scenes");
        setExpandedSceneId(proposal.sceneId);
      }
      onState("applied");
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`mb-2 rounded-lg border px-3 py-2 ${
        state === "pending"
          ? "border-[var(--hairline)] bg-[var(--canvas)]"
          : "border-transparent bg-[var(--surface)] opacity-60"
      }`}
    >
      {proposal.kind === "plot" ? (
        <>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Plot</p>
          <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--ink)]">{proposal.plot}</p>
        </>
      ) : proposal.kind === "change" ? (
        <>
          <PlaceHead place={proposal} head={CHANGE_TO[proposal.where](proposal.name ?? "")} />
          <p className="whitespace-pre-line text-xs leading-relaxed text-[var(--ink-muted)] line-through">{proposal.find}</p>
          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[var(--ink)]">{proposal.replaceWith}</p>
        </>
      ) : (
        <>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Label</p>
          <p className="text-xs text-[var(--ink)]">
            “{titleOf(scenes, proposal.sceneId)}” as <strong>{proposal.beat}</strong>
          </p>
        </>
      )}

      {gone ? (
        <p className="mt-1 text-[10px] italic text-[var(--ink-muted)]">This text has changed since: nothing was applied.</p>
      ) : state === "pending" ? (
        <div className="mt-2 flex gap-2">
          <button
            onClick={apply}
            disabled={busy}
            className="rounded bg-[var(--primary)] px-2 py-1 text-[10px] font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-40"
          >
            {proposal.kind === "plot" ? "Use as the plot" : "Apply"}
          </button>
          <button
            onClick={() => onState("discarded")}
            disabled={busy}
            className="rounded border border-[var(--hairline)] px-2 py-1 text-[10px] text-[var(--ink-muted)] hover:bg-[var(--surface)] disabled:opacity-40"
          >
            Discard
          </button>
        </div>
      ) : (
        <p className="mt-1 text-[10px] italic text-[var(--ink-muted)]">
          {state === "applied" ? "Applied to your novel." : "Discarded."}
        </p>
      )}
    </div>
  );
}
