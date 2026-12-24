// @vitest-environment jsdom
// The card of a change Ink proposes to text that exists (pitch 32, `32-ink-memory/04`, issue #309).
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AgentProposal, Character, Note, ProposalState } from "@ink/shared";
import { BOOK_ID, meta } from "../test/scenes";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { useNovelStore } = await import("../store/useNovelStore");
const { useUIStore } = await import("../store/useUIStore");
const ProposalCard = (await import("./ProposalCard")).default;
const { unsaved } = await import("../lib/unsaved");

type Change = Extract<AgentProposal, { kind: "change" }>;
const row = { bookId: BOOK_ID, orderIndex: 0, createdAt: "2026-12-01", updatedAt: "2026-12-01" };
const anna: Character = { id: "c1", name: "Anna", role: "", description: "Tall. Never lies.", ...row };
const voice: Note = { id: "n1", title: "Voice", content: "Dry as dust.", ...row };
const book = meta({ plot: "Anna leaves her town.", instructions: "Present tense. The city is never named.", updatedAt: "2026-12-01" });

const CHANGES = [
  ["this book's instructions", { kind: "change", where: "instructions", find: "Present tense.", replaceWith: "Past tense." }, "Change to this book's instructions", `/novel/${BOOK_ID}/meta`, { instructions: "Past tense. The city is never named." }, "instructions"],
  ["a character", { kind: "change", where: "character", id: "c1", name: "Anna", find: "Never lies.", replaceWith: "Lies only to Bruno." }, "Change to the character Anna", `/novel/${BOOK_ID}/characters/c1`, { description: "Tall. Lies only to Bruno." }, "characters"],
  ["a note", { kind: "change", where: "note", id: "n1", name: "Voice", find: "Dry as dust.", replaceWith: "Warm." }, 'Change to the note "Voice"', `/novel/${BOOK_ID}/notes/n1`, { content: "Warm." }, "notes"],
  ["the plot", { kind: "change", where: "plot", find: "Anna", replaceWith: "Elena" }, "Change to the plot", `/novel/${BOOK_ID}/meta`, { plot: "Elena leaves her town." }, "plot"],
] as const satisfies readonly (readonly [string, Change, string, string, object, string])[];

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.patch).mockReset();
  vi.mocked(api.patch).mockImplementation(async (_path, body) => ({ ...(body as object), updatedAt: "2026-12-02" }));
  useUIStore.setState({ activeSection: "scenes", error: null });
  useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", revision: 0, meta: book, characters: [anna], notes: [voice] });
});

function shown(proposal: AgentProposal, state: ProposalState = "pending") {
  const onState = vi.fn<(state: ProposalState) => void>();
  render(<ProposalCard proposal={proposal} bookId={BOOK_ID} state={state} onState={onState} />);
  return { onState, user: userEvent.setup() };
}

