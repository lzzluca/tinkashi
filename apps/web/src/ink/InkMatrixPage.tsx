/** /dev/ink: every state on every body, the tics and the transitions, drawn with the real components. Compare with the canvas at 100%.
 *  Inline styles on purpose: the same page is rendered to the canvas board by scripts/ink-board.tsx, where no stylesheet but ink.css is loaded. */
import type { CSSProperties, ReactNode } from "react";
import { INK_DRAWING_LINES, type InkDrawing } from "@ink/shared";
import { BODIES, DELIVERY, LADDER_WAITS, MOOD, renderCell, STATES, TICS, TRANSITIONS, type Body } from "./matrix";
import { Figure } from "./parts";

const BODY_LABEL: Record<Body, string> = { front: "Front, sitting", profile: "Profile, sitting", lying: "Lying" };
const MUTED = "#b59e8a";
const box: CSSProperties = { position: "relative", height: 200, borderRadius: 10, background: "rgba(32, 20, 15, 0.5)", overflow: "hidden" };
const panel: CSSProperties = { position: "absolute", left: 12, right: 12, top: 158, height: 60, borderRadius: "12px 12px 0 0", background: "rgba(32, 20, 15, 0.95)", border: "1px solid rgba(255, 214, 170, 0.08)" };
const title: CSSProperties = { margin: 0, fontSize: 12, fontWeight: 600 };
const caption: CSSProperties = { margin: 0, fontSize: 10.5, lineHeight: 1.45, color: MUTED };

/** A clip with its caption; `told` names the line of `INK_DRAWING_LINES` that describes it to Ink, shown under it so the two are checked together. */
function Cell({ name, kind, text, label, told, children }: { name: string; kind: string; text: string; label: string; told?: InkDrawing; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={box}>
        <div style={panel} />
        <div style={{ position: "absolute", left: "50%", top: 30, marginLeft: -95 }}>
          <Figure label={label}>{children}</Figure>
        </div>
      </div>
      <h2 style={title}>
        {name} <span style={{ fontWeight: 400, color: MUTED }}>· {kind}</span>
      </h2>
      <p style={caption}>{text}</p>
      {told && (
        <p style={{ ...caption, color: "#f2e6d8" }}>
          <b>Ink is told:</b> {INK_DRAWING_LINES[told]}
        </p>
      )}
    </section>
  );
}

function RowLabel({ name, sub }: { name: string; sub: string }) {
  return (
    <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "baseline", gap: 10, borderBottom: "1px solid rgba(255, 214, 170, 0.12)", paddingBottom: 6, marginTop: 6 }}>
      <h2 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{name}</h2>
      <span style={{ fontSize: 12, color: MUTED }}>{sub}</span>
    </div>
  );
}

export default function InkMatrixPage({ live }: { live?: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", boxSizing: "border-box", background: "#1d1411", padding: "28px 36px", fontFamily: "Inter, system-ui, sans-serif", fontSize: 13, color: "#f2e6d8" }}>
      <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Ink, the matrix</h1>
      <p style={{ margin: "5px 0 14px", maxWidth: 1500, color: MUTED }}>
        Every state on every body, drawn with the app's own components. One-shots loop here only so you can watch them.
      </p>
      {live}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, minmax(0, 1fr))", gap: 12 }}>
        {BODIES.map((body) => (
          <RowGroup key={body} body={body} />
        ))}
        <RowLabel name="Idle tics" sub="one-shots that interrupt Idle; never the same twice in a row" />
        {TICS.map((t, i) => (
          <Cell key={i} name={t.name} kind={t.body} text={t.caption} label={`${t.name}, ${t.body}`} told={t.name}>
            {t.render()}
          </Cell>
        ))}
        <RowLabel name="Transitions" sub="the only clips that change the body; they run only in Idle" />
        {TRANSITIONS.map((t) => (
          <Cell key={t.name} name={t.name} kind={`${t.from} → ${t.to}`} text={t.caption} label={t.name}>
            {t.render()}
          </Cell>
        ))}
        <RowLabel name="Reactions" sub="one-shots on an event, over whatever state is on" />
        {BODIES.map((body) => (
          <Cell key={body} name={DELIVERY.name} kind={body} text={DELIVERY.caption} label={`${DELIVERY.name}, ${body}`} told={DELIVERY.name}>
            {DELIVERY.render(body)}
          </Cell>
        ))}
      </div>
    </div>
  );
}

function RowGroup({ body }: { body: Body }) {
  const tics = TICS.filter((t) => t.body === body).map((t) => t.name.toLowerCase()).join(", ");
  const [lo, hi] = LADDER_WAITS[body];
  return (
    <>
      <RowLabel name={BODY_LABEL[body]} sub="the same nine states, the head is shared" />
      {STATES.map((state) => (
        <Cell key={state} name={state} kind={MOOD[state]} text={`Mood: ${MOOD[state]}.`} label={`${state}, ${BODY_LABEL[body].toLowerCase()}`} told={state}>
          {renderCell(body, state)}
        </Cell>
      ))}
      <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ ...box, padding: 14, boxSizing: "border-box", fontSize: 11, lineHeight: 1.5 }}>
          Tics: {tics}. Down one rung after {lo}–{hi} min.
          <br />
          <b>Ink is told:</b> {INK_DRAWING_LINES[body]}
        </div>
        <h2 style={title}>
          Tics and transitions <span style={{ fontWeight: 400, color: MUTED }}>· body only</span>
        </h2>
      </section>
    </>
  );
}
