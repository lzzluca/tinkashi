/** Ink's store: the signals the app sets, the player the clock advances. Only the clock touches the player. */
import { create } from "zustand";
import { bodyOf, deriveState, initialPlayer, NO_SIGNALS, onPoke, tick, type Player, type Signals } from "./player";

interface InkStore {
  signals: Signals;
  player: Player;
  now: number;
  /** Shrinks the ladder's minutes (dev: 1/6 makes a minute ten seconds); the tics keep their real pace. */
  scale: number;
  setSignals: (patch: Partial<Signals>) => void;
  poke: () => void;
  setScale: (scale: number) => void;
  advance: (now: number) => void;
}

const rng = Math.random;

export const useInkStore = create<InkStore>((set, get) => ({
  signals: NO_SIGNALS,
  player: initialPlayer(Date.now(), rng),
  now: Date.now(),
  scale: 1,
  setSignals: (patch) => set((s) => ({ signals: { ...s.signals, ...patch } })),
  poke: () => set((s) => ({ player: onPoke(s.player, Date.now(), rng, s.scale) })),
  setScale: (scale) => set({ scale, player: initialPlayer(Date.now(), rng, scale) }),
  advance: (now) => {
    const { signals, player, scale } = get();
    set({ now, player: tick(signals, player, now, rng, scale) });
  },
}));

export const selectInk = (s: InkStore) => ({ body: bodyOf(s.player), state: deriveState(s.signals, s.player, s.now), playing: s.player.playing });

const TICK_MS = 250;

/** Runs the clock while the tab is visible; returns a stop function. */
export function startInkClock(): () => void {
  let timer: ReturnType<typeof setInterval> | null = null;
  const run = () => {
    if (timer !== null) return;
    timer = setInterval(() => useInkStore.getState().advance(Date.now()), TICK_MS);
  };
  const halt = () => {
    if (timer === null) return;
    clearInterval(timer);
    timer = null;
  };
  const onVisibility = () => (document.hidden ? halt() : run());
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    halt();
  };
}
