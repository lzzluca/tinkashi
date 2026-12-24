import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ============================================================
// Prompts live in `apps/api/src/engine/prompts/` as plain markdown, not as template
// literals in the code: they are the thing that gets rewritten most, they
// read and diff like prose, and promptfoo can point at the same file the API
// runs — so what is tested is what ships.
// ============================================================

/**
 * The prompts directory, found by walking up from this module. The path
 * differs between running the sources (beside this file) and the bundle, which
 * tsup flattens into `dist/index.js` with the prompts copied beside it.
 */
function findPromptsDir(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let depth = 0; depth < 5; depth++) {
    const candidate = join(dir, "prompts");
    if (existsSync(candidate)) return candidate;
    dir = dirname(dir);
  }
  throw new Error("prompts directory not found next to the API");
}

const promptsDir = findPromptsDir();
const cache = new Map<string, string>();

/** A prompt file, read once. Missing files fail at startup, not mid-turn. */
export function loadPrompt(name: string): string {
  const cached = cache.get(name);
  if (cached !== undefined) return cached;
  const text = readFileSync(join(promptsDir, name), "utf8").trim();
  cache.set(name, text);
  return text;
}
