// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AgentModelAnswer, AgentStreamEvent, TrialStatus } from "@ink/shared";
import { useBookStore } from "../store/useBookStore";
import { useUIStore } from "../store/useUIStore";
import { useAmbienceStore } from "../ambience/store";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api, streamNDJSON } = await import("../lib/api");
const RightSidebar = (await import("./RightSidebar")).default;

const BOOK = "6237b686-cf6b-4fe1-b5f5-290175e17835";
const WELCOME = "I'm Ink. You are on a trial: it is good for about 40 turns.";
const fresh: TrialStatus = { percentUsed: 0, low: false, welcome: WELCOME };

/** The API as the panel asks it: the model with the trial given, and an empty chat. */
const answers = (trial: TrialStatus | null, writerModel = "DeepSeek V4.1 Flash") =>
  vi.mocked(api.get).mockImplementation(async (path: string) =>
    path === "/agent/model" ? ({ model: "DeepSeek V4.1 Flash", writerModel, trial } satisfies AgentModelAnswer) : [],
  );

afterEach(cleanup);
beforeEach(() => {
  vi.mocked(api.get).mockReset();
  vi.mocked(streamNDJSON).mockReset();
  useBookStore.setState({ activeBookId: BOOK });
  useAmbienceStore.setState({ companion: false });
  useUIStore.setState({ isRightSidebarOpen: true, isSettingsOpen: false });
});

describe("Ink's panel on the trial", () => {
  it("shows the bar under Ink's name and Ink's first message in the empty chat", async () => {
    answers(fresh);
    render(<RightSidebar />);
    expect(await screen.findByRole("progressbar", { name: "Trial: 0% used" })).toBeInTheDocument();
    expect(screen.getByText(WELCOME)).toBeInTheDocument();
  });

  it("shows neither without a trial", async () => {
    answers(null);
    render(<RightSidebar />);
    expect(await screen.findByText("DeepSeek V4.1 Flash")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByText(/Ask me to outline/)).toBeInTheDocument();
  });

  // `11-real-book-test/33` (#328).
  it("names one model when it both talks and writes, and both when the writer runs on another", async () => {
    answers(null);
    const { unmount } = render(<RightSidebar />);
    expect(await screen.findByText("DeepSeek V4.1 Flash")).toBeInTheDocument();
    expect(screen.queryByText(/writes with/)).toBeNull();
    unmount();

    answers(null, "DeepSeek V4 Pro");
    render(<RightSidebar />);
    expect(await screen.findByText("DeepSeek V4.1 Flash · writes with DeepSeek V4 Pro")).toBeInTheDocument();
  });

  it("opens by itself for the first message when it was closed", async () => {
    useUIStore.setState({ isRightSidebarOpen: false });
    answers(fresh);
    render(<RightSidebar />);
    expect(await screen.findByText(WELCOME)).toBeInTheDocument();
    expect(useUIStore.getState().isRightSidebarOpen).toBe(true);
  });

  it("stays closed once the trial has started", async () => {
    useUIStore.setState({ isRightSidebarOpen: false });
    answers({ percentUsed: 3, low: false, welcome: null });
    render(<RightSidebar />);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/agent/model"));
    expect(useUIStore.getState().isRightSidebarOpen).toBe(false);
  });

  it("moves the bar with what the turn's stream says of the trial", async () => {
    answers(fresh);
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      const events: AgentStreamEvent[] = [
        { type: "text_delta", text: "Ciao." },
        { type: "done", turnId: "t1" },
        { type: "trial", trial: { percentUsed: 86, low: true, welcome: null } },
      ];
      for (const evt of events) yield evt as never;
    });
    const user = userEvent.setup();
    render(<RightSidebar />);
    await screen.findByRole("progressbar", { name: "Trial: 0% used" });

    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "ciao");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByRole("progressbar", { name: "Trial: 86% used, almost over" })).toBeInTheDocument();
    expect(screen.queryByText(WELCOME)).not.toBeInTheDocument();
  });

  it("asks again where the trial stands when Settings closes: a key may have been saved", async () => {
    answers(fresh);
    render(<RightSidebar />);
    await screen.findByRole("progressbar");
    answers(null);
    act(() => useUIStore.getState().openSettings());
    act(() => useUIStore.getState().closeSettings());
    await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
  });
});
