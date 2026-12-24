// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BOOK_ID, meta, scene } from "../../test/scenes";
import { expectNamed } from "../../test/names";
import { expectGuideLink } from "../../test/guide";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../../lib/api");
const { useNovelStore } = await import("../../store/useNovelStore");
const ScenesSection = (await import("./ScenesSection")).default;

// jsdom has no layout: nothing to scroll.
Element.prototype.scrollIntoView = () => undefined;

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    scenes: [
      scene("s1", 0, { title: "The harbour", content: "She arrives." }),
      scene("s2", 1, { title: "" }),
      scene("s3", 2, { title: "A letter", status: "proposed" }),
    ],
    sceneViewMode: "narrative",
    expandedSceneId: null,
    openSceneId: null,
  });
});

describe("the empty timeline", () => {
  it("says where to start, plot first and then Ink, with a link to the guide", () => {
    useNovelStore.setState({ scenes: [] });
    render(<ScenesSection bookId={BOOK_ID} />);
    const line = screen.getByText(/^No scenes yet\./);
    expect(line.textContent).toBe("No scenes yet. Write your plot, then ask Ink to break it into scenes. New here? Read the guide.");
    expectGuideLink(within(line).getByRole("link", { name: "Read the guide" }), "/guide/start/");
  });

  it("under a category filter with no scene in it, says only that", async () => {
    const user = userEvent.setup();
    render(<ScenesSection bookId={BOOK_ID} />);
    const filter = screen.getByRole("combobox", { name: "Filter by category" });
    const empty = [...filter.querySelectorAll("option")].map((o) => o.value).find((v) => v !== "all" && v !== "other")!;
    await user.selectOptions(filter, empty);
    expect(screen.getByText("No scenes in this category.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Read the guide" })).not.toBeInTheDocument();
  });
});

describe("the timeline, by role and name", () => {
  it("names the toolbar's selects and the search field", () => {
    const { container } = render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.getByRole("combobox", { name: "Framework" })).toHaveValue("three_acts");
    expect(screen.getByRole("combobox", { name: "Filter by category" })).toHaveValue("all");
    expect(screen.getByRole("searchbox", { name: "Search the scenes" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Narrative" })).toHaveAttribute("aria-pressed", "true");
    expectNamed(container);
  });

  it("a card's controls say which scene they act on", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.getByRole("button", { name: "Open scene 1: The harbour" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand scene 1: The harbour" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete scene 1: The harbour" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open scene 2: Untitled" })).toBeInTheDocument();
  });

  it("opens a scene from the keyboard", async () => {
    const user = userEvent.setup();
    render(<ScenesSection bookId={BOOK_ID} />);
    screen.getByRole("button", { name: "Open scene 1: The harbour" }).focus();
    await user.keyboard("{Enter}");
    expect(useNovelStore.getState().openSceneId).toBe("s1");
    expect(screen.getByRole("button", { name: /Timeline/ })).toBeInTheDocument();
  });

  it("names the fields of an expanded card", async () => {
    const user = userEvent.setup();
    const { container } = render(<ScenesSection bookId={BOOK_ID} />);
    await user.click(screen.getByRole("button", { name: "Expand scene 1: The harbour" }));
    expect(screen.getByRole("button", { name: "Collapse scene 1: The harbour" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Scene title" })).toHaveValue("The harbour");
    expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("other");
    expect(screen.getByRole("combobox", { name: "Beat" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "What happens in this scene" })).toHaveValue("She arrives.");
    expectNamed(container);
  });
});

describe("deleting a scene", () => {
  it("asks first: one click arms the button, the second deletes", async () => {
    vi.mocked(api.del).mockResolvedValue({ removed: ["s1"] });
    const user = userEvent.setup();
    render(<ScenesSection bookId={BOOK_ID} />);

    await user.click(screen.getByRole("button", { name: "Delete scene 1: The harbour" }));
    expect(api.del).not.toHaveBeenCalled();
    const armed = screen.getByRole("button", { name: "Delete scene 1: The harbour, sure?" });
    expect(armed).toHaveTextContent("sure?");

    await user.click(armed);
    expect(api.del).toHaveBeenCalledExactlyOnceWith(`/novel/${BOOK_ID}/scenes/s1`);
    await waitFor(() => expect(screen.queryByText("The harbour")).not.toBeInTheDocument());
  });

  it("forgets the first click when the user goes elsewhere", async () => {
    const user = userEvent.setup();
    render(<ScenesSection bookId={BOOK_ID} />);
    await user.click(screen.getByRole("button", { name: "Delete scene 1: The harbour" }));
    await user.click(screen.getByRole("searchbox", { name: "Search the scenes" }));
    expect(screen.getByRole("button", { name: "Delete scene 1: The harbour" })).toBeInTheDocument();
    expect(api.del).not.toHaveBeenCalled();
  });
});
