import { describe, expect, it } from "vitest";
import { assertTestDatabase, healthAnswer, isTestDatabase, TEST_DATABASE, testDatabaseName, testDatabaseUrl } from "./database.js";

const dev = "postgres://app:secret@localhost:5432/ink_dev";
// The name this run tests on: a suffix of the env changes it (`testDatabaseName`).
const test = `postgres://app:secret@localhost:5432/${TEST_DATABASE}`;

describe("the test database", () => {
  it("is told apart by its name, never by its address", () => {
    expect(isTestDatabase(test)).toBe(true);
    expect(isTestDatabase(dev)).toBe(false);
    expect(isTestDatabase(`postgres://app:secret@${TEST_DATABASE}:5432/ink_dev?x=${TEST_DATABASE}`)).toBe(false);
  });

  it("takes a suffix, so that two checkouts do not share one, and refuses a name that is not plain", () => {
    expect(testDatabaseName()).toBe("ink_test");
    expect(testDatabaseName("wt_2")).toBe("ink_test_wt_2");
    expect(() => testDatabaseName('x"; drop database ink_dev; --')).toThrow(/TEST_DATABASE_SUFFIX/);
    expect(() => testDatabaseName("Upper")).toThrow(/TEST_DATABASE_SUFFIX/);
  });

  it("is the same server and credentials as the development one", () => {
    expect(testDatabaseUrl(dev)).toBe(test);
    expect(testDatabaseUrl(test)).toBe(test);
  });

  it("is said in the health answer, and only there", () => {
    expect(healthAnswer(test)).toEqual({ ok: true, database: "test" });
    expect(healthAnswer(dev)).toEqual({ ok: true });
  });

  it("is the only one a test script may write to", () => {
    expect(() => assertTestDatabase(dev, "db:fixtures")).toThrow(/ink_test/);
    expect(() => assertTestDatabase(test, "db:fixtures")).not.toThrow();
  });
});
