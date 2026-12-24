// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, createEvent, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ChapterChange, ChapterRow, SceneDeleteResult, ScenePlaced, SceneReorderResult } from "@ink/shared";
import { BOOK_ID, chaptered, meta, scene } from "../../test/scenes";
import { expectNamed } from "../../test/names";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { api } = await import("../../lib/api");
const { useNovelStore } = await import("../../store/useNovelStore");
const { useUIStore } = await import("../../store/useUIStore");
const ScenesSection = (await import("./ScenesSection")).default;

Element.prototype.scrollIntoView = () => undefined;

/**
 * Loose: s1 · Prologue "Before": s2 · Chapter 1: s3, p (a proposal) · Chapter 2 "The storm": s4.
 * The chapters' ids are `chapter-s2`, `chapter-s3`, `chapter-s4`.
 */
const book = () =>
  chaptered([
    scene("s1", 0, { title: "Loose" }),
    scene("s2", 1, { title: "Old days", chapterKind: "prologue", chapterTitle: "Before", category: "flashback" }),
    scene("s3", 2, { title: "Harbour", chapterKind: "chapter" }),
    scene("p", 3, { title: "A letter", status: "proposed" }),
    scene("s4", 4, { title: "Thunder", chapterKind: "chapter", chapterTitle: "The storm", chronologicalOrder: 0 }),
  ]);

afterEach(cleanup);
beforeEach(() => {
  for (const method of [api.get, api.post, api.patch, api.del]) vi.mocked(method).mockReset();
  useNovelStore.setState({
    bookId: BOOK_ID,
    loadState: "ready",
    meta: meta(),
    ...book(),
    sceneViewMode: "narrative",
    expandedSceneId: null,
    openSceneId: null,
  });
});

/** The API's answer to a chapter update: the chapter with the change in it. */
const patched = async (url: string, data?: unknown) => ({
  ...useNovelStore.getState().chapters.find((c) => url.endsWith(`/${c.id}`))!,
  ...(data as Partial<ChapterRow>),
});

const headings = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
/** The chapter's own block: its heading and the cards under it. */
const chapter = (name: string) => screen.getByRole("group", { name });
/** Where the store has each scene: "chapter:place", "-" for a loose one. */
const places = () =>
  Object.fromEntries(useNovelStore.getState().scenes.map((s) => [s.id, `${s.chapterId ?? "-"}:${s.orderInChapter}`]));

