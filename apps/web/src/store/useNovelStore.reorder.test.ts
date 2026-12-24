import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Scene } from "@ink/shared";
import { BOOK_ID, meta, scene } from "../test/scenes";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { useNovelStore } = await import("./useNovelStore");

/** An `ApiError` by shape: what the store reads of it. */
const refused = (status: number, message: string) => Object.assign(new Error(message), { status });
const stale = () => refused(400, "ids must list every item of the book exactly once");

const loaded = [scene("s1", 0), scene("s2", 1), scene("s3", 2)];

/** The book as the server has it now: every `GET` of the reload answers from it. */
function serverHas(scenes: Scene[]): void {
  vi.mocked(api.get).mockImplementation((async (path: string) => {
    if (path.endsWith("/scenes")) return scenes;
    if (path.endsWith("/meta")) return meta();
    return [];
  }) as typeof api.get);
}

/** A drag in the chronological view: the first scene the store holds goes last. */
function dragFirstLast(): Promise<void> {
  const [first, ...rest] = useNovelStore.getState().scenes.map((s) => s.id);
  return useNovelStore.getState().reorderScenes(BOOK_ID, [...rest, first!]);
}

beforeEach(() => {
  for (const method of [api.get, api.post, api.patch, api.del]) vi.mocked(method).mockReset();
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    characters: [],
    notes: [],
    chapters: [],
    scenes: loaded,
  });
});

describe("a chronological reorder refused because the book changed meanwhile", () => {
  it.each([
    ["gained a proposal", [...loaded, scene("p", 3, { status: "proposed" })]],
    ["lost a scene", [scene("s1", 0), scene("s3", 1)]],
  ])("the book %s: no error, and the timeline is the server's", async (_name, now) => {
    vi.mocked(api.post).mockRejectedValue(stale());
    serverHas(now);

    await expect(dragFirstLast()).resolves.toBeUndefined();

    const { scenes } = useNovelStore.getState();
    expect(scenes).toEqual(now);
    expect(scenes.map((s) => s.chronologicalOrder)).toEqual(now.map((_s, i) => i));
    expect(scenes.map((s) => s.orderInChapter)).toEqual(now.map((_s, i) => i));
  });

  it("any other failure is still an error, and nothing is loaded", async () => {
    vi.mocked(api.post).mockRejectedValue(refused(500, "Internal Server Error"));

    await expect(dragFirstLast()).rejects.toThrow("Internal Server Error");

    expect(api.get).not.toHaveBeenCalled();
    expect(useNovelStore.getState().scenes).toEqual(loaded);
  });
});

describe("a move in the narrative order refused because the book changed meanwhile", () => {
  const now = [scene("s1", 0), scene("s3", 1)];

  it.each([
    ["the scene moved is gone", 404, "Scene not found"],
    ["the scene it lands after is gone", 404, "Scene to move after not found"],
    [
      "the scene it lands after is in another chapter",
      400,
      "afterSceneId must be another scene of the chapter the scene moves to",
    ],
    ["the chapter it moves to was deleted", 404, "Chapter not found"],
  ])("%s: no error, and the timeline is the server's", async (_name, status, message) => {
    vi.mocked(api.post).mockRejectedValue(refused(status, message));
    serverHas(now);

    await expect(useNovelStore.getState().moveScene(BOOK_ID, "s1", "s3")).resolves.toBeUndefined();

    expect(useNovelStore.getState().scenes).toEqual(now);
  });

  it("a scene dropped at the end of a chapter is answered the same way", async () => {
    vi.mocked(api.post).mockRejectedValue(refused(404, "Chapter not found"));
    serverHas(now);

    await expect(useNovelStore.getState().moveSceneToEnd(BOOK_ID, "s1", null)).resolves.toBeUndefined();

    expect(useNovelStore.getState().scenes).toEqual(now);
  });

  it("any other failure is still an error, and nothing is loaded", async () => {
    vi.mocked(api.post).mockRejectedValue(refused(500, "Internal Server Error"));

    await expect(useNovelStore.getState().moveScene(BOOK_ID, "s1", "s3")).rejects.toThrow("Internal Server Error");

    expect(api.get).not.toHaveBeenCalled();
    expect(useNovelStore.getState().scenes).toEqual(loaded);
  });
});
