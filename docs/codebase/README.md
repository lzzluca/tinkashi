---
type: reference
title: Codebase documentation
description: What the app is, in short, and where each document about its code lives.
---

# Codebase documentation

Written 2026-11-13 from the code at that date; `architecture.md`, `api.md`, `development.md` and this file were brought up to date with the code on 2026-11-28. It describes what is built, not what is planned: plans are in `docs/product/roadmap.md`, `docs/proposals-pitches/` and `docs/proposals-design-docs/`.

| File | What it holds |
|---|---|
| [architecture.md](architecture.md) | The pieces, how a request and an agent turn flow through them, the data model, the decisions behind them |
| [api.md](api.md) | Every HTTP route and the event stream of an agent turn |
| [development.md](development.md) | Running, testing, conventions, security notes, what is not built |
| [tests.md](tests.md) | Every test, script and eval: what each proves, how to run it, what nothing covers |
| [fixtures.md](fixtures.md) | The seven fixture books for exercising the agent and what each one tests |

## What the app is

An AI-assisted novel writing app: **the user directs, the AI writes**. A writer plans a book as a timeline of scenes, with characters, a plot and notes, and works with an assistant, **Ink** (a white cat drawn on the chat panel), that reviews the structure, proposes scenes, splits them and writes their prose. Nothing Ink writes enters the book until the user accepts it.

## Stack

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces: `apps/api`, `apps/web`, `packages/shared` |
| Backend | Node 20+, Fastify 5, Drizzle ORM, PostgreSQL, zod 4 |
| Frontend | Vite 6, React 19, Tailwind CSS 4, Zustand 5 |
| LLM | Vercel AI SDK (`ai` 7) with `@ai-sdk/anthropic` and `@ai-sdk/openai-compatible` |
| Tests | Vitest (node and jsdom), shell scripts against a running API |

## Size and status

On 2026-11-28, tests aside: about 15,900 lines in the API (prompts and the fixture books included), 9,200 in the web app, 640 in the shared package; 559 commits since 2026-08-18. Single user per book. Each user runs Ink on their own provider key, or on a trial on the owner's key while it lasts; the env's LLM answers in local development only (`architecture.md`, "LLM configuration"). The files of the public instance are in `deploy/` (Caddy, systemd units, `deploy.sh`, the backup) and the root `README.md` has the command; pitch `docs/proposals-pitches/07-deploy.md` is accepted and not closed, and this file does not say whether the instance is live.

## Where the other documents are

| Document | Use it for |
|---|---|
| `AGENTS.md` | The short map loaded by coding agents: layout, conventions, doc table |
| `README.md` (repo root) | First install, database client, environment variables |
| `docs/product/agent.md` | What Ink is: tools, roles, proposals, limits |
| `docs/product/flow.md` | The product flow: decomposition, import, what is frozen |
| `docs/product/inventory.md` | Inventory of today's features |
| `docs/codebase/tests.md` | Every test and script and what each proves |
| `docs/codebase/prompt-injection.md` | What a text Ink reads can make it do, and what is accepted as a risk |
| `docs/codebase/ci.md` | The CI on every push, why a merge is not deployed by itself, the dump before a migration, the owner's steps |
| `docs/codebase/model-thinking.md` | Why an answer comes back cut or empty, the provider's defaults, every measurement on it, the decisions of 2026-12-08 |
| `docs/proposals-pitches/28-vibe.md`, `docs/proposals-design-docs/28-vibe.md` | The ambience and Ink as a drawn companion |
| `docs/product/roadmap.md`, `docs/proposals-pitches/` | What comes next, one pitch per point |
