import { describe, expect, it } from "vitest";
import { matchesQuery } from "./search";

describe("matchesQuery", () => {
  const fields = ["Anna Bianchi", "protagonist", "Non sa perché è tornata a Trieste."];

  it("matches everything on an empty or blank query", () => {
    expect(matchesQuery("", fields)).toBe(true);
    expect(matchesQuery("   ", fields)).toBe(true);
  });

  it("wants every word, in any order, in any field", () => {
    expect(matchesQuery("trieste anna", fields)).toBe(true);
    expect(matchesQuery("protag bianchi", fields)).toBe(true);
    expect(matchesQuery("anna venezia", fields)).toBe(false);
  });

  it("ignores case", () => {
    expect(matchesQuery("ANNA tRiEsTe", fields)).toBe(true);
  });

  it("ignores accents on both sides", () => {
    expect(matchesQuery("perche", fields)).toBe(true);
    expect(matchesQuery("perché", ["perche no"])).toBe(true);
    expect(matchesQuery("pèrche", fields)).toBe(true);
  });

  it("does not match a word split across two fields", () => {
    expect(matchesQuery("bianchiprotagonist", fields)).toBe(false);
  });
});
