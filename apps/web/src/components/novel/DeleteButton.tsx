import { useState, type ReactNode } from "react";

/** Delete asks once, as the chat's "clear" does: the first click arms the button, the second deletes; leaving it disarms. `icon` stands in for the word "Delete" where there is no room for it. */
export default function DeleteButton({ name, onDelete, icon }: { name: string; onDelete: () => void; icon?: ReactNode }) {
  const [armed, setArmed] = useState(false);
  return (
    <button
      onClick={() => (armed ? onDelete() : setArmed(true))}
      onBlur={() => setArmed(false)}
      aria-label={armed ? `Delete ${name}, sure?` : `Delete ${name}`}
      title={icon && !armed ? "Delete" : undefined}
      className={`rounded text-xs ${
        icon
          ? `p-0.5 leading-none hover:bg-[var(--field)] hover:text-[var(--error)] ${armed ? "text-[var(--error)]" : "text-[var(--ink-muted)]"}`
          : "px-2 py-1 text-[var(--error)] hover:text-[var(--error)]"
      }`}
    >
      {armed ? "sure?" : (icon ?? "Delete")}
    </button>
  );
}
