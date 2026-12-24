---
okf_version: "0.2"
---

# About this folder

* [How docs/ is organized](README.md) - What each folder of docs/ holds, starting from the line between what is and what was proposed and decided.

# Product

* [The flow — from a plot to a book](product/flow.md) - Where the product is going: the three guides, recursive decomposition, import, what is frozen.
* [Ink — the agent](product/agent.md) - What Ink is: glossary, tools by shape, the chat, writer and reviewer roles, proposals as scenes, limits, order of work.
* [Structural review](product/structural-review.md) - The six checks of a review, made one a call; what each answers, and the counts the review tool makes for the reviewer.
* [Chapters](product/chapters.md) - Chapters as rows of their own, each with its scenes (built); the join between two scenes is the head of the later one (decided); what is still frozen — the soft lock, a reading view.
* [UX Spec — Novel Planning App (MVP)](product/ux.md) - Layout and behaviour of the web app: sidebars, timeline, scene panel, chat, known problems.
* [Ink, the drawing sources](product/ink-drawings.md) - Where the drawings of Ink live in the app and how the two boards on the Design canvas are written from them.
* [Features — what the app does today](product/inventory.md) - Inventory of the features that exist today, verified against the code.
* [Roadmap](product/roadmap.md) - What comes before outside testers and what comes after, in order.

# Codebase

* [Codebase documentation](codebase/README.md) - What the app is, in short, and where each document about its code lives.
* [Architecture](codebase/architecture.md) - The pieces, how a request and an agent turn flow through them, the data model, the decisions behind them.
* [HTTP API](codebase/api.md) - Every HTTP route and the event stream of an agent turn.
* [Development](codebase/development.md) - Running, testing, conventions, security notes, what is not built.
* [Tests](codebase/tests.md) - Every test, script and eval: what each proves, how to run it, what nothing covers.
* [Prompt injection](codebase/prompt-injection.md) - What a text Ink reads can make it do, what was tried, what holds by construction, and what is accepted as a risk.
* [The CI and the dump before a migration](codebase/ci.md) - What runs on every push, why a merge to main is not deployed by itself, the dump deploy.sh takes before a migration, and the owner's steps to set it up.
* [The thinking of a model, its output caps and its waits](codebase/model-thinking.md) - Why a writer's or a reviewer's answer comes back cut or empty, what the provider's defaults are, every measurement made on it, and what the owner decided on 2026-12-08.
* [Fixture books](codebase/fixtures.md) - The seven fixture books for exercising the agent and what each one tests.

# Agents

* [Issue tracker, pitches and design docs](agents/issue-tracker.md) - Where tickets, pitches and design docs live, with the commands and the templates for each.
* [Building tickets](agents/building-tickets.md) - Rules for an agent that builds tickets, alone or as one of several sub-agents.
* [Triage labels](agents/triage-labels.md) - The triage roles the skills speak of, mapped to the labels of this repository's issues.
* [Domain docs](agents/domain.md) - How the engineering skills read the glossary and the decision records.

# Pitches

