import { describe, expect, it } from "vitest";
import { waitingLine } from "./waiting";

describe("waitingLine", () => {
  it("says nothing for the first thirty seconds", () => {
    expect(waitingLine(0)).toBeNull();
    expect(waitingLine(29.9)).toBeNull();
  });

  it("names Stop in the first line, then changes line at every interval and never goes quiet again", () => {
    expect(waitingLine(30)).toMatch(/slower than usual.*Stop/);
    expect(waitingLine(59)).toBe(waitingLine(30));
    const later = [60, 90, 120, 150, 600].map(waitingLine);
    expect(later.every((line) => line !== null && line !== waitingLine(30))).toBe(true);
    expect(later[0]).not.toBe(later[1]);
    expect(later[2]).toBe(later[0]);
  });
});
