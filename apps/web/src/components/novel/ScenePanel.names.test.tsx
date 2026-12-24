// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BOOK_ID, meta, scene } from "../../test/scenes";
import { expectNamed } from "../../test/names";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { useNovelStore } = await import("../../store/useNovelStore");
const ScenePanel = (await import("./ScenePanel")).default;

const scenes = [
  scene("s1", 0, { title: "The harbour", content: "She arrives.", summary: "Anna comes back." }),
  scene("s2", 1, { title: "" }),
];

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta(), scenes });
});

describe("the scene panel, by role and name", () => {
  it("names the title, the summary, the category and the beat", () => {
    const { container } = render(<ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(screen.getByRole("textbox", { name: "Scene title" })).toHaveValue("The harbour");
    expect(screen.getByRole("textbox", { name: "Summary" })).toHaveValue("Anna comes back.");
    expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("other");
    expect(screen.getByRole("combobox", { name: "Beat" })).toBeInTheDocument();
    expectNamed(container);
  });

  it("names the text field in Write", () => {
    const { container } = render(<ScenePanel scene={scenes[1]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(screen.getByRole("textbox", { name: "Scene text" })).toBeInTheDocument();
    expectNamed(container);
  });

  it("names a chip of the strip after its scene and marks the open one", () => {
    render(<ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);
    expect(screen.getByRole("button", { name: "Scene 1: The harbour" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByRole("button", { name: "Scene 2: Untitled" })).not.toHaveAttribute("aria-current");
  });
});

// GitHub issue #325 (the owner's request of 2026-12-03): the text saves by itself, so nothing is lost.
describe("a click outside the open scene", () => {
  it("on the room around the panel closes it; a click on the panel, its bar or a field does not", () => {
    const onClose = vi.fn();
    const { container } = render(<ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={onClose} />);
    const room = container.firstElementChild!;

    for (const inside of [screen.getByRole("textbox", { name: "Scene title" }), screen.getByRole("combobox", { name: "Category" }), ...room.children]) {
      fireEvent.click(inside);
    }
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(room);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
