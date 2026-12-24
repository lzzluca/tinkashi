---
type: roadmap
title: Roadmap
description: What comes before outside testers and what comes after, in order.
---

# Roadmap

Written 2026-11-12. The work queue itself is one pitch per point, a file in `docs/proposals-pitches/`, and its tickets, GitHub issues labelled with the feature's name (`docs/agents/issue-tracker.md`).

An entry marked **low-hanging fruit** is small and builds on what is already there: an estimate made by reading the code, not a measured one. Every other entry is not.

## Before testers

1. The LLM passed in, one Turn value, the agent turn tested — `docs/proposals-pitches/01-turn-llm.md`
2. Bring your own key — `docs/proposals-pitches/02-byok.md`
3. One meaning for "scene n" — `docs/proposals-pitches/03-scene-numbering.md`
4. Prompts: one folder, a log of every call, evals — `docs/proposals-pitches/04-prompts.md`. The evals include how Ink answers questions about itself (from its lore, no contradictions, no pitch for the book); the real-book test asks them again by hand.
5. Chapters — `docs/proposals-pitches/05-chapters.md`
6. Feedback by email — `docs/proposals-pitches/06-feedback.md` — **low-hanging fruit**
7. Public deploy, blog post, videos — `docs/proposals-pitches/07-deploy.md`
8. Registration ready for strangers — `docs/proposals-pitches/08-registration.md`
9. Specs in a light Open Knowledge Format — `docs/proposals-pitches/09-okf-specs.md` — **low-hanging fruit**
10. Import a plain folder — `docs/proposals-pitches/10-import-and-move.md`
11. The real-book test — `docs/proposals-pitches/11-real-book-test.md`. It also tests the index on a book of real size: a turn must send the scenes the request needs and only those, measured in scenes and tokens per turn.
12. A trial on the owner's key for every new account — `docs/proposals-pitches/12-trial.md`
13. A search field over the character list and the note list — `docs/proposals-pitches/13-list-search.md` — **low-hanging fruit**
14. Export as a Word file — `docs/proposals-pitches/14-docx-export.md` (after point 5, whose single-file export it converts)
15. Accessibility, first pass: a name on every field and on every icon-only button, a visible focus on everything that takes it, dialogs that hold the focus and give it back, Ink's answer announced when it ends — `docs/proposals-pitches/15-accessibility.md` — **low-hanging fruit**
16. The user's own instructions: a text field in Settings, given as context to the writer and the reviewer on every turn — `docs/proposals-pitches/16-own-instructions.md`
17. The site, with the guide and the videos: designed first on the canvas (page "The site"), then built with Astro — `docs/proposals-pitches/17-site.md`
18. Bug: editing several scenes in one request loses most of the proposals (concurrent inserts collide) — GitHub issues labelled `18-edit-several-scenes`
19. Text is never overwritten from a stale tab: a save says which version of the scene it started from, and is refused when the scene has changed since — GitHub issues labelled `19-stale-save` Built: one tab at a time (ticket 02) and the check of the version on every save (ticket 01); migration `0019_stale-save.sql` is the owner's to apply to the development database.
20. What the code review and the simplify pass of 2026-11-14 found — GitHub issues labelled `20-code-review`. Built on 2026-11-15: 50 tickets (closed issues labelled `20-code-review`), 31, 32 and 42 among them, the same evening. Nothing is left before testers; 12, 13, 36, 47 and 43 are after.
21. Manual QA in a browser of what the tickets of point 20 changed: four lists of scenarios, nothing to build — GitHub issues #19 to #22 (`21-manual-qa`)
22. A writer's answer that was cut, or came back empty, for lack of output tokens is said to the user, with what to do — GitHub issues labelled `22-answer-cut-short`
23. Evals that pass every time, or have a stated pass rate; the instructions case stable — GitHub issue #24 (`24-eval-stability/01`)
24. Two small ones: the focus after the first entry with the sidebar collapsed (GitHub issue #115, `15-accessibility/09`), a lone mark tag in the Word file (GitHub issue #107, `14-docx-export/05`)
25. Ink knows more about itself: more lore, written by the owner — GitHub issue #25 (`25-ink-lore/01`)
26. The first check of the public instance by the owner, before the first tester: one walk in a browser, nothing to build — `docs/proposals-pitches/27-first-public-check.md`

## After testers

Not ordered: what the testers and the real-book test show decides the order.

### Accounts

- Email confirmation and password reset (they come together: both need a mail-sending service, SPF and DKIM on the domain), password change.
- Refuse passwords known from breaches (a check that sends only a fragment of the password's hash), and a second factor: an account holds a book and a key that spends the user's money.
- A token budget per user on their own key (it protects the tester, not the owner). The trial of pitch 12 has its own budget before testers.
- OpenRouter as a provider, for who already has credit there (taken out of pitch 02 on 2026-11-13, to keep the first release to five providers).

### Operations

- An encrypted copy of the nightly database dump on the owner's Google Drive (space is there, at no cost).
- Every change to a book's scene order waits its turn: a scene created, split or reordered while Ink inserts proposals, or from a second tab, can fail today (nothing is corrupted) — GitHub issue #122 (`18-edit-several-scenes/02`)

### Mobile

- The app has three columns and no small-screen layout; before testers it only says "desktop for now". A real mobile layout has to be designed first: which of the three columns is the screen, how Ink and the timeline share it.

### Accessibility

- Beyond the first pass (point 15, before testers): reordering scenes from the keyboard (today drag only), a full run with a screen reader, text contrast checked in every ambience, motion reduced when the system asks for it.

### Offline

- Nothing exists; Ink needs the network in any case.
- First step: never lose what is being typed. A local draft of the open scene, sent when the network is back. — **low-hanging fruit**
- Later, if wanted: the book readable and editable offline with sync. Large: it needs conflict rules.

### Features that are already there and can grow

- Chapters as rows of their own, so that a whole chapter can be dragged: to discuss — GitHub issue #23 (`23-chapters-first-class/01`)
- **Proposals** are scenes only. Next: Ink proposes a character, a note, a delete, a reorder ([`agent.md`](agent.md), order of work, item 9). The biggest product gap.
- **Several proposals for one scene** exist, with no way to compare them: a side-by-side view of two versions.
- **Marks** (`<mark>`, notes in the text): a "to revisit" list per book; the note as a marker with its text on hover. — **low-hanging fruit** (the list; the text already carries the marks)
- **Search** is full-text over scenes on the server, and Ink uses it: extend that one to characters and notes. (The filter over the two lists in the app is point 13, before testers.) — **low-hanging fruit**
- **Import / export**: more import layouts (a single manuscript file), epub. (An import into the open book is built, pitch 34, 2026-12-06: files are added, replaced or skipped, never two texts merged.) With epub a table of contents made from the chapters (it has one by format); for the Word file, page numbers in the contents (pitch 14 ships a list of linked chapter titles without them).
- **A language per book**: chosen by the user from the languages the import knows (GitHub issue #162 (`20-code-review/39`), before testers), pre-filled by the import when the words it found point to one language, and shown in the preview. It governs the words the app generates: "Capitolo 3", "Prologo" in the timeline and in the export, in place of today's English. Not the interface, which stays English, and not Ink, which answers in the language it is written to. Never inferred from the chat. A new column on the book and a choice in two places: UI to draw with the owner first. Until then a chapter gets its own word by a title typed by hand.
- **Frameworks and beats**: more frameworks, a custom one. — **low-hanging fruit** (one more framework is data; a custom one is not)
- **Causal guidance** is an instruction in the prompts: make it data or a tool, so that it can be tested.
- **Ambiences and sounds**: Harbour at night (two boards, not yet liked), the boat sound, the mixer ([`docs/proposals-pitches/28-vibe.md`](../proposals-pitches/28-vibe.md), Later).
- **Move to…**: a scene, a note or a character becomes one of the other two types, for what was imported as the wrong one. Taken out of pitch 10 on 2026-11-13: if the guide is clear, a tester should not need it; the testers will say. Behaviour already agreed: one transaction; the title and the text are carried; a scene loses category, beat, summary and chapter heading (the heading passes to the next scene); a note or character becomes an accepted scene at the end of both orders; a character's role is kept as the first line of the text; a proposal cannot be moved; the question is asked only when the move drops something the user wrote; no undo. Mockup: the board "After testers: Move to" on the design canvas, page "Before testers".
- **The site** (pitch 17) carries the guide and the videos. Next: news of every new feature, and a channel on a video platform for reach (the videos stay on the site as files). And the guide is one page, read in two minutes. Next: several pages, with one for Ink (examples of what to ask, its limits, how to read a proposal), kept in step with Ink's tools whenever they change. The example to follow, for the owner, is [opentodo.com](https://opentodo.com) (2026-12-20): the home and the guide with a sidebar were drawn after it, and its one-command self-hosting is the model for #573.
- **Chapters**, beyond pitch 05: a reading view inside the app (click a chapter heading and read its scenes one after the other; to decide whether it is read-only), dragging a whole chapter.

### Ink

The direction: the user should be able to do everything through Ink before doing it in the UI.

- **A tool to create and move chapters.** After pitch 05 Ink reads the chapters but cannot make or move them.
- **Compact.** When a conversation grows long, Ink summarises the older part and carries on from the summary, as Claude does, instead of dropping the oldest messages.
- **Memory.** Ink remembers things across conversations and books (what the user prefers, what was decided), as Claude does. Built for one book on 2026-12-02 (pitch 32): what is settled is saved by Ink in the book's instructions, on a character or in a note, and outlives a clear. Across books there is still nothing but the account's instructions, which the user writes.
- **A choice of mascots.** The companion is chosen in Settings, as the ambience is. Each mascot has its own looks, lore, likes and personality. The app launches with Ink, the white cat; the next is **Tinkashi**, a boxer dog, also called Paciughino, which matters a great deal to the owner and may become the default later.

### Product ideas

From the owner, 2026-11-12. Not ordered, not designed: one entry per idea, with what already exists.

- **Story knowledge graph (the book's "brain").** A structured memory of entities and relationships: "Marco is left-handed", "magic costs vital energy". Partly there: characters and notes are filled by the user and read by Ink. To grow: facts as data, relationships, and Ink keeping them up to date from the text.
- **Character simulator.** Behavioural consistency from psychological traits: "interview" a character, or check whether a line of dialogue sounds in character.
- **Dialogue creator.** Once the character sheets are filled, generate a dialogue between two or more chosen characters, with attention to tone and rhythm. Open: whether this is its own feature or an instruction to the tool that writes a scene. — **low-hanging fruit** (only if it is an instruction to the scene-writing tool)
- **Create and transform a scene's plot.** Work with Ink on what happens in a scene (its outline), not on its prose. Partly there: Ink outlines new scenes and splits or edits existing ones as proposals; a scene has a summary.
- **A binder in the left sidebar.** Scenes, notes and characters as collapsible groups, in place of today's lists, which cannot be searched and are browsed only by scrolling. For handling, not for structure: search, sort by name or by creation date (the timeline keeps the book's order), double click to open an item for editing, delete on the spot, drag an item from one type to another. No chapters in it: for us a chapter is a heading between scenes. Important for testers' comfort once a book is large; the lists have to be redone anyway. Until then nothing changes an item's type ("Move to…", above).
- **The plot seen from other angles.** Ink reworks the plot by itself into other views of the same story, which a writer otherwise keeps by hand: an outline, a timeline of events, the thematic threads, the circles (of characters or of the story). The owner's own book has these as separate files (`outline.md`, `timeline.md`, `filoni_tematici.md`, `cerchi.md`). Partly there: the plot, and the two orders of the scenes (narrative and chronological).
- **Alternate reality generator ("What if?").** Explore alternative timelines without touching the main draft.
- **Deep research and fact shield.** Citations and checks of historical and scientific accuracy. Needs a search tool for Ink.
- **Character-driven story.** Define the characters and their goals, then let the story come out of them: "if these people existed and pursued their goals, what would happen, and where would their lives cross?" (how George R. R. Martin describes working). A further step: run it as a simulation many times, as a Monte Carlo simulation does in finance: change the variables, get different stories, keep the one you prefer. Close to the dialogue creator, wider and centred on the story.
- **Multi-agent drafting.** Several writers (styles, models) write the same passage and the user picks: several ghostwriters, and a way to compare models. Partly there: a scene can have several proposals; the side-by-side view is listed above.
- **Information collector.** Before creating or transforming text, Ink works out what is missing from the descriptions that would improve the result, and asks for it. High value: it raises the quality of everything Ink writes. Constraints: it must not nag or break the user's focus; better Ink asking in the chat than a modal. Open: characters only, or other things too (setting, voice, the scene's goal). When the user asks Ink to generate: two or three questions at most, only those without which the result would be clearly worse, and always a way to generate anyway. Partly there: on a thin plot Ink asks once (issue #286). A later step, with no model: checks over the book (a character with no description, a scene with no summary, a name in the scenes that is no character), asked at natural pauses (the end of a chapter, the book opened, the session closed) and never on a timer, with an "ignore" per question that is remembered, since matching names gives false positives.
- **Wizard mode.** Create a book step by step: first the plot, then the split into main scenes, then into scenes, then the prose of each scene, then the chapters. An agentic flow, with a specialised agent for each step. The steps are the app's recursive decomposition (`docs/product/flow.md`), made into a guided path.
- **Customisation engine.** Let the user shape the tools and Ink's output: custom prompts or plugins for the writing style, utilities over the text (rename a character in the whole book). Partly there: the notes carry voice and style, and the writer reads them. — **low-hanging fruit** (only the text utilities, such as renaming a character)

### Code

- A web agent-stream reducer: one pure function applies a stream event and returns the effects; the chat only dispatches them (architecture review, candidate 5). — **low-hanging fruit**
- Server-owned scene ordering: every scene mutation returns the ordered list, the store only replaces it (candidate 6).
- CodeMirror 6 for Write, when Write needs more.
- The small items listed in the handoff. — **low-hanging fruit**
- From the code review of 2026-11-14: one stream tap for the budget and the call log, the LLM value cutting its own key out of a text, one shell for the three dialogs, a scene's number fixed for the whole turn (to design first), a tool call loading the book once — GitHub issues labelled `20-code-review` tickets 12, 13, 36, 43 and 47

### The name

- The app has no official name. "Ink" is taken as a product name. A candidate is Tinkashi, the name of the boxer-dog mascot.
