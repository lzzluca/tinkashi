import { useId, useMemo, useState, type ReactNode } from "react";
import { importChoiceKey, type Book, type ImportChoice, type ImportConflict, type ImportResult } from "@ink/shared";
import { useBookStore } from "../store/useBookStore";
import { useNovelStore } from "../store/useNovelStore";
import { useUIStore } from "../store/useUIStore";
import {
  guessRole,
  planImport,
  scanFolder,
  type FolderRole,
  type FolderScan,
  type ImportFile,
} from "../lib/bookFiles";
import GuideLink from "./GuideLink";
import { useModalDialog } from "./useModalDialog";

/** The title a book is made with, here and in the sidebar's "+". */
const NEW_BOOK_TITLE = "New Book";

const CHOICE_LABELS: Record<ImportChoice, string> = { replace: "Replace", keepBoth: "Keep both", skip: "Skip" };

const ROLE_OPTIONS: { id: FolderRole; label: string }[] = [
  { id: "scenes", label: "Scenes" },
  { id: "characters", label: "Characters" },
  { id: "notes", label: "Notes" },
  { id: "plot", label: "Plot" },
  { id: "ignore", label: "Ignore" },
];

/** What a conflict is called in its question; the plot and the instructions have a sentence of their own. */
const KIND_NAMES = { scene: "The scene", note: "The note", character: "The character" } as const;

/** There is one plot and one set of instructions: replaced or left, never kept twice. */
const single = (conflict: ImportConflict): boolean => conflict.kind === "plot" || conflict.kind === "instructions";

/**
 * The import into the open book: pick a folder, then confirm what each of its
 * subfolders is. What the book already has with another text is then asked
 * about, one thing at a time, and nothing is written before the last answer
 * (pitch 34); the comparison is the server's. Nothing is guessed silently — the roles come from the
 * folder names as a default the user sees and can change, every file is
 * listed under what it becomes, and every file that will not enter the book
 * is listed with the reason before the button. A file's type cannot be
 * changed after the import, so the preview is where a wrong one is caught.
 *
 * A native modal dialog: the browser moves the focus in and keeps it there,
 * closes on Esc, and gives the focus back to the opener on close(). Every way
 * out goes through close(), while the dialog is still in the document —
 * unmounting it open would drop the focus.
 */
