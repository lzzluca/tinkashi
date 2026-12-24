/**
 * The reader's glasses: how the scene text is set on screen, never in the
 * export (docs/proposals-pitches/28-vibe.md, "Reading settings"). Saved on the account like
 * the ambience, with a copy in localStorage (pitch 37); the tokens live in index.css under [data-prose-size] and
 * [data-prose-font].
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PROSE_FONTS, TEXT_SIZES, type ProseFont, type TextSize } from "@ink/shared";

export { PROSE_FONTS, TEXT_SIZES, type ProseFont, type TextSize };
export const TEXT_SIZE_LABEL: Record<TextSize, string> = { small: "Small", medium: "Medium", large: "Large" };

export const PROSE_FONT_LABEL: Record<ProseFont, string> = { serif: "Serif", sans: "Sans" };

interface ReadingState {
  textSize: TextSize;
  font: ProseFont;
  setTextSize: (size: TextSize) => void;
  setFont: (font: ProseFont) => void;
}

export const useReadingStore = create<ReadingState>()(
  persist(
    (set) => ({
      textSize: "medium",
      font: "serif",
      setTextSize: (textSize) => set({ textSize }),
      setFont: (font) => set({ font }),
    }),
    { name: "ink:reading" },
  ),
);

/** Keeps the document's attributes in step with the choice, so the CSS tokens follow. */
export function bindReadingToDocument(): () => void {
  const apply = ({ textSize, font }: Pick<ReadingState, "textSize" | "font">) => {
    document.documentElement.dataset.proseSize = textSize;
    document.documentElement.dataset.proseFont = font;
  };
  apply(useReadingStore.getState());
  return useReadingStore.subscribe(apply);
}
