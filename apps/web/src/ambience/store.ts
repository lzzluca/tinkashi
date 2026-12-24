/** The wallpaper the user chose, its season, and whether Ink sits on the panel. Saved on the account, with a copy in localStorage (pitch 37: `preferences/sync.ts`). */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { WALLPAPERS, type Wallpaper } from "@ink/shared";
import { seasonOf, xmasDaysLeft, type Season } from "./season";

/** Xmas is there from the 1st of December to the 6th of January only (`wallpaperShown`). */
export { WALLPAPERS, type Wallpaper };

export const WALLPAPER_LABEL: Record<Wallpaper, string> = { none: "None", room: "Room", harbour: "Harbour", xmas: "Xmas" };

interface AmbienceChoice {
  wallpaper: Wallpaper;
  /** The season chosen by hand: the one shown while `followSeason` is off. */
  season: Season;
  followSeason: boolean;
  companion: boolean;
  /** The wallpaper's sounds: off until the user turns them on. */
  sound: boolean;
  /** From 0 to 1. */
  volume: number;
}

interface AmbienceState extends AmbienceChoice {
  /** The season of the day where the user is. Not saved: read when the app loads and when the tab comes back. */
  today: Season;
  /** Whether Xmas is offered today. Not saved: read with `today`. */
  xmasTime: boolean;
  /** How many days after today Xmas is still offered; null outside its days. Not saved. */
  xmasDaysLeft: number | null;
  /** Whether the preview covers the screen: the backdrop is away meanwhile, so the scene is on the page once. Not saved. */
  previewing: boolean;
  setPreviewing: (on: boolean) => void;
  setWallpaper: (wallpaper: Wallpaper) => void;
  chooseSeason: (season: Season) => void;
  setFollowSeason: (on: boolean) => void;
  setCompanion: (on: boolean) => void;
  setSound: (on: boolean) => void;
  setVolume: (volume: number) => void;
  lookAtTheDate: () => void;
}

// The zone is read once, here: nothing leaves the device, no permission is asked.
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const seasonToday = (): Season => seasonOf(new Date(), timeZone);
/** Whether Xmas is offered today, and for how many days more. */
const xmasToday = (): Pick<AmbienceState, "xmasTime" | "xmasDaysLeft"> => {
  const left = xmasDaysLeft(new Date(), timeZone);
  return { xmasTime: left !== null, xmasDaysLeft: left };
};

/** The wallpaper on screen: the one chosen, and the Room in place of Xmas outside its days (the choice is kept for next year). */
export const wallpaperShown = (state: Pick<AmbienceState, "wallpaper" | "xmasTime">): Wallpaper =>
  state.wallpaper === "xmas" && !state.xmasTime ? "room" : state.wallpaper;

/** The season on screen: the date's while it is followed, the chosen one otherwise. Xmas has one scene, in winter. */
export const seasonShown = (state: Pick<AmbienceState, "season" | "followSeason" | "today"> & Partial<Pick<AmbienceState, "wallpaper" | "xmasTime">>): Season => {
  if (state.wallpaper === "xmas" && state.xmasTime) return "winter";
  return state.followSeason ? state.today : state.season;
};

const isWallpaper = (value: unknown): value is Wallpaper => WALLPAPERS.some((wallpaper) => wallpaper === value);

/** Before version 1 the choice was one value, `ambience`: none, autumn (now the Room) or harbour. */
function fromAmbience(saved: unknown): AmbienceChoice {
  const { ambience, companion } = (typeof saved === "object" && saved !== null ? saved : {}) as { ambience?: unknown; companion?: unknown };
  return {
    wallpaper: isWallpaper(ambience) ? ambience : "room",
    season: seasonToday(),
    followSeason: true,
    companion: typeof companion === "boolean" ? companion : true,
    sound: false,
    volume: 0.5,
  };
}

export const useAmbienceStore = create<AmbienceState>()(
  persist(
    (set) => ({
      // Xmas for a new user: in its days it is the wallpaper, outside them `wallpaperShown` gives the Room.
      wallpaper: "xmas",
      season: seasonToday(),
      followSeason: true,
      companion: true,
      sound: false,
      volume: 0.5,
      today: seasonToday(),
      ...xmasToday(),
      previewing: false,
      setPreviewing: (previewing) => set({ previewing }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
      chooseSeason: (season) => set({ season, followSeason: false }),
      // Following turned off by hand keeps the season on screen.
      setFollowSeason: (followSeason) => set((state) => (followSeason ? { followSeason } : { followSeason, season: seasonShown(state) })),
      setCompanion: (companion) => set({ companion }),
      setSound: (sound) => set({ sound }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      lookAtTheDate: () => set({ today: seasonToday(), ...xmasToday() }),
    }),
    {
      name: "ink:ambience",
      version: 1,
      migrate: (saved, version) => (version < 1 ? fromAmbience(saved) : (saved as AmbienceChoice)),
      partialize: ({ wallpaper, season, followSeason, companion, sound, volume }): AmbienceChoice => ({ wallpaper, season, followSeason, companion, sound, volume }),
    },
  ),
);

/**
 * The tokens live in index.css under [data-ambience] (the wallpaper) and [data-season]; this keeps both attributes
 * in step with the choice, and looks at the date again when the tab comes back. There is no timer.
 */
export function bindAmbienceToDocument(): () => void {
  const apply = (state: AmbienceState) => {
    document.documentElement.dataset.ambience = wallpaperShown(state);
    document.documentElement.dataset.season = seasonShown(state);
  };
  const onVisibility = () => {
    if (document.visibilityState !== "hidden") useAmbienceStore.getState().lookAtTheDate();
  };
  apply(useAmbienceStore.getState());
  const unsubscribe = useAmbienceStore.subscribe(apply);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    unsubscribe();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
