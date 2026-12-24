# Contributing

Pull requests are welcome, and so are ideas, bug reports and answers in [Q&A](https://github.com/lzzluca/tinkashi/discussions/categories/q-a).

## Before you write code

- **A small fix** (a bug, a typo): open a pull request.
- **Anything bigger**: start a discussion in [Ideas](https://github.com/lzzluca/tinkashi/discussions/categories/ideas) first, so that you don't spend a weekend on something that doesn't fit.
- **A security problem**: follow [SECURITY.md](SECURITY.md), not a pull request.

One rule of the product comes before any feature: Ink never changes the text of a book on its own. What it writes is a proposal, and the writer accepts it or not.

## Run it on your computer

You need Node.js 22, [pnpm](https://pnpm.io/installation) 10 and Docker, for the database.

```bash
docker run -d --name tinkashi-db -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=ink_dev -e POSTGRES_PASSWORD=ink_dev -e POSTGRES_DB=ink_dev postgres:18

pnpm install
cp apps/api/.env.example apps/api/.env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open http://localhost:5173 and log in as `demo@writing.app`, password `demo@writing.app`.

To talk to Ink you need a model. Put a value in `LLM_MASTER_KEY` in `apps/api/.env` (the comment above it says how to make one), restart, and save a provider key in Settings › Model. The tests need no key: they run on a mock model.

[AGENTS.md](AGENTS.md) describes the architecture and the conventions, and [docs/codebase/tests.md](docs/codebase/tests.md) lists what each test proves.

## The pull request

- Run `pnpm typecheck` and `pnpm test`.
- A change in behaviour comes with a test. For a bug, one that fails without your fix.
- Keep it to one thing, and say what it changes and why.
- Code written with an AI tool is fine, if you have read it and can answer for it.

On your first pull request the CLA assistant asks you to sign the [Contributor License Agreement](CLA.md): you keep the copyright of what you contribute, and Tinkashi may use it under any licence, commercial ones included.

## What happens to it

The work goes on in a private repository, and this one receives a single commit per release. So an accepted pull request is not merged here: I apply it there, with you as its author, close it with a note, and it comes out with the next release, whose notes name you.
