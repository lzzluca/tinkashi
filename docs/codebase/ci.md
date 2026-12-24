---
type: guide
title: The CI and the dump before a migration
description: What runs on every push, why a merge to main is not deployed by itself, the dump deploy.sh takes before a migration, and the owner's steps to set it up.
---

# The CI and the dump before a migration

GitHub issue #228 (`07-deploy/12`). One workflow, `.github/workflows/ci.yml`.

**Not run with real `sudo` yet:** the dump before a migration was tested beside stand-ins. The first run is the owner's, below.

## What happens

- **On every push, to any branch:** the job `test` runs `pnpm typecheck`, the API suite (on a Postgres 18 service container) and the web suite. A pull request shows the check of its last commit, red or green.
- **On a pull request from a fork** (the public repository's contributors): the same job, with a read-only token and no secret. A pull request from a branch of the repository itself skips it, its push having run it.
- **Nothing is deployed by the workflow.** It holds no secret and reaches no server. The deploy stays the owner's, by hand, on the server: `sudo -u ink -H /srv/ink/writing-app/deploy/deploy.sh`.

## Why a merge does not deploy by itself

It was built and taken out the same day (the owner, 2026-12-07; the code is in commit `49f88e3`). With it, whoever can write to `main` runs code on the public instance as `ink`, which reads the instance's env file: the database's password, the JWT secret, the trial's key. The repository is private on GitHub's free plan, where `main` cannot be protected and an environment's secrets cannot be kept to one branch, and tokens that can push are held by agents. So the gate would have been a rule of conduct and nothing else. By hand, the gate is the owner's `sudo`.

To come back to it, both first: `main` protected (a pull request and a green check, no bypass), and the key in an environment only `main` may use. Both need GitHub Pro on a private repository.

## The dump before a migration

`deploy.sh` asks the database how many migrations are waiting (`apps/api/src/scripts/pending-migrations.ts`, which only reads). With one or more it starts `ink-app-pre-migrate-dump.service` before `db:migrate`: root's own copy of `backup.sh`, the same dump as the night's, written as `/var/backups/ink-app/ink_app-pre-migrate-<date>T<time>.dump`, kept 14 days like the others. A dump that fails stops the deploy before the migration.

What it is for: a migration that fails reverts by itself (drizzle applies the waiting migrations in one transaction), and `deploy.sh` stops there. A migration that applied and was wrong is not reverted by anything: the way back is this dump, restored by hand, and what users wrote after it is lost.

**Until the owner has run the wizard (below), a deploy with a migration stops at the dump:** the unit and its sudoers line are not on the server yet. A deploy with no migration is not touched by this.

## The owner's steps, once

On the server, as `luca` (a user with sudo), after this is merged to `main`.

1. In `luca`'s own checkout of the repository (not `/srv/ink/writing-app`): `git pull` on `main`, so the folder holds this code.
2. In the same folder: `deploy/setup-wizard.sh --pre-migrate-dump`. Two stages, each command shown before it runs:
   - the sudoers file of `ink`, written again with its two lines (the restart, and starting the dump's unit);
   - root's copy of `backup.sh` installed again, with the new unit `ink-app-pre-migrate-dump.service`.
3. The dump, tried once without a migration: `sudo systemctl start ink-app-pre-migrate-dump.service`, then `sudo ls /var/backups/ink-app/` shows a file `ink_app-pre-migrate-…dump`.
4. The deploy, as always: `sudo -u ink -H /srv/ink/writing-app/deploy/deploy.sh`.

To see first what the wizard would do, with nothing run: `deploy/setup-wizard.sh --dry-run`.

## When it is red

- **`test` is red:** read the failed step in the run (GitHub › Actions). GitHub mails whoever pushed.
- **A deploy stops at the dump:** the wizard's two stages above were not run, or the dump failed: `sudo journalctl -u ink-app-pre-migrate-dump.service -n 30`. Nothing was migrated.

## The self-hosted image (`image.yml`)

Issue #573. A second workflow, `.github/workflows/image.yml`, for the image of
a self-hosted Tinkashi (the `Dockerfile` at the root, `selfhost/compose.yml`).

- **On a push that changes what goes into the image** (the `Dockerfile`,
  `.dockerignore`, `selfhost/`, the lockfile, the scripts the image runs): it
  builds the image, starts it with `selfhost/compose.yml` and secrets made on
  the spot, as a self-hoster does, and checks the app, the guide, the
  policy header, a registration, a password reset and a second start. The
  image is kept nowhere.
- **On a release** (GitHub › Releases, published): it builds the image and
  publishes it, once the owner approves the job (the environment `release`), to `ghcr.io/lzzluca/tinkashi`, as the release's tag and as
  `latest`, with the run's own token (`packages: write` for that job alone).
  It then attests the image (`actions/attest`): GitHub signs which commit and workflow built it, and `gh attestation verify` checks it.
  A package of a private repository is private: the image is for anyone only
  once the repository it is published from is public.

## The public repository's release (`scripts/release-public.sh`)

Issue #583. `lzzluca/tinkashi` is public and holds no history of the work:
each release is one commit of this repository's `main`, made by
`scripts/release-public.sh <version>` in a temporary clone. It leaves out
`deploy/` and the tests that read it, the pitches and the design docs, and
itself; the files of `public-repo/` (the README, the licence, `LICENSING.md`,
`SECURITY.md`, `CONTRIBUTING.md`, `FUNDING.yml`) take the place of the root's. It stops at an
env file, at something that looks like a key, and at a licensor not filled
in. It pushes nothing: the owner reads the commit, pushes it with its tag,
then publishes the release, and `image.yml` publishes the image from there.

