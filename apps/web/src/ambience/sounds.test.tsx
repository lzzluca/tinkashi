// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { soundsFor } from "./sounds";
import { SEASONS } from "./season";
import { loopEdges } from "./loop-edges";

const names = (files: readonly string[]) => files.map((file) => /(\w+)\.m4a/.exec(file)?.[1]);

describe("soundsFor", () => {
  it("Xmas is one file, a fireplace with jingles, whatever the season", () => {
    expect(SEASONS.map((season) => names(soundsFor("xmas", season)))).toEqual([["xmas"], ["xmas"], ["xmas"], ["xmas"]]);
  });

  it("the Harbour is one recording of a moored boat at night all year (water, ropes), with gulls in summer", () => {
    expect(names(soundsFor("harbour", "winter"))).toEqual(["harbour"]);
    expect(names(soundsFor("harbour", "spring"))).toEqual(["harbour"]);
    expect(names(soundsFor("harbour", "summer"))).toEqual(["harbour", "gulls"]);
  });

  it("the Room has a fireplace in winter, rain with gusts of wind in autumn, birds in spring, and in summer the gulls of its sunset with the birds of its lawn and trees (#468)", () => {
    expect(SEASONS.map((season) => names(soundsFor("room", season)))).toEqual([["birds"], ["gulls", "birds"], ["autumn"], ["fireplace"]]);
  });

  it("no wallpaper, no sound; and every file is the app's own, never a data: URL the policy would refuse", () => {
    expect(SEASONS.flatMap((season) => soundsFor("none", season))).toEqual([]);
    for (const file of SEASONS.flatMap((season) => [...soundsFor("room", season), ...soundsFor("harbour", season)])) expect(file).toMatch(/^\/.*\.m4a$/);
  });
});

describe("loopEdges", () => {
  const samples = (...values: number[]) => new Float32Array(values);

  it("leaves the silence a decoder put at a file's edges out of the loop", () => {
    expect(loopEdges([samples(0, 0, 0.0005, 0.3, -0.2, 0.1, 0.4, -0.3, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2, 0.3, 0.2, 0, 0, 0, 0)], 10)).toEqual({ start: 0.1, end: 1.9 });
  });

  it("keeps a sample any channel can be heard in, and all of a loop with no silence", () => {
    const left = samples(0, 0.3, 0.2, 0.1, 0.2, 0.3, 0.1, 0);
    const right = samples(0.2, 0.3, 0.2, 0.1, 0.2, 0.3, 0.1, 0.4);
    expect(loopEdges([left, right], 8)).toEqual({ start: 0, end: 1 });
  });

  it("takes a tenth of a second at most from each side: a quiet loop keeps its length", () => {
    const { start, end } = loopEdges([new Float32Array(44100)], 44100);
    expect(start).toBeCloseTo(0.1);
    expect(end).toBeCloseTo(0.9);
  });
});

/** What the browser would play: every source started and not stopped, with the gain it goes through. */
interface FakeSource {
  buffer: { src: string } | null;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  gain: { gain: { value: number } } | null;
  startedAt: number | null;
  stopped: boolean;
}

