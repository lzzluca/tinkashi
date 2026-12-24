// The timeline's model, out of the component (GitHub issue #303, 20-code-review/60, item 5): pure.
import { describe, expect, it } from "vitest";
import { FRAMEWORK_BEATS } from "@ink/shared";
import { scene } from "../../test/scenes";
import { beatCoverage, cardDrop, insertionPoint, landingSide, replacedBy } from "./timeline";

const beats = FRAMEWORK_BEATS.three_acts;
const [first, second, third] = beats.map((b) => b.label) as [string, string, string];

describe("the claims on a framework's beats", () => {
  it("are read off the scenes in order: the titles, whether any scene says what happens, the last scene claiming each", () => {
    const coverage = beatCoverage([
      scene("a", 0, { beat: first, title: "Arrival", content: "" }),
      scene("b", 1, { beat: second, title: " ", content: "She leaves." }),
      scene("c", 2, { beat: first, title: "Again", content: "Back." }),
      scene("d", 3, { beat: null, title: "Loose" }),
    ]);
    expect([...coverage.keys()]).toEqual([first, second]);
    expect(coverage.get(first)).toEqual({ titles: ["Arrival", "Again"], planned: true, lastSceneId: "c" });
    expect(coverage.get(second)).toEqual({ titles: ["Untitled"], planned: true, lastSceneId: "b" });
  });

  it("call a beat declared, not planned, while every scene claiming it is empty", () => {
    expect(beatCoverage([scene("a", 0, { beat: first, content: "  " })]).get(first)?.planned).toBe(false);
  });
});

describe("where a scene claiming a beat goes", () => {
  const coverage = beatCoverage([scene("a", 0, { beat: first }), scene("b", 1, { beat: first }), scene("c", 2, { beat: third })]);

  it("is after the last scene claiming that beat", () => {
    expect(insertionPoint(coverage, beats, 0)).toBe("b");
    expect(insertionPoint(coverage, beats, 2)).toBe("c");
  });

  it("is after the last scene of the nearest earlier beat that has one, when the beat has none", () => {
    expect(insertionPoint(coverage, beats, 1)).toBe("b");
  });

  it("opens the book when no beat up to it is claimed", () => {
    expect(insertionPoint(beatCoverage([scene("c", 0, { beat: third })]), beats, 1)).toBeNull();
    expect(insertionPoint(new Map(), beats, 0)).toBeNull();
  });
});

describe("the proposals waiting to replace a scene", () => {
  it("are listed under the scene they replace, in order; a new scene's proposal and an accepted scene are under none", () => {
    const p1 = scene("p1", 1, { status: "proposed", replaces: "a" });
    const p2 = scene("p2", 2, { status: "proposed", replaces: "a" });
    const fresh = scene("n", 3, { status: "proposed", replaces: null });
    const waiting = replacedBy([scene("a", 0), p1, p2, fresh, scene("b", 4)]);
    expect([...waiting.keys()]).toEqual(["a"]);
    expect(waiting.get("a")).toEqual([p1, p2]);
  });
});

describe("where a scene dragged over a card would land", () => {
  const shown = [scene("a", 0), scene("b", 1), scene("c", 2)];

  it("is after the card when dragged down the list, before it when dragged up", () => {
    expect(landingSide(shown, "a", "c")).toBe("after");
    expect(landingSide(shown, "c", "a")).toBe("before");
  });

  it("is nowhere on its own card, or for a scene the list does not hold", () => {
    expect(landingSide(shown, "a", "a")).toBeNull();
    expect(landingSide(shown, "x", "a")).toBeNull();
    expect(landingSide(shown, "a", "x")).toBeNull();
  });
});

describe("a scene dropped on another's card", () => {
  const shown = [scene("a", 0), scene("b", 1), scene("c", 2)];

  it("is a move in the narrative view: onto that card, in its chapter", () => {
    expect(cardDrop("narrative", shown, "a", "c")).toEqual({ move: { sceneId: "a", ontoSceneId: "c" } });
  });

  it("is the whole chronological order again in the chronological view, the dragged scene in the card's place", () => {
    expect(cardDrop("chronological", shown, "a", "c")).toEqual({ reorder: ["b", "c", "a"] });
    expect(cardDrop("chronological", shown, "c", "a")).toEqual({ reorder: ["c", "a", "b"] });
  });

  it("is nothing on its own card, or for a scene the view does not hold", () => {
    expect(cardDrop("narrative", shown, "a", "a")).toBeNull();
    expect(cardDrop("chronological", shown, "b", "b")).toBeNull();
    expect(cardDrop("chronological", shown, "x", "a")).toBeNull();
    expect(cardDrop("chronological", shown, "a", "x")).toBeNull();
  });
});
