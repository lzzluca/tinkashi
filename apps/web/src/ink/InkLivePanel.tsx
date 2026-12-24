/** The live panel of /dev/ink: Ink driven by the player, the signals forced by hand, the clock sped up. */
import { useEffect } from "react";
import { useShallow } from "zustand/shallow";
import { Ink } from "./Ink";
import { selectInk, startInkClock, useInkStore } from "./store";

const btn = (on: boolean) => ({
  padding: "4px 10px",
  borderRadius: 6,
  border: "1px solid rgba(255,214,170,0.2)",
  background: on ? "#e0733a" : "rgba(32,20,15,0.6)",
  color: on ? "#1d1411" : "#f2e6d8",
  cursor: "pointer",
  font: "inherit",
});

export default function InkLivePanel() {
  const { body, state, playing } = useInkStore(useShallow(selectInk));
  const signals = useInkStore((s) => s.signals);
  const player = useInkStore((s) => s.player);
  const now = useInkStore((s) => s.now);
  const scale = useInkStore((s) => s.scale);
  const { setSignals, poke, setScale } = useInkStore.getState();
  useEffect(() => startInkClock(), []);
  const left = Number.isFinite(player.ladder.downAt) ? Math.max(0, Math.round((player.ladder.downAt - now) / 1000)) : null;
  return (
    <section style={{ display: "flex", gap: 24, alignItems: "flex-start", marginBottom: 24, padding: 16, borderRadius: 12, background: "rgba(32,20,15,0.5)" }}>
      <div style={{ position: "relative", width: 300, height: 220, flexShrink: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 108, bottom: 0, borderRadius: "14px 14px 0 0", background: "rgba(32,20,15,0.95)", border: "1px solid rgba(255,214,170,0.08)" }} />
        <div style={{ position: "absolute", left: "50%", top: 8, marginLeft: -73 }}>
          <Ink body={body} state={state} playing={playing} height={104} />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12 }}>
        <div>
          <b>{state}</b> on <b>{body}</b>
          {playing ? ` · ${playing.kind}: ${playing.kind === "tic" ? playing.tic.name : playing.kind === "reaction" ? playing.reaction.name : playing.transition.name}` : ""}
          {" · "}rung {player.ladder.rung}{player.ladder.asleep ? ", asleep" : ""}{player.ladder.wantsUp ? ", wants up" : ""}
          {left !== null ? ` · down in ${left}s` : ""}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" style={btn(signals.typing)} onClick={() => setSignals({ typing: !signals.typing })}>typing</button>
          <button type="button" style={btn(signals.stream === "waiting")} onClick={() => setSignals({ stream: signals.stream === "waiting" ? "none" : "waiting" })}>thinking</button>
          <button type="button" style={btn(signals.stream === "text")} onClick={() => setSignals({ stream: signals.stream === "text" ? "none" : "text" })}>writing</button>
          <button type="button" style={btn(signals.proposals > 0)} onClick={() => setSignals({ proposals: signals.proposals > 0 ? 0 : 1 })}>a proposal waits</button>
          <button type="button" style={btn(signals.error)} onClick={() => setSignals({ error: !signals.error })}>error</button>
          <button type="button" style={btn(false)} onClick={poke}>poke</button>
        </div>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          clock
          <select value={scale} onChange={(e) => setScale(Number(e.target.value))} style={{ font: "inherit" }}>
            <option value={1}>real (minutes)</option>
            <option value={1 / 6}>fast (a minute is ten seconds)</option>
          </select>
        </label>
        <p style={{ margin: 0, color: "#b59e8a", maxWidth: 520 }}>
          Signals are forced here; in the app they come from the chat field, the stream and the timeline. Tics and transitions run only in Idle; with the fast clock the ladder goes down in seconds.
        </p>
      </div>
    </section>
  );
}
