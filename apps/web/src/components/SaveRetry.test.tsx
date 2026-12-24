// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { NovelMeta, Scene } from "@ink/shared";
import { BOOK_ID, meta, scene } from "../test/scenes";

/**
 * A save that fails for a moment (a deploy restarts the API: no connection,
 * or the proxy's 502) is sent again by itself, with what it was sending
 * (GitHub issue #238, 07-deploy/14). On the fields that save while the user
 * types: the scene, the plot, the two instructions.
 */

vi.mock("../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), put: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../lib/api");
const { unsaved } = await import("../lib/unsaved");
const { SAVE_RETRY_WAITS_MS } = await import("../lib/retry");
const { useNovelStore } = await import("../store/useNovelStore");
const { useStaleStore } = await import("../store/useStaleStore");
const { useUIStore } = await import("../store/useUIStore");
const ScenePanel = (await import("./novel/ScenePanel")).default;
const PlotSection = (await import("./novel/PlotSection")).default;
const InstructionsSection = (await import("./novel/InstructionsSection")).default;
const InstructionsTab = (await import("./InstructionsTab")).default;

const LOADED = "2026-11-13";
const mine = scene("s1", 0, { title: "The harbour", updatedAt: LOADED });
const book = meta({ plot: "", updatedAt: LOADED });

/** A failure as `lib/api` throws it: 0 is the network, 502 the proxy with no API behind it. */
const failure = (status: number, details?: unknown) => Object.assign(new Error("failed"), { status, details });
/** The server answering a save: the row with the change in it. */
const saved = async (path: string, body: unknown) => {
  const { baseUpdatedAt: _, ...data } = body as Record<string, unknown>;
  return { ...(path.includes("/scenes/") ? mine : book), ...data, updatedAt: "after" };
};
/** Past the pause after the last key, when the save leaves. */
const pause = () => act(() => vi.advanceTimersByTimeAsync(600));
const allTries = SAVE_RETRY_WAITS_MS.reduce((sum, ms) => sum + ms, 0);

function OpenScene() {
  const scenes = useNovelStore((s) => s.scenes);
  return <ScenePanel scene={scenes[0]!} scenes={scenes} bookId={BOOK_ID} onClose={() => undefined} />;
}
const typeInScene = (text: string) => fireEvent.change(screen.getByRole("textbox", { name: "Scene text" }), { target: { value: text } });

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
beforeEach(() => {
  vi.useFakeTimers();
  for (const method of [api.get, api.patch, api.put]) vi.mocked(method).mockReset();
  for (const field of ["scene:s1", `plot:${BOOK_ID}`, "book-instructions", "account-instructions"]) unsaved.clear(field);
  useStaleStore.setState({ conflict: null });
  useUIStore.setState({ error: null });
  useNovelStore.setState({ bookId: BOOK_ID, loadState: "ready", meta: book, characters: [], notes: [], scenes: [mine] });
});