describe("Soundscape", () => {
  let sources: FakeSource[];
  let contexts: number;
  let state: "running" | "suspended";
  const resume = vi.fn<() => Promise<void>>();
  let Soundscape: typeof import("./Soundscape").default;
  let useAmbienceStore: typeof import("./store").useAmbienceStore;

  const playing = () => sources.filter((source) => source.startedAt !== null && !source.stopped);
  const heard = () => names(playing().map((source) => source.buffer?.src ?? ""));
  /** Lets the fetch and the decoding of the files answer. */
  const loaded = () => act(async () => {});

  beforeEach(async () => {
    vi.resetModules();
    sources = [];
    contexts = 0;
    state = "running";
    resume.mockReset().mockResolvedValue();
    vi.stubGlobal("fetch", vi.fn(async (src: string) => ({ ok: true, status: 200, arrayBuffer: async () => new TextEncoder().encode(src).buffer })));
    vi.stubGlobal(
      "AudioContext",
      class {
        destination = {};
        constructor() {
          contexts += 1;
        }
        get state() {
          return state;
        }
        resume = resume;
        createGain = () => ({ gain: { value: 1 }, connect: vi.fn(), disconnect: vi.fn() });
        decodeAudioData = async (bytes: ArrayBuffer) => ({
          src: new TextDecoder().decode(bytes),
          numberOfChannels: 1,
          sampleRate: 10,
          // A second of sound with a tenth of silence before it and after it.
          getChannelData: () => new Float32Array([0, 0.3, 0.2, 0.1, 0.2, 0.3, 0.1, 0.2, 0.3, 0.2, 0.1, 0]),
        });
        createBufferSource = () => {
          const source: FakeSource & { connect: (gain: FakeSource["gain"]) => void; start: (when: number, offset: number) => void; stop: () => void } = {
            buffer: null,
            loop: false,
            loopStart: 0,
            loopEnd: 0,
            gain: null,
            startedAt: null,
            stopped: false,
            connect: (gain) => void (source.gain = gain),
            start: (_when, offset) => void (source.startedAt = offset),
            stop: () => void (source.stopped = true),
          };
          sources.push(source);
          return source;
        };
      },
    );
    Soundscape = (await import("./Soundscape")).default;
    useAmbienceStore = (await import("./store")).useAmbienceStore;
    useAmbienceStore.setState({ wallpaper: "harbour", season: "winter", followSeason: false, sound: false, volume: 0.5 });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("is silent until the sound is turned on, then loops the wallpaper's files at the chosen volume, with no silence where a loop starts again", async () => {
    render(<Soundscape />);
    await loaded();
    expect(contexts).toBe(0);
    expect(fetch).not.toHaveBeenCalled();

    act(() => useAmbienceStore.getState().setSound(true));
    await loaded();
    expect(heard()).toEqual(["harbour"]);
    expect(contexts).toBe(1);
    for (const source of playing()) {
      expect(source).toMatchObject({ loop: true, loopStart: 0.1, loopEnd: 1.1, startedAt: 0.1 });
      expect(source.gain?.gain.value).toBe(0.5);
    }

    act(() => useAmbienceStore.getState().setVolume(0.2));
    expect(playing().map((source) => source.gain?.gain.value)).toEqual([0.2]);

    act(() => useAmbienceStore.getState().setSound(false));
    expect(playing()).toHaveLength(0);
  });

  it("follows the wallpaper and the season: a file that stays is not started again, one that leaves is stopped, and none is fetched twice", async () => {
    useAmbienceStore.setState({ sound: true });
    render(<Soundscape />);
    await loaded();
    const harbour = playing()[0];

    act(() => useAmbienceStore.getState().chooseSeason("summer"));
    await loaded();
    expect(heard()).toEqual(["harbour", "gulls"]);
    expect(playing()[0]).toBe(harbour);

    act(() => useAmbienceStore.getState().chooseSeason("winter"));
    await loaded();
    expect(heard()).toEqual(["harbour"]);
    act(() => useAmbienceStore.getState().chooseSeason("summer"));
    await loaded();
    expect(vi.mocked(fetch).mock.calls.filter(([src]) => String(src).includes("gulls"))).toHaveLength(1);

    act(() => useAmbienceStore.getState().setWallpaper("room"));
    await loaded();
    expect(heard()).toEqual(["gulls", "birds"]);

    act(() => useAmbienceStore.getState().setWallpaper("none"));
    expect(playing()).toHaveLength(0);
  });

  it("a sound turned off while its file was loading never starts", async () => {
    render(<Soundscape />);
    act(() => useAmbienceStore.getState().setSound(true));
    act(() => useAmbienceStore.getState().setSound(false));
    await loaded();
    expect(sources).toHaveLength(0);
  });

  it("held by the browser before a gesture (a reload with the sound on), it is woken at the next click", async () => {
    state = "suspended";
    useAmbienceStore.setState({ sound: true, wallpaper: "room" });
    render(<Soundscape />);
    await loaded();
    expect(resume).not.toHaveBeenCalled();

    document.dispatchEvent(new Event("pointerdown"));
    expect(resume).toHaveBeenCalledTimes(1);
  });
});
