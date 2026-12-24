import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { register } from "../modules/auth/auth.service.js";

export interface SignedInUser {
  id: string;
  email: string;
  headers: { authorization: string };
}

export const TEST_PASSWORD = "a-test-password";

/**
 * A fresh user and the header that signs their requests in. Registered through
 * the service, not the route: the route is rate limited per address and every
 * injected request comes from the same one.
 */
export async function signedInUser(app: FastifyInstance): Promise<SignedInUser> {
  const user = await register(`${randomUUID()}@test.local`, TEST_PASSWORD);
  const token = app.jwt.sign({ sub: user.id, email: user.email, ver: 0 });
  return { id: user.id, email: user.email, headers: { authorization: `Bearer ${token}` } };
}
