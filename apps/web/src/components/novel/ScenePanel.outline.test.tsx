// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { BOOK_ID, meta, scene } from "../../test/scenes";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { useNovelStore } = await import("../../store/useNovelStore");
const ScenePanel = (await import("./ScenePanel")).default;

const empty = scene("s1", 0, { title: "New", content: "" });
const written = scene("s2", 1, { title: "The harbour", content: "She arrives." });
const scenes = [empty, written];
const asks = () => screen.queryByRole("button", { name: "Ask Ink what's next" });

afterEach(cleanup);
beforeEach(() => {
  useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta(), scenes });
});

// The bar of what Ink can do with an outline appears when a scene opens with text, never under the writer's typing,
// where it would push the text field down (the owner's take of 2026-12-21).
describe("the outline's bar of asks to Ink", () => {
  it("is there when an outline with text is opened", () => {
    render(<ScenePanel scene={written} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(asks()).toBeInTheDocument();
  });

  it("stays away while a scene opened empty gets its first lines, and is there when the scene is opened again", () => {
    const { rerender, unmount } = render(<ScenePanel scene={empty} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(asks()).not.toBeInTheDocument();
    const typed = { ...empty, content: "Takashi misses his friends." };
    rerender(<ScenePanel scene={typed} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(asks()).not.toBeInTheDocument();
    unmount();

    render(<ScenePanel scene={typed} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(asks()).toBeInTheDocument();
  });

  it("is there for the next scene with text, after an empty one in the same panel", () => {
    const { rerender } = render(<ScenePanel scene={empty} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    rerender(<ScenePanel scene={written} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(asks()).toBeInTheDocument();
  });
});
