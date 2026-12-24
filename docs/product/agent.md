---
type: product
title: Ink — the agent
description: "What Ink is: glossary, tools by shape, the chat, writer and reviewer roles, proposals as scenes, limits, order of work."
---

# Ink — the agent

Status: **plan of record**, decided in a grilling session on 2026-10-20 and
**built on 2026-10-21** up to item 8 of the order of work (items 9 and 10
remain). "As built" notes mark where the code departs from the decision, and
why. The order of work is at the end.

## Glossary

Where a term is in Ink's system prompt (`prompts/agent.system.md`, "Words you
will meet"), the definition here is the prompt's: the two say the same thing.

- **Timeline**: the list of the book's scenes that the user sees in the app.
- **Scene**: a title and a text.
- **Outline**: a scene's text when it is a few lines that say what happens.
  An outline can hold one moment or several, and then it can be split. The
  scene's `outline` flag says so.
- **Prose**: a scene's text when it is the scene written out; the flag is off.
- **Main scenes**: the events a plot does not stand without: take one away, and
  what follows no longer makes sense. Each is one scene. In the database a main
  scene is a scene like any other.
- **Proposal**: a scene Ink wrote that waits in the timeline, drawn with a
  dashed border, until the user accepts or discards it: until then it is not
  part of the book. In the database, a scene in `proposed` status.
