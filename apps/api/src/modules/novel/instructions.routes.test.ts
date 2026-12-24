import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { BOOK_INSTRUCTIONS_FULL, BOOK_INSTRUCTIONS_MAX_LENGTH, INSTRUCTIONS_MAX_LENGTH, type NovelMeta } from "@ink/shared";
import { buildApp } from "../../app.js";
import { signedInUser, type SignedInUser } from "../../test/user.js";

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

/** A fresh user and the meta route of a new book of theirs. */
async function userWithBook(): Promise<SignedInUser & { meta: string }> {
  const user = await signedInUser(app);
  const created = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
  return { ...user, meta: `/api/novel/${created.json<{ id: string }>().id}/meta` };
}

/** A save from the version the planning data is at now; none before the first save. */
const save = async (url: string, headers: SignedInUser["headers"], payload: object) => {
  const loaded = (await read(url, headers)).json<NovelMeta | null>();
  return app.inject({ method: "PATCH", url, headers, payload: { ...payload, baseUpdatedAt: loaded?.updatedAt ?? null } });
};
const read = (url: string, headers: SignedInUser["headers"]) => app.inject({ method: "GET", url, headers });

describe("a book's instructions", () => {
  it("are saved with the book's planning data, as written, and leave the plot alone", async () => {
    const owner = await userWithBook();
    await save(owner.meta, owner.headers, { plot: "Anna leaves." });

    const text = "Past tense.\n<i>Never</i> \"suddenly\".";
    const saved = await save(owner.meta, owner.headers, { instructions: text });
    expect(saved.statusCode).toBe(200);
    expect((await read(owner.meta, owner.headers)).json<NovelMeta>()).toMatchObject({
      instructions: text,
      plot: "Anna leaves.",
    });
  });

  // Pitch 32 (`32-ink-memory/01`, issue #306): what Ink remembers of a book lives here, so the book's limit is its own.
  it("are refused over 200,000 characters with a message that says they are full, and what was saved stays", async () => {
    expect([INSTRUCTIONS_MAX_LENGTH, BOOK_INSTRUCTIONS_MAX_LENGTH]).toEqual([2000, 200_000]);
    const owner = await userWithBook();
    const full = "x".repeat(BOOK_INSTRUCTIONS_MAX_LENGTH);
    expect((await save(owner.meta, owner.headers, { instructions: full })).statusCode).toBe(200);

    // The whole request is refused: the plot sent with a text too long is not saved either.
    const refused = await save(owner.meta, owner.headers, { instructions: `${full}x`, plot: "Not saved" });
    expect(refused.statusCode).toBe(400);
    expect(refused.json<{ error: string }>().error).toBe(BOOK_INSTRUCTIONS_FULL);
    expect((await read(owner.meta, owner.headers)).json<NovelMeta>()).toMatchObject({ instructions: full, plot: "" });
  });

  it("cannot be read or changed by another user", async () => {
    const [owner, other] = [await userWithBook(), await signedInUser(app)];
    await save(owner.meta, owner.headers, { instructions: "Past tense." });

    expect((await read(owner.meta, other.headers)).statusCode).toBe(404);
    expect((await save(owner.meta, other.headers, { instructions: "Stolen." })).statusCode).toBe(404);
    expect((await read(owner.meta, {} as SignedInUser["headers"])).statusCode).toBe(401);
    expect((await read(owner.meta, owner.headers)).json<NovelMeta>().instructions).toBe("Past tense.");
  });
});
