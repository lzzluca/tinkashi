import { useState, useCallback, useEffect } from "react";
import {
  bookChapters,
  inNarrativeOrder,
  isWritten,
  FRAMEWORK_BEATS,
  type Beat,
  type Framework,
  type Scene,
  type SceneCategory,
  type SceneSearchHit,
} from "@ink/shared";
import { api } from "../../lib/api";
import { chapterOrder, pointerSide, useNovelStore, type Side } from "../../store/useNovelStore";
import { ACCEPT_WHILE_WRITING, useUIStore } from "../../store/useUIStore";
import { beatColor, CATEGORY_OPTIONS, FRAMEWORK_OPTIONS } from "./constants";
import GuideLink from "../GuideLink";
import ChapterHeading, { CHAPTER_DRAG_TYPE } from "./ChapterHeading";
import SceneCard from "./SceneCard";
import { beatCoverage, cardDrop, insertionPoint, landingSide, replacedBy, type BeatClaim } from "./timeline";
import ScenePanel from "./ScenePanel";

const CATEGORY_FILTERS: { id: SceneCategory | "all"; label: string }[] = [
  { id: "all", label: "All categories" },
  ...CATEGORY_OPTIONS,
];

/** The drop area of the scenes in no chapter, among the chapters' ids. */
const LOOSE = "loose";
const DROP_OUTLINE = " rounded outline-2 outline-offset-4 outline-[color:var(--primary)]";
/**
 * Where a dragged chapter would land: a line over the gap above or below the
 * chapter under the pointer, with a pill naming the chapter. Out of the flow
 * and with no height, so nothing shifts; the pointer goes through it.
 */
const LANDING_LINE = "pointer-events-none absolute inset-x-0 z-10 flex h-0 items-center gap-2";
/** The middle of the gap between two chapters (`gap-3`). */
const LANDING_AT: Record<Side, string> = { before: "-top-1.5", after: "-bottom-1.5" };
/** A chapter just moved: outlined and pulsing for a moment, so that it is found where it went. */
const LANDED = " rounded outline-2 outline-offset-4 outline-[color:var(--primary)] animate-pulse";
const LANDED_MS = 1500;
const DROP_BOX =
  "w-full rounded border border-dashed border-[var(--ink-muted)] px-3 py-4 text-center text-xs text-[var(--ink-muted)]";

