import type { FastifyInstance } from "fastify";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AgentStreamEvent, Book } from "@ink/shared";
import { buildApp } from "../../app.js";
import { db } from "../../db/index.js";
import { chatTurn } from "../../db/schema.js";
import { mockLLM } from "../../test/mock-llm.js";
import { signedInUser } from "../../test/user.js";
import { agentChat, turnRunning, type AgentLog } from "../agent/agent.service.js";

/** A book deleted from the app (GitHub issue #269, 11-real-book-test/08). */

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

const silent: AgentLog = { info() {}, warn() {}, error() {} };

describe("deleting a book", () => {
  it("stops the turn of Ink running on it: nothing is written into a book that is gone", async () => {
    const user = await signedInUser(app);
    const made = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
    const book = made.json<Book>();
    const llm = mockLLM({
      chat: {
        // Says one word, then hangs until the turn is aborted, as a slow provider would.
        doStream: async ({ abortSignal }) => ({
          stream: new ReadableStream({
            start(controller) {
              controller.enqueue({ type: "stream-start", warnings: [] });
              controller.enqueue({ type: "text-start", id: "t" });
              controller.enqueue({ type: "text-delta", id: "t", delta: "Allora" });
              abortSignal?.addEventListener("abort", () => controller.error(abortSignal.reason));
            },
          }),
        }),
      },
    });

    const events: AgentStreamEvent[] = [];
    for await (const event of agentChat("Scrivi", book.id, user.id, silent, llm)) {
      events.push(event);
      expect(turnRunning(user.id, book.id)).toBe(true);
      const deleted = await app.inject({ method: "DELETE", url: `/api/books/${book.id}`, headers: user.headers });
      expect(deleted.statusCode).toBe(200);
    }

    expect(events).toEqual([{ type: "text_delta", text: "Allora" }]);
    expect(turnRunning(user.id, book.id)).toBe(false);
    expect(await db.$count(chatTurn, eq(chatTurn.bookId, book.id))).toBe(0);
    const left = await app.inject({ method: "GET", url: "/api/books", headers: user.headers });
    expect(left.json<Book[]>()).toEqual([]);
  });
});
