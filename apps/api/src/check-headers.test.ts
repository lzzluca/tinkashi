import { execFile } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const SCRIPT = fileURLToPath(new URL("../../../scripts/check-headers.sh", import.meta.url));

/** The headers pitch 07 agreed, as a server would send them. */
const agreed = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

let server: Server | undefined;

afterEach(() => {
  server?.close();
  server = undefined;
});

/** Runs the script against a server that answers with these headers. */
async function check(headers: Record<string, string>): Promise<{ code: number; out: string }> {
  server = createServer((_, res) => res.writeHead(200, headers).end("ok"));
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  return new Promise((resolve) =>
    execFile(SCRIPT, [url], (error, stdout) =>
      resolve({ code: error ? Number(error.code) : 0, out: stdout }),
    ),
  );
}

const without = (name: keyof typeof agreed) =>
  Object.fromEntries(Object.entries(agreed).filter(([header]) => header !== name));

describe("scripts/check-headers.sh", () => {
  it("passes an address that sends every agreed header", async () => {
    const { code, out } = await check(agreed);
    expect(out).not.toContain("FAIL");
    expect(code).toBe(0);
  });

  it.each(Object.keys(agreed) as (keyof typeof agreed)[])("fails when %s is missing, and names it", async (name) => {
    const { code, out } = await check(without(name));
    expect(out).toMatch(new RegExp(`^FAIL  ${name}: missing$`, "m"));
    expect(code).toBe(1);
  });

  it.each([
    ["scripts may be inline", "default-src 'self'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'", /scripts allow 'unsafe-inline'/],
    ["scripts may be evaluated", "default-src 'self' 'unsafe-eval'; frame-ancestors 'none'", /scripts allow 'unsafe-eval'/],
    ["nothing restricts scripts", "style-src 'self'; frame-ancestors 'none'", /scripts are not restricted/],
    ["the page may be framed by its own origin", "default-src 'self'; frame-ancestors 'self'", /frame-ancestors is not 'none'/],
    ["the page may be framed by anyone", "default-src 'self'", /frame-ancestors is not 'none'/],
  ])("fails a policy where %s", async (_, policy, said) => {
    const { code, out } = await check({ ...agreed, "Content-Security-Policy": policy });
    expect(out).toMatch(said);
    expect(code).toBe(1);
  });

  it("passes inline styles: only scripts are held to no 'unsafe-inline'", async () => {
    const policy = "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'";
    expect((await check({ ...agreed, "Content-Security-Policy": policy })).code).toBe(0);
  });

  it("does not take a report-only policy for the policy", async () => {
    const headers = { ...without("Content-Security-Policy"), "Content-Security-Policy-Report-Only": agreed["Content-Security-Policy"] };
    expect((await check(headers)).out).toContain("FAIL  Content-Security-Policy: missing");
  });

  it("fails a Strict-Transport-Security shorter than six months", async () => {
    const { code, out } = await check({ ...agreed, "Strict-Transport-Security": "max-age=86400" });
    expect(out).toContain("FAIL  Strict-Transport-Security: max-age under 180 days");
    expect(code).toBe(1);
  });

  it("fails an X-Content-Type-Options that is not nosniff", async () => {
    const { code, out } = await check({ ...agreed, "X-Content-Type-Options": "sniff" });
    expect(out).toContain("FAIL  X-Content-Type-Options: sniff");
    expect(code).toBe(1);
  });

  it("fails an address that does not answer", async () => {
    const { code } = await check(agreed).then(() => {
      server!.close();
      return new Promise<{ code: number }>((resolve) =>
        execFile(SCRIPT, ["http://127.0.0.1:1/"], (error) => resolve({ code: error ? Number(error.code) : 0 })),
      );
    });
    expect(code).toBe(1);
  });
});
