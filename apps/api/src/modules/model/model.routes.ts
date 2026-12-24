import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { config } from "../../config.js";
import { authenticate, authUserId } from "../../plugins/auth.js";
import { LIMITS } from "../../lib/rate-limits.js";
import { parse } from "../../lib/validate.js";
import {
  checkKeyWithProvider,
  deleteModelSettings,
  getModelSettings,
  saveModelSettings,
  type CheckKey,
} from "./model.service.js";

// Strict: a field the route does not know (a base URL, above all) is a 400,
// never ignored. The provider's address comes from the catalogue alone.
const saveSchema = z.strictObject({
  provider: z.string().min(1).max(50),
  chatModel: z.string().min(1).max(100),
  writerModel: z.string().min(1).max(100).nullish(),
  // Printable ASCII with no spaces: what a key is, and nothing that could
  // break out of the header it travels in.
  apiKey: z.string().regex(/^[\x21-\x7e]{16,512}$/),
});

/** The user's own provider key and model choice: every route acts on the caller's row only. */
export function modelRoutes(app: FastifyInstance, { checkKey = checkKeyWithProvider }: { checkKey?: CheckKey }): void {
  app.addHook("onRequest", authenticate);

  app.get("/", async (request) => getModelSettings(authUserId(request)));

  // Every save makes the server try the submitted key on the provider: without
  // a limit the route is a way to test stolen keys. Counted per user, once the
  // token is verified.
  app.put(
    "/",
    { config: { rateLimit: { ...LIMITS.saveKeyPerUser, hook: "preHandler", keyGenerator: authUserId } } },
    async (request) =>
      saveModelSettings(authUserId(request), parse(saveSchema, request.body), config.llmMasterKey, checkKey),
  );

  app.delete("/", async (request) => {
    await deleteModelSettings(authUserId(request));
    return { ok: true };
  });
}
