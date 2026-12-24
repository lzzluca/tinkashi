import { describe, expect, it } from "vitest";
import { renderCallLog, type LoggedCall } from "./call-log-page.js";

const call = (over: Partial<LoggedCall>): LoggedCall => ({
  id: "c1",
  turnId: "t1",
  email: "anna@test.local",
  bookTitle: "The harbour",
  role: "chat",
  provider: "llm",
  model: "deepseek-chat",
  system: "You are Ink.",
  messages: [{ role: "user", content: [{ type: "text", text: "Write scene 1" }] }],
  responseText: "",
  toolCalls: [],
  inputTokens: 10,
  cachedInputTokens: 4,
  outputTokens: 5,
  durationMs: 1200,
  error: null,
  createdAt: "2026-11-13T10:00:00.000Z",
  ...over,
});

const page = (calls: LoggedCall[]) => renderCallLog(calls, { database: "ink_test", generatedAt: "2026-11-13T12:00:00.000Z" });

describe("the call log page", () => {
  it("shows a turn with its calls nested under it, by day and user", () => {
    const html = page([
      call({ toolCalls: [{ toolName: "editScenes", input: '{"sceneIds":["5d0e77a2"]}' }] }),
      call({ id: "c2", role: "writer", model: "deepseek-reasoner", system: "You are the writer.", responseText: "She left at dawn.", createdAt: "2026-11-13T10:00:05.000Z" }),
      call({ id: "c3", turnId: "t2", email: "bruno@test.local", error: "stopped", createdAt: "2026-11-12T09:00:00.000Z" }),
    ]);

    expect(html.match(/<details class="turn"/g)).toHaveLength(2);
    expect(html.match(/<details class="call"/g)).toHaveLength(3);
    // Newest day first; within the turn, the calls in the order they were made.
    const at = (text: string) => html.indexOf(text);
    expect(at("2026-11-13")).toBeLessThan(at("2026-11-12"));
    expect(at("anna@test.local")).toBeLessThan(at("You are Ink."));
    expect(at("You are Ink.")).toBeLessThan(at("You are the writer."));
    expect(at("You are the writer.")).toBeLessThan(at("bruno@test.local"));
    for (const shown of ["The harbour", "Write scene 1", "editScenes", "She left at dawn.", "deepseek-reasoner", "10 in (4 cached) / 5 out", "1.2 s", "stopped", "ink_test"]) {
      expect(html).toContain(shown);
    }
  });

  it("shows what a tester or a model wrote as text: nothing of it is markup", () => {
    const html = page([
      call({
        email: `"><script>alert(1)</script>@test.local`,
        bookTitle: "<b>bold</b>",
        system: "## Scene\n<script>alert('scene')</script>",
        messages: [{ role: "user", content: [{ type: "text", text: `<img src=x onerror="alert(2)">` }] }],
        responseText: "</pre><script>alert(3)</script>",
        toolCalls: [{ toolName: "<i>tool</i>", input: `{"a":"</pre><svg onload=alert(4)>"}` }],
        error: "<iframe src=javascript:alert(5)>",
      }),
    ]);

    expect(html).not.toMatch(/<(script|img|svg|iframe|b|i)[\s>]/i);
    expect(html).toContain("&lt;script&gt;alert(&#39;scene&#39;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(2)&quot;&gt;");
    expect(html).toContain("&lt;/pre&gt;&lt;script&gt;alert(3)&lt;/script&gt;");
  });

  it("forbids scripts and every outside resource, whatever the rows hold", () => {
    const html = page([]);
    expect(html).toMatch(/<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'sha256-[^']+'; base-uri 'none'; form-action 'none'">/);
    expect(html).toContain("No calls");
  });
});
