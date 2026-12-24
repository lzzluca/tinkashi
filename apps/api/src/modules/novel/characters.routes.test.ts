import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Character } from "@ink/shared";
import { buildApp } from "../../app.js";
import { signedInUser } from "../../test/user.js";

/** A character may have no name: it is made empty and named after (GitHub issue #304, 11-real-book-test/28). */

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

describe("a character with no name", () => {
  it("is made with nothing sent, and a name is emptied by a save", async () => {
    const user = await signedInUser(app);
    const book = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
    const characters = `/api/novel/${book.json<{ id: string }>().id}/characters`;

    const made = await app.inject({ method: "POST", url: characters, headers: user.headers, payload: {} });
    expect(made.statusCode).toBe(200);
    const row = made.json<Character>();
    expect(row).toMatchObject({ name: "", role: "", description: "" });

    const named = await app.inject({ method: "PATCH", url: `${characters}/${row.id}`, headers: user.headers, payload: { name: "Anna", baseUpdatedAt: row.updatedAt } });
    expect(named.json<Character>().name).toBe("Anna");
    const emptied = await app.inject({
      method: "PATCH",
      url: `${characters}/${row.id}`,
      headers: user.headers,
      payload: { name: "", baseUpdatedAt: named.json<Character>().updatedAt },
    });
    expect(emptied.statusCode).toBe(200);
    expect(emptied.json<Character>().name).toBe("");
  });
});
