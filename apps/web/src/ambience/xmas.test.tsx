// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, waitFor } from "@testing-library/react";

const read = (path: string) => readFileSync(`${process.cwd()}/src/${path}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const roomCss = read("ambience/room.css");
const xmasCss = read("ambience/xmas/xmas.css");
const indexCss = read("index.css");

// The scene is a large module loaded on demand: its first render takes its time.
vi.setConfig({ testTimeout: 30_000 });

/** The app as a browser opens it on this day in Rome, with Xmas chosen: the store, the document bound to it, the backdrop. */
async function open(day: string) {
  vi.resetModules();
  vi.setSystemTime(new Date(day));
  const resolved = Intl.DateTimeFormat().resolvedOptions();
  vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({ ...resolved, timeZone: "Europe/Rome" });
  const { bindAmbienceToDocument, useAmbienceStore } = await import("./store");
  const Backdrop = (await import("./Backdrop")).default;
  const unbind = bindAmbienceToDocument();
  const { container } = render(<Backdrop />);
  act(() => useAmbienceStore.getState().setWallpaper("xmas"));
  const svg = await waitFor(
    () => {
      const svgs = container.querySelectorAll("svg");
      expect(svgs).toHaveLength(1);
      return svgs[0]!;
    },
    { timeout: 15_000 },
  );
  return { svg, unbind, store: useAmbienceStore };
}

beforeEach(() => {
  // Intl is left real: faked, it would be a copy the zone could not be set on.
  vi.useFakeTimers({ toFake: ["Date"] });
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.ambience;
  delete document.documentElement.dataset.season;
});

describe("Xmas, chosen in its days", () => {
  it("is one drawing behind the app, the terrace by a lake, named on the document and always in winter", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    expect(svg).toHaveAttribute("viewBox", "0 0 1440 900");
    expect(svg).toHaveAttribute("preserveAspectRatio", "xMidYMid slice");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    // An image's `href` is its file, not a link.
    expect(svg.querySelectorAll("a, button, input, [tabindex], [href]:not(image)")).toHaveLength(0);
    expect(document.documentElement.dataset.ambience).toBe("xmas");
    expect(document.documentElement.dataset.season).toBe("winter");
    // What the board has: eight baubles on the branch and seven on the pine, the pine's 28 lights, four puffs of smoke, the water.
    const count = (selector: string) => svg.querySelectorAll(selector).length;
    expect([count(".xmas-bauble"), count(".xmas-treelight"), count(".xmas-puff"), count(".xmas-water")]).toEqual([15, 28, 4, 70]);
    unbind();
  });

  it("has an aurora drawn once to images: a curtain that sways whole, filaments in two sets, and a light that travels along its base (#452)", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    const aurora = svg.querySelector("#xmas-aurora")!;
    // Nothing in it is a shape to blur while it moves: the curtain, two sets of filaments, five stretches of light.
    expect([...aurora.children].map((el) => el.tagName)).toEqual(Array(8).fill("image"));
    expect(aurora).toHaveClass("xmas-aurora");
    expect([aurora.querySelectorAll(".xmas-rays").length, aurora.querySelectorAll(".xmas-rays.xmas-rays-b").length, aurora.querySelectorAll(".xmas-travel").length]).toEqual([2, 1, 5]);
    expect(new Set([...aurora.querySelectorAll("image")].map((image) => image.getAttribute("href"))).size).toBe(8);
    // The stretches light up in turn, and with no motion none is lit.
    expect(new Set([...aurora.querySelectorAll(".xmas-travel")].map((glow) => glow.getAttribute("style"))).size).toBe(5);
    expect(xmasCss).toMatch(/\.xmas-travel\{opacity:0;animation:xmas-travel /);
    // It is behind the mountains.
    expect(aurora.compareDocumentPosition(svg.querySelector('path[fill="#232c63"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    unbind();
  });

  it("shows the cabin's lights on the lake as short strokes with soft ends, not dots (#452)", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    const strokes = [...svg.querySelectorAll(".xmas-ripple")];
    expect(strokes).toHaveLength(21);
    for (const stroke of strokes) {
      expect(Number(stroke.getAttribute("width"))).toBeGreaterThan(3 * Number(stroke.getAttribute("height")));
      expect(stroke).toHaveAttribute("fill", "url(#xmas-reflect)");
    }
    expect(new Set(strokes.map((stroke) => stroke.getAttribute("width"))).size).toBeGreaterThan(6);
    unbind();
  });

  it("stands the candle inside the lantern: the candle and its flame are drawn before the cross bars (#477)", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    const bars = svg.querySelector("path[d^='M400 532 v196']")!;
    const flame = svg.querySelector("path.xmas-flame[d^='M400 620']")!;
    const candle = svg.querySelector("rect[fill='#fff6dc']")!;
    expect(candle.nextElementSibling).toBe(flame);
    expect(flame.nextElementSibling).toBe(bars);
    unbind();
  });

  it("keeps to names of its own, each class with a rule on keyframes that exist, every url(#…) leading to one of its ids", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    const classes = new Set([...svg.querySelectorAll("[class]")].flatMap((el) => [...el.classList]));
    expect([...classes].filter((name) => !name.startsWith("xmas-"))).toEqual([]);
    for (const name of classes) expect(xmasCss, name).toContain(`.${name}`);
    const keyframes = new Set([...xmasCss.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
    const animations = [...xmasCss.matchAll(/animation(?:-name)?:([\w-]+)/g)].map((m) => m[1]!);
    expect(animations.length).toBeGreaterThan(0);
    for (const name of animations) {
      expect(name).toMatch(/^xmas-/);
      expect(keyframes).toContain(name);
    }
    const ids = [...svg.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids.filter((id) => !id.startsWith("xmas-"))).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, id] of svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(ids, id).toContain(id);
    unbind();
  });

  it("is still under reduced motion: all its motion is the stylesheet's, which the Room's one rule stops", async () => {
    const { svg, unbind } = await open("2026-12-13T12:00:00Z");
    expect(svg.closest(".room")).not.toBeNull();
    expect(roomCss).toMatch(/@media \(prefers-reduced-motion: reduce\)\{\.room \*\{animation:none !important\}\}/);
    expect(xmasCss).not.toMatch(/prefers-reduced-motion/);
    expect(svg.querySelectorAll("animate, animateTransform, animateMotion, set")).toHaveLength(0);
    for (const el of svg.querySelectorAll("[style]")) {
      const properties = el.getAttribute("style")!.split(";").map((rule) => rule.split(":")[0]!.trim()).filter(Boolean);
      expect(properties.filter((property) => !["animation-delay", "animation-duration"].includes(property))).toEqual([]);
    }
    unbind();
  });
});

describe("Xmas, outside its days", () => {
  it("is the Room in the day's season, and the choice is kept for next year", async () => {
    const { svg, unbind, store } = await open("2027-01-07T12:00:00Z");
    expect(svg).toHaveAttribute("viewBox", "-480 0 2400 900");
    expect(document.documentElement.dataset.ambience).toBe("room");
    expect(document.documentElement.dataset.season).toBe("winter");
    expect(store.getState().wallpaper).toBe("xmas");
    expect(JSON.parse(localStorage.getItem("ink:ambience")!).state.wallpaper).toBe("xmas");
    unbind();
  });

  it("does not turn a season chosen by hand into winter", async () => {
    const { unbind, store } = await open("2027-03-10T12:00:00Z");
    act(() => store.getState().chooseSeason("summer"));
    expect(document.documentElement.dataset.ambience).toBe("room");
    expect(document.documentElement.dataset.season).toBe("summer");
    unbind();
  });
});

describe("reading over Xmas", () => {
  const block = indexCss.match(/:root\[data-ambience="xmas"\],\s*:root\[data-ambience="harbour"\] \{([^}]*)\}/)![1]!;
  const own = indexCss.match(/:root\[data-ambience="xmas"\] \{([^}]*)\}/)![1]!;
  /** A token of Xmas: its own where it has one, the Harbour's otherwise. */
  const token = (name: string) => (own.match(new RegExp(`${name}:\\s*([^;]+);`)) ?? block.match(new RegExp(`${name}:\\s*([^;]+);`)))![1]!.trim();
  const hex = (colour: string) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  /** The muted text on a veiled ground (an rgba token) with this colour of the scene behind it. */
  const mutedOn = (ground: string, behind: string) => {
    const [r, g, b, alpha] = token(ground).match(/[\d.]+/g)!.map(Number) as [number, number, number, number];
    const scene = hex(behind);
    const mixed = [r, g, b].map((channel, i) => channel * alpha + scene[i]! * (1 - alpha));
    const [dark, light] = [luminance(mixed), luminance(hex(token("--ink-muted")))].sort((x, y) => x - y);
    return (light! + 0.05) / (dark! + 0.05);
  };

  it("takes the Harbour's tokens, its page transparent over the scene and its chapter strips as opaque as a card", () => {
    expect(indexCss).toMatch(/:root\[data-ambience="xmas"\] body,/);
    expect(indexCss).toMatch(/:root\[data-ambience="xmas"\] \.chapter-strip,\s*:root\[data-ambience="harbour"\] \.chapter-strip \{\s*background: var\(--card\);/);
  });

  it("the muted text passes 4.5:1 on a chapter strip and on a side panel over the scene's whitest snow", () => {
    // The lightest thing in the scene is its snow and the candle's flame: white, or nearly.
    expect(mutedOn("--card", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(mutedOn("--panel", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    // Its panels are more opaque than the Harbour's, which lie over sky.
    expect(token("--panel")).toBe("rgba(16, 20, 44, 0.76)");
  });
});
