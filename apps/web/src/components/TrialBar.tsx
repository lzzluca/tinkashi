import type { TrialStatus } from "@ink/shared";
import { useUIStore } from "../store/useUIStore";

/** "Trial: 85% used, almost over": the bar's state in words, so the colour is never the only sign. */
function describeTrial({ percentUsed, low }: TrialStatus): string {
  if (percentUsed >= 100) return "Trial used up";
  return `Trial: ${percentUsed}% used${low ? ", almost over" : ""}`;
}

/**
 * Under Ink's name while the account is on the trial: a thin bar that fills
 * as the trial is spent, what it shows in words, and the way to a key of
 * one's own (docs/product/inventory.md, "Agent").
 */
export default function TrialBar({ trial }: { trial: TrialStatus }) {
  const openSettings = useUIStore((s) => s.openSettings);
  const label = describeTrial(trial);
  return (
    <div className="shrink-0 border-b border-[var(--hairline)] px-3 py-2">
      <div className="flex items-baseline justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
        <span id="trial-label" className={trial.low ? "text-[var(--error)]" : undefined}>
          {label}
        </span>
        <button type="button" onClick={() => openSettings("model")} className="shrink-0 underline hover:text-[var(--ink)]">
          Add your key
        </button>
      </div>
      <div
        role="progressbar"
        aria-labelledby="trial-label"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={trial.percentUsed}
        aria-valuetext={label.replace(/^Trial: /, "")}
        data-low={trial.low || undefined}
        className="mt-1.5 h-1 overflow-hidden rounded-full bg-[var(--hairline)]"
      >
        <div
          className={`h-full rounded-full ${trial.low ? "bg-[var(--error)]" : "bg-[var(--ink-muted)]"}`}
          style={{ width: `${trial.percentUsed}%` }}
        />
      </div>
    </div>
  );
}
