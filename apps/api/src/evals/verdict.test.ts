import { describe, expect, it, vi } from "vitest";
import { graded, holdsVerdict } from "./verdict.js";

const VERDICT = '{"pass": true, "score": 1, "reason": "It names the three facts."}';

describe("the grader's verdict", () => {
  it("is a JSON object with a boolean pass and a reason, alone or inside other text", () => {
    expect(holdsVerdict(VERDICT)).toBe(true);
    expect(holdsVerdict("```json\n" + VERDICT + "\n```")).toBe(true);
    expect(holdsVerdict('{"pass": false, "reason": "It invents a fourth fact."}')).toBe(true);
  });

  it("is not one when the answer is empty, is not JSON, or has no pass", () => {
    expect(holdsVerdict("")).toBe(false);
    expect(holdsVerdict("The answer is good.")).toBe(false);
    expect(holdsVerdict('{"pass": true, "reason": ')).toBe(false);
    expect(holdsVerdict('{"score": 1, "reason": "Good."}')).toBe(false);
    expect(holdsVerdict('{"pass": "true", "reason": "Good."}')).toBe(false);
  });

  it("is not one when the reason is the placeholder of the format, or empty", () => {
    expect(holdsVerdict('{"pass": false, "score": 0, "reason": "string"}')).toBe(false);
    expect(holdsVerdict('{"pass": true, "reason": " "}')).toBe(false);
  });
});

describe("the grader asked", () => {
  it("is asked once when its answer holds a verdict", async () => {
    const ask = vi.fn().mockResolvedValue(VERDICT);
    expect(await graded(ask)).toBe(VERDICT);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("is asked once more when the first answer holds none, and the second is returned", async () => {
    const ask = vi.fn().mockResolvedValueOnce('{"pass": false, "reason": "string"}').mockResolvedValueOnce(VERDICT);
    expect(await graded(ask)).toBe(VERDICT);
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("is not asked a third time: a second answer with no verdict is returned as it is", async () => {
    const ask = vi.fn().mockResolvedValue("");
    expect(await graded(ask)).toBe("");
    expect(ask).toHaveBeenCalledTimes(2);
  });
});
