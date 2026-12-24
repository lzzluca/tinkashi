import { useRef, useState } from "react";
import { BOOK_INSTRUCTIONS_COST_LENGTH, BOOK_INSTRUCTIONS_FULL, BOOK_INSTRUCTIONS_MAX_LENGTH, INSTRUCTIONS_MAX_LENGTH } from "@ink/shared";
import { unsaved } from "../lib/unsaved";

/**
 * The user's instructions for the writer, the account's or a book's: plain
 * text in a textarea, never rendered as markup, saved by itself once the
 * typing pauses (as the plot is). The counter is in UTF-16 units, the same
 * count as `maxLength` and as the server's limit, and is the field's
 * description, so a screen reader says it with the field. A book's field
 * (`compact` false) holds far more than the account's, takes the height the
 * column leaves, and says under it what a long text costs, and when it is full.
 */
export default function InstructionsField({
  id,
  label,
  placeholder,
  initial,
  onSave,
  compact = false,
}: {
  id: string;
  label: string;
  placeholder: string;
  initial: string;
  /** A rejection is left unhandled on purpose: the app shows it in its error banner. */
  onSave: (text: string) => Promise<unknown>;
  /** The small type of a Settings tab, instead of a book section's. */
  compact?: boolean;
}) {
  const [text, setText] = useState(initial);
  const timer = useRef<number | null>(null);
  const max = compact ? INSTRUCTIONS_MAX_LENGTH : BOOK_INSTRUCTIONS_MAX_LENGTH;
  const says =
    compact || text.length <= BOOK_INSTRUCTIONS_COST_LENGTH
      ? null
      : text.length >= max
        ? BOOK_INSTRUCTIONS_FULL
        : "This text is sent to Ink with every message and counts as tokens each time: the longer it is, the more each turn costs.";

  // Not cleared on unmount: a text typed just before leaving is still saved.
  // Unsaved (`lib/unsaved`) from the first key to the answer of a save with nothing typed since.
  const change = (value: string) => {
    setText(value);
    unsaved.mark(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      void onSave(value).then(() => {
        if (timer.current === null) unsaved.clear(id);
      });
    }, 600);
  };

  return (
    <div className={`flex flex-col gap-1 ${compact ? "flex-1" : "min-h-[20rem] flex-1"}`}>
      <label htmlFor={id} className={compact ? "text-xs font-semibold" : "text-sm font-medium text-[var(--ink-muted)]"}>
        {label}
      </label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => change(e.target.value)}
        maxLength={max}
        aria-describedby={says ? `${id}-count ${id}-says` : `${id}-count`}
        placeholder={placeholder}
        rows={compact ? 9 : 14}
        className={`w-full rounded border border-[var(--hairline)] bg-[var(--field)] leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] ${compact ? "flex-1 p-2 text-xs" : "min-h-0 flex-1 resize-none p-3 text-sm"}`}
      />
      <p id={`${id}-count`} className="m-0 self-end text-[11px] tabular-nums text-[var(--ink-muted)]">
        {text.length.toLocaleString("en-US")} of {max.toLocaleString("en-US")} characters
      </p>
      {says && (
        <p id={`${id}-says`} className="m-0 text-xs leading-relaxed text-[var(--ink)]">
          {says}
        </p>
      )}
    </div>
  );
}
