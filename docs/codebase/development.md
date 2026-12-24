---
type: reference
title: Development
description: Running, testing, conventions, security notes, what is not built.
---

# Development

First install, the database and the environment variables are in the repo's `README.md`; this file covers the day-to-day. Written 2026-11-13, brought up to date with the code on 2026-11-28.

## Commands

```bash
pnpm dev            # api (tsx watch, :4000) and web (vite, :5173, proxies /api)
pnpm typecheck      # tsc --noEmit in every package
pnpm test           # vitest in api and web, plus bookFiles.test.ts on node
pnpm db:generate    # drizzle-kit generate, after a schema change (interactive)
pnpm db:migrate     # apply migrations
pnpm db:seed        # the demo user and "My First Novel"
pnpm db:fixtures    # the seven "[FIX]" books for exercising the agent, in the test database only
pnpm api:test       # a second API on the test database (ink_test), port 4100
pnpm db:seed:test   # the demo user in the test database
```

Demo login: `demo@writing.app` / `demo@writing.app`.

## Trying the agent from the shell

```bash
scripts/agent-conversation.sh "FIX] 1" "Fai una revisione della struttura." "Dividi la scena 4 in due."
```

It talks to the test API, `http://localhost:4100/api`, started with `pnpm api:test` (then `pnpm db:seed:test` and `pnpm db:fixtures`, once): it logs in there as the demo user, sends each message as a turn on the matching book and prints the reply, the tools called, the cards and the usage. Like every script that writes data it reads `/health` first and refuses an API that is not on the test database (`scripts/lib/test-api.sh`). `API=` points it at another test API, which is how a second model is tried without touching the running one: start a second one with `TEST_PORT`, `DEV_INK_BASE_URL`, `DEV_INK_API_KEY` and `DEV_INK_MODEL` in the environment (variables already set win over `.env`).

