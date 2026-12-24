// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { BOOK_ID, meta, scene } from "../test/scenes";
import { useBookStore } from "../store/useBookStore";
import { useUIStore } from "../store/useUIStore";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api, streamNDJSON } = await import("../lib/api");
const { useNovelStore } = await import("../store/useNovelStore");
const ChatAgent = (await import("./ChatAgent")).default;
const ScenesSection = (await import("./novel/ScenesSection")).default;

const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
afterEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = true;
  cleanup();
});

/** The proposal's text as the store holds it, on screen. */
function Book() {
  const text = useNovelStore((s) => s.scenes.find((sc) => sc.id === "s2")?.content ?? "");
  return <p data-testid="book">{text}</p>;
}

// GitHub issue #395, again: the timeline's search effect ran on every delta and set its state, a nested
// update each time, and the 51st of a burst threw "Maximum update depth exceeded" into the chat's loop.
it("takes a burst of the writer's text during a turn without breaking the chat", async () => {
  useBookStore.setState({ activeBookId: BOOK_ID });
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    openSceneId: "s2",
    chapters: [],
    meta: meta(),
    scenes: [scene("s1", 0, { content: "Old." }), scene("s2", 1, { content: "New", status: "proposed", replaces: "s1" })],
  });
  vi.mocked(api.get).mockResolvedValue([]);
  // One network read: every delta is there already, and the chat's loop takes one a microtask.
  vi.mocked(streamNDJSON).mockImplementation(async function* () {
    yield { type: "text_delta", text: "On it." } as never;
    yield { type: "tool_call", toolName: "editScenes" } as never;
    for (let i = 0; i < 200; i++) yield { type: "scene_delta", sceneId: "s2", text: " w" } as never;
    yield { type: "done", turnId: "t1" } as never;
  });
  render(
    <>
      <Book />
      <ScenesSection bookId={BOOK_ID} />
      <ChatAgent />
    </>,
  );
  await screen.findByRole("textbox", { name: "Message to Ink" });
  // Outside act, as in the browser: React renders each update in a microtask of its own.
  env.IS_REACT_ACT_ENVIRONMENT = false;
  useUIStore.getState().askInk("make the line kinder");

  await waitFor(() => expect(screen.getByTestId("book")).toHaveTextContent(`New${" w".repeat(200)}`));
  expect(screen.queryByText(/Maximum update depth/)).not.toBeInTheDocument();
});
