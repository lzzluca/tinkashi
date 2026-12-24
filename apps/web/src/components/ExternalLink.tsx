import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalDialog } from "./useModalDialog";

/**
 * A link of a reply that leaves the app (docs/codebase/prompt-injection.md).
 * A reply is a model's text, so the address may be one a text Ink read asked
 * for: it is not followed on a click. The click opens a dialog that shows
 * the whole address, and the user opens it from there, in a new tab, or not.
 */
export default function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAsking(true)} className="text-left underline underline-offset-2">
        {children}
      </button>
      {asking && createPortal(<LeavingDialog href={href} onClose={() => setAsking(false)} />, document.body)}
    </>
  );
}

function LeavingDialog({ href, onClose }: { href: string; onClose: () => void }) {
  const { ref, close, closeOnBackdrop } = useModalDialog();
  const id = useId();
  const cancel = useRef<HTMLButtonElement>(null);
  // After the dialog has opened, which puts the focus on its first control.
  useEffect(() => cancel.current?.focus(), []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-says`}
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto w-[calc(100vw-32px)] max-w-[440px] rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-black/45"
    >
      <div className="flex flex-col gap-3.5 p-5 text-xs leading-[19px]">
        <h2 id={`${id}-title`} className="text-[15px] font-semibold leading-[22px]">
          This link leaves Ink
        </h2>
        <p id={`${id}-says`}>Ink wrote this link, and it can be wrong. It goes to:</p>
        <p className="rounded-lg border border-[var(--hairline)] bg-[var(--field)] px-2.5 py-2 font-mono [overflow-wrap:anywhere]">{href}</p>
        <p>Open it only if you know this address.</p>
        <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-2 pt-0.5">
          <button ref={cancel} type="button" onClick={close} className="rounded-lg border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-1.5">
            Cancel
          </button>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="rounded-lg bg-[var(--primary)] px-3 py-1.5 font-semibold text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
          >
            Open in a new tab
          </a>
        </div>
      </div>
    </dialog>
  );
}
