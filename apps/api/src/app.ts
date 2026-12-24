import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { sql } from "drizzle-orm";
import { config } from "./config.js";
import { db } from "./db/index.js";
import { AppError } from "./lib/errors.js";
import { driverError, errorForLog } from "./lib/query-error.js";
import { tooManyRequests } from "./lib/rate-limits.js";
import { reportSlow } from "./lib/slow.js";
import { llmFromEnv, type LLM } from "./lib/llm.js";
import { healthAnswer } from "./lib/database.js";
import { registerWebPages } from "./lib/web-pages.js";
import { registerAuth } from "./plugins/auth.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { booksRoutes } from "./modules/books/books.routes.js";
import { agentRoutes } from "./modules/agent/agent.routes.js";
import { novelRoutes } from "./modules/novel/novel.routes.js";
import { modelRoutes } from "./modules/model/model.routes.js";
import type { CheckKey } from "./modules/model/model.service.js";
import { trialSource, type TrialSource } from "./modules/model/trial.service.js";

/** The one route whose answer lasts as long as a turn of Ink. */
const CHAT_ROUTE = "/api/agent/chat";

export interface AppOptions {
  /** Off, on (stdout), or on a stream of the caller's, for the tests. */
  logger?: boolean | { stream: NodeJS.WritableStream };
  /** The check of a key on save; the tests pass their own, so no provider is called. */
  checkKey?: CheckKey;
  /** The LLM of the env, for the users with no key of their own; null for none. Default: the env's, when it sets one. */
  envLLM?: (() => LLM) | null;
  /** In place of the global fetch on the calls to a user's provider, for the tests. */
  llmFetch?: typeof globalThis.fetch;
  /** The trial on the owner's key; null for none. Default: the env's, when TRIAL_API_KEY is set. */
  trial?: TrialSource | null;
}

export async function buildApp({
  logger = true,
  checkKey,
  envLLM = config.llm.enabled ? llmFromEnv : null,
  llmFetch,
  trial = config.trial.apiKey ? trialSource(config.trial, llmFetch) : null,
}: AppOptions = {}): Promise<FastifyInstance> {
  // 16 MB: a whole manuscript imported in one request stays well under it.
  // trustProxy "loopback": X-Forwarded-For is believed only on a connection
  // from 127.0.0.0/8 or ::1, where the reverse proxy runs. From any other
  // address the header is ignored, so a client cannot pick the address the
  // rate limits count it under.
  const app: FastifyInstance = Fastify({
    logger: logger && { ...(logger === true ? {} : logger), serializers: { err: errorForLog } },
    bodyLimit: 16 * 1024 * 1024,
    trustProxy: "loopback",
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply
        .status(error.statusCode)
        .send({ error: error.message, details: error.details });
    }
    // Fastify's own client errors (malformed JSON, empty body, ...) keep their 4xx.
    if (
      error instanceof Error &&
      "statusCode" in error &&
      typeof error.statusCode === "number" &&
      error.statusCode < 500
    ) {
      return reply.status(error.statusCode).send({ error: error.message });
    }
    request.log.error(driverError(error));
    return reply.status(500).send({ error: "Internal server error" });
  });

  // Any answer that took too long says so (`lib/slow.ts`): the route as it is declared, never an id of it.
  // A turn's stream lasts as long as the turn, which is no slow answer.
  app.addHook("onResponse", (request, reply, done) => {
    const route = request.routeOptions.url;
    if (route !== CHAT_ROUTE) reportSlow(request.log, "request", reply.elapsedTime, { method: request.method, route, status: reply.statusCode });
    done();
  });

  await app.register(cors, { origin: config.webOrigin });
  await registerAuth(app);
  // No global limit: each route that needs one sets its own (lib/rate-limits.ts).
  await app.register(rateLimit, {
    global: false,
    errorResponseBuilder: (_request, context) => tooManyRequests(context.after),
  });

  // A select proves the database answers: a process that is up without it is not healthy (500).
  app.get("/health", async () => {
    await db.execute(sql`select 1`);
    return healthAnswer(config.databaseUrl);
  });

  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(booksRoutes, { prefix: "/api/books" });
  await app.register(agentRoutes, { prefix: "/api/agent", envLLM, trial, fetch: llmFetch });
  await app.register(novelRoutes, { prefix: "/api/novel" });
  await app.register(modelRoutes, { prefix: "/api/model", checkKey });
  if (config.webDist) await registerWebPages(app, config.webDist);

  return app;
}
