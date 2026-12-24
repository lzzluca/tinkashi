import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// ============================================================
// The engine's folder is closed (pitch 26): a file of it imports the folder,
// five files of `lib/`, three packages, and nothing else of this API. No
// database, no config, no module: whatever is not listed here is refused,
// so the line holds for what is added later too.
// ============================================================

const ENGINE = dirname(fileURLToPath(import.meta.url));
/** The files of `lib/` the engine is made of too: a second host takes the folder and these. */
const LIB = ["errors.ts", "words.ts", "llm-log.ts", "llm-stream.ts", "llm-budget.ts"].map((name) =>
  resolve(ENGINE, "../lib", name),
);
const PACKAGES = ["ai", "zod", "@ink/shared"];
/** Node's own, for the one file that reads the prompts from the disk. */
const NODE = ["node:fs", "node:path", "node:url"];
const NODE_ALLOWED_IN = join(ENGINE, "prompts.ts");

/** Every module a source names: `import … from`, `import type … from`, `export … from`, a bare `import "…"`, a dynamic `import("…")`. */
function specifiers(source: string): string[] {
  const from = /\b(?:import|export)\b[^;'"]*?\bfrom\s*["']([^"']+)["']/g;
  const bareOrDynamic = /\bimport\s*\(?\s*["']([^"']+)["']/g;
  return [...source.matchAll(from), ...source.matchAll(bareOrDynamic)].map((match) => match[1]!);
}

const inEngine = (path: string) => path.startsWith(ENGINE + "/");

/** Whether `file`, of the engine or one of the five, may import `specifier`. */
function allowed(file: string, specifier: string): boolean {
  if (PACKAGES.includes(specifier)) return true;
  if (NODE.includes(specifier)) return file === NODE_ALLOWED_IN;
  if (!specifier.startsWith(".")) return false;
  const target = resolve(dirname(file), specifier).replace(/\.js$/, ".ts");
  if (LIB.includes(target)) return true;
  return inEngine(file) && inEngine(target) && existsSync(target);
}

/** What a file may not have: each import outside the rule, and a read of the environment. */
function refused(file: string, source: string): string[] {
  return [
    ...specifiers(source).filter((specifier) => !allowed(file, specifier)),
    ...(inEngine(file) && /\bprocess\s*\.\s*env\b/.test(source) ? ["process.env"] : []),
  ];
}

const engineFiles = readdirSync(ENGINE, { recursive: true, encoding: "utf8" })
  .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
  .map((name) => join(ENGINE, name));

describe("the engine's imports", () => {
  it("are the folder, five files of lib/, ai, zod and the shared package; no file reads the environment", () => {
    expect(engineFiles.length).toBeGreaterThan(0);
    const found = [...engineFiles, ...LIB].flatMap((file) =>
      refused(file, readFileSync(file, "utf8")).map((what) => `${file.slice(ENGINE.length - "engine".length)}: ${what}`),
    );
    expect(found).toEqual([]);
  });

  const writer = join(ENGINE, "writer.ts");

  it("refuses the database, the config, a module and a package not listed, however they are imported", () => {
    expect(refused(writer, `import { db } from "../db/index.js";`)).toEqual(["../db/index.js"]);
    expect(refused(writer, `import type { scene } from "../db/schema.js";`)).toEqual(["../db/schema.js"]);
    expect(refused(writer, `export { config } from "../config.js";`)).toEqual(["../config.js"]);
    expect(refused(writer, `export * from "../modules/novel/novel.service.js";`)).toEqual(["../modules/novel/novel.service.js"]);
    expect(refused(writer, `const { db } = await import("../db/index.js");`)).toEqual(["../db/index.js"]);
    expect(refused(writer, `import "dotenv/config";`)).toEqual(["dotenv/config"]);
    expect(refused(writer, `import {\n  eq,\n  and,\n} from "drizzle-orm";`)).toEqual(["drizzle-orm"]);
    expect(refused(writer, `import { buildLLM } from "../lib/llm.js";`)).toEqual(["../lib/llm.js"]);
    expect(refused(writer, `import { gone } from "./no-such-file.js";`)).toEqual(["./no-such-file.js"]);
  });

  it("keeps Node's modules to prompts.ts, and the environment out of the folder", () => {
    expect(refused(NODE_ALLOWED_IN, `import { readFileSync } from "node:fs";`)).toEqual([]);
    expect(refused(writer, `import { readFileSync } from "node:fs";`)).toEqual(["node:fs"]);
    expect(refused(NODE_ALLOWED_IN, `import { randomUUID } from "node:crypto";`)).toEqual(["node:crypto"]);
    expect(refused(writer, `const url = process.env.DATABASE_URL;`)).toEqual(["process.env"]);
  });

  it("lets a file of the engine reach the five, and one of the five only another of them", () => {
    expect(refused(writer, `import { AppError } from "../lib/errors.js";\nimport type { Turn } from "./turn.js";`)).toEqual([]);
    expect(refused(LIB[4]!, `import { AppError } from "./errors.js";`)).toEqual([]);
    expect(refused(LIB[4]!, `import { config } from "../config.js";`)).toEqual(["../config.js"]);
    expect(refused(LIB[4]!, `import type { Turn } from "../engine/turn.js";`)).toEqual(["../engine/turn.js"]);
  });
});
