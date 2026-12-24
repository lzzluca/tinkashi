import { useEffect, useRef, useState, type ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import type { AgentStreamEvent, ChatTurn, TrialStatus } from "@ink/shared";
import { api, streamNDJSON } from "../lib/api";
import { messageOf } from "../lib/errorMessage";
import { useBookStore } from "../store/useBookStore";
import { useInkStore } from "../ink/store";
import { useUIStore } from "../store/useUIStore";
import type { ProposalState } from "@ink/shared";
import { bookTakes, failureLine, replyAfter, type ChatMessage, type TurnUsage } from "./agentEvents";
import { waitingLine } from "../lib/waiting";
import CopyReview from "./CopyReview";
import ProposalCard from "./ProposalCard";
import FeedbackLine from "./FeedbackLine";
import ExternalLink from "./ExternalLink";
import GuideLink from "./GuideLink";

/** 4958 → "5.0k", 160 → "160". */
function formatTokens(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

/** One line a user who pays for their own model can read at a glance. */
function describeUsage(u: TurnUsage): string {
  const fill = (100 * u.peakInputTokens) / u.contextTokens;
  const fillText = fill < 1 ? "<1%" : `${fill.toFixed(0)}%`;
  return `${formatTokens(u.inputTokens)} in · ${formatTokens(u.outputTokens)} out · ${fillText} of context`;
}

/** Keeps what the user did with a card on its turn; a failure is shown, the card keeps its state here. */
function persistDecision(turnId: string, bookId: string, proposalId: string, state: ProposalState): void {
  if (state === "pending") return;
  api
    .patch(`/agent/history/${turnId}/proposals/${encodeURIComponent(proposalId)}`, { bookId, state })
    .catch((err: unknown) => useUIStore.getState().showError(err));
}

/** A saved turn as the two messages the panel shows, the cards as they were left. */
function fromTurn(turn: ChatTurn): ChatMessage[] {
  const base = { turnId: turn.id, tools: [], proposals: [], truncated: false, usage: null, done: true, failed: false, review: null };
  return [
    { ...base, id: `${turn.id}:user`, role: "user", text: turn.message },
    {
      ...base,
      id: turn.id,
      role: "agent",
      text: turn.reply,
      tools: turn.tools,
      proposals: turn.proposals,
      truncated: turn.truncated,
      usage: turn.usage,
      review: turn.review,
    },
  ];
}

/** Where an address a reply links to leads: one of the app's own pages, a page of another site, or nothing a link is made of. */
function leadsTo(href: string | undefined): "app" | "elsewhere" | "nowhere" {
  if (!href) return "nowhere";
  try {
    const url = new URL(href, window.location.href);
    if (url.origin === window.location.origin) return "app";
    return url.protocol === "https:" || url.protocol === "http:" ? "elsewhere" : "nowhere";
  } catch {
    return "nowhere";
  }
}

/** The address Ink's own lines give Settings › Model (`SETTINGS` in the API's trial-budget.ts). */
const SETTINGS_MODEL = "#settings/model";

/** Settings › Model, opened in the app itself: the way to a key from where Ink asks for one. */
function SettingsModelLink({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => useUIStore.getState().openSettings("model")}
      className="cursor-pointer underline underline-offset-2"
    >
      {children}
    </button>
  );
}

/** The welcome's links: Settings › Model in the app, the guide in a new tab, as GuideLink does. */
const WELCOME_PARTS: Components = {
  a: ({ href, children }) =>
    href === SETTINGS_MODEL ? (
      <SettingsModelLink>{children}</SettingsModelLink>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        {children}
      </a>
    ),
};

/**
 * What a reply's markdown may become beyond text. A reply is a model's text,
 * and a model can be talked into writing anything by a text it read
 * (docs/codebase/prompt-injection.md). A link to one of the app's own pages
 * opens in a new tab; a link to another site asks first, in a dialog that
 * shows its whole address (`ExternalLink`), so that nothing of the book leaves
 * in an address the user clicks without reading; any other address is shown
 * as its text alone. No image is loaded at all: an image's
 * address is asked of its host as soon as it is shown.
 */
const REPLY_PARTS: Components = {
  a: ({ href, children }) => {
    if (href === SETTINGS_MODEL) return <SettingsModelLink>{children}</SettingsModelLink>;
    const to = leadsTo(href);
    if (to === "app") {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {children}
        </a>
      );
    }
    // The address as the browser will ask for it, so that the dialog shows the host of a link written without one.
    return to === "elsewhere" ? <ExternalLink href={new URL(href!, window.location.href).href}>{children}</ExternalLink> : <span>{children}</span>;
  },
  img: ({ alt }) => <span>{alt}</span>,
};

