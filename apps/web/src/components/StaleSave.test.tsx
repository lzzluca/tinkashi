// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Scene } from "@ink/shared";
import { BOOK_ID, meta, scene } from "../test/scenes";

/**
 * A save the server refuses for starting from an older version
 * (GitHub issue #123, 19-stale-save/01): nothing typed is lost, the user
 * chooses between the two texts, and a tab back in the foreground with
 * nothing unsaved shows what was saved elsewhere.
 */

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), put: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { unsaved } = await import("../lib/unsaved");
const { useNovelStore } = await import("../store/useNovelStore");
const { useStaleStore } = await import("../store/useStaleStore");
const ScenePanel = (await import("./novel/ScenePanel")).default;
const StaleSaveBanner = (await import("./StaleSaveBanner")).default;

const LOADED = "2026-11-13";
const ELSEWHERE = "2026-11-27 10:00:00.123456+00";
const mine = scene("s1", 0, { title: "The harbour", updatedAt: LOADED });
const theirs: Scene = { ...mine, content: "Written on the other laptop.", updatedAt: ELSEWHERE };

/** What the API answers a save that started from an older version. */
const refused = (current: unknown) => Object.assign(new Error("changed"), { status: 409, details: { current } });
/** The server as it would answer: 409 from the version first loaded, the row saved from any other. */
const server = async (_path: string, body: unknown): Promise<Scene> => {
  const { baseUpdatedAt, ...data } = body as Partial<Scene> & { baseUpdatedAt: string };
  if (baseUpdatedAt === LOADED) throw refused(theirs);
  return { ...theirs, ...data, updatedAt: `after ${baseUpdatedAt}` };
};

/** The panel on the store's scene, with the banner, as the app shows them. */
function Open() {
  const scenes = useNovelStore((s) => s.scenes);
  return (
    <>
      <StaleSaveBanner />
      <ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />
    </>
  );
}

const text = () => screen.getByRole("textbox", { name: "Scene text" });
const sceneInStore = () => useNovelStore.getState().scenes[0]!;

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.patch).mockReset();
  vi.mocked(api.get).mockReset();
  unsaved.clear("scene:s1");
  useStaleStore.setState({ conflict: null });
  useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta(), characters: [], notes: [], scenes: [mine] });
});

/** Types into the scene and waits for the autosave to be refused. */
async function typeAndBeRefused() {
  vi.mocked(api.patch).mockImplementation(server as typeof api.patch);
  const user = userEvent.setup();
  render(<Open />);
  await user.type(text(), "Typed here.");
  await screen.findByRole("alertdialog", {}, { timeout: 3000 });
  return user;
}

describe("a save refused because the scene was edited somewhere else", () => {
  it("keeps what was typed in the field, says so, and shows the latest version to read", async () => {
    await typeAndBeRefused();

    expect(text()).toHaveValue("Typed here.");
    const banner = screen.getByRole("alertdialog");
    expect(banner).toHaveAccessibleName("Warning");
    expect(banner).toHaveAccessibleDescription(
      "This scene was edited somewhere else after you opened it here. What you typed started from an older version.",
    );
    expect(screen.getByRole("group", { name: "The latest version" })).toHaveTextContent("Written on the other laptop.");
    // Nothing was saved over the other text, and the store still holds the version this tab loaded.
    expect(sceneInStore()).toEqual(mine);
  });

  it("“Keep what I typed here” saves it over the latest version", async () => {
    const user = await typeAndBeRefused();
    await user.click(screen.getByRole("button", { name: "Keep what I typed here" }));

    await waitFor(() => expect(sceneInStore().content).toBe("Typed here."));
    expect(api.patch).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s1`, { content: "Typed here.", baseUpdatedAt: ELSEWHERE });
    expect(text()).toHaveValue("Typed here.");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("“Discard it and load the latest version” puts the other text in the scene, and saves nothing", async () => {
    const user = await typeAndBeRefused();
    const sent = vi.mocked(api.patch).mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Discard it and load the latest version" }));

    expect(sceneInStore()).toEqual(theirs);
    expect(screen.getByText("Written on the other laptop.")).toBeInTheDocument();
    expect(screen.queryByText("Typed here.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledTimes(sent);
  });
});

describe("the saves of one scene", () => {
  it("go one at a time, each from the version the one before was answered with: a tab never refuses itself", async () => {
    const bases: string[] = [];
    let row = mine;
    vi.mocked(api.patch).mockImplementation((async (_path: string, body: Partial<Scene> & { baseUpdatedAt: string }) => {
      const { baseUpdatedAt, ...data } = body;
      bases.push(baseUpdatedAt);
      row = { ...row, ...data, updatedAt: `v${bases.length}` };
      return row;
    }) as typeof api.patch);

    const { updateScene } = useNovelStore.getState();
    await Promise.all([updateScene(BOOK_ID, "s1", { content: "Text." }), updateScene(BOOK_ID, "s1", { category: "climax" })]);

    expect(bases).toEqual([LOADED, "v1"]);
    expect(sceneInStore()).toMatchObject({ content: "Text.", category: "climax", updatedAt: "v2" });
  });
});

describe("a tab brought back to the foreground", () => {
  const elsewhere = () =>
    vi.mocked(api.get).mockImplementation((async (path: string) =>
      path.endsWith("/scenes") ? [theirs] : path.endsWith("/meta") ? meta() : []) as typeof api.get);

  it("shows the text saved from elsewhere when it holds nothing unsaved", async () => {
    elsewhere();
    render(<Open />);
    expect(screen.queryByText("Written on the other laptop.")).not.toBeInTheDocument();

    await useNovelStore.getState().refreshBook(BOOK_ID);
    expect(await screen.findByText("Written on the other laptop.")).toBeInTheDocument();
    expect(sceneInStore().updatedAt).toBe(ELSEWHERE);
  });

  it("loads nothing over a text typed and not saved yet", async () => {
    elsewhere();
    // The save never answers: the text stays unsaved.
    vi.mocked(api.patch).mockImplementation(() => new Promise(() => undefined));
    const user = userEvent.setup();
    render(<Open />);
    await user.type(text(), "Typed here.");

    await useNovelStore.getState().refreshBook(BOOK_ID);
    expect(text()).toHaveValue("Typed here.");
    expect(sceneInStore()).toEqual(mine);
  });
});