describe("chapters in the narrative view", () => {
  it("puts a heading above the scenes of each chapter, numbered or named after its kind", () => {
    const { container } = render(<ScenesSection bookId={BOOK_ID} />);
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2"]);
    expect(within(chapter("Before")).getByRole("textbox", { name: "Title of Prologue" })).toHaveValue("Before");
    expect(within(chapter("Chapter 1")).getByRole("textbox", { name: "Title of Chapter 1" })).toHaveValue("");
    expect(within(chapter("The storm")).getByRole("textbox", { name: "Title of Chapter 2" })).toHaveValue("The storm");
    expectNamed(container);
  });

  it("lays each heading on a veiled strip made of the ambience's tokens, and keeps the hairline with no ambience", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const rows = screen.getAllByRole("heading", { level: 3 }).map((h) => h.parentElement!);
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(row).toHaveClass("chapter-strip");

    const css = readFileSync(`${process.cwd()}/src/index.css`, "utf8");
    const rule = (selector: string) => css.match(new RegExp(`\\n  ${selector}\\.chapter-strip \\{([^}]*)\\}`))?.[1];
    // In a room: the panel's colour and blur, its thin edge. Every colour is a token, none is one room's.
    const veiled = rule(':root\\[data-ambience\\]:not\\(\\[data-ambience="none"\\]\\) ');
    expect(veiled).toContain("background: var(--panel);");
    expect(veiled).toContain("backdrop-filter: blur(var(--panel-blur));");
    expect(veiled).toContain("border: 1px solid var(--panel-edge);");
    expect(veiled).toMatch(/border-radius: \d+px;/);
    expect(veiled).toMatch(/padding: \d+px \d+px;/);
    expect(veiled).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    // With no ambience there is no room behind the heading: the hairline under it, as before.
    expect(rule("")).toContain("border-bottom: 1px solid var(--hairline);");
  });

  it("says how many scenes a chapter has, and shows a proposal inside the chapter where it would land", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const one = chapter("Chapter 1");
    expect(within(one).getByText("1 scene · 1 proposal")).toBeInTheDocument();
    expect(within(one).getByRole("button", { name: "Open scene 4: A letter" })).toBeInTheDocument();
    expect(within(chapter("The storm")).getByText("1 scene")).toBeInTheDocument();
    expect(within(chapter("Before")).queryByRole("button", { name: "Open scene 1: Loose" })).not.toBeInTheDocument();
  });

  it("starts a chapter at a scene with one request; the button is on no proposal, and on a scene a chapter already begins at it says so and does nothing", async () => {
    const user = userEvent.setup();
    const { chapters } = book();
    const started: ChapterRow = { ...chapters[0]!, id: "chapter-s1", kind: "chapter", title: null, orderIndex: 0 };
    vi.mocked(api.post).mockResolvedValue({
      chapters: [started, ...chapters.map((c) => ({ ...c, orderIndex: c.orderIndex + 1 }))],
      scenes: [{ id: "s1", chapterId: "chapter-s1", orderInChapter: 0 }],
    } satisfies ChapterChange);
    render(<ScenesSection bookId={BOOK_ID} />);

    // A proposal is not the book yet: no chapter starts there. Where one begins already the
    // button stays, switched off, and its tooltip gives the reason.
    const offered = screen.getAllByRole("button", { name: /^Start a chapter at / });
    expect(offered.map((b) => [b.getAttribute("aria-label"), b.getAttribute("aria-disabled"), b.title])).toEqual([
      ["Start a chapter at scene 1: Loose", "false", "Start a new chapter from this scene"],
      ["Start a chapter at scene 2: Old days", "true", "This scene already starts Prologue"],
      ["Start a chapter at scene 3: Harbour", "true", "This scene already starts Chapter 1"],
      ["Start a chapter at scene 5: Thunder", "true", "This scene already starts Chapter 2"],
    ]);
    await user.click(screen.getByRole("button", { name: "Start a chapter at scene 3: Harbour" }));
    expect(api.post).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: /Remove the chapter heading from/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start a chapter at scene 1: Loose" }));
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(`/novel/${BOOK_ID}/chapters`, { fromSceneId: "s1" });
    expect(api.get).not.toHaveBeenCalled();
    expect(headings()).toEqual(["Chapter 1", "Prologue", "Chapter 2", "Chapter 3"]);
    expect(within(chapter("Chapter 1")).getByRole("button", { name: "Open scene 1: Loose" })).toBeInTheDocument();
  });

  it("renames a chapter, changes its kind and removes it, from the heading: writes to the chapter, none to a scene", async () => {
    const user = userEvent.setup();
    vi.mocked(api.patch).mockImplementation(patched);
    render(<ScenesSection bookId={BOOK_ID} />);

    await user.type(screen.getByRole("textbox", { name: "Title of Chapter 1" }), "Arrival{Enter}");
    expect(api.patch).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/chapters/chapter-s3`, { title: "Arrival" });

    await user.selectOptions(screen.getByRole("combobox", { name: "Kind of Chapter 1" }), "interlude");
    expect(api.patch).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/chapters/chapter-s3`, { kind: "interlude" });
    expect(headings()).toEqual(["Prologue", "Interlude", "Chapter 1"]);

    // Its scenes join the chapter before it: the answer says where they are.
    const [prologue, , storm] = useNovelStore.getState().chapters;
    vi.mocked(api.del).mockResolvedValue({
      chapters: [prologue!, { ...storm!, orderIndex: 1 }],
      scenes: [
        { id: "s3", chapterId: "chapter-s2", orderInChapter: 1 },
        { id: "p", chapterId: "chapter-s2", orderInChapter: 2 },
      ],
    } satisfies ChapterChange);
    await user.click(screen.getByRole("button", { name: "Remove the chapter heading Arrival" }));
    expect(api.del).toHaveBeenCalledWith(`/novel/${BOOK_ID}/chapters/chapter-s3`);
    expect(headings()).toEqual(["Prologue", "Chapter 1"]);
    expect(within(chapter("Before")).getByText("2 scenes · 1 proposal")).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });

  it("keeps, under a filter, only the headings of chapters with a scene left, with their own numbers", async () => {
    const user = userEvent.setup();
    render(<ScenesSection bookId={BOOK_ID} />);
    await user.selectOptions(screen.getByRole("combobox", { name: "Filter by category" }), "flashback");
    expect(headings()).toEqual(["Prologue"]);

    act(() =>
      useNovelStore.setState({ scenes: book().scenes.map((s) => (s.id === "s4" ? { ...s, category: "flashback" } : s)) }),
    );
    expect(headings()).toEqual(["Prologue", "Chapter 2"]);
  });

  it("shows the heading of a chapter with no scene, numbered, and hides it under a filter", async () => {
    const user = userEvent.setup();
    useNovelStore.setState({ scenes: book().scenes.filter((s) => s.id !== "s3" && s.id !== "p") });
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2"]);
    expect(within(chapter("Chapter 1")).getByText("0 scenes")).toBeInTheDocument();
    expect(within(chapter("Chapter 1")).getByRole("button", { name: "Remove the chapter heading Chapter 1" })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Filter by category" }), "flashback");
    expect(headings()).toEqual(["Prologue"]);
  });

  it("moves a scene to another chapter with one request, and shows the scenes where the answer says", async () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const placed: ScenePlaced[] = [
      { id: "s4", chapterId: "chapter-s4", orderInChapter: 0 },
      { id: "s2", chapterId: "chapter-s4", orderInChapter: 1 },
    ];
    vi.mocked(api.post).mockResolvedValue(placed);
    // Dragged down the book onto a card: it lands after that card, in its chapter.
    await act(() => useNovelStore.getState().moveScene(BOOK_ID, "s2", "s4"));

    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(`/novel/${BOOK_ID}/scenes/s2/move`, { chapterId: "chapter-s4", afterSceneId: "s4" });
    expect(api.get).not.toHaveBeenCalled();
    // The prologue lost its only scene and stays, empty; the scene is now in Chapter 2.
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2"]);
    expect(within(chapter("Before")).getByText("0 scenes")).toBeInTheDocument();
    expect(within(chapter("The storm")).getByRole("button", { name: "Open scene 5: Old days" })).toBeInTheDocument();
  });

  it("asks for the card's chapter and the scene that then precedes it: dragged up, onto a chapter's first card, onto a loose one", async () => {
    vi.mocked(api.post).mockResolvedValue([]);
    const { moveScene } = useNovelStore.getState();
    await moveScene(BOOK_ID, "s4", "p");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s4/move`, { chapterId: "chapter-s3", afterSceneId: "s3" });
    await moveScene(BOOK_ID, "s4", "s3");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s4/move`, { chapterId: "chapter-s3", afterSceneId: null });
    await moveScene(BOOK_ID, "s3", "p");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s3/move`, { chapterId: "chapter-s3", afterSceneId: "p" });
    await moveScene(BOOK_ID, "s3", "s1");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s3/move`, { chapterId: null, afterSceneId: null });
    await moveScene(BOOK_ID, "s1", "s2");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s1/move`, { chapterId: "chapter-s2", afterSceneId: "s2" });
    expect(api.post).toHaveBeenCalledTimes(5);
    await moveScene(BOOK_ID, "s1", "s1");
    await moveScene(BOOK_ID, "s1", "gone");
    expect(api.post).toHaveBeenCalledTimes(5);
  });

  it("sends a move for a card dropped on another in this view, and the whole chronological order in the other", () => {
    vi.mocked(api.post).mockResolvedValue([]);
    const { unmount } = render(<ScenesSection bookId={BOOK_ID} />);
    // By title: the number on a card is its place in the view.
    const card = (title: string) =>
      screen.getByRole("button", { name: new RegExp(`^Open scene \\d+: ${title}$`) }).closest("[draggable]")!;
    const drop = (onto: string, dragged: string) => fireEvent.drop(card(onto), { dataTransfer: { getData: () => dragged } });

    drop("Thunder", "s2");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s2/move`, { chapterId: "chapter-s4", afterSceneId: "s4" });
    unmount();

    // Told s1, s2, s3, p, s4; s4 happens first. s1 dropped on the last card.
    vi.mocked(api.post).mockResolvedValue({ ids: [] } satisfies SceneReorderResult);
    useNovelStore.setState({ sceneViewMode: "chronological" });
    render(<ScenesSection bookId={BOOK_ID} />);
    drop("A letter", "s1");
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/reorder`, { ids: ["s4", "s2", "s3", "p", "s1"] });
    expect(api.post).toHaveBeenCalledTimes(2);
  });

  it("deletes a scene with one request: what went with it goes, its chapter stays, the places close up", async () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    vi.mocked(api.del).mockResolvedValue({ removed: ["s1"] } satisfies SceneDeleteResult);
    await act(() => useNovelStore.getState().deleteScene(BOOK_ID, "s1"));

    expect(api.del).toHaveBeenCalledTimes(1);
    expect(api.get).not.toHaveBeenCalled();
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2"]);
    expect(within(chapter("Chapter 1")).getByRole("button", { name: "Open scene 3: A letter" })).toBeInTheDocument();
    expect(places()).toEqual({ s2: "chapter-s2:0", s3: "chapter-s3:0", p: "chapter-s3:1", s4: "chapter-s4:0" });
    expect(useNovelStore.getState().scenes.map((s) => s.chronologicalOrder).sort()).toEqual([0, 1, 2, 3]);

    // The proposal goes with the scene it follows only when the answer says so; the chapter is left with one.
    vi.mocked(api.del).mockResolvedValue({ removed: ["s3"] } satisfies SceneDeleteResult);
    await act(() => useNovelStore.getState().deleteScene(BOOK_ID, "s3"));
    expect(places()).toEqual({ s2: "chapter-s2:0", p: "chapter-s3:0", s4: "chapter-s4:0" });

    vi.mocked(api.del).mockResolvedValue({ removed: ["p", "s2"] } satisfies SceneDeleteResult);
    await act(() => useNovelStore.getState().deleteScene(BOOK_ID, "p"));
    expect(places()).toEqual({ s4: "chapter-s4:0" });
    // Both chapters lost their last scene and are still there.
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2"]);
  });

  it("puts a new scene in its chapter, the scenes after it one place down", async () => {
    vi.mocked(api.post).mockResolvedValue(scene("n", 9, { title: "New", chapterId: "chapter-s3", orderInChapter: 1 }));
    await useNovelStore.getState().createScene(BOOK_ID, { title: "New", afterSceneId: "s3" });
    expect(places()).toEqual({ s1: "-:0", s2: "chapter-s2:0", s3: "chapter-s3:0", n: "chapter-s3:1", p: "chapter-s3:2", s4: "chapter-s4:0" });
  });
});

describe("accepting a proposal while Ink is writing", () => {
  afterEach(() => useUIStore.setState({ inkWriting: false }));

  it("switches every Accept off and says why, sends nothing, and takes the accept once the turn is over", async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockResolvedValue(book().scenes);
    useUIStore.setState({ inkWriting: true });
    render(<ScenesSection bookId={BOOK_ID} />);

    const accepts = () => screen.getAllByRole("button", { name: /^Accept/ });
    expect(accepts().map((b) => b.textContent)).toEqual(["Accept all", "Accept"]);
    for (const button of accepts()) {
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveAttribute("title", "Ink is still writing. Accept when it has finished.");
      await user.click(button);
    }
    expect(api.post).not.toHaveBeenCalled();

    act(() => useUIStore.setState({ inkWriting: false }));
    expect(accepts().every((b) => b.getAttribute("aria-disabled") === "false" && !b.title)).toBe(true);
    await user.click(screen.getByRole("button", { name: "Accept" }));
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(vi.mocked(api.post).mock.calls[0]![0]).toBe(`/novel/${BOOK_ID}/scenes/accept`);
  });
});

describe("dropping a scene where there is no card, in the narrative view", () => {
  const OUTLINE = "outline-[color:var(--primary)]";
  const card = (title: string) =>
    screen.getByRole("button", { name: new RegExp(`^Open scene \\d+: ${title}$`) }).closest("[draggable]")!;
  const drop = (onto: Element, dragged: string) => fireEvent.drop(onto, { dataTransfer: { getData: () => dragged } });
  const over = (area: Element) => fireEvent.dragOver(area, { dataTransfer: {} });
  const move = (id: string) => `/novel/${BOOK_ID}/scenes/${id}/move`;
  const withoutScenes = (...ids: string[]) =>
    useNovelStore.setState({ scenes: book().scenes.filter((s) => !ids.includes(s.id)) });

  beforeEach(() => {
    vi.mocked(api.post).mockResolvedValue([]);
  });

  it("sends a scene dropped on a chapter's heading or on its row to the end of that chapter, with one move", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    drop(screen.getByRole("heading", { name: "Chapter 2" }), "s1");
    expect(api.post).toHaveBeenLastCalledWith(move("s1"), { chapterId: "chapter-s4", afterSceneId: "s4" });
    // The row: what holds the chapter's cards. A proposal is a scene of the chapter too.
    drop(card("Harbour").parentElement!, "s2");
    expect(api.post).toHaveBeenLastCalledWith(move("s2"), { chapterId: "chapter-s3", afterSceneId: "p" });
    expect(api.post).toHaveBeenCalledTimes(2);

    // Already the chapter's last scene, or no scene of the book: nothing is sent.
    drop(chapter("The storm"), "s4");
    drop(chapter("The storm"), "some text");
    expect(api.post).toHaveBeenCalledTimes(2);
  });

  it("leaves a drop on a card as it was: that card's place, one request, and none for a card dropped on itself", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    drop(card("Harbour"), "s4");
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(move("s4"), { chapterId: "chapter-s3", afterSceneId: null });
    drop(card("Harbour"), "s3");
    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it("shows a box saying so in a chapter with no scene, and takes a drop there", () => {
    withoutScenes("s3", "p");
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.getAllByText("Drop a scene here")).toHaveLength(1);
    drop(within(chapter("Chapter 1")).getByText("Drop a scene here"), "s1");
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(move("s1"), { chapterId: "chapter-s3", afterSceneId: null });
  });

  it("sends a scene dropped on the loose scenes' row to the end of them", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    drop(card("Loose").parentElement!, "s4");
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(move("s4"), { chapterId: null, afterSceneId: "s1" });
  });

  it("offers a strip before the first chapter while a scene is dragged, when no scene is loose", () => {
    const STRIP = "Drop here to place it before the first chapter";
    withoutScenes("s1");
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.queryByText(STRIP)).not.toBeInTheDocument();

    fireEvent.drag(card("Thunder"));
    const strip = screen.getByText(STRIP);
    expect(strip.compareDocumentPosition(chapter("Before")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    drop(strip, "s4");
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(move("s4"), { chapterId: null, afterSceneId: null });
    fireEvent.dragEnd(card("Thunder"));
    expect(screen.queryByText(STRIP)).not.toBeInTheDocument();

    // A loose scene has a row of its own to drop on; a book with no chapter has no first chapter.
    act(() => useNovelStore.setState(book()));
    fireEvent.drag(card("Thunder"));
    expect(screen.queryByText(STRIP)).not.toBeInTheDocument();
    act(() => useNovelStore.setState({ chapters: [], scenes: [scene("a", 0, { title: "Alone" })] }));
    fireEvent.drag(card("Alone"));
    expect(screen.queryByText(STRIP)).not.toBeInTheDocument();
  });

  it("draws a line beside the card a dragged scene is over: after it when dragged down the book, before it when dragged up", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const line = (title: string) => card(title).querySelector("[data-landing]")?.getAttribute("data-landing");
    over(card("A letter"));
    expect(line("A letter")).toBeUndefined();

    fireEvent.dragStart(card("Loose"), { dataTransfer: { setData: vi.fn() } });
    over(card("A letter"));
    expect(line("A letter")).toBe("after");
    fireEvent.dragLeave(card("A letter"));
    expect(line("A letter")).toBeUndefined();
    fireEvent.dragEnd(card("Loose"));

    fireEvent.dragStart(card("A letter"), { dataTransfer: { setData: vi.fn() } });
    over(card("Loose"));
    expect(line("Loose")).toBe("before");
    fireEvent.dragEnd(card("A letter"));
    expect(line("Loose")).toBeUndefined();
  });

  it("outlines the chapter, or the loose row, under the pointer while a scene is dragged, and only then", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const loose = card("Loose").parentElement!;
    over(chapter("The storm"));
    expect(chapter("The storm")).not.toHaveClass(OUTLINE);

    fireEvent.drag(card("Loose"));
    over(screen.getByRole("heading", { name: "Chapter 2" }));
    expect(chapter("The storm")).toHaveClass(OUTLINE);
    expect(chapter("Chapter 1")).not.toHaveClass(OUTLINE);
    over(card("A letter"));
    expect(chapter("Chapter 1")).toHaveClass(OUTLINE);
    expect(chapter("The storm")).not.toHaveClass(OUTLINE);
    fireEvent.dragLeave(chapter("Chapter 1"));
    expect(chapter("Chapter 1")).not.toHaveClass(OUTLINE);
    over(loose);
    expect(loose).toHaveClass(OUTLINE);

    fireEvent.dragEnd(card("Loose"));
    expect(loose).not.toHaveClass(OUTLINE);
  });

  it("has none of it in the chronological view: no box, no strip, no outline", () => {
    withoutScenes("s1", "s3", "p");
    useNovelStore.setState({ sceneViewMode: "chronological" });
    render(<ScenesSection bookId={BOOK_ID} />);
    fireEvent.drag(card("Thunder"));
    over(card("Old days").parentElement!);
    expect(screen.queryByText(/^Drop /)).not.toBeInTheDocument();
    expect(card("Old days").parentElement!).not.toHaveClass(OUTLINE);
    drop(card("Old days").parentElement!, "s4");
    expect(api.post).not.toHaveBeenCalled();
  });
});

describe("an empty chapter", () => {
  it("is added from the toolbar with one request, at the end of the book, and shows its heading and a box that takes a drop", async () => {
    const user = userEvent.setup();
    const { chapters } = book();
    const added: ChapterRow = { ...chapters[0]!, id: "chapter-new", kind: "chapter", title: null, orderIndex: 3 };
    vi.mocked(api.post).mockResolvedValueOnce({ chapters: [...chapters, added], scenes: [] } satisfies ChapterChange);
    const { container } = render(<ScenesSection bookId={BOOK_ID} />);

    await user.click(screen.getByRole("button", { name: "+ New chapter" }));
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(`/novel/${BOOK_ID}/chapters`, {});
    expect(api.get).not.toHaveBeenCalled();
    expect(headings()).toEqual(["Prologue", "Chapter 1", "Chapter 2", "Chapter 3"]);
    expect(within(chapter("Chapter 3")).getByText("0 scenes")).toBeInTheDocument();

    vi.mocked(api.post).mockResolvedValue([]);
    fireEvent.drop(within(chapter("Chapter 3")).getByText("Drop a scene here"), { dataTransfer: { getData: () => "s1" } });
    expect(api.post).toHaveBeenLastCalledWith(`/novel/${BOOK_ID}/scenes/s1/move`, { chapterId: "chapter-new", afterSceneId: null });
    expectNamed(container);
  });

  it("is not offered in the chronological view, which shows no chapters", () => {
    useNovelStore.setState({ sceneViewMode: "chronological" });
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.queryByRole("button", { name: "+ New chapter" })).not.toBeInTheDocument();
  });
});

describe("moving a whole chapter, in the narrative view", () => {
  const REORDER = `/novel/${BOOK_ID}/chapters/reorder`;
  const STRIP = "Drop here to place it before the first chapter";
  const OUTLINE = "outline-[color:var(--primary)]";
  const card = (title: string) =>
    screen.getByRole("button", { name: new RegExp(`^Open scene \\d+: ${title}$`) }).closest("[draggable]")!;
  /** The grip of a chapter's heading: what is dragged to move the chapter. */
  const grip = (name: string) => chapter(name).querySelector("[draggable]")!;
  const grab = (name: string) => fireEvent.dragStart(grip(name), { dataTransfer: { setData: vi.fn() } });
  /** A chapter dropped: its id travels under its own type, and `text/plain` is empty. */
  const dropChapter = (onto: Element, chapterId: string) =>
    fireEvent.drop(onto, { dataTransfer: { getData: (type: string) => (type === "application/x-chapter" ? chapterId : "") } });
  /** The pointer over an element, in the upper or the lower half of its chapter: every box is 100 high (below). */
  const over = (onto: Element, half: "upper" | "lower") => {
    const event = createEvent.dragOver(onto, { dataTransfer: {} });
    Object.defineProperty(event, "clientY", { value: half === "upper" ? 20 : 80 });
    fireEvent(onto, event);
  };
  /** The lines showing: the chapter each is in, its end of that chapter, its words. */
  const lines = () =>
    screen.queryAllByText(/ lands here$/).map((pill) => {
      const line = pill.parentElement!;
      const end = line.classList.contains("-top-1.5") ? "above" : line.classList.contains("-bottom-1.5") ? "below" : "?";
      return `${end} ${line.closest("[role=group]")!.getAttribute("aria-label")}: ${pill.textContent}`;
    });
  /** The timeline: what holds the chapters, and the gaps between them. */
  const timeline = () => chapter("Before").parentElement!;

  beforeEach(() => {
    // The API's answer: the chapters in the order asked for.
    vi.mocked(api.post).mockImplementation((async (_url: string, body: { ids: string[] }) =>
      body.ids.map((id, orderIndex) => ({
        ...useNovelStore.getState().chapters.find((c) => c.id === id)!,
        orderIndex,
      }))) as typeof api.post);
    // jsdom has no layout: every element is a box from 0 to 100.
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 0, height: 100 } as DOMRect);
  });
  afterEach(() => void vi.restoreAllMocks());

  it("carries the chapter's id under its own type, never as a scene's", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const setData = vi.fn();
    fireEvent.dragStart(grip("The storm"), { dataTransfer: { setData } });
    expect(setData.mock.calls).toEqual([["application/x-chapter", "chapter-s4"]]);
  });

  it("shows one line in the gap the pointer's half says, naming the chapter dragged, and outlines no chapter", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    const outlined = () => screen.getAllByRole("group").filter((g) => g.classList.contains(OUTLINE));
    expect(chapter("Before")).not.toHaveClass("opacity-40");
    grab("The storm");
    expect(chapter("The storm")).toHaveClass("opacity-40");
    expect(lines()).toEqual([]);

    // Above the first chapter, on a card as on the chapter itself.
    over(chapter("Before"), "upper");
    expect(lines()).toEqual(["above Before: Chapter 2 lands here"]);
    over(card("Old days"), "upper");
    expect(lines()).toEqual(["above Before: Chapter 2 lands here"]);
    expect(outlined()).toEqual([]);
    // The gap between two chapters, from either side of it.
    over(screen.getByRole("heading", { name: "Prologue" }), "lower");
    expect(lines()).toEqual(["below Before: Chapter 2 lands here"]);
    over(chapter("Chapter 1"), "upper");
    expect(lines()).toEqual(["above Chapter 1: Chapter 2 lands here"]);
    expect(outlined()).toEqual([]);
    // The two gaps around the chapter dragged: nothing would change.
    over(chapter("Chapter 1"), "lower");
    expect(lines()).toEqual([]);
    over(chapter("The storm"), "upper");
    over(chapter("The storm"), "lower");
    expect(lines()).toEqual([]);

    // A gap between chapters keeps the line; the loose scenes and what is outside the timeline end it.
    over(chapter("Before"), "lower");
    const leave = createEvent.dragLeave(chapter("Before"));
    Object.defineProperty(leave, "relatedTarget", { value: timeline() });
    fireEvent(chapter("Before"), leave);
    over(timeline(), "upper");
    expect(lines()).toEqual(["below Before: Chapter 2 lands here"]);
    over(card("Loose"), "lower");
    expect(lines()).toEqual([]);
    over(chapter("Before"), "lower");
    fireEvent.dragLeave(timeline());
    expect(lines()).toEqual([]);
    over(chapter("Before"), "lower");
    fireEvent.dragEnd(grip("The storm"));
    expect(lines()).toEqual([]);
    expect(chapter("The storm")).not.toHaveClass("opacity-40");

    // A chapter of another kind is named by its kind; below the last chapter.
    grab("Before");
    over(chapter("Chapter 1"), "upper");
    expect(lines()).toEqual([]);
    over(chapter("The storm"), "lower");
    expect(lines()).toEqual(["below The storm: Prologue lands here"]);
  });

  it("draws the line over the gap, taking no room: out of the flow, with no height, and never under the pointer", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    grab("The storm");
    over(chapter("Before"), "upper");
    const line = screen.getByText("Chapter 2 lands here").parentElement!;
    expect(line).toHaveClass("absolute", "h-0", "pointer-events-none");
    expect(chapter("Before")).toHaveClass("relative");
  });

  it.each([
    ["before the first chapter, released on a card", "The storm", "chapter-s4", "Before", "upper", () => card("Old days"), ["chapter-s4", "chapter-s2", "chapter-s3"]],
    ["between two, released on the line", "The storm", "chapter-s4", "Before", "lower", () => screen.getByText(/ lands here$/), ["chapter-s2", "chapter-s4", "chapter-s3"]],
    ["between two, released on the gap", "Before", "chapter-s2", "The storm", "upper", timeline, ["chapter-s3", "chapter-s2", "chapter-s4"]],
    ["after the last chapter, released on a heading", "Before", "chapter-s2", "The storm", "lower", () => screen.getByRole("heading", { name: "Chapter 1" }), ["chapter-s3", "chapter-s4", "chapter-s2"]],
  ] as const)("lands the chapter at the line with one reorder: %s", async (_where, moved, movedId, under, half, released, ids) => {
    render(<ScenesSection bookId={BOOK_ID} />);
    grab(moved);
    over(chapter(under), half);
    await act(async () => void dropChapter(released(), movedId));
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith(REORDER, { ids });
    expect(api.get).not.toHaveBeenCalled();
    expect(lines()).toEqual([]);
    // The scenes follow their chapter.
    expect(within(chapter("The storm")).getByRole("button", { name: /^Open scene \d+: Thunder$/ })).toBeInTheDocument();
  });

  it("sends nothing for a chapter dropped while no line shows, or for an id that is no chapter", () => {
    render(<ScenesSection bookId={BOOK_ID} />);
    // No drag of a chapter under way.
    dropChapter(chapter("Before"), "chapter-s4");
    grab("The storm");
    // Not over a chapter yet; on itself; in a gap beside itself; on the loose scenes.
    dropChapter(chapter("Before"), "chapter-s4");
    over(card("Thunder"), "upper");
    dropChapter(card("Thunder"), "chapter-s4");
    over(chapter("Chapter 1"), "lower");
    dropChapter(chapter("Chapter 1"), "chapter-s4");
    over(chapter("Before"), "upper");
    over(card("Loose"), "upper");
    dropChapter(card("Loose"), "chapter-s4");
    dropChapter(card("Loose").parentElement!, "chapter-s4");
    over(chapter("Before"), "upper");
    dropChapter(chapter("Before"), "s1");
    expect(api.post).not.toHaveBeenCalled();
  });

  it("moves a chapter up or down from its heading, without a drag, and offers neither past the ends", async () => {
    const user = userEvent.setup();
    const { container } = render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.getByRole("button", { name: "Move Before up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move The storm down" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Move Chapter 1 up" }));
    expect(api.post).toHaveBeenLastCalledWith(REORDER, { ids: ["chapter-s3", "chapter-s2", "chapter-s4"] });
    expect(headings()).toEqual(["Chapter 1", "Prologue", "Chapter 2"]);

    await user.click(screen.getByRole("button", { name: "Move Before down" }));
    expect(api.post).toHaveBeenLastCalledWith(REORDER, { ids: ["chapter-s3", "chapter-s4", "chapter-s2"] });
    expect(api.post).toHaveBeenCalledTimes(2);
    expectNamed(container);
  });

  it("offers no strip for the loose scenes while a chapter is dragged", () => {
    useNovelStore.setState({ scenes: book().scenes.filter((s) => s.id !== "s1") });
    render(<ScenesSection bookId={BOOK_ID} />);
    grab("The storm");
    fireEvent.drag(grip("The storm"));
    expect(screen.queryByText(STRIP)).not.toBeInTheDocument();
    fireEvent.dragEnd(grip("The storm"));

    // The next drag is a scene's again.
    fireEvent.drag(card("Thunder"));
    expect(screen.getByText(STRIP)).toBeInTheDocument();
  });

  it("marks the chapter a drop has just moved, for a moment, and no chapter after a scene's drop", async () => {
    vi.useFakeTimers();
    try {
      render(<ScenesSection bookId={BOOK_ID} />);
      grab("The storm");
      over(chapter("Before"), "upper");
      await act(async () => void dropChapter(chapter("Before"), "chapter-s4"));
      expect(chapter("The storm")).toHaveClass("animate-pulse");
      expect(chapter("Before")).not.toHaveClass("animate-pulse");
      act(() => void vi.advanceTimersByTime(2000));
      expect(chapter("The storm")).not.toHaveClass("animate-pulse");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("chapters in the chronological view", () => {
  it("shows no headings: each card carries its chapter's number or kind, the full title on hover", () => {
    useNovelStore.setState({ sceneViewMode: "chronological" });
    render(<ScenesSection bookId={BOOK_ID} />);
    expect(screen.queryByRole("heading", { level: 3 })).not.toBeInTheDocument();
    expect(screen.getByText("Ch. 2")).toHaveAttribute("title", "Chapter 2 · The storm");
    expect(screen.getByText("Prologue")).toHaveAttribute("title", "Prologue · Before");
    expect(screen.getAllByText("Ch. 1").map((el) => el.title)).toEqual(["Chapter 1", "Chapter 1"]);
    // "Here" means the narrative order: nothing starts a chapter from this view.
    expect(screen.queryByRole("button", { name: /Start a chapter/ })).not.toBeInTheDocument();
  });
});

describe("a scene opened from either view", () => {
  // Told in the order s1, p, s2; s2 happens first.
  const told = [
    scene("s1", 0, { title: "Harbour", chronologicalOrder: 2 }),
    scene("p", 1, { title: "A letter", status: "proposed", chronologicalOrder: 1 }),
    scene("s2", 2, { title: "Old days", chronologicalOrder: 0 }),
  ];

  it.each(["narrative", "chronological"] as const)(
    "shows its narrative number, the one Ink uses, from the %s view",
    (sceneViewMode) => {
      useNovelStore.setState({ chapters: [], scenes: told, sceneViewMode, openSceneId: "s2" });
      render(<ScenesSection bookId={BOOK_ID} />);
      expect(screen.getByText("3.")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Scene 3: Old days" })).toHaveAttribute("aria-current", "true");
      expect(screen.getAllByRole("button", { name: /^Scene \d+: / }).map((chip) => chip.textContent)).toEqual(["1", "2", "3"]);
      expect(screen.getByRole("button", { name: "Scene 2: A letter" })).toBeInTheDocument();
    },
  );
});
