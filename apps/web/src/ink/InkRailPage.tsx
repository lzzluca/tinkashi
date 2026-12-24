/** The closed rail at real size: Ink at RAIL_HEIGHT on the 28px rail with the offsets of InkStage, 1:1 with the app.
 *  Inline styles on purpose: rendered to the canvas board "Ink on the closed rail, at real size" by scripts/ink-board.ts. */
import type { CSSProperties } from "react";
import { PANEL_HEIGHT, RAIL_HEIGHT, RAIL_LIFT, RAIL_OFFSET, renderCell, renderDelivery, type Body, type InkState } from "./matrix";
import { Figure } from "./parts";

const MUTED = "#b59e8a";
const CELLS: ReadonlyArray<{ body: Body; state: InkState | "Delivery"; kind: string; text: string }> = [
  { body: "front", state: "Idle", kind: "the rail's own body", text: "Head and hands over the rail; the hind paws and the tail spill over the sides." },
  { body: "front", state: "Asleep", kind: "the nap", text: "Eyes shut, head lower, bubbles." },
  { body: "profile", state: "Idle", kind: `shifted ${RAIL_OFFSET.profile}`, text: "The weight over the rail: the head left of centre, the rump right." },
  { body: "lying", state: "Idle", kind: `shifted ${RAIL_OFFSET.lying}`, text: "The loaf, its weight over the rail." },
  { body: "front", state: "Writing", kind: "a state on the rail", text: "The drop and its drops at this size: are they readable?" },
  { body: "front", state: "Delivery", kind: "a reaction on the rail", text: "The card and the plane at this size; the plane leaves through the rail's edge." },
  { body: "front", state: "Error", kind: "a state on the rail", text: "The teardrop." },
];

/** The app's closed rail: a 28px panel column, Ink perched on its top edge. */
const rail: CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  top: PANEL_HEIGHT,
  bottom: 0,
  boxSizing: "border-box",
  borderRadius: 14,
  border: "1px solid #46332a",
  background: "rgba(32, 20, 15, 0.6)",
  color: MUTED,
  display: "flex",
  justifyContent: "center",
  paddingTop: 12,
  fontSize: 14,
  writingMode: "vertical-rl",
};

function RailCell({ body, state, kind, text }: (typeof CELLS)[number]) {
  const width = (RAIL_HEIGHT * 140) / 100;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", width: 150 }}>
      <div style={{ position: "relative", width: 28, height: 300, marginTop: 30 }}>
        <div style={{ position: "absolute", left: "50%", top: -RAIL_LIFT, marginLeft: -width / 2, width, height: RAIL_HEIGHT }}>
          <Figure label={`${state}, ${body}, on the closed rail`} width={width} height={RAIL_HEIGHT}>
            <g transform={`translate(${RAIL_OFFSET[body]} 0)`}>{state === "Delivery" ? renderDelivery(body, `r${body}`) : renderCell(body, state)}</g>
          </Figure>
        </div>
        <div style={rail}>Ink · 1 proposal</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3, width: 150 }}>
        <h2 style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>
          {state} <span style={{ fontWeight: 400, color: MUTED }}>· {body}, {kind}</span>
        </h2>
        <p style={{ margin: 0, fontSize: 10.5, lineHeight: 1.45, color: MUTED }}>{text}</p>
      </div>
    </section>
  );
}

export default function InkRailPage() {
  return (
    <div style={{ minHeight: "100%", boxSizing: "border-box", background: "#1d1411", padding: "28px 36px", fontFamily: "Inter, system-ui, sans-serif", fontSize: 13, color: "#f2e6d8", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Ink on the closed rail, at real size</h1>
        <p style={{ margin: 0, color: MUTED, maxWidth: 1100 }}>
          The closed Ink rail is 28px wide; Ink sits on its top edge at {RAIL_HEIGHT}px, the feet {RAIL_LIFT}px above the edge, the profile and the loaf shifted so their weight is over the rail. Drawn with the app's own components, 1:1 with the app: judge at 100%. Press Play if the canvas shows them still.
        </p>
      </div>
      <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
        {CELLS.map((c) => (
          <RailCell key={`${c.body}:${c.state}`} {...c} />
        ))}
      </div>
    </div>
  );
}
