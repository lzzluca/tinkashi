import { describe, expect, it } from "vitest";
import { isOlder } from "./version";

describe("which of two versions of a row is the older", () => {
  it.each([
    ["a later second", "2026-12-02 10:00:00+00", "2026-12-02 10:00:01+00"],
    ["a fraction against none", "2026-12-02 10:00:00+00", "2026-12-02 10:00:00.5+00"],
    ["fractions of different lengths", "2026-12-02 10:00:00.12+00", "2026-12-02 10:00:00.123456+00"],
    ["a microsecond", "2026-12-02 10:00:00.123456+00", "2026-12-02 10:00:00.123457+00"],
    ["another offset: 11:30 at +02 is before 10:00 at +00", "2026-12-02 11:30:00+02", "2026-12-02 10:00:00+00"],
    ["an offset with minutes", "2026-12-02 15:00:00+05:30", "2026-12-02 10:00:00+00"],
    ["ISO, as a test or another server writes it", "2026-12-02T10:00:00.000Z", "2026-12-02T10:00:00.001Z"],
    ["a date alone", "2026-11-13", "2026-11-30"],
  ])("%s", (_name, older, newer) => {
    expect(isOlder(older, newer)).toBe(true);
    expect(isOlder(newer, older)).toBe(false);
  });

  it("is neither for the same instant, however it is written", () => {
    expect(isOlder("2026-12-02 10:00:00.5+00", "2026-12-02 10:00:00.5+00")).toBe(false);
    expect(isOlder("2026-12-02 12:00:00+02", "2026-12-02T10:00:00Z")).toBe(false);
  });

  it("is never the answer for a text that is no timestamp: what arrives wins", () => {
    expect(isOlder("", "2026-12-02 10:00:00+00")).toBe(false);
    expect(isOlder("yesterday", "2026-12-02 10:00:00+00")).toBe(false);
  });
});
