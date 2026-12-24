import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AccountInstructions, NovelMeta, Scene } from "@ink/shared";
import { buildApp } from "../../app.js";
import { signedInUser, type SignedInUser } from "../../test/user.js";
import { updateSceneContent } from "./novel.service.js";

/**
 * A save says which version it started from (`baseUpdatedAt`, the row's
 * `updatedAt` as the client received it). The server saves only over that
 * version: GitHub issue #123 (19-stale-save/01).
 */

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

type Row = { updatedAt: string };
interface Owner extends SignedInUser {
  bookId: string;
  novel: string;
}

async function owner(): Promise<Owner> {
  const user = await signedInUser(app);
  const created = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
  const bookId = created.json<{ id: string }>().id;
  return { ...user, bookId, novel: `/api/novel/${bookId}` };
}

const send = (who: SignedInUser, method: "POST" | "PATCH" | "PUT" | "GET", url: string, payload?: object) =>
  app.inject({ method, url, headers: who.headers, payload });

/** What a 409 carries: the row as it is now, so the client can show it and save over it. */
const current = <T>(res: { json: <J>() => J }) => res.json<{ details: { current: T } }>().details.current;

/** One row of each kind that is saved by id, with the route that saves it and a text field of it. */
const kinds = {
  scene: { create: "scenes", body: { title: "Scene" }, field: "content" },
  note: { create: "notes", body: { title: "Note" }, field: "content" },
  character: { create: "characters", body: { name: "Anna" }, field: "description" },
} as const;

describe.each(Object.entries(kinds))("a save of a %s", (_name, kind) => {
  async function made(who: Owner): Promise<{ url: string; row: Row & { id: string } }> {
    const row = (await send(who, "POST", `${who.novel}/${kind.create}`, kind.body)).json<Row & { id: string }>();
    return { url: `${who.novel}/${kind.create}/${row.id}`, row };
  }

  it("is refused with 409 when another save started from the same version, and the first one's text stays", async () => {
    const who = await owner();
    const { url, row } = await made(who);

    const first = await send(who, "PATCH", url, { [kind.field]: "first", baseUpdatedAt: row.updatedAt });
    expect(first.statusCode).toBe(200);
    const second = await send(who, "PATCH", url, { [kind.field]: "second", baseUpdatedAt: row.updatedAt });

    expect(second.statusCode).toBe(409);
    expect(current<Record<string, string>>(second)).toMatchObject({ [kind.field]: "first", updatedAt: first.json<Row>().updatedAt });
    const rows = (await send(who, "GET", `${who.novel}/${kind.create}`)).json<Record<string, string>[]>();
    expect(rows[0]![kind.field]).toBe("first");
  });

  it("goes through on the version the last save answered with, so a tab never refuses itself", async () => {
    const who = await owner();
    const { url, row } = await made(who);

    const first = await send(who, "PATCH", url, { [kind.field]: "one", baseUpdatedAt: row.updatedAt });
    const second = await send(who, "PATCH", url, { [kind.field]: "two", baseUpdatedAt: first.json<Row>().updatedAt });

    expect(second.statusCode).toBe(200);
    expect(second.json<Row>().updatedAt).not.toBe(first.json<Row>().updatedAt);
    expect(second.json<Record<string, string>>()[kind.field]).toBe("two");
  });

  it("is refused with 400 when it says no version", async () => {
    const who = await owner();
    const { url } = await made(who);
    expect((await send(who, "PATCH", url, { [kind.field]: "blind" })).statusCode).toBe(400);
  });

  it("is refused with 409, not an error, when the version is not a timestamp at all", async () => {
    const who = await owner();
    const { url } = await made(who);
    expect((await send(who, "PATCH", url, { [kind.field]: "x", baseUpdatedAt: "not a date" })).statusCode).toBe(409);
  });
});

