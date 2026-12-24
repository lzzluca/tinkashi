import { expect } from "vitest";

/**
 * Every field and button under `root` has an accessible name, and not from a
 * tooltip: the `title` attributes are removed first, since a title alone does
 * not count. Call it last in a test — it changes the DOM.
 */
export function expectNamed(root: HTMLElement): void {
  root.querySelectorAll("[title]").forEach((el) => el.removeAttribute("title"));
  for (const el of root.querySelectorAll("input, textarea, select, button")) {
    expect(el, el.outerHTML.slice(0, 160)).toHaveAccessibleName();
  }
}
