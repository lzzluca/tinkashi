import { generateText } from "ai";
import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { buildApp } from "../../app.js";
import { config } from "../../config.js";
import { db } from "../../db/index.js";
import { modelSettings, trial, trialDay } from "../../db/schema.js";
import { redactKey } from "../../lib/llm.js";
import { BudgetEndedError } from "../../lib/llm-budget.js";
import { sealSecret } from "../../lib/secret-box.js";
import { generates, mockLLM } from "../../test/mock-llm.js";
import { signedInUser } from "../../test/user.js";
import { deleteModelSettings, NO_LLM, resolveLLM } from "./model.service.js";
import { MAX_IN_FLIGHT, onTrial, readTrial, TRIAL_ENDED, TRIAL_PAUSED, trialGate, trialSource, trialSpentToday, trialUsage } from "./trial.service.js";

/** A day's ceiling no test reaches: the day's count is one row, shared by every test file of a run. */
const NO_CEILING = Number.MAX_SAFE_INTEGER;

async function newUserId(): Promise<string> {
  const app = await buildApp({ logger: false });
  const { id } = await signedInUser(app);
  await app.close();
  return id;
}

describe("trialSource", () => {
  const env = { apiKey: "sk-owner-0001", provider: "openai", model: "gpt-6-luna", tokens: 1000, dailyTokens: NO_CEILING };

  it("is the provider and model the env names, chat and writer, on the owner's key", async () => {
    const sent: { url: string; model: unknown; authorization: string | null }[] = [];
    const provider: typeof globalThis.fetch = async (input, init) => {
      sent.push({ url: String(input), model: JSON.parse(String(init?.body)).model, authorization: new Headers(init?.headers).get("authorization") });
      return new Response("{}", { status: 401 });
    };
    const source = trialSource(env, provider);
    expect(source.provider).toBe("OpenAI");
    const llm = source.llm();
    await generateText({ model: llm.chat, prompt: "Hi", maxOutputTokens: 16, maxRetries: 0 }).catch(() => undefined);
    expect(sent).toEqual([{ url: "https://api.openai.com/v1/responses", model: "gpt-6-luna", authorization: "Bearer sk-owner-0001" }]);
    expect([llm.name, llm.writerName]).toEqual(["GPT-6 Luna", "GPT-6 Luna"]);
  });

  it("refuses a provider or a model the catalogue does not hold, naming the variables", () => {
    expect(() => trialSource({ ...env, model: "gpt-unknown" })).toThrow(/TRIAL_PROVIDER.*TRIAL_MODEL/);
    expect(() => trialSource({ ...env, provider: "elsewhere" })).toThrow(/TRIAL_PROVIDER.*TRIAL_MODEL/);
  });
});