export default function ScenesSection({ bookId }: { bookId: string }) {
  const scenes = useNovelStore((s) => s.scenes);
  const chapterRows = useNovelStore((s) => s.chapters);
  const createScene = useNovelStore((s) => s.createScene);
  const acceptProposals = useNovelStore((s) => s.acceptProposals);
  const inkWriting = useUIStore((s) => s.inkWriting);
  const discardProposals = useNovelStore((s) => s.discardProposals);
  const reorderScenes = useNovelStore((s) => s.reorderScenes);
  const moveScene = useNovelStore((s) => s.moveScene);
  const moveSceneToEnd = useNovelStore((s) => s.moveSceneToEnd);
  const moveChapter = useNovelStore((s) => s.moveChapter);
  const addChapter = useNovelStore((s) => s.addChapter);
  const sceneViewMode = useNovelStore((s) => s.sceneViewMode);
  const setSceneViewMode = useNovelStore((s) => s.setSceneViewMode);
  const expandedSceneId = useNovelStore((s) => s.expandedSceneId);
  const setExpandedSceneId = useNovelStore((s) => s.setExpandedSceneId);
  const openSceneId = useNovelStore((s) => s.openSceneId);
  const setOpenSceneId = useNovelStore((s) => s.setOpenSceneId);
  const framework = useNovelStore((s) => s.meta?.framework ?? "none");
  const setFramework = useNovelStore((s) => s.setFramework);
  const loadState = useNovelStore((s) => s.loadState);
  const revision = useNovelStore((s) => s.revision);

  const [categoryFilter, setCategoryFilter] = useState<SceneCategory | "all">("all");
  // What is being dragged, and the drop area under the pointer: a chapter's id or LOOSE.
  const [dragging, setDragging] = useState<"scene" | "chapter" | null>(null);
  const [dropArea, setDropArea] = useState<string | null>(null);
  // The scene being dragged and the card under it: a line where it would land.
  const [draggedScene, setDraggedScene] = useState<string | null>(null);
  const [overCard, setOverCard] = useState<string | null>(null);
  // The chapter being dragged, and the one a drop has just placed: shown for a moment.
  const [grabbed, setGrabbed] = useState<string | null>(null);
  // Where the chapter dragged would land: before or after another. Null where a drop would change nothing.
  const [landing, setLanding] = useState<{ beside: string; side: Side } | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  useEffect(() => {
    if (!landed) return;
    const timer = window.setTimeout(() => setLanded(null), LANDED_MS);
    return () => window.clearTimeout(timer);
  }, [landed]);

  // Full-text search, the same the agent's searchScenes tool uses: the
  // timeline keeps only the scenes found, each card showing the passage
  // around the match. Null when there is no query.
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Map<string, string> | null>(null);
  // Derived, not set from the effect: the effect runs on every piece of the writer's text, and a state set
  // there is one more nested update each time; React refuses the 51st of a burst (GitHub issue #395).
  const hits = query.trim() ? found : null;
  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    let stale = false;
    const timer = window.setTimeout(async () => {
      const found = await api.get<SceneSearchHit[]>(`/novel/${bookId}/scenes/search?q=${encodeURIComponent(q)}`);
      if (!stale) setFound(new Map(found.map((h) => [h.sceneId, h.snippet])));
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, bookId, scenes]);

  // The narrative order is read off the chapters, whatever the view shows.
  const narrative = inNarrativeOrder(chapterRows, scenes);
  const sorted =
    sceneViewMode === "narrative" ? narrative : [...scenes].sort((a, b) => a.chronologicalOrder - b.chronologicalOrder);

  const filtered = sorted.filter(
    (s) => (categoryFilter === "all" || s.category === categoryFilter) && (hits === null || hits.has(s.id)),
  );

  const { chapters } = bookChapters(chapterRows, scenes);
  const chapterOf = new Map(chapters.flatMap((c) => c.scenes.map((s) => [s.id, c] as const)));

  // Coverage is a set, not a position: it holds in either view. Where a new
  // scene lands is always read off the narrative order, which is the telling.
  const frameworkBeats = FRAMEWORK_BEATS[framework];
  const positions = new Map(sorted.map((s, i) => [s.id, i]));
  // Proposals are not the book yet: they claim no beat and replace nothing
  // until accepted.
  const proposals = scenes.filter((s) => s.status === "proposed");
  /** The scenes that are the book: accepted, not Ink's proposals. */
  const book = scenes.filter((s) => s.status !== "proposed");
  const waiting = replacedBy(scenes);
  const coverage = beatCoverage(narrative.filter((s) => s.status === "accepted"));

  const handleDragStart = useCallback(
    (e: React.DragEvent, sceneId: string) => {
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", sceneId);
      setDraggedScene(sceneId);
    },
    [],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: string) => {
      e.preventDefault();
      const sourceId = e.dataTransfer.getData("text/plain");
      // No scene in the drop: a chapter, which the card's drop area takes.
      if (!sourceId) return;
      // A card is inside a drop area, which would send the scene to its end.
      e.stopPropagation();
      // The full list, not the filtered view: what the drop means is `cardDrop`'s to say.
      const drop = cardDrop(sceneViewMode, sorted, sourceId, targetId);
      if (!drop) return;
      if ("move" in drop) moveScene(bookId, drop.move.sceneId, drop.move.ontoSceneId);
      else reorderScenes(bookId, drop.reorder);
    },
    [sorted, bookId, reorderScenes, moveScene, sceneViewMode],
  );

  /**
   * A place with no card takes a drop too, in the narrative view: a chapter
   * (its heading, its row) or the loose scenes' row (null). The scene goes to
   * the end of that group. A chapter over a chapter lands above or below it,
   * as the pointer's half says; over the loose scenes it lands nowhere.
   */
  const dropAreaProps = (chapterId: string | null) => ({
    onDragOver: (e: React.DragEvent) => {
      handleDragOver(e);
      if (dragging === "scene") setDropArea(chapterId ?? LOOSE);
      if (!grabbed) return;
      const side = pointerSide(e.currentTarget.getBoundingClientRect(), e.clientY);
      const next = chapterId && chapterOrder(chapterRows, grabbed, chapterId, side) ? { beside: chapterId, side } : null;
      setLanding((now) => (now?.beside === next?.beside && now?.side === next?.side ? now : next));
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setDropArea(null);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      const sourceId = e.dataTransfer.getData("text/plain");
      if (sourceId) moveSceneToEnd(bookId, sourceId, chapterId);
    },
  });
  const dropOutline = (chapterId: string | null) => (dropArea === (chapterId ?? LOOSE) ? DROP_OUTLINE : "");
  const grabbedLabel = chapters.find((ch) => ch.id === grabbed)?.label;

  const toggleExpand = (id: string) => {
    setExpandedSceneId(expandedSceneId === id ? null : id);
  };

  /**
   * A scene born where the user asked for it: claiming `beat`, right after
   * `afterSceneId` (first in the book when null). It opens for editing, the
   * way an accepted proposal does.
   */
  const addScene = async (beat: string | null, afterSceneId?: string | null) => {
    const created = await createScene(bookId, { beat, afterSceneId });
    setOpenSceneId(created.id);
  };

  const openScene = openSceneId ? scenes.find((s) => s.id === openSceneId) : undefined;
  if (openScene) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <ScenePanel
          scene={openScene}
          scenes={narrative}
          bookId={bookId}
          onClose={() => setOpenSceneId(null)}
        />
      </div>
    );
  }

  const card = (scene: Scene) => (
    <SceneCard
      key={`${scene.id}:${revision}`}
      scene={scene}
      bookId={bookId}
      index={positions.get(scene.id)!}
      replacedBy={waiting.get(scene.id) ?? []}
      snippet={hits?.get(scene.id)}
      chapter={sceneViewMode === "chronological" ? chapterOf.get(scene.id) : undefined}
      chapterLabel={chapterOf.get(scene.id)?.label}
      isExpanded={expandedSceneId === scene.id}
      onToggleExpand={() => toggleExpand(scene.id)}
      onDragStart={handleDragStart}
      onDragOver={(e) => {
        handleDragOver(e);
        setOverCard(scene.id);
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setOverCard(null);
      }}
      onDrop={(e, id) => {
        setOverCard(null);
        handleDrop(e, id);
      }}
      landing={draggedScene && overCard === scene.id ? landingSide(sorted, draggedScene, scene.id) : null}
    />
  );

  const loose = filtered.filter((s) => !chapterOf.has(s.id));
  // With chapters and no loose scene there is no row to drop on before the first chapter.
  const headStrip = dragging === "scene" && chapters.length > 0 && scenes.every((s) => chapterOf.has(s.id));
  const accepted = filtered.filter((s) => s.status === "accepted").length;
  const proposed = scenes.filter((s) => s.status === "proposed").length;
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="panel-prose flex flex-wrap items-center gap-3 rounded-b-none border-b border-[var(--hairline)] px-6 py-3">
        <h2 className="text-lg font-semibold text-[var(--ink)]">Scenes</h2>
        <span className="text-xs text-[var(--ink-muted)]">
          {accepted} scene{accepted === 1 ? "" : "s"}
          {proposed > 0 && ` · ${proposed} proposal${proposed === 1 ? "" : "s"}`}
        </span>

        {/* View mode toggle */}
        <div className="flex gap-1 rounded bg-[var(--surface)] p-0.5">
          <button
            onClick={() => setSceneViewMode("narrative")}
            aria-pressed={sceneViewMode === "narrative"}
            className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
              sceneViewMode === "narrative"
                ? "bg-[var(--canvas)] text-[var(--ink)] shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Narrative
          </button>
          <button
            onClick={() => setSceneViewMode("chronological")}
            aria-pressed={sceneViewMode === "chronological"}
            className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
              sceneViewMode === "chronological"
                ? "bg-[var(--canvas)] text-[var(--ink)] shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Chronological
          </button>
        </div>

        {/* Framework selector */}
        <select
          aria-label="Framework"
          value={framework}
          onChange={(e) => setFramework(bookId, e.target.value as Framework)}
          className="rounded border border-[var(--hairline)] bg-[var(--canvas)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
        >
          {FRAMEWORK_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        {/* Category filter */}
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as SceneCategory | "all")
          }
          className="rounded border border-[var(--hairline)] bg-[var(--canvas)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
        >
          {CATEGORY_FILTERS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        {/* Search box: words as written, title and content */}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the scenes…"
          aria-label="Search the scenes"
          title="Finds the scenes where these words appear, in the title or the text"
          className="w-44 rounded border border-[var(--hairline)] bg-[var(--canvas)] px-2 py-1 text-xs text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
        />

        {/* How much of the book is prose: an outline is not (#409) */}
        {book.length > 0 && (
          <span className="text-xs text-[var(--ink-muted)]" title="A scene marked as an outline is not written yet: change it in the open scene">
            {book.filter(isWritten).length} of {book.length} scenes written
          </span>
        )}

        {proposals.length > 0 && (
          <span className="ml-auto flex items-center gap-2 rounded border border-dashed border-[var(--primary)] px-2 py-1 text-xs text-[var(--ink)]">
            {proposals.length} proposal{proposals.length > 1 ? "s" : ""} from Ink
            <button
              onClick={() => {
                if (!inkWriting) acceptProposals(bookId, proposals.map((p) => p.id));
              }}
              aria-disabled={inkWriting}
              title={inkWriting ? ACCEPT_WHILE_WRITING : undefined}
              className={`rounded bg-[var(--primary)] px-2 py-0.5 text-[11px] font-medium text-[var(--on-primary)] ${
                inkWriting ? "cursor-default opacity-40" : "hover:bg-[var(--primary-hover)]"
              }`}
            >
              Accept all
            </button>
            <button
              onClick={() => discardProposals(bookId, proposals.map((p) => p.id))}
              className="rounded border border-[var(--hairline)] px-2 py-0.5 text-[11px] text-[var(--ink-muted)] hover:bg-[var(--surface)]"
            >
              Discard all
            </button>
          </span>
        )}
        {/* A chapter is added empty, at the end of the book: the next new scene lands in it. */}
        {sceneViewMode === "narrative" && (
          <button
            onClick={() => addChapter(bookId)}
            title="Adds an empty chapter at the end of the book"
            className={`${proposals.length > 0 ? "" : "ml-auto "}rounded border border-[var(--hairline)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface)]`}
          >
            + New chapter
          </button>
        )}
        <button
          onClick={() => addScene(null)}
          className={`${proposals.length > 0 || sceneViewMode === "narrative" ? "" : "ml-auto "}rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)]`}
        >
          + New scene
        </button>
      </div>

      {/* The framework's beats, and which of them a scene claims */}
      {frameworkBeats.length > 0 && (
        <div className="panel-prose flex flex-wrap items-center gap-1.5 rounded-none border-b border-[var(--hairline)] px-6 py-2">
          {frameworkBeats.map((beat, i) => (
            <BeatChip
              key={beat.label}
              beat={beat}
              hue={i}
              claim={coverage.get(beat.label)}
              onOpen={(sceneId) => setOpenSceneId(sceneId)}
              onWrite={() => addScene(beat.label, insertionPoint(coverage, frameworkBeats, i))}
            />
          ))}
        </div>
      )}

      {/* The timeline: cards read left to right, then wrap onto the next
          row like text — a book of forty scenes is forty cards on a page,
          not a strip that scrolls sideways past the viewport. */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6" style={{ scrollBehavior: "smooth" }}>
        {/* items-start keeps a card as tall as what it holds: as a flex
            child it would otherwise stretch to the tallest one in the row. */}
        {/* `drag` and not `dragstart`: a layout that changes inside dragstart
            (the strip below) can make Chrome end the drag at once. */}
        <div
          className="flex min-h-full flex-wrap content-start items-start gap-3"
          onDrag={() => setDragging((d) => d ?? "scene")}
          onDragEnd={() => {
            setDragging(null);
            setDropArea(null);
            setDraggedScene(null);
            setOverCard(null);
            setGrabbed(null);
            setLanding(null);
          }}
          // A chapter lands where its line says, wherever in the timeline it is
          // released: a gap between chapters takes the drop as a chapter does.
          onDragOver={(e) => {
            if (landing) handleDragOver(e);
          }}
          onDragLeave={(e) => {
            if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setLanding(null);
          }}
          onDrop={(e) => {
            const movedChapterId = e.dataTransfer.getData(CHAPTER_DRAG_TYPE);
            if (!movedChapterId || !landing) return;
            e.preventDefault();
            moveChapter(bookId, movedChapterId, landing.beside, landing.side);
            setLanded(movedChapterId);
            setLanding(null);
          }}
        >
            {filtered.length === 0 && loadState !== "loading" && (
              <div className="flex w-full self-stretch items-center justify-center text-sm text-[var(--ink-muted)]">
                {loadState === "failed"
                  ? "Couldn't load this book."
                  : hits !== null
                    ? `No scene has "${query.trim()}" in it.`
                    : categoryFilter === "all"
                      ? (
                        <p className="m-0">
                          No scenes yet. Write your plot, then ask Ink to break it into scenes. New here?{" "}
                          <GuideLink section="start" className="underline hover:text-[var(--ink)]">Read the guide</GuideLink>.
                        </p>
                      )
                      : "No scenes in this category."}
              </div>
            )}

            {/* The chronological order is another one: no headings there, each
                card names its chapter. In the narrative view a chapter is a
                row of its own under its heading, and a filter or a search keeps
                only the headings of chapters with a scene left to show. A
                chapter with no scene at all shows its heading. */}
            {sceneViewMode === "chronological"
              ? filtered.map(card)
              : [
                  (loose.length > 0 || headStrip) && (
                    <div
                      key={LOOSE}
                      className={`flex w-full flex-wrap items-start gap-3${dropOutline(null)}`}
                      {...dropAreaProps(null)}
                    >
                      {loose.map(card)}
                      {headStrip && <div className={DROP_BOX}>Drop here to place it before the first chapter</div>}
                    </div>
                  ),
                  ...chapters.map((chapter) => {
                    const shown = filtered.filter((s) => chapterOf.get(s.id) === chapter);
                    const narrowed = categoryFilter !== "all" || hits !== null;
                    return shown.length === 0 && (narrowed || chapter.scenes.length > 0) ? null : (
                      <div
                        key={`chapter-${chapter.id}`}
                        role="group"
                        aria-label={chapter.name}
                        className={`relative w-full${dropOutline(chapter.id)}${grabbed === chapter.id ? " opacity-40" : ""}${
                          landed === chapter.id ? LANDED : ""
                        }`}
                        {...dropAreaProps(chapter.id)}
                      >
                        {landing?.beside === chapter.id && (
                          <div className={`${LANDING_LINE} ${LANDING_AT[landing.side]}`}>
                            <span className="shrink-0 rounded-full bg-[var(--primary)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--on-primary)]">
                              {grabbedLabel} lands here
                            </span>
                            <span className="h-1 flex-1 rounded-sm bg-[var(--primary)]" />
                          </div>
                        )}
                        <ChapterHeading
                          chapter={chapter}
                          bookId={bookId}
                          onGrab={() => {
                            setDragging("chapter");
                            setGrabbed(chapter.id);
                          }}
                        />
                        {shown.length === 0 ? (
                          <div className={DROP_BOX}>Drop a scene here</div>
                        ) : (
                          <div className="flex flex-wrap items-start gap-3">{shown.map(card)}</div>
                        )}
                      </div>
                    );
                  }),
                ]}
        </div>
      </div>

    </div>
  );
}