const TOOL_LABELS: Record<string, string> = {
  review: "Reviewing",
  readScene: "Reading a scene",
  readNotes: "Reading a note",
  readLore: "Remembering",
  save: "Saving to the book",
  // The three tools `save` took the place of: named in turns saved before it.
  saveInstruction: "Saving to the instructions",
  saveToCharacter: "Saving to a character",
  saveToNote: "Saving to a note",
  proposeChange: "Proposing a change",
  createScenes: "Outlining scenes",
  splitScene: "Splitting a scene",
  labelScene: "Label proposal",
  editScenes: "Writing",
  writePlot: "Writing the plot",
  moveScene: "Moving a scene",
  moveChapter: "Moving a chapter",
  setFramework: "Setting the framework",
};

// Tailwind's preflight resets lists and headings; restore them for agent replies.
const MARKDOWN_CLASSES =
  "text-sm text-[var(--ink)] [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1 [&_h1]:mb-2 [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:font-semibold [&_code]:rounded [&_code]:bg-[var(--surface)] [&_code]:px-1 [&_pre]:mb-2 [&_pre]:whitespace-pre-wrap [&_pre]:break-words";

interface ChatAgentProps {
  /** The account's trial, when it is on one: its first message opens an empty chat. */
  trial?: TrialStatus | null;
  /** Where the trial stands after a turn, as the turn's stream says it. */
  onTrial?: (trial: TrialStatus) => void;
}

