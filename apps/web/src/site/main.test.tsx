// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const page = readFileSync(join(import.meta.dirname, "../../site/index.html"), "utf8");
/** The happy eyes of Ink's drawing (parts.tsx, eyes "happy"): two arcs, the eyes shut in a smile. */
const HAPPY = "M41 53 Q48 47 55 53 M65 53 Q72 47 79 53";
const happy = () => !!document.querySelector(`.site-ink path[d="${HAPPY}"]`);

async function open() {
  vi.resetModules();
  document.body.innerHTML = /<body[^>]*>([\s\S]*)<\/body>/.exec(page)![1]!;
  await act(async () => {
    await import("./main");
  });
}

describe("the site's home: the trailer", () => {
  it("plays when it is asked to and not before, with its controls, and says what it shows", () => {
    document.body.innerHTML = /<body[^>]*>([\s\S]*)<\/body>/.exec(page)![1]!;
    const trailer = document.querySelector<HTMLVideoElement>(".site-hero video")!;
    expect(trailer.controls).toBe(true);
    expect(trailer.autoplay).toBe(false);
    expect(trailer.preload).toBe("metadata");
    expect(trailer.getAttribute("aria-label")!.length).toBeGreaterThan(20);
  });
});

describe("the site's home: Ink on the headline", () => {
  beforeEach(open);

  it("sits on the word cosy, at rest, its eyes open", () => {
    const ink = document.querySelector(".site-perch .site-ink svg.ink");
    expect(ink).not.toBeNull();
    expect(happy()).toBe(false);
  });

  it("shuts its eyes in a smile while the pointer is on a Start writing link, and opens them when it leaves", async () => {
    const start = [...document.querySelectorAll<HTMLAnchorElement>("a.primary")].find((a) => a.textContent === "Start writing")!;
    await act(async () => start.dispatchEvent(new Event("pointerenter")));
    expect(happy()).toBe(true);
    await act(async () => start.dispatchEvent(new Event("pointerleave")));
    expect(happy()).toBe(false);
  });

  it("is happy too while a Start writing link has the keyboard's focus, so it is not for the pointer alone", async () => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>("a.primary")];
    expect(links.filter((a) => a.textContent === "Start writing")).toHaveLength(2);
    await act(async () => links[1]!.focus());
    expect(happy()).toBe(true);
    await act(async () => links[1]!.blur());
    expect(happy()).toBe(false);
  });
});
