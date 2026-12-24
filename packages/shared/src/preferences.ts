// ============================================================
// PREFERENCES — the ambience and reading choices saved on the account (pitch 37)
// ============================================================

/** Xmas is offered from the 1st of December to the 6th of January only: the web shows the Room outside those days. */
export const WALLPAPERS = ["none", "room", "harbour", "xmas"] as const;
export type Wallpaper = (typeof WALLPAPERS)[number];

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];

export const TEXT_SIZES = ["small", "medium", "large"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export const PROSE_FONTS = ["serif", "sans"] as const;
export type ProseFont = (typeof PROSE_FONTS)[number];

/** What follows the account. The sound and its volume are not here: they stay the device's. */
export interface Preferences {
  wallpaper: Wallpaper;
  /** The season chosen by hand: the one shown while `followSeason` is off. */
  season: Season;
  followSeason: boolean;
  companion: boolean;
  textSize: TextSize;
  font: ProseFont;
}

/** GET and PUT /api/auth/preferences: null until the account saves its first choice, the web's defaults meanwhile. */
export interface AccountPreferences {
  preferences: Preferences | null;
}
