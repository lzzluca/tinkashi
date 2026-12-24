import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkMarks from "../../lib/remarkMarks";
import getCaretCoordinates from "textarea-caret";
import { breakAfter, changedSpan, isBlankLine, toggleWrap, wrappedSpan, type Edit } from "../../lib/wrappedSpan";
import { sourceOffsetAt, sourceOffsetOf } from "../../lib/sourceOffset";
import { beatLabels, isBeatStale, isOutline, wordCount, type Scene } from "@ink/shared";
import { useNovelStore } from "../../store/useNovelStore";
import { unsaved } from "../../lib/unsaved";
import { Head } from "../../ink/parts";
import { ACCEPT_WHILE_WRITING, useUIStore } from "../../store/useUIStore";
import { CATEGORY_OPTIONS, getCategoryInfo } from "./constants";

/** Empty option value of the beat select: HTML options carry strings only. */
const NO_BEAT = "";

/** What Ink can do with an open outline, its advice first: each is a message to Ink about the scene by its number. */
const OUTLINE_ASKS: { label: string; message: (n: number) => string }[] = [
  {
    label: "Ask Ink what's next",
    message: (n) => `What comes next for scene ${n}: split it into smaller scenes, or write its prose? Tell me which and why, and do nothing yet.`,
  },
  { label: "Split into scenes", message: (n) => `Split scene ${n} into smaller scenes.` },
  { label: "Ask Ink for a draft", message: (n) => `Write the prose of scene ${n}.` },
];

/** A key pressed inside an open dialog is the dialog's: its Esc closes it, not the scene behind. */
const inDialog = (e: KeyboardEvent) => e.target instanceof Element && e.target.closest("dialog[open]") !== null;


/**
 * A scene open in the centre column: reading width, a plain textarea,
 * autosaved — the final form of the editor (`docs/product/ux.md`). The
 * timeline shrinks to a strip above it, the chat stays on the right. A
 * proposal replacing a scene shows the current scene next to the proposed
 * one, and is accepted or discarded from here.
 */
