import {
  FRAMEWORKS,
  SCENE_CATEGORIES,
  type Framework,
  type SceneCategory,
} from "@ink/shared";

// UI presentation of the shared enums. Keyed by the enum types, so adding a
// category or framework in @ink/shared fails typecheck until it gets
// a label here.

const CATEGORY_STYLES: Record<SceneCategory, { label: string; color: string }> = {
  plot_twist: { label: "Plot Twist", color: "#e34432" },
  character_intro: { label: "Character Intro", color: "#3b82f6" },
  clue: { label: "Clue", color: "#f59e0b" },
  climax: { label: "Climax", color: "#dc2626" },
  resolution: { label: "Resolution", color: "#16a34a" },
  exposition: { label: "Exposition", color: "#6b7280" },
  rising_action: { label: "Rising Action", color: "#8b5cf6" },
  falling_action: { label: "Falling Action", color: "#a78bfa" },
  flashback: { label: "Flashback", color: "#06b6d4" },
  foreshadowing: { label: "Foreshadowing", color: "#ec4899" },
  other: { label: "Other", color: "#78716c" },
};

export interface CategoryInfo {
  id: SceneCategory;
  label: string;
  color: string;
  bgColor: string;
}

export function getCategoryInfo(id: SceneCategory): CategoryInfo {
  const { label, color } = CATEGORY_STYLES[id];
  return { id, label, color, bgColor: `${color}15` };
}

export const CATEGORY_OPTIONS: CategoryInfo[] = SCENE_CATEGORIES.map(getCategoryInfo);

const FRAMEWORK_LABELS: Record<Framework, string> = {
  none: "No framework",
  three_acts: "Three Acts",
  hero_journey: "Hero's Journey",
  save_the_cat: "Save the Cat",
  save_the_cat_beats: "Save the Cat (Beats)",
};

export const FRAMEWORK_OPTIONS = FRAMEWORKS.map((id) => ({ id, label: FRAMEWORK_LABELS[id] }));

/**
 * Color of the beat at `index` in its framework. Hues step by the golden
 * angle, so neighbouring beats contrast and no two beats share a color
 * however many a framework has.
 */
export function beatColor(index: number, alpha = 1): string {
  const hue = Math.round((index * 137.508) % 360);
  return `hsl(${hue} 65% 50% / ${alpha})`;
}
