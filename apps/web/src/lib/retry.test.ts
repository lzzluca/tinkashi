// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { retrying, SAVE_RETRY_WAITS_MS } from "./retry";

/** A failure as `lib/api` throws it: its status says what failed (0: the network). */
const failure = (status: number) => Object.assign(new Error("failed"), { status });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("retrying", () => {
  it("answers at once what answers, and waits for nothing", async () => {
    const send = vi.fn().mockResolvedValue("saved");
    await expect(retrying(send)).resolves.toBe("saved");
    expect(send).toHaveBeenCalledTimes(1);
  });

  it.each([0, 500, 502, 503])("sends again after a failure that can pass by itself (%i), each wait longer than the one before", async (status) => {
    const send = vi.fn().mockRejectedValueOnce(failure(status)).mockRejectedValueOnce(failure(status)).mockResolvedValue("saved");
    const result = retrying(send);
    await vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]! - 1);
    expect(send).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(send).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[1]! - 1);
    expect(send).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(send).toHaveBeenCalledTimes(3);
    await expect(result).resolves.toBe("saved");
  });

  it.each([400, 401, 404, 409, 413, 429])("does not send again what a new try cannot fix (%i)", async (status) => {
    const send = vi.fn().mockRejectedValue(failure(status));
    await expect(retrying(send)).rejects.toMatchObject({ status });
    await vi.runAllTimersAsync();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("gives up after its tries, in seconds and not minutes, with the last failure", async () => {
    const send = vi.fn().mockRejectedValue(failure(0));
    const result = retrying(send).catch((err: unknown) => err);
    await vi.runAllTimersAsync();
    expect(await result).toMatchObject({ status: 0 });
    expect(send).toHaveBeenCalledTimes(SAVE_RETRY_WAITS_MS.length + 1);
    expect(SAVE_RETRY_WAITS_MS).toEqual([...SAVE_RETRY_WAITS_MS].sort((a, b) => a - b));
    expect(SAVE_RETRY_WAITS_MS.reduce((sum, ms) => sum + ms, 0)).toBeLessThan(60_000);
  });
});
