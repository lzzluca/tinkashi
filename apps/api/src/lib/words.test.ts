import { describe, expect, it } from "vitest";
import { wordCount } from "./words.js";

describe("wordCount", () => {
  it("counts the runs of characters between whitespace", () => {
    expect(wordCount("The lighthouse keeper's log — day 3.")).toBe(7);
    expect(wordCount("one\ttwo\nthree\r\n\r\nfour five")).toBe(5);
  });

  it("counts nothing in an empty text or one of whitespace only", () => {
    expect(wordCount("")).toBe(0);
    expect(wordCount(" \n\t ")).toBe(0);
  });

  it("is the same with whitespace around the text", () => {
    expect(wordCount("  one two\n")).toBe(2);
  });

  it("leaves out the writer's notes, hidden in reading", () => {
    expect(wordCount("He ran.<!-- check the timeline --> She stayed.")).toBe(4);
    expect(wordCount("One <!-- a note\nover two lines --> two.")).toBe(2);
    expect(wordCount("<!-- only a note -->")).toBe(0);
  });
});
