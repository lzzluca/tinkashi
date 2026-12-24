// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Profiler } from "react";
import { installDialog } from "../test/dialog";
import { expectNamed } from "../test/names";
import { expectGuideLink } from "../test/guide";
import type { ModelSettings, ModelSettingsAnswer } from "@ink/shared";

vi.mock("../lib/api", () => {
  class ApiError extends Error {
    constructor(public status: number, message: string) {
      super(message);
    }
  }
  return {
    ApiError,
    api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), del: vi.fn() },
    getToken: () => null,
    setToken: vi.fn(),
    onUnauthorized: vi.fn(),
    streamNDJSON: vi.fn(),
  };
});
const { api, ApiError, onUnauthorized } = await import("../lib/api");
const SettingsDialog = (await import("./SettingsDialog")).default;
const { bindReadingToDocument, useReadingStore } = await import("../reading/store");
const { useUIStore } = await import("../store/useUIStore");
const { useAmbienceStore } = await import("../ambience/store");
const Backdrop = (await import("../ambience/Backdrop")).default;

const PROVIDERS: ModelSettingsAnswer["providers"] = [
  {
    id: "anthropic",
    name: "Anthropic",
    models: [
      { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", tier: "cheap", earlier: false },
      { id: "claude-fable-5-2", name: "Claude Fable 5.2", tier: "best", earlier: false },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    models: [
      { id: "deepseek-flash", name: "DeepSeek V4.1 Flash", tier: "cheap", earlier: false },
      { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", tier: "best", earlier: false },
    ],
  },
];
const SAVED: ModelSettings = { provider: "deepseek", chatModel: "deepseek-flash", writerModel: null, keyLast4: "WXYZ" };
const KEY = "sk-test-0123456789abcdefWXYZ";
const NOTICE =
  "While the app is in testing, your chats with Ink are saved so we can fix what goes wrong. Your API key is never saved in them.";

/** Settings open on the Model tab, with what the API answers about the user's key. */
async function openModel(saved: ModelSettings | null) {
  vi.mocked(api.get).mockResolvedValue({ providers: PROVIDERS, saved } satisfies ModelSettingsAnswer);
  const user = userEvent.setup();
  render(<SettingsDialog />);
  await user.click(screen.getByRole("button", { name: "Model" }));
  await screen.findByRole("combobox", { name: "Provider" });
  return user;
}
const optionsOf = (name: string) =>
  within(screen.getByRole("combobox", { name })).getAllByRole("option").map((o) => o.textContent);

installDialog();

afterEach(cleanup);
beforeEach(() => {
  useReadingStore.setState({ textSize: "medium", font: "serif" });
  useUIStore.setState({ isSettingsOpen: true, settingsTab: "ambience" });
  for (const method of [api.get, api.put, api.del]) vi.mocked(method).mockReset();
});

describe("SettingsDialog", () => {
  it("opens on Ambience and switches tabs", async () => {
    const user = userEvent.setup();
    render(<SettingsDialog />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ambience");
    await user.click(screen.getByRole("button", { name: "Account" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Account");
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("offers None, Room and Harbour, each with a swatch, and saves the wallpaper chosen", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "room" });
    render(<SettingsDialog />);
    const wallpapers = ["None", "Room", "Harbour"].map((name) => screen.getByRole("button", { name }));
    expect(wallpapers.map((w) => w.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    // The harbour's swatch is its own: a gradient no other wallpaper has.
    const swatches = wallpapers.map((w) => (w.firstElementChild as HTMLElement).style.background);
    expect(swatches[2]).toMatch(/^linear-gradient/);
    expect(new Set(swatches).size).toBe(3);

    await user.click(wallpapers[2]!);
    expect(wallpapers.map((w) => w.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
    expect(useAmbienceStore.getState().wallpaper).toBe("harbour");
    expect(JSON.parse(localStorage.getItem("ink:ambience")!).state.wallpaper).toBe("harbour");
    await user.click(wallpapers[1]!);
    expect(useAmbienceStore.getState().wallpaper).toBe("room");
  });

  it("offers Xmas in its days only, saying when it ends; chosen, the season is Winter and cannot be changed", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "room", xmasTime: false, season: "summer", followSeason: false });
    const { unmount } = render(<SettingsDialog />);
    expect(screen.queryByRole("button", { name: /Xmas/ })).toBeNull();
    unmount();

    useAmbienceStore.setState({ xmasTime: true });
    render(<SettingsDialog />);
    const xmas = screen.getByRole("button", { name: "Xmas until 6 Jan" });
    // Its end is a line of its own under the name, smaller: the two do not fit on one.
    expect(within(xmas).getByText("until 6 Jan")).toHaveClass("block", "text-[11px]");
    await user.click(xmas);
    expect(xmas).toHaveAttribute("aria-pressed", "true");
    expect(useAmbienceStore.getState().wallpaper).toBe("xmas");
    const seasons = within(screen.getByRole("group", { name: "Season" })).getAllByRole("button");
    expect(seasons.map((s) => [s.textContent, s.getAttribute("aria-pressed"), (s as HTMLButtonElement).disabled])).toEqual([
      ["Spring", "false", true],
      ["Summer", "false", true],
      ["Autumn", "false", true],
      ["Winter", "true", true],
    ]);
    expect(screen.getByRole("checkbox", { name: "Follow the season" })).toBeDisabled();
    // The season chosen before is kept for the other wallpapers.
    await user.click(screen.getByRole("button", { name: "Room" }));
    expect(within(screen.getByRole("group", { name: "Season" })).getByRole("button", { name: "Summer" })).toHaveAttribute("aria-pressed", "true");
  });

  it("in its last week says how many days Xmas has left, and that it is back next December", () => {
    const line = () => screen.queryByText(/Xmas is available/);
    useAmbienceStore.setState({ wallpaper: "room", xmasTime: true, xmasDaysLeft: 20 });
    const { rerender } = render(<SettingsDialog />);
    expect(line()).toBeNull();
    for (const [left, text] of [
      [3, "Xmas is available for 3 more days, then back next December."],
      [1, "Xmas is available for 1 more day, then back next December."],
      [0, "Xmas is available until tonight, then back next December."],
    ] as const) {
      act(() => useAmbienceStore.setState({ xmasDaysLeft: left }));
      rerender(<SettingsDialog />);
      expect(line()).toHaveTextContent(text);
    }
    act(() => useAmbienceStore.setState({ xmasTime: false, xmasDaysLeft: null }));
    rerender(<SettingsDialog />);
    expect(line()).toBeNull();
  });

  it("shows Neon and City as soon, disabled; not Rain, which the Room has in autumn, nor Sunset, which no one has decided to draw", () => {
    render(<SettingsDialog />);
    const soon = screen.getAllByRole("button", { name: /· soon$/ });
    expect(soon.map((tile) => [tile.textContent, (tile as HTMLButtonElement).disabled])).toEqual([
      ["Neon · soon", true],
      ["City · soon", true],
    ]);
  });

  it("Preview shows the wallpaper on the whole screen, in a dialog of its own over Settings; a click or Esc leaves it, Settings stays open and focus is back on the button", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "harbour" });
    render(<SettingsDialog />);
    const preview = screen.getByRole("button", { name: "Preview" });
    const shown = () => screen.queryByRole("dialog", { name: "Wallpaper preview" });
    const leftTo = () => {
      expect(shown()).not.toBeInTheDocument();
      expect(useUIStore.getState().isSettingsOpen).toBe(true);
      expect(screen.getByRole("dialog", { name: "Settings" })).toHaveAttribute("open");
      expect(preview).toHaveFocus();
    };

    await user.click(preview);
    // Not inside Settings: Esc closes the dialog on top and no other, with nothing for a script to prevent.
    expect(screen.getByRole("dialog", { name: "Settings" })).not.toContainElement(shown());
    expect(shown()).toHaveAttribute("open");
    // The scene is the wallpaper's own drawing, a picture no screen reader is given.
    expect(await within(shown()!).findByTestId("wallpaper-scene")).toHaveAttribute("aria-hidden", "true");
    await user.click(shown()!);
    leftTo();

    // Esc, as the browser tells it: the dialog closed. As many times as the preview is opened.
    for (const _time of [1, 2, 3]) {
      await user.click(preview);
      act(() => void shown()!.dispatchEvent(new Event("close")));
      leftTo();
    }
  });

  // With hardware acceleration off, Chrome flickered between the two copies of the scene when the pointer moved over the preview.
  it("the preview is the only copy of the scene on the page: the backdrop under it is away until the preview is left", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "harbour" });
    const { container } = render(
      <>
        <Backdrop />
        <SettingsDialog />
      </>,
    );
    const backdrop = () => container.querySelector("div.room");
    expect(backdrop()).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Preview" }));
    expect(screen.getByRole("dialog", { name: "Wallpaper preview" })).toHaveAttribute("open");
    expect(backdrop()).not.toBeInTheDocument();

    await user.click(screen.getByRole("dialog", { name: "Wallpaper preview" }));
    expect(backdrop()).toBeInTheDocument();
  });

  it("the preview says how to leave it, in a line that fades after three seconds and comes back when the pointer moves", () => {
    vi.useFakeTimers();
    try {
      useAmbienceStore.setState({ wallpaper: "room" });
      render(<SettingsDialog />);
      fireEvent.click(screen.getByRole("button", { name: "Preview" }));
      const hint = screen.getByRole("button", { name: "Press Esc or click anywhere to leave the preview" });
      expect(hint).toHaveFocus();
      expect(hint).toHaveClass("opacity-100");
      act(() => void vi.advanceTimersByTime(3000));
      expect(hint).toHaveClass("opacity-0");
      // Never out of a keyboard's reach: focused, it shows.
      expect(hint).toHaveClass("focus-visible:opacity-100");
      fireEvent.pointerMove(screen.getByRole("dialog", { name: "Wallpaper preview" }));
      expect(hint).toHaveClass("opacity-100");
    } finally {
      vi.useRealTimers();
    }
  });

  it("with None there is nothing to preview: the button is off", () => {
    useAmbienceStore.setState({ wallpaper: "none" });
    render(<SettingsDialog />);
    expect(screen.getByRole("button", { name: "Preview" })).toBeDisabled();
  });

  it("a season chosen turns Follow the season off; turning it on gives the season back to the date", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "room", followSeason: true, season: "autumn", today: "winter" });
    render(<SettingsDialog />);
    const follow = screen.getByRole("checkbox", { name: "Follow the season" });
    const seasons = within(screen.getByRole("group", { name: "Season" }));
    const pressed = () => seasons.getAllByRole("button").map((b) => `${b.textContent}:${b.getAttribute("aria-pressed")}`);
    expect(follow).toBeChecked();
    expect(pressed()).toEqual(["Spring:false", "Summer:false", "Autumn:false", "Winter:true"]);

    await user.click(seasons.getByRole("button", { name: "Summer" }));
    expect(follow).not.toBeChecked();
    expect(pressed()).toEqual(["Spring:false", "Summer:true", "Autumn:false", "Winter:false"]);
    expect(useAmbienceStore.getState()).toMatchObject({ season: "summer", followSeason: false });

    await user.click(follow);
    expect(follow).toBeChecked();
    expect(pressed()).toEqual(["Spring:false", "Summer:false", "Autumn:false", "Winter:true"]);
  });

  it("with None neither the checkbox nor the seasons are offered", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "room", followSeason: true });
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "None" }));
    expect(screen.queryByRole("checkbox", { name: "Follow the season" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Season" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Harbour" }));
    expect(screen.getByRole("checkbox", { name: "Follow the season" })).toBeChecked();
  });

  it("the wallpaper's sounds are off at first, with a volume that waits for them; with None they are not offered", async () => {
    const user = userEvent.setup();
    useAmbienceStore.setState({ wallpaper: "room", sound: false, volume: 0.5 });
    render(<SettingsDialog />);
    const sounds = screen.getByRole("checkbox", { name: "Play the wallpaper's sounds" });
    const volume = screen.getByRole("slider", { name: "Volume" });
    expect(sounds).not.toBeChecked();
    expect(volume).toBeDisabled();

    await user.click(sounds);
    expect(useAmbienceStore.getState().sound).toBe(true);
    expect(volume).toBeEnabled();
    fireEvent.change(volume, { target: { value: "0.8" } });
    expect(useAmbienceStore.getState().volume).toBe(0.8);

    await user.click(screen.getByRole("button", { name: "None" }));
    expect(screen.queryByRole("checkbox", { name: "Play the wallpaper's sounds" })).toBeNull();
    expect(screen.queryByRole("slider", { name: "Volume" })).toBeNull();
  });

  it("opens on Model when the trial's link to add a key leads there", async () => {
    vi.mocked(api.get).mockResolvedValue({ providers: PROVIDERS, saved: null } satisfies ModelSettingsAnswer);
    useUIStore.setState({ isSettingsOpen: false });
    render(<SettingsDialog />);
    act(() => useUIStore.getState().openSettings("model"));
    expect(await screen.findByRole("combobox", { name: "Provider" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Model" })).toHaveAttribute("aria-pressed", "true");
  });

  it("is on the asked tab at its first render, not one render later", () => {
    vi.mocked(api.get).mockResolvedValue({ providers: PROVIDERS, saved: null } satisfies ModelSettingsAnswer);
    useUIStore.setState({ isSettingsOpen: false });
    useUIStore.getState().openSettings("model");
    // The heading at every commit: a tab copied in by an effect would show the first tab once.
    const headings: Array<string | null | undefined> = [];
    render(
      <Profiler id="settings" onRender={() => headings.push(document.querySelector("h1")?.textContent)}>
        <SettingsDialog />
      </Profiler>,
    );
    expect(headings[0]).toBe("Model");
    expect(new Set(headings)).toEqual(new Set(["Model"]));
  });

  it("every tab ends with the line that says where to send feedback, the address a mail link", async () => {
    vi.mocked(api.get).mockImplementation(async (path) =>
      path === "/auth/instructions" ? { instructions: "" } : ({ providers: PROVIDERS, saved: null } satisfies ModelSettingsAnswer),
    );
    const user = userEvent.setup();
    render(<SettingsDialog />);
    for (const tab of ["Ambience", "Reading", "Model", "Instructions", "Account"]) {
      await user.click(screen.getByRole("button", { name: tab }));
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(tab);
      expect(
        screen.getByText(/^This is a test version\. Tell us what works and what doesn't:/),
      ).toHaveTextContent("This is a test version. Tell us what works and what doesn't: feedback@tinkashi.com");
      expect(screen.getByRole("link", { name: "feedback@tinkashi.com" })).toHaveAttribute(
        "href",
        "mailto:feedback@tinkashi.com",
      );
    }
    await screen.findByRole("button", { name: "Log out" });
  });

  it("Reading sets the text size and the typeface, and the document follows", async () => {
    const unbind = bindReadingToDocument();
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Reading" }));
    await user.click(screen.getByRole("button", { name: "Large" }));
    await user.click(screen.getByRole("button", { name: "Sans" }));
    expect(useReadingStore.getState()).toMatchObject({ textSize: "large", font: "sans" });
    expect(document.documentElement.dataset.proseSize).toBe("large");
    expect(document.documentElement.dataset.proseFont).toBe("sans");
    expect(screen.getByRole("button", { name: "Large" })).toHaveAttribute("aria-pressed", "true");
    unbind();
  });

  it("Account no longer carries the notice about saved chats: it is under the key field", async () => {
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it("Account links the Privacy notice and the Terms, each its page of the site in a new tab", async () => {
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    for (const [name, href] of [["Privacy notice", "/privacy/"], ["Terms", "/terms/"]] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});

describe("Settings › Instructions", () => {
  async function openInstructions(saved: string) {
    vi.mocked(api.get).mockResolvedValue({ instructions: saved });
    vi.mocked(api.put).mockImplementation(async (_path, body) => body);
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Instructions" }));
    return { user, field: await screen.findByRole("textbox", { name: "Your instructions" }) };
  }

  it("sits between Model and Account", () => {
    render(<SettingsDialog />);
    const tabs = within(screen.getByRole("navigation")).getAllByRole("button").map((b) => b.textContent);
    expect(tabs).toEqual(["Ambience", "Reading", "Model", "Instructions", "Account"]);
  });

  it("is the tab Settings opens on from the link in a book's Instructions section", async () => {
    vi.mocked(api.get).mockResolvedValue({ instructions: "Present tense." });
    useUIStore.setState({ isSettingsOpen: false });
    render(<SettingsDialog />);
    act(() => useUIStore.getState().openSettings("instructions"));
    expect(await screen.findByRole("textbox", { name: "Your instructions" })).toHaveValue("Present tense.");
    expect(screen.getByRole("button", { name: "Instructions" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows the saved text as plain text, with a counter the field is described by", async () => {
    const { field } = await openInstructions("Present tense. <b>No adverbs</b>");
    expect(api.get).toHaveBeenCalledWith("/auth/instructions");
    expect(field).toHaveValue("Present tense. <b>No adverbs</b>");
    expect(field).toHaveAttribute("maxlength", "2000");
    expect(field).toHaveAccessibleDescription("32 of 2,000 characters");
  });

  it("saves by itself once the typing pauses, the whole text in one request", async () => {
    const { user, field } = await openInstructions("");
    await user.type(field, "Past tense.");
    expect(field).toHaveAccessibleDescription("11 of 2,000 characters");
    expect(api.put).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(api.put).toHaveBeenCalledWith("/auth/instructions", { instructions: "Past tense." }), { timeout: 2000 });
    expect(api.put).toHaveBeenCalledTimes(1);
  });

  it("says so when the text cannot be loaded, and offers no field to overwrite it from", async () => {
    vi.mocked(api.get).mockRejectedValue(new Error("The server did not answer"));
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Instructions" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The server did not answer");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});

describe("Settings › Model", () => {
  it("offers the providers and models the API lists, each model with its tier and no price", async () => {
    const user = await openModel(null);
    expect(api.get).toHaveBeenCalledWith("/model");
    expect(optionsOf("Provider")).toEqual(["Anthropic", "DeepSeek"]);
    expect(optionsOf("Chat model")).toEqual(["Claude Haiku 5.5 · cheap", "Claude Fable 5.2 · best"]);
    expect(optionsOf("Writer model (optional)")).toEqual(["Same as the chat", "Claude Haiku 5.5 · cheap", "Claude Fable 5.2 · best"]);

    await user.selectOptions(screen.getByRole("combobox", { name: "Provider" }), "deepseek");
    expect(optionsOf("Chat model")).toEqual(["DeepSeek V4.1 Flash · cheap", "DeepSeek V4 Pro · best"]);
    expect(screen.getByRole("combobox", { name: "Chat model" })).toHaveValue("deepseek-flash");
    expect(screen.queryByText(/key ending in/)).not.toBeInTheDocument();
    expect(screen.getByText(NOTICE)).toBeInTheDocument();
  });

  it("puts the earlier versions in a group of their own, and a saved model no longer offered gives way to the first", async () => {
    vi.mocked(api.get).mockResolvedValue({
      providers: [{ id: "google", name: "Google", models: [{ id: "lite", name: "Lite", tier: "cheap", earlier: false }, { id: "old", name: "Old", tier: "balanced", earlier: true }] }],
      saved: { provider: "google", chatModel: "gone", writerModel: "gone", keyLast4: "WXYZ" },
    } satisfies ModelSettingsAnswer);
    useUIStore.setState({ isSettingsOpen: true });
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Model" }));
    const chat = await screen.findByRole("combobox", { name: "Chat model" });
    expect(within(within(chat).getByRole("group", { name: "Current" })).getAllByRole("option").map((o) => o.textContent)).toEqual(["Lite · cheap"]);
    expect(within(within(chat).getByRole("group", { name: "Earlier versions" })).getAllByRole("option").map((o) => o.textContent)).toEqual(["Old · balanced"]);
    expect(chat).toHaveValue("lite");
    expect(screen.getByRole("combobox", { name: "Writer model (optional)" })).toHaveValue("");
  });

  it("links to the guide's section on models, in a new tab", async () => {
    await openModel(null);
    const line = screen.getByText(/^Ink runs on your own key from one of these providers/);
    expectGuideLink(within(line).getByRole("link", { name: "Which models have been tried" }), "/guide/model/");
  });

  it("asks for the key in a password field the browser is told not to remember, and saves only with one", async () => {
    await openModel(null);
    const field = screen.getByLabelText("API key");
    expect(field).toHaveAttribute("type", "password");
    expect(field).toHaveAttribute("autocomplete", "off");
    expect(field).toHaveAccessibleDescription(NOTICE);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });

  it("saves the provider, the models and the key, then shows the last 4 characters and forgets the key", async () => {
    const user = await openModel(null);
    vi.mocked(api.put).mockResolvedValue({ ...SAVED, writerModel: "deepseek-v4-pro" });
    await user.selectOptions(screen.getByRole("combobox", { name: "Provider" }), "deepseek");
    await user.selectOptions(screen.getByRole("combobox", { name: "Writer model (optional)" }), "deepseek-v4-pro");
    await user.type(screen.getByLabelText("API key"), `  ${KEY} `);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(api.put).toHaveBeenCalledWith("/model", {
      provider: "deepseek",
      chatModel: "deepseek-flash",
      writerModel: "deepseek-v4-pro",
      apiKey: KEY,
    });
    expect(await screen.findByText("DeepSeek · key ending in WXYZ")).toBeInTheDocument();
    expect(screen.getByLabelText("API key")).toHaveValue("");
    expect(document.body.innerHTML).not.toContain(KEY);
  });

  it("shows the API's message for a rejected key, and nothing as saved", async () => {
    const user = await openModel(null);
    vi.mocked(api.put).mockRejectedValue(new ApiError(400, "Anthropic rejected this key. Nothing was saved."));
    await user.type(screen.getByLabelText("API key"), KEY);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Anthropic rejected this key. Nothing was saved.");
    expect(screen.queryByText(/key ending in/)).not.toBeInTheDocument();
  });

  it("shows what is saved, with its choices selected, and Remove deletes it", async () => {
    const user = await openModel(SAVED);
    expect(screen.getByText("DeepSeek · key ending in WXYZ")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Provider" })).toHaveValue("deepseek");
    expect(screen.getByRole("combobox", { name: "Chat model" })).toHaveValue("deepseek-flash");
    expect(screen.getByRole("combobox", { name: "Writer model (optional)" })).toHaveValue("");

    vi.mocked(api.del).mockResolvedValue({ ok: true });
    await user.click(screen.getByRole("button", { name: "Remove the saved key" }));
    expect(api.del).toHaveBeenCalledWith("/model");
    expect(screen.queryByText(/key ending in/)).not.toBeInTheDocument();
  });

  it("warns before Save when a best model is chosen, for the chat or the writer, naming no price", async () => {
    const user = await openModel(null);
    expect(screen.queryByRole("note")).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Writer model (optional)" }), "claude-fable-5-2");
    const warning = screen.getByRole("note");
    expect(warning).toHaveTextContent("Claude Fable 5.2 is one of Anthropic's most expensive models");
    expect(warning).toHaveTextContent(/tokens under each of Ink's answers/);
    expect(warning).toHaveTextContent(/Anthropic's own usage page/);
    expect(warning.textContent).not.toMatch(/[$€]|\d\s*cents?/);

    await user.selectOptions(screen.getByRole("combobox", { name: "Writer model (optional)" }), "");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: "Chat model" }), "claude-fable-5-2");
    expect(screen.getByRole("note")).toBeInTheDocument();
  });
});

describe("Settings › Account: delete my account", () => {
  const ME = { id: "u1", email: "tester@example.com", authProvider: "email", createdAt: "2026-11-13" };

  async function openAccount() {
    const { useAuthStore } = await import("../store/useAuthStore");
    useAuthStore.setState({ user: ME, token: "a-token" });
    vi.mocked(api.post).mockReset();
    const user = userEvent.setup();
    const { container } = render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    return { user, container, useAuthStore };
  }

  it("says what goes, and asks for the password before the button works", async () => {
    const { user, container } = await openAccount();
    expect(screen.getByText(/your books and everything in them, your chats with Ink and your saved API key/)).toBeInTheDocument();
    expect(screen.getByText(/cannot be undone/)).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Delete my account" });
    expect(button).toBeDisabled();
    const password = screen.getByLabelText("Your password, to delete the account");
    expect(password).toHaveAttribute("type", "password");
    await user.type(password, "a-test-password");
    expect(button).toBeEnabled();
    expectNamed(container);
  });

  it("deletes the account with the typed password, logs out and closes Settings", async () => {
    const { user, useAuthStore } = await openAccount();
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    await user.type(screen.getByLabelText("Your password, to delete the account"), "a-test-password");
    await user.click(screen.getByRole("button", { name: "Delete my account" }));
    expect(api.post).toHaveBeenCalledWith("/auth/delete-account", { password: "a-test-password" });
    // The account is gone and its token with it: there is nothing left to log out of.
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useUIStore.getState().isSettingsOpen).toBe(false);
  });

  // GitHub issue #264 (11-real-book-test/03).
  it("puts the browser's choices back to the defaults: the next account does not start with them", async () => {
    const { user } = await openAccount();
    useAmbienceStore.setState({ wallpaper: "harbour", season: "winter", followSeason: false, companion: false });
    useReadingStore.setState({ textSize: "large", font: "sans" });
    useUIStore.setState({ notesView: "grid", charactersView: "grid" });
    expect(localStorage.getItem("ink:ambience")).toContain("harbour");
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    await user.type(screen.getByLabelText("Your password, to delete the account"), "a-test-password");
    await user.click(screen.getByRole("button", { name: "Delete my account" }));

    expect(useAmbienceStore.getState()).toMatchObject({ wallpaper: "xmas", followSeason: true, companion: true });
    expect(useReadingStore.getState()).toMatchObject({ textSize: "medium", font: "serif" });
    expect(localStorage.getItem("ink:ambience")).toBeNull();
    expect(localStorage.getItem("ink:reading")).toBeNull();
    expect(useUIStore.getState()).toMatchObject({ notesView: "list", charactersView: "list" });
    // Kept again by whatever the interface does next, as the default.
    expect(localStorage.getItem("ink:ui")).not.toContain("grid");
  });

  it("shows the refusal of a wrong password in place, and nobody is logged out", async () => {
    const { user, useAuthStore } = await openAccount();
    vi.mocked(api.post).mockRejectedValue(new ApiError(403, "Wrong password"));
    await user.type(screen.getByLabelText("Your password, to delete the account"), "not-the-password");
    await user.click(screen.getByRole("button", { name: "Delete my account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong password");
    expect(useAuthStore.getState().user).toEqual(ME);
    expect(useUIStore.getState().isSettingsOpen).toBe(true);
  });
});


describe("Settings › Account: change password", () => {
  const ME = { id: "u1", email: "tester@example.com", authProvider: "email", createdAt: "2026-11-13" };

  async function openAccount() {
    const { useAuthStore } = await import("../store/useAuthStore");
    useAuthStore.setState({ user: ME, token: "a-token" });
    vi.mocked(api.post).mockReset();
    const user = userEvent.setup();
    const { container } = render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    return { user, container, useAuthStore };
  }
  const typeBoth = async (user: ReturnType<typeof userEvent.setup>, current: string, next: string) => {
    await user.type(screen.getByLabelText("Current password"), current);
    await user.type(screen.getByLabelText("New password"), next);
  };

  it("says what it does to the other devices, and asks for both passwords before the button works", async () => {
    const { user, container } = await openAccount();
    expect(screen.getByText("Logs you out on every other device.")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Change password" });
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText("Current password"), "a-test-password");
    expect(button).toBeDisabled();
    await user.type(screen.getByLabelText("New password"), "a-newer-test-password");
    expect(button).toBeEnabled();
    for (const label of ["Current password", "New password"]) expect(screen.getByLabelText(label)).toHaveAttribute("type", "password");
    expectNamed(container);
  });

  it("changes it, keeps this browser signed in on the new token, empties the fields and says so", async () => {
    const { user, useAuthStore } = await openAccount();
    vi.mocked(api.post).mockResolvedValue({ token: "a-new-token" });
    await typeBoth(user, "a-test-password", "a-newer-test-password");
    await user.click(screen.getByRole("button", { name: "Change password" }));
    expect(api.post).toHaveBeenCalledWith("/auth/change-password", { currentPassword: "a-test-password", newPassword: "a-newer-test-password" });
    expect(await screen.findByRole("status")).toHaveTextContent("Password changed.");
    expect(useAuthStore.getState()).toMatchObject({ user: ME, token: "a-new-token" });
    expect(screen.getByLabelText("Current password")).toHaveValue("");
    expect(screen.getByLabelText("New password")).toHaveValue("");
    expect(useUIStore.getState().isSettingsOpen).toBe(true);
  });

  it("shows the refusal in place, and the token stays", async () => {
    const { user, useAuthStore } = await openAccount();
    vi.mocked(api.post).mockRejectedValue(new ApiError(403, "Wrong password"));
    await typeBoth(user, "not-the-password", "a-newer-test-password");
    await user.click(screen.getByRole("button", { name: "Change password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong password");
    expect(useAuthStore.getState().token).toBe("a-token");
  });
});

// GitHub issue #183 (29-session-tokens/01).
describe("Settings › Account: log out", () => {
  const ME = { id: "u1", email: "tester@example.com", authProvider: "email", createdAt: "2026-11-13" };
  // Read before any mockReset: the store registers it once, when it is first imported.
  let on401: () => void;

  async function signedIn() {
    const { useAuthStore } = await import("../store/useAuthStore");
    on401 ??= vi.mocked(onUnauthorized).mock.calls[0]![0];
    useAuthStore.setState({ user: ME, token: "a-token" });
    vi.mocked(api.post).mockReset();
    vi.mocked(api.post).mockResolvedValue({ ok: true });
    return useAuthStore;
  }

  it("tells the server, where the token ends, and forgets it here", async () => {
    const useAuthStore = await signedIn();
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(api.post).toHaveBeenCalledExactlyOnceWith("/auth/logout");
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
  });

  // GitHub issue #263 (11-real-book-test/02).
  it("closes Settings: the login screen is not shown under an open dialog", async () => {
    await signedIn();
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(useUIStore.getState().isSettingsOpen).toBe(false);
  });

  // GitHub issue #264 (11-real-book-test/03): the choices are the browser's, and go only with a deleted account.
  it("keeps the browser's choices", async () => {
    await signedIn();
    useAmbienceStore.setState({ wallpaper: "harbour" });
    useReadingStore.setState({ textSize: "large" });
    const user = userEvent.setup();
    render(<SettingsDialog />);
    await user.click(screen.getByRole("button", { name: "Account" }));
    await user.click(screen.getByRole("button", { name: "Log out" }));
    expect(useAmbienceStore.getState().wallpaper).toBe("harbour");
    expect(useReadingStore.getState().textSize).toBe("large");
    useAmbienceStore.setState({ wallpaper: "room" });
  });

  it("a 401 closes Settings too", async () => {
    await signedIn();
    on401();
    expect(useUIStore.getState().isSettingsOpen).toBe(false);
  });

  it("a 401 forgets the token without asking the server again", async () => {
    const useAuthStore = await signedIn();
    on401();
    expect(useAuthStore.getState().token).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
  });
});
