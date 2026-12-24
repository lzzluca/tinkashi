/** A study: Offering as a one-shot, "Delivery", on the three bodies, at real size and enlarged. Rendered to the canvas by scripts/ink-board.ts. */
import type { CSSProperties } from "react";
import { PANEL_HEIGHT, renderDelivery, type Body } from "./matrix";
import { Figure } from "./parts";

const MUTED = "#b59e8a";
const BODIES: readonly Body[] = ["front", "profile", "lying"];
const LABEL: Record<Body, string> = { front: "Front", profile: "Profile", lying: "Lying" };

const box: CSSProperties = { position: "relative", borderRadius: 10, background: "rgba(32, 20, 15, 0.5)", overflow: "hidden" };
const panel: CSSProperties = { position: "absolute", left: 12, right: 12, bottom: 0, borderRadius: "14px 14px 0 0", background: "rgba(32, 20, 15, 0.6)", border: "1px solid #46332a" };

function Cell({ body, height, boxHeight }: { body: Body; height: number; boxHeight: number }) {
  const width = (height * 140) / 100;
  const panelTop = boxHeight - 70;
  return (
    <div style={{ ...box, height: boxHeight }}>
      <div style={{ ...panel, top: panelTop }} />
      <div style={{ position: "absolute", left: "50%", top: panelTop - height - 3, marginLeft: -width / 2 }}>
        <Figure label={`Delivery, ${LABEL[body].toLowerCase()}`} width={width} height={height}>
          {renderDelivery(body, `d${body}${height}`)}
        </Figure>
      </div>
    </div>
  );
}

export default function InkDeliveryPage() {
  return (
    <div style={{ minHeight: "100%", boxSizing: "border-box", background: "#1d1411", padding: "28px 36px", fontFamily: "Inter, system-ui, sans-serif", fontSize: 13, color: "#f2e6d8", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Delivery: Offering as a one-shot</h1>
        <p style={{ margin: 0, color: MUTED, maxWidth: 1100 }}>
          Six seconds, once per turn that made a proposal, then Idle. Ink thinks of a card (the bubble); the card grows out of the bubble until it can be read, folds into a paper plane (a crossfade), flies off to the left, where the timeline is, the eyes following; the content face at the end. Top row at the panel’s real size (104px), bottom row enlarged. Press Play; it loops here only so you can watch it.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 300px)", gap: 14 }}>
        {BODIES.map((b) => (
          <h2 key={b} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{LABEL[b]}</h2>
        ))}
        {BODIES.map((b) => (
          <Cell key={`r${b}`} body={b} height={PANEL_HEIGHT} boxHeight={200} />
        ))}
        {BODIES.map((b) => (
          <Cell key={`b${b}`} body={b} height={190} boxHeight={290} />
        ))}
      </div>
    </div>
  );
}
