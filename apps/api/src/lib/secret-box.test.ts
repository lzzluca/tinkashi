import { randomBytes, randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { masterKeyFrom, openSecret, sealSecret } from "./secret-box.js";

const masterKey = randomBytes(32);
const userId = randomUUID();
const secret = "sk-test-4f9a8b7c6d5e4f3a2b1c";

describe("the secret box", () => {
  it("opens what it sealed, for the same user under the same master key", () => {
    expect(openSecret(sealSecret(secret, masterKey, userId), masterKey, userId)).toBe(secret);
  });

  it("seals the same secret differently each time, with no plaintext in it", () => {
    const [a, b] = [sealSecret(secret, masterKey, userId), sealSecret(secret, masterKey, userId)];
    expect(a).not.toBe(b);
    for (const sealed of [a, b]) {
      expect(sealed).not.toContain(secret);
      expect(Buffer.from(sealed, "base64").toString("latin1")).not.toContain(secret);
    }
  });

  it("does not open for another user: a ciphertext copied to another row is useless", () => {
    const sealed = sealSecret(secret, masterKey, userId);
    expect(() => openSecret(sealed, masterKey, randomUUID())).toThrow();
  });

  it("does not open once altered, in any of its bytes", () => {
    const bytes = Buffer.from(sealSecret(secret, masterKey, userId), "base64");
    for (const at of [0, 12, 28, bytes.length - 1]) {
      const altered = Buffer.from(bytes);
      altered[at] = altered[at]! ^ 1;
      expect(() => openSecret(altered.toString("base64"), masterKey, userId)).toThrow();
    }
    expect(() => openSecret(bytes.subarray(0, 20).toString("base64"), masterKey, userId)).toThrow();
  });

  it("does not open under another master key", () => {
    expect(() => openSecret(sealSecret(secret, masterKey, userId), randomBytes(32), userId)).toThrow();
  });
});

describe("the master key from the env", () => {
  const good = randomBytes(32).toString("base64");

  it("is 32 bytes in base64", () => {
    expect(masterKeyFrom(good, false)).toEqual(Buffer.from(good, "base64"));
    expect(() => masterKeyFrom(randomBytes(16).toString("base64"), false)).toThrow(/32 bytes/);
    expect(() => masterKeyFrom("change-me", false)).toThrow(/32 bytes/);
  });

  it("is required in production and has no default anywhere else", () => {
    expect(() => masterKeyFrom(undefined, true)).toThrow(/LLM_MASTER_KEY/);
    expect(masterKeyFrom(undefined, false)).toBeNull();
    expect(masterKeyFrom("", false)).toBeNull();
  });
});
