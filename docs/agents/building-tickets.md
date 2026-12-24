---
type: guide
title: Building tickets
description: Rules for an agent that builds tickets, alone or as one of several sub-agents.
---

# Building tickets

Rules for an agent that builds tickets (GitHub issues: `docs/agents/issue-tracker.md`), alone or as one of several sub-agents. A coordinator that hands tickets to sub-agents gives each of them this file, the ticket numbers in order, and the paths it may touch.

Read `AGENTS.md` and `docs/agents/issue-tracker.md` first.

## How to build one ticket

1. Read the ticket whole, then the code it names. Line numbers in tickets drift: find the code by name.
2. Test first: write the test the ticket asks for, run it, see it fail for the right reason. Then the smallest change that makes it pass. A ticket that is a pure move or rename has no new test: the existing tests pass before and after.
3. A ticket that asks only for a test: if the test passes on today's code, break the code by hand once, see the test fail, restore, and say so in the commit. If it fails, that is a bug: fix it in the ticket and say so first in the report.
4. Minimum code. Every changed line traces to the ticket. Do not touch adjacent code, formatting or comments. Remove only the orphans your own change created.
5. Verify before closing: the package's typecheck and its whole test suite pass (commands below); for a ticket that crosses packages, all of them. Never claim something works that you did not run.
6. Close, after the commit: tick the ticket's boxes (`- [x]`) in the issue's body, then close the issue with a dated comment saying what was done, the commit, and anything a reader must know (a box not done and why, a judgement call, something found). Where a box asks for a line in `docs/` (e.g. `docs/codebase/tests.md`), write it.
7. One commit per ticket, holding the code and the tests. Conventional Commits with a scope (`fix(api):`, `test(web):`, `refactor:`, `docs:`), in English, saying what changed for a reader. After the message, a trailer names the ticket: `Ticket: <feature>/<NN> (#<issue>)`, e.g. `Ticket: 20-code-review/12 (#14)`; a commit for several tickets has one such line each. Then the attribution lines the session gives.
8. A ticket that cannot be finished (it needs the owner's decision, a dependency, UI not yet designed, or it turns out wrong) stays open: a dated comment on the issue saying exactly what blocks it, the label `needs-info` when it waits for the owner, then go on to the next.
9. New visible text and new visible elements are agreed with the owner before they are built. Build the rest of the ticket, leave it open, and list in a comment what is left.
10. Something found outside the ticket (a bug, a hole) is not fixed in passing: it goes first in the report, and the coordinator opens a ticket for it.

## Hard limits

- **Database:** only `ink_test`, which the test suites use by themselves. Never `pnpm db:migrate`, `db:seed`, a reset or a drop; never the development database. A new migration file must be additive, and the report says there is one: applying it to the development database is the owner's.
- **Git:** local commits on the current branch, which may be pushed when it is not `main`. Never push to `main` without the owner's OK, never open a PR, never amend or rebase.
- **Dependencies:** none added. A ticket that seems to need one stops there and is reported.
- **Models:** no call to a real model, no `pnpm eval`, unless the brief says so. A change to a file of `apps/api/src/engine/prompts/` needs the evals run by the coordinator afterwards.
- **Secrets:** none in code or commits; `.env` is never printed.
- **Never touched:** `.agents/`, `.claude/`, `skills-lock.json`. `docs/product/roadmap.md` and the handoff are the coordinator's.

## Several agents in one working tree

Two agents may work at once when their paths do not overlap: one on `apps/api/**`, one on `apps/web/**`. A ticket that crosses packages, or that changes `packages/shared`, is built by one agent while no other is running. Only one agent at a time runs the API suite: it uses the one test database.

- Stay inside the paths the brief gives. A ticket that needs a file outside them stops there and is reported.
- Never `git add -A`, `git add .` or `git commit -a`. Stage your own files by path and commit with `git commit -m "..." -- <your paths>`, after `git add` of new files and `git mv`.
- `git status` shows changes that are not yours: leave them. Never `git stash`, `git reset`, `git checkout -- <file>` or `git restore` on a file that is not yours.
- If git says `index.lock` exists, wait a few seconds and retry.
- A typecheck or a test that fails in a file that is not yours is the other agent's work in progress: say so in the report and go on; everything of yours must pass.
- A line owed to a file outside your paths (e.g. `docs/codebase/tests.md`) goes in the report, word for word, for the coordinator.

## Commands

- API: `pnpm -C apps/api typecheck`, `pnpm -C apps/api test` (vitest, on the test database). One file: `pnpm -C apps/api exec vitest run <path>`.
- Web: `pnpm -C apps/web typecheck`, `pnpm -C apps/web test` (vitest, then a tsx script). One file: `pnpm -C apps/web exec vitest run <path>`.
- Shared: `pnpm -C packages/shared typecheck`. Everything: `pnpm typecheck`.

## The report

Under 300 words, bad news first, no narration of steps. Per ticket: done or left open, the commit hash, and one line on anything the owner must know: a judgement call, a box not done, a behaviour that changed, a test that showed a real bug and how it was fixed. Then the last lines of the final typecheck and test run.

## The coordinator

- Gives each agent a batch of about five tickets, in an order that respects their `Blocked by`.
- After each batch reads the report, opens tickets for what was found outside the batch, and puts security findings at the head of the next one.
- At the end runs `pnpm typecheck` and both suites itself, runs the evals when a prompt or the path of a model call changed, then updates `docs/product/roadmap.md` and the handoff.

## Fixing an eval

- A defect is counted by reading the answers, not by the number passed: the grader misses some and fails some that are right.
- A change to a prompt that chases one slip is taken back when the slip moves elsewhere. Then the cause is looked for in what the model is given: an instruction that asks for it, a fact that is missing.
- A rubric is widened only on the owner's word that the answer is fine.

## Running an eval

The evals run on the owner's key and are paid by the turn.

- Before a run the agent says which decision it serves and what it costs: the cases, the repeat count, the turns.
- Ten runs by default; thirty only to confirm a fix that ten runs already showed.
- No second run before the first has changed a decision. A figure that would change nothing is not measured.
- Before measuring a setting, read `docs/codebase/tests.md` and `docs/codebase/model-thinking.md`: it may be there.
