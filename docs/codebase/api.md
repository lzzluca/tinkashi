---
type: reference
title: HTTP API
description: Every HTTP route and the event stream of an agent turn.
---

# HTTP API

Base: `/api`. JSON in and out. Every route except register, login and `/health` needs `Authorization: Bearer <token>`; a token is a 401 once its account logged out or was deleted. Errors are `{ "error": string, "details"?: unknown }` with the status code; a book that is not the caller's answers 404. `/health` is outside `/api`: it answers once a select on the database has, and says which database.

Two answers are the same on every route that can give them:

- **409, a stale save.** A save of a scene, a note, a character, the plot or either instructions carries `baseUpdatedAt`, the row's `updatedAt` as the client loaded it. If the row has changed since, nothing is written and `details.current` is the row as it is now.
- **429, a rate limit** (`lib/rate-limits.ts`), with a `retry-after` header. The limits are named on their routes below; they are counted in the API's memory and a restart forgets them.

## Auth — `modules/auth/auth.routes.ts`

| Method | Path | Does |
|---|---|---|
| POST | `/api/auth/register` | creates the user, returns `{ token, user }`. The password: 10 characters at least, 72 bytes at most, not a common one. 10 an hour per address, a refused one counted |
| POST | `/api/auth/login` | returns `{ token, user }`. 10 a minute per address and 5 a minute per email; an unknown email and a wrong password get the same answer |
| POST | `/api/auth/logout` | ends every token of the caller's account, this one included: each is a 401 from then on |
| GET | `/api/auth/me` | the caller |
| GET | `/api/auth/instructions` | the account's instructions, `{ instructions, updatedAt }`. No id in the path: the token says whose |
| PUT | `/api/auth/instructions` | saves them: `{ instructions, baseUpdatedAt }`, 2,000 characters at most; 409 when stale |
| POST | `/api/auth/delete-account` | `{ password }`: deletes the caller, their books and everything of theirs in one transaction. The password again, although the token is valid; a wrong one is a 403. 5 attempts a minute per user |

## Books — `modules/books/books.routes.ts`

| Method | Path | Does |
|---|---|---|
| GET | `/api/books` | the caller's books |
| POST | `/api/books` | a new empty book |
| POST | `/api/books/:bookId/import` | a folder (meta, characters, notes, scenes) into a book of the user's, in one transaction: `ask` with every conflict and nothing written while one has no choice, else `done` with the counts (`BookImportInto`, `ImportResult`); 409 while a turn runs |
| PATCH | `/api/books/:bookId` | rename |
| DELETE | `/api/books/:bookId` | delete with everything in it |

## Novel — `modules/novel/novel.routes.ts`

All under `/api/novel/:bookId`.

