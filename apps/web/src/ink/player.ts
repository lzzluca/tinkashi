/** Ink's player: pure functions from the app's signals to what Ink does. No DOM, no timers: `now` and `rng` come in.
 *  The rules are in docs/proposals-pitches/28-vibe.md ("States, bodies and the matrix") and docs/proposals-design-docs/28-vibe.md ("Rules for the implementation"). */
import { BODIES, DELIVERY, LADDER_WAITS, TICS, TRANSITIONS, type Body, type InkState, type Reaction, type Tic, type Transition } from "./matrix";

/** What the app knows, at any moment. */
export interface Signals {
  /** The user is typing in the chat field. */
  typing: boolean;
  /** A turn is open: "waiting" until the first text arrives, "text" while it streams. */
  stream: "none" | "waiting" | "text";
  /** Proposed scenes in the timeline; more at the end of a turn than at its start means Delivery. */
  proposals: number;
  /** The last call failed and the error is still shown. */
  error: boolean;
}

export const NO_SIGNALS: Signals = { typing: false, stream: "none", proposals: 0, error: false };

/** The body changes only in Idle, one rung at a time: front ⇄ profile ⇄ lying, asleep at the bottom. */
export interface Ladder {
  rung: number;
  asleep: boolean;
  /** When the next step down is due (ms). */
  downAt: number;
  /** Activity happened: climb one rung at the next tic opportunity. */
  wantsUp: boolean;
}

export interface Player {
  ladder: Ladder;
  /** Poked: the jump plays once, then the previous state returns. */
  pokedUntil: number;
  /** Wake: eyes open on the first input after Asleep, ≤ 0.5s. */
  wakeUntil: number;
  /** The one-shot in progress, if any. A reaction plays over whatever state is on. */
  playing:
    | { kind: "tic"; tic: Tic; until: number }
    | { kind: "transition"; transition: Transition; until: number }
    | { kind: "reaction"; reaction: Reaction; until: number }
    | null;
  /** The proposals when the open turn began; null between turns. */
  turnProposals: number | null;
  /** When the next tic may fire (ms). */
  ticAt: number;
  lastTic: string | null;
}

export type Rng = () => number;

export const POKE_MS = 1200;
export const WAKE_MS = 500;
/** Seconds between tics, drawn at random. */
export const TIC_EVERY_S: readonly [number, number] = [8, 20];
/** Sitting in profile, when the wait is over, this often Ink naps where it is instead of lying down. */
export const NAP_CHANCE = 1 / 6;

const between = (rng: Rng, [lo, hi]: readonly [number, number]) => lo + rng() * (hi - lo);
const minutes = (m: number) => m * 60_000;

export function nextDownAt(now: number, rng: Rng, rung: number, scale = 1): number {
  const body = BODIES[rung] ?? BODIES[BODIES.length - 1]!;
  return now + minutes(between(rng, LADDER_WAITS[body])) * scale;
}

export function initialPlayer(now: number, rng: Rng, scale = 1): Player {
  return {
    ladder: { rung: 0, asleep: false, downAt: nextDownAt(now, rng, 0, scale), wantsUp: false },
    pokedUntil: 0,
    wakeUntil: 0,
    playing: null,
    ticAt: now + between(rng, TIC_EVERY_S) * 1000,
    lastTic: null,
    turnProposals: null,
  };
}

export const bodyOf = (p: Player): Body => BODIES[p.ladder.rung] ?? "front";

/** The state Ink shows, by precedence: Poked > Error > Writing > Thinking > Listening > Asleep > Idle, with Wake on the way out of sleep.
 *  A proposal holds no state: it is a reaction (Delivery) at the end of the turn that made it. */
export function deriveState(s: Signals, p: Player, now: number): InkState {
  if (now < p.pokedUntil) return "Poked";
  if (now < p.wakeUntil) return "Wake";
  if (s.error) return "Error";
  if (s.stream === "text") return "Writing";
  if (s.stream === "waiting") return "Thinking";
  if (s.typing) return "Listening";
  if (p.ladder.asleep) return "Asleep";
  return "Idle";
}

const isActive = (s: Signals) => s.typing || s.stream !== "none" || s.error;

