// @vitest-environment jsdom
// GitHub issue #409: an outline is told apart from a written scene, and an open outline says what can be done with it.
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { BOOK_ID, meta, scene } from "../../test/scenes";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../../lib/api");
const { useNovelStore } = await import("../../store/useNovelStore");
const { useUIStore } = await import("../../store/useUIStore");
const ScenesSection = (await import("./ScenesSection")).default;
const ScenePanel = (await import("./ScenePanel")).default;

Element.prototype.scrollIntoView = () => undefined;

const prose = Array.from({ length: 1240 }, () => "word").join(" ");
const scenes = [
  scene("s1", 0, { title: "The harbour", content: "Anna comes back and finds the house sold.", summary: "Anna comes back." }),
  scene("s2", 1, { title: "The letter", content: prose, summary: "She reads the letter." }),
  scene("s3", 2, { title: "Nothing yet" }),
  scene("s4", 3, { title: "From Ink", content: "A proposed outline.", status: "proposed" }),
];

afterEach(cleanup);
beforeEach(() => {
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    scenes,
    sceneViewMode: "narrative",
    expandedSceneId: null,
    openSceneId: null,
  });
  useUIStore.setState({ inkWriting: false, inkAsk: null, isRightSidebarOpen: false });
});

describe("the timeline tells an outline from a written scene", () => {
  it("marks an outline's card, gives a written one its words, and leaves an empty one alone", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const card = (title: string) => screen.getByRole("heading", { name: title }).closest('[title="Open the scene"]') as HTMLElement;
    expect(within(card("The harbour")).getByText("Outline")).toBeInTheDocument();
    expect(within(card("The letter")).getByText("1,240 words")).toBeInTheDocument();
    expect(within(card("The letter")).queryByText("Outline")).toBeNull();
    expect(within(card("Nothing yet")).queryByText("Outline")).toBeNull();
    expect(within(card("Nothing yet")).queryByText(/words$/)).toBeNull();
  });

  // The owner, 2026-12-15: the scene's flag says it, not its length.
  it("goes by the scene's flag, whatever the length: a long outline is an outline, a short written scene is written", () => {
    const long = Array.from({ length: 185 }, () => "word").join(" ");
    useNovelStore.setState({
      scenes: [
        scene("l1", 0, { title: "A long outline", content: long, outline: true }),
        scene("l2", 1, { title: "A short scene", content: "She left. The door stayed open.", outline: false }),
      ],
    });
    render(<ScenesSection bookId={BOOK_ID} />);
    const card = (title: string) => screen.getByRole("heading", { name: title }).closest('[title="Open the scene"]') as HTMLElement;
    expect(within(card("A long outline")).getByText("Outline")).toBeInTheDocument();
    expect(within(card("A long outline")).queryByText(/words$/)).toBeNull();
    expect(within(card("A short scene")).getByText("6 words")).toBeInTheDocument();
    expect(screen.getByText("1 of 2 scenes written")).toBeInTheDocument();
  });

  it("counts the written scenes of the book on top, proposals left out", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.getByText("1 of 3 scenes written")).toBeInTheDocument();
  });
});

describe("an open outline", () => {
  const open = (id: string) =>
    render(<ScenePanel scene={scenes.find((s) => s.id === id)!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />);

  it("says in a line that the writer can start, then offers Ink's three helps, none before the others", () => {
    open("s1");
    const line = screen.getByText(/This is your outline/);
    expect(line.textContent).toBe("This is your outline. Start writing whenever you're ready, or ask Ink for a hand.");
    expect(line.querySelector("svg[aria-hidden='true']")).not.toBeNull();   // Ink's face, beside its offer
    const asks = screen.getAllByRole("button", { name: /^(Ask Ink what's next|Split into scenes|Ask Ink for a draft)$/ });
    expect(asks.map((b) => b.textContent)).toEqual(["Ask Ink what's next", "Split into scenes", "Ask Ink for a draft"]);
    expect(new Set(asks.map((b) => b.className)).size).toBe(1);
    expect(screen.getByRole("textbox", { name: "Summary" })).toHaveAttribute("placeholder", "What happens in this scene?");
  });

  it.each([
    ["Ask Ink what's next", "What comes next for scene 1: split it into smaller scenes, or write its prose? Tell me which and why, and do nothing yet."],
    ["Split into scenes", "Split scene 1 into smaller scenes."],
    ["Ask Ink for a draft", "Write the prose of scene 1."],
  ])("%s sends Ink the request and opens its panel", (button, message) => {
    open("s1");
    fireEvent.click(screen.getByRole("button", { name: button }));
    expect(useUIStore.getState().inkAsk).toBe(message);
    expect(useUIStore.getState().isRightSidebarOpen).toBe(true);
  });

  it("asks nothing while a turn of Ink is running", () => {
    useUIStore.setState({ inkWriting: true });
    open("s1");
    fireEvent.click(screen.getByRole("button", { name: "Ask Ink what's next" }));
    expect(useUIStore.getState().inkAsk).toBeNull();
  });

  it("lets the user say whether the scene is an outline or written, in its header", async () => {
    vi.mocked(api.patch).mockResolvedValue({ ...scenes[0], outline: false });
    open("s1");
    const kind = screen.getByRole("combobox", { name: "Outline or written" });
    expect(kind).toHaveValue("outline");
    fireEvent.change(kind, { target: { value: "written" } });
    await waitFor(() => expect(vi.mocked(api.patch).mock.calls.at(-1)?.[1]).toMatchObject({ outline: false }));
  });

  it("is not offered on a written scene, an empty one or a proposal", () => {
    for (const id of ["s2", "s3", "s4"]) {
      const { unmount } = open(id);
      expect(screen.queryByText(/This is your outline/)).toBeNull();
      expect(screen.queryByRole("button", { name: "Ask Ink what's next" })).toBeNull();
      unmount();
    }
  });
});
