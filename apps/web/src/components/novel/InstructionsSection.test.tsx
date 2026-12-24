// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BOOK_ID, meta } from "../../test/scenes";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../../lib/api");
const { useNovelStore } = await import("../../store/useNovelStore");
const { useUIStore } = await import("../../store/useUIStore");
const InstructionsSection = (await import("./InstructionsSection")).default;

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.patch).mockReset();
  useUIStore.setState({ isSettingsOpen: false, settingsTab: "ambience" });
});

const field = () => screen.getByRole("textbox", { name: "This book's instructions" });

describe("InstructionsSection", () => {
  it("shows the book's text as plain text, with a counter the field is described by", () => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta({ instructions: "Past tense. <b>Short</b>" }) });
    render(<InstructionsSection bookId={BOOK_ID} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Instructions");
    expect(field()).toHaveValue("Past tense. <b>Short</b>");
    expect(field()).toHaveAttribute("maxlength", "200000");
    expect(field()).toHaveAccessibleDescription("24 of 200,000 characters");
  });

  // Pitch 32 (`32-ink-memory/01`, issue #306).
  const COST = "This text is sent to Ink with every message and counts as tokens each time: the longer it is, the more each turn costs.";
  const FULL = "These instructions are full: remove something before adding more.";
  const holding = (length: number) => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta({ instructions: "x".repeat(length) }) });
    render(<InstructionsSection bookId={BOOK_ID} />);
  };

  it("says what a long text costs past 10,000 characters, and not at 10,000", () => {
    holding(10_000);
    expect(screen.queryByText(COST)).not.toBeInTheDocument();
    cleanup();
    holding(10_001);
    expect(screen.getByText(COST)).toBeInTheDocument();
    expect(field()).toHaveAccessibleDescription(`10,001 of 200,000 characters ${COST}`);
  });

  it("says the instructions are full at 200,000 characters", () => {
    holding(199_999);
    expect(screen.queryByText(FULL)).not.toBeInTheDocument();
    cleanup();
    holding(200_000);
    expect(screen.getByText(FULL)).toBeInTheDocument();
  });

  it("saves by itself once the typing pauses, with the book's planning data", async () => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: null });
    vi.mocked(api.patch).mockImplementation(async (_path, body) => meta(body as { instructions: string }));
    const user = userEvent.setup();
    render(<InstructionsSection bookId={BOOK_ID} />);

    await user.type(field(), "First person.");
    expect(api.patch).not.toHaveBeenCalled();
    await vi.waitFor(
      () => expect(api.patch).toHaveBeenCalledWith(`/novel/${BOOK_ID}/meta`, { instructions: "First person.", baseUpdatedAt: null }),
      { timeout: 2000 },
    );
    expect(api.patch).toHaveBeenCalledTimes(1);
    // The save brings a meta row where there was none: what was typed stays in the field.
    expect(field()).toHaveValue("First person.");
  });

  it("shows another book's text when the book changes", () => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta({ id: "m1", instructions: "Past tense." }) });
    const { rerender } = render(<InstructionsSection bookId={BOOK_ID} />);
    useNovelStore.setState({ bookId: "other", loadState: "ready", meta: meta({ id: "m2", bookId: "other", instructions: "Present tense." }) });
    rerender(<InstructionsSection bookId="other" />);
    expect(field()).toHaveValue("Present tense.");
  });

  it("offers no field while the book is loading: typing into an empty one would overwrite its text", () => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "loading", meta: null });
    render(<InstructionsSection bookId={BOOK_ID} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("says the account's instructions apply too, with a link that opens Settings on them", async () => {
    useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: meta() });
    const user = userEvent.setup();
    render(<InstructionsSection bookId={BOOK_ID} />);

    expect(screen.getByRole("note")).toHaveTextContent(/Your account's instructions apply to this book too/);
    await user.click(screen.getByRole("button", { name: "Open Settings › Instructions" }));
    expect(useUIStore.getState()).toMatchObject({ isSettingsOpen: true, settingsTab: "instructions" });
  });
});