/** Any input: wake if asleep, and ask to climb. */
export function onActivity(p: Player, now: number, rng: Rng, scale = 1): Player {
  const wake = p.ladder.asleep;
  return {
    ...p,
    wakeUntil: wake ? now + WAKE_MS : p.wakeUntil,
    ladder: {
      ...p.ladder,
      asleep: false,
      wantsUp: p.ladder.rung > 0 || p.ladder.wantsUp,
      downAt: wake ? nextDownAt(now, rng, p.ladder.rung, scale) : p.ladder.downAt,
    },
  };
}

export function onPoke(p: Player, now: number, rng: Rng, scale = 1): Player {
  return { ...onActivity(p, now, rng, scale), pokedUntil: now + POKE_MS, playing: null };
}

/** Weighted pick: head tics are light and frequent, grooming and the ball are rarer. */
const pickTic = (body: Body, last: string | null, rng: Rng): Tic | null => {
  const pool = TICS.filter((t) => t.body === body && `${t.name}/${t.body}` !== last);
  const total = pool.reduce((sum, t) => sum + t.weight, 0);
  if (total === 0) return null;
  let r = rng() * total;
  for (const t of pool) {
    r -= t.weight;
    if (r < 0) return t;
  }
  return pool.at(-1) ?? null;
};

const transitionBetween = (from: Body, to: Body): Transition | undefined => TRANSITIONS.find((t) => t.from === from && t.to === to);

/** One tick of the clock. Tics and transitions happen only in Idle; the ladder moves only here. `scale` shrinks the minutes for a dev page. */
export function tick(s: Signals, p: Player, now: number, rng: Rng, scale = 1): Player {
  let next = p;
  if (next.playing && now >= next.playing.until) {
    const done = next.playing;
    next = { ...next, playing: null, ticAt: now + between(rng, TIC_EVERY_S) * 1000 };
    if (done.kind === "transition") {
      const to = BODIES.indexOf(done.transition.to);
      next = { ...next, ladder: { ...next.ladder, rung: to, downAt: nextDownAt(now, rng, to, scale) } };
    }
  }
  // A turn opens: remember the proposals. It closes: more of them, and no error, is Delivery, once.
  if (s.stream !== "none" && next.turnProposals === null) next = { ...next, turnProposals: s.proposals };
  else if (s.stream === "none" && next.turnProposals !== null) {
    const delivered = !s.error && s.proposals > next.turnProposals;
    next = {
      ...next,
      turnProposals: null,
      playing: delivered ? { kind: "reaction", reaction: DELIVERY, until: now + DELIVERY.duration * 1000 } : next.playing,
    };
  }
  if (isActive(s)) {
    if (next.ladder.asleep || next.ladder.rung > 0 || !next.ladder.wantsUp) next = onActivity(next, now, rng, scale);
    // activity keeps the ladder from going down
    return { ...next, ladder: { ...next.ladder, downAt: Math.max(next.ladder.downAt, nextDownAt(now, rng, next.ladder.rung, scale)) } };
  }
  const idle = deriveState(s, next, now) === "Idle";
  if (!idle || next.playing) return next;
  const body = bodyOf(next);
  if (next.ladder.wantsUp && next.ladder.rung > 0 && now >= next.ticAt) {
    const t = transitionBetween(body, BODIES[next.ladder.rung - 1]!);
    if (t) return { ...next, ladder: { ...next.ladder, wantsUp: next.ladder.rung - 1 > 0 }, playing: { kind: "transition", transition: t, until: now + t.cut * 1000 } };
  }
  if (now >= next.ladder.downAt) {
    const nap = body === "profile" && rng() < NAP_CHANCE;
    if (nap || next.ladder.rung >= BODIES.length - 1) {
      return { ...next, ladder: { ...next.ladder, asleep: true, downAt: Number.POSITIVE_INFINITY } };
    }
    const t = transitionBetween(body, BODIES[next.ladder.rung + 1]!);
    if (t) return { ...next, ladder: { ...next.ladder, wantsUp: false }, playing: { kind: "transition", transition: t, until: now + t.cut * 1000 } };
  }
  if (now >= next.ticAt) {
    const tic = pickTic(body, next.lastTic, rng);
    if (tic) return { ...next, lastTic: `${tic.name}/${tic.body}`, playing: { kind: "tic", tic, until: now + tic.duration * 1000 } };
    return { ...next, ticAt: now + between(rng, TIC_EVERY_S) * 1000 };
  }
  return next;
}
