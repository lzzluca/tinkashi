/** Settings › Instructions: how the user's prose should read, in every book, in their own words. */
import { useEffect, useRef, useState } from "react";
import type { AccountInstructions } from "@ink/shared";
import { api } from "../lib/api";
import { messageOf } from "../lib/errorMessage";
import { retrying } from "../lib/retry";
import InstructionsField from "./InstructionsField";
import StaleSaveBanner from "./StaleSaveBanner";
import { ACCOUNT_INSTRUCTIONS, staleRow, useStaleStore } from "../store/useStaleStore";

const NOTE = "m-0 text-[11px] leading-relaxed text-[var(--ink-muted)]";

export default function InstructionsTab() {
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Counts the times the saved text took the place of what was typed: the field starts again from it.
  const [revision, setRevision] = useState(0);
  // The version the next save starts from (`Versioned`), and the save before it: one at a time.
  const version = useRef<string | undefined>(undefined);
  const turn = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let current = true;
    api
      .get<AccountInstructions>("/auth/instructions")
      .then((answer) => {
        if (!current) return;
        version.current = answer.updatedAt;
        setSaved(answer.instructions);
      })
      .catch((err: unknown) => {
        if (current) setError(messageOf(err));
      });
    return () => {
      current = false;
    };
  }, []);

  /** A save refused for starting from an older version raises the choice between the two texts instead of failing. */
  const attempt = async (data: Record<string, unknown>, base: string | undefined): Promise<void> => {
    try {
      const answer = await retrying(() => api.put<AccountInstructions>("/auth/instructions", { ...data, baseUpdatedAt: base }));
      version.current = answer.updatedAt;
    } catch (err) {
      const latest = staleRow<AccountInstructions>(err);
      if (!latest) throw err;
      useStaleStore.getState().raise({
        key: ACCOUNT_INSTRUCTIONS,
        what: "instructions",
        data,
        latest: latest.instructions,
        keep: (all) => attempt(all, latest.updatedAt),
        discard: () => {
          version.current = latest.updatedAt;
          setSaved(latest.instructions);
          setRevision((r) => r + 1);
        },
      });
    }
  };
  const save = (instructions: string): Promise<void> => {
    const run = () => attempt({ instructions }, version.current);
    const next = turn.current.then(run, run);
    turn.current = next.catch(() => undefined);
    return next;
  };

  // No field until the saved text is here: typing into an empty one would overwrite it.
  if (saved === null) {
    return error ? <p role="alert" className="m-0 text-xs text-[var(--error)]">{error}</p> : <p className={NOTE}>Loading…</p>;
  }

  return (
    <>
      <p className={NOTE}>
        How your prose should read, in your own words: a tense, a point of view, a tone, words to avoid. Ink writes every scene of
        every book that way, and its review does not count it as a defect. A book can add instructions of its own, in its
        Instructions section.
      </p>
      <StaleSaveBanner account />
      <InstructionsField
        key={revision}
        id="account-instructions"
        label="Your instructions"
        placeholder="Past tense, third person, close on one character. Short sentences. Never “suddenly”."
        initial={saved}
        onSave={save}
        compact
      />
    </>
  );
}
