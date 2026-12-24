/** Ink on the panel: the figure the player drives, the status for screen readers, the poke. One instance per place it sits. */
import { useEffect } from "react";
import { useShallow } from "zustand/shallow";
import { useNovelStore } from "../store/useNovelStore";
import { useUIStore } from "../store/useUIStore";
import { Ink } from "./Ink";
import { PANEL_HEIGHT, RAIL_HEIGHT, RAIL_LIFT, RAIL_OFFSET, type InkState } from "./matrix";
import { selectInk, startInkClock, useInkStore } from "./store";

const STATUS: Record<InkState, string> = {
  Idle: "Ink is here.",
  Asleep: "Ink is asleep.",
  Wake: "Ink wakes up.",
  Listening: "Ink is listening.",
  Thinking: "Ink is thinking.",
  Writing: "Ink is writing.",
  Error: "The last call failed.",
  Poked: "Ink jumps.",
};

export { PANEL_HEIGHT };

export default function InkStage({ rail = false }: { rail?: boolean }) {
  const { body, state, playing } = useInkStore(useShallow(selectInk));
  const poke = useInkStore((s) => s.poke);
  const setSignals = useInkStore((s) => s.setSignals);
  const proposals = useNovelStore((s) => s.scenes.filter((scene) => scene.status === "proposed").length);
  const uiError = useUIStore((s) => s.error);
  const toggleRightSidebar = useUIStore((s) => s.toggleRightSidebar);

  useEffect(() => startInkClock(), []);
  useEffect(() => setSignals({ proposals }), [proposals, setSignals]);
  useEffect(() => setSignals({ error: uiError !== null }), [uiError, setSignals]);

  const height = rail ? RAIL_HEIGHT : PANEL_HEIGHT;
  const width = (height * 140) / 100;
  const onPoke = () => {
    poke();
    if (rail) toggleRightSidebar();
  };
  return (
    <div className="pointer-events-none absolute left-1/2" style={{ top: -RAIL_LIFT, marginLeft: -width / 2, width, height }}>
      <button
        type="button"
        onClick={onPoke}
        aria-label={rail ? "Open Ink" : "Poke Ink"}
        className="pointer-events-auto block cursor-pointer border-0 bg-transparent p-0"
        style={{ width, height }}
      >
        <Ink body={body} state={state} playing={playing} height={height} offsetX={rail ? RAIL_OFFSET[body] : 0} />
      </button>
      <span className="sr-only" role="status">
        {playing?.kind === "reaction" ? "Ink has a proposal for you in the timeline." : STATUS[state]}
      </span>
    </div>
  );
}