The other scripts: `cross-user.sh` (the security check: another user's data answers 404 on every endpoint), `try-proposals.sh` and `try-split.sh` (proposals without a model), `eval-proposals.sh` and `eval-plot-gate.sh` (judgments of the model, not for CI), `check-headers.sh <url>` (the security headers of an address, pass or fail; the one script that writes nothing).

The log of LLM calls (`llm_call`, 30 days) has no route and no page in the app. The owner reads it with `pnpm --filter @ink/api log:page <out.html> [--user <email>] [--day YYYY-MM-DD]`, a script that reads the database `DATABASE_URL` names in a read-only transaction and writes one static HTML file, readable by its owner only (0600). The file holds users' novels and chats: delete it when done.

## Tests

What exists and what each proves is in `docs/codebase/tests.md`, which also says what nothing covers. In short, on 2026-11-28: 36 test files on the API and 26 on the web. The API's run on the test database (`ink_test`) and reach the routes through `buildApp().inject`; the agent turn is tested end to end on a mock model (`src/test/mock-llm.ts`), so no test calls a provider. Judgments of a real model are the evals (`pnpm eval`), run by hand.

## Conventions

- TypeScript ESM: imports end in `.js` even for `.ts` sources.
- Enums, beats and API shapes are defined once in `@ink/shared`.
- Routes validate with `parse(schema, value)`; services take and return plain values and declare shared types as return types.
- Every book-scoped operation calls `assertBookOwned` first.
- The agent writes only proposed scenes; accepting is the user's.
- Pure functions for logic (`ink/player.ts`, `structural-review.ts`, `transcript.ts`, `bookFiles.ts`), I/O at the edges.
- Ink's engine (`apps/api/src/engine/`) imports nothing of `db/`, `config.ts` or `modules/`: what it needs of a book it asks of the `BookStore` on the turn (`engine/imports.test.ts`).
- Conventional Commits; a pitch per feature in `docs/proposals-pitches/`, its design doc in `docs/proposals-design-docs/`, tickets as GitHub issues (`docs/agents/issue-tracker.md`).

## Adding things

- **A table or column**: edit `db/schema.ts`, run `pnpm db:generate`, update the shared type, let typecheck find the services.
- **A route**: a zod schema and a handler in `*.routes.ts`, the logic in `*.service.ts`, and a line in `scripts/cross-user.sh` if it is book-scoped.
- **An agent tool**: an entry in `createAgentTools` (`engine/agent.tools.ts`) typed on the shape of the change; if it writes, it writes proposed scenes through `turn.store` (a new read or write of the book is a call on `BookStore`, in `engine/ports.ts`, implemented in `modules/agent/book-store.ts` and in `test/memory-book-store.ts`) and emits `scenes`; what it is for is prose in a file of its own, `apps/api/src/engine/prompts/tools/<name>.md`, loaded as the tool's description.
- **A stream event**: add it to `AgentStreamEvent` in the shared package; `ChatAgent.tsx` and `scripts/agent-conversation.sh` are the two readers.

## Watching the public server

Nothing is optimised blind, and nobody has to remember to look (`20-code-review/61`, issue #305).

**The slow paths.** The paths that grow slow with the size of a book or the number of users are timed where they run, and one that takes longer than its threshold writes one warning in the API's log: the message is `slow: <path>`, with the time in milliseconds and what says how large the work was (a book's id, a count of scenes, a route as declared). Never a text of a book, a searched word or an email. The table is `apps/api/src/lib/slow.ts`, each number with the measure it comes from:

| Path | Past | What it is |
|---|---|---|
| `snapshot` | 250 ms | `BookStore.snapshot()`, the whole book with its text; timed in the host (`watchBookStore`, `modules/agent/book-store.ts`), the engine's port untouched |
| `turn snapshots` | 1,000 ms | every snapshot of one turn together, with how many: `readNotes` and `readScene` each load the whole book again |
| `search` | 250 ms | `searchScenes`, full text: 5 to 39 ms on a book of 2.4 MB since the vector is stored with each scene (migration 0023, issue #313; it was 0.8 to 1 second). With the last word matched as a prefix (issue #326), measured on the test database on 2026-12-06 on a book of 3.6 MB in 300 scenes where every scene matches: 56 to 115 ms for a whole word and for a prefix alike ("decision", "deci", "the deci", one letter), with two single runs of sixteen at 175 and 256 ms |
| `request` | 1,000 ms | any answer but the chat's stream (`app.ts`): the load of a book by the web, the chat's history, an import |
| `turn start` | 500 ms | a turn before its first call to a model: the store, the history, the instructions |
| `prune` | 5,000 ms | the nightly prune of the call log |

Looked at and left out, with the reason: the summaries a turn makes before it starts and a turn's time to its first event (a model's time, not the server's: the call log has each call's duration); the trial's count before a call (one row by its key, inside `turn start` when it matters); the export and the backup zip (built in the browser from what it holds: no server path); the list searches (in the browser).

By hand, on the server, from any folder, as a user with sudo:

```
sudo journalctl -u ink-app-api --since "7 days ago" | grep "slow: "
```

No line means no problem. A line of `snapshot` or `turn snapshots` is the sign to build the cheaper read (`notes()` and one scene by id on `BookStore`, issue #305, item 3); a line of `search` means something else has changed: the search reads a stored vector since issue #313.

**Told only when there is a problem.** Two scripts run as root from systemd timers, each a root-owned copy the wizard installs, and each pings a check of its own in the owner's Healthchecks.io, which mails the owner:

| Script | When | Says all is well | Says there is a problem |
|---|---|---|---|
| `deploy/slow-paths.sh` (`ink-app-slow-paths.timer`) | every day at 04:15 | no `slow: ` line in the API's log of the last day | a ping to the check's `/fail`, its body the count per path (`snapshot: 2`) |
| `deploy/machine-check.sh` (`ink-app-machine-check.timer`) | every hour | every figure under its limit; the figures are the ping's body | a ping to `/fail`, its body what is over (`OVER: disk / is at 85%`) and then every figure |

The machine's limits, written in the script with the reason for each, from the machine of 2026-12-02 (4 cores, 7.8 GB of memory and no swap, 99 GB of disk at 20%): a disk at 80% (the root, where Docker keeps Postgres, the dumps); under 20% of memory available; over 50% of the swap in use, when there is any; a load over fifteen minutes above the number of cores; any process killed for memory in the last hour; a database of 5 GB. The mail says which, and so what to scale: the disk, the memory or the cores.

A script that cannot do its work (the journal unread, the ping not arriving, no address) exits with an error: its unit is in `systemctl --failed`, and the ping it did not send is the alert, after the check's grace. What leaves the server is a path's name and a number, or the machine's figures: nothing of a book, no id, no line of a log. Healthchecks.io keeps a ping's body and puts it in the mail of a failure (their blog says so of the mail; their documentation of the pinging API does not, and it was not tried).

The two ping addresses are secrets, since whoever has one can ping: they live in `/etc/ink-app/checks.env`, root's alone (0600), typed at the wizard's hidden prompts and never in the repository, a ticket or a chat. To set the checks up on an instance that is already running, as a user with sudo, from the folder of a checkout that holds this code:

```
deploy/setup-wizard.sh --checks
```

It is the wizard's stage of the two checks alone: it asks the two addresses (the checks are made first in Healthchecks.io: "Ink slow paths", period 1 day, grace 6 hours; "Ink machine", period 1 hour, grace 30 minutes), installs the two scripts and their units, schedules them and runs each once, so both checks turn green. Nothing is deployed and no drill is run. Not tried on the server: the units were written from the backup's, and were never started.

**The visits to the site** (issue #600). Caddy logs the requests to `tinkashi.com`, never the app's, with each address cut, and keeps them 14 days at most (`deploy/Caddyfile.snippet`). A report, on the server, as a user with sudo:

```
sudo sh -c 'zcat -f /var/log/caddy/tinkashi*.log*' | goaccess - --log-format=CADDY --ignore-crawlers -o ~/tinkashi-stats.html
```

**The restore drill**, to see that a dump can be read: it restores one into a scratch database, reads a book from it and drops the scratch database, whatever happened. As a user with sudo, from any folder, with the dump of the day:

```
sudo /usr/local/sbin/ink-app-restore-drill /var/backups/ink-app/ink_app-<YYYY-MM-DD>.dump
```

It ends with `restore-drill: OK: … restored, N book(s)` and `dropped scratch_restore_…`. That file is root's own copy of `deploy/restore-drill.sh`, installed by the wizard with the backup's: root never runs a file of a checkout, which its owner can write. Run by the owner on 2026-12-02: 3 books restored.

## Security notes

Each line says what protects what, and what it does not.

- **The token.** The JWT is kept in `localStorage`: any script running in the page can read it. It is valid 7 days and carries the account's token version (`user.token_version`), which `authenticate` compares on every request, one query each: logging out adds one to it, so every token of the account signed before, on any device, is refused, and the token of a deleted account finds no user and is refused too. A copied token is good until the user logs out, or for 7 days. If the logout request does not reach the server the browser forgets the token all the same and the token lives on; the web shows the failure in the error banner.
- **Content-Security-Policy.** Sent by Caddy on the public instance, not by the API or by Vite: `pnpm dev` has none. The header is in `deploy/Caddyfile.snippet`, its source and reasons in `deploy/csp.yml`, and a test fails when the two differ. `default-src 'none'`, `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`, no `'unsafe-inline'` and no `'unsafe-eval'`. It stops an injected inline script and a script from another origin from running, and the page from being framed. It does not stop a script served from the app's own origin (a compromised dependency in the bundle) from reading the token. `deploy/csp.yml` says the policy was read in the code and the bundle and not yet seen in a browser. `scripts/check-headers.sh <url>` checks the headers of a running address.
- **Rate limits** (`apps/api/src/lib/rate-limits.ts`): login 10 a minute per address and 5 a minute per email, registration 10 an hour per address, saving a provider key 5 a minute per user, account deletion 5 password attempts a minute per user, a chat turn 10 a minute per user. No other route has one. Beside the turn's limit, every account has at most five calls to a model in flight at once, on its own key, the trial's or the env's (`MAX_IN_FLIGHT`, counted in memory too): the next call waits for one to end, so one account cannot open turns without end on the server. They are counted in the API's memory: one process, and a restart forgets the counts. The address is `request.ip` under `trustProxy: "loopback"` (`app.ts`): `X-Forwarded-For` is believed only on a connection from the machine itself, where Caddy runs, so a client cannot pick the address it is counted under. The limits slow password guessing and scripted registration from one address; they do nothing against many addresses.
- **Accounts.** No email confirmation and no password reset. Passwords: 10 characters at least, 72 bytes at most, not a common one (`lib/password.ts`), bcrypt. A failed login answers the same for an unknown email and a wrong password. Deleting an account asks the password again and removes the user and their books in one transaction; chats, LLM-call rows, the provider key and the trial count follow by the cascades.
- **Provider keys.** Each user's own, one per user (`model_settings`), sealed with AES-256-GCM under `LLM_MASTER_KEY`, the user id as authenticated data (`lib/secret-box.ts`): a copy of the database, a backup included, does not give the keys without the master key, and a sealed value moved to another user's row does not open. It does not protect against someone who has both the database and the API's environment, or who runs code in the API, where a key is opened for every turn. The API returns only a key's last 4 characters. No rotation of the master key: if it is lost or changed, every stored key is unreadable and users enter theirs again (decided in pitch `02-byok`). A provider's address comes from `lib/llm-catalogue.ts` alone: a request that carries one is a 400, so the server cannot be made to call an address a user chose.
- **The trial** runs on the owner's key (`TRIAL_API_KEY`). What bounds the spend in code: `TRIAL_TOKENS` per account, checked before every call; 8,192 output tokens a call; five calls in flight per account (counted in memory); and `TRIAL_DAILY_TOKENS` a day (UTC), ten million by default, for all accounts together, counted in the `trial_day` table, which no account's deletion touches: past it every call on the trial's key is refused until the next day, so accounts made to spend the trial on something else cannot empty the credit in one day. It can be overshot by the calls in flight when it is reached, and the call log (`llm_call`) is read by hand now and then for accounts whose turns are not about a book. What code cannot show, decided in pitch `12-trial`: the hard ceiling is the provider's prepaid credit with automatic top-up off, an account setting the owner keeps; and a second account gets a second trial, with no email confirmation or invite code to prevent it, an accepted risk bounded by the registration limit per address and, past that, by the credit.
- **The public database** lives in a Postgres container of its own (`ink-app-db`, `127.0.0.1:5433`, made by `deploy/setup-wizard.sh`), apart from the development one (`ink-dev-db`, `127.0.0.1:5432`), whose superuser is the development role. No development role exists in it: the API's role has its password in `/etc/ink-app/api.env` (root's, readable by the service user), and its superuser is reached through `docker exec`, root's alone. So what runs as the development user (an agent session, a development dependency) can open a connection to the port and holds no password for it. It does not protect from root, from the Docker group, or from the service user, which reads the env file.
- **The env's LLM** (`DEV_INK_PROVIDER`) has no budget: the API refuses to start with it when `NODE_ENV=production`.
- **What leaves the server and what is kept.** Whatever a book holds is sent to the turn's LLM provider (on the trial, the provider of `TRIAL_PROVIDER` through the owner's account). Every call is also kept in `llm_call` for 30 days, in clear, novel and chat included; the key is not a column there and is cut from a provider's error before the row is written. Settings › Model tells the user their chats are saved.
- `JWT_SECRET`, `WEB_ORIGIN` and `LLM_MASTER_KEY` are required only when `NODE_ENV=production`. Development falls back to a known JWT secret and any origin; without a master key it refuses to store a provider key.
- Provider errors are logged with the key cut out and shown to the user as one fixed line.

## Not built

Email confirmation and password reset, a logout of one device alone, reordering characters and notes on screen (the API routes exist), a layout under 1024px (a panel says the test version is for desktop), the joins between scenes and chapter text (`docs/product/chapters.md`), the site with the guide and the videos (pitch `docs/proposals-pitches/17-site.md`). The files of the public instance are in `deploy/` (`deploy.sh`, `setup-wizard.sh`, the Caddy snippet, the backup); pitch `docs/proposals-pitches/07-deploy.md` is accepted, not closed. `docs/product/roadmap.md` has the order.
