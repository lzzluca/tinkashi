import { describe, expect, it } from "vitest";
import { reportSlow, SLOW_MS, timed, type SlowPath } from "./slow.js";

/** The slow paths are timed and logged (GitHub issue #305, 20-code-review/61). */

const logOf = () => {
  const warned: [object, string][] = [];
  return { warned, log: { warn: (details: object, message: string) => void warned.push([details, message]) } };
};
/** A clock that moves by `ms` between its two readings. */
const clock = (ms: number) => {
  const readings = [1000, 1000 + ms];
  return () => readings.shift() ?? 0;
};

describe("a slow path", () => {
  it.each(Object.keys(SLOW_MS) as SlowPath[])("%s: is logged once past its threshold, under the fixed word and its name, and not at it", (path) => {
    const { warned, log } = logOf();
    reportSlow(log, path, SLOW_MS[path]);
    expect(warned).toEqual([]);

    reportSlow(log, path, SLOW_MS[path] + 0.6, { bookId: "b" });
    expect(warned).toEqual([[{ path, ms: SLOW_MS[path] + 1, bookId: "b" }, `slow: ${path}`]]);
  });

  it("is timed around what it does, which answers the same, slow or not", async () => {
    const { warned, log } = logOf();
    expect(await timed(log, "search", async () => ["hit"], (hits) => ({ hits: hits.length }), clock(SLOW_MS.search + 10))).toEqual(["hit"]);
    expect(warned).toEqual([[{ path: "search", ms: SLOW_MS.search + 10, hits: 1 }, "slow: search"]]);

    expect(await timed(log, "search", async () => ["hit"], undefined, clock(5))).toEqual(["hit"]);
    expect(warned).toHaveLength(1);
  });

  it("lets a failure through, and says nothing of it", async () => {
    const { warned, log } = logOf();
    await expect(timed(log, "prune", () => Promise.reject(new Error("no database")), undefined, clock(SLOW_MS.prune * 2))).rejects.toThrow("no database");
    expect(warned).toEqual([]);
  });
});
