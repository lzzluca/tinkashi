import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";

/** Every answer but a turn's stream is timed (GitHub issue #305, 20-code-review/61). */

vi.mock("./lib/slow.js", async (original) => ({ ...(await original<typeof import("./lib/slow.js")>()), reportSlow: vi.fn() }));
const { reportSlow } = await import("./lib/slow.js");
const { buildApp } = await import("./app.js");

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp({ logger: false });
});
afterAll(() => app.close());

describe("the time an answer took", () => {
  it("is handed over with the route as declared, never an id of it", async () => {
    vi.mocked(reportSlow).mockClear();
    const id = "6237b686-cf6b-4fe1-b5f5-290175e17835";
    const res = await app.inject({ method: "GET", url: `/api/novel/${id}/scenes` });
    expect(res.statusCode).toBe(401);

    expect(reportSlow).toHaveBeenCalledExactlyOnceWith(expect.anything(), "request", expect.any(Number), {
      method: "GET",
      route: "/api/novel/:bookId/scenes",
      status: 401,
    });
    expect(JSON.stringify(vi.mocked(reportSlow).mock.calls[0]![3])).not.toContain(id);
  });

  it("is not for a turn's stream, which lasts as long as the turn", async () => {
    vi.mocked(reportSlow).mockClear();
    await app.inject({ method: "POST", url: "/api/agent/chat", payload: {} });
    expect(reportSlow).not.toHaveBeenCalled();
  });
});
