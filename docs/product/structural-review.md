---
type: product
title: Structural review
description: The six checks of a review, made one a call; what each answers, and the counts the review tool makes for the reviewer.
---

# Structural review

Status: **implemented**, rewritten on 2026-12-05 in the review of the prompts, and
made one check a call on 2026-12-08 (pitch [36](../proposals-pitches/36-review-in-parts.md)).
The sections from "Flow" down are older and kept for what still holds: the
labels of a scene, a change of framework, the beats above the timeline, which
gaps matter. Where they speak of facts the tool computes, of the reviewer
proposing scenes, or of `addScene`, this page's first sections win.

## Measured on a book of real size

On 2026-12-06 (issue #344) the review was run ten times on a book of 40 scenes written out, 16,741 words, on Claude
Sonnet 5.5. Five reviews came back whole at the first answer, in 85 to 122 seconds; one came back whole at a second
answer, after 257 seconds; four were cut at the reviewer's cap of 16,384 output tokens. The figures are in
`docs/codebase/tests.md`, "Evals". On DeepSeek V4.1 Flash, the trial's model, measured later that day: three of ten
whole at the first answer, two at a second, four cut, one failed after three answers. The guide said then that reviews were
experimental; since 2026-12-08 it says that a review checks one thing at a time, and how long a check takes.

**Decided on 2026-12-06, built on 2026-12-08:** the review is split into checks asked for one at a time (pitch
[36](../proposals-pitches/36-review-in-parts.md)), and the reviewer's cap is gone. Measured on the same book on
DeepSeek V4.1 Flash, ten runs of each check: 60 of 60 whole. The median wait is 24 seconds for `framework`, 34 for
`coverage`, 52 for `pace`, 53 for `scenes`, 54 for `plot` and 68 for `causes`, with single runs up to two minutes,
against 61 to 188 seconds for the whole review with no cap (`docs/codebase/tests.md`, "Evals"). What a check takes
is the thinking it asks for, not what it reads: `plot` reads a sixth of what `causes` reads and waits almost as
long. On Claude Sonnet 5.5, ten runs of each: 60 of 60 whole, medians of 13 (`framework`), 16 (`coverage`), 23 (`plot`),
41 (`scenes`), 51 (`causes`) and 61 (`pace`) seconds.
One answer of `plot` held a finding a summary
caused: a summary says what happens in a scene, not why.

## Goal

The review is the first level of an editor's work: **the story, whether it
holds and what it lacks**. It is not about the style of the prose, which is
another review, not built.

The review that came before said what the code could measure (empty scenes,
beats, a category that repeats). The owner's finding of 2026-12-05: nobody had
said what the review is for.

## What the review checks

Six checks, **one a call**: the user asks for one by what it is about, and Ink
names it in `check`. What every check shares is in `prompts/reviewer.system.md`;
each check is a file of its own in `prompts/reviewer-checks/`, read after the
book; the description of the `review` tool says them in short, with the user's
words that mean each, for the chat to know which to call.

| `check` | As Ink says it | What it reads |
|---|---|---|
| `plot` | the plot: whether it is complete (which of its questions it answers, which answer is weak) | the plot, the scenes by their summaries |
| `coverage` | the scenes against the plot: which moments have no scene | the same |
| `scenes` | each scene: whether something changes in it; two scenes that do the same job | the scenes' text |
| `causes` | cause and effect: whether every turn has a cause, and the cause comes before it | the scenes' text |
| `pace` | the pace: where the story sits and where it runs | the scenes' text |
| `framework` | the framework, only when the author chose one: the beats no scene has, argued from this story (see "Which gaps matter") | the plot, the scenes by their summaries, the beats |

A question with no answer in the plot is a decision the author has still to
make, not a fault. With scenes and no plot, `plot` says what plot the scenes
tell.

**Asked for "a review" and nothing more**, Ink runs no check: it says in two
lines what it can check and proposes one, the plot while the plot does not
answer the questions, otherwise cause and effect. One check a turn.

**A check the book cannot answer makes no call** (`checkable`,
`engine/review-checks.ts`): `plot` with neither a plot nor a scene, `coverage`
without one of the two, the three checks on the text when no scene has a text
or a summary, `framework` with none chosen or no scenes. The chat is told why,
and says it.

## What a check answers

Three parts: what it read, in one line; what the check found, three problems
at most, the most important first, or one line saying that it holds; the most
urgent thing, when it named more than one. `plot` adds the story as it read
it, saying where it guesses, after the first line; `scenes` adds "Tidying" at
the end, the scenes with only a title that the plot does not call for. "What
works" is in no check (the owner, 2026-12-08). Under a check the chat has a
button **Copy**.

A fix says **what is needed and where, never how**: the story is the author's.
A scene that is missing is named by its job and its place ("a scene is missing
before scene 7, where Elena learns that the letter exists"), a question the
plot does not answer is asked and not answered, and the author's text is never
rewritten. The reviewer that came before proposed each missing scene with a
title and two or three lines: that is gone. The user asks Ink for the scene.

## Proposals are read as accepted

The reviewer is handed the book as if every proposal were accepted: a new
proposal in its place, the proposals that replace a scene in place of that
scene, with no mark (`sceneIndex` with `asAccepted`, `scenesIfAccepted` in
`engine/book-snapshot.ts`). A scene keeps its number in the timeline. The
review's first line says which scenes are proposals. Two proposals that wait
to replace the same scene with two versions of it are both listed: the
reviewer cannot tell them from a split.

## Flow

```
user writes scenes (+ labels, optionally)
      ↓
agent proposes missing labels / corrections  ──→  user accepts    [separate turn]
      ↓
tool computes over confirmed data
      ↓
agent interprets and proposes the missing scenes
```

The labelling pass is a **turn of its own**: it changes data and needs the
user's confirmation, so it must close before the review runs. The review is the
second block, where tool and LLM run in order — tool first, LLM last. The
chain never ends on the tool: its output is facts, which the LLM turns into the
answer.

## What the tool computes

The counts of the check that is made, on the book as the reviewer reads it
(`structuralFacts(book, check)`, `engine/structural-review.ts`). The first two
go to every check; the third, and the name of the framework, to `framework`
alone:

1. How many scenes there are, and how many have their text written: not
   flagged as an outline (`isWritten`, the scene's `outline` flag).
2. Which scenes are proposals, by their numbers.
3. Which beats of the framework no scene has. Nothing is said of beats for a
   book with no framework.

A count is evidence for a check, never a finding. Gone on 2026-12-05, because
no check uses them: the first scene of each category and the runs of one
category, the words per chapter, the "capacity" of the framework against the
number of scenes, the beats claimed only by empty scenes, the stale labels.

## What the tool must NOT do

- **Assign beats by position.** A beat is a property of the scene, not of its
  index. Deriving it from `index / total` invents gaps: 12 scenes cannot fall
  into 15 percentage ranges, so six beats came out "EMPTY" on a book judged
  sound under another framework (fixtures 1 vs 5 — identical scenes, opposite
  verdicts).
- **Report act distribution as a finding.** With beats assigned by position it
  is a tautology: always ~25/50/25, whatever the book. The model read it as a
  result anyway, on a book with no written scene ("the structure works
  mathematically, 30/40/30" — fixture 3).
- **Emit verdicts of any kind.** Judgement is the LLM's.

## What the LLM does

Everything that is a judgement: the six checks, what matters most, what would
fix a problem. The second, third and fourth checks have no count behind them:
the reviewer reads the scenes.

### Where an accepted scene lands

**The agent proposes the narrative position; the chronological one is the
user's.** The agent reasons against the beats, so it can argue where a scene
belongs in the telling; nothing in the data says *when* events happen, so it
cannot argue the story-time order.

On accept, the scene is inserted at the proposed `narrativeOrder` and appended
last in `chronologicalOrder`, where the user drags it into place. Keeping the
chronological side as it already works means only the narrative path needs
insert-at-index — and `(book_id, narrative_order)` is UNIQUE, so it has to
shift the tail inside a transaction, the way `reorderScenes` already does.
`createScene` only appends today.

Later, a free-text "when" field on the scene ("March 1998", "day 3", "twenty
years earlier") would let the agent reason about story time — and then also
propose the chronological position, or spot a misplaced flashback. Additive, a
nullable column, deliberately deferred to the novel-model work.

## Framework change

Categories are untouched — they are framework-independent.

Beats decay: `All Is Lost` means nothing under Three Acts. Storing the beat as
the **label string** makes staleness self-detecting: a beat is valid when it
appears in the active framework's beat list, stale otherwise. No extra column,
no migration on framework change, and switching back revalidates the old
labels on its own.

Stale beats are neither deleted silently nor used. They are reported ("9 scenes
are labelled for Save the Cat, the active framework is Three Acts") and the
user is offered a remap — which re-enters the labelling pass above.

## Data model

- `scene.beat`: nullable text, the beat's label string. Not an enum: valid
  values depend on `novel_meta.framework`, and a stale value must survive.
- A beat may be claimed by 0, 1 or more scenes. Coverage means "at least one
  claiming scene that says what happens"; claimed only by empty scenes is
  reported apart, as declared.
- `SCENE_CATEGORIES` and `FRAMEWORK_BEATS` stay in `@ink/shared`.

## Out of scope

**True pacing** — how much weight each act carries — is not measurable today
and is deliberately left out. Scene count per act measures nothing (see the
tautology above), and the length of a scene's text says how much the user
planned, not how long the scene will run. It would need a per-scene weight,
which means asking the user to estimate the length of scenes they have not
written. Pace is read from the label sequence instead.

## What changed

`structural-review.ts` assigned beats by position, emitted "Missing Beats"
arithmetically and reported act distribution: all three are gone, and the
percentage ranges are kept out of the agent's prompt so the model cannot label
by position either.

**The positional mapping is gone from the UI as well.** It was kept at first —
a chip per scene, then a band over the timeline — on the grounds that it showed
where you were in the book. It didn't: with 12 scenes each scene is 8 points of
a percentage whose beat ranges are 2 points wide, and the denominator is the
scene list, not the book, since a scene can be two lines or a chapter. Worse,
it spoke the framework's vocabulary next to the beat a scene actually claims,
so the two read as one thing contradicting itself. It was the tool's old
tautology, drawn instead of printed.

Coverage is shown **outside the cards**, as a row of the framework's beats
above the timeline — every beat of the framework, in its order, each carrying
its own state:

- full colour: claimed by a scene that says what happens;
- washed out and dashed, marked `◌`: claimed only by empty scenes — declared,
  not planned;
- empty outline: claimed by nobody.

So adding a scene and labelling it shows immediately, in one line, what the
book covers and what it does not. Clicking a beat goes to the scene claiming
it, or writes that scene when there is none — after the last scene claiming an
earlier beat, which is where it belongs in the telling. A beat may take more
than one scene, so a claimed beat still offers `+`.

Gaps were first drawn as slots between the cards, and the card carried a second
`+` for "another scene, same beat". Both are gone: two plus signs on one card,
and dashed columns interleaved with the scenes, made the timeline unreadable.
The scene's own beat stays on its card as the diamond badge; everything about
the framework lives in the row above.

Beats are not assigned by creating scenes in order: the label comes from the
slot the user chose, never from the order in which cards were made. The plain
"+ New scene" still appends an unlabelled scene, which is the normal case.

Fixture books covering these cases: `apps/api/src/db/fixtures.ts`
(`pnpm db:fixtures`). They carry beat labels, so coverage is exercised for
real, and fixture 6 is a framework changed under its labels.

## How a proposal reaches the user

Decided 2026-09-23, after the first real turns: **a proposal is prose, a write
is a tool.** The agent argues the scene in the conversation, the user answers
in the conversation, and only when they say yes does the agent call a write
tool — `addScene` or `labelScene`. So the back-and-forth happens where it is
cheapest (plain text), and the structured form is demanded of the model only
for the one thing that must be exact.

The write tools write nothing. Each validates what the model asked for against
the book — the beat belongs to the active framework, the scene number exists,
the insertion point is in range — resolves the scene numbers it used into ids,
and returns a proposal. The API streams it as a `proposal` event and the web
renders it as a card with the accept button. The accept goes through the
ordinary novel endpoints, from the browser: **the agent is never the one
writing**, which is the house rule, and what the card applies is exactly what
the card shows — the model cannot drift between what it proposed in prose and
what it passes to the tool.

A card stays clickable while the conversation moves on: it carries ids, not
positions, so what it does stays predictable. It survives a reload and a
restart of the API: the card is read back from its turn's saved tool result
(`chat_turn.messages`, `transcript.ts`), still pending and still clickable,
and once accepted or discarded it comes back in that state
(`chat_turn.decisions`). It goes only when the user clears the chat.

Editing a proposal before accepting it is deliberately *not* in the card: the
accept opens the new scene expanded in the timeline, where the real editor
already is. The answer to "the first proposal or nothing" is the conversation
("no, make it darker"), and later the comparison of alternatives — "propose me
three" is three cards, of which one is accepted — which this shape already
supports: three tool calls in one turn.

## Which gaps matter

Not every uncovered beat is a hole, and **which ones matter is a property of the
book, not of the framework**: in a mystery the Catalyst and the Midpoint carry
the plot, in a character study the Dark Night of the Soul may be the point. So
importance is not a flag on `FRAMEWORK_BEATS` — that would be our editorial
opinion applied to every book ever written in the app, the same template-first
mistake as beats by position.

The judgement is the LLM's, made per book and argued from the plot
and the notes ("without the Midpoint nothing forces Elena to stop
investigating and start hiding" — not "Save the Cat says the Midpoint is
important"). When it cannot argue why a gap matters *here*, it says the
framework asks for it and leaves the call to the user.

The UI stays out of it: chips show coverage, which is a fact, not importance,
which is an opinion — and an opinion that changes from turn to turn cannot
carry a stable mark. If a persistent one is ever wanted, it is the agent
proposing which beats are load-bearing for this book and the user accepting,
through the same cards as everything else.

Deferred, not rejected: a `essential` flag on `FRAMEWORK_BEATS` still makes
sense as the framework's *own* claim about itself — Save the Cat does hold that
the Catalyst carries more weight than the Theme Stated. It would be a default
the book's own judgement overrides, never the last word, and it is only worth
adding once there is something to compare it against.

## Open

- Accepting a group of cards in one gesture ("add all three").
- Alternatives shown side by side, so the user compares and picks.
- A new card for a proposal already on screen does not replace the older one;
  both stay clickable.
