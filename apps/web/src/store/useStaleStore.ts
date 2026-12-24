import { create } from "zustand";
import type { StaleSave } from "@ink/shared";

/** The key of the one row saved outside a book: the account's instructions, in Settings. */
export const ACCOUNT_INSTRUCTIONS = "account-instructions";

/** What a refused save was of; the banner's sentence is written from it. */
export type StaleWhat = "scene" | "note" | "character" | "plot" | "instructions";

/**
 * A save the server refused because the text was changed somewhere else
 * (another device, another tab, Ink) after this tab loaded it. What the user
 * typed stays in its field; they choose which of the two texts is kept.
 */
export interface StaleConflict {
  /** The row refused: a later refusal of the same row adds its fields to this one. */
  key: string;
  what: StaleWhat;
  /** The fields that were being saved: what "keep" saves over the latest version. */
  data: Record<string, unknown>;
  /** The latest version of those fields, to read before choosing. */
  latest: string;
  /** Saves `data` over the latest version. */
  keep: (data: Record<string, unknown>) => Promise<void>;
  /** Puts the latest version in place of what was typed. */
  discard: () => void;
}

interface StaleState {
  conflict: StaleConflict | null;
  raise: (conflict: StaleConflict) => void;
  clear: () => void;
}

export const useStaleStore = create<StaleState>((set) => ({
  conflict: null,
  raise: (conflict) =>
    set((s) => ({
      conflict: s.conflict?.key === conflict.key ? { ...conflict, data: { ...s.conflict.data, ...conflict.data } } : conflict,
    })),
  clear: () => set({ conflict: null }),
}));

/** The row as the server has it, when `err` is a save refused for starting from an older version. */
export function staleRow<T>(err: unknown): T | undefined {
  // Read by shape, an `ApiError`'s: the status and what the API said beside its message.
  const refused = err as { status?: unknown; details?: StaleSave<T | null> } | null;
  if (typeof refused !== "object" || refused?.status !== 409) return undefined;
  return refused.details?.current ?? undefined;
}

/** The latest version of the fields a save was changing, as text to read; `fallback` when none of them is text. */
export function latestText(current: object, data: object, fallback: string): string {
  const row = current as Record<string, unknown>;
  const texts = Object.keys(data)
    .map((field) => row[field])
    .filter((value): value is string => typeof value === "string" && value !== "");
  return texts.length > 0 ? texts.join("\n\n") : String(row[fallback] ?? "");
}
