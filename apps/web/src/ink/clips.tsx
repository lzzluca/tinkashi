/** The clips of Ink: faces, extra props, the lying body, the tics' limbs. Ported from the Python generators removed on 2026-11-01 (docs/product/ink-drawings.md). */
import type { ReactNode } from "react";
import { CREAM, EDGE, FAR, INK, PINK } from "./colors";
import { Hand, Head, SideFoot, TailShade, type HeadProps } from "./parts";

/** The front hands, drawn after the head so the chin never covers them. */
export function Hands({ cls = "" }: { cls?: string }) {
  return (
    <g className={cls}>
      <Hand cx={51} />
      <Hand cx={69} />
    </g>
  );
}

export function Ball({ cx, cy, cls }: { cx: number; cy: number; cls: string }) {
  return (
    <g className={cls}>
      <circle cx={cx} cy={cy} r="6" fill="#e0733a" />
      <path
        d={`M${cx - 5.5} ${cy - 2} Q${cx} ${cy - 6} ${cx + 5.5} ${cy - 2} M${cx - 5.5} ${cy + 2} Q${cx} ${cy + 6} ${cx + 5.5} ${cy + 2} M${cx - 3} ${cy - 5.5} Q${cx} ${cy} ${cx + 3} ${cy + 5.5}`}
        fill="none"
        stroke="#f2a06a"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Bubble({ dots = true }: { dots?: boolean }) {
  return (
    <g transform="translate(90 4)">
      <rect x="0" y="0" width="40" height="22" rx="11" fill="#f2e6d8" />
      <circle cx="2" cy="25" r="2.6" fill="#f2e6d8" />
      {dots && (
        <>
          <circle className="dot" cx="12" cy="11" r="2.2" fill={INK} />
          <circle className="dot" cx="20" cy="11" r="2.2" fill={INK} />
          <circle className="dot" cx="28" cy="11" r="2.2" fill={INK} />
        </>
      )}
    </g>
  );
}

/** The happy eyes drawn over an open-eyed head, for clips that end on the content face (opacity by class). */
export function HappyEyes({ cls, dy = 0 }: { cls: string; dy?: number }) {
  return <path className={cls} transform={`translate(0 ${dy})`} d="M41 53 Q48 47 55 53 M65 53 Q72 47 79 53" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />;
}

/**
 * Offering as a one-shot (5s): a card in a thought bubble, out in front of the muzzle and bigger, folded into a paper
 * plane (a crossfade), flown off to the left where the timeline is, the eyes following; the content face at the end.
 * The head goes beside it with `eyeCls="dlvEyes"` and a `HappyEyes cls="dlvHappy"` after it.
 */
export function Delivery({ dy = 0 }: { dy?: number }) {
  return (
    <g transform={`translate(0 ${dy})`}>
      <g className="dlvBubble"><Bubble dots={false} /></g>
      <g className="dlvCard">
        <rect x="-8" y="-3.5" width="16" height="7" rx="1.2" fill="#f2e6d8" stroke={EDGE} strokeWidth="0.8" />
        <path d="M-5 -1 L3 -1 M-5 1.2 L0 1.2" fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
      </g>
      <g className="dlvPlane">
        <path d="M-9 0 L9 -5 L2 1 Z" fill="#f2e6d8" stroke={EDGE} strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M-9 0 L2 1 L1 5 Z" fill="#e6d8c8" stroke={EDGE} strokeWidth="0.8" strokeLinejoin="round" />
      </g>
    </g>
  );
}

export function Zzz({ dy = 0 }: { dy?: number }) {
  return (
    <g transform={`translate(0 ${dy})`}>
      <circle className="z" cx="98" cy="40" r="2" fill="#f2e6d8" />
      <circle className="z" cx="100" cy="38" r="3" fill="#f2e6d8" />
      <circle className="z" cx="102" cy="36" r="4" fill="#f2e6d8" />
    </g>
  );
}

/** The ink drop at work: it pulses and sheds three small drops (drawn outside the head, so the nod keeps its origin). */
export function WritingHead({ dy = 0, lying = false }: { dy?: number; lying?: boolean }) {
  return (
    <>
      <Head headCls="fb nod" eyeShift={[0, 1.5]} dy={dy} dropCls="drop" chinEdge={lying} />
      <g transform={`translate(0 ${dy})`}>
        <circle className="dripA" cx="60" cy="23" r="2.7" fill={INK} stroke="#f2e6d8" strokeWidth="0.8" />
        <circle className="dripB" cx="64" cy="24" r="2" fill={INK} stroke="#f2e6d8" strokeWidth="0.8" />
        <circle className="dripC" cx="56" cy="24" r="2.3" fill={INK} stroke="#f2e6d8" strokeWidth="0.8" />
      </g>
    </>
  );
}

export function ErrorHead({ dy = 0, lying = false }: { dy?: number; lying?: boolean }) {
  return <Head eyes="pained" mouth="wobble" tear earRot={48} earDy={5} headCls="shake" dy={dy} chinEdge={lying} />;
}

/** The note held in the mouth (Offering); `scale` grows it from the mouth down and sideways. */
export function Note({ dy = 0, scale = 1 }: { dy?: number; scale?: number }) {
  return (
    <g transform={`translate(0 ${dy})`}>
      <g className="note" transform={`rotate(-8 60 72) translate(60 68.5) scale(${scale}) translate(-60 -68.5)`}>
        <rect x="52" y="68.5" width="16" height="7" rx="1.2" fill="#f2e6d8" stroke={EDGE} strokeWidth="0.8" />
        <path d="M55 71 L63 71 M55 73.2 L60 73.2" fill="none" stroke={INK} strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
      </g>
    </g>
  );
}

/** The marks that flash on a poke. */
export function Marks({ dy = 0 }: { dy?: number }) {
  return <path className="marks" transform={`translate(0 ${dy})`} d="M60 4 L60 14 M46 8 L50 16 M74 8 L70 16" stroke="#f0b35a" strokeWidth="2.4" strokeLinecap="round" />;
}

/** The Listening face: ears straight up, eyes wide and down to the field; both ears twitch together now and then. */
export function ListeningHead({ dy = 0, lying = false }: { dy?: number; lying?: boolean }) {
  return <Head earRot={4} eyes="wide" eyeShift={[0, 2]} dy={dy} chinEdge={lying} earCls={["earL", "earR"]} />;
}

/** The ear-twitch tic: the neutral face, only the left ear flicks, once. */
export function TwitchHead({ dy = 0, lying = false }: { dy?: number; lying?: boolean }) {
  return <Head dy={dy} chinEdge={lying} earCls={["earTic", ""]} />;
}

export function LookHead({ dy = 0, lying = false }: { dy?: number; lying?: boolean }) {
  return <Head eyeCls="fb blink lookaround2" dy={dy} chinEdge={lying} />;
}

/** Eyes opening, no stretch: the Wake face alone (two heads, the closed one fading out). */
export function WakeEyes({ dy = 0, headCls = "", lying = false }: { dy?: number; headCls?: string; lying?: boolean }) {
  return (
    <>
      <Head eyes="closed" closedCls="wakeClosed" headCls={headCls} dy={dy} chinEdge={lying} />
      <g className="wakeOpen">
        <Head eyeCls="fb squintWake" headCls={headCls} dy={dy} chinEdge={lying} />
      </g>
    </>
  );
}

/** The head for the lying body: a faint beige edge along its lower-right arc, so it does not melt into the loaf. */
export function LHead(props: HeadProps) {
  return <Head {...props} chinEdge />;
}

/** The near front leg in two segments: the upper swings out from the shoulder, the lower folds up to the mouth. */
export function GroomLeg() {
  return (
    <g transform="translate(2 2)">
      <g className="groomUpper">
        <g className="groomLower">
          <rect x="44" y="84" width="11" height="12" rx="5.5" fill={CREAM} stroke={EDGE} strokeWidth="0.8" />
          <SideFoot cx={49.5} cy={95} rx={7} ry={3.5} />
        </g>
        <rect x="44" y="74" width="11" height="14" rx="5.5" fill={CREAM} />
      </g>
    </g>
  );
}

/** A stretched front leg, lying: open towards the body, a round paw with two toe beans at the tip. */
export function StretchedLeg({ x, y, fill = CREAM }: { x: number; y: number; fill?: string }) {
  const tip = x + 4 - 5 + 1.8;
  return (
    <>
      <rect x={x} y={y} width="26" height="9" rx="4.5" fill={fill} />
      <path d={`M${x + 26} ${y} H${x + 4.5} A4.5 4.5 0 0 0 ${x + 4.5} ${y + 9} H${x + 26}`} fill="none" stroke={EDGE} strokeWidth="0.8" />
      <ellipse cx={x + 4} cy={y + 4.8} rx="5" ry="4.6" fill={fill} stroke={EDGE} strokeWidth="0.8" />
      <ellipse cx={tip} cy={y + 5.6} rx="1.3" ry="1.1" fill={PINK} />
      <ellipse cx={tip + 3} cy={y + 7} rx="1.3" ry="1.1" fill={PINK} />
    </>
  );
}

const LOAF = "M50 72 C36 76 31 89 40 97 L102 97 C112 95 114 82 106 76 C98 70 72 68 50 72 Z";

/** The loaf: the far leg tucked under it, the body, the pink mark. The near leg and the tail are drawn by LyingFigure. */
export function LyingBody({ uid, bodyCls = "fb breatheSlow", farCls = "" }: { uid: string; bodyCls?: string; farCls?: string }) {
  return (
    <g transform="translate(2 2)">
      <ellipse cx="70" cy="97" rx="48" ry="3.5" fill="rgba(0,0,0,0.35)" />
      <defs>
        <filter id={`bl${uid}`}>
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <clipPath id={`rp${uid}`}>
          <path d={LOAF} />
        </clipPath>
      </defs>
      <g className={farCls}>
        <StretchedLeg x={24} y={84} fill={FAR} />
      </g>
      <g className={bodyCls}>
        <path d={LOAF} fill={CREAM} />
        <ellipse cx="100" cy="80" rx="5" ry="9" fill="#f6d6d6" opacity="0.9" transform="rotate(-40 100 80)" filter={`url(#bl${uid})`} clipPath={`url(#rp${uid})`} />
      </g>
    </g>
  );
}

/** The lying tail, drawn after the near leg like the profile's: from the rump down to the floor, then along it in front of the paws; the tip lifts. */
export function LyingTail({ tipCls }: { tipCls: string }) {
  return (
    <g transform="translate(2 2)">
      <path d="M104 88 C116 90 108 94 94 94" fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
      <g className={tipCls}>
        <path d="M94 94 C82 94 66 94 34 92" fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
        <TailShade cx={64} cy={90.6} rx={20} />
      </g>
    </g>
  );
}

/** The lying body as used everywhere: the loaf at 82%, anchored under the chin, with its near leg and its tail. The head goes on top at dy=6. */
export function LyingFigure({ uid, tail = "lyTail", bodyCls = "fb breatheSlow", knead = false }: { uid: string; tail?: string; bodyCls?: string; knead?: boolean }) {
  return (
    <g transform="translate(56 98) scale(0.82) translate(-56 -98)">
      <LyingBody uid={uid} bodyCls={bodyCls} farCls={knead ? "pressB" : ""} />
      <g transform="translate(2 2)">
        <g className={knead ? "pressA" : ""}>
          <StretchedLeg x={28} y={88} />
        </g>
      </g>
      <LyingTail tipCls={tail} />
    </g>
  );
}

/** The vertical offset of the head on the loaf. */
export const LYING_HEAD_DY = 6;

export type Children = { children?: ReactNode };
