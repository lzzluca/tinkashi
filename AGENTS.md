# AGENTS.md

AI-assisted novel writing app: **the user directs, the AI writes**.

## North star

The user is the story director: they have scenes and characters in mind but
struggle with prose. The long-term value is AI-generated text under the user's
direction, which the user reviews, compares, and picks from.

**Current focus: novel planning.** Users organize scenes in a timeline (narrative
and chronological order, against a narrative framework), manage characters, write
the plot, keep notes, and chat with an AI agent whose main job is
helping complete the plot: proposing scenes that fill logical gaps and make
necessary events happen, and reviewing structure. Prose is written by
the writer sub-agent as proposals the user accepts (`docs/product/agent.md`);
chapters are rows of their own (a `chapter` table; a scene holds its chapter
and its place in it, and the narrative order is derived from the two) and the
book exports as one file divided by them; the join between two scenes is
the opening of the later one, and a chapter has no text of its own
(`docs/product/chapters.md`).

## Stack

- **Monorepo** (pnpm workspaces): `apps/api`, `apps/web`, `packages/shared`.
- **Backend**: Node.js + **Fastify** + **Drizzle ORM** + **PostgreSQL**.
- **Frontend**: Vite + React + Tailwind CSS v4 + Zustand.
- **LLM**: the **Vercel AI SDK** (`ai`), on each user's own provider key
  (Settings › Model; the list of providers and models is `lib/llm-catalogue.ts`).
  With no key saved, an account answers on the trial's key (`TRIAL_API_KEY`,
  the model of `TRIAL_PROVIDER` / `TRIAL_MODEL`, a token budget per account: `docs/product/inventory.md`)
  while it has trial left. After that, and only when `DEV_INK_PROVIDER` is set
  (local development), the env's provider answers:
  `openai-compatible` (any OpenAI-shaped endpoint from `DEV_INK_BASE_URL` /
  `DEV_INK_API_KEY` / `DEV_INK_MODEL`) or a provider of the catalogue
  (`openai`, `anthropic`, …), built as for a user's key.
- **Shared**: `packages/shared` is the single source of truth for what api and web share:
  planning enums, framework beats, API entity/payload types, agent stream events.

## Commands

```bash
pnpm dev                       # run api (tsx watch) + web (vite) in parallel
pnpm typecheck                 # tsc --noEmit across all packages
pnpm db:generate               # drizzle-kit generate (from apps/api, interactive)
pnpm db:migrate                # apply migrations
pnpm db:seed                   # create demo user + book + scenes + notes
```

- API: http://localhost:4000  ·  Web: http://localhost:5173 (proxies `/api` → 4000)
- Demo login: `demo@writing.app` / `demo@writing.app`
- Postgres (Homebrew, local): `brew services start postgresql@18`, db/user `ink_dev`.

Human-oriented setup (first install, DB client, env vars) is in `README.md`.

## Repository layout

