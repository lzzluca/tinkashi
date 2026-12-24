import type { Note, NoteInput } from "@ink/shared";
import { useNovelStore } from "../../store/useNovelStore";
import { useUIStore } from "../../store/useUIStore";
import RowList, { type RowKind } from "./RowList";

type NoteDraft = Required<NoteInput>;

const NOTES: RowKind<Note, NoteDraft> = {
  what: "note",
  heading: "Notes",
  nouns: "notes",
  none: "No notes yet. Add the first one!",
  name: (note) => note.title || "Untitled",
  searched: (note) => [note.title, note.content],
  beside: (note) =>
    note.content && <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)] line-clamp-3">{note.content}</p>,
  draft: (note) => ({ title: note.title, content: note.content }),
  blank: { title: "", content: "" },
  fields: (draft, typed, isNew) => (
    <>
      <input
        autoFocus={isNew}
        defaultValue={draft.title}
        onChange={(e) => typed({ title: e.target.value })}
        className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-sm font-medium text-[var(--ink)] outline-none"
        placeholder="Title"
        aria-label="Title"
      />
      <textarea
        defaultValue={draft.content}
        onChange={(e) => typed({ content: e.target.value })}
        className="min-h-0 w-full flex-1 resize-none rounded border border-[var(--hairline)] bg-[var(--field)] p-2 text-sm leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
        placeholder="Note content..."
        aria-label="Note"
      />
    </>
  ),
};

export default function NotesSection({ bookId }: { bookId: string }) {
  const notes = useNovelStore((s) => s.notes);
  const createNote = useNovelStore((s) => s.createNote);
  const updateNote = useNovelStore((s) => s.updateNote);
  const deleteNote = useNovelStore((s) => s.deleteNote);
  const reorderNotes = useNovelStore((s) => s.reorderNotes);
  const notesView = useUIStore((s) => s.notesView);
  const setNotesView = useUIStore((s) => s.setNotesView);

  return (
    <RowList
      kind={NOTES}
      rows={notes}
      create={() => createNote(bookId)}
      save={(id, draft) => updateNote(bookId, id, draft)}
      remove={(id) => deleteNote(bookId, id)}
      reorder={(ids) => reorderNotes(bookId, ids)}
      view={notesView}
      onView={setNotesView}
    />
  );
}
