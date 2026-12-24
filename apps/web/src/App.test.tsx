// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { FEEDBACK_EMAIL } from "./lib/feedback";

vi.mock("./lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn(), put: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: vi.fn(() => null),
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  streamNDJSON: vi.fn(),
}));
const { api, getToken } = await import("./lib/api");
const { useAuthStore } = await import("./store/useAuthStore");
const App = (await import("./App")).default;
const { MIN_APP_WIDTH } = await import("./components/SmallScreenPanel");

const resizeTo = (width: number) =>
  act(() => {
    window.innerWidth = width;
    window.dispatchEvent(new Event("resize"));
  });

afterEach(cleanup);
beforeEach(() => resizeTo(1440));

describe("on a small screen", () => {
  const panel = () => screen.queryByRole("heading", { name: "This test version is made for a desktop screen" });
  const login = () => screen.queryByRole("button", { name: "Log in" });

  it("a tablet in landscape passes: the limit is 1024", () => {
    expect(MIN_APP_WIDTH).toBe(1024);
  });

  it("under the width only the panel is shown, with the feedback address as a mail link, and no way on", () => {
    resizeTo(MIN_APP_WIDTH - 1);
    const { container } = render(<App />);
    expect(panel()).toBeInTheDocument();
    expect(screen.getByRole("link", { name: FEEDBACK_EMAIL })).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);
    expect(login()).not.toBeInTheDocument();
    expect(container.querySelectorAll("button, input, dialog")).toHaveLength(0);
  });

  it("at the width the app is shown, and no panel", () => {
    resizeTo(MIN_APP_WIDTH);
    render(<App />);
    expect(login()).toBeInTheDocument();
    expect(panel()).not.toBeInTheDocument();
  });

  it("resizing across the width switches between the two", () => {
    render(<App />);
    expect(login()).toBeInTheDocument();
    resizeTo(800);
    expect(panel()).toBeInTheDocument();
    expect(login()).not.toBeInTheDocument();
    resizeTo(1280);
    expect(login()).toBeInTheDocument();
    expect(panel()).not.toBeInTheDocument();
  });
});

describe("in a second tab of the same browser", () => {
  const panel = () => screen.queryByRole("heading", { name: "Ink is open in another tab." });
  const login = () => screen.queryByRole("button", { name: "Log in" });

  /** `navigator.locks` with the app's lock held by another tab, or free; `release` is that tab closing. */
  function locks(heldElsewhere: boolean) {
    let granted: () => void = () => undefined;
    const request = vi.fn(
      (_name: string, options: { ifAvailable?: boolean }, callback: (lock: object | null) => unknown) =>
        options.ifAvailable
          ? Promise.resolve(callback(heldElsewhere ? null : {}))
          : new Promise((resolve) => (granted = () => resolve(callback({})))),
    );
    Object.defineProperty(navigator, "locks", { value: { request }, configurable: true });
    return { release: () => act(async () => granted()) };
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, "locks");
    vi.mocked(getToken).mockReturnValue(null);
    vi.mocked(api.get).mockClear();
    useAuthStore.setState({ user: null, token: null, loading: false });
  });

  it("only the panel is shown and nothing is asked of the server, until the other tab closes", async () => {
    vi.mocked(getToken).mockReturnValue("a-token");
    useAuthStore.setState({ token: "a-token" });
    const other = locks(true);
    const { container } = render(<App />);
    expect(await screen.findByRole("heading", { name: "Ink is open in another tab." })).toBeInTheDocument();
    expect(
      screen.getByText("To keep your text safe, Ink works in one tab at a time. This tab will start as soon as you close the other one."),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("button, input, dialog")).toHaveLength(0);
    expect(api.get).not.toHaveBeenCalled();

    await other.release();
    expect(panel()).not.toBeInTheDocument();
    expect(api.get).toHaveBeenCalled();
  });

  it("the first tab gets the app, and no panel", async () => {
    locks(false);
    render(<App />);
    expect(await screen.findByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(panel()).not.toBeInTheDocument();
  });

  it("a single tab gets the app when React mounts it twice, as in development", async () => {
    // The browser's lock manager: one holder at a time, and an answer that
    // comes later, after the first mount has already been cleaned up.
    let held = false;
    const waiters: (() => void)[] = [];
    const run = async (callback: (lock: object | null) => unknown) => {
      held = true;
      try {
        return await callback({});
      } finally {
        held = false;
        waiters.shift()?.();
      }
    };
    const request = (_name: string, options: { ifAvailable?: boolean }, callback: (lock: object | null) => unknown) =>
      new Promise((resolve) =>
        queueMicrotask(() => {
          if (!held) resolve(run(callback));
          else if (options.ifAvailable) resolve(callback(null));
          else waiters.push(() => resolve(run(callback)));
        }),
      );
    Object.defineProperty(navigator, "locks", { value: { request }, configurable: true });

    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(await screen.findByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(panel()).not.toBeInTheDocument();
  });

  it("a browser without the locks works as before", () => {
    render(<App />);
    expect(login()).toBeInTheDocument();
  });
});