describe.each(CHANGES)("a change to %s", (_name, change, heading, path, sent, section) => {
  it("shows where it goes, the text as it is and the text proposed, and waits for a yes", () => {
    shown(change);
    expect(screen.getByText(heading)).toBeInTheDocument();
    expect(screen.getByText(change.find)).toBeInTheDocument();
    expect(screen.getByText(change.replaceWith)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Discard" })).toBeEnabled();
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("applied, is the user's own save: the text with the change, from the version the store holds, and the section opens", async () => {
    const { user, onState } = shown(change);
    await user.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => expect(onState).toHaveBeenCalledExactlyOnceWith("applied"));
    expect(api.patch).toHaveBeenCalledExactlyOnceWith(path, { ...sent, baseUpdatedAt: "2026-12-01" });
    expect(useUIStore.getState().activeSection).toBe(section);
    // An open field shows the text as it is now.
    expect(useNovelStore.getState().revision).toBe(1);
  });

  // The owner's chat of 2026-12-16: the note a card changed could not be reached from the chat.
  it.each(["pending", "applied"] as const)("opens where it goes from its head, %s", async (state) => {
    useUIStore.setState({ rowToOpen: null });
    const { user } = shown(change, state);
    await user.click(screen.getByRole("button", { name: heading }));
    expect(useUIStore.getState().activeSection).toBe(section);
    expect(useUIStore.getState().rowToOpen).toEqual(change.where === "character" || change.where === "note" ? { what: change.where, id: change.id } : null);
  });
});

describe("a change the user decides on", () => {
  const [, change] = CHANGES[0];

  it("is not applied when the text has changed since: the card says so, and nothing is saved", async () => {
    useNovelStore.setState({ meta: { ...book, instructions: "Past tense already." } });
    const { user, onState } = shown(change);
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByText("This text has changed since: nothing was applied.")).toBeInTheDocument();
    expect(api.patch).not.toHaveBeenCalled();
    expect(onState).toHaveBeenCalledExactlyOnceWith("discarded");
    expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument();
  });

  it("is not applied to a character or a note that is gone", async () => {
    useNovelStore.setState({ characters: [], notes: [] });
    const { user } = shown(CHANGES[1][1]);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByText("This text has changed since: nothing was applied.")).toBeInTheDocument();
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("discarded, saves nothing", async () => {
    const { user, onState } = shown(change);
    await user.click(screen.getByRole("button", { name: "Discard" }));
    expect(onState).toHaveBeenCalledExactlyOnceWith("discarded");
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("says what became of it once decided, with no button to decide", () => {
    shown(change, "applied");
    expect(screen.getByText("Applied to your novel.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument();
  });

  it("to a note that was deleted leads nowhere, and says so", () => {
    useNovelStore.setState({ notes: [] });
    shown(CHANGES[2][1], "applied");
    expect(screen.queryByRole("button", { name: CHANGES[2][2] })).not.toBeInTheDocument();
    expect(screen.getByText("This note is no longer in the book.")).toBeInTheDocument();
  });

  it("stays as it is when the save fails: the error is shown and the card can be applied again", async () => {
    vi.mocked(api.patch).mockRejectedValue(new Error("offline"));
    const { user, onState } = shown(change);
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(useUIStore.getState().error).not.toBeNull());
    expect(onState).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Apply" })).toBeEnabled();
  });
});

describe("a plot Ink wrote", () => {
  // Pitch 35, the case of issue #337: the card carries the plot and saves nothing else of the planning row.
  it("used, saves the plot alone and opens the plot", async () => {
    const { user } = shown({ kind: "plot", plot: "Elena comes home." });
    expect(screen.getByText("Elena comes home.")).toBeInTheDocument();
    expect(screen.queryByText("Objectives")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use as the plot" }));

    await waitFor(() => expect(api.patch).toHaveBeenCalledTimes(1));
    expect(vi.mocked(api.patch).mock.calls[0]).toEqual([`/novel/${BOOK_ID}/meta`, { plot: "Elena comes home.", baseUpdatedAt: "2026-12-01" }]);
    expect(useUIStore.getState().activeSection).toBe("plot");
  });

  // Issue #586: the Plot section already open showed the old plot until the user left it and came back.
  it("used, shows in the Plot section already open", async () => {
    const PlotSection = (await import("./novel/PlotSection")).default;
    // The answer is the whole row, as the API's is: the same id, a new version.
    vi.mocked(api.patch).mockImplementation(async (_path, body) => ({ ...book, ...(body as object), updatedAt: "2026-12-02" }));
    useUIStore.setState({ activeSection: "plot" });
    render(<PlotSection bookId={BOOK_ID} />);
    const { user } = shown({ kind: "plot", plot: "Elena comes home." });
    await user.click(screen.getByRole("button", { name: "Use as the plot" }));

    await waitFor(() => expect(screen.getByRole("textbox", { name: "Plot Overview" })).toHaveValue("Elena comes home."));
  });

  // Issue #591: the plot and Ink write it together, so Ink's plot shows at once.
  describe("shows in the Plot section already open", () => {
    const plotField = () => screen.getByRole("textbox", { name: "Plot Overview" });
    beforeEach(async () => {
      vi.mocked(api.patch).mockImplementation(async (_path, body) => ({ ...book, ...(body as object), updatedAt: "2026-12-02" }));
      const PlotSection = (await import("./novel/PlotSection")).default;
      render(<PlotSection bookId={BOOK_ID} />);
    });
    afterEach(() => unsaved.clear("note:n1"));

    it("while a note holds text not saved yet", async () => {
      unsaved.mark("note:n1");
      const { user } = shown({ kind: "plot", plot: "Elena comes home." });
      await user.click(screen.getByRole("button", { name: "Use as the plot" }));
      await waitFor(() => expect(plotField()).toHaveValue("Elena comes home."));
      expect(unsaved.has("note:n1")).toBe(true);
    });

    it("after the plot the user was typing is saved: Ink's is saved last, and shown", async () => {
      const { user } = shown({ kind: "plot", plot: "Elena comes home." });
      await user.type(plotField(), " Then");
      await user.click(screen.getByRole("button", { name: "Use as the plot" }));

      await waitFor(() => expect(plotField()).toHaveValue("Elena comes home."), { timeout: 3000 });
      const plots = vi.mocked(api.patch).mock.calls.map(([, body]) => (body as { plot: string }).plot);
      expect(plots).toEqual(["Anna leaves her town. Then", "Elena comes home."]);
    });

    it("from a change to the plot, while a note holds text not saved yet", async () => {
      unsaved.mark("note:n1");
      const { user } = shown(CHANGES[3][1]);
      await user.click(screen.getByRole("button", { name: "Apply" }));
      await waitFor(() => expect(plotField()).toHaveValue("Elena leaves her town."));
    });
  });
});

// `11-real-book-test/36` (issue #331): a card of what Ink saved opens the place it was saved to.
describe("the card of what Ink saved", () => {
  type Saved = Extract<AgentProposal, { kind: "saved" }>;
  beforeEach(() => useUIStore.setState({ rowToOpen: null }));

  it.each([
    ["this book's instructions", { kind: "saved", where: "instructions", text: "Past tense." }, "Saved to this book's instructions", "instructions", null],
    ["the plot", { kind: "saved", where: "plot", text: "Desire: to leave." }, "Saved to the plot", "plot", null],
    ["a character", { kind: "saved", where: "character", id: "c1", name: "Anna", text: "Never lies." }, "Saved to the character Anna", "characters", { what: "character", id: "c1" }],
    ["a note", { kind: "saved", where: "note", id: "n1", name: "Voice", text: "Dry." }, 'Saved to the note "Voice"', "notes", { what: "note", id: "n1" }],
  ] as const satisfies readonly (readonly [string, Saved, string, string, object | null])[])("opens %s from its head, a button the keyboard reaches", async (_name, card, heading, section, row) => {
    const { user } = shown(card);
    const head = screen.getByRole("button", { name: heading });
    head.focus();
    await user.keyboard("{Enter}");
    expect(useUIStore.getState().activeSection).toBe(section);
    expect(useUIStore.getState().rowToOpen).toEqual(row);
    expect(screen.getByText(card.text)).toBeInTheDocument();
  });

  it("of a turn saved before cards carried an id finds its character or its note by name", async () => {
    const { user } = shown({ kind: "saved", where: "note", name: "voice", text: "Dry." });
    await user.click(screen.getByRole("button", { name: 'Saved to the note "voice"' }));
    expect(useUIStore.getState()).toMatchObject({ activeSection: "notes", rowToOpen: { what: "note", id: "n1" } });
  });

  it.each([
    ["character", { kind: "saved", where: "character", id: "gone", name: "Bruno", text: "Her brother." }, "Saved to the character Bruno", "This character is no longer in the book."],
    ["note", { kind: "saved", where: "note", name: "Trieste", text: "The harbour." }, 'Saved to the note "Trieste"', "This note is no longer in the book."],
  ] as const satisfies readonly (readonly [string, Saved, string, string])[])("whose %s was deleted leads nowhere, and says so", (_what, card, heading, line) => {
    shown(card);
    expect(screen.getByText(heading)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText(line)).toBeInTheDocument();
    expect(useUIStore.getState().activeSection).toBe("scenes");
  });

  it("does not say a character is gone while the book is still loading", () => {
    useNovelStore.setState({ loadState: "loading", characters: [] });
    shown({ kind: "saved", where: "character", id: "c1", name: "Anna", text: "Never lies." });
    expect(screen.queryByText(/no longer in the book/)).not.toBeInTheDocument();
  });
});
