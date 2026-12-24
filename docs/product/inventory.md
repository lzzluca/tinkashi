---
type: inventory
title: Features — what the app does today
description: Inventory of the features that exist today, verified against the code.
---

# Features — what the app does today

Status: inventory. The whole file was last verified against the code at `e1526ad`
(2026-10-21). On 2026-11-28 these were verified again: accounts and their rate
limits, account deletion, the provider key and the model list, the trial, the
log of calls, the instructions, the search over characters and notes, the
order of characters and notes, scene numbers in the panel and in the export,
the feedback address. The rest was not: import, the Word export, planning
apart from those lines, the ambience, Ink's tools, the known limits.
This file lists what exists; [`flow.md`](flow.md) says where the product is going
and [`agent.md`](agent.md) where Ink is going.

## Accounts and books

- Register / login (JWT). One user per book; every book-scoped call checks ownership.
  The register form says that registering accepts the Terms, and that the Privacy notice says what Tinkashi keeps (#505), no box to tick.
  The account records the Terms it accepted, `TERMS_VERSION` (`@ink/shared`, the date of their last-updated line), and when;
  accounts registered before 2026-12-19 have neither.
  Both are pages of the site, `/privacy/` and `/terms/` (2026-12-19; before, dialogs of the app), linked in a new tab
  from the register form, Settings › Account and the site's foot; their one text is
  `apps/web/src/legal/privacy.md` and `terms.md` (the controller in the Netherlands, Dutch law).
  Passwords: 10 characters at least, 72 bytes at most, not one of the common ones.
  Rate limits: login 10 a minute per address and 5 a minute per email,
  registration 10 an hour per address (a refused one counts), saving a
  provider key 5 a minute per user, deleting the account 5 password attempts
  a minute per user, a chat turn 10 a minute per user; past one the answer is a 429 with `retry-after`. They
  are counted in the API's memory and a restart forgets them
  (`lib/rate-limits.ts`). Every account, on its own key or on the trial's,
  has at most five calls to a model in flight at once; one more waits for
  one to end. A failed login does not say
  whether the email exists. No confirmation mail and no reset: the login screen
  says to write to the feedback address.
- Log out (Settings › Account) ends the session on the server: every token
  of the account, on every device, is refused from then on, and so is the
  token of a deleted account (a version on the user, checked on each request).
  The end of a session closes Settings.
- Change password (Settings › Account): the current password and a new one,
  under the rules of registration. Every other device is logged out, as by a
  logout; the browser that asked stays signed in on a new token. A wrong
  current password is refused in place (five tries a minute per account).
  There is no recovery of a forgotten password: the owner is written to.
- Delete my account (Settings › Account, after the password): the user, their books
  and everything in them, their chats, their LLM-call rows, their key and
  their instructions and their ambience and reading choices, in one transaction. The browser's copy of those
  choices goes back to the defaults; a log out keeps it.
- With no book, the first entry: "Start a new book" or "Import a folder", no side panels. "Import a folder" makes an empty book and opens the import on it; a book still as it was made takes the folder's name.
- Under 1024px wide, only a panel that says the test version is for desktop.
- One tab at a time: a second tab of the same browser shows only "Ink is open
  in another tab." and loads nothing, then starts by itself when the first is
  closed (Web Locks).
- A save never overwrites a text changed somewhere else (another browser or
  computer, Ink): every save of a scene, a note, a character, the plot and the
  two instructions names the version it started from, and the server refuses
  it (409) when the row has changed since. The typed text stays in its field
  and a warning offers "Keep what I typed here" or "Discard it and load the
  latest version", with that version to read. A tab back in the foreground
  loads the book again unless it holds something unsaved
  (GitHub issue #123, `19-stale-save/01`).
- A save that fails for a moment is tried again by itself: with no answer
  from the server or a 5xx (the API restarting on a deploy), the same data is
  sent again after 1, 2, 4, 8 and 16 seconds, with nothing typed; meanwhile
  the field stays unsaved, so no reload of the book takes its place, and a
  scene's save goes on after its panel is closed. Every save of a scene, a
  note, a character, the plot, the framework and the two
  instructions. A 4xx and the 409 above are not tried again. When the tries
  are over the error shows as before, and the text is sent at the next
  keystroke (GitHub issue #238, `07-deploy/14`).
- A deploy made while someone is in the app: the API, told to stop, goes on
  serving while the turns of Ink running end, 45 seconds at most, and stops
  the ones still running then as Stop does (what the writer had finished
  stays as proposals, the turn is not in the chat); then it answers the
  requests in flight and exits. During the seconds before the new process
  listens, Caddy holds a request for up to 5 seconds instead of failing it,
  and a save refused all the same is tried again as above. Seen on the public
  instance on 2026-11-30: a restart made while Ink was writing waited 20
  seconds for the turn, which ended by itself, and of 150 requests made
  across a restart none failed, the slowest answered in 2.5 seconds. Not
  tried there: a turn still running at the limit
  (GitHub issues #237, #242, #244; `docs/codebase/architecture.md`, "A deploy
  while someone is in the app").
- Every push is checked by a workflow on GitHub (typecheck, the API suite,
  the web suite), which deploys nothing: the deploy is `deploy/deploy.sh` run
  by the owner on the server. A deploy that has migrations to apply takes a
  dump of the database first, once the owner has run the wizard's two stages
  for it (GitHub issue #228, `07-deploy/12`; `docs/codebase/ci.md`).
- A self-hosted instance (GitHub issue #573, built, not yet published): an
  image of the API that also serves the built web (`WEB_DIST`, with Caddy's
  headers, `apps/api/src/lib/web-pages.ts`) and applies the migrations before
  it starts (`dist/migrate.js`), from the `Dockerfile` at the root; beside it
  the official Postgres, in `selfhost/compose.yml`, with the secrets made by
  whoever installs (`selfhost/env.example`). No trial and no email: a
  forgotten password is replaced by `dist/reset-password.js <email>`, run in
  the container, which ends the account's sessions. Bound to the machine's own
  address; HTTPS is a reverse proxy of the self-hoster's. The workflow
  `.github/workflows/image.yml` builds and tries it on a push that changes it,
  and publishes it to `ghcr.io/lzzluca/tinkashi` on a release.
- Books CRUD. The browser remembers the open book (`localStorage`): a reload opens the same one, and a log out forgets it. In the web: "+" makes "New Book"; a "…" button beside the book
  select opens a small menu, "Rename" and "Delete this book…" (import and
  export stay in sight under the select). Rename turns the select into a
  field holding the title, selected: Enter saves, Esc or leaving the field
  cancels, an empty title changes nothing. Delete opens a dialog that names
  the book, says it cannot be undone, counts what goes with it (accepted
  scenes, characters, notes, the plot and the book's instructions, the
  conversation with Ink), offers "Export a backup first", and arms "Delete
  this book" only when the title is typed; Cancel holds the focus. It is
  offered once the book has loaded. The active book deleted, another is
  shown, or the first entry when none is left. On the server the delete
  takes everything of the book with it (scenes, chapters, characters, notes,
  the chat and the call log, by cascade) and stops a turn of Ink running on
  it.
- **Feedback**: one address, forwarded to the owner, written once in
  `apps/web/src/lib/feedback.ts`. As a "Feedback" mail link at the foot of
  the left sidebar and on the first entry; spelled out on the login screen
  (also as where to write for a forgotten password), at the foot of the
  settings dialog, on the small-screen panel and under Ink's error line in
  the chat. The link carries the address alone, no subject or body.
- **Import** a folder into the open book (pitch 34): one import, the same
  into an empty book and into a full one. New scenes go after the last loose
  scene or at the end of the chapter with the same kind and title (a chapter
  the book lacks is made after the last), notes and characters at the foot of
  their lists. A scene or a note with the same title, a character with the
  same name (case and spaces aside), the plot and the instructions: with the
  same text nothing is written or asked; with another text the user is asked,
  one thing at a time — Replace (the text only; a scene keeps its place,
  chapter and labels, and a proposal waiting on it stays), Keep both (the
  title numbered), Skip; the plot and the instructions are replaced or
  skipped — with "Apply this choice to all". The comparison is the server's,
  and nothing is written until every answer is given; refused while Ink
  writes in the book. At the end a line counts what was added, replaced and
  skipped, and how many files were not imported. Files read: `.md`,
  `.markdown`, `.txt`; the preview says how many it read and how many hidden
  files (a name starting with a dot, such as `.DS_Store`) it ignored, without
  listing them; any other file is listed as not imported ("not a text file").
  An empty plot or instructions file is listed too and changes nothing; an
  empty scene, note or character file is imported, its name as the title. A folder with no
  subfolders is the scenes folder: every file a scene, `_x.md` a note.
  Otherwise two layouts that mix:
  a folder per type with one file per entity (`scene/x.md`), or `scenes.md` /
  `characters.md` / `notes.md` at the root with one entity per `##`. Subfolder
  roles guessed from the name (a word for scenes, characters, notes or plot in
  the 24 official languages of the European Union or Norwegian, as are the
  words that name a chapter: `lib/importWords.ts`), confirmed in a preview that lists
  every file under what it becomes and every skipped file with the reason. Numbered scene files give the order; front
  matter carries category, beat, role, framework, and the chapter that begins
  at a scene (`chapter`, `chapter_kind`). A folder inside the scenes folder is a
  chapter; the API stores each as a chapter row with its scenes.
- **Export**, from a dialog: the book as **one file**, a Word document
  (`.docx`) or markdown — title, each chapter as a heading (Heading 1 in
  Word), its scenes' text in narrative order with a scene break between them,
  accepted scenes only, highlights and notes stripped unless "Include notes
  and highlights" is ticked (in Word: highlighted text, and notes in square
  brackets). The Word file carries emphasis and strong and no look of its own,
  and can open with a **table of contents**: the chapter titles as links, no
  page numbers. Or as a **zip** in the import's layout, chapters included.
  A chapter with no accepted scene is in none of the three, and the chapters
  printed are numbered among themselves.
  The zip's scene files are numbered over the accepted scenes only, while a
  card's number counts the proposals too: with a proposal in the timeline a
  file's number can differ from its card's.

## Planning

- **The plot** of the novel, plus an optional **framework** (no Objectives field since pitch 35: what a book is for is written in its instructions):
  `none`, three acts, hero's journey, Save the Cat (two variants). Each
  framework defines beats as percentage spans of the timeline.
- **Scenes**: title, content (the user's own text), category (plot twist,
  climax, clue, flashback, …), optional beat, and **two independent orders**,
  narrative and chronological. The narrative order is derived: the scenes in
  no chapter, then the chapters in order, the scenes in order inside each.
  Timeline in rows, drag and drop, beat shown as a coloured strip on the card.
  A drag refused because the book changed meanwhile (in the chronological
  order: it gained or lost a scene; in the narrative order: the scene, the
  scene it lands after or the chapter is gone or elsewhere) shows no error:
  the drag is lost and the book is loaded again.
- **An outline is told apart from a written scene** (#409): by the scene's
  outline flag, not its length. Ink sets it: `createScenes` and `splitScene`
  make outlines, `editScenes` says whether it writes prose or an outline; a
  scene the user creates starts as an outline; an import goes by length (150
  words and over is written). The user changes it in the open scene's header
  ("Outline" / "Written"). An outline that holds a text or a summary: its card says "Outline",
  a written scene's card says its word count, and the timeline's toolbar counts
  the written scenes ("3 of 12 scenes written", proposals left out). An open
  outline says so in one line, Ink's face beside it ("This is your outline. Start writing whenever you're ready, or ask Ink for a hand.")
  and under it offers three small buttons, none before the others, each a message
  sent to Ink in the user's name with Ink's panel opened: "Ask Ink what's
  next" (Ink answers and changes nothing), "Split into scenes" and
  "Ask Ink for a draft". Off while a turn of Ink runs.
- **Chapters**: rows of their own, each with its scenes ([`docs/product/chapters.md`](chapters.md)),
  numbered ("Chapter N", counted) or a prologue, interlude or epilogue (not
  counted), with an optional title. Started from a scene's card (the chapter
  takes that scene and the ones after it), renamed, changed and removed on the
  heading; removing a chapter leaves its scenes, which join the chapter before
  it. Scenes in no chapter open the book. A card dropped on another takes its
  place in that card's chapter, and nothing else changes chapter. A scene
  dropped elsewhere on a chapter (heading or row), or on the row of the scenes
  in no chapter, goes to the end of that group; the chapter under the pointer
  is outlined, and a strip before the first chapter shows during a drag when no
  scene is outside the chapters. A chapter that loses its last scene stays,
  empty, and shows its heading over a box that takes a drop. An empty chapter
  is added at the end of the book ("+ New chapter", narrative view). A whole
  chapter moves with its scenes: its heading's grip dragged onto another
  chapter, or "Move up" and "Move down" on the heading. Headings in
  the narrative view, a chapter mark on each card in the chronological one.
- **Split** a scene into the scenes it becomes: children inherit beat and
  category and take the mother's place in both orders, in one transaction
  (`POST …/split`, used by `scripts/try-split.sh`; the UI now splits through
  Ink's proposals instead).
- **Proposals**: a scene in `proposed` status with an optional `replaces`.
  Ink creates only those. Accept one or all: a new scene joins the book; one
  proposal on a scene is an edit copied into it (id and position kept);
  several are a split that takes its place. Discard deletes. Nothing is
  accepted while a turn of Ink runs on the book (a proposal is empty until its
  writer is done): the API answers 409 and the Accept buttons are switched
  off, saying why. Drawn in the
  timeline at their position, dashed, with Accept / Discard; the scene they
  replace is marked.
- **Scene panel**: a scene opens in the centre column — strip of chips,
  category and beat, the text autosaved; a proposal next to the scene
  it replaces, accepted or discarded there. Esc goes back, and so does a click on the room around the panel. A scene with
  text opens in Read (its markdown rendered), a click on the prose opens
  Write (a plain textarea); Esc in Write goes back to Read. The panel shows
  the scene's number in the narrative order, proposals counted, whichever
  view it was opened from: the number on its card in the narrative view and
  the one Ink uses.
- **Characters** (name, role, description) and **notes**, each deleted on a second
  click (the first arms the button: "sure?"), each listed in the order the
  user gives it: a card dragged onto another takes its place (while it is dragged it is faded, and the card it would take the place of is outlined, #541)
  (`POST …/characters/reorder`, `POST …/notes/reorder`), with the mouse only,
  and not while a search filters the list or the card is being edited.
  A card shows three lines of the text at most; a click on a note or a
  character opens it in place of the list: its fields, whole and as typed
  (plain text, no markdown), to read and to write in. They are saved by
  themselves 600 ms after the last key, as the plot is: no Save and no
  Cancel. "+ New note" and "+ New character" make the row and open it at
  once, before the server has answered, with the cursor in its first field;
  going back to the list from a row with nothing in it deletes it, a new one
  or an old one emptied. A character may have no name: it is "Unnamed" in the
  list, in Ink's prompt and in the zip export (a note with no title is
  "Untitled"). The notes and the characters are each shown as a list or as a grid, by two buttons
  "List" and "Grid" beside "+ New note" and "+ New character": the same cards in the same order,
  side by side in as many columns as the centre column fits (14rem each at
  least). The choice is kept in the browser (`ink:ui`), one for the notes and one for the characters, the same for
  every book, the list first; deleting the account puts it back. A search
  field above each list filters it in the browser while the user types
  (every word, any field, case and accents ignored). When nothing matches,
  the list says so and offers "Show all", which clears the search.

- **Instructions** (pitch 16): the user's own words on how the prose should
  read, plain text, saved by itself with a counter: 2,000 characters at most
  for the account's and 200,000 for a book's (UTF-16 units, kept by the
  server; pitch 32, since what Ink remembers of a book will live there). A
  book's field takes the height the column leaves; past 10,000 characters a
  line under it says the text is sent with every message and what that
  costs, and at the limit that the instructions are full, which is also the
  message of the 400 a longer text gets. One text for the account (Settings ›
  Instructions) and one for each book (the book's Instructions section, after
  Notes). Both go to the writer (prose, edits, outlines, the plot) and the
  reviewer on every turn, in a block of their own in the system prompt
  (`apps/api/src/engine/prompts/user-instructions.md`), the account's first; the book's wins where
  they disagree. The chat model reads them too, under an introduction of its
  own (`prompts/user-instructions.chat.md`): it writes no prose, and has them
  so that its briefs do not go against them. The one-line summaries and the
  writer's closing lines never read them.
  The book's are in the zip export as `instructions.md`, beside the plot's
  file, and an import reads that file back (a root file of that name in any
  folder; one longer than the field is left out and listed with the files
  not imported). The account's are in no export. The Markdown and Word
  exports hold neither.

## Ambience and reading

- **Ambience** (Settings › Ambience; `docs/proposals-pitches/28-vibe.md`): a wallpaper
  behind the app, in a season. Three wallpapers to choose from: None, Room (an evening window, drawn
  and animated in SVG/CSS, still under reduced motion) and Harbour (the
  harbour at night: a canal seen from the quay, the houses across, three
  boats rocking, the lamps, the moon; drawn 1440×900 and cropped to fill
  the window, with tokens of its own, still under reduced motion; no
  sounds yet); the default is Xmas in its days and the Room outside them. Neon and City are shown as "soon"
  and cannot be chosen. The choice is the account's (pitch 37, #494): the wallpaper, the season and "Follow the
  season", the companion, the text size and the font are saved on the account half a second after a change
  (`GET`/`PUT /api/auth/preferences`), and applied at login and when the app opens with a session, so every device
  shows the same; the browser keeps a copy (`localStorage`) so the page opens without a flash, and until the
  account's first save its copy is what the account gets. The sound and its volume stay the browser's. A copy
  saved before the seasons is carried over (Autumn is the Room).
- **Preview** (Settings › Ambience, #391): a button beside "Wallpaper" shows the wallpaper chosen on the whole
  screen, with nothing of the app over it, in a dialog of its own over Settings. A click anywhere or Esc leaves it;
  Settings stays open and the focus goes back to "Preview". A line at the top says so ("Press Esc or click anywhere
  to leave the preview"), fades after three seconds and comes back when the pointer moves. Off with None.
  While it is open the wallpaper behind the app is not drawn: the scene is on the page once.
- **Season** (with a wallpaper chosen): "Follow the season", on at first, shows the season of the day where the
  user is: seasons start on the first of March, June, September and December, the other way round in a short
  list of southern time zones (`apps/web/src/ambience/season.ts`), from the browser's time zone, read on the
  device and sent nowhere. The date is looked at when the app loads and when the tab comes back. A season chosen
  by hand (Spring, Summer, Autumn, Winter) turns the checkbox off. The Room has a scene for each
  (`apps/web/src/ambience/room/`): in Autumn dusk, a faint haze standing still in the upper sky, its amber streaks toned down (#474) (one image, `autumn-haze.webp`, drawn by `apps/web/scripts/autumn-haze.ts`, #450), a dull ochre ground with piles of fallen leaves under two trees in rust and copper (#474), rain, a drop running down the glass now and then, and falling leaves; in Winter snow, a crescent moon in a sky with a faint veil (#472), the
  city lit and a snowman; in Spring (#470) a pastel late afternoon, blue to lilac to a soft peach above the roofs, short creamy clouds crossing (one small one lower), cherry trees with opaque crowns and falling petals, flowers in colonies on the lawn nodding now and then, tufts of grass, a butterfly crossing now and then, and a rosy daylight on the desk with a faint slant across it; in
  Summer (#454, #466) a warm sunset, violet through pink to gold, with a large sun, soft wisps across its lower half, that gives light (soft rays turning slowly about it, a golden halo, a spill over the far buildings), small stars pulsing in the top of the sky, gulls, a lawn with a broken hedge under the buildings, two green trees, warm on the side toward the sun, and the room itself in warm orange, lit by the window (a faint gold on the desk and the sill, a slant of the sunset across the desk, brighter bricks), with iced juice on the desk and drops running down its glass. Right of the window
  stands a fireplace (#413), wide enough to run past the right edge of any window, the books a shelf above it: lit in Winter, with embers, sparks that die under its arch, its light on the stone, the desk and the room; behind an iron screen in the
  other seasons. On the sill all year a plant in a pot, each leaf with a soft shade along its lower side (#472). On the mantel all year (#443) a lamp, lit but in Summer (#454), which lights the bricks behind it and dips for a couple of seconds now and then, and beside it a plant that follows the year: in leaf in Autumn, nearly bare in Winter, tulips in Spring; in Summer a teddy bear in sunglasses sits in its place. The plant and the bear are whole in a 16:9 window and only a hint at the edge of a 16:10 one. The room has depth where it is background and stays flat on the desk (#439): a lit edge under each course of the
  fireplace's bricks, and soft shadows that fall away from each scene's light, to the left of the fire or the lamp at the right in Autumn and Winter, towards the viewer
  from the window's daylight in Spring and Summer. One room
  is shared by the four, and a browser downloads only the scene on screen; while it loads the backdrop is the
  canvas colour. Under reduced motion every scene is still, with nothing resting half in the window. The
  Harbour has its four too (`apps/web/src/ambience/harbour/`), always at night, with two chimneys on the roofs
  and seven trees along the far quay in every season; the houses across the water are lived in (frames, sills, shutters,
  doors, two gables, three facades of their own tint, a quarter standing faintly behind the row), the near lamps have
  volume and a steady light inside a halo that breathes, each lamp and the moon are reflected in the water as broken
  strokes that twinkle, and a faint veil stands in the sky in place of the two small clouds (#456): in Autumn a warmer sky, clouds with a rounded underside travelling over the moon,
  mist, thinning trees each of its own colour (ochre, copper, burnt orange, one reddish), leaves falling, on the water and lying on our quay at the bollards and along the canal's edge, the two nearest trees reflected in the water (#459); in Winter snow falling and lying (on the roofs, the sills, the lamps,
  the bollards, the boats and the gables, and in a bank along our quay), smoke from the chimneys, bare trees;
  in Spring a lavender sky, cherry trees in blossom (pink and mauve by turns, their pink on the water under the three nearest), petals falling,
  three full barrels of flowers on our quay (#464); in Summer a blue-hour sky with a peach glow at the horizon, turquoise water, a string of warm bulbs hanging from lamp to lamp with
  golden strokes on the water under it, three more boats (a sailing boat, a motorboat under a canopy, a fishing boat) whose colours lie on the water,
  trees in green and olive, fish jumping, an outboard motor on our boat, fireflies with a halo, three gulls crossing the sky now and then (#461). Under reduced motion the fish and the smoke are not
  there at all. Over the Harbour the centre column has a dark veil, the chapter strips are as opaque as the
  cards and the muted text is lighter (`docs/product/ux.md`).
- **Xmas** (#343): a third wallpaper, offered in Settings › Ambience from the 1st of December to the 6th of January
  where the user is (the tile says "until 6 Jan", and from the 31st of December a line under the tiles says how many
  days it has left: "Xmas is available for 3 more days, then back next December."), one scene of its own (`apps/web/src/ambience/xmas/`): a terrace by a
  lake at night under an aurora (#452: a soft curtain of light that sways, its filaments fading and shifting, a brightening travelling along its base; eight images, `aurora-*.webp`, drawn by `apps/web/scripts/xmas-aurora.ts`), a lantern, a candle, a mug and biscuits on the rail, a branch with baubles and a
  string of lights, a dressed pine, a cabin with smoke and its lights on the lake as short strokes that twinkle, snow falling. Its season is Winter and cannot be changed. Outside
  its days a user who chose it has the Room, and the choice is kept for the next year. It is a new browser's
  default: Xmas in its days, the Room outside them. It takes the Harbour's tokens,
  with more opaque side panels (snow lies behind them). Its sound is a fireplace with soft jingles over it (#444).
- **Sounds** (#248): a switch in Settings › Ambience, off at first, and a volume, both saved in the browser. On, the
  wallpaper's loops play together: the Harbour's moored boat at night (water lapping, ropes creaking, an insect far off), with gulls in summer; the Room's fireplace in winter,
  rain in autumn with a gust of wind now and then, birds in spring, in summer the gulls that cross its sunset with the same birds under them (#468). The eight loops are cut from recordings the owner chose (their sources: the design doc of pitch 28, "Sounds: sources and files").
  After a reload they start at the first click or key, a browser playing nothing before one. No fade between
  wallpapers. Each file is fetched and decoded once, then looped through the Web Audio API, an `<audio loop>` leaving
  a moment of silence each time it starts again (the policy's `connect-src 'self'`).
- **Ink on the panel** (the Companion switch, on by default): the drawn
  cat sits on the top edge of the chat panel, and on the rail when the
  panel is closed. It shows what the agent is doing — idle, listening
  while the user types, thinking, writing, a failed call — falls asleep
  after a while with nothing happening, and jumps when clicked. A
  visually hidden status says the same in words. The closed rail reads
  "Ink · N proposals" while proposed scenes wait.
- **Reading** (Settings › Reading): text size (small, medium, large) and
  typeface (serif, sans) for a scene's text on screen, with a sample.
  The browser's too, and nothing of it reaches the export.

## The guide

- **A page a section, `/guide/<id>/`, under an index at `/guide/`** (2026-12-19), in English, served by the app's own origin with
  no login and at any width (GitHub issue #188, `17-site/02`), and by the site's, `tinkashi.com`, once Caddy is told to (below). At `/guide/` the overview, opened by the demo (under three minutes, with sound, `apps/web/guide/media/`; it plays when asked to, with the browser's controls), and a page a section, a sidebar of the overview and the sections in five groups (Get started, Working with Ink, Your book, Settings, About), fixed at the left from 1100px wide, above the text on a narrower window; at `/get-started/` a page of three numbered steps (where to start; the plot or the scenes; the rest, a card a section with a line on it), each card leading to its page of `/guide/` (2026-12-19, from the canvas's "Site" page; the two were first two copies of the guide, `/guide/` and `/guide2/`). Every page has a bar at the top (the name Tinkashi to the site's home, `https://tinkashi.com/`; Get started, Guide, Blog, Community, Donate, Open Tinkashi); a section has a line above it saying where it sits, and cards to the sections before and after below it; a link between sections leads to the other's page. Thirteen sections, each under a stable id:
  where to start (`start`, two ways in, linked), start from the plot
  (`from-plot`), start from your scenes (`from-scenes`), what you can ask Ink
  (`ask`), reviews (`review`: the six checks, an example each), shaping the
  book (`shape`: the optional framework, chapters, characters, notes, the two
  instructions), exporting (`export`), importing a book (`import`, with two
  example folders), choosing a model (`model`), your room (`room`: ambience
  and reading), what you should know (`know`), hosting it yourself
  (`self-host`: the two files, the secrets, no trial and no email, HTTPS in
  front; issue #573). Before them the three pillars
  (a place to write in, Ink at every step, the book in order) and a table of
  contents made at build from the sections (GitHub issue #392); at the foot the author, linked to his LinkedIn page, with a link to write to him.
- **Its source is one markdown file**, `apps/web/guide/guide.md`, edited by
  hand and turned into HTML when the web is built (`marked`, a Vite plugin:
  `apps/web/src/guide/plugin.ts`); a link from before the pages (`/guide/#import`) opens the section's page; the page is a second entry of the build
  (`dist/guide/index.html`), which the plugin then cuts into the index and a page a section at build (`apps/web/src/guide/pages.ts`). The browser parses no markdown and the text is
  whole with JavaScript off. Conventions: `## Title {#id}` gives a
  section its id; italics between double quotes (`*"Split scene 4."*`) are
  an example request; a link to `feedback` becomes the feedback address. A
  source that would put an inline script or style in the page fails the
  build: the policy of the public instance is unchanged. A fourth: the mark
  `<!--contents-->` becomes the table of contents.
- **The look** is the app's tokens: the Room's when the browser's wallpaper is
  the Room or none is stored (a visitor not logged in), the harbour's with
  Harbour (on the canvas colour, no room behind the page), the plain ones with
  None. With JavaScript off the page is the Room's.
- **Motion**, none of it under reduced motion: the examples type themselves
  one after another when their list comes into sight; a blot of ink appears
  behind each section heading; Ink (the app's own figure) hops in, sits on
  a heading and moves to the heading of the section being read, its drop
  pulsing only while an example is typed; with the Room in its autumn, leaves fall and every
  20 to 30 seconds one lands on a word and blows away (nothing falls with
  Harbour). The Companion switch
  is not read here: Ink is on the page either way.
- **Donate** (issue #360): a link "Donate" beside "Guide", at the foot of the left sidebar and on the first
  entry, in the bar and the foot of the site, and a line at the foot of the guide, lead to the owner's PayPal.Me page
  (`apps/web/src/lib/support.ts`). A plain link in a new tab with `rel="noopener noreferrer"`: nothing of the
  payment service is loaded by the app.
- **Links to it from the app**, each in a new tab with
  `rel="noopener noreferrer"`: "Guide" at the foot of the left sidebar and
  on the first entry, "More on how a folder is read" in the import window
  (to `/guide/import/`), "Which models have been tried" on the Model tab (to
  `/guide/model/`), and "Read the guide" in the empty timeline (to `/guide/start/`),
  whose line is "No scenes yet. Write your plot, then ask Ink to break it
  into scenes. New here? Read the guide."
- **The site's home** (pitch 17, 2026-12-19), `apps/web/site/index.html` with `src/site/site.css` and `src/site/main.tsx`, a third entry of the build, as drawn on the canvas's Site page: the bar (Ink's smiling face as the name's mark, the name leading to `https://tinkashi.com/`; Get started, Guide, Blog, Community, Donate, Open Tinkashi); the headline "A cosy place to write your novel, and a companion to write with.", Ink at rest sitting on the word "cosy" (the app's figure; still under reduced motion, absent with JavaScript off), its eyes shut in a smile while the pointer is on a Start writing link or one has the focus (the happy eyes of its drawing; the app has no such state), Start writing and Take a look around, the trailer (a minute, with sound, `apps/web/site/media/`; it plays when asked to, with the browser's controls); three features with screenshots (Ink as a companion, what Ink remembers and where, the room), each linking its page of the guide; "Your story is always yours" (with a line on hosting it yourself); Come on in, Choose your own model and Host it yourself (the guide's self-host page, also in the foot); a foot whose column "Community" has Ask a question (the Q&A of the public Discussions), Contribute (the guide's section "Community", in the bar too), Donate, Suggest a feature (the Ideas of the public repository `lzzluca/tinkashi`'s Discussions, where anyone with a GitHub account suggests and votes; also linked from the guide's "Community"), Send feedback (a mail to the feedback address), Donate, privacy and terms. `deploy/Caddyfile.snippet` serves it on `tinkashi.com` with the guide and the assets, the app's headers, and any other path sent on to the app; until the owner installs that file, `tinkashi.com` only redirects to the app. Not Astro, which the pitch named: the guide already shares the app's figure, wallpapers and policy, and the site is built with it.
- **`www.tinkashi.com`** leads to `tinkashi.com`, for good, with the path kept (`deploy/Caddyfile.snippet`); it needs a DNS record for `www`.
- **For search engines** (2026-12-23, `apps/web/src/site/search.ts`): `tinkashi.com/robots.txt` and `/sitemap.xml`, written by the build, a description on the home, the guide's pages and the blog, and on every page of the site and the guide a canonical link to its address on `tinkashi.com`, the app's address and self-hosted instances serving the same pages.
- **The site's pages from markdown** (2026-12-19, `apps/web/src/site/pages.ts` and `plugin.ts`): the build makes `site/page.html` into a shell with the home's bar and foot, then writes into it the privacy notice (`/privacy/`) and the terms (`/terms/`) from `src/legal/`, and the blog: `/blog/`, the posts newest first with date, title and first paragraph, and `/blog/<slug>/` for each file `apps/web/blog/<date>-<slug>.md` (its title the first line, `# …`). The shell itself is not served. A source that would put an inline script or style in a page fails the build. The first post, the announcement of the opening to testers, is a draft for the owner.

## Agent ("Ink", right panel)

- The message box starts at two lines and grows with what is typed, up to
  12rem, then scrolls (CSS `field-sizing: content`; a browser without it
  keeps the two lines).
- A turn's stream is never silent for more than 15 seconds while the turn
  runs: the API sends an `alive` event when the turn has nothing to say. The
  web gives up after 45 seconds with nothing on the stream and says "Ink went
  quiet; the turn was stopped. Try again."
- Streams over NDJSON, on the user's own provider key (pitch 02): saved in
  Settings › Model with a provider (Anthropic, OpenAI, Google, Mistral,
  DeepSeek), a chat model and optionally another for the writer, from a
  short list fixed on the server with each provider's address. The key is
  checked with the provider on save, stored sealed (AES-256-GCM, master key
  `LLM_MASTER_KEY`), shown again only by its last 4 characters, and can be
  replaced or removed. Without a key Ink answers where to add one.
  One key per user, for all their books, not one per book. Each model is
  shown with its tier (cheap, balanced, best) and no price; choosing one of
  a provider's best models shows a warning before Save, that it is among the
  most expensive and where to watch the spend. The versions a newer one
  superseded stay in a group "Earlier versions" until the provider retires
  them; an account whose saved model left the list is told so.
- **The log of calls**: every call to a provider is saved in `llm_call` (who
  spoke: chat, writer, reviewer or summary; provider and model; the system
  prompt and the messages as sent; the answer and its tool calls; tokens,
  duration, the error if any), whichever key the turn runs on.
  The key is never in it: it is not a column, and a provider's error is
  stripped of it before the row is written. Rows are kept 30 days, pruned
  when the API starts and once a day, and go with the user or the book.
  Nothing in the app shows them: the owner reads them as a static page
  written by a script (`log:page`). Why whole calls and not their outline:
  a wrong answer is understood only from what the model was sent (the
  prompt, the book as it read it, the history) and what it said, and no
  summary of them keeps the part that went wrong. Settings › Model says that chats with
  Ink are saved while the app is in testing, and that the key never is.
- A trial on the owner's key (pitch 12), when the server has `TRIAL_API_KEY`:
  an account with no key of its own answers on the model of `TRIAL_PROVIDER`
  and `TRIAL_MODEL` (checked against the catalogue when the API starts), chat
  and writer, until it has used `TRIAL_TOKENS` tokens (a million by default,
  input and output together, counted per account in the `trial` table). The
  budget is checked before every call to the model, every call is capped at
  65,536 output tokens, and an account has at most five calls in flight. Under
  Ink's name a bar says how much is used ("Trial: 85% used") with a link to
  add a key, and changes colour past 85%. Ink speaks of it in its first
  message (no model call: about how many messages the trial is good for, that the text
  goes to that provider through the owner's account, where to add a key, a link to the guide), at half
  and at 85%. When the budget ends, mid-turn too, what was written stays as
  proposals and Ink says the trial ended and how many scenes were left out.
  Wherever these lines (and the ones for no key or an unreadable key) say
  "Settings › Model", the words are a link that opens Settings on that tab.
  Saving a key ends the trial for good. Above the accounts' budgets, a
  ceiling on what the trial spends in a day (UTC), all accounts together:
  `TRIAL_DAILY_TOKENS`, ten million by default, counted in `trial_day` and
  checked before every call. Once it is reached the trial pauses until the
  next day and Ink says so ("Daily limit reached…"), mid-turn too;
  an account on its own key is not touched. The Model tab links to the
  guide's section on models; no links to videos yet (pitch 17).
- The env's LLM (`DEV_INK_PROVIDER`: any OpenAI-compatible endpoint,
  Anthropic) answers only the users with no key, and only when it is set:
  local development. In production the API refuses to start with
  `DEV_INK_PROVIDER` set. Two model roles: **chat** (`DEV_INK_MODEL`) and **writer**
  (`DEV_INK_WRITER_MODEL`, the best one; the reviewer uses it too). The API
  logs both at startup.
- The chat's prompt carries the whole book — plot, characters, scenes
  with their text, proposals marked with what they replace — and a Status line (plot yes/no, scenes
  empty / outlined / written, proposals pending) from which it proposes the
  next step. Once the book has prose, scenes are listed as an index and
  `readScene` fetches one. Each scene is listed under its number with its
  id in brackets: the number and the title are how Ink and the user name a
  scene, the id is what a tool takes (the first 8 characters of the scene's
  UUID, resolved among the scenes of the turn's book; never shown to the user).
- The notes are an index for Ink (pitch 33): its prompt lists each note by
  title, with an id as a scene has, and no note's text. `readNotes` gives the
  text of one to five notes (the chat shows "Reading a note"). The writer and
  the reviewer are handed, whole, only the notes Ink read in the turn and
  those it names in `noteIds` on the call (`editScenes`, `createScenes`,
  `splitScene`, `writePlot`, `sampleProse`, `review`), with the text the book
  holds at that moment; a book whose notes Ink neither read nor named is
  written without them. A note is the user's context, never an instruction.
- Tools, by the shape of the change, intention as free text:
  - `createScenes(afterSceneId?, instruction)` — the writer outlines new
    scenes (the main scenes of a plot, the ones for a gap) as proposals,
    after a scene, at the start of the book (`start`) or at its end;
  - `splitScene(sceneIds, instruction)` — the writer decomposes a scene
    into proposals that replace it;
  - `editScenes(sceneIds, instruction)` — the writer produces new content
    (prose from an outline, rewrite, translation, tone…) for each scene as a
    proposal, four at a time, text streaming into the timeline; a proposed
    scene is edited in place;
  - `writePlot(instruction)` — the plot from an idea, as a card;
  - `review(check, focus?)` — one check of the story a call, of six (the
    plot, the scenes against the plot, each scene, cause and effect, the
    pace, the framework), by the reviewer, whose text streams into the chat
    as it is; asked for "a review" and nothing more, Ink names the six and
    proposes one; a check the book cannot answer makes no call; a fix says what is needed and where, never how; the reply that holds
    a review has a button "Copy", which copies the review alone to the
    clipboard as markdown and says "Copied", on an earlier turn too (in place
    of "Download .md" since 2026-12-08, pitch 36);
  - `sampleProse(instruction)` — prose the user asks to read in the chat (an
    example, two versions of a line), written by the writer on the user's
    instructions and shown as it is written; nothing is saved;
  - `labelScene(sceneIds, beat)` — a card proposing a beat;
  - `moveScene(sceneIds, chapterId?, beforeSceneId?, afterSceneId?)`
    — one scene to one place: before or after a named scene, or the last of a
    chapter or of the scenes in no chapter (`loose`). Direct, no
    proposal and no card, and the open timeline shows it; a proposed scene is
    not moved;
  - `moveChapter(chapterId, beforeChapterId?, afterChapterId?)` —
    one chapter, with its scenes, to another place among the chapters: last
    of the book unless a place is asked (before or after a named chapter).
    Direct, like `moveScene`;
  - `setFramework(framework)` — the book's framework, or none, when the
    user asks for it. Direct, like a move: no text changes, a scene keeps
    its beat, and the user changes it back in the timeline;
  - when the model's output limit stops the writer or the reviewer, what was
    written is kept and Ink says, after its reply, that the text was cut and
    what to ask (to continue, or a shorter piece);
  - while a turn shows no new text for 30 seconds, Ink says under its reply
    that it is slower than usual and that Stop is there, and changes line
    every 30 seconds after; the line is not saved and no call is ended for
    being slow (`docs/codebase/model-thinking.md`);
  - `readScene(sceneIds)` — for it, `splitScene` and `labelScene` a list
    of one: every tool names scene ids the same way; an id the book does not
    hold (another book's, garbled, shared by two scenes) is refused and
    nothing is written;
  - every result names the scenes the tool touched by id, number and title
    as they are after it ran, and no writing tool returns the whole listing;
  - `searchScenes(query)` — the scenes where the words appear (the last
    one may be the start of a word: "deci" finds "decision"), with the
    passage: Postgres full-text search, the same the timeline's search box
    uses (`GET /novel/:bookId/scenes/search?q=`).
  - `save(where, text, …)` (pitch 32; one tool since issue #338): Ink saves
    by itself what was settled with the user, under the heading
    `## Saved by Ink` with the day's date, in the book's instructions, in a
    character's description, in a note, or in the plot (the user's answers
    to the plot's questions, each whole, under the name of its
    question); a name or a title that is new makes the character or the
    note. Each save is shown in the
    chat as a card with the exact text and no button ("Saved to this book's
    instructions"), and in its section at once, unless the user is writing
    there. The card's head is a button that opens the place the text went
    to: the instructions, the plot, that character or that note, open in
    its section; a card whose character or note was deleted has no button
    and says "This character is no longer in the book." `proposeChange(where, characterId?, noteId?, find, replaceWith)`:
    a change to text that exists is a card with the old text and the new,
    applied by the user; its head opens the place, as a saved card's does,
    before and after the user decides ([`docs/product/agent.md`](agent.md), "What Ink
    remembers");
- Ink asks before a large write (issue #314): `editScenes` on more than
  20,000 words of scenes, on more than 15 scenes, or on a scene of more than
  4,500 words (too long for one answer: it would come back cut) writes
  nothing at first and answers with the figures; Ink says them and asks, and
  writes on the user's yes in the next message. Nothing is refused. The
  numbers are reasoned, not measured.
- Ink does what it is asked without asking first how the user works. The
  plot's questions (genre and readers, protagonist, desire, obstacle, stakes, escalation,
  ending, form, and the subplots of a novella or a novel, issue #548) are asked only when the user works on the plot, asks for it to be
  written, or asks for the scenes of the whole story; a partial plot is
  allowed.
- Asked about itself, Ink reads its lore with a tool (`readLore`) and answers
  from those facts only. The tool also says what Ink's drawing does and when
  (why it sleeps, why it sends a paper plane), a line for each thing the
  drawing does; Ink does not know what the drawing is doing at the moment. Asked which model it runs on, it names the chat's
  and the writer's.
- Nothing Ink makes is part of the book until accepted, with two exceptions:
  a move (`moveScene`, `moveChapter`) is direct, since it changes no text and
  the user can move the scene or the chapter back (the choice of a framework,
  `setFramework`, is direct for the same reason), and what Ink saves to
  remember (above) is added directly, shown at once and undone by deleting
  the line ([`docs/product/agent.md`](agent.md), "Proposals are
  scenes"). The chat never
  pastes the writer's text: it passes on the writer's own line on what it
  changed. The writer's other line, what happens in the scene, is kept in
  `scene.summary`: shown on the card instead of the first lines, editable
  in the scene panel, read by Ink in the index of the book (a scene with
  prose and no summary gets one generated on the next turn; a change to the
  content clears it).
- Under every reply: tokens sent, received, and how full the context window
  is, chat and sub-agents together. No limits.
- "stop" is `POST /api/agent/stop`; a dropped connection lets the turn
  finish and save.
- The chat is saved per book (`chat_turn`, one row per completed turn) and
  read back when the panel opens, cards and what was decided on them
  included; it survives a restart of the API and goes when the user clears it.

## Known limits

- Ink's reads load the whole book: `readNotes` and `readScene` each take a
  snapshot of every scene with its text to read a few notes or one scene.
  The result is right and the work is more than needed. It is watched, not
  optimised: a slow read writes `slow: snapshot` in the API's log
  (`docs/codebase/development.md`, "Watching the public server").
- Causal guidance (no logical holes) is an instruction in the prompts: no
  data, no tool, no test.
- Ink adds a line to a character or text to a note, makes either when it is
  new, and proposes a change to their text (pitch 32); it cannot delete a
  character, a note or a scene, change the plot in place, or change the
  chronological order (order of work, item 9).
- Ink reads the chapters, moves a scene between them and moves a chapter; it cannot create, rename or fill them. Several versions of a scene exist only as several proposals
  replacing it; there is no side-by-side view of two proposals.
- Deleting a scene asks once (the ✕ becomes "sure?", the second click deletes) and has no undo (the orders now compact).
