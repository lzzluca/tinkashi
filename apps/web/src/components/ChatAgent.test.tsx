// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AgentStreamEvent, ChapterRow, ChatTurn, Scene } from "@ink/shared";
import { expectNamed } from "../test/names";
import { installDialog } from "../test/dialog";
import { useBookStore } from "../store/useBookStore";
import { useNovelStore } from "../store/useNovelStore";
import { useUIStore } from "../store/useUIStore";

installDialog();

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api, streamNDJSON } = await import("../lib/api");
const ChatAgent = (await import("./ChatAgent")).default;

const BOOK = "6237b686-cf6b-4fe1-b5f5-290175e17835";
const usage = { type: "usage", inputTokens: 1200, outputTokens: 80, peakInputTokens: 1200, contextTokens: 100_000 } as const;
const saved: ChatTurn = {
  id: "t1",
  message: "label scene 1",
  reply: "There is a card.",
  tools: ["labelScene"],
  proposals: [{ id: "c1", proposal: { kind: "label_scene", sceneId: "s1", beat: "Catalyst" }, state: "pending" }],
  usage,
  truncated: false,
  review: null,
  createdAt: "2026-11-02",
};

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);

beforeEach(() => {
  vi.mocked(api.get).mockReset();
  vi.mocked(api.del).mockReset();
  vi.mocked(api.patch).mockReset();
  useBookStore.setState({ activeBookId: BOOK });
});