```
apps/api/src/
  index.ts          # listens; app.ts is buildApp: error handler, CORS, JWT, routes
  migrate.ts  reset-password.ts  # a self-hosted container's: the migrations before the API starts; a new password for an email (Dockerfile, selfhost/)
  test/             # vitest global setup (ink_test), mock LLM scripts, on-test-db runner, a BookStore in memory (tests only)
  config.ts         # env parsing
  plugins/auth.ts   # @fastify/jwt registration + `authenticate` hook + authUserId()
  lib/              # errors (AppError), validate (zod parse, UUID params), password (bcrypt, the rules for a new one), rate-limits (every route's limit), stream (ndjson), llm (the LLM value: buildLLM, llmFromEnv), database (the test database's name and guards), time (`DAY_MS`), words (`wordCount`, from `@ink/shared`), slow (the slow paths, timed and logged), ink-saves (what a text becomes when Ink saves into it), web-pages (the built web, served by the API on a self-hosted instance)
                    # llm-catalogue (providers and models a user may pick), secret-box (AES-256-GCM for their keys)
  db/               # schema.ts (Drizzle tables), index.ts (client), seed.ts
  modules/
    auth/           # register/login/me, delete-account
    books/          # books CRUD, assertBookOwned
    agent/          # Ink's host, this API's side: the routes, agentChat (the adapter that feeds runTurn; Stop),
                    # book-store.ts (openBookStore: the engine's BookStore over novel.service and Drizzle),
                    # chat-history.ts (chat_turn: the engine's ChatHistory, the transcript, a card's decision),
                    # call-log.ts (recordCallFor, pruneCallLog), call-log-page.ts
    novel/          # novel meta, characters, chapters, scenes, notes CRUD + reorder; a scene's move;
                    # narrative-order.ts (the one place a query's narrative order is said)
    model/          # the user's provider key and model choice: save (checked with the provider), read, delete;
                    # resolveLLM, the LLM a user's turn runs on; the trial on the owner's key
                    # (trial.service.ts: the count and the gate; trial-budget.ts: arithmetic and Ink's lines)
  engine/           # Ink's engine: no db, no config, no module of this API (imports.test.ts)
    ports.ts        # BookStore and ChatHistory: what a host hands the engine, bound to one book
    chat.ts         # runTurn (chat model + event queue), the book as the chat reads it
    agent.tools.ts  # the tools; writer.ts: the writer and reviewer sub-agents;
                    # sub-agent.ts: a call to one of them (ask, askStreaming, askBriefly) and what a tool hands it (handOver)
    book-snapshot.ts # what Ink reads of a book: scene numbers and ids, prompt sections
    turn.ts  llm.ts  instructions.ts  history.ts  transcript.ts
    structural-review.ts (the counts)  proposals.ts (label card)
    prompts.ts      # loadPrompt; prompts/: the prompt files, markdown

apps/web/src/
  App.tsx           # auth gate; under 1024px only SmallScreenPanel
  lib/api.ts        # fetch wrapper (JWT, 401 → logout), streamNDJSON()
  store/            # Zustand: useAuthStore, useBookStore, useNovelStore, useUIStore
  components/
    AppLayout.tsx   # FirstEntry while the user has no book, then 3 columns: LeftSidebar (books + sections) · CenterSection · RightSidebar (ChatAgent)
    ProposalCard.tsx # a label or a plot offered in the chat; scenes are proposed in the timeline
    Sidebar.tsx     # resizable, collapsible sidebar shell
    novel/          # ScenesSection (timeline, drag reorder, framework beats, proposals), SceneCard,
                    # ScenePanel (a scene open in the centre column), PlotSection, CharactersSection,
                    # NotesSection, constants (labels/colors of shared enums)

packages/shared/src/
  novel.ts          # SCENE_CATEGORIES, FRAMEWORKS, FRAMEWORK_BEATS (+ beatAt), entity & payload types
  words.ts          # wordCount, isProse (150 words and over: a length), isOutline and isWritten (the scene's flag): one rule for the engine and the web
  chapters.ts       # ChapterRow, inNarrativeOrder, bookChapters (what a chapter is called), chaptersFromHeadings (an import)
  agent.types.ts    # AgentStreamEvent (NDJSON contract of POST /api/agent/chat)
                    # and AgentProposal, the writes the agent can offer
```

Each backend module has a `*.routes.ts` (HTTP layer) and a `*.service.ts` (business
logic, no HTTP types).

## Backend architecture, in layers

### 1. Fastify basics

- Handlers receive `(request, reply)`. **The handler's return value is the response
  body** — `return { ok: true }` is serialized to JSON automatically.
- **Encapsulation**: `app.register(plugin, { prefix })` creates an isolated context.
- **Hooks** = middleware. `app.addHook("onRequest", authenticate)` applies to every
  route in that plugin.
- **Error handler**: one central `app.setErrorHandler` maps `AppError` → status code.

### 2. LLM calls

LLM calls use the **Vercel AI SDK** directly (`streamText` for streaming,
`generateText` for one-shot). `lib/llm.ts` builds the turn's LLM value (chat model, writer model,
context window, name) from `config.llm`, once per request: the Claude API, or any OpenAI-compatible endpoint
from the env. That is the fallback: a
turn's LLM is resolved per request (`modules/model`, `resolveLLM`) from the
user's saved key and `lib/llm-catalogue.ts`, where base URLs are fixed — a
provider address is never taken from a request. The trial's models are wrapped by `lib/llm-budget.ts`: a gate asked
before every call, told what the call used after it. Sampling settings live there too — `temperature` is fine on an OpenAI-shaped
model and on Haiku, and current Claude models reject it with a 400, thinking
having replaced it.