export default function ScenePanel({
  scene,
  scenes,
  bookId,
  onClose,
}: {
  scene: Scene;
  /** The book's scenes in narrative order, whichever view the scene was opened from: a scene's number here is the one Ink uses. */
  scenes: Scene[];
  bookId: string;
  onClose: () => void;
}) {
  const updateScene = useNovelStore((s) => s.updateScene);
  const acceptProposals = useNovelStore((s) => s.acceptProposals);
  const inkWriting = useUIStore((s) => s.inkWriting);
  const discardProposals = useNovelStore((s) => s.discardProposals);
  const setOpenSceneId = useNovelStore((s) => s.setOpenSceneId);
  const framework = useNovelStore((s) => s.meta?.framework ?? "none");
  const revision = useNovelStore((s) => s.revision);

  const proposed = scene.status === "proposed";
  const askInk = useUIStore((s) => s.askInk);
  const sceneNumber = scenes.findIndex((s) => s.id === scene.id) + 1;
  const replaced = scene.replaces ? scenes.find((s) => s.id === scene.replaces) : undefined;
  const labels = beatLabels(framework);
  const stale = scene.beat !== null && isBeatStale(scene.beat, framework);
  const cat = getCategoryInfo(scene.category);
  // Whether the scene had text when it was opened: the outline's bar appears then, never under the writer's
  // first lines, where it would push the text field down.
  const [opened, setOpened] = useState({ id: scene.id, withText: isOutline(scene) });
  if (opened.id !== scene.id) setOpened({ id: scene.id, withText: isOutline(scene) });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !inDialog(e)) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    // A click on the room around the panel closes the scene, as Esc does: the text saves by itself. Only a click on
    // the room itself: one that lands on the panel or on the strip is not for the room.
    <div
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* The strip: one chip per scene, the open one highlighted; on the room, above the panel */}
      <div className="mx-auto flex w-full max-w-[var(--prose-width)] flex-wrap items-center gap-1 px-6 py-2">
        <button
          onClick={onClose}
          className="mr-2 rounded border border-[var(--hairline)] px-2 py-0.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
          title="Back to the timeline (Esc)"
        >
          ← Timeline
        </button>
        {scenes.map((s, i) => {
          const c = getCategoryInfo(s.category);
          const open = s.id === scene.id;
          return (
            <button
              key={s.id}
              onClick={() => setOpenSceneId(s.id)}
              title={s.title || "Untitled"}
              aria-label={`Scene ${i + 1}: ${s.title || "Untitled"}`}
              aria-current={open ? "true" : undefined}
              className={`h-5 min-w-5 rounded px-1 text-[10px] font-semibold ${
                s.status === "proposed" ? "border border-dashed" : "border"
              } ${open ? "ring-2 ring-[var(--primary)]" : ""}`}
              style={{ borderColor: c.color, backgroundColor: open ? c.color : c.bgColor, color: open ? "white" : c.color }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="panel-prose mx-auto flex min-h-0 w-full max-w-[var(--prose-width)] flex-1 flex-col overflow-hidden border border-[var(--panel-edge)]">
      {/* Header: what this scene is, and what to do with a proposal */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--hairline)] px-6 py-2 text-xs">
        <span className="font-bold uppercase tracking-wider" style={{ color: cat.color }}>
          {sceneNumber}.
        </span>
        <select
          aria-label="Category"
          value={scene.category}
          onChange={(e) => updateScene(bookId, scene.id, { category: e.target.value as Scene["category"] })}
          className="rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        {(labels.length > 0 || scene.beat !== null) && (
          <select
            aria-label="Beat"
            value={scene.beat ?? NO_BEAT}
            onChange={(e) => updateScene(bookId, scene.id, { beat: e.target.value === NO_BEAT ? null : e.target.value })}
            className="rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
            title="The beat this scene does in the active framework"
          >
            <option value={NO_BEAT}>No beat</option>
            {stale && <option value={scene.beat!}>{scene.beat} (stale)</option>}
            {labels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Outline or written"
          value={scene.outline ? "outline" : "written"}
          onChange={(e) => updateScene(bookId, scene.id, { outline: e.target.value === "outline" })}
          className="rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-xs text-[var(--ink)] outline-none"
          title="Whether the text is an outline of the scene or its prose"
        >
          <option value="outline">Outline</option>
          <option value="written">Written</option>
        </select>
        <span className="text-[var(--ink-muted)]">{wordCount(scene.content)} words</span>
        {proposed && (
          <span className="ml-auto flex items-center gap-2">
            <span className="text-[var(--ink-muted)]">
              {replaced ? "Proposal: replaces the current scene when accepted" : "Proposal: added to the book when accepted"}
            </span>
            <button
              onClick={() => {
                if (inkWriting) return;
                acceptProposals(bookId, [scene.id]);
                setOpenSceneId(replaced?.id ?? null);
              }}
              aria-disabled={inkWriting}
              title={inkWriting ? ACCEPT_WHILE_WRITING : undefined}
              className={`rounded bg-[var(--primary)] px-3 py-1 text-xs font-medium text-[var(--on-primary)] ${
                inkWriting ? "cursor-default opacity-40" : "hover:bg-[var(--primary-hover)]"
              }`}
            >
              Accept
            </button>
            <button
              onClick={() => {
                discardProposals(bookId, [scene.id]);
                setOpenSceneId(replaced?.id ?? null);
              }}
              className="rounded border border-[var(--hairline)] px-3 py-1 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)]"
            >
              Discard
            </button>
          </span>
        )}
      </div>

      {/* An outline: one line, the writer first, then what Ink can do with it (#409, #608) */}
      {!proposed && isOutline(scene) && opened.withText && (
        <div className="border-b border-[var(--hairline)] bg-[var(--surface)] px-6 py-2 text-xs">
          <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            <svg aria-hidden="true" viewBox="24 6 72 78" width="20" height="22" className="shrink-0">
              <Head eyeCls="" />
            </svg>
            This is your outline. Start writing whenever you're ready, or ask Ink for a hand.
          </p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {OUTLINE_ASKS.map(({ label, message }) => (
              <button
                key={label}
                onClick={() => {
                  if (!inkWriting) askInk(message(sceneNumber));
                }}
                aria-disabled={inkWriting}
                title={inkWriting ? "Ink is still answering. Ask when it has finished." : undefined}
                className={`rounded border border-[var(--hairline)] px-2.5 py-0.5 text-[11px] text-[var(--ink)] ${
                  inkWriting ? "cursor-default opacity-40" : "hover:bg-[var(--field)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The text: the proposal next to what it replaces, or the scene alone */}
      <div className="flex min-h-0 flex-1 gap-6 overflow-y-auto px-6 py-4">
        {replaced && (
          <div className="min-w-0 flex-1 opacity-70">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Current</p>
            <h3 className="mb-3 font-serif text-xl text-[var(--ink)]">{replaced.title || "Untitled"}</h3>
            <Prose text={replaced.content} />
          </div>
        )}
        <div className="min-w-0 flex-1" style={{ maxWidth: replaced ? undefined : "70ch" }}>
          {replaced && (
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Proposed</p>
          )}
          <Editor key={`${scene.id}:${revision}`} scene={scene} bookId={bookId} />
        </div>
      </div>
      </div>
    </div>
  );
}

/**
 * Title, summary and content, autosaved. Content and summary mirror the
 * store while the user is not typing, so the writer's text arriving into a
 * proposal shows up as it comes, and so does a summary Ink makes; once they
 * type, what they typed wins until it is saved.
 */
function Editor({ scene, bookId }: { scene: Scene; bookId: string }) {
  const updateScene = useNovelStore((s) => s.updateScene);
  const [title, setTitle] = useState(scene.title);
  const [summary, setSummary] = useState(scene.summary ?? "");
  const [content, setContent] = useState(scene.content);
  // Read shows the markdown set as prose; Write is the plain textarea. A scene with text opens in Read.
  const [mode, setMode] = useState<"read" | "write">(scene.content.trim() ? "read" : "write");
  // The text selected, in Read or in Write, with where to float the toolbar (relative to the
  // text's box); null when nothing is selected, and the toolbar is away.
  const [selected, setSelected] = useState<Selected | null>(null);
  // In Write, the caret alone on a blank line: where a block goes, so the "+" shows beside it.
  const [blank, setBlank] = useState<Blank | null>(null);
  // The textarea's selection to apply after the next render: the point clicked in the prose,
  // or the text just wrapped by a toolbar button.
  const selection = useRef<readonly [number, number] | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const prose = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const dirty = useRef(false);
  const summaryDirty = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<Partial<Pick<Scene, "title" | "content" | "summary">>>({});
  const showError = useUIStore((s) => s.showError);

  // Adjusted while rendering, not in an effect: an effect's update is one more commit for each piece of
  // the writer's text, and React refuses the 51st of a burst (GitHub issue #395).
  const [seenContent, setSeenContent] = useState(scene.content);
  if (seenContent !== scene.content) {
    setSeenContent(scene.content);
    if (!dirty.current) setContent(scene.content);
  }
  const [seenSummary, setSeenSummary] = useState(scene.summary);
  if (seenSummary !== scene.summary) {
    setSeenSummary(scene.summary);
    if (!summaryDirty.current) setSummary(scene.summary ?? "");
  }

  useEffect(() => {
    if (mode !== "write" || !selection.current || !textarea.current) return;
    textarea.current.focus();
    textarea.current.setSelectionRange(...selection.current);
    selection.current = null;
  }, [mode, content]);

  // Esc in Write goes back to Read; the panel's own Esc (close) must not see it.
  useEffect(() => {
    if (mode !== "write") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || inDialog(e)) return;
      e.stopPropagation();
      setMode("read");
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [mode]);

  // The toolbar follows the selection: the textarea's in Write, the prose's in Read.
  useEffect(() => {
    const follow = () => {
      setSelected(mode === "write" ? selectedInTextarea(textarea.current, box.current) : selectedInProse(prose.current, box.current, content));
      setBlank(mode === "write" ? blankLineInTextarea(textarea.current) : null);
    };
    document.addEventListener("selectionchange", follow);
    return () => document.removeEventListener("selectionchange", follow);
  }, [mode, content]);

  const write = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.getSelection()?.isCollapsed) return; // selecting text is not a click
    const at = sourceOffsetAt(e.currentTarget, content, e.clientX, e.clientY);
    selection.current = [at, at];
    setMode("write");
  };

  const edit_ = (next: string) => {
    dirty.current = true;
    setContent(next);
    save({ content: next });
  };

  /**
   * An edit of the selected text, typed into the textarea so ⌘Z undoes it; in Read it
   * opens Write first and types it once the textarea is there, the result selected.
   */
  const pendingEdit = useRef<Edit | null>(null);
  const apply = (edit: Edit) => {
    const ta = textarea.current;
    if (ta) {
      if (!typeEdit(ta, edit)) edit_(edit.value);
    } else {
      pendingEdit.current = edit;
    }
    selection.current = edit.selection;
    setMode("write");
  };
  useEffect(() => {
    if (mode !== "write" || !pendingEdit.current) return;
    // On the next frame, outside React's own flush: an input event fired from inside it is
    // not applied at once, and React puts the old value back, wiping the undo stack.
    const frame = requestAnimationFrame(() => {
      const edit = pendingEdit.current;
      pendingEdit.current = null;
      if (!edit || !textarea.current) return;
      if (!typeEdit(textarea.current, edit)) edit_(edit.value);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  /** The selection to act on: the textarea's in Write, the one followed in Read. */
  const range = (): readonly [number, number] | null => {
    if (mode === "write") {
      const ta = textarea.current;
      return ta ? [ta.selectionStart, ta.selectionEnd] : null;
    }
    return selected ? [selected.from, selected.to] : null;
  };

  const act = (tool: Tool) => {
    const r = range();
    if (!r) return;
    apply(toggleWrap(content, r[0], r[1], tool.before, tool.after));
  };

  const shortcut = (e: React.KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey)) return;
    const mark = SHORTCUTS[e.key.toLowerCase()];
    if (!mark) return;
    e.preventDefault();
    const r = range();
    if (r) apply(toggleWrap(content, r[0], r[1], mark));
  };

  // Half a second after the last keystroke; what is still pending when the panel closes goes at once.
  const flush = async () => {
    clearTimeout(timer.current);
    const next = pending.current;
    if (Object.keys(next).length === 0) return;
    pending.current = {};
    try {
      await updateScene(bookId, scene.id, next);
      dirty.current = false;
      summaryDirty.current = false;
      // Nothing typed since: the server has it all (or the user is choosing between the two texts).
      if (Object.keys(pending.current).length === 0) unsaved.clear(field);
    } catch (err) {
      showError(err);
    }
  };
  const field = `scene:${scene.id}`;
  const save = (next: Partial<Pick<Scene, "title" | "content" | "summary">>) => {
    unsaved.mark(field);
    pending.current = { ...pending.current, ...next };
    clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 500);
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(() => () => void flushRef.current(), []);

  return (
    <>
      <input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          save({ title: e.target.value });
        }}
        placeholder="Scene title"
        aria-label="Scene title"
        className="mb-3 w-full border-0 bg-transparent font-serif text-[28px] font-semibold text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
      />
      <input
        value={summary}
        onChange={(e) => {
          summaryDirty.current = true;
          setSummary(e.target.value);
          save({ summary: e.target.value || null });
        }}
        placeholder="What happens in this scene?"
        title="What happens in the scene, in a line. Ink reads from here: keep it true."
        aria-label="Summary"
        className="mb-4 w-full border-0 border-b border-[var(--hairline)] bg-transparent pb-1 text-sm italic text-[var(--ink-muted)] outline-none placeholder:not-italic placeholder:text-[var(--ink-muted)]/60"
      />
      <div className="mb-3 flex items-center gap-3 text-[11px] text-[var(--ink-muted)]">
        <div className="flex gap-0.5 rounded bg-[var(--field)] p-0.5">
          {(["read", "write"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded px-2 py-0.5 capitalize ${mode === m ? "bg-[var(--panel-prose)] font-medium text-[var(--ink)]" : "hover:text-[var(--ink)]"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="relative">
        {selected && (
          <div
            role="toolbar"
            aria-label="Text"
            className="absolute z-10 flex gap-0.5 rounded-md border border-[var(--hairline)] bg-[var(--surface)] p-0.5 shadow-md"
            style={{ left: selected.x, top: selected.y - 40 }}
            onMouseDown={(e) => e.preventDefault()} // keep the selection where it is
          >
            {TOOLS.map((t) => {
              const active = wrappedSpan(content, selected.from, selected.to, t.before, t.after ?? t.before) !== null;
              return (
                <button
                  key={t.label}
                  type="button"
                  title={t.title}
                  aria-label={t.title}
                  aria-pressed={active}
                  onClick={() => act(t)}
                  className={`rounded px-2 py-0.5 font-(family-name:--prose-font) text-[15px] leading-5 ${
                    active ? "bg-[var(--ink)] text-[var(--surface)]" : "text-[var(--ink-muted)] hover:bg-[var(--field)] hover:text-[var(--ink)]"
                  } ${t.cls ?? ""}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
        {mode === "write" && blank && (
          <button
            type="button"
            title="A scene break here (***)"
            aria-label="Insert a scene break"
            onMouseDown={(e) => e.preventDefault()} // keep the caret where it is
            onClick={() => apply(breakAfter(content, blank.at))}
            style={{ left: -24, top: blank.y + 2 }} // in the panel's padding, flush with the text
            className="absolute z-10 h-6 w-6 rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-sm leading-none text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            +
          </button>
        )}
        {mode === "read" ? (
          <div ref={prose} onClick={write} className="cursor-text" title="Click to write">
            <Prose text={content} />
          </div>
        ) : (
          <textarea
            ref={textarea}
            value={content}
            onChange={(e) => edit_(e.target.value)}
            onKeyDown={shortcut}
            placeholder="What happens in this scene — a few lines now, the prose later."
            aria-label="Scene text"
            className="min-h-[60vh] w-full resize-none border-0 bg-transparent font-(family-name:--prose-font) text-(length:--prose-size) leading-[1.85] text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
          />
        )}
      </div>
    </>
  );
}

/**
 * Replaces in the textarea the part of its value that `edit` changes, through the browser's
 * own editing so the change goes on the undo stack like typing: execCommand is the one API
 * that does, deprecated but with no replacement (setRangeText and assigning the value both
 * wipe the stack). The textarea's input event carries the new value to the component.
 * False when the browser did not do it, so the caller sets the value itself.
 */
function typeEdit(ta: HTMLTextAreaElement, edit: Edit): boolean {
  const { from, to, text } = changedSpan(ta.value, edit.value);
  if (from === to && text === "") return true;
  ta.focus();
  ta.setSelectionRange(from, to);
  const done = text ? document.execCommand("insertText", false, text) : document.execCommand("delete");
  if (!done || ta.value !== edit.value) return false;
  ta.setSelectionRange(...edit.selection);
  return true;
}

/** The text selected and where it starts, relative to the text's box, for the floating toolbar. */
interface Selected {
  from: number;
  to: number;
  x: number;
  y: number;
}

/** The caret alone on a blank line of the focused textarea, after some text, and the line's top. */
interface Blank {
  at: number;
  y: number;
}
function blankLineInTextarea(ta: HTMLTextAreaElement | null): Blank | null {
  if (!ta || document.activeElement !== ta || ta.selectionStart !== ta.selectionEnd) return null;
  const at = ta.selectionStart;
  if (at === 0 || !isBlankLine(ta.value, at)) return null;
  return { at, y: ta.offsetTop + getCaretCoordinates(ta, at).top - ta.scrollTop };
}

/** The textarea's selection, when it has one and the focus. */
function selectedInTextarea(ta: HTMLTextAreaElement | null, box: HTMLDivElement | null): Selected | null {
  if (!ta || !box || document.activeElement !== ta || ta.selectionStart === ta.selectionEnd) return null;
  const { selectionStart: from, selectionEnd: to } = ta;
  const caret = getCaretCoordinates(ta, from);
  return { from, to, x: clampX(caret.left, box), y: ta.offsetTop + caret.top - ta.scrollTop };
}

/** The prose's selection mapped to the source, when it lies inside the prose. */
function selectedInProse(root: HTMLDivElement | null, box: HTMLDivElement | null, source: string): Selected | null {
  const sel = window.getSelection();
  if (!root || !box || !sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  // A triple click runs past the prose into the next block: the whole text, then.
  if (!range.intersectsNode(root)) return null;
  const from = root.contains(range.startContainer) ? sourceOffsetOf(root, source, range.startContainer, range.startOffset) : 0;
  const to = root.contains(range.endContainer) ? sourceOffsetOf(root, source, range.endContainer, range.endOffset) : source.length;
  if (from >= to) return null;
  const rect = range.getBoundingClientRect();
  const home = box.getBoundingClientRect();
  return { from, to, x: clampX(rect.left - home.left, box), y: rect.top - home.top };
}

/** Keeps the toolbar inside the box. */
const clampX = (x: number, box: HTMLDivElement) => Math.max(0, Math.min(x, box.clientWidth - 220));

/** The floating toolbar: what each button wraps the selection in; the break goes after it. */
interface Tool {
  label: string;
  title: string;
  before: string;
  after?: string;
  cls?: string;
}
const TOOLS: Tool[] = [
  { label: "B", title: "Bold (⌘B)", before: "**", cls: "font-bold" },
  { label: "I", title: "Italics (⌘I)", before: "*", cls: "italic" },
  { label: "H", title: "Highlight, a passage to come back to", before: "<mark>", after: "</mark>", cls: "underline decoration-[var(--mark)] decoration-[3px] underline-offset-2" },
  { label: "✎", title: "A note to yourself, hidden in reading; Ink reads it", before: "<!-- ", after: " -->" },
];
const SHORTCUTS: Record<string, string> = { b: "**", i: "*" };

// Tailwind's preflight resets the markdown elements; restore them in the prose's own serif.
const PROSE_CLASSES =
  "font-(family-name:--prose-font) text-(length:--prose-size) leading-[1.85] text-[var(--ink)] [&_p]:mb-4 [&_em]:italic [&_strong]:font-semibold [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:mb-4 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--hairline)] [&_blockquote]:pl-4 [&_blockquote]:text-[var(--ink-muted)] [&_mark]:rounded-sm [&_mark]:bg-[var(--mark)] [&_mark]:text-inherit [&_.note]:rounded [&_.note]:bg-[var(--field)] [&_.note]:px-1.5 [&_.note]:font-sans [&_.note]:text-[12px] [&_.note]:italic [&_.note]:text-[var(--ink-muted)] [&_p.note]:mb-4 [&_p.note]:py-1";

/** The scene's text as prose: markdown, with `***` as the scene break, highlights and notes (`remarkMarks`). */
function Prose({ text }: { text: string }) {
  if (!text.trim()) return <p className="font-(family-name:--prose-font) text-(length:--prose-size) italic text-[var(--ink-muted)]">Nothing written yet.</p>;
  return (
    <div className={PROSE_CLASSES}>
      <Markdown remarkPlugins={[remarkMarks]} components={{ hr: () => <p className="my-6 text-center tracking-[0.6em] text-[var(--ink-muted)]">* * *</p> }}>{text}</Markdown>
    </div>
  );
}
