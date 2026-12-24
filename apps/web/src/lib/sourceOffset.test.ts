// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { sourceOffsetOf } from "./sourceOffset";

const source = "Hello *world*, and **more**.\n\n***\n\nAfter.";

function prose(): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = "<p>Hello <em>world</em>, and <strong>more</strong>.</p><p>* * *</p><p>After.</p>";
  return root;
}

describe("sourceOffsetOf", () => {
  it("maps a point in a text node to the source, markup skipped", () => {
    const root = prose();
    const world = root.querySelector("em")!.firstChild!;
    expect(sourceOffsetOf(root, source, world, 2)).toBe(9);
    const more = root.querySelector("strong")!.firstChild!;
    expect(sourceOffsetOf(root, source, more, 0)).toBe(21);
  });

  it("skips a rendering the source does not contain, like the break", () => {
    const root = prose();
    const after = root.querySelectorAll("p")[2]!.firstChild!;
    expect(sourceOffsetOf(root, source, after, 1)).toBe(source.indexOf("After.") + 1);
  });

  it("takes an edge on an element as the start of its child", () => {
    const root = prose();
    const p = root.querySelector("p")!;
    expect(sourceOffsetOf(root, source, p, 1)).toBe(7); // before "world"
  });
});
