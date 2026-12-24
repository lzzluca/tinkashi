// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { BOOK_ID, meta, scene } from "../../test/scenes";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { useNovelStore } = await import("../../store/useNovelStore");
const ScenePanel = (await import("./ScenePanel")).default;

const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
afterEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = true;
  cleanup();
});

/** The panel as the app mounts it: on the store's scenes. */
function Open({ id }: { id: string }) {
  const scenes = useNovelStore((s) => s.scenes);
  return <ScenePanel scene={scenes.find((s) => s.id === id)!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />;
}

// GitHub issue #395: one network read can hold hundreds of the writer's deltas, and the chat's loop
// takes them one a microtask. React counted every one as a nested update and threw at the 51st.
it("takes the writer's text into an open proposal when it arrives in a burst", async () => {
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    scenes: [scene("s1", 0, { content: "Old." }), scene("s2", 1, { content: "New", status: "proposed", replaces: "s1" })],
  });
  render(<Open id="s2" />);
  // Outside act, as in the browser: React renders each store update in a microtask of its own.
  env.IS_REACT_ACT_ENVIRONMENT = false;

  for (let i = 0; i < 200; i++) {
    useNovelStore.getState().appendSceneText(BOOK_ID, "s2", " w");
    await Promise.resolve();
  }

  await waitFor(() => expect(screen.getByText(`New${" w".repeat(200)}`)).toBeInTheDocument());
});
