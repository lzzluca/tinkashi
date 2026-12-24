import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { BOOK_INSTRUCTIONS_MAX_LENGTH, FRAMEWORKS, IMPORT_CHOICES, SCENE_CATEGORIES } from "@ink/shared";
import { authenticate, authUserId } from "../../plugins/auth.js";
import { Errors } from "../../lib/errors.js";
import { parse } from "../../lib/validate.js";
import { stopTurn, turnRunning } from "../agent/agent.service.js";
import { chapterHeadingFields } from "../novel/chapter-headings.js";
import * as books from "./books.service.js";

const bookParams = z.object({ bookId: z.uuid() });
const bookTitleSchema = z.object({ title: z.string().min(1) });

// A manuscript is tens of thousands of words; the caps below are far above
// any book and exist so a wrong file cannot become a gigabyte of rows.
const text = z.string().max(2_000_000);
const bookImportSchema = z
  .object({
    plot: text,
    // Left out by a page loaded before the field existed: none.
    instructions: z.string().max(BOOK_INSTRUCTIONS_MAX_LENGTH).default(""),
    framework: z.enum(FRAMEWORKS),
    characters: z
      .array(z.object({ name: z.string().min(1), description: text, role: z.string() }))
      .max(1000),
    notes: z.array(z.object({ title: z.string(), content: text })).max(1000),
    scenes: z
      .array(
        z.object({
          title: z.string(),
          content: text,
          category: z.enum(SCENE_CATEGORIES),
          beat: z.string().min(1).nullable(),
          ...chapterHeadingFields,
        }),
      )
      .max(2000),
    // By `importChoiceKey`. Left out by the first call: nothing chosen yet.
    choices: z.record(z.string().max(600), z.enum(IMPORT_CHOICES)).default({}),
  })
  // A choice is for a thing of the folder: no more of them than the folder has things, the plot and the instructions counted.
  .refine((data) => Object.keys(data.choices).length <= data.scenes.length + data.notes.length + data.characters.length + 2, {
    message: "More choices than the folder has files",
    path: ["choices"],
  });

export function booksRoutes(app: FastifyInstance): void {
  app.addHook("onRequest", authenticate);

  // ---- Books ----
  app.get("/", async (request) => books.listBooks(authUserId(request)));

  app.post("/", async (request) => {
    const { title } = parse(bookTitleSchema, request.body);
    return books.createBook(authUserId(request), title);
  });

  app.post("/:bookId/import", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const data = parse(bookImportSchema, request.body);
    // A proposal is empty until its writer is done, and a replace writes over a scene Ink may be reading.
    if (turnRunning(authUserId(request), bookId)) {
      throw Errors.conflict("Ink is still writing in this book. Import when it has finished.");
    }
    return books.importInto(authUserId(request), bookId, data);
  });

  app.patch("/:bookId", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const { title } = parse(bookTitleSchema, request.body);
    return books.updateBook(authUserId(request), bookId, title);
  });

  app.delete("/:bookId", async (request) => {
    const { bookId } = parse(bookParams, request.params);
    const userId = authUserId(request);
    await books.deleteBook(userId, bookId);
    // A turn of Ink running on the book is stopped as by Stop: it has no book left to write into.
    stopTurn(userId, bookId);
    return { ok: true };
  });
}
