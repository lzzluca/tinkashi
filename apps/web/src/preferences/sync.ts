/**
 * The ambience and reading choices follow the account (pitch 37). The two stores keep their copy in localStorage,
 * so the page opens without a flash; the account's choices are applied when a user arrives, and a change is saved
 * on the account once, shortly after. The sound and its volume are not preferences: they stay the browser's.
 */
import type { AccountPreferences, Preferences } from "@ink/shared";
import { api } from "../lib/api";
import { useAmbienceStore } from "../ambience/store";
import { useReadingStore } from "../reading/store";
import { useAuthStore } from "../store/useAuthStore";

/** How long after the last change the choices are saved: one request for a few clicks in a row. */
export const SAVE_DELAY_MS = 500;

/** The six choices, out of the two stores' states. */
export function preferencesOf(
  ambience: Pick<Preferences, "wallpaper" | "season" | "followSeason" | "companion">,
  reading: Pick<Preferences, "textSize" | "font">,
): Preferences {
  const { wallpaper, season, followSeason, companion } = ambience;
  const { textSize, font } = reading;
  return { wallpaper, season, followSeason, companion, textSize, font };
}

const samePreferences = (a: Preferences, b: Preferences): boolean =>
  (Object.keys(a) as (keyof Preferences)[]).every((key) => a[key] === b[key]);

const current = (): Preferences => preferencesOf(useAmbienceStore.getState(), useReadingStore.getState());

/** Applies the account's choices when a user arrives, and saves a change of them while there is one. Returns the unbinding. */
export function bindPreferencesToAccount(): () => void {
  /** What the account holds, as far as this browser knows; null while there is no user, or before the account answered. */
  let saved: Preferences | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const arrive = async () => {
    const { preferences } = await api.get<AccountPreferences>("/auth/preferences");
    if (!useAuthStore.getState().user) return;
    if (preferences) {
      // `saved` is still null here, so the changes the two stores announce are not sent back.
      const { textSize, font, ...ambience } = preferences;
      useAmbienceStore.setState(ambience);
      useReadingStore.setState({ textSize, font });
    }
    // A new account has nothing to apply: the browser's choices are sent with the first change.
    saved = current();
  };

  const changed = () => {
    if (!saved || samePreferences(saved, current())) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!saved) return;
      const preferences = current();
      saved = preferences;
      void api.put<AccountPreferences>("/auth/preferences", preferences);
    }, SAVE_DELAY_MS);
  };

  const unsubscribeAuth = useAuthStore.subscribe((state, previous) => {
    if (state.user?.id === previous.user?.id) return;
    clearTimeout(timer);
    saved = null;
    if (state.user) void arrive();
  });
  const unsubscribeAmbience = useAmbienceStore.subscribe(changed);
  const unsubscribeReading = useReadingStore.subscribe(changed);
  return () => {
    clearTimeout(timer);
    unsubscribeAuth();
    unsubscribeAmbience();
    unsubscribeReading();
  };
}