### 3. Agent (chat + tool calling)

Ink is in two parts (pitch 26). The **engine** (`src/engine/`) runs a turn:
`runTurn`, the tools, the writer and the reviewer. The **host**
(`modules/agent/`) is this API's side: the routes, and `agentChat`, which
opens the book's `BookStore` (`openBookStore`, after `assertBookOwned`) and
its `ChatHistory`, reads the user's instructions, and hands them to `runTurn`
with the LLM, the Stop signal and `recordCall` (the call log). The engine
reaches a book only through that store; no call of it takes a book id.

The agent receives chat messages via `POST /api/agent/chat`. It builds book context
from novel planning data (plot, characters, scenes, the notes' titles) into the system prompt,
then calls `streamText` with its tools; the AI SDK runs the tool loop
(`stopWhen`). Conversation history is saved per book (`chat_turn`, one row per
completed turn, tool calls and results included); the last 20 turns, 40 messages
at most, go back to the model.

Two model roles (`lib/llm.ts`): the **chat** (`DEV_INK_MODEL`) routes, converses
and writes *briefs*; the **writer** (`DEV_INK_WRITER_MODEL`, `engine/writer.ts`)
produces every piece of narrative — outlines, splits, prose, edits, the plot
— and the reviewer runs on the same slot. Tools are typed on the shape of a
change (`createScenes`, `splitScene`, `editScenes`, `writePlot`, `sampleProse`,
`review`, `readScene`, `readNotes`, `searchScenes`, `labelScene`, `moveScene`, `moveChapter`, `setFramework`,
`save`, `proposeChange`, `readLore`), the intention is free text
in an `instruction`. A tool addresses a scene by id (a handle of its UUID,
resolved inside the turn's book), and a chapter the same way; a scene's number is a label for the user.
What the writer makes is saved as **proposed scenes** (`scene.status`,
`scene.replaces`) the user accepts or discards in the timeline; tool events
(a proposal created, text streaming into it) travel the user's NDJSON stream
through one queue with the model's own. `structuralFacts` is a function
inside `review`, three counts and no verdict; the reviewer's text streams straight to the
user. Ink never writes anything the user has not accepted, with two
exceptions: a move (`moveScene`, `moveChapter`) is direct, because it changes
no text and is undone by moving the scene or the chapter back, and so is the
choice of a framework (`setFramework`); and what Ink
saves to remember (`save`, with a `where`: under the heading `## Saved by Ink`
in the book's instructions, on a character, in a note, or in the plot)
is added directly, shown in the chat as a card with the exact text, and undone
by deleting the line. A change to text that exists is a card (`proposeChange`).

The agent guides in three ways (`docs/product/flow.md`), and only one is always
on: **decomposition** (a plot into scenes, a scene into smaller scenes — the
same operation at every level, recursive, and the centre of the value);
**template coverage** (the last check of the `review`, worth what the chosen framework is
worth); **causal guidance** (no logical holes — mandatory, but today an
instruction in the decomposition prompt rather than data or a tool). There is
no intermediate object between a plot and a scene: a plan is a coarse scene,
refined until it is small enough to be written.

## Module → doc map

| Module | Doc |
|---|---|
| `engine`, `modules/agent` | `docs/product/agent.md` (what Ink is: glossary, tools by shape, roles, proposals as scenes, limits, order of work), `docs/product/structural-review.md` |
| (whole product) | `docs/product/flow.md` — the three guides, recursive decomposition, import, what is frozen |
| (what exists) | `docs/product/inventory.md` — inventory of today's features |
| (what is tested) | `docs/codebase/tests.md` — every test and script, what each proves, what nothing covers |
| `db/fixtures.ts` | `docs/codebase/fixtures.md` — the seven fixture books and what each one tests |
| `apps/web` | `docs/product/ux.md`; the ambience and Ink as a companion creature: `docs/proposals-pitches/28-vibe.md`, `docs/proposals-design-docs/28-vibe.md` |

Where a document goes (`docs/README.md` says it in full):

- `docs/product/`: how the product works and must work, by area, with what is frozen or not built marked as such; `inventory.md` is everything the app does today, a line each.
- `docs/codebase/`: how the code is made and verified.
- `docs/agents/`: how agents work here.
- `docs/proposals-pitches/<NN-slug>.md`: product reasoning for one feature, why and what. `docs/proposals-design-docs/<NN-slug>.md`: engineering reasoning for an accepted pitch, how and at what cost. Both are history once the feature is built (`docs/agents/issue-tracker.md`).

`docs/` is an Open Knowledge Format bundle: every file but the index opens with front matter (`type`, `title`, `description`), and `docs/index.md` lists every file with its title and description. A test keeps that, and refuses a link that leads nowhere (`apps/api/src/docs.test.ts`).

The database schema's source of truth is `apps/api/src/db/schema.ts` (migrations in `apps/api/drizzle/`).

## Conventions / gotchas

- TypeScript ESM: imports use the `.js` extension even for `.ts` sources.
- Enums, beats and API shapes are defined once in `@ink/shared` and consumed by
  `pgEnum`, `z.enum(...)` and the web. API services declare shared entity types as return
  types, so a Drizzle schema change that breaks the contract fails typecheck.
- Route input (body and params) is validated with `parse(schema, value)` from `lib/validate.ts`.
- `@ink/shared` is a **devDependency** of `apps/api` on purpose: tsup externalizes
  only `dependencies`, so this makes it bundled into `dist/` (it ships TS sources).
- Every book-scoped operation checks ownership (`assertBookOwned`) before touching data.
- A file of `apps/api/src/engine/` imports nothing of `db/`, `config.ts` or `modules/`: it is handed a `BookStore` (`apps/api/src/engine/imports.test.ts` refuses anything else).
- AI output is NEVER silently inserted into the novel — it is always a proposal the user accepts
  (with proposals-as-scenes: Ink writes only `proposed` scenes, nothing becomes part of the book without an accept).
  The rule is about the book's text: a move by Ink (`moveScene`, `moveChapter`) and its choice of a framework (`setFramework`) are direct, and so is a line Ink saves to
  remember, into the book's instructions, a character, a note or the plot (`docs/product/agent.md`, "What Ink remembers").
- A prompt variable holds one piece of information, never a sentence (`{{name}}`, `{{chatModel}}`): the sentence around it is the prompt file's. The one exception is a block that is a file of its own and is read whole by more than one prompt (`{{plotQuestions}}`, `prompts/plot-questions.md`).
- One internal name: `ink` (the package scope `@ink/*`, the units (`ink-app-*`), the databases `ink_dev`, `ink_test`, `ink_app`, the browser's storage keys). The public name is **Tinkashi** (2026-12-19), at `app.tinkashi.com`: it lives in the domain, the page titles and the texts where the app itself is meant (the login screen, the privacy notice and the terms, the guide's opening); Ink stays the name of the companion. The repository is `lzzluca/ink`; its checkout folders (`/srv/ink/writing-app`, a developer's own) and the demo login keep `writing-app`.
- Single user per book (no collaboration in v1).
- Write code as less complex as possible; if you can delegate to a third-party library, do that and ask when unsure about the tradeoff.
- Act as a Principal Software Engineer expert in best practices, clean code, and performance. When writing or refactoring code, you must strictly adhere to these standards:
  - **Current Standards:** Exclusively use the latest native features, APIs, and patterns of the target language/framework (updated to current standards).
  - **Zero Legacy:** Strictly avoid anti-patterns, deprecated libraries, or outdated workarounds (e.g., if a modern native method exists, do not use historical workarounds).
  - **Robustness & Typing:** Write strongly typed code (where applicable) with explicit and safe error handling (no silenced exceptions or loose types).
  - **Clean Paradigms:** Favor defensive programming, pure functions, immutability, high cohesion, and low coupling.
  - **No Boilerplate:** Write concise yet highly readable code, avoiding premature abstractions or accidental complexity.

## Agent skills

### Issue tracker

Tickets are GitHub issues of this repository, read and written with `gh`; a feature's pitch is a file in `docs/proposals-pitches/` and its design doc a file in `docs/proposals-design-docs/`, the pitch linked from its own issue. A skill that says "spec" means a pitch. See `docs/agents/issue-tracker.md`.

### Building tickets

How a ticket is built and closed, the hard limits, and how several agents share one working tree. See `docs/agents/building-tickets.md`.

### Triage labels

The five default roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), recorded as a label on each issue. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root, created lazily. See `docs/agents/domain.md`.
