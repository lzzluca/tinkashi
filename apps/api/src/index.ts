import { buildApp } from "./app.js";
import { config } from "./config.js";
import { closeInOrder } from "./lib/shutdown.js";
import { DAY_MS } from "./lib/time.js";
import { turnsRunning } from "./modules/agent/agent.service.js";
import { pruneCallLog } from "./modules/agent/call-log.js";
import { timed } from "./lib/slow.js";

async function main(): Promise<void> {
  const app = await buildApp();
  try {
    await app.listen({ port: config.port, host: config.host });
    if (config.llm.enabled) {
      const { provider, model, writerModel, baseUrl } = config.llm;
      app.log.info(
        { provider, chat: model, writer: writerModel, ...(provider === "anthropic" ? {} : { baseUrl }) },
        "agent models of the env, for users with no key of their own",
      );
    }
    if (config.trial.apiKey) {
      app.log.info(
        { tokensPerAccount: config.trial.tokens, tokensPerDay: config.trial.dailyTokens },
        "trial on: every account with no key of its own spends on TRIAL_API_KEY, up to its budget",
      );
    }
    if (!config.llmMasterKey) app.log.warn("LLM_MASTER_KEY is not set: users cannot save a provider key");

    // A deploy restarts the API with SIGTERM: the turns running end first, then it closes (lib/shutdown.ts).
    // In production only: under `tsx watch` a restart is immediate, as it was.
    if (config.production) {
      for (const signal of ["SIGTERM", "SIGINT"] as const) {
        process.once(signal, () => {
          app.log.info({ signal }, "closing: still serving while the turns running end, then no new request");
          closeInOrder(app, turnsRunning).then(
            (how) => {
              app.log.info({ how }, "closed");
              process.exit(0);
            },
            (err: unknown) => {
              app.log.error({ err }, "not closed in order");
              process.exit(1);
            },
          );
        });
      }
    }

    // The log of LLM calls keeps 30 days: pruned now and once a day, by the API itself.
    const prune = () =>
      timed(app.log, "prune", () => pruneCallLog(new Date())).catch((err: unknown) => app.log.error({ err }, "llm call log not pruned"));
    void prune();
    setInterval(prune, DAY_MS).unref();
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

void main();