describe("a save of the plot or the book's instructions", () => {
  it("starts from no version on a book with no planning data yet, and is refused when another save got there first", async () => {
    const who = await owner();
    const first = await send(who, "PATCH", `${who.novel}/meta`, { plot: "first", baseUpdatedAt: null });
    expect(first.statusCode).toBe(200);

    const second = await send(who, "PATCH", `${who.novel}/meta`, { plot: "second", baseUpdatedAt: null });
    expect(second.statusCode).toBe(409);
    expect(current<NovelMeta>(second).plot).toBe("first");
  });

  it("is refused with 409 from a stale version, goes through on the current one, and with 400 on none", async () => {
    const who = await owner();
    const first = (await send(who, "PATCH", `${who.novel}/meta`, { plot: "first", baseUpdatedAt: null })).json<NovelMeta>();
    const next = await send(who, "PATCH", `${who.novel}/meta`, { instructions: "Past tense.", baseUpdatedAt: first.updatedAt });
    expect(next.statusCode).toBe(200);

    const stale = await send(who, "PATCH", `${who.novel}/meta`, { instructions: "Present tense.", baseUpdatedAt: first.updatedAt });
    expect(stale.statusCode).toBe(409);
    expect(current<NovelMeta>(stale)).toMatchObject({ plot: "first", instructions: "Past tense." });
    expect((await send(who, "PATCH", `${who.novel}/meta`, { plot: "blind" })).statusCode).toBe(400);
    expect((await send(who, "GET", `${who.novel}/meta`)).json<NovelMeta>()).toMatchObject({ plot: "first", instructions: "Past tense." });
  });
});

describe("a save of the account's instructions", () => {
  const url = "/api/auth/instructions";

  it("is refused with 409 from a stale version, goes through on the current one, and with 400 on none", async () => {
    const who = await owner();
    const loaded = (await send(who, "GET", url)).json<AccountInstructions>();

    const first = await send(who, "PUT", url, { instructions: "first", baseUpdatedAt: loaded.updatedAt });
    expect(first.statusCode).toBe(200);
    const stale = await send(who, "PUT", url, { instructions: "second", baseUpdatedAt: loaded.updatedAt });
    expect(stale.statusCode).toBe(409);
    expect(current<AccountInstructions>(stale).instructions).toBe("first");

    const next = await send(who, "PUT", url, { instructions: "third", baseUpdatedAt: first.json<AccountInstructions>().updatedAt });
    expect(next.statusCode).toBe(200);
    expect((await send(who, "PUT", url, { instructions: "blind" })).statusCode).toBe(400);
    expect((await send(who, "GET", url)).json<AccountInstructions>().instructions).toBe("third");
  });
});

describe("Ink's own writes", () => {
  it("a summary alone does not change a scene's version: the user typing in it is not refused", async () => {
    const who = await owner();
    const scene = (await send(who, "POST", `${who.novel}/scenes`, { title: "Scene", content: "Text." })).json<Scene>();

    const summarised = await updateSceneContent(who.bookId, scene.id, { summary: "Something happens." });
    expect(summarised.updatedAt).toBe(scene.updatedAt);

    const saved = await send(who, "PATCH", `${who.novel}/scenes/${scene.id}`, { title: "Renamed", baseUpdatedAt: scene.updatedAt });
    expect(saved.statusCode).toBe(200);
    expect(saved.json<Scene>().summary).toBe("Something happens.");
  });

  it("the writer's text into a scene does change it: a tab that still shows the old text is refused", async () => {
    const who = await owner();
    const scene = (await send(who, "POST", `${who.novel}/scenes`, { title: "Scene" })).json<Scene>();

    // Twice, each on no version of its own: the writer saves into the proposal it made in the same turn.
    await updateSceneContent(who.bookId, scene.id, { content: "The writer's text." });
    await updateSceneContent(who.bookId, scene.id, { content: "The writer's text, finished." });

    const stale = await send(who, "PATCH", `${who.novel}/scenes/${scene.id}`, { content: "Typed over.", baseUpdatedAt: scene.updatedAt });
    expect(stale.statusCode).toBe(409);
    expect(current<Scene>(stale).content).toBe("The writer's text, finished.");
  });
});