export default function ImportBookDialog({ book: into, onClose }: { book: Book; onClose: () => void }) {
  const importInto = useNovelStore((s) => s.importInto);
  const renameBook = useBookStore((s) => s.renameBook);
  // A book just made and still as it was made takes the folder's name: the import is how it began.
  const untouched = useNovelStore(
    (s) =>
      into.title === NEW_BOOK_TITLE &&
      s.bookId === into.id &&
      s.loadState === "ready" &&
      s.scenes.length + s.notes.length + s.characters.length === 0 &&
      !s.meta?.plot &&
      !s.meta?.instructions,
  );
  const [folderName, setFolderName] = useState("");
  const showError = useUIStore((s) => s.showError);

  const [scan, setScan] = useState<FolderScan | null>(null);
  const [roles, setRoles] = useState<Record<string, FolderRole>>({});
  const [plotFile, setPlotFile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The question: the conflicts still to answer, the answers so far, and what the book already has unchanged.
  const [asking, setAsking] = useState<ImportConflict[]>([]);
  const [asked, setAsked] = useState(0);
  const [choices, setChoices] = useState<Record<string, ImportChoice>>({});
  const [same, setSame] = useState<ImportConflict[]>([]);
  const [toAll, setToAll] = useState(false);
  const [done, setDone] = useState<Extract<ImportResult, { status: "done" }> | null>(null);

  const { ref, close, closeOnBackdrop } = useModalDialog();

  const pickFolder = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setBusy(true);
    try {
      // webkitRelativePath is "<picked folder>/<path inside>": the first
      // segment names the folder. Files dropped one by one have no path and
      // land at the root.
      const files: ImportFile[] = await Promise.all(
        [...list].map(async (f) => ({
          path: f.webkitRelativePath ? f.webkitRelativePath.split("/").slice(1).join("/") : f.name,
          text: await f.text(),
        })),
      );
      const scanned = scanFolder(files);
      const guessed = Object.fromEntries(scanned.folders.map((f) => [f.name, guessRole(f.name)]));
      setScan(scanned);
      setRoles(guessed);
      setFolderName(list[0]!.webkitRelativePath.split("/")[0] ?? "");
      setPlotFile(firstPlotFile(scanned, guessed));
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const plotFolder = scan?.folders.find((f) => roles[f.name] === "plot") ?? null;

  const plan = useMemo(
    () => (scan ? planImport({ scan, roles, plotFile }) : null),
    [scan, roles, plotFile],
  );

  const setRole = (folder: string, role: FolderRole) => {
    const next = { ...roles, [folder]: role };
    setRoles(next);
    if (scan) setPlotFile(firstPlotFile(scan, next, plotFile));
  };

  /** Sends the folder with the choices made so far: the book is written, or the conflicts with no choice are asked. */
  const submit = async (chosen: Record<string, ImportChoice>) => {
    if (!plan) return;
    setBusy(true);
    // Read before the import fills the book.
    const named = untouched && folderName.trim();
    try {
      const result = await importInto(into.id, { ...plan.book, choices: chosen });
      if (result.status === "done") {
        setAsking([]);
        setDone(result);
        if (named) await renameBook(into.id, named);
      } else {
        setChoices(chosen);
        setSame(result.same);
        setAsking(result.conflicts.filter((c) => !(importChoiceKey(c) in chosen)));
        setAsked(0);
        setToAll(false);
      }
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const conflict = asking[asked];
  /** One answer; with "apply to all", the answer to every conflict still to ask that can take it. */
  const answer = (choice: ImportChoice) => {
    const takes = (c: ImportConflict) => choice !== "keepBoth" || !single(c);
    const answered = toAll ? asking.slice(asked).filter(takes) : [conflict!];
    const chosen = { ...choices, ...Object.fromEntries(answered.map((c) => [importChoiceKey(c), choice])) };
    const left = asking.filter((c) => !(importChoiceKey(c) in chosen));
    setChoices(chosen);
    if (left.length === 0) void submit(chosen);
    else {
      // Only what "apply to all" could not answer is left: asked one by one, counted from one again.
      setAsking(toAll ? left : asking);
      setAsked(toAll ? 0 : asked + 1);
      setToAll(false);
    }
  };

  const { book, files, skipped } = plan ?? { book: null, files: null, skipped: [] };
  const chapters = book?.scenes.filter((s) => s.chapterKind).length ?? 0;
  /** The files that were read: the text files picked, not hidden. */
  const read = scan ? scan.rootFiles.length + scan.folders.reduce((n, f) => n + f.files.length, 0) + scan.notText.length : 0;

  return (
    <dialog
      ref={ref}
      aria-labelledby="import-dialog-title"
      onClose={onClose}
      // While it reads or imports nothing closes it, as Cancel says: the work would carry on with no window.
      onCancel={(e) => {
        if (busy) e.preventDefault();
      }}
      onClick={(e) => {
        if (!busy) closeOnBackdrop(e);
      }}
      className="m-auto w-[calc(100vw-32px)] max-w-xl rounded-lg bg-[var(--canvas)] p-0 text-[var(--ink)] shadow-xl backdrop:bg-black/30"
    >
      <div className="flex max-h-[calc(100vh-32px)] flex-col">
        <div className="border-b border-[var(--hairline)] px-5 py-3">
          <h2 id="import-dialog-title" className="text-sm font-semibold text-[var(--ink)]">Import into {into.title}</h2>
          {!scan && (
            <>
              <ul
                aria-label="How a folder is read"
                className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[var(--ink-muted)]"
              >
                <li>A folder of markdown files, with no folders inside, is imported as scenes.</li>
                <li>
                  An underscore in front of a file name (<code>_ideas.md</code>) makes that file a note.
                </li>
                <li>
                  Folders named <code>scenes</code>, <code>characters</code>, <code>notes</code> and{" "}
                  <code>plot</code> are read as such; a folder inside <code>scenes</code> is a chapter.
                </li>
              </ul>
              <p className="mt-2 text-xs text-[var(--ink-muted)]">
                Nothing is created before the preview: you see what each file becomes, then import
                it into this book.{" "}
                <GuideLink section="import" className="underline hover:text-[var(--ink)]">
                  More on how a folder is read
                </GuideLink>
              </p>
            </>
          )}
        </div>

        {done ? (
          <p role="status" className="px-5 py-4 text-sm text-[var(--ink)]">
            {done.added} added, {done.replaced} replaced, {done.skipped} skipped
            {skipped.length > 0 && `, ${skipped.length} file${skipped.length === 1 ? "" : "s"} not imported`}.
          </p>
        ) : conflict ? (
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <fieldset disabled={busy} aria-labelledby="import-question" className="space-y-3">
              <p className="text-xs text-[var(--ink-muted)]">{asked + 1} of {asking.length}</p>
              <p id="import-question" className="text-sm text-[var(--ink)]">
                {conflict.kind === "plot" ? (
                  "The book already has a plot, with another text."
                ) : conflict.kind === "instructions" ? (
                  "The book already has instructions, with another text."
                ) : (
                  <>
                    {KIND_NAMES[conflict.kind]} <em>{conflict.title}</em> is already in the book, with another text.
                  </>
                )}
              </p>
              <div className="flex gap-2">
                {(single(conflict) ? (["replace", "skip"] as const) : (["replace", "keepBoth", "skip"] as const)).map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => answer(choice)}
                    className="rounded border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink)] hover:bg-[var(--surface)]"
                  >
                    {CHOICE_LABELS[choice]}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Replace puts the file's text in its place: the book's text is lost.
                {!single(conflict) && " Keep both adds the file with a number after its title."} Skip leaves the file out.
              </p>
              <label className="flex items-center gap-2 text-xs text-[var(--ink)]">
                <input type="checkbox" checked={toAll} onChange={(e) => setToAll(e.target.checked)} />
                Apply this choice to all
              </label>
            </fieldset>
            <FileGroup title="Already in the book, the same">
              {same.map((s, i) => (
                <li key={i}>{s.title}</li>
              ))}
            </FileGroup>
          </div>
        ) : (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <label className="block">
            <span className="block text-xs font-medium text-[var(--ink)]">Folder</span>
            {/* The browser's own button says "Choose files" on a folder picker: it stays, unseen, under ours. */}
            <input
              type="file"
              // Not in React's typings, but every browser honours it.
              {...{ webkitdirectory: "", directory: "" }}
              aria-label="Folder"
              multiple
              disabled={busy}
              onChange={(e) => pickFolder(e.target.files)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="mt-1 mr-3 inline-block cursor-pointer rounded border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--ink)] peer-focus-visible:outline-2 peer-disabled:cursor-default peer-disabled:opacity-50"
            >
              Choose a folder…
            </span>
            <span aria-hidden="true" className="text-xs text-[var(--ink-muted)]">
              {folderName}
            </span>
          </label>

          {scan && book && files && (
            <>
              {scan.folders.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium text-[var(--ink)]">What each folder is</p>
                <table className="w-full text-xs">
                  <tbody>
                    {scan.folders.map((folder) => (
                      <tr key={folder.name} className="border-t border-[var(--hairline)]">
                        <td className="py-1.5 pr-2 font-medium text-[var(--ink)]">
                          {folder.name}/
                        </td>
                        <td className="py-1.5 pr-2 text-[var(--ink-muted)]">
                          {folder.files.length} file{folder.files.length === 1 ? "" : "s"}
                        </td>
                        <td className="py-1.5 text-right">
                          <select
                            aria-label={`What ${folder.name}/ is`}
                            value={roles[folder.name] ?? "ignore"}
                            onChange={(e) => setRole(folder.name, e.target.value as FolderRole)}
                            className="rounded border border-[var(--hairline)] bg-[var(--canvas)] px-1.5 py-0.5 text-xs text-[var(--ink)]"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}

              {plotFolder && plotFolder.files.length > 1 && (
                <label className="block">
                  <span className="text-xs font-medium text-[var(--ink)]">
                    Which file in {plotFolder.name}/ is the plot
                  </span>
                  <span className="ml-1 text-xs text-[var(--ink-muted)]">— the others become notes</span>
                  <select
                    value={plotFile ?? ""}
                    onChange={(e) => setPlotFile(e.target.value)}
                    className="mt-1 w-full rounded border border-[var(--hairline)] bg-[var(--canvas)] px-1.5 py-1 text-xs text-[var(--ink)]"
                  >
                    {plotFolder.files.map((f) => (
                      <option key={f.path} value={f.path}>
                        {f.path}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="rounded border border-[var(--hairline)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]">
                <strong>{book.scenes.length}</strong> scene{book.scenes.length === 1 ? "" : "s"}
                {chapters > 0 && ` in ${chapters} chapter${chapters === 1 ? "" : "s"}`} ·{" "}
                <strong>{book.characters.length}</strong> character{book.characters.length === 1 ? "" : "s"} ·{" "}
                <strong>{book.notes.length}</strong> note{book.notes.length === 1 ? "" : "s"}
                <p className="mt-1">
                  {files.plot
                    ? book.plot
                      ? `Plot: ${files.plot}`
                      : `Plot: ${files.plot} is empty: the book's plot stays as it is`
                    : "No plot file: the book starts without a plot, and you can write it later."}
                  {files.instructions &&
                    (book.instructions
                      ? ` · Instructions: ${files.instructions}`
                      : ` · Instructions: ${files.instructions} is empty: the book's instructions stay as they are`)}
                </p>
                <p className="mt-1 text-[var(--ink-muted)]">
                  {read} file{read === 1 ? "" : "s"} read
                  {scan.hidden > 0 && ` · ${scan.hidden} hidden file${scan.hidden === 1 ? "" : "s"} ignored`}
                </p>
                {skipped.length > 0 && (
                  <details className="mt-1 text-[var(--ink-muted)]">
                    <summary className="cursor-pointer">
                      {skipped.length} file{skipped.length === 1 ? "" : "s"} not imported
                    </summary>
                    <ul className="mt-1 max-h-32 overflow-y-auto pl-4">
                      {skipped.map((s) => (
                        <li key={s.path} className="list-disc">
                          {s.path} <span className="opacity-70">— {s.reason}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>

              <FileGroup title="Scenes" reason="in the order of the file names: numbers first, then A to Z">
                {files.scenes.map((name, i) => (
                  // Two headings of a file per type can share a name.
                  <li key={i}>{name}</li>
                ))}
              </FileGroup>
              <FileGroup title="Characters">
                {files.characters.map((name, i) => (
                  // Two headings of a file per type can share a name.
                  <li key={i}>{name}</li>
                ))}
              </FileGroup>
              <FileGroup title="Notes">
                {files.notes.map((note, i) => (
                  <li key={i}>
                    {note.name} <span className="opacity-70">— {note.reason}</span>
                  </li>
                ))}
              </FileGroup>

              <p className="text-xs text-[var(--ink-muted)]">
                A file in the wrong group? Cancel, add or remove the underscore in front of its
                name, and choose the folder again.
              </p>
            </>
          )}
        </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[var(--hairline)] px-5 py-3">
          <button
            onClick={close}
            disabled={busy}
            className="rounded border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)]"
          >
            {done ? "Close" : "Cancel"}
          </button>
          {!done && !conflict && (
            <button
              onClick={() => submit({})}
              disabled={busy || !book || book.scenes.length + book.characters.length + book.notes.length === 0}
              className="rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-40"
            >
              Import
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

/** The files that become one type, by name and read-only; nothing when there are none. */
function FileGroup({ title, reason, children }: { title: string; reason?: string; children: ReactNode[] }) {
  const id = useId();
  if (children.length === 0) return null;
  return (
    <div className="text-xs">
      <h3 id={id} className="inline font-medium text-[var(--ink)]">
        {title}
      </h3>
      {reason && <span className="ml-1 text-[var(--ink-muted)]">— {reason}</span>}
      {/* Focusable so that a long list scrolls from the keyboard too. */}
      <ul
        aria-labelledby={id}
        tabIndex={0}
        className="mt-1 max-h-32 overflow-y-auto rounded border border-[var(--hairline)] px-3 py-1.5 text-[var(--ink-muted)]"
      >
        {children}
      </ul>
    </div>
  );
}

/**
 * The plot file: `plot.md` at the root if there is one, else the first file
 * of the folder mapped to "plot" — kept if it is still in that folder.
 */
function firstPlotFile(
  scan: FolderScan,
  roles: Record<string, FolderRole>,
  current: string | null = null,
): string | null {
  const folder = scan.folders.find((f) => roles[f.name] === "plot");
  if (folder?.files.some((f) => f.path === current)) return current;
  const root = scan.rootFiles.find((f) => f.path.toLowerCase() === "plot.md");
  return root?.path ?? folder?.files[0]?.path ?? null;
}