/**
 * One beat of the framework: claimed by a scene that says what happens,
 * claimed only by empty scenes — declared, not planned — or claimed by no one.
 * Clicking goes to the scene, or writes it when there is none; a beat can take
 * more than one scene, so a claimed beat still offers to add another.
 */
function BeatChip({
  beat,
  hue,
  claim,
  onOpen,
  onWrite,
}: {
  beat: Beat;
  hue: number;
  claim: BeatClaim | undefined;
  onOpen: (sceneId: string) => void;
  onWrite: () => void;
}) {
  const state = !claim ? "uncovered" : claim.planned ? "planned" : "declared";
  const scenes = claim?.titles.map((t) => `“${t}”`).join(", ");
  const title = {
    planned: `${beat.label} — ${scenes}. Click to open it; + writes another scene for this beat.`,
    declared: `${beat.label} — ${scenes}, still empty: declared, not planned.`,
    uncovered: `${beat.label} — no scene claims it. Click to write one.`,
  }[state];

  // Three steps, so a beat claimed only by empty scenes cannot pass for a
  // written one: full colour, the same colour washed out and dashed, nothing.
  const style = {
    planned: { backgroundColor: beatColor(hue, 0.65), borderColor: "transparent" },
    declared: { backgroundColor: beatColor(hue, 0.16), borderColor: beatColor(hue, 0.5) },
    uncovered: undefined,
  }[state];

  return (
    <span
      className={`group flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${
        state === "planned"
          ? "border-solid text-[var(--ink)]"
          : "border-dashed text-[var(--ink-muted)]"
      } ${state === "uncovered" ? "border-[var(--hairline)] bg-[var(--field)]" : ""}`}
      style={style}
      title={title}
    >
      <button
        onClick={() => (claim ? onOpen(claim.lastSceneId) : onWrite())}
        className="max-w-[160px] truncate"
      >
        {state === "declared" && "◌ "}
        {beat.label}
      </button>
      {/* The count and the + stay visible: one chip per beat otherwise reads
          as a slot, hiding that a beat can be done by several scenes. */}
      {claim && (
        <span className="rounded-full bg-black/10 px-1 tabular-nums">
          {claim.titles.length}
        </span>
      )}
      <button
        onClick={onWrite}
        className="px-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
        title={`Another scene claiming ${beat.label}`}
        aria-label={`Another scene claiming ${beat.label}`}
      >
        +
      </button>
    </span>
  );
}