* [01 · The LLM passed in, one Turn value, the agent turn tested](proposals-pitches/01-turn-llm.md) - The agent turn receives its LLM from outside in one Turn value, so the turn is tested end to end with a mock model.
* [02 · Bring your own key](proposals-pitches/02-byok.md) - Each user saves their own provider key in Settings and picks a model; Ink answers on that key.
* [03 · One meaning for "scene n"](proposals-pitches/03-scene-numbering.md) - The number Ink says for a scene is always the number on its card in the timeline, proposals included; its tools address a scene by id.
* [04 · Prompts: one folder, a log of every call, evals](proposals-pitches/04-prompts.md) - Every prompt in one folder, every call to a provider saved for the owner to read, and evals run by hand.
* [05 · Chapters, and the book as one file](proposals-pitches/05-chapters.md) - A chapter starts at a scene and shows as a heading in the timeline; the book exports as one markdown file divided by chapters.
* [06 · Feedback by email](proposals-pitches/06-feedback.md) - A feedback address forwarded to the owner, and a line in the app inviting testers to write there.
* [07 · Public deploy, and what presents the app](proposals-pitches/07-deploy.md) - The app on a public address, restarting by itself and backed up, with what presents it to a tester.
* [08 · Registration, ready for strangers](proposals-pitches/08-registration.md) - Registration kept quick and made safe for strangers, with rate limits, account deletion, the first entry and the small-screen panel.
* [09 · Specs in a light Open Knowledge Format](proposals-pitches/09-okf-specs.md) - Front matter on every file of the old specs folder and an index, as a light Open Knowledge Format bundle.
* [10 · Import a plain folder](proposals-pitches/10-import-and-move.md) - A folder with no subfolders imports as scenes, and the guide says how to name files so each lands as the right type.
* [11 · The real-book test](proposals-pitches/11-real-book-test.md) - The owner takes their own book through the deployed app as a tester would and writes down what breaks.
* [12 · A trial on the owner's key](proposals-pitches/12-trial.md) - A new tester tries Ink on the owner's key inside a fixed budget, then is asked for a key of their own.
* [13 · A search field over characters and notes](proposals-pitches/13-list-search.md) - A search field above the character list and the note list filters each while the user types.
* [14 · Export as a Word file](proposals-pitches/14-docx-export.md) - The export offers the book as a Word file next to the markdown.
* [15 · Accessibility, first pass](proposals-pitches/15-accessibility.md) - The accessibility work that costs little and builds on what is there, before testers.
* [16 · The user's own instructions](proposals-pitches/16-own-instructions.md) - A text in the user's own words, given on every turn to the models that write and judge prose.
* [17 · The site: the guide and the videos](proposals-pitches/17-site.md) - A public static site with the guide and the videos, the one place that presents the app.
* [23 · A chapter as a row of its own](proposals-pitches/23-chapters-table.md) - A chapter becomes a row with its own order, so that a whole chapter moves in one write and a scene changes chapter with no rule about headings.
* [26 · Ink's operations, apart from the chat that calls them](proposals-pitches/26-ink-operations.md) - Ink's engine reaches a book only through a BookStore the host hands it on the turn, so that the same engine can run in another host.
* [27 · The first check of the public instance, before the first tester](proposals-pitches/27-first-public-check.md) - One walk of the public instance by the owner, in a real browser, to know whether a tester can be invited.
* [28 · Vibe — the app inside an ambience](proposals-pitches/28-vibe.md) - The app inside a room the user chooses, with Ink as a drawn companion on the chat panel.
* [32 · Ink remembers, in the book's instructions](proposals-pitches/32-ink-memory.md) - Ink writes what is settled in the chat where it belongs by itself and says so, a rule of the book in the book's instructions and a fact about a character on the character's card.
* [33 · Notes as an index](proposals-pitches/33-notes-index.md) - Ink sees the titles of the notes and reads a note when it needs it, and the writer is handed the notes Ink read, word for word.
* [34 · Import files into the open book](proposals-pitches/34-import-into-book.md) - One import, always into the book that is open, which asks file by file what to do with what is already there; an import no longer makes a book.
* [35 · The objectives become part of the book's instructions](proposals-pitches/35-objectives-into-instructions.md) - The Objectives field goes; what a book is for is written in its instructions, which every call already reads, and Ink's plot card carries the plot alone.
* [36 · The review, one check at a time](proposals-pitches/36-review-in-parts.md) - A review of a real book is cut or empty half the time because one call makes six checks at once; each check becomes a call of its own, asked for by name.
* [37 · The ambience and the reading choices follow the account](proposals-pitches/37-preferences-on-account.md) - The wallpaper, the season, the companion and the reading choices are saved on the account, so every device shows the same; the sound and its volume stay the device's.
* [38 · A review has its own interface](proposals-pitches/38-review-interface.md) - A review's problems are kept as a list the user works through, marks as done and always has in sight, in place of a message that scrolls away in the chat.
* [39 · Which parts of the plot have a scene](proposals-pitches/39-plot-map.md) - The user sees which parts of the plot no scene tells yet, and which part of the plot each scene belongs to, without asking Ink for a review.
* [40 · Talking with Ink by voice](proposals-pitches/40-voice-call.md) - The user and Ink speak to each other, as in a call, in place of typing and reading in the chat.
* [41 · The site, part II](proposals-pitches/41-site-part-two.md) - What the site lacks after pitch 17, namely examples in the guide, the videos, a page to host Tinkashi yourself, and maybe a place to talk.

# Design docs

* [03 · One meaning for "scene n" — design doc](proposals-design-docs/03-scene-numbering.md) - How Ink's tools address a scene by a handle derived from its id, what each tool returns, and what happens to the turns saved before.
* [23 · A chapter as a row of its own — design doc](proposals-design-docs/23-chapters-table.md) - The chapter table, the derived narrative order and the routes that replace the heading rules, with every call site it touches and the steps to build it.
* [26 · Ink's operations, apart from the chat that calls them — design doc](proposals-design-docs/26-ink-operations.md) - The BookStore and ChatHistory ports, the recordCall function, what a Turn carries, the engine's folder and its import test, and the eleven steps that get there with the suite green.
* [28 · Vibe — design doc](proposals-design-docs/28-vibe.md) - How the ambience and Ink are built, as tokens, two contracts, a pure state machine and motion in CSS alone.
* [32 · Ink remembers, in the book's instructions — design doc](proposals-design-docs/32-ink-memory.md) - Three tools that save by themselves (a line in the book's instructions, on a character, in a note), a card for a change to text that exists, and the instructions' limit raised.
* [33 · Notes as an index — design doc](proposals-design-docs/33-notes-index.md) - An index of the notes in the chat's prompt, a readNotes tool, and the notes of the turn handed whole to the writer and the reviewer, with no change to the database.
* [34 · Import files into the open book — design doc](proposals-design-docs/34-import-into-book.md) - One route that imports a folder into a book the user owns, answers with the files that need a choice before it writes anything, and writes once when every choice is given.
* [35 · The objectives become part of the book's instructions — design doc](proposals-design-docs/35-objectives-into-instructions.md) - The objectives column, field, card section and export file are removed in one change; nothing is moved, and an imported objectives.md is a file like any other.
* [36 · The review, one check at a time — design doc](proposals-design-docs/36-review-in-parts.md) - review takes a check, each check is a prompt file of its own after a part every check shares, the book comes before the check's instructions, and a provider's cache is read before anything is built for it.
* [37 · The ambience and the reading choices follow the account — design doc](proposals-design-docs/37-preferences-on-account.md) - One jsonb column on the user, GET and PUT /api/auth/preferences, and a web module that applies the account's choices at login and saves a change once.
