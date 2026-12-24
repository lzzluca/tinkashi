import { useState } from "react";
import { PASSWORD_MIN_CHARACTERS } from "@ink/shared";
import { useAuthStore } from "../store/useAuthStore";
import FeedbackLine from "./FeedbackLine";

export default function LoginScreen() {
  const { login, register, error, loading, clearError } = useAuthStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      if (mode === "login") await login(email, password);
      else await register(email, password);
    } catch {
      // error is surfaced in the store
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center text-[var(--ink)]">
      <form
        onSubmit={submit}
        className="panel w-full max-w-sm space-y-4 p-6"
      >
        <h1 className="text-xl font-semibold">Tinkashi</h1>
        <p className="text-sm text-[var(--ink-muted)]">
          {mode === "login" ? "Log in to your account" : "Create a new account"}
        </p>

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          className="w-full rounded-md border border-[var(--hairline)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--ink)] outline-none"
        />
        <input
          type="password"
          required
          minLength={mode === "register" ? PASSWORD_MIN_CHARACTERS : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          aria-describedby={mode === "register" ? "password-hint" : undefined}
          className="w-full rounded-md border border-[var(--hairline)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--ink)] outline-none"
        />
        {mode === "register" && (
          <p id="password-hint" className="-mt-2 text-xs text-[var(--ink-muted)]">
            At least {PASSWORD_MIN_CHARACTERS} characters.
          </p>
        )}

        {error && <p className="text-sm text-[var(--error)]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[var(--primary)] px-3 py-2 text-sm font-medium text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {loading ? "…" : mode === "login" ? "Log in" : "Register"}
        </button>
        {mode === "register" && (
          // A line, not a box to tick (issue #505): the notice is one click away, on the site's page, and nothing stands in the way.
          <p className="-mt-2 text-center text-xs text-[var(--ink-muted)]">
            By registering you accept the{" "}
            <a href="/terms/" target="_blank" rel="noopener noreferrer" className="underline">Terms</a>. The{" "}
            <a href="/privacy/" target="_blank" rel="noopener noreferrer" className="underline">Privacy notice</a> says what Tinkashi keeps.
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            clearError();
          }}
          className="w-full text-center text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          {mode === "login"
            ? "Need an account? Register"
            : "Already have an account? Log in"}
        </button>

        {mode === "login" && <FeedbackLine text="Forgot your password? Write to" className="text-center" />}

        <FeedbackLine className="border-t border-[var(--hairline)] pt-3 text-center" />
      </form>
    </div>
  );
}
