import { useRef } from "react";

/** The search field above a list: a labelled input and a button that empties it. */
export default function SearchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="mb-4 flex items-center gap-2">
      <input
        ref={input}
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-[var(--hairline)] bg-[var(--field)] px-2 py-1 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] [&::-webkit-search-cancel-button]:appearance-none"
        placeholder={`${label}...`}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            // The button unmounts with the query: keep the keyboard user in the field.
            input.current?.focus();
          }}
          className="rounded px-2 py-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          Clear
        </button>
      )}
    </div>
  );
}
