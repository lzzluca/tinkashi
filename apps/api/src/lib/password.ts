import bcrypt from "bcryptjs";
import { PASSWORD_MIN_CHARACTERS } from "@ink/shared";
import { COMMON_PASSWORDS } from "./common-passwords.js";

const ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** bcrypt hashes the first 72 bytes and ignores the rest: a longer password would be weaker than it looks. */
export const PASSWORD_MAX_BYTES = 72;

/**
 * Why a new password is refused, or null when it is fine. Length and a list of
 * the most common ones, no composition rules: NIST SP 800-63B for a
 * password-only login.
 */
export function passwordProblem(password: string): string | null {
  if ([...password].length < PASSWORD_MIN_CHARACTERS) {
    return `Use a password of at least ${PASSWORD_MIN_CHARACTERS} characters`;
  }
  if (Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES) {
    return `This password is too long: use at most ${PASSWORD_MAX_BYTES} characters (fewer with accents or emoji)`;
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    return "This password is one of the most common: choose another";
  }
  return null;
}
