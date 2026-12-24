---
type: reference
title: Ink, the drawing sources
description: Where the drawings of Ink live in the app and how the two boards on the Design canvas are written from them.
---

# Ink, the drawing sources

The source of truth is the app: `apps/web/src/ink/` — `parts.tsx` (the
pieces), `clips.tsx` (the one-shots), `matrix.tsx` (bodies × states, tics,
transitions, the ladder's waits, where Ink sits), `ink.css` (every
keyframe), `player.ts` (the state machine, tested).

The two boards on the Design canvas
https://claude.ai/artifact/3UrUj1tKRn2a6eEYDbM6Zd that are the record,
**"Ink, the matrix"** and **"Ink on the closed rail, at real size"**, are
written from those components:

```bash
INK_ROOT=<canvas project folder> pnpm --filter web ink:board
```

(download the canvas files with the Artifact read action first, then
publish the two `.dc.html` back). `/dev/ink` in the app renders the matrix
live, with the player's panel.

The Python generators that drew the earlier review boards (the canvas's
"Ink" page) were removed on 2026-11-01; those boards stay on the canvas as
studies, as they are.