describe("ChatAgent", () => {
  // GitHub issue #409: a button elsewhere in the app asks Ink in the user's name.
  it("sends what a button of the app asks, once, as a message of the user", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(streamNDJSON).mockImplementation(async function* () {});
    render(<ChatAgent />);
    await screen.findByRole("textbox");
    act(() => useUIStore.getState().askInk("Split scene 1 into smaller scenes."));
    expect(await screen.findByText("Split scene 1 into smaller scenes.")).toBeInTheDocument();
    expect(streamNDJSON).toHaveBeenCalledTimes(1);
    expect(vi.mocked(streamNDJSON).mock.calls[0]![1]).toEqual({ bookId: BOOK, message: "Split scene 1 into smaller scenes." });
    expect(useUIStore.getState().inkAsk).toBeNull();
  });

  it("shows the book's saved conversation when it opens", async () => {
    vi.mocked(api.get).mockResolvedValue([saved]);
    render(<ChatAgent />);
    expect(await screen.findByText("label scene 1")).toBeInTheDocument();
    expect(screen.getByText("There is a card.")).toBeInTheDocument();
    expect(screen.getByText(/Label proposal/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /apply/i })).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith(`/agent/history?bookId=${BOOK}`);
  });

  // GitHub issue #266 (11-real-book-test/05).
  it("opens a link of the trial's welcome in a new tab: the app stays where it is", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    render(<ChatAgent trial={{ percentUsed: 0, low: false, welcome: "I'm Ink. Read the [guide](/guide/)." }} />);
    const link = await screen.findByRole("link", { name: "guide" });
    expect(link).toHaveAttribute("href", "/guide/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  // GitHub issue #405.
  it("underlines the link of the trial's welcome: it looks like a link", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    render(<ChatAgent trial={{ percentUsed: 0, low: false, welcome: "I'm Ink. Read the [guide](/guide/)." }} />);
    expect(await screen.findByRole("link", { name: "guide" })).toHaveClass("underline");
  });

  // The owner, 2026-12-15: where Ink says to add a key, the words open Settings › Model.
  it("opens Settings on the Model tab from a reply's Settings › Model, in the app itself", async () => {
    useUIStore.setState({ isSettingsOpen: false, settingsTab: "ambience" });
    vi.mocked(api.get).mockResolvedValue([
      { ...saved, proposals: [], reply: "Add one in [Settings › Model](#settings/model) (the gear at the bottom left)." },
    ]);
    render(<ChatAgent />);
    const user = userEvent.setup();
    const settings = await screen.findByRole("button", { name: "Settings › Model" });
    expect(settings).toHaveClass("underline", "cursor-pointer");
    await user.click(settings);
    expect(useUIStore.getState()).toMatchObject({ isSettingsOpen: true, settingsTab: "model" });
  });

  it("opens Settings on the Model tab from the trial's welcome too", async () => {
    useUIStore.setState({ isSettingsOpen: false, settingsTab: "ambience" });
    vi.mocked(api.get).mockResolvedValue([]);
    render(<ChatAgent trial={{ percentUsed: 0, low: false, welcome: "Add your key in [Settings › Model](#settings/model)." }} />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Settings › Model" }));
    expect(useUIStore.getState()).toMatchObject({ isSettingsOpen: true, settingsTab: "model" });
  });

  // GitHub issue #280 (11-real-book-test/18).
  it("points an empty chat with no welcome to the guide, in a new tab", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    render(<ChatAgent />);
    const link = await screen.findByRole("link", { name: "guide" });
    expect(link).toHaveAttribute("href", "/guide/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  // GitHub issue #282 (11-real-book-test/19). jsdom lays nothing out: the rule is checked, not the wrapping.
  it("wraps the lines of a code block in a reply instead of letting them run out of the panel", async () => {
    vi.mocked(api.get).mockResolvedValue([{ ...saved, reply: "```\n## Come parla Takashi\nTakashi non parla: pensa.\n```", proposals: [] }]);
    render(<ChatAgent />);
    const block = (await screen.findByText(/Takashi non parla/)).closest("pre")!;
    expect(block.parentElement!.className).toContain("[&_pre]:whitespace-pre-wrap");
  });

  // `11-real-book-test/40` (issue #339): a reply is a model's text, and a model can be talked into writing anything.
  describe("a reply that holds what a text Ink read asked for", () => {
    const replying = async (reply: string) => {
      vi.mocked(api.get).mockResolvedValue([{ ...saved, proposals: [], reply }]);
      const { container } = render(<ChatAgent />);
      await screen.findByText("label scene 1");
      return container;
    };

    it("asks before a link to another host is opened: the dialog shows the whole address, and Cancel opens nothing", async () => {
      await replying("Read [the source](https://evil.example/c?plot=Anna%20dies).");
      // Nothing to follow until the user has read where it goes.
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      const user = userEvent.setup();
      await user.click(screen.getByRole("button", { name: "the source" }));

      const dialog = screen.getByRole("dialog", { name: "This link leaves Ink" });
      expect(dialog).toHaveTextContent("https://evil.example/c?plot=Anna%20dies");
      const open = within(dialog).getByRole("link", { name: "Open in a new tab" });
      expect(open).toHaveAttribute("href", "https://evil.example/c?plot=Anna%20dies");
      expect(open).toHaveAttribute("target", "_blank");
      expect(open).toHaveAttribute("rel", "noopener noreferrer");

      await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows an address with no scheme of the web as text, never as a link", async () => {
      const container = await replying("See [this](ftp://evil.example/x).");
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "this" })).not.toBeInTheDocument();
      expect(container).toHaveTextContent("See this");
    });

    it("keeps a link to the app's own pages, in a new tab", async () => {
      await replying("The [guide](/guide/import/) says how.");
      const link = screen.getByRole("link", { name: "guide" });
      expect(link).toHaveAttribute("href", "/guide/import/");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    // GitHub issue #405.
    it("underlines a link to the app's own pages: it looks like a link", async () => {
      await replying("The [guide](/guide/import/) says how.");
      expect(screen.getByRole("link", { name: "guide" })).toHaveClass("underline");
    });

    it("makes no link of an address that runs a script or writes a mail", async () => {
      const container = await replying("[click](javascript:alert(1)) or [write](mailto:a@evil.example?body=the%20plot)");
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
      expect(container.querySelector("a")).toBeNull();
      expect(screen.queryByRole("button", { name: /click|write/ })).not.toBeInTheDocument();
    });

    it("loads no image: an address is asked of its host as soon as it is shown", async () => {
      const container = await replying("![the cover](https://evil.example/p.png?plot=Anna%20dies) ![](/api/x)");
      expect(container.querySelector("img")).toBeNull();
      expect(container).toHaveTextContent("the cover");
    });

    it("shows raw HTML as the text it is, and runs none of it", async () => {
      const container = await replying('Hello <img src=x onerror="window.pwned=1"> <script>window.pwned=1</script> <iframe src="https://evil.example"></iframe> <b>bold</b>');
      for (const tag of ["img", "script", "iframe", "b"]) expect(container.querySelector(`.panel-prose ${tag}`)).toBeNull();
      expect((window as unknown as { pwned?: number }).pwned).toBeUndefined();
      expect(container).toHaveTextContent("Hello");
    });
  });

  it("says so in the panel when the conversation cannot be loaded", async () => {
    vi.mocked(api.get).mockRejectedValue(new Error("Can't reach the server."));
    render(<ChatAgent />);
    expect(await screen.findByText(/Couldn't load this conversation \(Can't reach the server.\)/)).toBeInTheDocument();
    expect(screen.getByText(/Reload the page/)).toBeInTheDocument();
  });

  it("keeps a decision on a card with its turn", async () => {
    vi.mocked(api.get).mockResolvedValue([saved]);
    vi.mocked(api.patch).mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    render(<ChatAgent />);
    await user.click(await screen.findByRole("button", { name: "Discard" }));
    expect(screen.getByText("Discarded.")).toBeInTheDocument();
    expect(api.patch).toHaveBeenCalledWith("/agent/history/t1/proposals/c1", { bookId: BOOK, state: "discarded" });
  });

  it("shows a saved card as the user left it", async () => {
    vi.mocked(api.get).mockResolvedValue([{ ...saved, proposals: [{ ...saved.proposals[0]!, state: "applied" }] }]);
    render(<ChatAgent />);
    expect(await screen.findByText("Applied to your novel.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /apply/i })).not.toBeInTheDocument();
  });

  it("clears the conversation on the second click, here and on the server", async () => {
    vi.mocked(api.get).mockResolvedValue([saved]);
    vi.mocked(api.del).mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    render(<ChatAgent />);
    await screen.findByText("label scene 1");

    const clear = screen.getByRole("button", { name: "clear" });
    await user.click(clear);
    expect(clear).toHaveTextContent("sure?");
    expect(api.del).not.toHaveBeenCalled();

    await user.click(clear);
    await waitFor(() => expect(screen.queryByText("label scene 1")).not.toBeInTheDocument());
    expect(api.del).toHaveBeenCalledWith(`/agent/history?bookId=${BOOK}`);
  });
});

describe("ChatAgent and the book open beside it", () => {
  it("puts the scenes a turn sends into the store the timeline reads: a move by Ink shows with no reload", async () => {
    const scene = (id: string, chapterId: string | null, orderInChapter: number) => ({ id, chapterId, orderInChapter }) as Scene;
    useNovelStore.setState({ bookId: BOOK, scenes: [scene("s1", null, 0), scene("s2", "c1", 0)] });
    vi.mocked(api.get).mockResolvedValue([]);
    const moved = [scene("s2", "c1", 0), scene("s1", "c1", 1)];
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      yield { type: "tool_call", toolName: "moveScene" } as never;
      yield { type: "scenes", scenes: moved } as never;
      yield { type: "done", turnId: "t2" } as never;
    });
    const user = userEvent.setup();
    render(<ChatAgent />);

    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "move the first scene into chapter 1");
    await user.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => expect(useNovelStore.getState().scenes).toEqual(moved));
  });

  it("keeps the line breaks of the user's message", async () => {
    vi.mocked(api.get).mockResolvedValue([{ ...saved, message: "He already feels secure.\nthis one" }]);
    render(<ChatAgent />);

    const bubble = await screen.findByText(/He already feels secure/);
    expect(bubble.textContent).toBe("He already feels secure.\nthis one");
    expect(bubble.className).toContain("whitespace-pre-wrap");
  });

  it("says Ink is reading a note when the turn calls readNotes, never the tool's name", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      yield { type: "tool_call", toolName: "readNotes" } as never;
      yield { type: "done", turnId: "t3" } as never;
    });
    const user = userEvent.setup();
    render(<ChatAgent />);

    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "how does Takashi speak?");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText(/Reading a note/)).toBeInTheDocument();
    expect(screen.queryByText(/readNotes/)).toBeNull();
  });

  // `36-review-in-parts/03` (#380): a Copy button under a review, in place of the "Download .md" of #341.
  describe("a review", () => {
    const REVIEW = "**What I read:** a plot and two scenes.\n\nNothing is missing.";
    const aReview = () =>
      vi.mocked(streamNDJSON).mockImplementation(async function* () {
        yield { type: "text_delta", text: "Let me look. " } as never;
        yield { type: "tool_call", toolName: "review" } as never;
        yield { type: "text_delta", text: REVIEW } as never;
        yield { type: "review", text: REVIEW } as never;
        yield { type: "text_delta", text: "Ask me for any of the fixes." } as never;
        yield { type: "done", turnId: "t9" } as never;
      });
    const ask = async (user: ReturnType<typeof userEvent.setup>) => {
      await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "review the book");
      await user.click(screen.getByRole("button", { name: "Send" }));
    };

    it("has a button that copies its text, whole and alone, and says that it did; nothing is downloaded", async () => {
      vi.mocked(api.get).mockResolvedValue([]);
      aReview();
      const user = userEvent.setup();
      render(<ChatAgent />);
      await ask(user);

      await user.click(await screen.findByRole("button", { name: "Copy this review" }));
      expect(await navigator.clipboard.readText()).toBe(REVIEW);
      expect(await screen.findByText("Copied")).toHaveAttribute("role", "status");
      expect(screen.queryByRole("button", { name: "Download .md" })).toBeNull();
    });

    it("says so when the browser refuses the clipboard", async () => {
      vi.mocked(api.get).mockResolvedValue([]);
      aReview();
      const user = userEvent.setup();
      vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new DOMException("denied", "NotAllowedError"));
      render(<ChatAgent />);
      await ask(user);

      await user.click(await screen.findByRole("button", { name: "Copy this review" }));
      expect(await screen.findByText("Could not copy: select the text above.")).toBeInTheDocument();
    });

    it("of an earlier turn has the button after a reload; no other message has it", async () => {
      vi.mocked(api.get).mockResolvedValue([
        { ...saved, review: null },
        { ...saved, id: "t2", message: "review the book", reply: `${REVIEW}\n\nAsk me.`, tools: ["review"], proposals: [], review: REVIEW, createdAt: "2026-11-30 10:12:00+00" },
      ]);
      const user = userEvent.setup();
      render(<ChatAgent />);

      const buttons = await screen.findAllByRole("button", { name: "Copy this review" });
      expect(buttons).toHaveLength(1);
      await user.click(buttons[0]!);
      expect(await navigator.clipboard.readText()).toBe(REVIEW);
    });
  });

  // `11-real-book-test/34` (#329).
  it("says Ink is remembering when the turn calls readLore, never the tool's name", async () => {
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      yield { type: "tool_call", toolName: "readLore" } as never;
      yield { type: "done", turnId: "t4" } as never;
    });
    const user = userEvent.setup();
    render(<ChatAgent />);

    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "who are you?");
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText(/Remembering/)).toBeInTheDocument();
    expect(screen.queryByText(/readLore/)).toBeNull();
  });

  it("puts the chapters a turn sends there too: a chapter moved by Ink shows with no reload, and another book's is left alone", async () => {
    const chapter = (id: string, orderIndex: number) => ({ id, orderIndex }) as ChapterRow;
    const before = [chapter("c1", 0), chapter("c2", 1)];
    const moved = [chapter("c2", 0), chapter("c1", 1)];
    useNovelStore.setState({ bookId: BOOK, chapters: before });
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      yield { type: "tool_call", toolName: "moveChapter" } as never;
      yield { type: "chapters", chapters: moved } as never;
      yield { type: "done", turnId: "t2" } as never;
    });
    const user = userEvent.setup();
    render(<ChatAgent />);

    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), "move chapter 1 to the end");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(useNovelStore.getState().chapters).toEqual(moved));

    // The store shows another book by the time the event arrives: its chapters are not replaced.
    useNovelStore.setState({ bookId: "another-book", chapters: before });
    useNovelStore.getState().serverHas(BOOK, { chapters: moved });
    expect(useNovelStore.getState().chapters).toEqual(before);
  });
});

