import { z } from "zod";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { INSTRUCTIONS_MAX_LENGTH, PROSE_FONTS, SEASONS, TEXT_SIZES, WALLPAPERS } from "@ink/shared";
import { authenticate, authUserId } from "../../plugins/auth.js";
import { Errors } from "../../lib/errors.js";
import { LIMITS, tooManyRequests } from "../../lib/rate-limits.js";
import { passwordProblem } from "../../lib/password.js";
import { parse } from "../../lib/validate.js";
import {
  register,
  changePassword,
  login,
  deleteAccount,
  endSessions,
  getInstructions,
  getPreferences,
  getPublicUserById,
  saveInstructions,
  savePreferences,
  tokenVersion,
} from "./auth.service.js";

/** The longest address a mailbox can have (RFC 5321): what an account is keyed by, and a login's rate limit. */
const emailSchema = z.email().max(254);

const registerSchema = z.object({
  email: emailSchema,
  // The rules are passwordProblem's: its refusal says what to change.
  password: z.string(),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

const loginKeySchema = z.object({ email: emailSchema });

/** The email a login is for, as the accounts are keyed; the address when the body has no valid one (it is refused as invalid anyway). */
function loginEmail(request: FastifyRequest): string {
  const body = loginKeySchema.safeParse(request.body);
  return body.success ? `email:${body.data.email.toLowerCase()}` : `address:${request.ip}`;
}

const deleteAccountSchema = z.object({
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  // The rules are passwordProblem's, as at registration.
  newPassword: z.string(),
});

// The limit is kept here, whatever the web's field allows.
const instructionsSchema = z.object({
  instructions: z.string().max(INSTRUCTIONS_MAX_LENGTH),
  // The version the save started from: see `Versioned`.
  baseUpdatedAt: z.string().min(1),
});

// Strict: a jsonb column holds what passes here, so nothing but the six choices is ever stored.
const preferencesSchema = z.strictObject({
  wallpaper: z.enum(WALLPAPERS),
  season: z.enum(SEASONS),
  followSeason: z.boolean(),
  companion: z.boolean(),
  textSize: z.enum(TEXT_SIZES),
  font: z.enum(PROSE_FONTS),
});

export function authRoutes(app: FastifyInstance): void {
  // Beside the per-address limit of the route: the plugin runs one limiter a
  // request, so the per-email one is asked by hand, once the body is parsed.
  const loginsOfEmail = app.createRateLimit({ ...LIMITS.loginPerEmail, keyGenerator: loginEmail });
  const limitLoginsOfEmail = async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const limit = await loginsOfEmail(request);
    if (!limit.isAllowed && limit.isExceeded) {
      reply.header("retry-after", limit.ttlInSeconds);
      throw tooManyRequests(`${limit.ttlInSeconds} seconds`);
    }
  };

  app.post("/register", { config: { rateLimit: LIMITS.registerPerAddress } }, async (request, reply) => {
    const { email, password } = parse(registerSchema, request.body);
    const problem = passwordProblem(password);
    if (problem) throw Errors.badRequest(problem);
    const user = await register(email, password);
    const token = await reply.jwtSign({ sub: user.id, email: user.email, ver: 0 });
    return { token, user };
  });

  app.post("/login", { config: { rateLimit: LIMITS.loginPerAddress }, preHandler: limitLoginsOfEmail }, async (request, reply) => {
    const { email, password } = parse(loginSchema, request.body);
    const user = await login(email, password);
    const token = await reply.jwtSign({ sub: user.id, email: user.email, ver: (await tokenVersion(user.id)) ?? 0 });
    return { token, user };
  });

  app.get(
    "/me",
    { onRequest: [authenticate] },
    async (request) => {
      return getPublicUserById(authUserId(request));
    },
  );

  // Ends the caller's token on the server, and with it every other token of
  // the account: the browser forgetting it is not enough for a copied one.
  app.post("/logout", { onRequest: [authenticate] }, async (request) => {
    await endSessions(authUserId(request));
    return { ok: true };
  });

  // The account's instructions: no id in the path, the token says whose they are.
  app.get("/instructions", { onRequest: [authenticate] }, async (request) => getInstructions(authUserId(request)));

  app.put("/instructions", { onRequest: [authenticate] }, async (request) => {
    return saveInstructions(authUserId(request), parse(instructionsSchema, request.body));
  });

  // The ambience and reading choices (pitch 37), the token saying whose.
  app.get("/preferences", { onRequest: [authenticate] }, async (request) => getPreferences(authUserId(request)));

  app.put("/preferences", { onRequest: [authenticate] }, async (request) => {
    return savePreferences(authUserId(request), parse(preferencesSchema, request.body));
  });

  // The current password again, although the token is valid: a token left on a
  // shared machine must not be enough to take the account. Every token signed
  // before is over, this one included; the answer carries the caller's new one.
  app.post(
    "/change-password",
    {
      onRequest: [authenticate],
      config: { rateLimit: { ...LIMITS.changePasswordPerUser, hook: "preHandler", keyGenerator: authUserId } },
    },
    async (request, reply) => {
      const { currentPassword, newPassword } = parse(changePasswordSchema, request.body);
      const problem = passwordProblem(newPassword);
      if (problem) throw Errors.badRequest(problem);
      const ver = await changePassword(authUserId(request), currentPassword, newPassword);
      const token = await reply.jwtSign({ sub: request.user.sub, email: request.user.email, ver });
      return { token };
    },
  );

  // The password again, although the token is valid: a token left on a shared
  // machine must not be enough to destroy the account. Limited per user, since
  // the route answers whether a password is right.
  app.post(
    "/delete-account",
    {
      onRequest: [authenticate],
      config: { rateLimit: { ...LIMITS.deleteAccountPerUser, hook: "preHandler", keyGenerator: authUserId } },
    },
    async (request) => {
      const { password } = parse(deleteAccountSchema, request.body);
      await deleteAccount(authUserId(request), password);
      return { ok: true };
    },
  );
}
