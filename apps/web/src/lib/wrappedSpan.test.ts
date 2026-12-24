import { describe, expect, it } from "vitest";
import { breakAfter, changedSpan, isBlankLine, toggleWrap, wrappedSpan } from "./wrappedSpan";

const text = "**A** foo *word* bar <mark>hi there</mark> and <!-- a note --> end **B**";
const at = (s: string) => text.indexOf(s);

describe("wrappedSpan", () => {
  it("finds the markup around a selected word, a caret inside it, or included in the selection", () => {
    expect(wrappedSpan(text, at("hi there"), at("hi there") + 8, "<mark>", "</mark>")).toEqual([at("<mark>"), at("</mark>")]);
    expect(wrappedSpan(text, at("there"), at("there"), "<mark>", "</mark>")).toEqual([at("<mark>"), at("</mark>")]);
    expect(wrappedSpan(text, at("<mark>"), at("</mark>") + 7, "<mark>", "</mark>")).toEqual([at("<mark>"), at("</mark>")]);
    expect(wrappedSpan(text, at("a note"), at("a note") + 6, "<!-- ", " -->")).toEqual([at("<!-- "), at(" -->")]);
    expect(wrappedSpan(text, at("A"), at("A") + 1, "**", "**")).toEqual([0, 3]);
  });

  it("finds the markup when the selection overshoots it or takes it halfway", () => {
    expect(wrappedSpan(text, at("<!-- "), at(" -->") + 5, "<!-- ", " -->")).toEqual([at("<!-- "), at(" -->")]);
    expect(wrappedSpan(text, at("<!-- "), at("note"), "<!-- ", " -->")).toEqual([at("<!-- "), at(" -->")]);
    expect(wrappedSpan(text, at("note"), at("end"), "<!-- ", " -->")).toEqual([at("<!-- "), at(" -->")]);
    expect(wrappedSpan("**bold** text", 2, 9, "**", "**")).toEqual([0, 6]);
    expect(wrappedSpan("**bold** text", 9, 13, "**", "**")).toBeNull();
  });

  it("does not take the star of a bold as italics, nor a break as either", () => {
    expect(wrappedSpan("alpha **beta** gamma", 8, 12, "*", "*")).toBeNull();
    expect(wrappedSpan("alpha *beta* gamma", 7, 11, "**", "**")).toBeNull();
    expect(wrappedSpan("one.\n\n***\n\ntwo. *x*", 1, 3, "*", "*")).toBeNull();
    expect(wrappedSpan("**a** and *it*", 11, 13, "*", "*")).toEqual([10, 13]);
  });

  it("is null for an unwrapped selection, even between two other wrapped passages", () => {
    expect(wrappedSpan(text, at("foo"), at("foo") + 3, "**", "**")).toBeNull();
    expect(wrappedSpan(text, at("bar"), at("bar") + 3, "<mark>", "</mark>")).toBeNull();
    expect(wrappedSpan(text, at("end"), at("end") + 3, "<!-- ", " -->")).toBeNull();
    expect(wrappedSpan("", 0, 0, "**", "**")).toBeNull();
  });
});

describe("toggleWrap", () => {
  it("wraps a selection and keeps it selected", () => {
    expect(toggleWrap("one two three", 4, 7, "**")).toEqual({ value: "one **two** three", selection: [6, 9] });
  });
  it("unwraps a selection sitting in the markup", () => {
    expect(toggleWrap("one **two** three", 6, 9, "**")).toEqual({ value: "one two three", selection: [4, 7] });
  });
  it("takes an asymmetric markup", () => {
    expect(toggleWrap("a b c", 2, 3, "<mark>", "</mark>")).toEqual({ value: "a <mark>b</mark> c", selection: [8, 9] });
  });
});

describe("breakAfter", () => {
  it("puts the break on its own line after the point, without piling blank lines", () => {
    expect(breakAfter("one.\n\ntwo.", 4)).toEqual({ value: "one.\n\n***\n\ntwo.", selection: [11, 11] });
    expect(breakAfter("one. two.", 4)).toEqual({ value: "one.\n\n***\n\n two.", selection: [11, 11] });
  });
});

describe("changedSpan", () => {
  it("is the replaced span and its replacement", () => {
    expect(changedSpan("one two three", "one **two** three")).toEqual({ from: 4, to: 7, text: "**two**" });
    expect(changedSpan("one **two** three", "one two three")).toEqual({ from: 4, to: 11, text: "two" });
    expect(changedSpan("aa", "a")).toEqual({ from: 1, to: 2, text: "" });
    expect(changedSpan("same", "same")).toEqual({ from: 4, to: 4, text: "" });
  });
});

describe("isBlankLine", () => {
  it("is true on an empty line, between paragraphs or at the end, and false on a line with text", () => {
    expect(isBlankLine("one.\n\ntwo.", 5)).toBe(true);
    expect(isBlankLine("one.\n", 5)).toBe(true);
    expect(isBlankLine("one.\n  \ntwo.", 6)).toBe(true);
    expect(isBlankLine("one.\n\ntwo.", 2)).toBe(false);
    expect(isBlankLine("one.\n\ntwo.", 6)).toBe(false);
    expect(isBlankLine("", 0)).toBe(true);
  });
});
