---
type: product
title: The flow — from a plot to a book
description: "Where the product is going: the three guides, recursive decomposition, import, what is frozen."
---

# The flow — from a plot to a book

Status: **plan of record** (2026-09-24). Replaces the 2026-09-23 draft, which
was written to be argued with and was: the five stages, the beat sketch as an
entity and the deterministic causal review did not survive the review. What is
decided is decided; what is frozen carries the condition that unfreezes it.

## What the app is for

The user has a story in mind — often a plot and a handful of scenes, sometimes
already written — and needs a hand turning it into a book. Having an idea for a
story and having a novel are two different things, and the distance between
them is what this app covers.

## The three guides

The agent guides in three ways, and only one is always on:

| # | guide | needs | state |
|---|---|---|---|
| 1 | **Decomposition** — plot into scenes, a scene into smaller scenes | a plot, or a scene | built (`splitScene`) |
| 2 | **Template coverage** — how the scenes cover the chosen framework | a framework | built (`structuralReview`) |
| 3 | **Causal guidance** — no logical holes | plot + scenes | prompt only |

**1. Decomposition** is the centre of the value and it is *optional*: someone
arriving with every scene already listed never uses it.

**2. Template coverage** is `structuralReview`, unchanged: facts, never a
verdict. It is optional in the sense that it is worth exactly what the chosen
framework is worth — with the `three_acts` default it will almost always answer
"covered", because three slots fill up immediately. It earns its keep when the
user picks Save the Cat and has fifteen beats to cover.

**3. Causal guidance** is the gun on the wall that never fires, the character
introduced and then dropped, the fact the protagonist uses in scene 30 without
ever having learnt it, three scenes in a row that change no one's state. It
needs the plot and the scenes, never a framework — which is why it is the only
guide declared mandatory.

> **Known weakness.** Guide 3 is the most important and the weakest: it is the
> only one with no data, no tool and no test — an instruction inside the
> decomposition prompt, so an opinion of the LLM over free text, not a fact.
> If decomposition disappoints, this is almost certainly where it comes from: a
> model proposing scenes that are plausible but not *necessary*. Watch it first.

## No stages, no beat sketch

The draft had five stages and one new entity, the *beat sketch*: a few lines
saying what a framework beat is in this book. Both are gone.

**A sketch is a scene, coarse-grained.** The agent reads the plot and proposes
ten to fifteen wide scenes — a title and three lines of `content`, no prose.
Later the user points at one and says "this is actually three scenes", and the
agent decomposes it: *the same operation, one level down*.

So the flow is not a sequence of stages with objects of their own. It is **a
plan refined until the scenes are small enough to be written**, and
decomposition is a recursive operation rather than a phase.

*Why the sketch died.* Its whole defence was surviving its own decomposition,
to be what drift is measured against. But the user's intent for it was narrower
— help turn a plot into scenes, then get out of the way — and it was keyed by
framework beat, which cannot be a mandatory step of a flow where the framework
is optional. Once it dies after use it is not an entity, it is a conversation.
And once it is a conversation, it might as well be the scenes themselves.

*Consequence, accepted:* wide scenes and fine scenes live on the same timeline,
so for a while the book has scenes of uneven granularity. That is what a
half-made plan actually looks like; it is accepted rather than hidden.

## The data model

- **One field.** `scene.content` is the outline and becomes the prose.
  Generated prose **overwrites** the outline (reaffirmed 2026-10-20: the
  outline is history, keeping it is complexity for nothing). Whether the
  field holds an outline or prose is the scene's `outline` flag (2026-12-15,
  replacing the 150-word rule): Ink sets it when it outlines or writes, the
  user changes it on any scene. The `status` column decided in
  [`agent.md`](agent.md) is a different thing: `proposed` vs `accepted`, i.e. whether
  a scene is Ink's proposal or part of the book.
- **Framework optional, `three_acts` the default** instead of `none`, so the
  field is always populated and the agent can always assume one. `none` stays
  in the enum as an explicit refusal. What three acts can say on their own is
  the *proportions* — one act at 10% and one at 80% is a signal, not a
  certainty.
- **No assumption about what exists.** Every operation works in isolation:
  scenes without a plot, a plot without scenes, with or without a framework.
  This is the constraint that keeps the imported book a first-class citizen.
- **No structured causal data** — no scene↔character table, no setup/payoff
  records. Deferred; see the freezer.

## The operations

**Decompose** — `splitScene`, one card that *replaces*. The user accepts, N scenes are born
in the mother's place, the mother is gone. Beat and category are inherited by
all the children (they are still that beat); the children are inserted where
the mother was in **both** orders, narrative and chronological — otherwise
every decomposition scrambles the chronological timeline by hand.

**The agent never writes.** It proposes; the browser's accept calls the
ordinary novel endpoints. `addScene` and `labelScene` already work this way and
decomposition is one more proposal, with an extra line on the card:
*replaces: «Elena in questura»*. This is the simplest option because the
machinery exists (`proposals.ts`, `ProposalCard.tsx`); giving the agent a write
tool would be new code and would drop the house rule. Revisitable later.

**No proactivity.** The agent does not open with "you have six scenes left to
decompose" — it has no way to count them. The user asks what to work on.

**No UI for the flow.** No fifth section, no progress strip: showing the path
would reintroduce the checkbox completionism avoided three times over. The flow
lives in the prompt and in the operations. Later the agent may simply say what
it can do.

**Alternatives live in the chat only**, and the discarded ones are discarded:
the accepted version is in `scene.content` and no longer depends on the chat.

## Import

*Built 2026-09-28; into the open book since 2026-12-06 (pitch 34).*
Deterministic, no LLM in the path. It **goes into the book that is open** and
never makes one: new files are added at the end, and a file whose title the
book already has with another text is asked about (Replace, Keep both, Skip)
before anything is written. No two texts are ever merged: a file replaces a
scene or it does not.

