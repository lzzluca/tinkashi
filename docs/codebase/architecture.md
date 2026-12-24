---
type: reference
title: Architecture
description: The pieces, how a request and an agent turn flow through them, the data model, the decisions behind them.
---

# Architecture

## The pieces

```mermaid
flowchart LR
  subgraph Browser
    UI[React components] --> Stores[Zustand stores]
    Stores --> Api[lib/api.ts<br/>fetch + NDJSON reader]
  end
  Api -- "/api, JWT in Authorization" --> Fastify
  subgraph "apps/api"
    Fastify[Fastify routes] --> Services[services]
    Services --> Drizzle[Drizzle ORM]
    Services --> Agent[agent: chat model + tools]
    Agent --> Writer[writer and reviewer]
  end
  Drizzle --> PG[(PostgreSQL)]
  Agent --> LLM[(LLM provider)]
  Writer --> LLM
  Shared[packages/shared<br/>types, enums, beats] -.-> Browser
  Shared -.-> Fastify
```

Three packages:

- **`packages/shared`** is the contract. It holds the planning enums and framework beats (`novel.ts`), the entity and payload types, the agent's stream events (`agent.types.ts`) and who the companion is (`companion.ts`). The API uses them for `pgEnum`, `z.enum` and service return types; the web for everything it receives. A schema change that breaks the contract fails typecheck.
- **`apps/api`** is a Fastify server: five route modules over services, Drizzle and Postgres, plus the agent.
- **`apps/web`** is a single-page React app: three columns, Zustand stores, one fetch wrapper.

## Backend

### Bootstrap and layers

