// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNamed } from "../test/names";
import { useUIStore } from "../store/useUIStore";
import TrialBar from "./TrialBar";

afterEach(cleanup);
beforeEach(() => useUIStore.setState({ isSettingsOpen: false, settingsTab: "ambience" }));

describe("TrialBar", () => {
  it("is a named progress bar that says in words how much of the trial is used", () => {
    render(<TrialBar trial={{ percentUsed: 42, low: false, welcome: null }} />);
    const bar = screen.getByRole("progressbar", { name: "Trial: 42% used" });
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(bar).toHaveAttribute("aria-valuetext", "42% used");
    expect(screen.getByText("Trial: 42% used")).toBeVisible();
    expect(bar).not.toHaveAttribute("data-low");
  });

  it("changes past 85%, in words as well as in colour", () => {
    render(<TrialBar trial={{ percentUsed: 85, low: true, welcome: null }} />);
    const bar = screen.getByRole("progressbar", { name: "Trial: 85% used, almost over" });
    expect(bar).toHaveAttribute("data-low");
    expect(screen.getByText("Trial: 85% used, almost over")).toBeVisible();
  });

  it("says when nothing is left", () => {
    render(<TrialBar trial={{ percentUsed: 100, low: true, welcome: null }} />);
    expect(screen.getByRole("progressbar", { name: "Trial used up" })).toHaveAttribute("aria-valuenow", "100");
  });

  it("links to Settings, on the Model tab, to add a key", async () => {
    const { container } = render(<TrialBar trial={{ percentUsed: 10, low: false, welcome: null }} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Add your key" }));
    expect(useUIStore.getState()).toMatchObject({ isSettingsOpen: true, settingsTab: "model" });
    expectNamed(container);
  });
});
