import { expect } from "vitest";

/** A link to the guide page: its address, in a new tab, the opener and the referrer withheld. */
export function expectGuideLink(link: HTMLElement, href: string): void {
  expect(link).toHaveAttribute("href", href);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
}
