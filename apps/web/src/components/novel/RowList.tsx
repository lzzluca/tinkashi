import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { matchesQuery } from "../../lib/search";
import { unsaved } from "../../lib/unsaved";
import { useNovelStore } from "../../store/useNovelStore";
import { useUIStore, type ListView } from "../../store/useUIStore";
import { useAutosave } from "./useAutosave";
import SearchField from "./SearchField";
import NoMatch from "./NoMatch";
import DeleteButton from "./DeleteButton";
import { dragOrderProps } from "./dragOrder";
import ListOrGrid, { cardsClass } from "./ListOrGrid";

/** The card a dragged one would take the place of: an outline, not a line, since the cards may stand in a grid. */
const DROP_OUTLINE = " outline-2 outline-offset-2 outline-[color:var(--primary)]";

/** What tells the list of notes from the list of characters: the words, and what a row holds. `D` is what the open row's fields hold. */
export interface RowKind<R extends { id: string }, D extends Record<string, string>> {
  /** The row's noun, and the key its unsaved text goes by. */
  what: "note" | "character";
  heading: string;
  /** The plural, as the search and the way back say it. */
  nouns: string;
  /** What the list says while the book has none. */
  none: string;
  /** The name a row goes by, also when it has none of its own. */
  name: (row: R) => string;
  /** The texts a search reads. */
  searched: (row: R) => string[];
  /** On a card: under the name, and under the whole card. */
  beside: (row: R) => ReactNode;
  below?: (row: R) => ReactNode;
  draft: (row: R) => D;
  /** What the fields of a row just made hold. */
  blank: D;
  /** The fields of an open row; `typed` takes what one of them now holds. A new row's first field takes the focus. */
  fields: (draft: D, typed: (change: Partial<D>) => void, isNew: boolean) => ReactNode;
}

interface Props<R extends { id: string }, D extends Record<string, string>> {
  kind: RowKind<R, D>;
  rows: R[];
  /** Resolves with the row the server made. */
  create: () => Promise<R>;
  save: (id: string, draft: D) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /** Every row's id, in the order the list takes. */
  reorder: (ids: string[]) => Promise<void>;
  /** For a list the user may also see as a grid: the view chosen, and the choice. */
  view?: ListView;
  onView?: (view: ListView) => void;
}

/**
 * A row open in place of the list: its fields, to read and to write in, saved by themselves.
 * Going back from one with nothing in it deletes it (`leave`): a click by mistake leaves no empty row in the list.
 */
function RowOpen<D extends Record<string, string>>({
  saveKey,
  saved,
  save,
  leave,
  back,
  onBack,
  children,
}: {
  saveKey: string;
  saved: D;
  save: (draft: D) => Promise<void>;
  leave: () => Promise<void>;
  back: string;
  onBack: () => void;
  children: (typed: (change: Partial<D>) => void) => ReactNode;
}) {
  const showError = useUIStore((s) => s.showError);
  const { typed, draft, cancel } = useAutosave(saveKey, saved, save);
  const goBack = () => {
    if (Object.values(draft()).every((text) => !text.trim())) {
      cancel();
      leave().catch(showError);
    }
    onBack();
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-6">
      <button onClick={goBack} className="mb-2 self-start text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]">
        <span aria-hidden="true">← </span>
        {back}
      </button>
      {children(typed)}
    </div>
  );
}

/** The row in place of the list: one of the book's, or one just asked of the server (`key` is what its unsaved text goes by). */
type Open<R> = { id: string } | { created: Promise<R>; key: string };

/**
 * The list behind Notes and Characters: the search, the order by drag, and a
 * row open in place of the list. A new row opens at once, before the server
 * has answered, ready to write in. A click anywhere on a card opens it (the
 * name is the button the keyboard finds); dropped on another card, a card
 * takes its place.
 */
