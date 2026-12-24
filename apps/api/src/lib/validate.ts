import { z, type ZodType } from "zod";
import { Errors } from "./errors.js";

/**
 * Parses and validates request input (body, params) with a zod schema,
 * throwing a 400 AppError with the flattened issues on failure.
 * Returns the schema's OUTPUT type (defaults applied, non-optional).
 */
export function parse<S extends ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw Errors.badRequest("Invalid request", z.flattenError(result.error));
  }
  return result.data;
}
