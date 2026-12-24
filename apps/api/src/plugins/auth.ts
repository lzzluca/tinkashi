import jwt from "@fastify/jwt";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { config } from "../config.js";
import { Errors } from "../lib/errors.js";
import { tokenVersion } from "../modules/auth/auth.service.js";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string; email: string; ver: number };
    user: { sub: string; email: string; ver: number };
  }
}

export async function registerAuth(app: FastifyInstance): Promise<void> {
  await app.register(jwt, {
    secret: config.jwtSecret,
    sign: { expiresIn: "7d" },
  });
}

export async function authenticate(request: FastifyRequest): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    // Missing, malformed and expired tokens all mean the same to the client.
    throw Errors.unauthorized();
  }
  // A logout moves the account's version on and a deletion removes the account:
  // either way the token is over, although its signature and expiry still hold.
  // One query a request. A token that names no version is refused too.
  const current = await tokenVersion(request.user.sub);
  if (current === undefined || current !== request.user.ver) throw Errors.unauthorized();
}

export function authUserId(request: FastifyRequest): string {
  return request.user.sub;
}
