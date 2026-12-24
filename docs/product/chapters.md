---
type: product
title: Chapters
description: Chapters as rows of their own, each with its scenes (built); the join between two scenes is the head of the later one (decided); what is still frozen — the soft lock, a reading view.
---

# Chapters

## What exists (2026-11-29, `docs/proposals-pitches/23-chapters-table.md`)

A chapter is a row of its own. Until 2026-11-29 it was a heading stored on the
scene that opened it (`docs/proposals-pitches/05-chapters.md`); the switch and
what followed it are the steps of
[`docs/proposals-design-docs/23-chapters-table.md`](../proposals-design-docs/23-chapters-table.md),
all built.

- **A `chapter` table**: a book, a place among the book's chapters
  (`order_index`), a kind (`chapter`, `prologue`, `interlude`, `epilogue`) and an
  optional title. **A scene holds its chapter and its place in it**
  (`scene.chapter_id`, `scene.order_in_chapter`). A scene with no chapter is
  *loose*: the loose scenes are one group, at the head of the book.
- **The narrative order is derived**: the loose scenes, then the chapters in
  order, the scenes in order inside each. No column holds it. One place says it
  for a query (`byNarrativeOrder`, `apps/api/src/modules/novel/narrative-order.ts`)
  and one for rows already read (`inNarrativeOrder`, shared).
- **A scene cannot be in a chapter of another book**: the foreign key is
  `(chapter_id, book_id)`, so the database refuses it whatever a service does.
- **Numbering is derived**, by `bookChapters` in `packages/shared/src/chapters.ts`,
  the one place that says what a chapter is called: numbered chapters count from 1,
  the unnumbered kinds are named after their kind and are not counted. Every
  chapter row counts, an empty one included. An export numbers only the
  chapters it prints (below).
- **No rule about headings.** A scene moves with one write
  (`POST /scenes/:sceneId/move`: a chapter, and the scene to follow in it) and
  nothing else changes chapter. A new scene, by hand or proposed by Ink, is in
  the chapter of the scene it follows; the children of a split stay in the
  mother's chapter; a proposal is accepted where it is.
- **A chapter may have no scene.** One that loses its last scene (deleted,
  discarded or moved away) stays, empty, until the user removes it. Removing a
  chapter never removes a scene: its scenes join the end of the chapter before
  it, or the loose scenes when it was the first.
- **A chapter moves with one write** (`POST /chapters/reorder`, every chapter
  of the book in its new order): only `chapter.order_index` changes, no scene
  row, and the narrative order and Ink's scene numbers follow.
- **An empty chapter is added** by "+ New chapter" in the timeline's toolbar
  (narrative view; `POST /chapters` with no `fromSceneId`), at the end of the
  book. The next scene appended to the book lands in it.
- **Timeline**: a heading above a chapter's scenes in the narrative view
  (number or kind, title, scene count; rename, kind and remove on the heading),
  one entry on a scene to start a chapter there (on the scene a chapter
  already begins at it is switched off and says so), a chapter mark on each card in the chronological view. A
  card dropped on another takes its place in that card's chapter. A scene
  dropped anywhere else on a chapter (its heading, its row) becomes that
  chapter's last, and one dropped on the row of the scenes in no chapter the
  last of those; the chapter under the pointer is outlined while a scene is
  dragged. When the book has chapters and no scene outside them, a dashed strip
  ("Drop here to place it before the first chapter") shows at the head of the
  timeline for as long as a scene is dragged. No line shows where a card would
  land between two others. A chapter with no scene shows its heading and a
  dashed box ("Drop a scene here"), unless a filter or a search is on.
  A heading has a grip, which the chapter is dragged by. During the drag the
  chapter dragged is faded, no chapter is outlined, and one line shows where it
  would land: in the gap above the chapter under the pointer (its heading, its
  row, one of its cards) when the pointer is in that chapter's upper half, in
  the gap below it when in its lower half, whatever the direction of the drag.
  The line is thick, in the primary colour, with a pill at its left naming the
  chapter dragged ("Chapter 3 lands here", "Prologue lands here"); it takes no
  room, so nothing shifts, and it does not show in the two gaps around the
  chapter dragged, where a drop would change nothing. The drop lands where the
  line says, wherever in the timeline it is released while the line shows (a
  heading, a card, a gap, the line); with no line showing it does nothing. Once
  dropped the chapter is outlined and pulses for a moment. "Move up" and "Move
  down" on the heading move it by one place, without a mouse. Over the scenes
  in no chapter there is no line: a chapter does not land among them. Chapters
  do not move in the chronological view.