export default function ChatAgent({ trial, onTrial }: ChatAgentProps = {}) {
  // One conversation per book, as the API keeps one history per book.
  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  // The timeline's Accept buttons are off while a turn runs.
  useEffect(() => {
    useUIStore.getState().setInkWriting(busy);
    return () => useUIStore.getState().setInkWriting(false);
  }, [busy]);
  // Clear asks once: the first click arms the button, the second clears.
  const [clearArmed, setClearArmed] = useState(false);
  // The saved chat could not be loaded: the panel says so instead of showing nothing.
  const [loadError, setLoadError] = useState<string | null>(null);
  // What a screen reader is told when a turn ends: that Ink has answered, or the error line.
  const [announcement, setAnnouncement] = useState("");
  // What Ink says while a turn shows no new text for long: gone with the next text, never saved.
  const [waiting, setWaiting] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const activeBookId = useBookStore((s) => s.activeBookId);
  const messages = activeBookId ? (threads[activeBookId] ?? []) : [];

  // The chat so far comes from the API, once per book while the panel is open;
  // a turn sent meanwhile stays after it.
  const loadedRef = useRef(new Set<string>());
  useEffect(() => {
    const bookId = activeBookId;
    setLoadError(null);
    if (!bookId || loadedRef.current.has(bookId)) return;
    loadedRef.current.add(bookId);
    api.get<ChatTurn[]>(`/agent/history?bookId=${bookId}`).then(
      (turns) =>
        setThreads((prev) => ({
          ...prev,
          [bookId]: [...turns.flatMap(fromTurn), ...(prev[bookId] ?? [])],
        })),
      (err: unknown) => {
        loadedRef.current.delete(bookId);
        setLoadError(messageOf(err));
      },
    );
  }, [activeBookId]);

  // The list follows what arrives while the user is at its end; one who scrolled up to read is left there.
  const listRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const atEndRef = useRef(true);
  const noteScroll = () => {
    const list = listRef.current;
    if (list) atEndRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
  };
  useEffect(() => {
    const list = listRef.current;
    if (list && atEndRef.current) list.scrollTop = list.scrollHeight;
  }, [messages]);

  // Stop a reply in progress when the book changes (or the panel unmounts).
  useEffect(() => () => controllerRef.current?.abort(), [activeBookId]);
  // The draft goes with the panel: Ink must not keep listening to a textarea that is gone.
  useEffect(() => () => useInkStore.getState().setSignals({ typing: false }), []);

  const canSend = !!activeBookId && !busy;

  /** Sends what is typed, or what a button of the app asks in the user's name; the draft is left alone then. */
  const send = async (asked?: string) => {
    if (!canSend) return;
    const text = (asked ?? input).trim();
    if (!text) return;
    // Sent from a button, the focus is on it, and the turn disables it: the field keeps it instead (#585).
    fieldRef.current?.focus();

    const bookId = activeBookId!;
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      turnId: null,
      role: "user",
      text,
      tools: [],
      proposals: [],
      truncated: false,
      usage: null,
      done: true,
      failed: false,
      review: null,
    };
    const agentMsg: ChatMessage = {
      id: crypto.randomUUID(),
      turnId: null,
      role: "agent",
      text: "",
      tools: [],
      proposals: [],
      truncated: false,
      usage: null,
      done: false,
      failed: false,
      review: null,
    };

    // An update that changes nothing (an event that is not the reply's) leaves the threads as they are.
    const updateAgentMsg = (update: (m: ChatMessage) => ChatMessage) =>
      setThreads((prev) => {
        const thread = prev[bookId] ?? [];
        const next = thread.map((m) => (m.id === agentMsg.id ? update(m) : m));
        return next.every((m, i) => m === thread[i]) ? prev : { ...prev, [bookId]: next };
      });

    atEndRef.current = true;
    setThreads((prev) => ({ ...prev, [bookId]: [...(prev[bookId] ?? []), userMsg, agentMsg] }));
    if (asked === undefined) setInput("");
    setBusy(true);
    setAnnouncement("");
    let failure: string | null = null;
    // Ink: a turn is open, nothing has arrived yet.
    const ink = useInkStore.getState().setSignals;
    ink({ typing: false, stream: "waiting", error: false });
    let textArrived = false;
    let lastText = Date.now();
    const textArrives = () => {
      lastText = Date.now();
      setWaiting(null);
      if (textArrived) return;
      textArrived = true;
      ink({ stream: "text" });
    };
    const quiet = setInterval(() => {
      const line = waitingLine((Date.now() - lastText) / 1000);
      setWaiting(line);
      if (line) setAnnouncement(line);
    }, 1000);

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    const append = (extra: string) => updateAgentMsg((m) => ({ ...m, text: m.text + extra }));

    try {
      for await (const evt of streamNDJSON<AgentStreamEvent>(
        "/agent/chat",
        { bookId, message: text },
        controller.signal,
      )) {
        if (evt.type === "text_delta" || evt.type === "scene_delta") textArrives();
        if (evt.type === "trial") onTrial?.(evt.trial);
        if (evt.type === "error") {
          ink({ error: true });
          failure = failureLine(evt.message);
        }
        updateAgentMsg((m) => {
          // The turn is saved now: cards decided while it streamed catch up.
          if (evt.type === "done") for (const p of m.proposals) persistDecision(evt.turnId, bookId, p.id, p.state);
          return replyAfter(m, evt);
        });
        bookTakes(bookId, evt);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        ink({ error: true });
        failure = failureLine(messageOf(err));
        append(`\n\n${failure}`);
      }
    } finally {
      clearInterval(quiet);
      setWaiting(null);
      updateAgentMsg((m) => ({ ...m, done: true, failed: failure !== null }));
      setBusy(false);
      // A turn the user stopped (or left with its book) announces nothing.
      if (!controller.signal.aborted) setAnnouncement(failure ?? "Ink has answered");
      ink({ stream: "none" });
    }
  };

  // A button elsewhere in the app asks Ink: sent as soon as a turn can start, once.
  const inkAsk = useUIStore((s) => s.inkAsk);
  useEffect(() => {
    if (!inkAsk || !canSend) return;
    useUIStore.getState().clearInkAsk();
    void send(inkAsk);
  }, [inkAsk, canSend]);

  // Stop is a request of its own: closing the connection alone would let the
  // turn run on (by design — a dropped tab must not lose the writer's work).
  const cancel = () => {
    if (activeBookId) void api.post("/agent/stop", { bookId: activeBookId }).catch(() => undefined);
    controllerRef.current?.abort();
    setBusy(false);
  };

  // The chat is forgotten on the server too: the next turn starts from nothing.
  const clear = async () => {
    if (!activeBookId || busy) return;
    if (!clearArmed) {
      setClearArmed(true);
      return;
    }
    setClearArmed(false);
    const bookId = activeBookId;
    try {
      await api.del(`/agent/history?bookId=${bookId}`);
      setThreads((prev) => ({ ...prev, [bookId]: [] }));
    } catch (err) {
      useUIStore.getState().showError(err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <section className="flex flex-col border-b border-[var(--hairline)]" style={{ height: "100%" }}>
      <div ref={listRef} onScroll={noteScroll} className="panel-prose flex-1 overflow-y-auto rounded-none px-3 py-3">
        {loadError && (
          <p className="mb-3 rounded-md border border-[var(--error)] px-3 py-2 text-xs leading-relaxed text-[var(--error)]">
            Couldn't load this conversation ({loadError}). Reload the page to try again.
          </p>
        )}
        {messages.length === 0 && !loadError && trial?.welcome && (
          <div className={MARKDOWN_CLASSES}>
            <Markdown components={WELCOME_PARTS}>
              {trial.welcome}
            </Markdown>
          </div>
        )}
        {messages.length === 0 && !loadError && !trial?.welcome && (
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            Ask me to outline the scenes your plot is still missing, to split a
            scene that holds too much, to write one, or to review the structure.
            What I write lands in the timeline as a proposal: nothing is part
            of the book until you accept it. New here? Read the{" "}
            <GuideLink className="underline">guide</GuideLink>.
          </p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className="mb-3">
            {msg.role === "user" ? (
              <p className="rounded-lg bg-[color-mix(in_srgb,var(--surface-peach)_25%,var(--canvas))] px-3 py-2 text-sm font-medium whitespace-pre-wrap break-words text-[var(--ink)]">
                {msg.text.trimStart()}
              </p>
            ) : (
              <>
                {msg.tools.map((name, i) => (
                  <p
                    key={i}
                    className="mb-2 inline-block rounded bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--ink-muted)]"
                  >
                    ⚙ {TOOL_LABELS[name] ?? name}
                  </p>
                ))}
                {msg.text && (
                  <div className={MARKDOWN_CLASSES}>
                    <Markdown components={REPLY_PARTS}>{msg.text}</Markdown>
                  </div>
                )}
                {msg.failed && (
                  <FeedbackLine text="If it keeps happening, tell us what you were doing:" className="mt-1" />
                )}
                {activeBookId &&
                  msg.proposals.map((p) => (
                    <ProposalCard
                      key={p.id}
                      proposal={p.proposal}
                      bookId={activeBookId}
                      state={p.state}
                      onState={(state) => {
                        if (msg.turnId) persistDecision(msg.turnId, activeBookId, p.id, state);
                        setThreads((prev) => ({
                          ...prev,
                          [activeBookId]: (prev[activeBookId] ?? []).map((m) =>
                            m.id === msg.id
                              ? {
                                  ...m,
                                  proposals: m.proposals.map((q) =>
                                    q.id === p.id ? { ...q, state } : q,
                                  ),
                                }
                              : m,
                          ),
                        }));
                      }}
                    />
                  ))}
                {msg.review && <CopyReview text={msg.review} />}
                {msg.truncated && (
                  <p className="mt-1 text-xs italic text-[var(--ink-muted)]">
                    The reply stops here: it reached the model's output limit. Ask to continue.
                  </p>
                )}
                {!msg.done && waiting && <p className="mt-1 text-sm italic text-[var(--ink-muted)]">{waiting}</p>}
                {!msg.done && (
                  <p className="animate-pulse text-xs text-[var(--ink-muted)]">
                    {msg.text ? "▌" : "thinking…"}
                  </p>
                )}
                {msg.usage && (
                  <p
                    className="mt-1 text-[11px] text-[var(--ink-muted)]"
                    title={`Sent ${msg.usage.inputTokens} tokens over the turn, received ${msg.usage.outputTokens}. Largest request ${msg.usage.peakInputTokens} of a ${msg.usage.contextTokens}-token window.`}
                  >
                    {describeUsage(msg.usage)}
                  </p>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* The reply itself is not a live region: it would be read word by word as it streams. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div className="shrink-0 border-t border-[var(--hairline)] p-3">
        <div className="flex gap-2">
          <textarea
            ref={fieldRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              useInkStore.getState().setSignals({ typing: e.target.value.trim().length > 0 });
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask Ink about your novel…"
            aria-label="Message to Ink"
            rows={2}
            // Read-only while Ink answers, not disabled: a disabled field loses the focus (#585).
            disabled={!activeBookId}
            readOnly={busy}
            className="field-sizing-content min-h-[calc(2lh+0.75rem+2px)] max-h-48 flex-1 resize-none rounded-md border border-[var(--hairline)] bg-[var(--field)] px-2 py-1.5 text-sm text-[var(--ink)] outline-none read-only:opacity-40 disabled:opacity-40"
          />
          <div className="flex flex-col gap-1">
            <button
              onClick={() => send()}
              disabled={!canSend || !input.trim()}
              className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-sm text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-40"
            >
              Send
            </button>
            {busy ? (
              <button
                onClick={cancel}
                className="rounded-md border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)]"
              >
                stop
              </button>
            ) : (
              messages.length > 0 && (
                <button
                  onClick={clear}
                  onBlur={() => setClearArmed(false)}
                  title="Forget this conversation, here and for Ink"
                  className="rounded-md border border-[var(--hairline)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface)]"
                >
                  {clearArmed ? "sure?" : "clear"}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
