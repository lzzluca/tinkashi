---
type: guide
title: How docs/ is organized
description: What each folder of docs/ holds, starting from the line between what is and what was proposed and decided.
---

# How `docs/` is organized

Everything written about the app that is not code lives here. One line divides it.

## What is, and what was proposed and decided

| | Says | Folders | Kept up to date |
|---|---|---|---|
| **What is** | How the product works and must work, how the code is made, how agents work here | `product/`, `codebase/`, `agents/` | Always: a change to the app changes these |
| **What was proposed and decided** | Why a feature was wanted, what it had to do, how it was to be built | `proposals-pitches/`, `proposals-design-docs/` | Until the feature is built, then never again |

When the two disagree, what is wins: `product/`, `codebase/` and the code over a pitch or a design doc. A pitch tells why something is the way it is, not how it is today.

## The folders

- **[`product/`](product/)**: the product by area (the flow, Ink, the structural review, chapters, the UX), with what is frozen or not built marked as such. [`inventory.md`](product/inventory.md) is everything the app does today, a line each; [`roadmap.md`](product/roadmap.md) is the order of what comes next.
- **[`codebase/`](codebase/)**: the architecture, the HTTP API, day-to-day development, every test and what it proves, the fixture books.
- **[`agents/`](agents/)**: the rules for coding agents: the issue tracker, how a ticket is built, the labels, the domain docs.
- **[`proposals-pitches/`](proposals-pitches/)**: one file per feature, `<NN-slug>.md`. Product reasoning: the problem, the goals and how success is checked, what is left out, the behaviour. Its `Status:` line says `draft`, `accepted`, `rejected` or `built`.
- **[`proposals-design-docs/`](proposals-design-docs/)**: `<NN-slug>.md`, for an accepted pitch of the same name. Engineering reasoning: the design, the alternatives that lost, the trade-offs and risks, the rollout. A feature has a file in `proposals-pitches/` alone, or in both.

## From an idea to these folders

A pitch is written and accepted or rejected. An accepted pitch gets a design doc, the design doc is cut into tickets (GitHub issues), the tickets are built. When the last one closes, what lasts is written into `product/` and `codebase/`, and the pitch and its design doc stay as the record. The rules and the two templates are in [`agents/issue-tracker.md`](agents/issue-tracker.md).

## The format

`docs/` is an [Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md) bundle, version 0.2. Every file but the index opens with front matter (`type`, `title`, `description`), and [`index.md`](index.md) lists every file with its title and description: read it first, then open only what you need. `pnpm test` refuses a file that is missing from the index, a design doc without its pitch, and a link that leads nowhere.
