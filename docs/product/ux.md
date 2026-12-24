---
type: product
title: UX Spec — Novel Planning App (MVP)
description: "Layout and behaviour of the web app: sidebars, timeline, scene panel, chat, known problems."
---

# UX Spec — Novel Planning App (MVP)

> **Built 2026-10-21** ([`docs/product/agent.md`](agent.md)): proposals are scenes in the
> timeline, a scene opens in the centre panel, a usage line sits under every
> reply of Ink. The sections below describe the result; "The scene editor"
> under Known problems is now history, kept for the reasoning.

## Layout

3-column layout, clean and minimalist.

```
┌──────────────────┬──────────────────────────┬──────────────────┐
│  Left Sidebar    │  Center                  │  Right Sidebar   │
│  ~260px          │  flex-1                  │  ~300px          │
│  collapsible     │                          │  collapsible     │
│                  │                          │                  │
│  Book selector   │  Depends on the section: │  Ink             │
│  Section nav     │  - Scenes (timeline)     │  (the agent's    │
│  Footer          │  - Plot (textarea)       │   chat)          │
│                  │  - Characters (list)     │                  │
│                  │  - Notes (list)          │                  │
└──────────────────┴──────────────────────────┴──────────────────┘
```

## Left Sidebar

- **Book selector**: dropdown with all the user's books + a "+" button
- **Sections** (4 clickable entries):
  - Scenes
  - Plot
  - Characters
  - Notes
- **Footer**: who is logged in + "Log out"; a "Guide" link opens the guide page (`/guide/`) in a new tab
- Sidebar title: "Novel" (fixed)
- Resizable via drag handle (min 180px, max 500px)

## Center Pane

Internal routing driven by the active section:

| Section | Component | Pattern |
|---|---|---|
| Scenes | `ScenesSection` | Timeline of draggable cards, wrapping into rows like text; click a card and `ScenePanel` takes the column |
| Plot | `PlotSection` | One textarea (the plot) with auto-save |
| Characters | `CharactersSection` | Card list with inline CRUD |
| Notes | `NotesSection` | Card list with inline CRUD |

### Chapters in the timeline

Built from the text of `docs/proposals-pitches/05-chapters.md` (the boards were not at
hand: to be checked against them by eye).

