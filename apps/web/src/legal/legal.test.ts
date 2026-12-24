import { describe, expect, it } from "vitest";
import { TERMS_VERSION } from "@ink/shared";
import terms from "./terms.md?raw";

describe("the Terms' version", () => {
  it("is the date their last-updated line says: what an account records when it registers", () => {
    const said = new Date(`${TERMS_VERSION}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    expect(terms).toContain(`*Last updated: ${said}.*`);
  });
});