describe("a scene's save that fails for a moment", () => {
  it.each([0, 502])("is sent again with the same text, nothing typed in between, and the scene ends saved (%i)", async (status) => {
    vi.mocked(api.patch).mockRejectedValueOnce(failure(status)).mockImplementation(saved as typeof api.patch);
    render(<OpenScene />);
    typeInScene("A last sentence.");
    await pause();

    // Failed once: still unsaved, so no reload of the book takes its place, and no error yet.
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(unsaved.any()).toBe(true);
    expect(useUIStore.getState().error).toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]!));
    expect(api.patch).toHaveBeenCalledTimes(2);
    const [first, second] = vi.mocked(api.patch).mock.calls;
    expect(second).toEqual(first);
    expect(second).toEqual([`/novel/${BOOK_ID}/scenes/s1`, { content: "A last sentence.", baseUpdatedAt: LOADED }]);
    expect(useNovelStore.getState().scenes[0]!.content).toBe("A last sentence.");
    expect(unsaved.any()).toBe(false);
    expect(useUIStore.getState().error).toBeNull();
  });

  it("is still sent again when the panel was closed meanwhile", async () => {
    vi.mocked(api.patch).mockRejectedValueOnce(failure(0)).mockImplementation(saved as typeof api.patch);
    const { unmount } = render(<OpenScene />);
    typeInScene("Typed, then closed.");
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]!));

    expect(api.patch).toHaveBeenCalledTimes(2);
    expect(useNovelStore.getState().scenes[0]!.content).toBe("Typed, then closed.");
    expect(unsaved.any()).toBe(false);
  });

  it("shows the error when its tries are over, as before, and stays unsaved", async () => {
    vi.mocked(api.patch).mockRejectedValue(failure(0));
    render(<OpenScene />);
    typeInScene("Never arrives.");
    // The scene's own pause, to the millisecond: the tries are counted from the first.
    await act(() => vi.advanceTimersByTimeAsync(500));
    await act(() => vi.advanceTimersByTimeAsync(allTries - 1));
    expect(useUIStore.getState().error).toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(api.patch).toHaveBeenCalledTimes(SAVE_RETRY_WAITS_MS.length + 1);
    expect(useUIStore.getState().error).toBe("failed");
    expect(unsaved.any()).toBe(true);
    expect(screen.getByRole("textbox", { name: "Scene text" })).toHaveValue("Never arrives.");
  });

  it.each([400, 404])("is not sent again when the server refuses it (%i): the error shows at once", async (status) => {
    vi.mocked(api.patch).mockRejectedValue(failure(status));
    render(<OpenScene />);
    typeInScene("Refused.");
    await pause();
    expect(useUIStore.getState().error).toBe("failed");

    await act(() => vi.advanceTimersByTimeAsync(allTries));
    expect(api.patch).toHaveBeenCalledTimes(1);
  });

  it("is not sent again on a conflict: the choice between the two texts is raised, once", async () => {
    const theirs: Scene = { ...mine, content: "Written elsewhere.", updatedAt: "elsewhere" };
    vi.mocked(api.patch).mockRejectedValue(failure(409, { current: theirs }));
    render(<OpenScene />);
    typeInScene("Typed here.");
    await pause();
    expect(useStaleStore.getState().conflict).toMatchObject({ what: "scene", latest: "Written elsewhere." });

    await act(() => vi.advanceTimersByTimeAsync(allTries));
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(useUIStore.getState().error).toBeNull();
  });
});

describe("the other fields that save while the user types", () => {
  it.each([
    ["Plot Overview", "plot"],
  ] as const)("the plot's %s is sent again with the same text, and ends saved", async (name, field) => {
    vi.mocked(api.patch).mockRejectedValueOnce(failure(502)).mockImplementation(saved as typeof api.patch);
    render(<PlotSection bookId={BOOK_ID} />);
    fireEvent.change(screen.getByRole("textbox", { name }), { target: { value: "A woman comes home." } });
    await pause();
    expect(api.patch).toHaveBeenCalledTimes(1);
    expect(unsaved.any()).toBe(true);

    await act(() => vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]!));
    expect(vi.mocked(api.patch).mock.calls).toEqual(
      Array(2).fill([`/novel/${BOOK_ID}/meta`, { [field]: "A woman comes home.", baseUpdatedAt: LOADED }]),
    );
    expect((useNovelStore.getState().meta as NovelMeta)[field]).toBe("A woman comes home.");
    expect(unsaved.any()).toBe(false);
  });

  it("a book's instructions are sent again with the same text, and end saved", async () => {
    vi.mocked(api.patch).mockRejectedValueOnce(failure(0)).mockImplementation(saved as typeof api.patch);
    render(<InstructionsSection bookId={BOOK_ID} />);
    fireEvent.change(screen.getByRole("textbox", { name: "This book's instructions" }), { target: { value: "Present tense." } });
    await pause();
    await act(() => vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]!));

    expect(vi.mocked(api.patch).mock.calls).toEqual(
      Array(2).fill([`/novel/${BOOK_ID}/meta`, { instructions: "Present tense.", baseUpdatedAt: LOADED }]),
    );
    expect(unsaved.any()).toBe(false);
  });

  it("the account's instructions are sent again with the same text, and end saved", async () => {
    vi.mocked(api.get).mockResolvedValue({ instructions: "", updatedAt: LOADED });
    vi.mocked(api.put).mockRejectedValueOnce(failure(0)).mockResolvedValue({ instructions: "Past tense.", updatedAt: "after" });
    render(<InstructionsTab />);
    await act(() => vi.advanceTimersByTimeAsync(0));
    fireEvent.change(screen.getByRole("textbox", { name: "Your instructions" }), { target: { value: "Past tense." } });
    await pause();
    expect(api.put).toHaveBeenCalledTimes(1);
    expect(unsaved.any()).toBe(true);

    await act(() => vi.advanceTimersByTimeAsync(SAVE_RETRY_WAITS_MS[0]!));
    expect(vi.mocked(api.put).mock.calls).toEqual(
      Array(2).fill(["/auth/instructions", { instructions: "Past tense.", baseUpdatedAt: LOADED }]),
    );
    expect(unsaved.any()).toBe(false);
  });
});
