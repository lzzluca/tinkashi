import { FEEDBACK_EMAIL, FEEDBACK_MAILTO } from "../lib/feedback";

/** A sentence that ends in the feedback address, as a mail link. */
export default function FeedbackLine({
  text = "This is a test version. Tell us what works and what doesn't:",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <p className={`m-0 text-[11px] leading-relaxed text-[var(--ink-muted)] ${className}`}>
      {text}{" "}
      <a href={FEEDBACK_MAILTO} className="underline hover:text-[var(--ink)]">
        {FEEDBACK_EMAIL}
      </a>
    </p>
  );
}
