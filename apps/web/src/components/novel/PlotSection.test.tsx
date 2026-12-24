// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { BOOK_ID, meta } from "../../test/scenes";

vi.mock("../../lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  streamNDJSON: vi.fn(),
}));
const { useNovelStore } = await import("../../store/useNovelStore");
const PlotSection = (await import("./PlotSection")).default;

// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);

describe("PlotSection", () => {
  it("ties the plot to the label on screen, and has no field for objectives", () => {
    useNovelStore.setState({ bookId: BOOK_ID, meta: meta({ plot: "A woman comes home." }) });
    render(<PlotSection bookId={BOOK_ID} />);
    expect(screen.getByRole("textbox", { name: "Plot Overview" })).toHaveValue("A woman comes home.");
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
  });
});
