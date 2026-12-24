import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { authenticate, authUserId } from "../../plugins/auth.js";
import { parse } from "../../lib/validate.js";
import { LIMITS } from "../../lib/rate-limits.js";
import { ndjson } from "../../lib/stream.js";
import type { AgentModelAnswer } from "@ink/shared";
import { config } from "../../config.js";
import { NO_LLM, pickLLM, resolveLLM, type LLMSources } from "../model/model.service.js";
import { withTrial } from "../model/trial.service.js";
import { trialStatus } from "../model/trial-budget.js";
import { assertBookOwned } from "../books/books.service.js";
import { keptAlive } from "./alive.js";
import { agentChat, clearHistory, decideProposal, listTranscript, says, stopTurn } from "./agent.service.js";

const chatSchema = z.object({
  bookId: z.uuid(),
  message: z.string().min(1),
});

export function agentRoutes(app: FastifyInstance, sources: Omit<LLMSources, "masterKey">): void {
  app.addHook("onRequest", authenticate);
  const llmSources = { ...sources, masterKey: config.llmMasterKey };

  // Limited per user, once the token says who asks: one account cannot hold the server for itself.
  app.post("/chat", { config: { rateLimit: { ...LIMITS.chatPerUser, hook: "preHandler", keyGenerator: authUserId } } }, async (request, reply) => {
    const { bookId, message } = parse(chatSchema, request.body);
    const userId = authUserId(request);
    await assertBookOwned(userId, bookId);
    // The turn is not tied to this connection: if it drops, the writer's
    // work in flight finishes and is saved. Stopping is a request of its own.
    reply.header("Content-Type", "application/x-ndjson; charset=utf-8");
    reply.header("Cache-Control", "no-cache");
    const { llm, trialUsed } = await resolveLLM(userId, llmSources);
    // No LLM, no turn: nothing is saved and no provider is called.
    return ndjson(
      keptAlive(
        withTrial(
          userId,
          sources.trial,
          trialUsed,
          typeof llm === "string" ? says(NO_LLM[llm]) : agentChat(message, bookId, userId, request.log, llm),
        ),
      ),
    );
  });

  /** The book's chat so far, for the panel to show on open. */
  app.get("/history", async (request) => {
    const { bookId } = parse(bookQuery, request.query);
    await assertBookOwned(authUserId(request), bookId);
    return listTranscript(bookId);
  });

  app.delete("/history", async (request) => {
    const { bookId } = parse(bookQuery, request.query);
    await assertBookOwned(authUserId(request), bookId);
    await clearHistory(bookId);
    return { ok: true };
  });

  /** What the user did with a card, kept with the turn. */
  app.patch("/history/:turnId/proposals/:proposalId", async (request) => {
    const { turnId, proposalId } = parse(proposalParams, request.params);
    const { bookId, state } = parse(decisionSchema, request.body);
    await assertBookOwned(authUserId(request), bookId);
    await decideProposal(bookId, turnId, proposalId, state);
    return { ok: true };
  });

  /** The name of the model that answers, shown next to "Ink" in the panel (empty when none does), and the caller's trial. */
  app.get("/model", async (request): Promise<AgentModelAnswer> => {
    const { llm, trialUsed } = await pickLLM(authUserId(request), llmSources);
    return {
      model: typeof llm === "string" ? "" : llm.name(),
      writerModel: typeof llm === "string" ? "" : llm.writerName(),
      trial: sources.trial && trialUsed !== null ? trialStatus(trialUsed, sources.trial.tokens, sources.trial.provider) : null,
    };
  });

  app.post("/stop", async (request) => {
    const { bookId } = parse(stopSchema, request.body);
    const userId = authUserId(request);
    await assertBookOwned(userId, bookId);
    return { stopped: stopTurn(userId, bookId) };
  });
}

const bookQuery = z.object({ bookId: z.uuid() });
// A proposal id is the model's tool call id, whatever shape the provider gives it.
const proposalParams = z.object({ turnId: z.uuid(), proposalId: z.string().min(1).max(200) });
const decisionSchema = bookQuery.extend({ state: z.enum(["applied", "discarded"]) });
const stopSchema = bookQuery;
