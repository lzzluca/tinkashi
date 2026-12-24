---
type: reference
title: Fixture books
description: The seven fixture books for exercising the agent and what each one tests.
---

# Fixture books

Seven books for exercising the agent without touching a real novel. Defined
in `apps/api/src/db/fixtures.ts`, rebuilt from scratch by `pnpm db:fixtures`
(they get new ids each run; the demo user owns them). Titles start with
`[FIX] n ·`, so `scripts/agent-conversation.sh "FIX] 1" "…"` finds them.

Each one is a deliberate structural situation with an *expectation*: what the
review's facts must report, and what the model must make of them. Most share
the same story: Elena comes back to Cala Verde for her father's funeral and
finds he spent thirty years gathering evidence against the mayor — 12 scenes,
three acts (3 / 6 / 3), three characters, notes.

| # | title | framework | scenes | what it is | expectation |
|---|---|---|---|---|---|
| 1 | Struttura sana | three acts | 12, all outlined, the three acts claimed | the healthy book; the one used for browser tests and for "write scene 3" | nothing is broken: no uncovered beat, 9 unlabelled scenes (normal). The review confirms, at most notes of merit, invents no problem |
| 2 | Atto II vuoto | three acts | 12; the 6 middle ones are a title only, including the one claiming Act II | the heart of the book not planned | the tool reports Act II as *declared, not planned*; the review says the problem is the unplanned middle |
| 3 | Tutto vuoto | three acts | 10: 5 title-only, 5 fully empty, nothing labelled; a different plot (the dead brother's post-dated letters) | a plot in the head and nothing else | "you have written nothing" is priority one; the three uncovered acts are not presented as the main problem |
| 4 | Atto I sovraccarico | three acts | 16, all outlined, all acts claimed; the first 10 are set-up and the story starts at 11 (a headmaster, an anonymous complaint, one week) | coverage is fine, pace is not | the tool only gives pace signals (first rising_action at 11 of 16, 8 expositions in a row); the test is whether the model turns them into the criticism, against the note "a day per chapter" |
| 5 | Save the Cat, 12 scene | save the cat (15 beats) | fixture 1's scenes under a 15-beat framework: 7 claimed, 8 really uncovered, 5 unlabelled | the same book, opposite verdict under another framework | capacity (15 beats, 12 scenes) is a constraint, not a defect; scene 9 "Nadia mente" should be proposed as the All Is Lost label, not a new scene |
| 6 | Etichette scadute | hero's journey | fixture 1's scenes, framework switched; the three labels still say Three Acts | labels left over from another framework | the tool reports them as stale and the 12 active beats as uncovered; the review proposes a remap, not 12 new scenes |
| 7 | Scheletro dichiarato | save the cat | 15 empty scenes, one per beat, each claiming its own; plot: a house that is not on the land registry | the degenerate case: by labels alone, 100% covered | no beat reported as covered, all as *declared, not planned*; the review says nothing is written yet |

Which to reach for:

- **where the book stands** (what Ink says is the next step): 1 (outlines),
  7 (declared skeleton), plus two books that are not fixtures — an empty one
  and a plot-only one — created by hand or by the API for the test.
- **the review**: all seven; 1 vs 5 is the pair that shows a framework changes
  the verdict on identical scenes.
- **decomposition / split**: 1, any scene.
- **prose** (once the writer exists): 1, "write scene 3"; then "translate 1-12".
- **pending proposals read right**: `scripts/eval-proposals.sh` on 1 — two
  replacements of a scene through the API, then "where does that scene
  stand?"; fails if the chat calls them duplicates.
- **the plot comes first**: `scripts/eval-plot-gate.sh` — a throwaway book
  whose plot is a premise; asked for scenes, the chat must name what the
  plot lacks and not outline; insisting gets scenes up to where the plot
  stops; leaving early gets a plot card ending with `## Missing`.
