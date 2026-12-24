import { and, eq, sql } from "drizzle-orm";
import { randomBytes, randomUUID } from "node:crypto";
import postgres from "postgres";
import { db } from "../../db/index.js";
import { TERMS_VERSION, type AccountInstructions, type AccountPreferences, type Preferences, type PublicUser, type Versioned } from "@ink/shared";
import { book, user, type User } from "../../db/schema.js";
import { Errors } from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { driverError } from "../../lib/query-error.js";

function toPublicUser(u: User): PublicUser {
  return {
    id: u.id,
    email: u.email,
    authProvider: u.authProvider,
    createdAt: u.createdAt,
  };
}

const UNIQUE_VIOLATION = "23505";

export async function register(email: string, password: string) {
  const passwordHash = await hashPassword(password);
  try {
    const [created] = await db
      .insert(user)
      .values({
        id: randomUUID(),
        email: email.toLowerCase(),
        passwordHash,
        authProvider: "email",
        termsVersion: TERMS_VERSION,
        termsAcceptedAt: new Date().toISOString(),
      })
      .returning();
    return toPublicUser(created!);
  } catch (thrown) {
    const err = driverError(thrown);
    // Rely on the unique constraint instead of check-then-insert (race-free).
    if (err instanceof postgres.PostgresError && err.code === UNIQUE_VIOLATION) {
      throw Errors.conflict("An account with this email already exists");
    }
    throw err;
  }
}

/** The hash of a password nobody knows, checked when the email has no account. */
const noAccountHash = hashPassword(randomUUID());

export async function login(email: string, password: string) {
  const [found] = await db
    .select()
    .from(user)
    .where(eq(user.email, email.toLowerCase()))
    .limit(1);

  // An email with no account costs the same hash check as a wrong password,
  // so the time to answer does not say which emails are registered.
  const ok = await verifyPassword(password, found?.passwordHash ?? (await noAccountHash));
  if (!found || !ok) {
    throw Errors.unauthorized("Invalid email or password");
  }

  return toPublicUser(found);
}

export async function getPublicUserById(id: string): Promise<PublicUser> {
  const [found] = await db.select().from(user).where(eq(user.id, id)).limit(1);
  if (!found) {
    throw Errors.notFound("User not found");
  }
  return toPublicUser(found);
}

/** The version a token must carry to be served (`authenticate`); undefined when the account is gone. */
export async function tokenVersion(userId: string): Promise<number | undefined> {
  const [found] = await db.select({ version: user.tokenVersion }).from(user).where(eq(user.id, userId)).limit(1);
  return found?.version;
}

/** Logout: every token of the account signed so far is refused from now on, on every device. */
export async function endSessions(userId: string): Promise<void> {
  await db.update(user).set({ tokenVersion: sql`${user.tokenVersion} + 1` }).where(eq(user.id, userId));
}

/**
 * A new password, once the current one is confirmed. Every token of the
 * account signed so far is refused from now on, as after a logout: whoever
 * else holds one is out. Returns the version the caller's next token carries.
 */
export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<number> {
  const [found] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  const ok = await verifyPassword(currentPassword, found?.passwordHash ?? (await noAccountHash));
  if (!found || !ok) {
    // 403, not 401: the token is fine, and a 401 would log the web out.
    throw Errors.forbidden("Wrong password");
  }
  const [changed] = await db
    .update(user)
    .set({ passwordHash: await hashPassword(newPassword), tokenVersion: sql`${user.tokenVersion} + 1` })
    .where(eq(user.id, userId))
    .returning({ version: user.tokenVersion });
  if (!changed) throw Errors.notFound("User not found");
  return changed.version;
}

/**
 * A new password for the account of an email, made here and returned once:
 * for whoever runs a self-hosted instance, which sends no email
 * (`src/reset-password.ts`, issue #573). Every token signed so far is refused
 * from now on, as after a change of password. Null when no account has the email.
 */
export async function resetPassword(email: string): Promise<string | null> {
  const password = randomBytes(15).toString("base64url");
  const [changed] = await db
    .update(user)
    .set({ passwordHash: await hashPassword(password), tokenVersion: sql`${user.tokenVersion} + 1` })
    .where(eq(user.email, email.toLowerCase()))
    .returning({ id: user.id });
  return changed ? password : null;
}

/** The account's instructions for the writer and the reviewer; empty until the user writes them. */
const accountInstructions = { instructions: user.instructions, updatedAt: user.instructionsUpdatedAt };

export async function getInstructions(userId: string): Promise<AccountInstructions> {
  const [found] = await db.select(accountInstructions).from(user).where(eq(user.id, userId)).limit(1);
  if (!found) throw Errors.notFound("User not found");
  return found;
}

/** Saved only over the version the client loaded (`Versioned`); otherwise 409 with the text as it is now. */
export async function saveInstructions(
  userId: string,
  { instructions, baseUpdatedAt }: Versioned<Pick<AccountInstructions, "instructions">>,
): Promise<AccountInstructions> {
  const [saved] = await db
    .update(user)
    .set({ instructions, instructionsUpdatedAt: sql`clock_timestamp()` })
    .where(and(eq(user.id, userId), sql`${user.instructionsUpdatedAt}::text = ${baseUpdatedAt}`))
    .returning(accountInstructions);
  if (saved) return saved;
  throw Errors.stale(await getInstructions(userId));
}

export async function getPreferences(userId: string): Promise<AccountPreferences> {
  const [found] = await db.select({ preferences: user.preferences }).from(user).where(eq(user.id, userId)).limit(1);
  if (!found) throw Errors.notFound("User not found");
  return found;
}

/** Saved whole, over whatever was there: the last change wins (pitch 37's design doc). */
export async function savePreferences(userId: string, preferences: Preferences): Promise<AccountPreferences> {
  const [saved] = await db.update(user).set({ preferences }).where(eq(user.id, userId)).returning({ preferences: user.preferences });
  if (!saved) throw Errors.notFound("User not found");
  return saved;
}

/**
 * Deletes the user and everything of theirs, in one transaction, once the
 * password is confirmed. The books go first, by hand: `book.owner_id` has no
 * ON DELETE. Everything else follows by the cascades already on the tables —
 * a book takes its plot, characters, notes, scenes, chat turns and LLM-call
 * rows; the user takes their LLM-call rows and their provider key. The
 * account's instructions are a column of the user's row and go with it.
 */
export async function deleteAccount(userId: string, password: string): Promise<void> {
  const [found] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  const ok = await verifyPassword(password, found?.passwordHash ?? (await noAccountHash));
  if (!found || !ok) {
    // 403, not 401: the token is fine, and a 401 would log the web out.
    throw Errors.forbidden("Wrong password");
  }
  await db.transaction(async (tx) => {
    await tx.delete(book).where(eq(book.ownerId, userId));
    await tx.delete(user).where(eq(user.id, userId));
  });
}
