import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { db } from "../../db/index.js";
import { user } from "../../db/schema.js";
import { passwordProblem } from "../../lib/password.js";
import { login, register, resetPassword } from "./auth.service.js";

// Issue #573: a self-hosted instance sends no email; whoever runs it gives a user a new password.
describe("a password reset by whoever runs the instance", () => {
  it("gives a new password that logs in, one the rules accept, and ends every session; the old password no longer works", async () => {
    const email = `${randomUUID()}@test.local`;
    await register(email, "correct horse battery");
    const [before] = await db.select().from(user).where(eq(user.email, email));

    const password = await resetPassword(email.toUpperCase());
    expect(password).not.toBeNull();
    expect(passwordProblem(password!)).toBeNull();
    await expect(login(email, password!)).resolves.toMatchObject({ email });
    await expect(login(email, "correct horse battery")).rejects.toThrow("Invalid email or password");
    const [after] = await db.select().from(user).where(eq(user.email, email));
    expect(after!.tokenVersion).toBe(before!.tokenVersion + 1);
  });

  it("changes nothing and says so for an email with no account", async () => {
    expect(await resetPassword(`${randomUUID()}@test.local`)).toBeNull();
  });

  it("makes a different password each time", async () => {
    const email = `${randomUUID()}@test.local`;
    await register(email, "correct horse battery");
    expect(await resetPassword(email)).not.toBe(await resetPassword(email));
  });
});