- **Export** as one file divided by chapters; the zip and the import carry a
  chapter as a heading on its first scene ([`docs/product/inventory.md`](inventory.md)).
  A chapter with no accepted scene (empty, or holding only proposals) is in
  no export, and is left out before the chapters are numbered: the timeline's
  Chapter 1, an empty Chapter 2 and Chapter 3 print as Chapter 1 and Chapter 2.
- **Ink reads** the chapters, moves a scene from one to another and moves a
  whole chapter, directly (`moveScene`, `moveChapter`,
  [`docs/product/agent.md`](agent.md)); it cannot create, rename or fill them. In
  the scene index an empty chapter has its heading and the line "(no scenes)",
  and holds no scene number.

**Simplified, not built**: no keyboard way to move a scene; a chapter that is
added or moved is not scrolled into view; a chapter reorder refused because
the book's chapters changed meanwhile shows as an error; an empty chapter does
not survive a zip export and import.

## The join between two scenes: the head of the later one

Decided by the owner on 2026-12-15. What carries the story from one scene
to the next ("they get in the car and drive home") is the opening of the
later scene, written with it: it is not an object of its own, it has the
scene as its owner and moves with it. Nothing is built for it: the writer
already sees the whole scene before the one it writes (`writerContext` in
`engine/writer.ts`). A chapter has no text of its own: the book's text is
its scenes, one after the other, under the chapters' headings, as the
export writes it. When a scene moves or the scene before it changes, its
opening is not rewritten by itself: the user asks Ink to rewrite it.

## Still frozen

The soft lock, a chapters section, a reading view. What follows is the older note on those,
kept so they are not re-derived; its data model is superseded by the above
(the `chapter_id` it proposed is there; a chapter's generated text is not).

Status of what follows: **frozen** (2026-09-24) — see [`docs/product/flow.md`](flow.md).
A join between two scenes is prose, and prose can only join prose: nothing here
can be decided before scenes are written, and deciding it early would force the
shape of prose generation (whether a scene knows it has edges) before we know
whether it needs one. When it thaws, the question to re-derive first is whether
the connective text is an object at all: if "they get in the car" is the *head
of the next scene*, it has an owner, it moves with the scene and it regenerates
when what precedes changes — whereas an object between two scenes belongs to
nobody, and breaks when either neighbour moves.

Chapters were cut from the MVP for UX complexity; this file records the
decisions so they are not re-derived.

⚠️ Written before prose generation (`create`/`transform`) was removed and
before the structural review was redesigned. The data model and the grouping
UX below still hold; anything that generates text (the connector endpoint,
phase 3) waits until prose generation returns with a clearer scope.

## Proposed data model

Scenes are the atomic unit; chapters are groups of scenes.

### Scene → Chapter

- Add a `chapter_id` column (nullable FK) to the `scene` table
- Scenes without `chapter_id` are "loose" (unassigned)
- Assigning a scene to a chapter sets `chapter_id`
- The chapter's text is AI-generated (scenes concatenated + connective tissue)

### User workflow

```
PHASE 1 — Planning:
  1. The user creates and orders scenes on the timeline
  2. AI review (see docs/product/structural-review.md)
  3. The user refines scenes from the feedback

PHASE 2 — Grouping:
  4. The user groups scenes into chapters (a timeline tool)
  5. Scenes become read-only (soft lock)
  6. The user writes the connective tissue between scenes (with AI assist)

PHASE 3 — Writing:
  7. The chapter is generated (scenes + connectors)
  8. The user refines the final text
```

### Grouping pattern

- The timeline shows a "chapter marker" as a separator between scenes
- The user drags a marker to create a new chapter
- Or: select a group of scenes → "Create chapter from selection"
- Chapters are not a collapsible folder in the sidebar — they are a section
  like the others, with a chapter list in the center pane

### AI connector generation

- Endpoint: `POST /api/generation/connectors`
- Input: an ordered array of scenes + the book context
- Output: text with AI-generated transitions
- The result is saved to the chapter's `text` field

### Constraints

- **Soft lock**: scenes are not technically locked, it is only a hint
- The system suggests completing scenes before writing
- Optional warning (add later if needed)
- "Start soft, add guardrails later"

## Open

- How to handle scene edits made after the connectors were written?
- Chapters whose scenes changed partially: regenerate the connectors?
- The UX of the grouping tool on the timeline
- Chapters could stay disabled until the scenes are complete
- The user may want to write chapters while scenes are still being built —
  the system should allow it without warnings at first
