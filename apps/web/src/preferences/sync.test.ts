// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Preferences, PublicUser } from "@ink/shared";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: () => null,
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  ApiError: class extends Error {},
}));
const { api } = await import("../lib/api");
const { useAmbienceStore } = await import("../ambience/store");
const { useReadingStore } = await import("../reading/store");
const { useAuthStore } = await import("../store/useAuthStore");
const { bindPreferencesToAccount, preferencesOf, SAVE_DELAY_MS } = await import("./sync");

const ADA: PublicUser = { id: "ada", email: "ada@test.local", authProvider: "email", createdAt: "2026-12-16T00:00:00Z" };
const ACCOUNT: Preferences = { wallpaper: "harbour", season: "winter", followSeason: false, companion: false, textSize: "large", font: "sans" };

let unbind: () => void;
/** A user arrives, as a login does, and the account's answer is read. */
const arrive = async (preferences: Preferences | null) => {
  vi.mocked(api.get).mockResolvedValue({ preferences });
  useAuthStore.setState({ user: ADA });
  await vi.advanceTimersByTimeAsync(0);
};
const puts = () => vi.mocked(api.put).mock.calls;

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  useAmbienceStore.setState(useAmbienceStore.getInitialState());
  useReadingStore.setState(useReadingStore.getInitialState());
  useAuthStore.setState({ user: null });
  vi.mocked(api.get).mockReset();
  vi.mocked(api.put).mockReset().mockResolvedValue({});
  unbind = bindPreferencesToAccount();
});
afterEach(() => {
  unbind();
  vi.useRealTimers();
});

describe("the choices on the account (pitch 37)", () => {
  it("are applied when a user arrives, to both stores, and are not sent back", async () => {
    await arrive(ACCOUNT);
    expect(api.get).toHaveBeenCalledWith("/auth/preferences");
    expect(preferencesOf(useAmbienceStore.getState(), useReadingStore.getState())).toEqual(ACCOUNT);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS * 2);
    expect(puts()).toEqual([]);
  });

  it("a change is saved once, whole, after the pause, also for a few changes in a row", async () => {
    await arrive(ACCOUNT);
    useAmbienceStore.getState().setWallpaper("room");
    useReadingStore.getState().setFont("serif");
    expect(puts()).toEqual([]);
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(puts()).toEqual([["/auth/preferences", { ...ACCOUNT, wallpaper: "room", font: "serif" }]]);
  });

  it("a new account keeps the browser's choices, and sends them with the first change", async () => {
    useAmbienceStore.setState({ wallpaper: "harbour" });
    await arrive(null);
    expect(useAmbienceStore.getState().wallpaper).toBe("harbour");
    useReadingStore.getState().setTextSize("small");
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(puts()).toEqual([["/auth/preferences", expect.objectContaining({ wallpaper: "harbour", textSize: "small" })]]);
  });

  it("the sound, its volume and the day's season are not preferences: nothing is sent for them", async () => {
    await arrive(ACCOUNT);
    useAmbienceStore.getState().setSound(true);
    useAmbienceStore.getState().setVolume(0.2);
    useAmbienceStore.getState().lookAtTheDate();
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(puts()).toEqual([]);
  });

  it("without a user nothing is asked or sent, and a change pending at logout is dropped", async () => {
    useAmbienceStore.getState().setWallpaper("room");
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(api.get).not.toHaveBeenCalled();

    await arrive(ACCOUNT);
    useAmbienceStore.getState().setWallpaper("none");
    useAuthStore.setState({ user: null });
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(puts()).toEqual([]);
  });
});