| Method | Path | Does |
|---|---|---|
| GET, PATCH | `/meta` | plot, framework, the book's instructions (2,000 characters at most). A PATCH carries `baseUpdatedAt`, null while the book has no planning data yet |
| GET, POST | `/characters` | list, create |
| PATCH, DELETE | `/characters/:characterId` | update, delete |
| POST | `/characters/reorder` | the full list of ids in the new order (the web app does not call it) |
| GET, POST | `/notes` | list, create |
| PATCH, DELETE | `/notes/:noteId` | update, delete |
| POST | `/notes/reorder` | as for characters |
| GET, POST | `/scenes` | list (accepted and proposed, in narrative order), create (after a scene: in that scene's chapter; with no place: at the end of the last chapter) |
| GET | `/scenes/search?q=` | full-text search, at most 20 hits |
| PATCH, DELETE | `/scenes/:sceneId` | update (content, summary, category, beat, the chronological position; never the chapter), delete (its proposals go with it; answers `{ removed }`, the ids that went; the chapter stays, even with no scene left) |
| POST | `/scenes/:sceneId/split` | split by hand |
| POST | `/scenes/propose` | insert proposed scenes (what the agent's tools use) |
| POST | `/scenes/accept` | proposals become part of the book |
| POST | `/scenes/discard` | proposals are deleted |
| POST | `/scenes/reorder` | `{ ids }`: the full list of ids in the chronological order, and only that order. Answers `{ ids }` |
| POST | `/scenes/:sceneId/move` | `{ chapterId, afterSceneId }`: the scene's new place in the narrative order. `chapterId` null is the loose scenes; `afterSceneId` is a scene of that group, null for first. Answers `{ id, chapterId, orderInChapter }` for the scenes of the group it left and of the group it joined, no text |
| GET, POST | `/chapters` | list, in order; create `{ kind?, title?, fromSceneId? }`: from a scene, the chapter comes right after that scene's chapter (first, for a loose scene) and takes that scene and the ones after it in its group; without, it is empty, at the end. Answers `{ chapters, scenes }`: every chapter of the book and the scenes that changed place |
| POST | `/chapters/reorder` | `{ ids }`, every chapter of the book in its new order: a chapter moves. Only `chapter.order_index` is written, no scene row; answers the chapters, in order |
| PATCH, DELETE | `/chapters/:chapterId` | update `{ kind?, title? }` (no `baseUpdatedAt`: last write wins), delete (its scenes join the end of the chapter before it, the loose scenes for the first; answers `{ chapters, scenes }`) |

A reorder must carry every id exactly once (`assertFullPermutation`), or it is a 400. A move names one scene and where it goes, so nothing is inferred: `afterSceneId` in another group, or the moved scene itself, is a 400. Every id in a path or a body is looked up inside the book of the path, and a miss is a 404; under that, the foreign key `(chapter_id, book_id)` refuses a scene in a chapter of another book (`docs/product/chapters.md`). A PATCH of a character, a note or a scene carries `baseUpdatedAt`.

## Agent — `modules/agent/agent.routes.ts`

| Method | Path | Does |
|---|---|---|
| POST | `/api/agent/chat` | runs a turn; the response is a stream (below). 10 a minute per user |
| GET | `/api/agent/history?bookId=` | the saved turns, oldest first, as `ChatTurn[]` |
| DELETE | `/api/agent/history?bookId=` | clears the conversation |
| PATCH | `/api/agent/history/:turnId/proposals/:proposalId` | records what the user did with a card (`applied` or `discarded`) |
| GET | `/api/agent/model` | `{ model, trial }` (`AgentModelAnswer`): the name of the chat model that answers the caller, empty when none does, and where their trial stands (`percentUsed`, `low`, `welcome`), null when they are on none |
| POST | `/api/agent/stop` | aborts the caller's running turn on a book |

## Model — `modules/model/model.routes.ts`

The caller's own provider key and model choice: one row per user, and every route acts on the caller's only.

| Method | Path | Does |
|---|---|---|
| GET | `/api/model` | `{ providers, saved }`: what can be picked (providers, their models with a tier) and what is saved, the key as its last 4 characters only |
| PUT | `/api/model` | `{ provider, chatModel, writerModel?, apiKey }`: tries the key on the provider, then stores it sealed. Any other field is a 400, a base URL above all: the provider's address comes from the server's catalogue alone. 5 a minute per user, since each save makes the server call the provider with the key |
| DELETE | `/api/model` | removes the saved key and choice |

### The stream of a turn

`POST /api/agent/chat` with `{ bookId, message }` answers `application/x-ndjson`: one `AgentStreamEvent` per line (`packages/shared/src/agent.types.ts`).

| Event | Carries | Meaning |
|---|---|---|
| `text_delta` | `text` | the chat model's reply, as it is generated |
| `tool_call` | `toolName` | a tool started |
| `scenes` | the whole scene list | proposals were created or finished: replace the list |
| `scene_delta` | `sceneId`, `text` | the writer's text arriving into a proposed scene |
| `proposal` | `id`, a card | a beat label or a plot to accept |
| `usage` | input, output, peak input, context tokens | what the turn cost, summed over its steps |
| `truncated` | | the reply hit the output cap |
| `error` | `message` | one line for the user; a tool failure does not end the turn |
| `done` | `turnId` | the turn is saved |
| `trial` | `trial` (`TrialStatus`) | where the caller's trial stands after the turn; only on a stream of an account on the trial |

The order is arrival order. `usage`, then `truncated` if any, then `done` close a completed turn; a stopped turn ends the stream with nothing more, and a failed one ends with `error`. For an account on the trial one `trial` line follows, the last of the stream, after Ink's own line (a `text_delta`) when the turn crossed half or 85% of the budget. An account with no LLM to answer (no key and no trial, a trial that ended, a key that cannot be read) gets one fixed line as `text_delta`: no provider is called and nothing is saved.
