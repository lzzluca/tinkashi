import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parse } from "./validate.js";
import { AppError } from "./errors.js";

const schema = z.object({ bookId: z.uuid(), q: z.string().trim().min(1).default("all") });

describe("parse", () => {
  it("returns the parsed value with defaults applied", () => {
    const id = "6237b686-cf6b-4fe1-b5f5-290175e17835";
    expect(parse(schema, { bookId: id })).toEqual({ bookId: id, q: "all" });
  });

  it("throws a 400 AppError with the issues on bad input", () => {
    try {
      parse(schema, { bookId: "nope" });
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const e = err as AppError;
      expect(e.statusCode).toBe(400);
      expect(e.message).toBe("Invalid request");
      expect(e.details).toMatchObject({ fieldErrors: { bookId: expect.any(Array) } });
    }
  });
});
