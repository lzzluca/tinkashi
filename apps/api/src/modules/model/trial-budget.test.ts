import { describe, expect, it } from "vitest";
import { estimatedTurns, momentCrossed, TRIAL_SAYS, trialStatus, trialWelcome } from "./trial-budget.js";

const BUDGET = 1_000_000;

describe("the trial's arithmetic", () => {
  it("gives the percentage used, whole and rounded down, 100 only when nothing is left", () => {
    expect(trialStatus(0, BUDGET, "OpenAI").percentUsed).toBe(0);
    expect(trialStatus(9_999, BUDGET, "OpenAI").percentUsed).toBe(0);
    expect(trialStatus(849_999, BUDGET, "OpenAI").percentUsed).toBe(84);
    expect(trialStatus(999_999, BUDGET, "OpenAI").percentUsed).toBe(99);
    expect(trialStatus(BUDGET, BUDGET, "OpenAI").percentUsed).toBe(100);
    expect(trialStatus(BUDGET + 9000, BUDGET, "OpenAI").percentUsed).toBe(100);
  });

  it("warns from 85% used on", () => {
    expect(trialStatus(849_999, BUDGET, "OpenAI").low).toBe(false);
    expect(trialStatus(850_000, BUDGET, "OpenAI").low).toBe(true);
    expect(trialStatus(BUDGET, BUDGET, "OpenAI").low).toBe(true);
  });

  it("carries Ink's first message only while nothing is spent", () => {
    expect(trialStatus(0, BUDGET, "OpenAI").welcome).toBe(trialWelcome(BUDGET, "OpenAI"));
    expect(trialStatus(1, BUDGET, "OpenAI").welcome).toBeNull();
  });

  it("estimates the turns a budget is good for: about forty in a million tokens", () => {
    expect(estimatedTurns(BUDGET)).toBe(40);
    expect(estimatedTurns(10)).toBe(1);
    // Said as messages: a new user does not know what a turn is (11-real-book-test/05).
    expect(trialWelcome(BUDGET, "OpenAI")).toMatch(/about 40 messages to me\./);
    expect(trialWelcome(10, "OpenAI")).toMatch(/about 1 message to me\./);
    for (const said of [trialWelcome(BUDGET, "OpenAI"), ...Object.values(TRIAL_SAYS)]) expect(said).not.toMatch(/\bturns?\b/);
  });

  it("the first message says where the text goes, that a key is needed after, and where to add it", () => {
    const welcome = trialWelcome(BUDGET, "Mistral");
    expect(welcome).toMatch(/sent to Mistral through the account/);
    expect(welcome).toMatch(/your own API key/);
    expect(welcome).toMatch(/Settings › Model/);
    // The trial, the key, the guide, and nothing on what Ink does (11-real-book-test/05).
    expect(welcome).toMatch(/\[guide\]\(\/guide\/\)/);
    expect(welcome).not.toMatch(/proposal|timeline/);
  });

  it("names the moment a turn crosses, once: half, then 85%", () => {
    expect(momentCrossed(0, 499_999, BUDGET)).toBeNull();
    expect(momentCrossed(499_999, 500_000, BUDGET)).toBe("half");
    expect(momentCrossed(500_000, 700_000, BUDGET)).toBeNull();
    expect(momentCrossed(700_000, 850_000, BUDGET)).toBe("low");
    expect(momentCrossed(850_000, 990_000, BUDGET)).toBeNull();
  });

  it("names only the later moment when one turn crosses both, and none when the turn used the trial up", () => {
    expect(momentCrossed(400_000, 900_000, BUDGET)).toBe("low");
    expect(momentCrossed(400_000, BUDGET, BUDGET)).toBeNull();
  });
});