`apps/api/src/app.ts` builds the app (`buildApp`; `index.ts` listens, and prunes the log of LLM calls at start and once a day): one error handler (`AppError` → its status code, Fastify's own 4xx kept, anything else a 500 with the detail only in the log), CORS limited to `WEB_ORIGIN` in production, the JWT plugin, the rate-limit plugin with no global limit (each route that needs one sets its own, from `lib/rate-limits.ts`), `/health` (a select on the database, and which database answers), and five prefixes. `trustProxy` is `"loopback"`: `X-Forwarded-For` is believed only on a connection from the machine itself, where the reverse proxy runs, so a client cannot choose the address the rate limits count it under.

| Prefix | Module | Holds |
|---|---|---|
| `/api/auth` | `modules/auth` | register, login, me, the account's instructions, delete the account |
| `/api/books` | `modules/books` | books CRUD, import, `assertBookOwned` |
| `/api/novel` | `modules/novel` | plot and framework, characters, notes, scenes, proposals, search |
| `/api/agent` | `modules/agent` | the chat turn, its history, stop, the model that answers and the caller's trial |
| `/api/model` | `modules/model` | the caller's provider key and model choice: read, save, delete |

Each module is a `*.routes.ts` (HTTP only: parse, authorise, call) over a `*.service.ts` (logic, no HTTP types). The rules every route follows:

- **Input** goes through `parse(schema, value)` (`lib/validate.ts`): a zod schema, a 400 with the flattened issues on failure.
- **Auth** is a hook: `app.addHook("onRequest", authenticate)` on the books, novel, agent and model plugins, and on each auth route that needs the caller (`plugins/auth.ts`). The token is a JWT signed with `JWT_SECRET`, valid 7 days, carrying the user id, the email and the account's token version; the hook reads `user.token_version` on every request and refuses a token whose version is not the current one, or whose user is gone.
- **Ownership**: every book-scoped operation calls `assertBookOwned(userId, bookId)` before touching data. Someone else's book answers 404, not 403.

### A deploy while someone is in the app

`deploy/deploy.sh` restarts the API with `systemctl restart`, which sends it `SIGTERM`. Read in the code, tried in the tests on a local server, and seen on the public instance on 2026-11-30 with `sudo systemctl restart ink-app-api`: made while a turn of Ink was writing, the restart took 20.4 s, the log saying `closed` with `how: finished` 20.3 s after the signal, and a sentence typed in the open scene meanwhile was saved; 150 requests in a row to `/api/auth/me` through Caddy, with a restart three seconds in, were all answered (401), none with a 502, the slowest in 2.45 s. Not tried there: a turn still running at the limit, and a save that needs its new tries.

- **Before `07-deploy/13`** the process had no handler: it ended at once. A save in flight failed, a turn of Ink in progress was cut where it was (the proposal being written left empty in the timeline, the turn not saved to the chat), and requests failed until the new process listened.
- **After `07-deploy/13` and `07-deploy/15`**, in production only (`index.ts`, `lib/shutdown.ts`, `closeInOrder`): the API goes on serving everyone while it waits for the turns running — a turn with no reader included, which is no request — up to `SHUTDOWN_LIMIT_MS` (45 s). A turn that ends within the limit is whole: its proposals and its `chat_turn` are saved. A turn still running at the limit, one asked during the wait included, is stopped as the user's Stop stops it: the proposals the writer had finished stay, the one being written is deleted (an edit of a proposal keeps its text of before), the turn is not saved to the chat, and the user's stream ends without `done`. Only then the API stops taking requests and answers the ones in flight, within `SHUTDOWN_GRACE_MS` (5 s; once more for a turn that began as the server closed), and exits 0. All of it stays under the unit's `TimeoutStopSec=60`, past which systemd kills the process, as before the tickets.
- **What a user sees.** The next process starts when this one has exited, so requests are refused (Caddy's 502) only between the close and the new process listening: the few seconds a restart always took, with a turn running or not. A save refused then is tried again by the web app (`07-deploy/14`); any other request fails. `07-deploy/13` alone closed the server before the wait, and refused everyone for as long as a turn took.
- **Caddy holds a request during those seconds** (`07-deploy/16`, `lb_try_duration 5s` in `deploy/Caddyfile.snippet`): while nothing listens it tries the API again every 250 ms, for 5 seconds at most, so a request made during a restart waits and is answered by the new process instead of failing. A connection that could not be made is tried again for any method; a request already sent only if it is a GET, so no write is sent twice. The cost: with the API really down, every request waits 5 seconds before its 502. Read in Caddy's documentation, held by a test on the file, and seen on the host (above).
- Connections kept alive by the reverse proxy are closed as soon as they carry no request: left open they would hold the close until the limit at every deploy.
- Under `pnpm dev` nothing changed: no handler, `tsx watch` restarts at once.

### Data model

Source of truth: `apps/api/src/db/schema.ts`; migrations in `apps/api/drizzle/`. Ids are UUIDs generated in the application, timestamps are `timestamptz` returned as ISO strings.

```mermaid
erDiagram
  user ||--o{ book : owns
  book ||--|| novel_meta : has
  book ||--o{ character : has
  book ||--o{ note : has
  book ||--o{ scene : has
  book ||--o{ chat_turn : has
  scene |o--o{ scene : "replaces (proposals)"
  user ||--o| model_settings : has
  user ||--o| trial : has
  user ||--o{ llm_call : made
  book ||--o{ llm_call : "made on"
```

| Table | What matters |
|---|---|
| `user` | email, bcrypt hash; `auth_provider` reserved for OAuth; `instructions`, the user's own words on how their prose should read in every book, with `instructions_updated_at`, the version a save starts from; `token_version`, carried by every token and moved on by a logout |
| `book` | title, owner |
| `novel_meta` | one per book: `plot`, `framework`, and `instructions`, the same for this book alone |
| `character`, `note` | text fields and an `order_index` |
| `scene` | `content`, `summary` (one sentence, for the agent's index), `category`, `beat` (free text: a label from another framework must survive to be reported as stale), **two orders**: `chronological_order`, and the narrative one, derived from `chapter_id` (null: a loose scene, at the head of the book) and `order_in_chapter` (the place in the chapter, or among the loose scenes; unique in its group, by two partial indexes); `status` (`accepted` or `proposed`), `replaces` (the accepted scene a proposal stands in for) |
| `chapter` | one per chapter of a book: `order_index` (unique in the book), `kind`, `title`. Its scenes point at it with `(chapter_id, book_id)`, a foreign key on both columns, so a scene cannot be in a chapter of another book; it may have no scene (`docs/product/chapters.md`). Moving a chapter writes `order_index` alone, no scene row (`reorderChapters`). Migration `0022_chapters-table` made it from the headings and dropped `scene.narrative_order`, `chapter_kind` and `chapter_title`: the one migration that is not additive |
| `chat_turn` | one completed turn: the messages as the model saw them (tool calls and results included), usage, `truncated`, and what the user did with each card |
| `model_settings` | one per user, not per book: the provider, the chat model, the writer model (null: the chat's), the key sealed (`key_sealed`, AES-256-GCM under `LLM_MASTER_KEY` with the user id as authenticated data, `lib/secret-box.ts`) and its last 4 characters in clear. A table of its own so that no query on `user` carries the key |
| `trial` | one per user, once they have used any of it: `tokens_used` (input and output together, of every call on the trial's key) and `ended` (the account saved a key of its own). A count of its own because `llm_call` is pruned and goes with a book |
| `trial_day` | one per day (UTC) the trial was used: `tokens_used`, of every account together, checked against the day's ceiling. No user: an account's deletion leaves it |
| `llm_call` | one call to a provider: the user, the book, `turn_id` (no foreign key: a failed or stopped turn has no `chat_turn` row), the role (`chat`, `writer`, `reviewer`, `summary`), provider and model, the system prompt and messages as sent, the answer's text and tool calls, tokens, duration, the error if any. The API key is not a column and is cut from `error`. Kept 30 days |

Everything under a book cascades on delete, and so do `model_settings`, `trial` and `llm_call` under a user. `book.owner_id` has no cascade: deleting an account deletes the user's books and then the user in one transaction (`auth.service.ts`), and the cascades take the rest. Scenes have a GIN full-text index over title and content with the `simple` configuration (no stemming: the book's language is unknown).

### Proposals are scenes

The central rule of the product: **AI output is never inserted silently**. It is implemented in the data, not in the UI:

- The agent only ever inserts scenes with `status = 'proposed'`.
- A proposal that edits or splits an existing scene points at it through `replaces`; several proposals can replace the same scene.
- `acceptProposals` and `discardProposals` (`novel.service.ts`) are the only way a proposal becomes part of the book or disappears, each in one transaction that also repairs the two orders.
- Two things are not scenes and travel as **cards** in the chat instead: a beat label for a scene and a drafted plot (`AgentProposal` in `packages/shared/src/agent.types.ts`).

### The agent

Ink is in two parts (pitch 26, built 2026-11-29):

- **The engine**, `apps/api/src/engine/`: the turn (`runTurn` in `chat.ts`), the tools (`agent.tools.ts`), the writer and the reviewer (`writer.ts`), a call to one of them (`sub-agent.ts`: every call ends the same way, a budget's end and a Stop as themselves, any other failure logged once and thrown as a line of our own, the usage summed, a cut answer counted; and the hand-over of a tool call, one snapshot of the book and the turn's notes, built once), the pure functions they use (`book-snapshot.ts`, `structural-review.ts`, `history.ts`, `transcript.ts`, `proposals.ts`, `instructions.ts`) and the prompt files (`prompts/`, read by `prompts.ts`). It imports its own folder, five files of `lib/` (`errors.ts`, `words.ts`, `llm-log.ts`, `llm-stream.ts`, `llm-budget.ts`), `ai`, `zod` and the shared package: no `db/`, no `config.ts`, no module of this API, no read of the environment. `engine/imports.test.ts` refuses anything else.
- **The host**, `modules/agent/`: this API's side. The routes; `agentChat` (`agent.service.ts`), the adapter that loads what a turn needs and calls `runTurn`; and the three things the engine is handed.

What the engine is handed, on every turn (`TurnInput` in `engine/chat.ts`):

| | Declared in | This API's implementation |
|---|---|---|
| `BookStore`, a port of eight calls: `snapshot`, `timeline`, `scenes`, `searchScenes`, `proposeScenes`, `writeProposal`, `saveSummary`, `deleteProposal` | `engine/ports.ts` | `openBookStore(userId, bookId)` in `modules/agent/book-store.ts`, over `novel.service` and Drizzle |
| `ChatHistory`, a port of two calls: `recentMessages`, `save` | `engine/ports.ts` | `chatHistoryFor(bookId)` in `modules/agent/chat-history.ts`, which also holds the transcript, a card's decision and the clearing of a chat (called by the routes) |
| `recordCall(role, call)`, a function, optional | `engine/llm.ts` | `recordCallFor({ userId, bookId, turnId })` in `modules/agent/call-log.ts`: the insert into `llm_call` |

Beside them: the user's instructions as a value (read by `loadInstructions` in `agent.service.ts`), the LLM, the turn's id, the Stop signal and a logger. The engine keeps what no host should forget: the four roles of a call and the cut of the user's key from an error before `recordCall` is called (`withRoles`), the trimming of the history, the save before `done`.

**Where ownership is checked.** The route calls `assertBookOwned` before the turn, and `openBookStore` calls it again: this API's store cannot be held for a book the user does not own, whoever calls `agentChat`. A store is bound to one book when it is built, and no call of the port takes a book id: each query filters on the bound one, so a scene id of another book is not found. A scene id from the model is a handle, matched among the scenes of the store's snapshot only. "Ink writes only proposals" is held by the port: `writeProposal` and `deleteProposal` act on a scene whose status is `proposed`, in the `WHERE` of one statement, and leave any other as it was. The guarantee is per host: the engine cannot check that a store filters on its book (`modules/agent/book-store.test.ts` holds it for this one). `apps/api/src/test/memory-book-store.ts` is a store in memory for the engine's tests, with no ownership at all, never imported outside tests.

One request, `POST /api/agent/chat`, runs one **turn**. Two model roles (the `LLM` type of `engine/llm.ts`, built by `lib/llm.ts`): the **chat** model routes, converses and writes briefs; the **writer** model produces every piece of narrative, and the reviewer runs on the same slot.

```mermaid
sequenceDiagram
  participant W as Web (ChatAgent)
  participant R as agent.routes
  participant A as agentChat
  participant C as Chat model
  participant T as Tools
  participant Wr as Writer model
  participant DB as Postgres
  W->>R: POST /api/agent/chat {bookId, message}
  R->>A: assertBookOwned, then stream ndjson(agentChat)
  A->>DB: open the BookStore and the ChatHistory, read the instructions
  A->>DB: runTurn: load history (chat_turn), build book context
  A->>C: streamText(system + context, history, tools)
  C-->>A: text deltas
  A-->>W: text_delta
  C->>T: tool call (e.g. splitScene)
  A-->>W: tool_call
  T->>DB: insert proposed scenes
  T-->>W: scenes
  T->>Wr: streamText(writer prompt, target scene)
  Wr-->>W: scene_delta (text streams into the proposal)
  T->>DB: save content and summary
  T-->>C: tool result
  C-->>A: closing text
  A->>DB: insert chat_turn
  A-->>W: usage, done
```

In the diagram `agentChat` stands for the adapter and the `runTurn` it calls, and every arrow to Postgres from it or from the tools goes through the store or the history.

What to know about a turn (`engine/chat.ts`, and `agent.service.ts` for Stop):

- **Book context** is rebuilt every turn and never stored in the history (`formatBookContext`, over the Book snapshot). It carries status, plot, framework and beats, characters, scenes and notes. Until an accepted scene is prose (150 words) every scene's whole content is sent; after that the scenes become an **index** (title, labels, first lines or summary, word count) and the chat reads a scene on demand with the `readScene` tool. The input is bounded by the number of scenes, not by their length.
- **One queue for two sources.** The model's own stream and the events tools emit (a proposal created, the writer's text arriving) go through one `EventQueue` in arrival order, and that queue is the response.
- **Limits**: 5 steps per turn (`MAX_STEPS`), no cap of ours on the output of a chat step, a writer's or a reviewer's call ([why](model-thinking.md)), history trimmed to 20 turns and 40 messages, up to 4 writer calls in flight at once (`WRITER_CONCURRENCY`).
- **A turn is not tied to its connection.** `lib/stream.ts` drains the generator even when the client has gone, so a closed tab does not lose the writer's work; stopping is its own request (`POST /api/agent/stop`), which aborts through an `AbortController` kept per user and book.
- **Only completed turns are saved.** A failed or stopped turn leaves no row in `chat_turn`, and a failed write deletes its empty proposal.
- **Errors**: an `AppError` shows its own message; anything else (a provider's 4xx, a network error) is logged and the user reads "the model did not answer", because the raw error may carry the endpoint or the request.

The tools (`engine/agent.tools.ts`), typed on the shape of the change with the intention as free text in `instruction`:

| Tool | Does | Result reaches the user as |
|---|---|---|
| `createScenes` | outlines new scenes at a position | proposed scenes |
| `splitScene` | one scene into smaller ones | proposed scenes replacing it |
| `editScenes` | applies an instruction to listed scenes: rewrite, write the prose, translate | a proposed replacement per scene |
| `writePlot` | drafts the plot | a card |
| `labelScene` | assigns a framework beat | a card |
| `review` | three counts made in code (`engine/structural-review.ts`), then the reviewer model's six checks of the story | text streamed in the chat |
| `readScene`, `searchScenes`, `readNotes` | retrieval: one scene's text, full-text search, the text of one to five notes | the model only |

Prompts are markdown files in `apps/api/src/engine/prompts/`, read once at startup (`engine/prompts.ts`; the build copies the folder to `dist/prompts`); what each tool is for is one of them, `prompts/tools/<name>.md`, loaded as the tool's description, with the schemas in `engine/agent.tools.ts`; what a tool then asks of the writer (the task that precedes the chat's instruction, and the format of the answer) is in `prompts/writer-tasks/`. The user's own instructions follow the system prompt of the writer and the reviewer in a block of their own, and the chat's under another introduction (`engine/instructions.ts`); who Ink is comes from `COMPANION` in the shared package (its name, kind and looks) and from `prompts/ink-lore.md` (what it may say about itself, [agent.md](../product/agent.md)), both substituted into the system prompt.

### LLM configuration

A turn's LLM is resolved per request (`resolveLLM`, `modules/model/model.service.ts`), in this order:

1. **The user's own key**, when one is saved: provider and models from `lib/llm-catalogue.ts`, where each provider's base URL is fixed. An address is never taken from a request. Models carry one of three tiers (cheap, balanced, best), shown with the name and no price.
2. **The trial** on the owner's key (`TRIAL_API_KEY`, the model of `TRIAL_PROVIDER` and `TRIAL_MODEL` for chat and writer), while the account has trial left and never saved a key. Its models are wrapped by `lib/llm-budget.ts`: a gate asked before every call and told what the call used after it (`modules/model/trial.service.ts`). The gate refuses on the account's budget and on the day's ceiling for all accounts together (`TRIAL_DAILY_TOKENS`).
3. **The env's LLM** (`lib/llm.ts`, `llmFromEnv`), only when `DEV_INK_PROVIDER` is set, which the API refuses in production: `openai-compatible` (any such endpoint from `DEV_INK_BASE_URL`, `DEV_INK_API_KEY`, `DEV_INK_MODEL`, `DEV_INK_WRITER_MODEL`), or a provider of the catalogue (`openai`, `anthropic`, …), built as for a user's key.

A saved key that cannot be opened (the master key changed or is missing, the model left the catalogue) never falls back to the other two: the user is asked to save it again. With no LLM there is no turn: Ink answers one fixed line (add a key, the trial ended, save the key again), nothing is saved and no provider is called. Sampling options live with the models: `temperature` is sent to OpenAI-shaped models and omitted for Claude, which rejects it. Whatever the source, the turn's models are wrapped once more to save every call in `llm_call` (`lib/llm-log.ts`, `modules/agent/call-log.ts`). The middleware sees the prompt and the answer, never the HTTP layer, so the key is not in what it saves.

## Frontend

### Shape

`main.tsx` mounts `App`, which is an auth gate over `AppLayout`: three columns.

| Column | Component | Holds |
|---|---|---|
| Left | `LeftSidebar` | books, the four sections, import, settings |
| Centre | `CenterSection` | one of `ScenesSection` (timeline), `PlotSection`, `CharactersSection`, `NotesSection` (the last two are one list, `RowList`, told what a row is); a scene opens over the timeline in `ScenePanel` |
| Right | `RightSidebar` → `ChatAgent` | the chat with Ink, cards, usage per turn |

### State

Zustand, one store per concern; components select slices.

| Store | Holds | Persisted |
|---|---|---|
| `useAuthStore` | user, token | token in `localStorage` |
| `useBookStore` | books, the active book | no |
| `useNovelStore` | the active book's meta, characters, notes, scenes, and every mutation | no |
| `useUIStore` | sidebars, active section, settings dialog, the error banner | no |
| `ambience/store`, `reading/store` | the room, text size and font | `localStorage` |
| `ink/store` | Ink's signals and player state | no |

`lib/api.ts` is the only place that calls `fetch`: it adds the token, turns a non-2xx into an `ApiError`, logs out on any 401, and exposes `streamNDJSON` for the agent turn. A rejected promise nobody awaited (an autosave) is caught globally in `main.tsx` and shown in the error banner.

### An agent turn in the browser

`ChatAgent` reads the stream and hands each event to two functions of `components/agentEvents.ts`, outside the component: `replyAfter` (pure) is Ink's reply after the event (`text_delta` grows it, `proposal` adds a card, `usage` and `done` close the turn), and `bookTakes` hands the book's events to `useNovelStore` (`scenes` and `chapters` as whole lists, `scene_delta` as text appended to a proposed scene while it is written; `meta`, `characters` and `notes` when Ink saved into the book by itself). The component keeps what is its own: Ink's signals, the trial's bar, the decisions on cards. The timeline shows proposed scenes in place, with accept and discard.

**One way in for the server's version of the book.** A whole list or the meta as the server has it now enters `useNovelStore` through `serverHas(bookId, slice)` and nowhere else: a reload (`refreshBook`), the answer to an accept or a discard, the chapters after a move, Ink's `scenes` and `chapters` events. Its rule: the server's rows in the server's order and places, except that a row the store holds in a newer version (`updatedAt`, compared as instants by `lib/version.ts`) keeps its text. That row is a save of the user's answered after the server read the list; without the rule an event read before the save and delivered after it put the older text and its older version back, and the user's next save was refused as stale. A row the user is writing in (text typed and not yet saved, or a save of it on its way) is held back the same way: Ink may have saved into it meanwhile (pitch 32), the user's save then starts from the older version and is refused as stale, and the user chooses between the two texts (the owner's rule, 2026-12-02). When the planning data, a character or a note changed and nothing in the book is unsaved, a revision is counted, so an open field shows what Ink saved with no reload; with anything unsaved none is counted, since a revision starts every field again. Scenes and chapters count none, and a reload counts its own. Still outside it, each for its reason: the answer to a save of one row (`saveOver`, newer by construction), `appendSceneText` (pieces of a text, with no version), and `createScene` and `deleteScene`, which shift the places of the scenes around by hand as the server does.

### Ink and the room

- `ink/player.ts` is a pure state machine: from the app's signals (typing, a turn waiting or streaming, the number of proposals, an error) and the clock to what Ink does. No DOM and no timers inside it, which is why it is tested without a browser. `ink/matrix.tsx`, `parts.tsx` and `clips.tsx` are the drawing.
- `ambience/Backdrop.tsx` is the backdrop, drawn in SVG: the Room's scene of the season (`ambience/room/`, one module a season, loaded on demand, around the shared `Room.tsx`) or the Harbour's (`ambience/harbour/`, the same way around `Harbour.tsx`); it and Ink stop moving while the tab is hidden. Their CSS animations are paused and moved by a timer (`ambience/pace.ts`, #625): 24 steps a second, 4 for the lights and the reflections; a new light that is many and slow goes in its list.
- `/dev/ink` (development only) draws every state of Ink with the real components.

### Import and export

`lib/bookFiles.ts` reads a folder of markdown files into a `BookImport` and writes a book back as a zip (`fflate`), deterministically: no model reads the manuscript. The server receives one JSON body (`POST /api/books/:bookId/import`, 16 MB limit), compares it with the stored book (`planImportInto`, a pure function in `modules/books/import-plan.ts`) and, once every conflict has a choice, writes into that book in one transaction (`importInto`).

## Decisions worth knowing

| Decision | Why |
|---|---|
| Proposals are rows with a status, not a separate table or client state | One rule to enforce in one place; the timeline shows a proposal where it would go |
| Two model roles | The chat can be cheap and fast, the writer the best available, since its output is the value |
| An index plus `readScene` instead of embeddings | For a novel, the chat choosing what to read is retrieval enough; embeddings wait for a question the index cannot answer |
| Counts made in code, read by a model | Which beats no scene has and how many scenes are written are countable; the model judges the story with counts it cannot get wrong |
| Prompts as markdown files | They are rewritten most, they diff like prose, and an eval can point at the file that ships |
| A turn outlives its connection | A closed tab must not lose a scene being written |
| `shared` is a devDependency of the API | tsup bundles only what is not in `dependencies`, and the package ships TypeScript sources |