- **Card**: a box in the chat that shows a text Ink offers or a text it saved.
- **Category**: the kind of scene it is (exposition, clue, climax…).
- **Framework**: a blueprint for a story, a known sequence of steps a story
  goes through (Save the Cat, the Hero's Journey). The user may choose one.
- **Beat**: one step of a framework (Midpoint, All Is Lost…). A scene can carry
  one beat: the step it does the work of.
- **Instruction**: what the chat model writes to a sub-agent: what is wanted
  and why, with everything the user said that matters, in a paragraph. It can
  diverge from the user's message; it is logged, never shown.
- **User message**: what the user typed in the chat.
- **Split**: replace one scene with the N scenes it becomes. The mother goes.
- **Write**: replace a scene's outline with its prose, in place. The scene
  stays, the outline text is gone. Technically an *edit*; the product calls it
  write because the outcome may be a draft to touch up or a finished scene.
- **Edit**: new content for an existing scene, whatever the intention —
  translate, shorten, change the point of view, write it.

## What Ink is

Planning assistant, co-author and operator of the app, all three. It acts on
every field of every entity — plot, framework, scenes (title,
content, category, beat, both orders), characters, notes — including delete
and reorder.

**Guardrail**: the novel and the craft of writing. Questions about the
framework, about tension in a line, about dialogue that does not explain are
work on the book even when no scene is named. Anything else — research,
code, unrelated text — Ink declines and brings the conversation back to the
book. Historical research for the setting is out too, for now.

**Initiative**: Ink speaks when spoken to. Asked what to do next, it answers
in the chat from the book in its context and starts no review; asked for "a
review" with no check named, it lists the six checks and asks which. The
Status line that counted empty, outlined and written scenes left the context
on 2026-12-18: no rule of the prompt read it. A checklist (complete the plot,
fill characters and notes, split into scenes, write prose…) comes later, and
proactivity grows out of it.

**Lore**: what Ink may say about itself, beyond what its drawing shows, is the
list of facts in `apps/api/src/engine/prompts/ink-lore.md`: one fact a line, each line
opening with `- `, in English and in the second person ("You come from …").
That file is the lore itself. Ink reads it with a tool, `readLore`
(`INK_LORE` in `engine/agent.tools.ts`; no input, no model called), when the
user asks about it, and so does the rubric of the lore eval
(`apps/api/promptfooconfig.yaml`), so a fact is written once. The system
prompt holds no fact and no rule on the answer: it says to call `readLore` first and answer as it says (issue #329); the rules (`prompts/lore-answer.md`) come back with the facts, after them (issue #24). Ink answers from
these facts and only from them; what they do not cover is one of the Island's
secrets. To add a fact the owner adds a line to the file, and a deploy makes it
live; the comment that opens the file is for the owner and is cut before the
model sees it. With the facts, `readLore` answers what Ink's drawing does on
the user's screen and when (issue #330): a line, in the second person, for
every body, state, tic and reaction the web draws ("After 5 to 10 minutes
lying down in which nothing happens, you fall asleep…"). The names and the
lines are in `packages/shared/src/ink-drawing.ts`; the web's drawing takes
its names from there, so a drawing with no line fails the typecheck. Ink
knows these rules, not what the drawing is doing at a given moment: that is
never sent with a message. Until 2026-12-05 the lore was in the system prompt on every
turn (14 facts, about 450 tokens).

## What Ink remembers

*Pitch 32, built on 2026-12-02 (`docs/proposals-pitches/32-ink-memory.md`). The evals are written and not yet run.*

Ink remembers nothing of a conversation once it is over. What must hold for a book beyond a conversation is
written in the book, by Ink itself, once it is settled with the user:

| What | Where | Tool | Direct |
|---|---|---|---|
| How the book is written, and what holds for all of it; how the two work on it | the book's instructions | `save("instructions", text)` | yes |
| What is true of one character | that character's description | `save("character", text, characterId \| name)` | yes |
| Something to keep that is not decided | a note | `save("note", text, noteId \| title)` | yes |
| What the user answers to one of the plot's questions | the plot | `save("plot", text, question)` | yes |
| A change to text that is already there, in the instructions, the plot, a character or a note | a card in the chat | `proposeChange(where, characterId?, noteId?, find, replaceWith)` | no |

One tool, `save`, with a `where` (since 2026-12-06, issue #338; until then three tools, `saveInstruction`,
`saveToCharacter`, `saveToNote`, whose names are still in turns saved before).

- **One pattern in every place** (issue #340). What Ink saves stands at the foot of the text, under the heading
  `## Saved by Ink`, each piece with the day's date (the server's, UTC):
  `- 2026-12-02: The narrator never names the city.` The rest of the text is the user's and is never touched. It is
  plain text: the user moves, rewrites or deletes any of it. Everything under the heading counts as Ink's. A
  character or a note Ink makes holds the heading too. Text Ink saved before 2026-12-06 on a character or in a note
  stays where it is, unmarked.
- **Ink only adds by itself.** A change to text that is there is a card (`proposeChange`), a line Ink saved
  included, and in the plot too: one thing changed in it, the rest left as it is. What the user asks to add to the plot is not a change: it is their own text, and `save` adds it as it is, with or without one of the plot's questions (the owner, 2026-12-08; issue #338). Until
  2026-12-06 `save` took a `replaces` and rewrote a line of Ink's own with no card; the owner removed it that
  day, to have one way to change a text and a shorter prompt.
- **A line is one line** in the instructions and on a character: 1,000 characters at most, with no line break and
  none of `<` and `>`, since the instructions travel to every model between tags a saved line must not be able to
  close. A note and the plot take up to 10,000 characters and line breaks: a text of several lines is one item under
  the heading, its lines after the first indented under it.
- **In the plot** (issue #338) Ink saves each answer the user gives while the two define the plot, after each
  answer, whole and in the user's words, under the name of its question: `- 2026-12-06: Desire: …`. Before the
  first question Ink says that it will, and that the plot can be written out from what is saved. The plot reaches
  every model as plain markdown, as data, so the text needs none of the instructions' restrictions. A plot written
  by `writePlot` and used by the user takes the place of the whole plot, saved answers included: they were its source.
- **A name or a title makes a new one only.** `save` with a name the book has (whatever its case) answers
  with that character's id and saves nothing; the same for a note's title. In the chat's prompt each character
  carries an id in brackets, as scenes and notes do.
- **What the user sees.** A card in the chat with the exact text and where it went, with no button
  ("Saved to this book's instructions"), kept with the turn. In the section, the text at once, with no reload,
  unless the user is writing there: a row with unsaved text is held back, the user's next save is refused as stale,
  and the stale banner shows both texts (the owner's rule of 2026-12-02; `docs/codebase/architecture.md`).
- **A change** is a card with the text as it is and the text proposed, "Apply" and "Discard". The old text must
  occur exactly once when Ink proposes it. Applying is the user's own save, from the version the browser holds;
  when the text has changed since, the card says so and nothing is saved.
- **The server never refuses Ink's save for an open field** (it cannot know one is open): the row is read locked and
  written in one transaction, so no save of the user's is lost.
- **The limit.** A book's instructions hold 200,000 characters; past 10,000 the field says what the text costs.
  At the limit Ink is told the instructions are full, in the user's own words, and saves nothing.
- **Within a turn**, a scene written after a save into the instructions reads the new line.
- **Security.** What Ink saves comes back as its own instructions on every later turn, and reaches the writer. A
  line in an imported file, in a note or in pasted text can ask to be saved. What softens it: the prompt forbids
  saving a text because the text asks for it; a line has a shape that cannot close the tags; every save is a card
  with the exact text; it stands dated under Ink's heading, in every place Ink saves to, where the user checks later what Ink saved and deletes it. None of these stops a model
  that is talked into it: the card is what lets the user see it. One user per book keeps the harm to their own book.

## The plot comes first

*Since 2026-12-05 there are no two ways and no saved choice (the review of the prompts, `prompts/agent.system.md`,
"What a plot holds"): Ink does what it is asked without asking first how the user works. The plot's questions
matter only when the user works on the plot, asks for it to be written, or asks for the scenes of the whole story,
and then a partial plot is allowed. What follows in this section, and the paragraph below, are the earlier
decisions, kept as history.*

*From 2026-12-02 to 2026-12-05 this was one of **two ways into a book** (issue #286, `prompts/agent.system.md`, "Two ways into a
book"). The user chooses: the plot first, as below, or pieces first (scenes, vignettes, characters, and the plot
from them, or never). When the instructions do not say which and the plot is thin, Ink asks once, says what it
will do, and saves the answer in the book's instructions with `saveInstruction`; working pieces first it does not
bring the plot up again until asked, and then rewrites its own line.*

*Decided 2026-10-22, built the same day (order of work, 12): prompt work in
`prompts/agent.system.md`, the writer's outline and plot tasks, and
`scripts/eval-plot-gate.sh`.* The plot is the root of
the tree in [`flow.md`](flow.md), and today nothing checks that it is one: a
premise — a shy man, a bar, a woman — counts as a plot because the field is
not empty, and the outline fills the first act with invented detail that
goes nowhere. So Ink reads the plot against a fixed measure before it
decomposes anything, and helps complete it when it falls short.

**The measure**, the same whatever the framework (the framework measures the
scenes' coverage, not the plot): a plot is complete when the text answers
six things.

1. *Protagonist*: who they are, and what they lack when the book opens.
2. *Desire*: what they want, concrete enough to film, and what they are
   really after underneath.
3. *Obstacle*: what or who stands in the way, seen from outside — a
   shyness is an obstacle only once it shows as something they trip on.
4. *Stakes*: what they lose if they fail, and what they are ready to pay.
5. *Escalation*: what goes wrong first, and the point past which they
   cannot turn back.
6. *Ending*: how it ends — what they get, what it costs, how they differ
   from the opening.

**The gate is soft.** When the user asks for scenes and the plot fails the
measure, Ink says what is missing and offers the interview. If the user
insists, Ink outlines only what the plot covers and says in the chat where
it stops ("outlined up to scene 6; the plot ends there, the ending is
missing") — the timeline holds only real scenes, never a placeholder, never
an invention. Below *protagonist + desire* there is nothing to outline,
and Ink says so instead.

**The interview.** Ink opens the first item the plot lacks, one item a
turn, with an open prompt first ("who is Marco when the book opens, and
what does he not yet know about himself?"); two or three concrete
proposals only when the user stalls or asks for them, and as much
brainstorming as the user wants beyond that. An answer that covers three
items at once ticks all three. The user leaves whenever they like ("enough,
write the plot") and comes back whenever they like; Ink never asks a
seventh thing. The plot card (`writePlot`) comes when the six items are
there, or when the user asks for it earlier — then with a `## Missing`
section listing what is still open, which Ink reads next time. Before the
card, one bounded push for a better plot: one or two complications Ink
would add, the user takes or leaves. The plot stays free text: no fields,
no migration.

Ink talks about the framework only when the scenes come, never during the
interview: if none is set, one question then, not before.

**The outline can replace scenes** (*built 2026-10-22*). A section of the
writer's outline may say `replaces: 7`; the proposal then stands in for
that scene as `editScenes` proposals do, instead of leaving a duplicate for
the user to discard by hand. The writer's overview lists every scene,
proposals marked, numbered as the chat numbers them, so the number means
the same on both sides; a number that points at a proposal is ignored and
the scene is added instead.

A brainstormer sub-agent on a stronger model is in the freezer, until Ink
visibly runs out of ideas.

## Three levels, three rules of growth

| level | examples | add one when |
|---|---|---|
| **tool** — the shape of a change | `create`, `edit`, `split`, `delete`, `reorder`, `review`, `readScene` | the *shape* is new |
| **sub-agent** — a role with its own prompt and context | writer, reviewer | a *context* is new |
| **instruction** — free text | translate, shorten, write the prose, less drama | never |

Tools are typed on the shape of the change, never on the intention. A tool
for every intention would mean every intention nobody thought of is a
missing feature and a deploy; here an intention selects a prompt, not code.
Specialisation lives in the sub-agent's prompt. Code is responsible for what
it can verify — the scene exists, the ids resolve, nothing is written without
an accept — and those properties depend on the shape, not the intention.

Tools do not exist per intention. `split` is its own tool because "one
becomes N" has semantics of its own: inherited beat and category, a place in
both orders.

## The engine and its host

*Built 2026-11-29 ([pitch 26](../proposals-pitches/26-ink-operations.md)); nothing changed for the user.*
Ink's logic is an **engine** that could run in another host: the turn, the
tools, the writer and the reviewer, with their prompt files, in
`apps/api/src/engine/`. It reads no database and no environment. A **host**
hands it, on every turn:

- a **`BookStore`**: what Ink reads and writes of one book, eight calls, bound
  to one user and one book when the host builds it. No call takes a book id,
  so a scene of another book cannot be named through it. It holds the rule
  "Ink writes only proposals" for every host: the write of a text and the
  clean-up after a failed write act on a proposal only, and a proposal the
  user accepted meanwhile is left as it is;
- a **`ChatHistory`**: the book's recent turns, and the save of this one
  (before `done`). The trimming stays in the engine;
- **`recordCall`**, optional: where a model call of the turn is logged, the
  user's key already cut from it;
- the user's instructions as a value, the LLM, the turn's id, the Stop signal.

This API is the one host (`modules/agent/`): it checks that the user owns the
book, at the route and again when it opens the store, and implements the two
ports over its database. The files and where ownership is checked are in
[`architecture.md`](../codebase/architecture.md). Not built: a second host, a
package of its own, a route that runs an operation without the chat.

## Roles and models

Two slots in `.env`, two models. Cost to check on the provider's pricing page
before fixing them.

- **chat** (`DEV_INK_MODEL`, `deepseek-flash`): understands, routes, converses,
  interprets facts, proposes labels, reorders, deletions, a framework change;
  answers the trivial follow-ups itself. It is the retriever: it has the index
  and the conversation, and chooses what the sub-agents see.
- **writer** (`DEV_INK_WRITER_MODEL`, `deepseek-v4-pro`): everything that
  produces narrative — prose, edits, outlines, main scenes from the plot,
  splits, the plot itself. One prompt (`prompts/writer.system.md`), always the
  same, with the holes filled by code. *As built:* no structured output —
  streaming an object on an OpenAI-compatible endpoint was the fragile part.
  The writer closes the text with two lines, cut from the content on save
  (and held back from the timeline stream): `## Summary` — what happens in
  the scene now: who, where, what changes — kept in `scene.summary`, and
  `## Changes` — what it did to the text — for the chat; the tool returns
  title, word count and those two lines, never the prose, which would
  otherwise sit in the chat's history for forty messages. A changed title
  travels as a first line `# Title`.
  The user's own instructions (pitch 16: one text for the account, one for the
  book) close the writer's and the reviewer's system prompt, after the book, in
  a block of their own (`prompts/user-instructions.md`): read before the book,
  they lost to its prose and its names about one run in two; the chat reads them too, introduced by
  `prompts/user-instructions.chat.md`, so that its briefs do not go against them.
  What decides how the prose reads (tense, person, voice), in order of
  precedence (2026-11-14):
  1. the request in the conversation — the chat puts it in the brief as the
     user's request and never chooses one itself; the writer is told that what
     the instruction of its task explicitly asks comes before the instructions;
  2. the book's instructions;
  3. the account's instructions (where the two disagree, the book's wins);
  4. the prose already in the book: the writer reads voice, tense and person
     from the notes it was handed and from the scenes around the one it is
     given, and keeps them;
  5. the default (`prompts/writer.system.md`): the close third person and the
     past tense, only where nothing above decides — the author asked for
     nothing, the instruction says nothing, the book has no prose yet.

  The prompts state 1–3 and 5 in so many words; that the instructions come
  before the book's existing prose is what "follow it wherever it applies"
  amounts to, no line says it.
- **reviewer** (the writer's slot, `deepseek-v4-pro`;
  `prompts/reviewer.system.md` and one file of `prompts/reviewer-checks/`): the `review` tool takes a `check`,
  one of six, makes the counts of that check
  ([`structural-review.md`](structural-review.md): evidence, never a verdict),
  and hands the reviewer the book first (whole, or the scenes by their summaries, as the check needs; read as if
  every proposal were accepted), then the check and its counts, and the conversation. A check the book cannot
  answer makes no call. *As built:* the reviewer's text **streams straight into the
  chat** as it is written; the chat model is told it has been shown and adds
  at most a line. Verbatim by construction. `structuralReview` survives as a
  function, tested on its own; it is no longer a tool.

Pricing checked on 2026-10-21 (per 1M tokens, off-peak / peak): flash $0.15 /
$0.30 in, $0.60 / $1.20 out; v4-pro $0.66 / $1.32 in, $1.98 / $3.96 out. A
300-word scene on the pro writer measured ~10.7k tokens in and ~2k out for
the whole turn, chat included: under a cent.

A sub-agent is one `generateText`: one request, one answer, no tools, no
steps. Only the chat has the tool loop. The best model is involved wherever
output is produced, because the output is the value.

### What a sub-agent sees

Plot, **the notes of the turn** (pitch 33: those the chat read
with `readNotes` in the turn and those the tool call names in `noteIds`, each
whole and once, with the text the book holds at the write; none when Ink read
and named none), the
characters, the target scene, the scenes the chat chose (the adjacent ones
by default), **the same conversation history the chat sees** (already
trimmed), and the instruction. No RAG: for a novel, an index plus
`readScene` is retrieval, and the chat is the one doing it. Embeddings are
reconsidered when a continuity question ("where did I mention the blue car")
cannot be answered from the index.

The chat's own prompt carries the whole book — every scene's `content` —
until an accepted scene is prose (150 words). Then it carries an **index**
(title, category, beat, the first two lines and a word count) and reads
scenes on demand with `readScene`, by the scene's id. This is what bounds the input by the number of scenes rather
than their length; everything else in "Limits" is observation, not control.

The notes are an index from the start (pitch 33): one line per note, its id
in brackets and its title (the first words of its text when it has none),
and `readNotes` for the text of one to five. A note is the user's context
for the book, never an instruction to Ink.

### What comes back to the chat

A turn is the AI SDK's tool loop (up to 5 steps). What it leaves in the
conversation, in order: the user's message; an assistant message holding the
tool call (`editScenes`, scene 3, the instruction); a `tool` message holding
the **result**, the JSON object the tool's `execute` returned; the assistant's
final text. All of it is saved as one `chat_turn` row when the turn completes
and is sent again on every later turn until it falls out of the window (the
last 20 turns, 40 messages at most) — which is why
what a tool returns is a cost, not a detail. The chat reads a result as the
outcome of its own call and decides the next step: another tool when the
request needs one ("create a scene and update the second"), the reply
otherwise. `shown` is an instruction to the chat inside the result ("it is in
the timeline, do not paste it, pass on the summary").

| Tool | Fields returned |
|---|---|
| `editScenes` | `shown`; `scenes[]`: the scene asked for (`sceneId`, `sceneNumber`, `title`), `proposal` (the same three for the scene where the new text waits: the scene itself when it was a proposal already), `words`, `summary`, `changes` — never the prose. A failed scene: its three and `error`. |
| `createScenes` | `shown`; `scenes[]`: `sceneId`, `sceneNumber`, `title`, `category`, `beat`, `content` (the outline, a few lines), `replaces` (the scene it stands in for as `sceneId`, `sceneNumber`, `title`, or null). |
| `splitScene` | `shown`; `original` (the scene split: `sceneId`, `sceneNumber`, `title`); `scenes[]`: `sceneId`, `sceneNumber`, `title`, `content` (outline). |
| `writePlot` | `proposal` (`kind`, `plot` — the whole text, it is the card); `shown`. |
| `review` | `shown` ("already shown word for word, do not repeat"); `review`, the reviewer's whole text. |
| `sampleProse` | `shown` ("already shown word for word, not in the book, do not repeat"); `sample`, the writer's whole text. Prose the user asked to read in the chat (an example, two versions of a line): the writer's, on the user's instructions and the whole book, with its own prompt (`prompts/sample.system.md`), streamed into the chat as the review is. Nothing is saved and no proposal is created; to put it in a scene the user asks, and `editScenes` writes it; a scene the book does not have is first created by `createScenes`, which makes only outlines. |
| any tool of the writer or the reviewer | plus `cut`, when the output cap stopped one of its answers (finish reason `length`): the text is not whole, or was not written, and the chat must not present it as finished. What was written is kept (a proposal stays a proposal). The user reads, after the chat's reply: "The text was cut: it was too long for one answer. Ask me to continue, or for a shorter piece." An answer with no text at all is a failure and leaves no proposal: "the answer was cut before any text was written" when the cap stopped it, "the model did not answer" otherwise. |
| (the writer's closing lines) | A written scene ends with `## Summary` and `## Changes`: the first is kept as the scene's summary, the second goes to the chat. When the writer leaves them out (about one scene in five on DeepSeek V4.1 Flash, whatever the wording), a second small call on the summary slot (`prompts/closing-lines.system.md`) reads the scene before and after and the instruction, and gives the two lines. If that call fails the scene is kept with no summary, and the summary job gives it one on a later turn. Not asked for a scene the output cap cut. |
| `readScene` | `sceneId`, `sceneNumber`, `title`, `category`, `beat`, `status`, `content`. |
| `readNotes` | `notes[]`: `noteId`, `title`, `content` (the whole text), or `noteId` and `error` for an id that names no note of the book; the others are still read. Each note read is recorded on the turn and handed to the writer and the reviewer. |
| `searchScenes` | `hits[]`: `sceneId`, `sceneNumber`, `title`, `status`, `snippet` (the passage, matches in `**`). Empty when nothing matches. |
| `labelScene` | `sceneId`, `sceneNumber`, `title`, and the card (the scene's whole id, `beat`). |
| `moveScene` | `shown` ("moved, not a proposal, nothing to accept"); `scene` (`sceneId`, `sceneNumber`, `title` as they are after the move); `chapter` (`chapterId`, `name`: where it is now, `loose` for no chapter); `placeInChapter`, from 1. No model is called. |
| `moveChapter` | `shown` (the same, and that its scenes went with it); `chapter` (`chapterId`, `name` as it is after the move); `chapters[]`, every chapter of the book in order with the same two, since a chapter is numbered by its place. No model is called. |
| `setFramework` | `shown` (the book's framework is chosen, not a proposal; a scene keeps its beat, stale if it is not of the new framework); `framework`, as chosen; `beats[]`, its beats in order, none for `none`. |
| any, on an id the book does not hold | `error` only, and nothing written. |

**A tool addresses a scene by id; a number is a label** (pitch 03, "Within a
turn"; built 2026-11-29 on the mock model, no real model has read these tools
yet). A scene number is always the number on the card in the timeline's
narrative view: position in narrative order over every scene, proposals
included. It is how Ink and the user name a scene, with its title, and no
tool takes it: Ink's own writes move the numbers.

What the chat reads and writes as an id is a **handle**: the first 8
characters of the scene's UUID, the whole UUID for two scenes of one book
that share them. The listing in the chat's system prompt prints it in
brackets after the number (`3. [5d0e77a2] **The letter** [clue]`), and that
line is the map from the number the user says to the id the tool takes. The
writer's and the reviewer's listings carry no id: they call no tool, and the
writer still answers `replaces: <number>` against the listing of its one call.
The system prompt says once that an id is for tool calls and is never shown
to the user.

Every tool that takes scene ids takes them under one name, `sceneIds`, a
list: of exactly one for `readScene`, `splitScene` and `labelScene`. With two
names (`sceneNumber` and `sceneNumbers`, while the tools took numbers) the
chat called `editScenes` with the singular about 4 times in 80, each refused
by the schema and called again. `createScenes` takes `afterSceneId`: an id,
the word `start` to open the book, or nothing to append; it refuses any other
parameter, so the `afterSceneNumber` of a turn saved before is a call made
again and not scenes at the end of the book.

**A chapter is addressed by id too** (`23-chapters-table/09`, built
2026-11-29 on the mock model). Its handle is made the same way from the
chapter's UUID and opens the chapter's heading in the chat's listing
(`### [9c41b0f3] Chapter 2 — The storm`); `chapterByHandle` resolves it among
the chapters of the turn's book, with the same refusals. Not by its name: two
interludes share one, and "Chapter 2" is another chapter once a chapter has
moved. `moveScene` takes it as `chapterId`, where the word `loose` means the
scenes in no chapter; `moveChapter` as `chapterId`, `beforeChapterId` and
`afterChapterId`.

One module, the Book snapshot, resolves a handle (`sceneByHandle`), among
the scenes of the turn's book and nowhere else: the handle comes from a
model that reads the user's text, so it is untrusted input. An id of another
book, a garbled one and one never issued get the same error; a handle two
scenes share gets its own; nothing is guessed and nothing is written. A tool
loads the snapshot once and hands it to the writer. A tool that wrote scenes
answers from the timeline read after the write, without the scenes' text,
and names only the scenes it touched, each by id, number and title as they
are now. The listing in the chat's system prompt is built once per turn, so
after a write its numbers are old for the other scenes: `shown` tells the
chat to name a scene the result does not list by its title for the rest of
the turn. If it does not, the user reads a number that is off; no write goes
to the wrong scene.

So `editScenes` is the only writer tool without text in its result; outlines
and the plot are short and the chat needs them. Two open points: `review`
returns the whole review although the user already has it — kept so the chat
can refer to it in later turns ("do the second thing it proposed"), to be
revisited with the numbers; `readScene` is the one way prose enters the chat,
on demand, consistent with the index.

## Writing

`editScenes({ sceneIds, instruction, writes })`: one decision by the chat, N
calls to the writer **overlapped** (`writes`, `"prose"` or `"outline"`,
required, is the flag each proposal gets: the chat knows what it asked for,
the text's length does not; a loop starts the requests, four in
flight at a time, the code awaits them all), N proposals. The array is the bulk: "translate
every scene" is one call with every id, so the chat never loops and never
spends a step per scene. No cap on the number of scenes or on their length
for now — a scene of a million words is a scene — and no "one prose scene per
turn" rule: the user asked for no limits, and for visibility instead.

Validation that stays: the scene ids are scenes of the book, no duplicates, the
instruction is not empty and at most 4000 characters — a brief, not the
work; the chat's first instinct was to outline every scene inside it.

Plot → main scenes is one call to the writer and N proposals at once
(`createScenes({ afterSceneId?, instruction })`). `splitScene({
sceneIds, instruction })` goes through the writer too and keeps its
semantics (children inherit category and beat and take the mother's place).
Both ask the writer for `## Title` sections — `category:` and `beat:` lines,
then the outline — the shape the importer reads, parsed the same way.
`writePlot({ instruction })` drafts the plot from the user's idea
as a **card in the chat** ("use as the plot"): the novel's meta has no
proposed state, and a plot is one text the Plot section edits.

The label is still a card in the chat (`labelScene`): a beat is a field, not
content, and the card says what changes where a proposed scene would not.

The writer's text **streams** into the proposal as it is generated; a minute
of silence is the "stuck on thinking…" bug.

## Proposals are scenes

A proposal is a real scene with two extra columns:

- `status`: `proposed` | `accepted`. The agent only ever creates `proposed`
  scenes; the rule "AI output is never silently inserted" becomes **"Ink
  writes only proposed scenes; nothing enters the book without an accept"**.
- `replaces`: the id of the scene this one replaces, or null.

**The second exception: what Ink remembers** (pitch 32, built 2026-12-02; next section). A line saved into the
book's instructions, a line on a character, text into a note: added by Ink itself, shown at once in a card with
the exact text, and undone by deleting the line. A change to text that is already there is no exception: it is a card.

**The exception: a move.** `moveScene` and `moveChapter` write directly, with
no proposal and no card (the owner's decision of 2026-11-29, issues #213 and
#229). The accept rule is about text: a move changes none, loses nothing the
user wrote, and is undone by moving the scene or the chapter back. Each is the
user's own move (`moveScene` and `reorderChapters` in `novel.service.ts`,
through the BookStore), so there is one ordering rule.
`moveScene({ sceneIds, chapterId?, beforeSceneId?, afterSceneId? })` takes
one scene and at most one place: before or after a named scene, in that
scene's chapter, or a chapter (`loose` for none), of which it becomes the
last. With no place the scene is the last of its own chapter. Two places
are refused, and so is a proposed scene. The stream carries a
`scenes` event after the move, so the open timeline shows it.
`moveChapter({ chapterId, beforeChapterId?, afterChapterId? })`
takes one chapter, which moves with its scenes, and at most one place: before
or after a named chapter. With no place the chapter is the last of the book. Only the chapters' order is written; the stream carries a
`chapters` event, the chapters in their new order, for the open timeline.

**The same exception: the framework.** `setFramework({ framework })` writes
directly too (the owner's decision of 2026-12-12, issue #410): the choice of
a framework changes no text and the user changes it back in the timeline. It
takes one of the frameworks, or `none`. Only the framework is written: the
plot and the book's instructions stay, and a scene keeps the beat it carried,
which the app shows as stale when it is not of the new framework. The stream
carries a `meta` event for the open app. Ink sets it when asked to, or on a
yes to its own suggestion; asked only which framework suits the book, it
answers and sets nothing.

One mechanism for every shape:

| shape | what the agent creates | accept | discard |
|---|---|---|---|
| create | one `proposed`, `replaces = null` | status → accepted | delete it |
| split | N `proposed`, `replaces = mother` | children → accepted, mother deleted | delete the children |
| edit / write | one `proposed`, `replaces = original` | content copied into the original, proposal deleted — the original keeps id and position | delete it |

The replaced scene never changes status: the UI marks it "to be replaced"
because proposals point at it, a derived fact. Two proposals with the same
`replaces` are "compare and pick", which takes that item out of the freezer.

Proposals live in the timeline, styled as proposals, at their position; the
chat shows the writer's summary and "accept all / discard all". First
iteration: accept or discard the batch. Then per scene: accept, discard, edit
in the panel, or ask the chat ("the 4th is too dramatic, less drama, keep the
rest") — the chat calls the writer on the proposal, and the proposal updates.
Click a proposal and it opens in the centre panel; for an edit the panel shows
before and after ([`ux.md`](ux.md)).

Export, the review's facts, the agent's context and the orders know that
proposed scenes exist: export and the facts see accepted scenes only; the
agent's listing marks them `PROPOSED`, numbered in place, so "the fourth" in
the chat is the fourth in the timeline. The mark names the relation on both
sides — a proposal says which scene it replaces, a scene says which proposals
wait to replace it — because a bare `PROPOSED` next to a lookalike read as a
duplicate to the chat; `scripts/eval-proposals.sh` asks the chat about such
a scene and fails on "duplicate". *As built:* `replaces` cascades —
deleting a scene deletes the proposals pointing at it — so a proposal never
outlives its target and the "target is gone" error never happens; the
replaced scene stays `accepted` and is only *marked* as replaced, a derived
fact. Deleting a scene now compacts both orders (the old gap is gone).

Saving: a proposal is created empty when the writer starts, so the user
sees where it lands and watches the text arrive (`scene_delta` events), and
is saved whole when the writer is done. **Stop is a request of its own**
(`POST /api/agent/stop`): it aborts the turn, and a stopped write leaves no
empty proposal behind. A dropped connection does not abort anything: the
stream is drained to its end server side, the writer finishes and saves
(measured: client gone at 6 s, proposal saved with 392 words 40 s later).
The turn itself completes too and is saved in `chat_turn` like any other
(`lib/stream.ts` drains the generator, the insert runs with nobody
listening): what is lost on a drop is only the reply as it streamed, and the
user reads it back when the chat is opened again (`GET /api/agent/history`).
A stopped turn, a failed one and one whose budget ended are not saved.

## Limits and guardrails — as they are

**A large write is asked about first, never blocked** (issue #314, 2026-12-02; `engine/large-write.ts`).
`editScenes` costs one writer call a scene, and a whole book fits in one message. Before any call the tool
measures what it was asked: more than 20,000 words of scenes, more than 15 scenes, or a scene of more than 4,500
words (one answer holds about 6,000, less the model's thinking; a longer one comes back cut). Past a measure it
writes nothing and answers with the figures; Ink says them, names a scene too long and offers to split it, and
asks. The user's yes runs the same call with `confirmed`, which the tool takes only when the saved history shows
the question in the turn before: a model cannot give the yes itself. The numbers are reasoned from the output cap
and the trial's size, not measured.

Decided: **no blocks**. What the user sees instead, per turn, under Ink's reply:
tokens sent, tokens received, how full the context window is
(`peakInputTokens / DEV_INK_CONTEXT_TOKENS`, the window being configured, never
reported by a provider). In tokens, not money: a price table per model goes
stale, the user knows their own rate. The `usage` event sums the chat's steps
and every sub-agent call (each step re-sends the prompt, so the sum is the
bill); the peak is the largest single request, the one the window must hold.
*Not built:* the estimate before a bulk call runs.

What exists today, so nobody has to rediscover it (`engine/chat.ts`):

- **Input size is decided by our code**, not by the model: system prompt with
  the whole book, history, the user message. The model only controls its
  output and its tool arguments (bounded by zod).
- **History**: at most 40 messages, the oldest dropped first, cut at a user
  message so a tool call is never separated from its result, read from the
  book's last 20 turns. Saved in `chat_turn`, per book (a book has one
  user), with no expiry: it lasts until the user clears the chat
  (`DELETE /api/agent/history`) or the book is deleted. Only completed
  turns enter it.
  A scene's text read or made in an earlier turn does not go back to the
  chat: at load, the `content` in the results of `readScene`, `createScenes`
  and `splitScene` is replaced by a line saying it was dropped and the scene
  is to be read again (`engine/history.ts`, `withoutSceneText`); id, number and title
  stay. The same pass drops `timeline`, the listing of the whole book that a
  writing tool's result carried in turns saved before 2026-11-29; the calls
  of those turns stay as saved, with `sceneNumbers`, and a model that copies
  that shape is refused by the schema and calls again. Inside the running turn nothing is dropped, and the saved rows and
  the chat the user reads back do not change.
  A card's result says, as saved, that nothing is saved until the user
  applies it. At load, the `shown` of a card the user applied or discarded
  since says so instead (`withDecisions`, from `chat_turn.decisions`), so
  that Ink does not tell the user a change they applied is still waiting; a
  card still waiting keeps its line.
  A character or a note that a card of those turns saved to or offered a
  change to, and that the user has deleted since, is named after the
  conversation, next to the user's message, as the model gets it: "(Since
  those messages, the user deleted from the book: the character "Lea".)"
  (`goneSince`). The turn is saved with the user's words alone. Said before
  the conversation, in the system prompt, the same news was read as older
  than the card (`docs/codebase/tests.md`).
- **Steps**: 5 per turn (`stopWhen: isStepCount(5)`). A step is one loop of
  "model emits tool calls → code runs them → results go back". Several tool
  calls in one model reply are one step. When the steps run out the reply
  just ends; no event.
- **`truncated`**: emitted when the model stops with `finishReason ===
  "length"`, i.e. it hit the provider's output limit: the chat has no cap of
  its own (issue #485). About output, not steps.
  A step stopped this way runs none of the tool calls it held: no card is
  made, nothing is saved. On the next turns each of those calls goes back to
  the model with a result that says it did not run (`withMissingResults`,
  `engine/history.ts`; issue #401).
- **Context warning**: after the turn, a log warning when input tokens reach
  80% of the window. Past the window a hosted API answers 400, never silently.
- **Import**: the only limit is Fastify's body limit, 16 MB. A million-character
  book passes without a word, and then costs its whole length on every turn.
- Nothing is ever written to the book by the agent. The worst case is wasted
  tokens and time, and the usage line shows them.

## The MVP target

The user's goal (Todoist, 2026-10-20): *an agentic flow that, from a 2-3 line
prompt, writes the plot, splits it into scenes and writes the prose of at
least one scene, tried end to end on a real story; it runs end to end on two
different prompts, each step (plot → scenes → prose) is a separate agent/step
that saves its output, and the prose of one scene can be reread without
regenerating it.*

Mapped on this spec: the writer is the agent of every step, the proposals in
the database are the saved output, `content` is where prose is reread.
Needed: items 2, 3, 4 below, plus a **plot proposal** — the writer writes
the plot from the prompt, the user accepts it onto the novel meta — which
the order below has inside item 9 and the MVP needs first (see 4b). Not
needed for it: 1, 5 (the timeline card shows prose, badly), 6, 7, 8, 10.

## Order of work

Value first; each step with how it is verified (shell scripts as in
`scripts/agent-conversation.sh`, and the browser where the UI changes).

1. **`usage` in the stream and in the chat** — *built 2026-10-21* (`02bb219`).
2. **`status` + `replaces` on scenes** — *built* (`e1d6983`, `4188ba2`):
   migration `0009`, `POST …/scenes/propose|accept|discard`, the timeline
   draws proposals, `scripts/try-proposals.sh` exercises create, edit, split.
3. **Writer behind `editScenes`** — *built* (`6df3476`): the first generated
   prose; verified from the shell and in the browser, text streaming into the
   timeline.
4. **`createScenes` and `splitScene` on the writer** — *built* (`b1a8bdb`):
   8 main scenes from a plot-only book in one call; a split of fixture 1's
   scene 8.
   4b. **Plot from a prompt** — *built* (`b1a8bdb`): `writePlot`, a card in
   the chat. Tried on one idea (a blacksmith's typewriter, 1911), not yet on
   the user's real story nor on a second prompt end to end. **With 2, 3, 4
   and 4b the MVP target's machinery exists; the end-to-end run on two
   prompts and a real story is the user's to do.**
5. **Centre panel** — *built* (`1f4cbba`).
6. **Reviewer behind `review`** — *built* (`0b189e0`): fixtures 7 and 1 get
   different answers, in the user's language.
7. **Explicit Stop** — *built* (`1eab921`).
8. **Index + `readScene`** — *built* (`e1526ad`).
9. **Generic `create`, `delete`, `reorder`** on every entity — *not built*.
   Characters, notes, the plot, deleting and reordering scenes have no
   proposal shape yet (a character is not a scene; a deletion has nothing to
   show). Needs a card per shape, or a `proposed` status on more tables.
   As built 2026-11-29: a move in the narrative order, of a scene or of a
   chapter, needs neither, being direct (`moveScene`, `moveChapter`,
   "Proposals are scenes").
10. **Chat history persisted** — *built 2026-11-02* (`3e9bf3c`..`950cada`):
    `chat_turn`, one row per completed turn of a book, holding the turn's
    `ModelMessage`s (tool calls and results included), its usage and whether
    it was truncated. A turn reads the last 20 turns back as the model's
    history, cut at a user message so a call never loses its result, and
    saves its own when it completes; a failed or stopped turn is not saved,
    as before. `GET /api/agent/history?bookId=` derives the transcript from
    the same rows (text parts, tool names, card results), the panel loads
    it when it opens; `DELETE` forgets the chat, the panel's clear button
    asks once. A saved card waits again whatever became of it. Not done:
    pruning tool results from old turns (11a), a cap on the table's growth.
11. **Retrieval, in layers** — *(b) and (c) built 2026-10-22, after a
    grill session*. A user who names a fact rather
    than a scene number must not find Ink blind, and "where did I mention
    the blue car" needs more `readScene` calls than a turn has steps.
    (b) a **summary per scene**, `scene.summary`, is what the index shows
    and what the user sees: the writer saves its own with every text;
    prose that reached the book otherwise (imported, typed, edited by hand)
    gets one generated by the writer model the first time the chat builds
    the index, saved for good; `updateScene` nulls it whenever the content
    changes, so the next turn makes a new one — a summary is never stale,
    only missing. A summary cut by the token budget is not saved. Only
    scenes at or above the 150-word threshold are summarised: a shorter
    scene is a plan, and its first lines are the summary. *Decided, to
    build:* the summary is a field of the book, not a hidden datum of Ink's
    — shown on the card in place of the first lines when there is one,
    editable in the scene panel with the note "Ink reads from here"; while
    it is missing the card shows the first lines and the panel an empty
    field ("Ink writes it on the next message, or write it yourself"), no
    regenerate button. The writer closes with two lines: `## Summary` (what
    happens, kept in the field) and `## Changes` (what it did, for the
    chat). (c) a **`searchScenes(query)`** tool — Postgres full-text
    search, a GIN expression index (`scene_search_idx`, migration `0011`)
    Postgres keeps up to date by itself: it finds words, not meanings;
    the `simple` configuration on both sides, so no stemming — the book's
    language is not known, and a per-language configuration is one line
    when it is. `plainto_tsquery`, `ts_rank`, `ts_headline` for the passage.
    Embeddings stay in the freezer until paraphrase search proves
    necessary. The tool returns scene numbers, status and the passage,
    then `readScene` on the right ones. The search is for the user too:
    one endpoint (`GET /novel/:bookId/scenes/search?q=`, at most 20 hits)
    behind both the tool and a search box in the timeline, which keeps the
    scenes found and shows the passage on each card, so what Ink can find,
    the user can find — directly or by asking Ink. Still open: (a) a **budget**
    instead of the 150-word threshold — whole scenes while the book fits in
    ~100k tokens, the index only beyond; the reviewer on the index instead
    of the whole prose; tool results pruned from the history after a few
    turns.
12. **The plot comes first** — *built 2026-10-22* (see the section of that
    name): the six-item measure, the soft gate, the interview, `## Missing`
    in the plot card (the writer's third section, appended to the plot text
    so the chat reads it next time). Prompt work, no schema change.
    `scripts/eval-plot-gate.sh` makes a throwaway book with a premise for a
    plot (Marco, shy, a bar, no ending): asked for scenes it must name what
    is missing and not call `createScenes`; asked again, insisting, it must
    outline and say where the scenes stop; asked for the plot early, the
    card must end with `## Missing`.
13. **`replaces` in the outline** — *built 2026-10-22*: a section of the
    writer's outline can stand in for an existing scene; the tool result
    carries `replaces` (the scene's id, number and title) so the chat says it. Tried on
    fixture 1: "two scenes between 6 and 8, the second replaces 7" gives
    one new proposal and one replacing scene 7, at its place.

Order agreed on 2026-10-22: the summary field in the UI and `## Changes`
(11b), then 12, then 13, then `searchScenes` and the search box (11c).

## Freezer additions (see [`flow.md`](flow.md))

- **Server-side batch**: translating 18 prose scenes without 18 turns, with
  progress and resume. Not a limit, an infrastructure: unfrozen when long
  turns are normal and a dropped tab costs too much.
- **Resync**: the plot changed, "update the main scenes considering the ones
  that exist" — (plot, scenes) → additions, edits, deletions. Unfrozen when
  someone asks for it.
- **RAG**: when the index cannot answer a continuity question.

## Endpoints

- `POST /api/agent/chat` — the agent's reply as NDJSON `AgentStreamEvent`s
  (`packages/shared/src/agent.types.ts`). While a turn runs and has put
  nothing on the stream for 15 seconds, the host sends `{ type: "alive" }`
  (`modules/agent/alive.ts`): a model thinking before its first token and a
  tool waiting on a call that does not stream are silent. The event is the
  host's, not the engine's: it is not saved in `chat_turn` and the web shows
  nothing for it. The web stops waiting after 45 seconds with nothing at all.
