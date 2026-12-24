import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FEEDBACK_EMAIL, FEEDBACK_MAILTO } from "../lib/feedback";
import { renderGuide } from "./render";
import { GUIDE_SECTIONS } from "./sections";

const source = readFileSync(new URL("../../guide/guide.md", import.meta.url), "utf8");

describe("the guide's markdown as HTML", () => {
  const html = renderGuide(source);

  it("has its sections, in order, each heading under its stable id", () => {
    const ids = [...html.matchAll(/<h2 id="([^"]+)">/g)].map((m) => m[1]);
    expect(ids).toEqual([...GUIDE_SECTIONS]);
    expect(html).not.toContain("{#");
    expect(html).toContain('<h2 id="start"><span class="t">Where to start</span></h2>');
  });

  it("marks every request in italics between double quotes as an example, and nothing else", () => {
    const examples = [...html.matchAll(/<em class="say">([^<]*)<\/em>/g)].map((m) => m[1]!);
    expect(examples.length).toBeGreaterThan(10);
    for (const text of examples) expect(text).toMatch(/^&quot;.*&quot;$/);
    expect(html).not.toMatch(/<em>/);
    expect(renderGuide('*plain* and *"Split scene 4."*')).toBe('<p><em>plain</em> and <em class="say">&quot;Split scene 4.&quot;</em></p>\n');
  });

  it("holds nothing the policy would block: no style element, no style attribute, no script", () => {
    expect(html).not.toMatch(/<style|<script|\sstyle\s*=/i);
  });

  it("refuses a source that would put one there", () => {
    expect(() => renderGuide('<p style="color:red">x</p>')).toThrow(/style/);
    expect(() => renderGuide("<script>alert(1)</script>")).toThrow(/script/);
    expect(() => renderGuide("<style>p{}</style>")).toThrow(/style/);
    expect(() => renderGuide("Write `<p style=\"x\">` as text")).not.toThrow();
  });

  // GitHub issue #268 (11-real-book-test/07).
  it("names the three pillars before the first section, and its author with a way to write to him", () => {
    const opening = html.slice(0, html.indexOf("<h2"));
    for (const pillar of ["A place to write in.", "Ink at every step.", "Your book in order."]) expect(opening).toContain(`<strong>${pillar}</strong>`);
    expect(html).toContain(`Made by <a href="https://www.linkedin.com/in/lzzluca/">Luca Lazzarini</a>. <a href="${FEEDBACK_MAILTO}">Write to me</a>`);
    expect(source).not.toContain(FEEDBACK_EMAIL);
  });

  // GitHub issue #268 (11-real-book-test/07): what the guide did not say.
  it("says the framework is optional, and names chapters, both instructions and the ambience, each with where it is", () => {
    const section = (id: string) => html.slice(html.indexOf(`<h2 id="${id}">`), html.indexOf("<h2", html.indexOf(`<h2 id="${id}">`) + 1));
    const shape = section("shape");
    expect(shape).toMatch(/<strong>Framework<\/strong>[^<]*three acts[\s\S]*It is optional/);
    for (const place of ["+ New chapter", "Settings › Instructions", "Instructions"]) expect(shape).toContain(`<strong>${place}</strong>`);
    expect(section("room")).toContain("<strong>Settings › Ambience</strong>");
  });

  it("carries its own Feedback link, the address taken from lib/feedback and not spelled in the source", () => {
    expect(html).toContain(`<a href="${FEEDBACK_MAILTO}"><strong>Feedback</strong></a>`);
    expect(source).not.toContain(FEEDBACK_EMAIL);
  });

  it("opens with a table of contents that links every section, in order, before the first one", () => {
    const nav = /<nav class="contents" aria-label="Contents"><ol>(.*?)<\/ol><\/nav>/.exec(html);
    expect(nav).not.toBeNull();
    expect(html.indexOf(nav![0])).toBeLessThan(html.indexOf("<h2"));
    expect([...nav![1]!.matchAll(/<a href="#([^"]+)">/g)].map((m) => m[1])).toEqual([...GUIDE_SECTIONS]);
    expect(nav![1]).toContain('<a href="#start">Where to start</a>');
    expect(html).not.toContain("<!--contents-->");
  });

  it("links within the page only to sections it has", () => {
    for (const [, id] of html.matchAll(/<a href="#([^"]+)">/g)) expect(GUIDE_SECTIONS).toContain(id);
  });
});
