// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Book } from "@ink/shared";
import { expectNamed } from "../test/names";
import { expectGuideLink } from "../test/guide";
import { installDialog } from "../test/dialog";
import { SUPPORT_URL } from "../lib/support";
import { FEEDBACK_EMAIL } from "../lib/feedback";

vi.mock("../lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue([]), post: vi.fn(), patch: vi.fn(), del: vi.fn() },
  getToken: () => null,
  setToken: vi.fn(),
  onUnauthorized: vi.fn(),
  streamNDJSON: vi.fn(),
}));
const { useBookStore } = await import("../store/useBookStore");
const { useUIStore } = await import("../store/useUIStore");
const { useAuthStore } = await import("../store/useAuthStore");
const LoginScreen = (await import("./LoginScreen")).default;
const LeftSidebar = (await import("./LeftSidebar")).default;
const ErrorBanner = (await import("./ErrorBanner")).default;

const BOOK: Book = { id: "6237b686-cf6b-4fe1-b5f5-290175e17835", ownerId: "u1", title: "The Harbour", createdAt: "2026-11-13" };

installDialog();
// Without vitest globals, testing-library does not unmount between tests by itself.
afterEach(cleanup);
beforeEach(() => {
  useBookStore.setState({ books: [BOOK], activeBookId: BOOK.id });
  useUIStore.setState({ isLeftSidebarOpen: true, error: null });
});

describe("the shell, by role and name", () => {
  it("the login fields", () => {
    const { container } = render(<LoginScreen />);
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expectNamed(container);
  });

  it("the login and the register screens say where to send feedback, the address a mail link", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    const line = () => screen.getByText(/^This is a test version\. Tell us what works and what doesn't:/);
    const link = () => within(line()).getByRole("link", { name: FEEDBACK_EMAIL });
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
    expect(line()).toContainElement(link());
    expect(link()).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);

    await user.click(screen.getByRole("button", { name: "Need an account? Register" }));
    expect(screen.getByRole("button", { name: "Register" })).toBeInTheDocument();
    expect(line()).toContainElement(link());
    expect(link()).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);
  });

  it("the login screen says what to do for a forgotten password: write to the feedback address; the register form does not", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    const line = screen.getByText(/^Forgot your password\? Write to/);
    expect(within(line).getByRole("link", { name: FEEDBACK_EMAIL })).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);
    await user.click(screen.getByRole("button", { name: "Need an account? Register" }));
    expect(screen.queryByText(/Forgot your password/)).not.toBeInTheDocument();
  });

  it("the register form asks for a password of 10 characters and says so; the login form asks for none", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    expect(screen.getByLabelText("Password")).not.toHaveAttribute("minlength");
    expect(screen.queryByText("At least 10 characters.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Need an account? Register" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("minlength", "10");
    // Under the field and tied to it, so it is still there, and read out, once the user types.
    await user.type(screen.getByLabelText("Password"), "abc");
    expect(screen.getByText("At least 10 characters.")).toBeVisible();
    expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("At least 10 characters.");
  });

  it("the register form says that registering accepts the Terms and that the Privacy notice says what Tinkashi keeps, each linking its page of the site in a new tab; no box to tick", async () => {
    const user = userEvent.setup();
    const register = vi.fn().mockResolvedValue(undefined);
    useAuthStore.setState({ register });
    render(<LoginScreen />);
    expect(screen.queryByText(/^By registering you accept/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Need an account? Register" }));
    expect(screen.getByText(/^By registering you accept the/)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    for (const [name, href] of [["Privacy notice", "/privacy/"], ["Terms", "/terms/"]] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await user.type(screen.getByRole("textbox", { name: "Email" }), "new@writing.app");
    await user.type(screen.getByLabelText("Password"), "a-long-password");
    await user.click(screen.getByRole("button", { name: "Register" }));
    expect(register).toHaveBeenCalledWith("new@writing.app", "a-long-password");
  });

  it("the left sidebar's foot shows the account's initial, the email only as its tooltip and for screen readers (#507)", () => {
    useAuthStore.setState({ user: { id: "u1", email: "writer@writing.app", authProvider: "password", createdAt: "2026-12-17" } });
    render(<LeftSidebar />);
    const account = screen.getByTitle("writer@writing.app");
    expect(account).toHaveTextContent("W");
    expect(within(account).getByText("writer@writing.app")).toHaveClass("sr-only");
  });

  it("the left sidebar: the book selector, new book, collapse, settings", () => {
    const { container } = render(<LeftSidebar />);
    expectNamed(container);
    expect(screen.getByRole("combobox", { name: "Book" })).toHaveValue(BOOK.id);
    expect(screen.getByRole("button", { name: "New book" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Collapse Novel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Settings" })).toBeInTheDocument();
  });

  it("the left sidebar's sections: Instructions is the fifth, after Notes, and opens the book's instructions", async () => {
    const user = userEvent.setup();
    render(<LeftSidebar />);
    const sections = within(screen.getByRole("navigation")).getAllByRole("button").map((b) => b.textContent);
    expect(sections).toEqual(["Scenes", "Plot", "Characters", "Notes", "Instructions"]);
    await user.click(screen.getByRole("button", { name: "Instructions" }));
    expect(useUIStore.getState().activeSection).toBe("instructions");
  });

  it("the left sidebar's foot: a Feedback link that opens a mail to the feedback address, and nothing more", () => {
    render(<LeftSidebar />);
    expect(FEEDBACK_EMAIL).toBe("feedback@tinkashi.com");
    expect(screen.getByRole("link", { name: "Feedback" })).toHaveAttribute("href", `mailto:${FEEDBACK_EMAIL}`);
  });

  it("the left sidebar's foot: a Guide link that opens the guide in a new tab", () => {
    render(<LeftSidebar />);
    expectGuideLink(screen.getByRole("link", { name: "Guide" }), "/guide/");
  });

  // Issue #360: a way to support the app, beside the Guide. A plain link: no script of the payment service is loaded.
  it("the left sidebar's foot: a Donate link that opens the owner's donation page in a new tab", () => {
    render(<LeftSidebar />);
    expectGuideLink(screen.getByRole("link", { name: "Donate" }), SUPPORT_URL);
    expect(SUPPORT_URL).toBe("https://paypal.me/lzzluca");
  });

  it("the error banner's dismiss button", () => {
    useUIStore.setState({ error: "Can't reach the server." });
    const { container } = render(<ErrorBanner />);
    expectNamed(container);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
  });
});
