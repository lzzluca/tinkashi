import { useState } from "react";
import { CHAPTER_KIND_LABELS, CHAPTER_KINDS, type Chapter, type ChapterKind, type Scene } from "@ink/shared";
import { useNovelStore } from "../../store/useNovelStore";

/** The menu's own word for the counted kind: among the other kinds, "Chapter" alone would not say it is numbered. */
const NUMBERED_CHAPTER = "Numbered chapter";

const KIND_OPTIONS: Record<ChapterKind, string> = { ...CHAPTER_KIND_LABELS, chapter: NUMBERED_CHAPTER };

/** What a dragged chapter's id travels under: a card's drop reads `text/plain` and finds nothing. */
export const CHAPTER_DRAG_TYPE = "application/x-chapter";

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

/**
 * The heading of a chapter, above its scenes in the narrative view: its
 * counted number or its kind, its title, how many scenes it has. It is also
 * where the chapter is renamed, changes kind and is removed — all of them
 * writes to the chapter, never to the scenes' text.
 */
export default function ChapterHeading({
  chapter,
  bookId,
  onGrab,
}: {
  chapter: Chapter<Scene>;
  bookId: string;
  /** The drag of the chapter begins. */
  onGrab: () => void;
}) {
  const setChapterKind = useNovelStore((s) => s.setChapterKind);
  const removeChapter = useNovelStore((s) => s.removeChapter);
  const moveChapter = useNovelStore((s) => s.moveChapter);
  const order = useNovelStore((s) => s.chapters);

  const proposals = chapter.scenes.filter((s) => s.status === "proposed").length;
  const at = order.findIndex((c) => c.id === chapter.id);
  // One place up is before the chapter above, one down after the chapter below.
  const moves = [
    { word: "up", beside: order[at - 1], side: "before" },
    { word: "down", beside: order[at + 1], side: "after" },
  ] as const;
  return (
    <div className="chapter-strip group mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {/* The grip only, not the whole heading: the title is a field to type and select in. */}
      <span
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData(CHAPTER_DRAG_TYPE, chapter.id);
          onGrab();
        }}
        title="Drag to move the chapter"
        aria-hidden="true"
        className="cursor-grab select-none rounded px-1 text-base leading-none text-[var(--ink)] hover:bg-[var(--field)] active:cursor-grabbing active:bg-[var(--field)]"
      >
        ⋮⋮
      </span>
      <h3 className="text-sm font-semibold text-[var(--ink)]">{chapter.label}</h3>
      {/* Keyed by the saved title: a title that changes under the field starts it again. */}
      <ChapterTitle key={chapter.title ?? ""} chapter={chapter} bookId={bookId} />
      <span className="text-xs text-[var(--ink-muted)]">
        {count(chapter.scenes.length - proposals, "scene")}
        {proposals > 0 && ` · ${count(proposals, "proposal")}`}
      </span>
      <span className="flex items-center gap-2 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        <select
          aria-label={`Kind of ${chapter.label}`}
          value={chapter.kind}
          onChange={(e) => setChapterKind(bookId, chapter.id, e.target.value as ChapterKind)}
          className="rounded border border-[var(--hairline)] bg-[var(--canvas)] px-1 py-0.5 text-[11px] text-[var(--ink)] outline-none"
        >
          {CHAPTER_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {KIND_OPTIONS[kind]}
            </option>
          ))}
        </select>
        {moves.map(({ word, beside, side }) => (
          <button
            key={word}
            disabled={!beside}
            onClick={() => beside && moveChapter(bookId, chapter.id, beside.id, side)}
            aria-label={`Move ${chapter.name} ${word}`}
            className="rounded border border-[var(--hairline)] px-1.5 py-0.5 text-[11px] text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[var(--ink-muted)]"
          >
            Move {word}
          </button>
        ))}
        <button
          onClick={() => removeChapter(bookId, chapter.id)}
          title="Remove the chapter heading: the scenes stay"
          aria-label={`Remove the chapter heading ${chapter.name}`}
          className="rounded border border-[var(--hairline)] px-1.5 py-0.5 text-[11px] text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
        >
          Remove heading
        </button>
      </span>
    </div>
  );
}

/** The chapter's title, typed in place and saved when the field is left. */
function ChapterTitle({ chapter, bookId }: { chapter: Chapter<Scene>; bookId: string }) {
  const renameChapter = useNovelStore((s) => s.renameChapter);
  const [title, setTitle] = useState(chapter.title ?? "");

  const saveTitle = () => {
    const next = title.trim();
    if (next !== (chapter.title ?? "")) renameChapter(bookId, chapter.id, next);
  };

  return (
    <input
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      onBlur={saveTitle}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      placeholder="Add a title"
      aria-label={`Title of ${chapter.label}`}
      className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1 text-sm text-[var(--ink)] outline-none hover:border-[var(--hairline)] placeholder:text-[var(--ink-muted)]"
    />
  );
}