- Narrative view: the scenes in no chapter come first; each chapter is
  then a row of its own under `ChapterHeading` — "Chapter N" or the kind's
  name, a title field ("Add a title", saved on Enter or blur), the count of
  scenes (and proposals), and on hover or focus a kind select, "Move up",
  "Move down" and "Remove heading". There is no ⋯ menu in the app: these are
  plain controls. At the left of the heading a grip ("⋮⋮", "Drag to move the
  chapter"), in the ink's own colour, with a ground on hover and while pressed,
  is what a chapter is dragged by; the chapter dragged is faded, one line in
  the gap between two chapters, with a pill naming it ("Chapter 3 lands
  here"), says where it would land, and it pulses for a moment where it was
  dropped; the title stays a field to type in. Over a wallpaper (the Room, the Harbour)
  the heading row lies on a veiled strip as wide as the timeline — the
  panel's colour and blur, a thin edge, rounded corners (`.chapter-strip`,
  from `--panel`, `--panel-blur`, `--panel-edge`) — because it has no ground
  of its own and the scene behind it can be bright; with no ambience there
  is no scene behind it, and it keeps the hairline under it. **In the Harbour reading comes before the
  wallpaper**: the strip is as opaque as a scene card (`--card`, 86%), the muted text is lighter and warmer
  (`--ink-muted: #cfc6b4`), and a dark veil lies on the scene behind the centre column, fading over 48px at its
  two edges (`--centre-veil`, the column's own background, so it is as wide as the column whatever the sidebars
  do). The moon and the lit windows come out less bright there; the Room has none of the three.
- The toolbar has "+ New chapter" (outlined) left of "+ New scene" (filled),
  in the narrative view only: an empty chapter at the end of the book.
- A card's hover controls gain one entry, "§": "Start a new chapter from this
  scene". On the first scene of a chapter it stays, dimmed and switched off,
  and its tooltip gives the reason ("This scene already starts Chapter 2"): a
  control does not come and go with the case, it is there, on or off, and says
  why (the owner, 2026-11-29). Not on a proposal, not in the chronological view. Until
  2026-11-29 the same entry removed the heading on the scene that carried it.
- Chronological view: no headings; each card shows "Ch. N" or the kind's
  name, the full title on hover.
- A filter or a search keeps the headings of the chapters with a scene left.
  With neither on, a chapter with no scene shows its heading ("0 scenes"), so
  that it can be removed.
- Export… (left sidebar) opens a dialog: the book as one file, with the
  checkbox "Include notes and highlights", or the zip.

## Right Sidebar

- Titled "Ink", the name the prompt gives the agent; holds `ChatAgent`
- What Ink writes — new scenes, splits, prose, edits — lands in the
  **timeline as proposed scenes** (dashed border, Accept / Discard on the
  card; a scene an edit or a split is proposed for says so; the toolbar
  offers accept all / discard all). The chat shows a one-line summary, the
  tools it called as chips, and under each reply the turn's usage: tokens
  in, out, how full the context is.
- `ProposalCard` remains for two things that are not scenes: a **label** and
  the **plot** drafted from an idea ("use as the plot").
- The writer's text streams into the proposal as it is generated; "stop"
  asks the server to abort the turn.

## The guide page

`/guide/` is a page of its own, not a screen of the app (`apps/web/guide/`, `apps/web/src/guide/`): one column of
prose, no login, any width (the app's 1024px limit is not applied). Its text is `apps/web/guide/guide.md`, made
into HTML at build. It takes the app's tokens after the browser's wallpaper (None, the Room or the Harbour at night,
the three of Settings › Ambience: [`inventory.md`](inventory.md), "Ambience and reading"), and its motion
(typed examples, a blot of ink behind each heading, Ink on the heading of the section being read, the leaves of the Room's autumn;
the harbour has no particles) is all off under reduced motion. The app links to it from the empty timeline, the left sidebar's foot, the first entry, the import window
and the Model tab. What it holds and how it is built: [`inventory.md`](inventory.md), "The guide".

## Colour

Two taxonomies, two surfaces ([`docs/product/flow.md`](flow.md)): the **beats band** is
coloured by beat, the **cards** by category. A card claiming a beat carries a
thin strip at the top in that beat's hue — the same hue its chip wears — so the
family is visible without a second label. Words are kept only for a *stale*
beat, which has no hue in the band to borrow.

`--primary` (`#e34432`, the Todoist red) is the colour of every action. It is
also, to the hex, the colour of the `plot_twist` category, and `climax` is one
step away (`#dc2626`): a red button and a red card share a colour that means
two different things. Accepted, the way Todoist's brand red is also its P1
flag — noted so nobody adds a third meaning to it.

## State Management

### `useUIStore`
- `isLeftSidebarOpen` / `isRightSidebarOpen` (boolean)
- `leftSidebarWidth` / `rightSidebarWidth` (number)
- `activeSection`: `"scenes" | "plot" | "characters" | "notes"`

### `useBookStore`
- `books` (Book[])
- `activeBookId` (string | null)
- `loadBooks()`, `setActiveBook()`, `createBook()`, `renameBook()`, `deleteBook()`

### `useNovelStore`
- `meta` (NovelMeta | null)
- `characters` (Character[])
- `notes` (Note[])
- `scenes` (Scene[])
- CRUD methods for each type
- `sceneViewMode`, `expandedSceneId`, `framework`

## Components

```
App.tsx                    # Auth gate
AppLayout.tsx              # 3 columns
components/
  Sidebar.tsx              # Reusable shell (resizable, collapsible)
  LeftSidebar.tsx          # Book selector + section navigation
  CenterSection.tsx        # Internal routing per section
  RightSidebar.tsx         # ChatAgent wrapper
  ChatAgent.tsx            # AI chat with streaming
  LoginScreen.tsx          # Email + password sign in
  GuideLink.tsx            # A link to the guide page (/guide/, a section's anchor), in a new tab
  ErrorBanner.tsx          # Load/save failures
  novel/
    ScenesSection.tsx      # Timeline with drag-reorder, framework, filters, full-text search box
    SceneCard.tsx          # Single card (collapsed/expanded)
    PlotSection.tsx        # The plot's textarea
    CharactersSection.tsx  # Character list with CRUD
    NotesSection.tsx       # Note list with CRUD
    RowList.tsx            # The one list behind the two: create, search, drag order, a row open in place
    ListOrGrid.tsx         # The "List" / "Grid" buttons and the cards' container (notes and characters)
    constants.ts           # Category colors, framework beats
store/
  useUIStore.ts
  useBookStore.ts
  useNovelStore.ts
  useAuthStore.ts
```

## Interactions

- Click a sidebar section → its content shows in the center
- Click the book selector → switch book, reload every dataset
- "…" beside the book selector → Rename (in place) or Delete this book… (a dialog that asks for the title)
- Scenes: drag-and-drop to reorder, click to expand/edit; a split proposal
  accepted in the chat replaces the scene with its children in place. In the
  narrative view a scene dropped on a card takes its place, and one dropped
  elsewhere on a chapter, or on the row of the scenes in no chapter, goes to
  the end of it ([`chapters.md`](chapters.md)); a drag is pointer only. A
  chapter dragged by its grip lands above or below the chapter under the
  pointer, as the pointer's half and the line say, and moves
  from the keyboard with "Move up" and "Move down" on its heading
- Characters/Notes: "+ New" makes the row and opens it at once in place of the list, ready to write in; "Back" from one left empty deletes it; "Delete" removes on a second click
- Chat: send a message → streaming answer from the agent

## Known problems, and what fixes them

### Deleting a scene cannot be undone

The ✕ asks once, as Delete does on a note or a character: the first click
turns it into "sure?", the second deletes, and leaving it disarms it. A
deleted scene is still gone for good: an "Undo" for a few seconds would be
kinder, and needs a toast component and a delayed delete in the store.

### The scene editor

Scene content is edited in a six-row textarea inside a 420px card. Right for
three lines of plan; wrong for two thousand words of prose, and prose is where
`content` is going ([`docs/product/flow.md`](flow.md), one field). The `.ProseMirror` rules
in `index.css` are left over from the editor this app once had.

**Built 2026-10-21 (`ScenePanel`):** the scene opens **in the centre
column**, in the same section — no route, no modal, no fullscreen. The strip
of chips at the top (proposals dashed, the open one filled) moves between
scenes; the header holds category, beat and, for a proposal, Accept /
Discard; a proposal replacing a scene shows the current scene beside the
proposed one. Title and text are a serif input and a plain textarea,
autosaved, mirroring the store while the user is not typing so the writer's
text shows as it arrives. Esc or "← Timeline" goes back. The card's click
opens the panel; its +/− still expands it inline.

Two tempos. The card as editor is **temporary**: right for the three lines a
scene holds today, and not worth replacing before there is prose to show. The
centre panel is **the final form**, not a stopgap — but it is designed around
what it must show (a written scene, a prose proposal to compare, "rewrite this
paragraph"), so it is built with generation, not before it: earlier, it would
be designed around a guess.

```
┌──────────┬────────────────────────────────────────┬───────────┐
│ Sidebar  │ ▪ ▪ ▪ ▪ [▪] ▪ ▪ ▪ ▪ ▪ ▪ ▪ ▪ ▪   ← strip │ Ink       │
│          │                                        │           │
│          │   Il magazzino sul molo                │  the chat │
│          │   ─────────────────────                │  sees the │
│          │   Reading-width text (~65ch), serif,   │  open     │
│          │   generous line-height, autosaved.     │  scene    │
│          │                                        │           │
│          │   ← Back to the timeline   (or Esc)    │           │
└──────────┴────────────────────────────────────────┴───────────┘
```

- The timeline shrinks to a **strip** of small chips at the top, one per
  scene, the open one highlighted: the position in the book stays in sight
  and one click moves to the neighbour.
- The chat stays. This is the point of not going fullscreen: "rewrite this
  paragraph" needs the text and the agent side by side.
- A **plain textarea** with good typography, not a rich editor. A novel's
  prose is paragraphs and the occasional italic; a rich editor costs a
  dependency and a document model and buys nothing at this stage. Revisit
  when someone asks for bold.
- The card keeps its role as the **planning view** — title, category, beat,
  the excerpt — and gains one affordance: open.

*Rejected:* a modal (hides the timeline, and prose is not a dialog); a
fullscreen mode (loses the chat); a separate route (the app has no router and
does not need one for a single view).
