import { useEffect, useState } from "react";

const COPIED = "Copied";
const REFUSED = "Could not copy: select the text above.";

/** Under a review in the chat (pitch 36): copies its markdown to the clipboard, and says whether it did. */
export default function CopyReview({ text }: { text: string }) {
  const [said, setSaid] = useState("");

  // "Copied" is said for a moment; a refusal stays, for the user to read what to do.
  useEffect(() => {
    if (said !== COPIED) return;
    const timer = setTimeout(() => setSaid(""), 2000);
    return () => clearTimeout(timer);
  }, [said]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid(COPIED);
    } catch {
      // The browser refused the clipboard, or has none on this page: the user is told, and the text is in the chat.
      setSaid(REFUSED);
    }
  };

  return (
    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
      <button
        type="button"
        onClick={copy}
        aria-label="Copy this review"
        className="rounded border border-[var(--hairline)] px-2 py-0.5 hover:text-[var(--ink)]"
      >
        Copy
      </button>
      <span role="status">{said}</span>
    </div>
  );
}