export default function RowList<R extends { id: string }, D extends Record<string, string>>({ kind, rows, create, save, remove, reorder, view = "list", onView }: Props<R, D>) {
  const loadState = useNovelStore((s) => s.loadState);
  const revision = useNovelStore((s) => s.revision);
  const showError = useUIStore((s) => s.showError);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Open<R> | null>(null);
  const made = useRef(0);
  // A card of Ink's leads to one of this list's rows: it opens, once.
  const toOpen = useUIStore((s) => (s.rowToOpen?.what === kind.what ? s.rowToOpen.id : null));
  const setRowToOpen = useUIStore((s) => s.setRowToOpen);
  useEffect(() => {
    if (toOpen === null) return;
    setOpen({ id: toOpen });
    setRowToOpen(null);
  }, [toOpen, setRowToOpen]);
  // While a card is dragged: which one, and the card under the pointer, the place it would take.
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [landing, setLanding] = useState<string | null>(null);
  const shown = rows.filter((r) => matchesQuery(query, kind.searched(r)));
  const back = `Back to ${kind.nouns}`;

  const openNew = () => {
    const created = create();
    const mine = { created, key: `${kind.what}:new:${(made.current += 1)}` };
    setOpen(mine);
    created.catch((err: unknown) => {
      unsaved.clear(mine.key);
      showError(err);
      setOpen((now) => (now === mine ? null : now));
    });
  };

  if (open && "created" in open) {
    return (
      <RowOpen
        key={open.key}
        saveKey={open.key}
        saved={kind.blank}
        save={(d) => open.created.then((row) => save(row.id, d))}
        leave={() => open.created.then((row) => remove(row.id))}
        back={back}
        onBack={() => setOpen(null)}
      >
        {(typed) => kind.fields(kind.blank, typed, true)}
      </RowOpen>
    );
  }
  const row = open && rows.find((r) => r.id === open.id);
  if (row) {
    const draft = kind.draft(row);
    return (
      <RowOpen
        key={`${row.id}:${revision}`}
        saveKey={`${kind.what}:${row.id}`}
        saved={draft}
        save={(d) => save(row.id, d)}
        leave={() => remove(row.id)}
        back={back}
        onBack={() => setOpen(null)}
      >
        {(typed) => kind.fields(draft, typed, false)}
      </RowOpen>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[var(--ink)]">{kind.heading}</h2>
        <div className="flex items-center gap-3">
          {onView && <ListOrGrid view={view} onView={onView} />}
          <button
            onClick={openNew}
            className="rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
          >
            + New {kind.what}
          </button>
        </div>
      </div>

      {rows.length > 0 && <SearchField label={`Search ${kind.nouns}`} value={query} onChange={setQuery} />}

      <div className={cardsClass(view)}>
        {shown.map((row) => {
          // A filtered list is not the whole order: nothing is dragged in it.
          const drag = query ? undefined : dragOrderProps(row.id, rows.map((r) => r.id), (ids) => reorder(ids).catch(showError));
          return (
          <div
            key={`${row.id}:${revision}`}
            {...drag}
            {...(drag && {
              onDragStart: (e: DragEvent) => {
                drag.onDragStart(e);
                setGrabbed(row.id);
              },
              onDragOver: (e: DragEvent) => {
                drag.onDragOver(e);
                setLanding(grabbed !== null && grabbed !== row.id ? row.id : null);
              },
              onDragLeave: (e: DragEvent) => {
                if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setLanding(null);
              },
              onDrop: (e: DragEvent) => {
                drag.onDrop(e);
                setLanding(null);
              },
              onDragEnd: () => {
                setGrabbed(null);
                setLanding(null);
              },
            })}
            onClick={() => setOpen({ id: row.id })}
            className={`cursor-pointer rounded-lg border border-[var(--hairline)] bg-[var(--surface)] p-4${
              grabbed === row.id ? " opacity-40" : ""
            }${landing === row.id ? DROP_OUTLINE : ""}`}
          >
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  <button className="text-left">{kind.name(row)}</button>
                </h3>
                {kind.beside(row)}
              </div>
              {/* Delete is not a way in. */}
              <div className="ml-2 flex gap-1" onClick={(e) => e.stopPropagation()}>
                <DeleteButton name={kind.name(row)} onDelete={() => remove(row.id)} />
              </div>
            </div>
            {kind.below?.(row)}
          </div>
          );
        })}
      </div>
      {rows.length > 0 && shown.length === 0 && <NoMatch noun={kind.nouns} query={query} onShowAll={() => setQuery("")} />}
      {rows.length === 0 && loadState !== "loading" && (
        <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
          {loadState === "failed" ? "Couldn't load this book." : kind.none}
        </p>
      )}
    </div>
  );
}
