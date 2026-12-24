// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderGuide } from "./render";

const source = readFileSync(join(import.meta.dirname, "../../guide/guide.md"), "utf8");

/** jsdom has no layout and no IntersectionObserver: this one is told by the test what is in sight. */
class Sight {
  static all: Sight[] = [];
  targets: Element[] = [];
  constructor(readonly callback: IntersectionObserverCallback) {
    Sight.all.push(this);
  }
  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve(target: Element) {
    this.targets = this.targets.filter((t) => t !== target);
  }
  disconnect() {
    this.targets = [];
  }
}
/** Everything the page observes comes into sight. */
const seeAll = () => {
  for (const sight of [...Sight.all]) {
    const entries = sight.targets.map((target) => ({ target, isIntersecting: true }));
    if (entries.length) sight.callback(entries as unknown as IntersectionObserverEntry[], sight as unknown as IntersectionObserver);
  }
};

async function open(reducedMotion: boolean, stored?: string) {
  vi.resetModules();
  localStorage.clear();
  if (stored) localStorage.setItem("ink:ambience", JSON.stringify({ state: { ambience: stored, companion: true }, version: 0 }));
  delete document.documentElement.dataset.ambience;
  document.documentElement.className = "";
  document.body.innerHTML = `<main class="guide-text">${renderGuide(source)}</main>`;
  Sight.all = [];
  vi.stubGlobal("IntersectionObserver", Sight);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reducedMotion && query.includes("reduce") }));
  await act(() => import("./main"));
}

beforeEach(() => {
  vi.useFakeTimers();
  // An autumn day in a northern zone: the Room follows the season, and its leaves are autumn's.
  vi.stubEnv("TZ", "Europe/Rome");
  vi.setSystemTime(new Date("2026-10-15T12:00:00Z"));
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the guide page's script, on a stand-in for the observers", () => {
  it("under reduced motion starts nothing: no Ink, no leaves, no observer, the text as it was", async () => {
    await open(true);
    const before = document.querySelector(".guide-text")!.innerHTML;
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(Sight.all).toHaveLength(0);
    expect(document.querySelector(".guide-ink, .guide-stage, .guide-leaf")).toBeNull();
    expect(document.documentElement.className).toBe("");
    expect(document.querySelector(".guide-text")!.innerHTML).toBe(before);
  });

  it("a visitor with no stored choice gets the Room and, in autumn, its leaves; None gets no particles", async () => {
    await open(false);
    expect(document.documentElement.dataset.ambience).toBe("room");
    expect(document.querySelectorAll(".guide-stage .guide-leaf.falling")).toHaveLength(1);

    await open(false, "none");
    expect(document.documentElement.dataset.ambience).toBe("none");
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(document.querySelector(".guide-stage, .guide-leaf")).toBeNull();
  });

  it("the Room in another season has no leaves", async () => {
    vi.setSystemTime(new Date("2026-04-15T12:00:00Z"));
    await open(false);
    expect(document.documentElement.dataset.ambience).toBe("room");
    expect(document.documentElement.dataset.season).toBe("spring");
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(document.querySelector(".guide-stage, .guide-leaf")).toBeNull();
  });

  it("a leaf lands on a word between 20 and 30 seconds in, not before", async () => {
    await open(false, "autumn");
    // no layout in jsdom: give the words a box in the window
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 100, bottom: 120, left: 50, width: 80, height: 20 } as DOMRect);
    await act(() => vi.advanceTimersByTimeAsync(19_999));
    expect(document.querySelector(".guide-leaf.landing")).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(10_001));
    expect(document.querySelectorAll(".guide-leaf.landing")).toHaveLength(1);
  });

  it("Ink, the app's figure, sits on the heading being read; its drop pulses only while the examples type themselves", async () => {
    await open(false, "none");
    // nothing read yet: Ink is not on the page
    expect(document.querySelector(".guide-ink")).toBeNull();
    const texts = [...document.querySelectorAll(".say")].map((el) => el.textContent);

    await act(async () => {
      seeAll();
      await vi.advanceTimersByTimeAsync(300);
    });
    // everything in sight: the middle block is in Importing a book, the eighth section
    expect(document.querySelector("#import .guide-ink")).not.toBeNull();
    expect(document.querySelector("#start")).toHaveProperty("className", "in");

    // typing: in each list of examples the first is under way, the others wait unseen in their place, the drop pulses
    expect(document.querySelector(".guide-ink .drop")).not.toBeNull();
    const lists = [...document.querySelectorAll("ul, ol")].filter((list) => list.querySelector(".say"));
    expect(lists.length).toBeGreaterThan(1);
    expect(document.querySelectorAll(".say.typing")).toHaveLength(lists.length);
    expect([...document.querySelectorAll(".say")].map((el) => el.textContent)).toEqual(texts);
    expect(document.querySelectorAll(".say")[1]!.querySelector(".guide-typed")!.textContent).toBe("");

    await act(() => vi.advanceTimersByTimeAsync(60_000));
    // typed: the text as it was, no caret, the drop at rest
    expect([...document.querySelectorAll(".say")].map((el) => el.textContent)).toEqual(texts);
    expect(document.querySelector(".say.typing, .guide-typed, .guide-rest")).toBeNull();
    expect(document.querySelector(".guide-ink svg.ink")).not.toBeNull();
    expect(document.querySelector(".guide-ink .drop")).toBeNull();
  });
});