**A book is a folder.** The draft said three files with `##` headings; the
first real book looked at (`~/projects/_keyboard-story`) is a folder per
type and a file per entity — `scene/`, `personaggi/`, `trama/outline.md`, a
diary of dated notes — and that is what people who write in files actually
have. So:

- The user picks a folder (`<input webkitdirectory>`: every browser, no zip).
- **A folder with no subfolders is the scenes folder** (pitch 10): every file
  is a scene, `_x.md` a note; `plot.md` and the three files
  per type keep their meaning.
- Each top-level subfolder gets a **role** — scenes, characters, notes, plot,
  or ignored — guessed from its name, a word for scenes, characters, notes or
  plot in one of 25 languages: the 24 official languages of the European
  Union (Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian,
  Finnish, French, German, Greek, Hungarian, Irish, Italian, Latvian,
  Lithuanian, Maltese, Polish, Portuguese, Romanian, Slovak, Slovenian,
  Spanish, Swedish) and Norwegian. One table of words per language
  (`apps/web/src/lib/importWords.ts`), read ignoring case and accents; a
  chapter's words (chapter with a number, prologue, interlude, epilogue) come
  from the same table. Any other name starts ignored. The guess is
  **confirmed by the user in a preview** before anything is
  written. The preview lists every file under what it becomes. The preview is where "unrecognised"
  lives: what will not enter the book is listed with the reason, never
  guessed and never dropped in silence.
- **Two layouts, and they mix.** A folder per type with one file per entity
  (`scene/x.md`), or one file per type at the root — `scenes.md`,
  `characters.md`, `notes.md` — with one entity per `##` heading. A file
  inside a folder is never split, so a scene with headings of its own stays
  one scene; only the three root files are.
- One file, one entity. A scene's title is its file name; a leading number
  (`1. intro`, `03-x`) is its narrative order, and unnumbered scenes follow
  alphabetically — scenes "waiting to be placed" sort after the placed ones.
  Notes and characters keep their file name whole (`01-06-2025` is a date).
  `_ideas.md` next to the scenes is a note, not a scene.
- The plot is one file: `plot.md` at the root, or the file the user picks in
  the folder mapped to plot; the rest of that folder becomes notes (thematic
  circles, timelines, old outlines — exactly what the agent should read).
- **Front matter** carries what a file name cannot: `category` and `beat` on
  a scene, `role` on a character, `framework` on the plot. Plain `key: value`
  lines between `---`; nothing else is parsed.
- The API takes the whole folder in one request
  (`POST /api/books/:bookId/import`), compares it with the stored book and
  answers with what needs a choice, writing nothing; called again with the
  choices, it writes in one transaction. New scenes take the end of the
  chronological order, in the folder's order.

**Export** writes the same layout back as a zip — scenes numbered so the
order survives, front matter for the rest — so a book can leave, be edited
in any editor, and come back: into a new book, or into the same one, where only the files that changed are asked about. An exported folder is also the
format's documentation.

*Why no LLM here.* A real manuscript is tens of thousands of words, the local
model serves 32k of context and takes 2-4 minutes a turn. Chunking it means
boundaries falling mid-scene and state carried between pieces. A folder is
already split; the intelligence arrives afterwards, one scene at a time.

*Later, maybe:* regenerating an existing book from the files.

## The freezer — what is deferred, and what unfreezes it

| Deferred | Unfrozen when |
|---|---|
| ~~The agent's context: every scene's whole `content` in the prompt~~ | built 2026-10-21: an index plus `readScene` once an accepted scene is prose |
| ~~A full-height reading/writing panel~~ | built 2026-10-21 with the writer (`ScenePanel`) |
| ~~Chat history persisted~~ | built 2026-11-02: one `chat_turn` row per completed turn ([`agent.md`](agent.md), order of work, point 10) |
| ~~Chapters~~ | built 2026-11-13 as headings between scenes ([`docs/product/chapters.md`](chapters.md)) |
| ~~The joins between scenes, chapter text~~ | decided 2026-12-15: a join is the head of the later scene, and a chapter has no text of its own ([`docs/product/chapters.md`](chapters.md)) |
| Structured data for causal guidance (scene↔character, setups and payoffs) | guide 3 at prompt level proves insufficient |
| Several versions of a scene, compared side by side | falls out of proposals-as-scenes ([`agent.md`](agent.md)): two proposals with the same `replaces` |
| Server-side batch for bulk edits (progress, resume) | long turns are normal and a dropped tab costs too much |
| Resync: the plot changed, (plot, scenes) → additions, edits, deletions | someone asks for it |
| RAG over the prose | a continuity question the index plus `readScene` cannot answer |

## Order of work

1. **Decomposition** — *built 2026-09-24*.
2. **Importer** — *built 2026-09-28*.
3. **The agent proposes the next step** — *built 2026-10-17*: a Status line
   in the book context, four states in the prompt.
4. Everything after that is Ink's own order of work, decided on 2026-10-20:
   see **[`docs/product/agent.md`](agent.md), "Order of work"** — *built through item 8 on
   2026-10-21*: usage visible, proposals as scenes, the writer, the centre
   panel, the reviewer, Stop, the index. Left: generic proposals on every
   entity, and chat persistence — plumbing, it changes nothing the user can
   do.

The writer produces prose now: the app is testable end to end.

## What survives from what was already built

- `structuralReview` computing facts only, and coverage in three states;
- `scene.beat` as a label string, stale-detected against the active framework;
- proposals as cards: the agent never writes;
- insert-at-index (`afterSceneId`), which is how an accepted scene lands;
- the seven fixture books.
