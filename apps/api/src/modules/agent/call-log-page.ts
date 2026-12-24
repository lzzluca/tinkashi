import { createHash } from "node:crypto";
import type { llmCall } from "../../db/schema.js";

// ============================================================
// The log of LLM calls as one static HTML page, for the owner: a pure
// function of the rows. Everything in a row was written by a tester or a
// model, so every value goes through `esc` and the page forbids scripts
// outright: text is shown, never run.
// ============================================================

/** A logged call with the names the page shows instead of ids. */
export type LoggedCall = Omit<typeof llmCall.$inferSelect, "userId" | "bookId"> & {
  email: string;
  bookTitle: string;
};

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Text made safe as HTML content and inside a quoted attribute. */
export const esc = (value: unknown): string => String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]!);

const CSS = `
body { font: 14px/1.5 system-ui, sans-serif; margin: 2rem auto; max-width: 70rem; padding: 0 1rem; color: #222; }
h1 { font-size: 1.2rem; } h2 { font-size: 1rem; margin-top: 2rem; } h3 { font-size: .9rem; color: #555; }
details { border: 1px solid #ddd; border-radius: 6px; margin: .4rem 0; padding: .3rem .6rem; }
details.call { margin-left: 1.2rem; background: #fafafa; }
summary { cursor: pointer; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f2f2f2; padding: .5rem; border-radius: 4px; }
.failed { color: #b00020; } .meta { color: #666; }
`;
const CSS_HASH = createHash("sha256").update(CSS).digest("base64");

/** A message of the request: its text as text, anything else (tool calls, results) as JSON. */
function messageText(message: unknown): { role: string; text: string } {
  const { role, content } = message as { role?: unknown; content?: unknown };
  const parts = Array.isArray(content) ? content : [content];
  const text = parts
    .map((part: unknown) => {
      if (typeof part === "string") return part;
      const text = (part as { type?: unknown; text?: unknown } | null)?.text;
      return typeof text === "string" ? text : JSON.stringify(part, null, 2);
    })
    .join("\n");
  return { role: String(role), text };
}

/** What the user asked in the turn: the last user message of its first call. */
function question(calls: LoggedCall[]): string {
  const asked = calls[0]!.messages.map(messageText).filter((m) => m.role === "user").at(-1)?.text ?? "";
  return asked.length > 120 ? `${asked.slice(0, 120)}…` : asked;
}

const time = (iso: string) => new Date(iso).toISOString().slice(11, 19);
const day = (iso: string) => new Date(iso).toISOString().slice(0, 10);

function renderCall(call: LoggedCall): string {
  const cached = call.cachedInputTokens === null ? "" : ` (${call.cachedInputTokens} cached)`;
  const tokens = `${call.inputTokens ?? "?"} in${cached} / ${call.outputTokens ?? "?"} out`;
  return `<details class="call">
<summary><strong>${esc(call.role)}</strong> <span class="meta">${esc(time(call.createdAt))} · ${esc(call.provider)} ${esc(call.model)} · ${esc(tokens)} · ${esc((call.durationMs / 1000).toFixed(1))} s</span>${call.error === null ? "" : ` <span class="failed">${esc(call.error)}</span>`}</summary>
<h3>System prompt</h3><pre>${esc(call.system)}</pre>
<h3>Messages</h3>${call.messages
    .map(messageText)
    .map((m) => `<pre><strong>${esc(m.role)}</strong>\n${esc(m.text)}</pre>`)
    .join("")}
<h3>Response</h3><pre>${esc(call.responseText)}</pre>
${call.toolCalls.map((t) => `<pre><strong>tool call: ${esc(t.toolName)}</strong>\n${esc(t.input)}</pre>`).join("")}
</details>`;
}

function renderTurn(calls: LoggedCall[]): string {
  const [first] = calls as [LoggedCall, ...LoggedCall[]];
  const failed = calls.some((c) => c.error !== null);
  return `<details class="turn">
<summary>${esc(time(first.createdAt))} · <em>${esc(first.bookTitle)}</em> · ${esc(question(calls))} <span class="meta">(${calls.length} calls)</span>${failed ? ' <span class="failed">failed</span>' : ""}</summary>
${calls.map(renderCall).join("\n")}
</details>`;
}

/** Groups in the order of first appearance. */
function groupBy<T>(items: T[], key: (item: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
  return [...groups];
}

/**
 * The page: days newest first, then users, then each turn with its calls in
 * the order they were made.
 */
export function renderCallLog(calls: LoggedCall[], about: { database: string; generatedAt: string }): string {
  const oldestFirst = [...calls].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const days = groupBy(oldestFirst, (c) => day(c.createdAt)).reverse();
  const body = days
    .map(
      ([date, ofDay]) =>
        `<h2>${esc(date)}</h2>` +
        groupBy(ofDay, (c) => c.email)
          .map(
            ([email, ofUser]) =>
              `<h3>${esc(email)}</h3>` +
              groupBy(ofUser, (c) => c.turnId)
                .map(([, ofTurn]) => renderTurn(ofTurn))
                .join("\n"),
          )
          .join("\n"),
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'sha256-${CSS_HASH}'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>LLM calls</title>
<style>${CSS}</style>
</head>
<body>
<h1>LLM calls</h1>
<p class="meta">Database ${esc(about.database)} · generated ${esc(about.generatedAt)} · ${calls.length} calls. Times are UTC.</p>
${body || "<p>No calls.</p>"}
</body>
</html>
`;
}
