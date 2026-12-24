/** A study: the Offering note at three sizes on the three bodies, at real size (104px on the panel). Rendered to the canvas by scripts/ink-board.ts. */
import type { CSSProperties } from "react";
import { Hands, LHead, LyingFigure, LYING_HEAD_DY, Note } from "./clips";
import { PANEL_HEIGHT, type Body } from "./matrix";
import { Figure, FrontBody, Head, SideBody } from "./parts";

const MUTED = "#b59e8a";
const SCALES = [1, 1.6, 2.2] as const;
const BODIES: readonly Body[] = ["front", "profile", "lying"];
const LABEL: Record<Body, string> = { front: "Front", profile: "Profile", lying: "Lying" };

function offering(body: Body, scale: number, uid: string) {
  const head = <Head eyeCls="fb blink glanceL" headCls="offerTilt" />;
  switch (body) {
    case "front":
      return (<><FrontBody />{head}<Note scale={scale} /><Hands cls="breatheHands" /></>);
    case "profile":
      return (<><SideBody uid={uid} tailCls="fb tailSway" />{head}<Note scale={scale} /></>);
    case "lying":
      return (<><LyingFigure uid={uid} /><LHead eyeCls="fb blink glanceL" headCls="offerTilt" dy={LYING_HEAD_DY} /><Note dy={LYING_HEAD_DY - 3} scale={scale} /></>);
  }
}

const box: CSSProperties = { position: "relative", height: 190, borderRadius: 10, background: "rgba(32, 20, 15, 0.5)", overflow: "hidden" };
const panel: CSSProperties = { position: "absolute", left: 12, right: 12, top: 120, bottom: 0, borderRadius: "14px 14px 0 0", background: "rgba(32, 20, 15, 0.6)", border: "1px solid #46332a" };

export default function InkOfferingPage() {
  const width = (PANEL_HEIGHT * 140) / 100;
  return (
    <div style={{ minHeight: "100%", boxSizing: "border-box", background: "#1d1411", padding: "28px 36px", fontFamily: "Inter, system-ui, sans-serif", fontSize: 13, color: "#f2e6d8", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Offering: the note at three sizes</h1>
        <p style={{ margin: 0, color: MUTED, maxWidth: 1100 }}>
          The note in the mouth as drawn (×1), then ×1.6 and ×2.2, on the three bodies, at the panel’s real size (104px). Judge at 100%: the note grows from the mouth down and sideways; past ×2 it covers the hands and the chin.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "120px repeat(3, 240px)", gap: 14, alignItems: "center" }}>
        <div />
        {BODIES.map((b) => (
          <h2 key={b} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{LABEL[b]}</h2>
        ))}
        {SCALES.map((scale) => (
          <RowOf key={scale} scale={scale} width={width} />
        ))}
      </div>
    </div>
  );
}

function RowOf({ scale, width }: { scale: number; width: number }) {
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <h2 style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>×{scale}</h2>
        <p style={{ margin: 0, fontSize: 10.5, lineHeight: 1.45, color: MUTED }}>{scale === 1 ? "as drawn" : `${Math.round(16 * scale)} × ${Math.round(7 * scale)} units`}</p>
      </div>
      {BODIES.map((body) => (
        <div key={body} style={box}>
          <div style={panel} />
          <div style={{ position: "absolute", left: "50%", top: 120 - PANEL_HEIGHT - 3, marginLeft: -width / 2 }}>
            <Figure label={`Offering, ${LABEL[body].toLowerCase()}, note ×${scale}`} width={width} height={PANEL_HEIGHT}>
              {offering(body, scale, `o${body}${String(scale).replace(".", "")}`)}
            </Figure>
          </div>
        </div>
      ))}
    </>
  );
}
