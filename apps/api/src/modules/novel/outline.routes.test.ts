import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Scene } from "@ink/shared";
import { buildApp } from "../../app.js";
import { signedInUser } from "../../test/user.js";
import { acceptProposals, proposeScenes } from "./novel.service.js";

// The owner, 2026-12-15: a scene says whether it is an outline or written. A new
// one starts as an outline; the user changes it on any scene; a proposal's flag
// goes with its text when it is accepted.

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

async function bookWithScene() {
  const user = await signedInUser(app);
  const book = await app.inject({ method: "POST", url: "/api/books", headers: user.headers, payload: { title: "A book" } });
  const bookId = book.json<{ id: string }>().id;
  const created = await app.inject({
    method: "POST",
    url: `/api/novel/${bookId}/scenes`,
    headers: user.headers,
    payload: { title: "First", content: "Anna leaves." },
  });
  return { user, bookId, scene: created.json<Scene>() };
}

describe("a scene's outline flag", () => {
  it("starts as an outline, and the user marks it written and back", async () => {
    const { user, bookId, scene } = await bookWithScene();
    expect(scene.outline).toBe(true);

    const patch = (from: Scene, outline: boolean) =>
      app.inject({
        method: "PATCH",
        url: `/api/novel/${bookId}/scenes/${scene.id}`,
        headers: user.headers,
        payload: { outline, baseUpdatedAt: from.updatedAt },
      });
    const written = await patch(scene, false);
    expect(written.statusCode, written.body).toBe(200);
    expect(written.json<Scene>().outline).toBe(false);
    const back = await patch(written.json<Scene>(), true);
    expect(back.json<Scene>().outline).toBe(true);
  });

  it("refuses a flag that is not a boolean", async () => {
    const { user, bookId, scene } = await bookWithScene();
    const res = await app.inject({
      method: "PATCH",
      url: `/api/novel/${bookId}/scenes/${scene.id}`,
      headers: user.headers,
      payload: { outline: "yes", baseUpdatedAt: scene.updatedAt },
    });
    expect(res.statusCode).toBe(400);
  });

  it("takes the flag of the proposal it accepts in place of the scene", async () => {
    const { user, bookId, scene } = await bookWithScene();
    const [proposal] = await proposeScenes(bookId, [{ replaces: scene.id, content: "Anna leaves at dawn, written.", outline: false }]);
    const after = await acceptProposals(user.id, bookId, [proposal!.id]);
    expect(after.map((s) => [s.id, s.content, s.outline])).toEqual([[scene.id, "Anna leaves at dawn, written.", false]]);
  });
});
