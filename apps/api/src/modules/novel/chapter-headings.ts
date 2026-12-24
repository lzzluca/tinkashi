import { z } from "zod";
import { CHAPTER_KINDS } from "@ink/shared";

/**
 * A chapter heading as an import gives it, on the scene that opens the
 * chapter: the fields to spread into the scene's schema. A chapter's own
 * routes take the same kind and title.
 */
export const chapterHeadingFields = {
  chapterKind: z.enum(CHAPTER_KINDS).nullable().optional(),
  chapterTitle: z.string().max(500).nullable().optional(),
};

/** A chapter title as it is stored: trimmed, and an empty one is no title. */
export function chapterTitleStored(title: string | null | undefined): string | null {
  return title?.trim() || null;
}
