// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const STORED = "ink:ambience";
const root = document.documentElement;

/** The store as a browser opens it: read from localStorage, bound to the document, on this day in this zone. */
async function open(day: string, timeZone = "Europe/Rome") {
  vi.resetModules();
  vi.setSystemTime(new Date(day));
  const resolved = Intl.DateTimeFormat().resolvedOptions();
  vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({ ...resolved, timeZone });
  const { bindAmbienceToDocument, useAmbienceStore } = await import("./store");
  const unbind = bindAmbienceToDocument();
  return { store: useAmbienceStore, unbind };
}
const storeOld = (ambience: string) => localStorage.setItem(STORED, JSON.stringify({ state: { ambience, companion: false }, version: 0 }));
const stored = () => JSON.parse(localStorage.getItem(STORED)!) as { state: Record<string, unknown>; version: number };

beforeEach(() => {
  // Intl is left real: faked, it would be a copy the zone below could not be set on.
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete root.dataset.ambience;
  delete root.dataset.season;
});

describe("the wallpaper and the season", () => {
  it("a new user has the Room outside Xmas's days, following the season of the day where they are", async () => {
    const rome = await open("2026-11-30T12:00:00Z");
    expect(rome.store.getState()).toMatchObject({ followSeason: true, companion: true });
    expect(root.dataset.ambience).toBe("room");
    expect(root.dataset.season).toBe("autumn");
    rome.unbind();

    const sydney = await open("2026-11-30T12:00:00Z", "Australia/Sydney");
    expect(root.dataset.season).toBe("spring");
    sydney.unbind();
  });

  it("a new user has Xmas in its days, and the Room after them, Xmas coming back next December", async () => {
    const december = await open("2026-12-16T12:00:00Z");
    expect(root.dataset.ambience).toBe("xmas");
    expect(root.dataset.season).toBe("winter");
    december.unbind();

    const january = await open("2027-01-07T12:00:00Z");
    expect(root.dataset.ambience).toBe("room");
    january.unbind();
  });

  it.each([
    ["autumn", "room"],
    ["harbour", "harbour"],
    ["none", "none"],
  ])("a choice saved as %s becomes the wallpaper %s, following the season, the companion kept", async (old, wallpaper) => {
    storeOld(old);
    const { store, unbind } = await open("2026-07-10T12:00:00Z");
    expect(store.getState()).toMatchObject({ wallpaper, followSeason: true, companion: false });
    expect(root.dataset.ambience).toBe(wallpaper);
    expect(root.dataset.season).toBe("summer");
    unbind();
  });

  it("a saved choice it cannot read becomes the Room", async () => {
    storeOld("neon");
    const { store, unbind } = await open("2026-07-10T12:00:00Z");
    expect(store.getState()).toMatchObject({ wallpaper: "room", followSeason: true });
    unbind();
  });

  it("a season chosen by hand stops following the date; following again gives the date's season back", async () => {
    const { store, unbind } = await open("2026-11-30T12:00:00Z");
    store.getState().chooseSeason("summer");
    expect(store.getState()).toMatchObject({ season: "summer", followSeason: false });
    expect(root.dataset.season).toBe("summer");

    store.getState().setFollowSeason(true);
    expect(root.dataset.season).toBe("autumn");

    // Following turned off by hand keeps the season on screen.
    store.getState().setFollowSeason(false);
    expect(store.getState()).toMatchObject({ season: "autumn", followSeason: false });
    expect(root.dataset.season).toBe("autumn");
    unbind();
  });

  it("the choice survives a reload, and the season of the day is not saved", async () => {
    const first = await open("2026-11-30T12:00:00Z");
    first.store.getState().setWallpaper("harbour");
    first.store.getState().chooseSeason("winter");
    first.unbind();
    expect(stored().version).toBe(1);
    expect(Object.keys(stored().state).sort()).toEqual(["companion", "followSeason", "season", "sound", "volume", "wallpaper"]);

    const again = await open("2026-07-10T12:00:00Z");
    expect(again.store.getState()).toMatchObject({ wallpaper: "harbour", season: "winter", followSeason: false });
    expect(root.dataset.ambience).toBe("harbour");
    expect(root.dataset.season).toBe("winter");
    again.unbind();
  });

  it("the sound is off for a new user and for a choice saved before the sounds; turned on, it and its volume survive a reload", async () => {
    localStorage.setItem(STORED, JSON.stringify({ state: { wallpaper: "harbour", season: "winter", followSeason: false, companion: true }, version: 1 }));
    const first = await open("2026-11-30T12:00:00Z");
    expect(first.store.getState()).toMatchObject({ wallpaper: "harbour", sound: false, volume: 0.5 });
    first.store.getState().setSound(true);
    first.store.getState().setVolume(0.2);
    first.unbind();

    const again = await open("2026-11-30T12:00:00Z");
    expect(again.store.getState()).toMatchObject({ sound: true, volume: 0.2 });
    again.store.getState().setVolume(7);
    expect(again.store.getState().volume).toBe(1);
    again.unbind();
  });

  it("looks at the date again when the tab comes back, and not on a timer", async () => {
    const { unbind } = await open("2026-11-30T12:00:00Z");
    vi.setSystemTime(new Date("2026-12-01T12:00:00Z"));
    await vi.advanceTimersByTimeAsync(48 * 60 * 60 * 1000);
    expect(root.dataset.season).toBe("autumn");

    document.dispatchEvent(new Event("visibilitychange"));
    expect(root.dataset.season).toBe("winter");

    unbind();
    vi.setSystemTime(new Date("2027-03-01T12:00:00Z"));
    document.dispatchEvent(new Event("visibilitychange"));
    expect(root.dataset.season).toBe("winter");
  });
});
