import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// A secret kept in the database so that only this server reads it back:
// AES-256-GCM under a master key from the env. The owner's id is the
// additional authenticated data: a sealed value copied to another user's row
// does not open. No rotation: with the master key lost, users save their
// secrets again.

const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

/** The master key of the env: 32 bytes in base64, required in production, absent by default elsewhere. */
export function masterKeyFrom(value: string | undefined, production: boolean): Buffer | null {
  if (!value) {
    if (production) throw new Error("Missing required environment variable: LLM_MASTER_KEY");
    return null;
  }
  const key = Buffer.from(value, "base64");
  if (key.length !== KEY_BYTES) {
    throw new Error("LLM_MASTER_KEY must be 32 bytes in base64 (openssl rand -base64 32)");
  }
  return key;
}

/** iv, tag and ciphertext as one base64 string. */
export function sealSecret(secret: string, masterKey: Buffer, ownerId: string): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", masterKey, iv).setAAD(Buffer.from(ownerId));
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
}

/** Throws when the value was altered, sealed for someone else or under another master key. */
export function openSecret(sealed: string, masterKey: Buffer, ownerId: string): string {
  const bytes = Buffer.from(sealed, "base64");
  if (bytes.length < IV_BYTES + TAG_BYTES) throw new Error("sealed secret too short");
  const decipher = createDecipheriv("aes-256-gcm", masterKey, bytes.subarray(0, IV_BYTES), { authTagLength: TAG_BYTES })
    .setAAD(Buffer.from(ownerId))
    .setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
  return Buffer.concat([decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString("utf8");
}
