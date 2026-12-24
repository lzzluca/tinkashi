---
type: guide
title: The thinking of a model, its output caps and its waits
description: Why a writer's or a reviewer's answer comes back cut or empty, what the provider's defaults are, every measurement made on it, and what the owner decided on 2026-12-08.
---

# The thinking of a model, its output caps and its waits

Read this before changing an output cap, a `reasoning_effort`, a timeout, or the review. The figures per run are in
[the tests document](tests.md), "Evals"; this page is what they add up to.

## The cause, in four lines

- DeepSeek's models think before they answer unless told otherwise, and Ink runs on them by default (the trial's
  model is DeepSeek V4.1 Flash).
- The thinking is paid from the same output cap as the text. Our caps were written for the text alone: 8,192
  tokens for a writer's call, 16,384 for the reviewer's, 4,096 for a step of the chat, 2,048 and 1,024 for the two
  small calls (closing lines, a scene's summary).
- So a call that thinks long comes back cut, or with no text at all, and with no error from the provider. The
  engine asks once more for an answer with no text (`engine/sub-agent.ts`); the user pays and waits for both.
- This is one cause behind three things that looked separate: the review that fails on a book of real size
  (issue #344), the plot gate's failures in the evals (issue #24), and the "answer cut short" messages (issue #179).

## What the provider documents

DeepSeek, read on 2026-12-08 (`api-docs.deepseek.com`: `guides/thinking_mode`, `api/create-chat-completion`,
`quick_start/pricing`, `guides/kv_cache`):

- Thinking is on by default, at `reasoning_effort` `high`. The values are `none`, `low`, `high`, `max`; `medium` is
  taken as `high`. `thinking: { type: "disabled" }` turns it off. There is no budget of tokens for the thinking alone.
- `max_tokens`, when not sent, is 8K with thinking off and 64K with thinking on (128K at `max`). The most is 384K.
  The pages do not say that the thinking counts in `max_tokens`; our runs show it does (8,192 tokens used, no text).
- With thinking on, `temperature` has no effect. The catalogue sends 0.1 to DeepSeek (`lib/llm-catalogue.ts`): it
  does nothing there.
- With thinking on, a tool choice of `required` or of a named tool is refused with a 400. Ink uses neither.
- The cache of a prompt's opening is automatic and best effort: a request is served from it when its opening is
  the same, byte for byte, as an opening already kept. A cached input token costs about a fiftieth of a new one on
  Flash.

Other providers: for Claude, the AI SDK (`@ai-sdk/anthropic` 4.0.59) sends the model's largest output when the
caller gives no cap. OpenAI is called on its Responses API (`@ai-sdk/openai`), where its models call tools while they reason, at
`low` effort and with no summary; on chat completions gpt-6-luna refused tools with reasoning on (2026-12-16).
Since 2026-12-19 with `store: false`: OpenAI keeps no response of Ink's past its abuse-monitoring log (the privacy
notice says so), and the SDK asks for the reasoning encrypted (`include: reasoning.encrypted_content`) and hands it
back between the steps of a turn. Reasoning saved in a chat before then has no encrypted copy: the SDK drops it from
the request with a warning, and the turn goes on.

## What was measured

All on DeepSeek V4.1 Flash unless said. "Whole" is an answer with its text, not cut.

| When | What | Setting | Result |
|---|---|---|---|
| 2026-12-02 | five cases that call the writer, 30 runs a setting | effort `high` (default), cap 8,192 | 2 writer calls of 38 with no text; median 985 output tokens, the most 8,192; 27 runs passed |
| | | effort `low` | none of 35 with no text; median 655, the most 4,724; 26 passed |
| | | effort `none` | none of 37; median 375, the most 1,893; 23 passed, and the writer's only two real mistakes (sixteen scenes for one asked, an ending the plot does not have) |
| 2026-12-03 | the three-turn case, 20 runs | writer's cap at 16,384 | 1 answer of 41 thought for 85 seconds to the cap and wrote nothing |
| 2026-12-06 | the review on the book of 40 scenes, 10 runs | cap 16,384 | 3 whole at the first answer, 2 whole at a second, 4 cut, 1 failed. On Claude Sonnet 5.5: 5 whole of 10 |
| 2026-12-07 | plot gate, 30 runs | cap 8,192 | the outline's call at the cap in 3 runs of 30, two of them with no text; 29 runs passed, the retry hiding two |
| 2026-12-08 | plot gate, 30 runs | effort `low`, cap 8,192 | 30 passed; the most 5,229 tokens |
| 2026-12-08 | the review on the book of 40 scenes, 10 runs | effort `low`, cap 16,384 | 10 whole; 6,669 to 13,117 tokens, 35 to 68 seconds |
| 2026-12-08 | plot gate, 30 runs | default effort, writer's cap at 32,768 | 30 passed; of 60 writer calls, median 1,411 tokens, the most 12,737 (59 seconds), one over 8,192 |
| 2026-12-08 | the review on the book of 40 scenes, 10 runs | default effort, cap 65,536 | 10 whole; 11,781 to 48,233 tokens, 61 to 188 seconds |
| 2026-12-08 | plot gate on Claude Sonnet 5.5, 10 runs | cap 8,192 | the outline's call 648 to 1,347 tokens, 6 to 13 seconds; 8 passed, the two failures a chat turn that did not answer (not looked into) |

What they say together:

- **Two things happen, and a cap treats them alike.** A long thinking that ends: at 8,192 it is cut, with more room
  it answers (12,737 tokens, a good outline). A thinking that does not end: seen once in 41 calls at 16,384, not
  seen in 60 calls at 32,768. More room helps the first and makes the second longer.
- **Where it thinks longest**: `createScenes` on a plot that is only a premise, and the review of a long book.
  Writing or rewriting a scene, a sample, an outline on a complete plot: about a hundred calls with none cut.
- **A lower effort makes the answers whole and shorter to wait for.** What it does to their quality was not
  measured at `low`: the cases assert what Ink does, not how good the text is. At `none` the writer was worse.
- **Nothing measures the quality of what Ink writes.** Two ways were talked through and not built: a book with
  planted defects for the review (how many it finds, how many it invents), and pairs of texts read blind by the
  owner and by a stronger model for prose and outlines.

## What the owner decided, on 2026-12-08

- **The provider's defaults stay.** No `reasoning_effort` is sent, as decided on 2026-12-02, and no setting for it
  in the app: a lower effort risks the quality, and nothing measures quality.
- **The caps are ours, not the provider's**, and they were sized for a model that does not think: the writer's
  and the reviewer's go, and the provider's limit applies.
- **No timeout that ends a call.** A user may be willing to wait. While a call is long, Ink says so in the chat,
  one line at each interval, and reminds the user of Stop.
- **The review is split into checks** asked for one at a time ([pitch 36](../proposals-pitches/36-review-in-parts.md)),
  for the wait more than for the cut: a whole review at the default effort takes one to three minutes.

## What is built, on 2026-12-08

- **No cap of ours on a writer's or a reviewer's call** (`engine/sub-agent.ts`, `engine/writer.ts`). On the trial
  every call is capped at 65,536 tokens (`modules/model/trial.service.ts`): DeepSeek's own limit for a model that
  thinks, written as a figure of ours because the key is the owner's.
- **The lines Ink says while it waits** (`apps/web/src/lib/waiting.ts`, `ChatAgent.tsx`): after 30 seconds with no
  new text in the chat or in a scene, a line under the reply in progress, and another at every 30 seconds after.
  The first names Stop. The line is the browser's: it is not saved with the turn and the model never reads it. It
  goes when text arrives, when the turn ends and at Stop, and a screen reader hears it.
- Measured after it: plot gate 30 runs, 30 passed, 60 writer calls, the most 10,246 tokens and 57 seconds, none
  with no text (`20261208-plot-gate-nocap.json`). The review on the book of 40 scenes, 10 runs: only two were
  valid, both whole (14,567 and 15,731 tokens, 75 and 83 seconds); the other eight never reached the reviewer,
  DeepSeek refusing the calls ("Too many requests. Your current concurrency … exceeds your concurrency limit …
  based on your remaining balance"): the key was at 0.04 dollars. Not run again: the run at a cap of
  65,536 in the table above (10 whole of 10) is the same condition, DeepSeek's own limit being lower than the cap.

## On a key of the user's own

With no cap of ours, a thinking that does not end runs to the provider's limit. What one such call costs at the
most, by the prices read on 2026-12-08 (DeepSeek's page) and in Anthropic's table of 2026-11-03: DeepSeek V4.1
Flash, 64,000 tokens, 4 to 8 cents; Claude Haiku 5.5, 128,000 tokens, 6 cents; Claude Sonnet 5.5, 1.28 dollars;
Claude Fable 5.2, 5.12 dollars. Twice that when the engine asks once more. Never seen on Claude: in 10 runs the
writer on Sonnet 5.5 used 648 to 1,347 tokens. The owner's decision (2026-12-08): no cap and no setting. The
choice is the user's while it happens: Ink says it is slow every 30 seconds and Stop ends the call. The guide says
so ("A slow answer", under "What you should know"), and that the provider bills the thinking.

**What Stop saves is not documented.** Read on 2026-12-08: neither Anthropic's pages (streaming, errors, pricing,
thinking) nor DeepSeek's (pricing, chat completion, thinking mode, rate limit) say whether the model stops
generating when the client closes the connection, or what is billed for a call ended that way. What they do say:
Anthropic bills thinking as output tokens, the whole of it; DeepSeek bills input and output tokens and closes a
connection whose inference has not started after 10 minutes. So the guide does not promise that Stop ends the
bill. A way to know, not done: the key's balance before and after a call stopped half way (`GET /user/balance`
on DeepSeek), a few cents. Two of the writer's calls are not streamed (`ask` in `engine/writer.ts`): for those
the provider learns of a Stop only by the closed connection.

## What a low balance does

DeepSeek lowers the number of calls a key may have in flight as its balance goes down, and refuses the others
with that message. The user reads "the model did not answer". On the public instance this is what an almost empty
key would look like, before "Insufficient Balance": worth an alert on the balance (`GET /user/balance`), not built.

## Not built yet

- The caps that stay: the closing lines (2,048), a scene's summary (1,024). Nothing measured says they fail; they
  have the same shape of problem. The chat's step cap (4,096) went on 2026-12-15: DeepSeek's thinking and three
  tool calls filled it, the step was cut and none of the calls ran (issue #485).
- The review in parts.
- Any measure of quality.
