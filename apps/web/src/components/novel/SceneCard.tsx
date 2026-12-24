import { useEffect, useState, useRef } from "react";
import { beatLabels, isBeatStale, isOutline, isWritten, wordCount, type Chapter, type Scene } from "@ink/shared";
import { useNovelStore } from "../../store/useNovelStore";
import { ACCEPT_WHILE_WRITING, useUIStore } from "../../store/useUIStore";
import { unsaved } from "../../lib/unsaved";
import { beatColor, CATEGORY_OPTIONS, getCategoryInfo } from "./constants";
import { plainText } from "../../lib/remarkMarks";
import DeleteButton from "./DeleteButton";

/** Empty option value of the beat select: HTML options carry strings only. */
const NO_BEAT = "";

/** Card widths, shared with the timeline so the framework band lines up. */
export const CARD_WIDTH = 220;
export const CARD_WIDTH_EXPANDED = 420;

export default function SceneCard({
  scene,
  bookId,
  index,
  replacedBy,
  snippet,
  chapter,
  chapterLabel,
  isExpanded,
  onToggleExpand,
  onDragStart,
  onDragOver,
  onDrop,
  landing,
  onDragLeave,
}: {
  scene: Scene;
  bookId: string;
  index: number;
  /** Proposals pointing at this scene: one is an edit of it, more a split. */
  replacedBy: Scene[];
  /** The passage around a search match, matches in <b>…</b>; shown in place of the summary. */
  snippet?: string;
  /** The scene's chapter, where the view has no headings to say it (the chronological one). */
  chapter?: Chapter<Scene>;
  /** What the chapter this scene is in is called, in the narrative view: "Chapter 2". */
  chapterLabel?: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDragStart: (e: React.DragEvent, sceneId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, sceneId: string) => void;
  /** Where the scene being dragged over this card would land: a line on that side. */
  landing?: "before" | "after" | null;
  onDragLeave: (e: React.DragEvent) => void;
}) {
  const updateScene = useNovelStore((s) => s.updateScene);
  const deleteScene = useNovelStore((s) => s.deleteScene);
  const startChapterAt = useNovelStore((s) => s.startChapterAt);
  const setOpenSceneId = useNovelStore((s) => s.setOpenSceneId);
  const acceptProposals = useNovelStore((s) => s.acceptProposals);
  const discardProposals = useNovelStore((s) => s.discardProposals);
  // A proposal is Ink's: not part of the book until accepted, so it is not
  // dragged into the order and it is discarded rather than deleted.
  const proposed = scene.status === "proposed";
  const inkWriting = useUIStore((s) => s.inkWriting);
  const framework = useNovelStore((s) => s.meta?.framework ?? "none");
  // "Start a chapter here" means here in the telling: offered in the narrative view only.
  const narrativeView = useNovelStore((s) => s.sceneViewMode === "narrative");
  /** A chapter begins at this scene already. */
  const startsChapter = scene.chapterId !== null && scene.orderInChapter === 0;
  const cat = getCategoryInfo(scene.category);
  /** What the card's buttons act on, for their accessible names. */
  const sceneName = `scene ${index + 1}: ${scene.title || "Untitled"}`;

  // A beat left over from another framework is kept and shown as stale, so the
  // user can remap it instead of losing the work; it never counts as coverage.
  const labels = beatLabels(framework);
  const stale = scene.beat !== null && isBeatStale(scene.beat, framework);
  const canLabel = labels.length > 0 || scene.beat !== null;
  // The beat's own hue, the one its chip wears in the band above: a scene
  // claiming a beat carries a thin strip of it, enough to see the family
  // without fighting the category the card is coloured by.
  const beatHue = scene.beat !== null && !stale ? labels.indexOf(scene.beat) : -1;

  const [title, setTitle] = useState(scene.title);
  const [content, setContent] = useState(scene.content);
  const [category, setCategory] = useState(scene.category);

  // One timer per field: editing one field must not cancel another's pending save.
  const saveTimersRef = useRef(new Map<"content", number>());

  // A scene opened from elsewhere — an accepted proposal, say — can sit rows
  // below the fold, so bring it into view. "nearest" leaves the timeline
  // alone when the card is already on screen.
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isExpanded) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }, [isExpanded]);

  // What is typed in the card is unsaved (`lib/unsaved`) until a save of it is answered with nothing typed since.
  const typed = `card:${scene.id}`;
  const saved = () => {
    if (saveTimersRef.current.size === 0) unsaved.clear(typed);
  };

  const debouncedSave = (field: "content", value: string) => {
    unsaved.mark(typed);
    clearTimeout(saveTimersRef.current.get(field));
    saveTimersRef.current.set(
      field,
      window.setTimeout(() => {
        saveTimersRef.current.delete(field);
        void updateScene(bookId, scene.id, { [field]: value }).then(saved);
      }, 500),
    );
  };

  const handleSave = () => {
    saveTimersRef.current.forEach((timer) => clearTimeout(timer));
    saveTimersRef.current.clear();
    void updateScene(bookId, scene.id, {
      title,
      content,
      category,
    }).then(saved);
  };

  return (
    <div
      ref={cardRef}
      draggable={!proposed}
      onDragStart={(e) => onDragStart(e, scene.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, scene.id)}
      onDragLeave={onDragLeave}
      className={`group relative flex-shrink-0 ${proposed ? "" : "cursor-grab active:cursor-grabbing"}`}
      style={{ width: isExpanded ? CARD_WIDTH_EXPANDED : CARD_WIDTH }}
    >
      {landing && (
        <div
          aria-hidden
          data-landing={landing}
          className={`pointer-events-none absolute inset-y-0 w-[3px] rounded-full bg-[var(--primary)] ${landing === "before" ? "-left-[8px]" : "-right-[8px]"}`}
        />
      )}
      <div
        className={`relative h-full overflow-hidden rounded-lg border-2 transition-shadow hover:shadow-md ${proposed ? "border-dashed" : ""}`}
        style={{
          borderColor: cat.color,
          backgroundColor: proposed ? "var(--card)" : `color-mix(in srgb, ${cat.color} calc(var(--tint) * 100%), var(--card))`,
        }}
      >
        {proposed && (
          <div className="flex items-center justify-between bg-[var(--surface-peach)] px-3 py-1">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink)]"
              title={scene.replaces ? "Accepting it replaces a scene of the book" : "Accepting it adds this scene to the book"}
            >
              Proposal
            </span>
            <span className="flex gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (!inkWriting) acceptProposals(bookId, [scene.id]);
                }}
                aria-disabled={inkWriting}
                title={inkWriting ? ACCEPT_WHILE_WRITING : undefined}
                className={`rounded bg-[var(--primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--on-primary)] ${
                  inkWriting ? "cursor-default opacity-40" : "hover:bg-[var(--primary-hover)]"
                }`}
              >
                Accept
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  discardProposals(bookId, [scene.id]);
                }}
                className="rounded border border-[var(--hairline)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)] hover:bg-[var(--field)]"
              >
                Discard
              </button>
            </span>
          </div>
        )}
        {replacedBy.length > 0 && (
          <div
            className="bg-[var(--surface)] px-3 py-1 text-[10px] italic text-[var(--ink-muted)]"
            title="Accepting the proposal replaces this scene"
          >
            {replacedBy.length === 1 ? "An edit is proposed" : `A split into ${replacedBy.length} is proposed`}
          </div>
        )}
        {beatHue >= 0 && (
          <div
            className="h-1"
            style={{ backgroundColor: beatColor(beatHue, 0.8) }}
            title={`This scene claims the beat "${scene.beat}"`}
          />
        )}
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-3 py-2"
          style={{ backgroundColor: cat.color + "18" }}
        >
          {/* A real button: the way into the scene from the keyboard (the card's body is click only) */}
          <button
            type="button"
            onClick={() => setOpenSceneId(scene.id)}
            aria-label={`Open ${sceneName}`}
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: cat.color }}
          >
            {index + 1}. {cat.label}
          </button>
          {chapter && (
            <span
              className="ml-2 mr-auto truncate rounded bg-[var(--surface)] px-1 text-[10px] text-[var(--ink-muted)]"
              title={chapter.title ? `${chapter.label} · ${chapter.title}` : chapter.label}
            >
              {chapter.number === null ? chapter.label : `Ch. ${chapter.number}`}
            </span>
          )}
          <div className="flex items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand();
              }}
              className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--field)] hover:text-[var(--ink)]"
              title={isExpanded ? "Collapse" : "Expand"}
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${sceneName}`}
            >
              {isExpanded ? (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              )}
            </button>
            {/* Always there, so that it does not come and go: on the first scene
                of a chapter one begins already, and the button says so instead of acting. */}
            {!proposed && narrativeView && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (!startsChapter) startChapterAt(bookId, scene.id);
                }}
                aria-disabled={startsChapter}
                className={`rounded px-1 text-xs leading-none text-[var(--ink-muted)] ${
                  startsChapter ? "cursor-default opacity-40" : "hover:bg-[var(--field)] hover:text-[var(--ink)]"
                }`}
                title={
                  startsChapter
                    ? `This scene already starts ${chapterLabel ?? "its chapter"}`
                    : "Start a new chapter from this scene"
                }
                aria-label={`Start a chapter at ${sceneName}`}
              >
                §
              </button>
            )}
            {!proposed && (
              <DeleteButton
                name={sceneName}
                onDelete={() => deleteScene(bookId, scene.id)}
                icon={
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                }
              />
            )}
          </div>
        </div>

        {/* Collapsed view: the summary when the scene has one, else an excerpt */}
        {!isExpanded && (
          <div
            className="cursor-pointer px-3 py-2"
            onClick={() => setOpenSceneId(scene.id)}
            title="Open the scene"
          >
            {stale && <StaleBeat beat={scene.beat!} />}
            {scene.title && (
              <h4 className="mb-1 text-xs font-semibold text-[var(--ink)]">
                {scene.title}
              </h4>
            )}
            <p className="line-clamp-3 text-xs leading-relaxed text-[var(--ink-muted)]">
              {snippet ? <Snippet text={snippet} /> : scene.summary || plainText(scene.content) || "Click to open..."}
            </p>
            {/* What the card holds: an outline of the scene, or its prose (#409), as the scene's flag says */}
            {isOutline(scene) ? (
              <p className="mt-1.5">
                <span className="rounded border border-dashed border-[var(--hairline)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Outline
                </span>
              </p>
            ) : (
              isWritten(scene) && (
                <p className="mt-1.5 text-[10px] text-[var(--ink-muted)]">{wordCount(scene.content).toLocaleString("en-US")} words</p>
              )
            )}
          </div>
        )}

        {/* Expanded view: full editing */}
        {isExpanded && (
          <div className="space-y-2 px-3 py-2" onClick={(e) => e.stopPropagation()}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              placeholder="Scene title"
              aria-label="Scene title"
              className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs font-semibold text-[var(--ink)] outline-none"
            />
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as Scene["category"]);
                updateScene(bookId, scene.id, {
                  category: e.target.value as Scene["category"],
                });
              }}
              className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-[10px] text-[var(--ink)] outline-none"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            {canLabel && (
              <select
                aria-label="Beat"
                value={scene.beat ?? NO_BEAT}
                onChange={(e) =>
                  updateScene(bookId, scene.id, {
                    beat: e.target.value === NO_BEAT ? null : e.target.value,
                  })
                }
                className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-[10px] text-[var(--ink)] outline-none"
                title="The beat this scene does in the active framework"
              >
                <option value={NO_BEAT}>No beat</option>
                {labels.map((label) => (
                  <option key={label} value={label}>
                    {label}
                  </option>
                ))}
                {stale && <option value={scene.beat!}>{scene.beat} (stale)</option>}
              </select>
            )}
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                debouncedSave("content", e.target.value);
              }}
              placeholder="What happens in this scene…"
              aria-label="What happens in this scene"
              rows={6}
              className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
            />
            <button
              onClick={handleSave}
              className="rounded bg-[var(--primary)] px-3 py-1 text-[10px] font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
            >
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * A search snippet, its <b>…</b> matches rendered as elements: the text is
 * the user's own, but it is never handed to the DOM as HTML.
 */
function Snippet({ text }: { text: string }) {
  return (
    <>
      {text.split(/<\/?b>/).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-[var(--surface-peach)] px-0.5 text-[var(--ink)]">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * A beat left over from another framework. A live beat is shown as colour,
 * the strip at the top of the card; a stale one has no hue in the band to
 * borrow, so it is the one case that still needs words.
 */
function StaleBeat({ beat }: { beat: string }) {
  return (
    <span
      className="mb-1 inline-block rounded bg-[var(--surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--ink-muted)] line-through"
      title={`This scene claims "${beat}", a beat of another framework — pick one of the active framework`}
    >
      ◆ {beat}
    </span>
  );
}