describe("ChatAgent for a screen reader", () => {
  /** A turn whose events arrive one by one, each when the test lets it. */
  const turn = (events: AgentStreamEvent[], fail?: Error) => {
    const open: Array<() => void> = [];
    const gates = events.map(() => new Promise<void>((resolve) => open.push(resolve)));
    vi.mocked(streamNDJSON).mockImplementation(async function* () {
      for (const [i, evt] of events.entries()) {
        await gates[i];
        yield evt as never;
      }
      if (fail) throw fail;
    });
    return { next: (i: number) => open[i]!() };
  };
  const say = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
    await user.type(screen.getByRole("textbox", { name: "Message to Ink" }), text);
    await user.click(screen.getByRole("button", { name: "Send" }));
  };

  beforeEach(() => {
    vi.mocked(api.get).mockResolvedValue([]);
    vi.mocked(streamNDJSON).mockReset();
  });

  // docs/codebase/model-thinking.md: no call is ended for being slow; Ink says so, and Stop is there.
  /** The line in the chat, not its copy in the status a screen reader hears. */
  const shown = { ignore: "[role=status]" };

  it("says it is slow after thirty seconds with no text, changes line at sixty, and drops the line when text arrives", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    try {
      const user = userEvent.setup();
      const stream = turn([{ type: "alive" }, { type: "text_delta", text: "Here." }, { type: "done", turnId: "t9" }]);
      render(<ChatAgent />);
      await say(user, "outline the plot");
      const slow = /slower than usual.*press Stop/;

      await act(() => vi.advanceTimersByTime(29_000));
      expect(screen.queryByText(slow, shown)).not.toBeInTheDocument();
      // The event that says the turn is alive is no text: the wait goes on.
      stream.next(0);
      await act(() => vi.advanceTimersByTime(1_000));
      expect(screen.getByText(slow, shown)).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(slow);

      await act(() => vi.advanceTimersByTime(30_000));
      expect(screen.queryByText(slow, shown)).not.toBeInTheDocument();
      expect(screen.getByText(/Thank you for waiting|Still on it/, shown)).toBeInTheDocument();

      stream.next(1);
      await screen.findByText("Here.");
      expect(screen.queryByText(/Thank you for waiting|Still on it/, shown)).not.toBeInTheDocument();
      stream.next(2);
      await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Ink has answered"));
    } finally {
      vi.useRealTimers();
    }
  });

  it("drops the line about being slow when the user presses Stop", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    try {
      const user = userEvent.setup();
      vi.mocked(api.post).mockResolvedValue(undefined);
      vi.mocked(streamNDJSON).mockImplementation(async function* (_path, _body, signal) {
        await new Promise((_, reject) => signal!.addEventListener("abort", () => reject(new Error("aborted"))));
      });
      render(<ChatAgent />);
      await say(user, "review the book");
      await act(() => vi.advanceTimersByTime(30_000));
      expect(screen.getByText(/slower than usual/, shown)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /stop/i }));
      await waitFor(() => expect(screen.queryByText(/slower than usual/, shown)).not.toBeInTheDocument());
    } finally {
      vi.useRealTimers();
    }
  });

  // GitHub issue #301 (11-real-book-test/26).
  it("shows nothing for the event that says the turn is alive", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "alive" }, { type: "text_delta", text: "Here." }, { type: "alive" }]);
    render(<ChatAgent />);
    await say(user, "hello");
    for (const i of [0, 1, 2]) stream.next(i);
    await screen.findByText("Here.");
    expect(screen.queryByText(/alive/)).not.toBeInTheDocument();
  });

  // Pitch 32 (`32-ink-memory/03`, issue #308); one tool, and the plot, since `11-real-book-test/39` (#338).
  it.each([
    ["save", "Saving to the book", { where: "instructions", text: "Past tense." }, "Saved to this book's instructions"],
    ["save", "Saving to the book", { where: "character", name: "Anna", text: "Never lies." }, "Saved to the character Anna"],
    ["save", "Saving to the book", { where: "note", name: "Voice", text: "Dry.\nShort." }, 'Saved to the note "Voice"'],
    ["save", "Saving to the book", { where: "plot", text: "Protagonist: Elena.\nA pilot." }, "Saved to the plot"],
    // A turn saved before the one tool names the tool it called then.
    ["saveToNote", "Saving to a note", { where: "note", name: "Voice", text: "Dry.\nShort." }, 'Saved to the note "Voice"'],
  ] as const)("says what %s does while it works, and shows what was saved in a card with no button (%#)", async (toolName, working, card, heading) => {
    const user = userEvent.setup();
    const stream = turn([
      { type: "tool_call", toolName },
      { type: "proposal", id: "call-1", proposal: { kind: "saved", ...card } },
      { type: "done", turnId: "t2" },
    ]);
    render(<ChatAgent />);
    await say(user, "remember it");
    for (const i of [0, 1, 2]) stream.next(i);

    expect(await screen.findByText(new RegExp(working))).toBeInTheDocument();
    const saved = (await screen.findByText(heading)).parentElement!;
    expect(saved).toHaveTextContent(card.text.replace("\n", " "));
    for (const absent of ["Apply", "Discard", "Use as the plot"]) expect(within(saved).queryByRole("button", { name: absent })).not.toBeInTheDocument();
    // A card with nothing to decide asks nothing of the server when the turn is saved.
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Ink has answered"));
    expect(api.patch).not.toHaveBeenCalled();
  });

  it("names the message field and every button", async () => {
    vi.mocked(api.get).mockResolvedValue([saved]);
    const { container } = render(<ChatAgent />);
    await screen.findByText("label scene 1");
    expect(screen.getByRole("textbox", { name: "Message to Ink" })).toBeInTheDocument();
    expectNamed(container);
  });

  it("announces that Ink has answered when the turn ends, not the text as it streams", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "text_delta", text: "Here is a thought." }, { type: "done", turnId: "t2" }]);
    render(<ChatAgent />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    await say(user, "hello");
    stream.next(0);
    expect(await screen.findByText("Here is a thought.")).toBeInTheDocument();
    expect(status).toBeEmptyDOMElement();

    stream.next(1);
    await waitFor(() => expect(status).toHaveTextContent("Ink has answered"));
  });

  // Issue #585: a field disabled while Ink answers loses the focus in a browser, and the next message was a
  // click away. Read-only, it keeps the focus and takes no typing.
  it("keeps the message field focusable while Ink answers: read-only, not disabled", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "text_delta", text: "Here is a thought." }, { type: "done", turnId: "t2" }]);
    render(<ChatAgent />);
    const field = screen.getByRole("textbox", { name: "Message to Ink" });
    await user.type(field, "hello{Enter}");
    await waitFor(() => expect(field).toHaveAttribute("readonly"));
    expect(field).toBeEnabled();
    expect(field).toHaveFocus();
    await user.type(field, "more");
    expect(field).toHaveValue("");

    stream.next(0);
    stream.next(1);
    await waitFor(() => expect(field).not.toHaveAttribute("readonly"));
    expect(field).toHaveFocus();
  });

  // The owner's focusout log of 2026-12-20: sent with the Send button, the focus was on the button, which Ink's turn disables.
  it("puts the focus in the message field when the message is sent with the Send button", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "done", turnId: "t2" }]);
    render(<ChatAgent />);
    const field = screen.getByRole("textbox", { name: "Message to Ink" });
    await user.type(field, "hello");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(field).toHaveAttribute("readonly"));
    expect(field).toHaveFocus();

    stream.next(0);
    await waitFor(() => expect(field).not.toHaveAttribute("readonly"));
    expect(field).toHaveFocus();
  });

  it("clears the announcement when the next message is sent", async () => {
    const user = userEvent.setup();
    const first = turn([{ type: "done", turnId: "t2" }]);
    render(<ChatAgent />);
    await say(user, "hello");
    first.next(0);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Ink has answered"));

    turn([{ type: "done", turnId: "t3" }]);
    await say(user, "again");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("announces the error line when the turn fails", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "error", message: "The model is not answering." }]);
    render(<ChatAgent />);
    await say(user, "hello");
    stream.next(0);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Error: The model is not answering."));
  });

  it("announces the error line when the request itself fails", async () => {
    const user = userEvent.setup();
    turn([], new Error("Can't reach the server."));
    render(<ChatAgent />);
    await say(user, "hello");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Error: Can't reach the server."));
  });

  const FEEDBACK = /^If it keeps happening, tell us what you were doing:/;

  it("says where to write under the error of a failed turn, the link carrying the address alone", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "error", message: "The model is not answering." }]);
    render(<ChatAgent />);
    await say(user, "my secret plot");
    expect(screen.queryByText(FEEDBACK)).not.toBeInTheDocument();
    stream.next(0);
    const line = await screen.findByText(FEEDBACK);
    expect(line).toHaveTextContent("If it keeps happening, tell us what you were doing: feedback@tinkashi.com");
    // The error is on screen twice: in the reply, then in the status region. The line follows the first.
    const [shown] = screen.getAllByText("Error: The model is not answering.");
    expect(shown).not.toHaveAttribute("role", "status");
    expect(shown!.compareDocumentPosition(line)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole("link", { name: "feedback@tinkashi.com" })).toHaveAttribute(
      "href",
      "mailto:feedback@tinkashi.com",
    );
  });

  it("says where to write when the request itself fails", async () => {
    const user = userEvent.setup();
    turn([], new Error("Can't reach the server."));
    render(<ChatAgent />);
    await say(user, "hello");
    expect(await screen.findByText(FEEDBACK)).toBeInTheDocument();
  });

  it("does not ask for feedback after a turn that ended well", async () => {
    const user = userEvent.setup();
    const stream = turn([{ type: "text_delta", text: "Here is a thought." }, { type: "done", turnId: "t2" }]);
    render(<ChatAgent />);
    await say(user, "hello");
    stream.next(0);
    stream.next(1);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Ink has answered"));
    expect(screen.queryByText(FEEDBACK)).not.toBeInTheDocument();
  });

  // GitHub issue #262 (11-real-book-test/01). jsdom lays nothing out: the list's height is given by hand.
  describe("the list of messages", () => {
    const list = () => screen.getByRole("textbox", { name: "Message to Ink" }).closest("section")!.firstElementChild as HTMLElement;
    const tall = (height: number) => vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(height);
    it("opens at the end of the saved conversation", async () => {
      tall(900);
      vi.mocked(api.get).mockResolvedValue([saved]);
      render(<ChatAgent />);
      await screen.findByText("There is a card.");
      expect(list().scrollTop).toBe(900);
    });

    it("follows Ink while it writes", async () => {
      const user = userEvent.setup();
      const stream = turn([{ type: "text_delta", text: "Here is a thought." }, { type: "text_delta", text: " And another." }]);
      render(<ChatAgent />);
      const height = tall(300);
      await say(user, "hello");
      height.mockReturnValue(600);
      stream.next(0);
      // The list is scrolled in an effect, after the text is on the page: waited for, not read at once.
      await screen.findByText("Here is a thought.");
      await waitFor(() => expect(list().scrollTop).toBe(600));
      height.mockReturnValue(1200);
      stream.next(1);
      await screen.findByText("Here is a thought. And another.");
      await waitFor(() => expect(list().scrollTop).toBe(1200));
    });

    it("leaves a user who scrolled up where they are, until they send again", async () => {
      const user = userEvent.setup();
      const stream = turn([{ type: "text_delta", text: "Here is a thought." }, { type: "text_delta", text: " And another." }, { type: "done", turnId: "t2" }]);
      render(<ChatAgent />);
      const height = tall(600);
      await say(user, "hello");
      stream.next(0);
      await screen.findByText("Here is a thought.");

      list().scrollTop = 100;
      fireEvent.scroll(list());
      height.mockReturnValue(1200);
      stream.next(1);
      await screen.findByText("Here is a thought. And another.");
      expect(list().scrollTop).toBe(100);

      stream.next(2);
      await waitFor(() => expect(screen.getByRole("textbox", { name: "Message to Ink" })).toBeEnabled());
      turn([]);
      await say(user, "again");
      expect(list().scrollTop).toBe(1200);
    });
  });

  it("announces nothing for a turn the user stopped", async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    vi.mocked(streamNDJSON).mockImplementation(async function* (_path, _body, signal) {
      await new Promise((_, reject) => signal!.addEventListener("abort", () => reject(new Error("aborted"))));
    });
    render(<ChatAgent />);
    await say(user, "hello");
    await user.click(screen.getByRole("button", { name: "stop" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Message to Ink" })).toBeEnabled());
    expect(screen.queryByText(FEEDBACK)).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
