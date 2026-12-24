import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// `docs/` as an Open Knowledge Format bundle (v0.2): front matter on every file but the index, one
// index with every file in it (docs/README.md). And, for every markdown file people read here, no
// link to a file that is not there.

const ROOT = resolve(import.meta.dirname, "../../..");
const DOCS = "docs";
const INDEX = "docs/index.md";
/** File names OKF keeps for itself: never a document, and the only files with no front matter. */
const RESERVED = new Set(["index.md", "log.md"]);

/** The `key: value` lines between the two `---` fences that open a file, values as written; null without them. */
function frontMatter(text: string): Record<string, string> | null {
  const block = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1];
  if (block === undefined) return null;
  return Object.fromEntries(
    block.split("\n").flatMap((line) => {
      const field = /^(\w+):\s*(.+)$/.exec(line);
      return field?.[1] && field[2] ? [[field[1], field[2].trim()]] : [];
    }),
  );
}

const QUOTED = /^(?:"(?:[^"\\]|\\.)*"|'(?:[^']|'')*')$/;

/**
 * Whether a YAML parser reads a front matter value as the one-line string it looks like. No YAML
 * parser is a dependency of the api, so this refuses what a plain scalar may not hold: `: `, ` #`,
 * a closing `:`, or an opening character YAML reads as syntax. A value quoted whole is read as is.
 */
function isYamlString(value: string): boolean {
  if (QUOTED.test(value)) return true;
  return !/^["'#[\]{}&*!|>@`%,]|^[-?:]( |$)|: | #|:$/.test(value);
}

/** A front matter value without the quotes around it. */
const unquoted = (value: string) => (QUOTED.test(value) ? value.slice(1, -1) : value);

/** The targets of the markdown links in a text, without their anchors. What is written as code, fenced or inline, is an example and holds no link. */
function linkTargets(text: string): string[] {
  const prose = text.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
  return [...prose.matchAll(/\]\(([^)#\s]+)[^)]*\)/g)].flatMap((match) => (match[1] ? [match[1]] : []));
}

/** Every markdown file under a folder of the repository, as a path from its root; dotfiles and dot-folders are skipped. */
const markdownUnder = (folder: string) =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".md") && !path.split("/").some((part) => part.startsWith(".")))
    .map((path) => `${folder}/${path}`)
    .sort();

const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** Folders the public repository leaves out (scripts/release-public.sh): there, links and index lines into them are not checked. */
const LEFT_OUT = ["docs/proposals-pitches", "docs/proposals-design-docs"].filter((folder) => !existsSync(join(ROOT, folder)));
const isLeftOut = (path: string) => LEFT_OUT.some((folder) => path === folder || path.startsWith(`${folder}/`));

const docs = markdownUnder(DOCS);
const documents = docs.filter((path) => !RESERVED.has(basename(path)));
const pitches = isLeftOut("docs/proposals-pitches") ? [] : markdownUnder("docs/proposals-pitches");
const designDocs = isLeftOut("docs/proposals-design-docs") ? [] : markdownUnder("docs/proposals-design-docs");

describe("docs/", () => {
  it("opens every file but the index with front matter that has a type, a title and a description", () => {
    expect(documents.length).toBeGreaterThan(0);
    const without = documents.filter((path) => {
      const fields = frontMatter(read(path));
      return !["type", "title", "description"].every((name) => unquoted(fields?.[name] ?? "").trim());
    });
    expect(without).toEqual([]);
  });

  it("has no front matter value a YAML parser would refuse or read as something else", () => {
    const refused = docs.filter((path) => !Object.values(frontMatter(read(path)) ?? {}).every(isYamlString));
    expect(refused).toEqual([]);
  });

  it("has one index, at the root, whose front matter holds the format's version and nothing else", () => {
    expect(docs.filter((path) => RESERVED.has(basename(path)))).toEqual([INDEX]);
    expect(Object.keys(frontMatter(read(INDEX)) ?? {})).toEqual(["okf_version"]);
  });

  it("writes the index as headings and one `* [title](path) - description` line per file, as the file says them", () => {
    const body = read(INDEX).replace(/^---\n[\s\S]*?\n---\n/, "");
    const lines = body.split("\n").filter((line) => line.trim() && !line.startsWith("# "));
    const entries = lines
      .filter((line) => !isLeftOut(`${DOCS}/${/^\* \[.+\]\((\S+)\)/.exec(line)?.[1] ?? ""}`))
      .map((line) => /^\* \[(.+)\]\((\S+)\) - (.+)$/.exec(line)?.slice(1).join(" | ") ?? line);
    const expected = documents.map((path) => {
      const fields = frontMatter(read(path));
      return [fields?.title, path.slice(DOCS.length + 1), fields?.description].map((value) => unquoted(value ?? "")).join(" | ");
    });
    expect([...entries].sort()).toEqual([...expected].sort());
  });
});

describe("docs/proposals-design-docs/", () => {
  it("has a pitch of the same name for every design doc, or of the name before its `-<part>`", () => {
    const names = pitches.map((path) => basename(path, ".md"));
    const orphans = designDocs.filter((path) => {
      const name = basename(path, ".md");
      return !names.some((pitch) => name === pitch || name.startsWith(`${pitch}-`));
    });
    expect(orphans).toEqual([]);
  });
});

describe("the markdown of the repository", () => {
  it("has no local link that leads nowhere", () => {
    const files = [...docs, "AGENTS.md", "README.md"];
    const broken = files.flatMap((path) =>
      linkTargets(read(path))
        .filter((target) => !/^[a-z]+:/i.test(target) && !existsSync(join(ROOT, dirname(path), target)))
        .filter((target) => !isLeftOut(relative(ROOT, join(ROOT, dirname(path), target))))
        .map((target) => `${path} -> ${target}`),
    );
    expect(broken).toEqual([]);
  });
});
