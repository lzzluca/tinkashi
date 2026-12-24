import { describe, expect, it } from "vitest";
import { headingBeingRead, LANDING_EVERY_MS, motionFor, nextLanding, particlesFor, typingSequence } from "./motion";

describe("the guide's motion, with no DOM", () => {
  it("the leaves are the Room's in its autumn: no other season and no other wallpaper has particles", () => {
    expect(particlesFor("room", "autumn")).toBe("leaves");
    for (const season of ["spring", "summer", "winter"] as const) expect(particlesFor("room", season)).toBe("none");
    expect(particlesFor("harbour", "autumn")).toBe("none");
    expect(particlesFor("none", "autumn")).toBe("none");
  });

  it("everything starts when motion is welcome; the leaves only in the Room's autumn", () => {
    expect(motionFor(false, "room", "autumn")).toEqual({ typing: true, blots: true, ink: true, particles: "leaves" });
    expect(motionFor(false, "room", "spring")).toEqual({ typing: true, blots: true, ink: true, particles: "none" });
    expect(motionFor(false, "none", "autumn")).toEqual({ typing: true, blots: true, ink: true, particles: "none" });
  });

  it("nothing starts under reduced motion, whatever the ambience", () => {
    const still = { typing: false, blots: false, ink: false, particles: "none" };
    expect(motionFor(true, "room", "autumn")).toEqual(still);
    expect(motionFor(true, "none", "autumn")).toEqual(still);
  });

  describe("the heading being read", () => {
    // h2 p li li p h2 p li li
    const blocks = [true, false, false, false, false, true, false, false, false];

    it("is the last heading at or before the middle block in sight", () => {
      expect(headingBeingRead(blocks, new Set([0, 1, 2]))).toBe(0);
      expect(headingBeingRead(blocks, new Set([2, 3, 4]))).toBe(0);
      expect(headingBeingRead(blocks, new Set([6, 7, 8]))).toBe(5);
    });

    it("stays the section above while the next heading is only at the foot of what is in sight", () => {
      expect(headingBeingRead(blocks, new Set([2, 3, 4, 5]))).toBe(0);
      expect(headingBeingRead(blocks, new Set([4, 5, 6]))).toBe(5);
    });

    it("does not depend on the order the blocks came into sight", () => {
      expect(headingBeingRead(blocks, new Set([8, 6, 7]))).toBe(5);
    });

    it("is none with nothing in sight, or above the first heading", () => {
      expect(headingBeingRead(blocks, new Set())).toBeNull();
      expect(headingBeingRead([false, false, true], new Set([0, 1]))).toBeNull();
    });
  });

  describe("the typing sequence", () => {
    const half = () => 0.5;

    it("types the examples one after another, each a character at a time up to its whole text", () => {
      const steps = typingSequence(["ab", "c d"], half);
      expect(steps.map((s) => [s.example, s.shown])).toEqual([[0, 1], [0, 2], [1, 1], [1, 2], [1, 3]]);
    });

    it("waits a little after each character, longer after a space, and pauses at the end of an example", () => {
      const steps = typingSequence(["a b", "c"], half);
      expect(steps.map((s) => s.wait)).toEqual([33, 55, 33 + 380, 33 + 380]);
      for (const rng of [() => 0, () => 0.999]) {
        for (const step of typingSequence(["abc"], rng).slice(0, -1)) {
          expect(step.wait).toBeGreaterThanOrEqual(18);
          expect(step.wait).toBeLessThan(48);
        }
      }
    });

    it("is empty with no examples, and skips an empty one", () => {
      expect(typingSequence([], half)).toEqual([]);
      expect(typingSequence(["", "a"], half).map((s) => s.example)).toEqual([1]);
    });
  });

  it("a leaf lands on a word every 20 to 30 seconds", () => {
    expect(LANDING_EVERY_MS).toEqual([20_000, 30_000]);
    expect(nextLanding(() => 0)).toBe(20_000);
    expect(nextLanding(() => 0.5)).toBe(25_000);
    expect(nextLanding(() => 0.999)).toBeLessThan(30_000);
  });
});