describe("trialGate", () => {
  it("lets calls in while tokens are left, adds what each used, then refuses", async () => {
    const userId = await newUserId();
    const gate = trialGate(userId, 100, NO_CEILING);

    await (await gate.enter())(60);
    expect(await readTrial(userId)).toEqual({ tokensUsed: 60, ended: false });
    // Still under the budget: this call goes, and overshoots by what it uses.
    await (await gate.enter())(60);
    expect((await readTrial(userId)).tokensUsed).toBe(120);

    await expect(gate.enter()).rejects.toBeInstanceOf(BudgetEndedError);
  });

  it("adds what calls of one account ending at once used: the stored count is their sum", async () => {
    const userId = await newUserId();
    const gate = trialGate(userId, 1000, NO_CEILING);
    const used = Array.from({ length: MAX_IN_FLIGHT }, (_, i) => 10 + i);

    // Twice: on an account with no row yet, then on its row.
    for (const round of [1, 2]) {
      const leaves = await Promise.all(used.map(() => gate.enter()));
      await Promise.all(leaves.map((leave, i) => leave(used[i]!)));

      expect((await readTrial(userId)).tokensUsed).toBe(round * used.reduce((sum, n) => sum + n, 0));
    }
  });

  it("keeps a call waiting while as many as allowed are in flight for the account", async () => {
    const userId = await newUserId();
    const gate = trialGate(userId, 100, NO_CEILING);
    const leaves = await Promise.all(Array.from({ length: MAX_IN_FLIGHT }, () => gate.enter()));

    let entered = false;
    const waiting = gate.enter().then((leave) => {
      entered = true;
      return leave;
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(entered).toBe(false);

    // Another account is not kept waiting: it enters while the first holds every slot it has.
    const other = trialGate(await newUserId(), 100, NO_CEILING);
    const otherLeave = await other.enter();
    expect(entered).toBe(false);

    // The first to end uses the budget up: the one waiting is refused, not sent.
    await leaves[0]!(100);
    await expect(waiting).rejects.toBeInstanceOf(BudgetEndedError);
    await Promise.all(leaves.slice(1).map((leave) => leave(0)));

    // Nor is the other account refused: the budget used up was the first's.
    await otherLeave(0);
    await (await other.enter())(0);
  });
});

// GitHub issue #185 (31-trial-abuse/01).
describe("the ceiling on what the trial spends in a day, all accounts together", () => {
  it("counts every account's calls on the day, and refuses every account once the count has reached it", async () => {
    const [ada, bea] = [await newUserId(), await newUserId()];
    const before = await trialSpentToday();
    await (await trialGate(ada, 1000, NO_CEILING).enter())(60);
    await (await trialGate(bea, 1000, NO_CEILING).enter())(40);
    // Other test files spend on the same day: at least these two.
    const spent = await trialSpentToday();
    expect(spent).toBeGreaterThanOrEqual(before + 100);

    // Reached: nobody is let in, whatever is left of their own trial, and nothing is counted.
    for (const userId of [ada, bea, await newUserId()]) {
      const refused = trialGate(userId, 1000, spent).enter();
      await expect(refused).rejects.toBeInstanceOf(BudgetEndedError);
      await expect(refused).rejects.toThrow(TRIAL_PAUSED);
    }
    expect(await readTrial(ada)).toEqual({ tokensUsed: 60, ended: false });
    // The refusals gave their slots back: with one still held, the last of these would wait for ever.
    for (let i = 0; i <= MAX_IN_FLIGHT; i++) await (await trialGate(ada, 1000, NO_CEILING).enter())(0);
  });

  it("tells an account whose own trial is used up that it has ended, not that it is paused", async () => {
    const userId = await newUserId();
    await (await trialGate(userId, 10, NO_CEILING).enter())(10);
    await expect(trialGate(userId, 10, 1).enter()).rejects.toThrow(TRIAL_ENDED);
  });

  it("starts again with the day: what another day spent is not counted", async () => {
    const A_FULL_DAY = 2_000_000_000;
    await db.insert(trialDay).values({ day: "2000-01-01", tokensUsed: A_FULL_DAY }).onConflictDoNothing();
    expect(await trialSpentToday()).toBeLessThan(A_FULL_DAY);
    await (await trialGate(await newUserId(), 1000, A_FULL_DAY).enter())(1);
  });
});

describe("a call on the trial stopped before the provider answers", () => {
  it("gives its slot back and is counted: as many as the account may have in flight, then one more is let in", async () => {
    const userId = await newUserId();
    const untilStopped = ({ abortSignal }: { abortSignal?: AbortSignal }) =>
      new Promise<never>((_resolve, reject) => abortSignal?.addEventListener("abort", () => reject(abortSignal.reason)));
    const mock = mockLLM({ writer: { doGenerate: untilStopped }, chat: { doGenerate: generates("Still here.") } });
    const llm = onTrial(userId, { llm: () => mock, provider: "OpenAI", tokens: 1_000_000, dailyTokens: NO_CEILING });
    const stop = new AbortController();

    const stopped = Array.from({ length: MAX_IN_FLIGHT }, () =>
      generateText({ model: llm.writer, prompt: "b".repeat(300), abortSignal: stop.signal, maxRetries: 0 }),
    );
    await vi.waitFor(() => expect(mock.writer.doGenerateCalls).toHaveLength(MAX_IN_FLIGHT));
    stop.abort();
    expect((await Promise.allSettled(stopped)).map((r) => r.status)).toEqual(Array(MAX_IN_FLIGHT).fill("rejected"));

    // Every slot is free again: with one still held this call would wait for ever.
    expect((await generateText({ model: llm.chat, prompt: "x" })).text).toBe("Still here.");
    // Stopping is not free: an estimate for each stopped call, and the 15 tokens the mock reports for the last.
    expect((await readTrial(userId)).tokensUsed).toBeGreaterThanOrEqual(MAX_IN_FLIGHT * 100 + 15);
  });
});

describe("an account with a saved key", () => {
  const ownKey = "sk-test-OWN-0123456789abcdef";
  const trialKey = "sk-test-OWNER-0018";

  /** The key in `model_settings`, written as the row alone: no trial row is touched. */
  async function accountWithSavedKey(): Promise<string> {
    const userId = await newUserId();
    await db.insert(modelSettings).values({
      userId,
      provider: "deepseek",
      chatModel: "deepseek-flash",
      keySealed: sealSecret(ownKey, config.llmMasterKey!, userId),
      keyLast4: ownKey.slice(-4),
    });
    return userId;
  }

  it.each([
    ["no trial row, as an account the migration skipped would have", null],
    ["a trial row that is ended, as the migration leaves it", { ended: true }],
    ["a trial row still open, with all its tokens left", { ended: false }],
  ])("never answers on the trial's key: %s", async (_state, row) => {
    const userId = await accountWithSavedKey();
    if (row) await db.insert(trial).values({ userId, ...row });
    const sent: (string | null)[] = [];
    const provider: typeof globalThis.fetch = async (_input, init) => {
      sent.push(new Headers(init?.headers).get("authorization"));
      return Response.json({
        id: "c1",
        created: 0,
        model: "m",
        choices: [{ index: 0, message: { role: "assistant", content: "From the user's own provider." }, finish_reason: "stop" }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      });
    };
    const ownersTrial = { llm: vi.fn(() => ({ ...mockLLM(), redact: redactKey(trialKey) })), provider: "OpenAI", tokens: 1000, dailyTokens: NO_CEILING };
    const before = (await db.select().from(trial).where(eq(trial.userId, userId)))[0];

    const { llm } = await resolveLLM(userId, { masterKey: config.llmMasterKey, envLLM: null, trial: ownersTrial, fetch: provider });
    if (typeof llm === "string") throw new Error(`no LLM: ${llm}`);
    await generateText({ model: llm.chat, prompt: "x" });
    await generateText({ model: llm.writer, prompt: "x" });

    expect(ownersTrial.llm).not.toHaveBeenCalled();
    expect(llm.redact(`${ownKey} ${trialKey}`)).toBe(`[key] ${trialKey}`);
    expect(sent).toEqual([`Bearer ${ownKey}`, `Bearer ${ownKey}`]);
    // No trial to show, and nothing counted on one.
    expect(await trialUsage(userId)).toBeNull();
    expect((await db.select().from(trial).where(eq(trial.userId, userId)))[0]).toEqual(before);
  });

  // GitHub issue #184 (30-chat-limits/01).
  it.each(["its own key", "the env's LLM"])("waits for a slot like a trial account does, on %s", async (on) => {
    let asked = 0;
    const answers: (() => void)[] = [];
    const untilAnswered = (): Promise<void> => {
      asked += 1;
      return new Promise((resolve) => answers.push(resolve));
    };
    const provider: typeof globalThis.fetch = async () => {
      await untilAnswered();
      return Response.json({
        id: "c1",
        created: 0,
        model: "m",
        choices: [{ index: 0, message: { role: "assistant", content: "Done." }, finish_reason: "stop" }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      });
    };
    const env = mockLLM({ writer: { doGenerate: async () => (await untilAnswered(), generates("Done.")) } });
    const ownKey = on === "its own key";
    const userId = ownKey ? await accountWithSavedKey() : await newUserId();
    const { llm } = await resolveLLM(userId, { masterKey: config.llmMasterKey, envLLM: ownKey ? null : () => env, trial: null, fetch: provider });
    if (typeof llm === "string") throw new Error(`no LLM: ${llm}`);

    const calls = Array.from({ length: MAX_IN_FLIGHT + 1 }, () => generateText({ model: llm.writer, prompt: "x", maxRetries: 0 }));
    await vi.waitFor(() => expect(asked).toBeGreaterThanOrEqual(MAX_IN_FLIGHT));
    await new Promise((resolve) => setTimeout(resolve, 50));
    // The one over the cap has not reached the provider.
    expect(asked).toBe(MAX_IN_FLIGHT);

    // Another account is not kept waiting.
    const other = await resolveLLM(await accountWithSavedKey(), { masterKey: config.llmMasterKey, envLLM: null, trial: null, fetch: provider });
    if (typeof other.llm === "string") throw new Error(`no LLM: ${other.llm}`);
    const others = generateText({ model: other.llm.writer, prompt: "x", maxRetries: 0 });
    await vi.waitFor(() => expect(asked).toBe(MAX_IN_FLIGHT + 1));

    // One ends, and the one waiting takes its slot.
    answers[0]!();
    await vi.waitFor(() => expect(asked).toBe(MAX_IN_FLIGHT + 2));
    for (const answer of answers) answer();
    expect((await Promise.all([...calls, others])).map((r) => r.text)).toEqual(Array(MAX_IN_FLIGHT + 2).fill("Done."));
  });

  it.each([
    ["no trial row, as an account the migration skipped would have", null],
    ["a trial row still open", { ended: false, tokensUsed: 40 }],
  ])("gets no trial by deleting its key: %s", async (_state, row) => {
    const userId = await accountWithSavedKey();
    if (row) await db.insert(trial).values({ userId, ...row });
    const ownersTrial = { llm: vi.fn(() => mockLLM()), provider: "OpenAI", tokens: 1000, dailyTokens: NO_CEILING };

    await deleteModelSettings(userId);

    expect((await resolveLLM(userId, { masterKey: config.llmMasterKey, envLLM: null, trial: ownersTrial })).llm).toBe("no-key");
    expect(ownersTrial.llm).not.toHaveBeenCalled();
    expect(await readTrial(userId)).toEqual({ tokensUsed: row?.tokensUsed ?? 0, ended: true });
  });

  it("keeps its ended trial row as it was when it deletes its key", async () => {
    const userId = await accountWithSavedKey();
    await db.insert(trial).values({ userId, ended: true, tokensUsed: 40 });
    const before = await db.select().from(trial).where(eq(trial.userId, userId));

    await deleteModelSettings(userId);

    expect(await db.select().from(trial).where(eq(trial.userId, userId))).toEqual(before);
  });

  it("is not what an account with no key becomes by deleting: its trial stays open", async () => {
    const userId = await newUserId();

    await deleteModelSettings(userId);

    expect(await db.select().from(trial).where(eq(trial.userId, userId))).toEqual([]);
    expect(await trialUsage(userId)).toBe(0);
  });

  it("is told that its model is no longer offered, not that its key cannot be read, when the catalogue dropped it", async () => {
    const userId = await accountWithSavedKey();
    await db.update(modelSettings).set({ provider: "google", chatModel: "gemini-4-argon" }).where(eq(modelSettings.userId, userId));
    const ownersTrial = { llm: vi.fn(() => mockLLM()), provider: "OpenAI", tokens: 1000, dailyTokens: NO_CEILING };

    expect((await resolveLLM(userId, { masterKey: config.llmMasterKey, envLLM: null, trial: ownersTrial })).llm).toBe("model-gone");
    expect(NO_LLM["model-gone"]).toMatch(/no longer offered/);
    expect(ownersTrial.llm).not.toHaveBeenCalled();
  });

  it("is not answered by the trial when the key cannot be read, with no trial row", async () => {
    const userId = await accountWithSavedKey();
    const ownersTrial = { llm: vi.fn(() => mockLLM()), provider: "OpenAI", tokens: 1000, dailyTokens: NO_CEILING };

    expect((await resolveLLM(userId, { masterKey: null, envLLM: null, trial: ownersTrial })).llm).toBe("unreadable-key");
    expect(ownersTrial.llm).not.toHaveBeenCalled();
  });
});
