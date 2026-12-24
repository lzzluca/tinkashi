/** The parts of Ink (viewBox 0 0 120 100): the head, the front body, the profile body. Ported from the Python generators removed on 2026-11-01 (docs/product/ink-drawings.md). */
import type { ReactNode } from "react";
import { CHIN, CREAM, EDGE, INK, PINK, ROSE } from "./colors";

const earPath = (cx: number, inner: boolean) =>
  inner
    ? `M${cx - 4.5} 44 C${cx - 5} 37 ${cx - 3.1} 31.3 ${cx - 1.4} 27 Q${cx} 26.1 ${cx + 1.4} 27 C${cx + 3.1} 31.3 ${cx + 5} 37 ${cx + 4.5} 44 Z`
    : `M${cx - 9} 46 C${cx - 10} 36 ${cx - 6} 27.5 ${cx - 2.3} 21.7 Q${cx} 20.4 ${cx + 2.3} 21.7 C${cx + 6} 27.5 ${cx + 10} 36 ${cx + 9} 46 Z`;

export function Ear({ cx, rot, inner = false }: { cx: number; rot: number; inner?: boolean }) {
  return (
    <path
      d={earPath(cx, inner)}
      fill={inner ? PINK : CREAM}
      transform={`rotate(${rot} ${cx} 34) translate(${cx} 46) scale(1.17) translate(-${cx} -46)`}
    />
  );
}

/** `happy`: shut in two thick upward arcs, the content face of the profile studies. */
export type Eyes = "open" | "wide" | "closed" | "pained" | "happy";

export interface HeadProps {
  eyes?: Eyes;
  /** Classes on the open eyes group (blink, gaze, squint…). */
  eyeCls?: string;
  /** Class on the inner head group: the animated one (tilt, shake, nod). The dy offset sits outside it. */
  headCls?: string;
  tongue?: boolean;
  dy?: number;
  earRot?: number;
  earDy?: number;
  eyeShift?: readonly [number, number];
  mouth?: "smile" | "wobble";
  /** The teardrop on the temple (Error). */
  tear?: boolean;
  /** Class on the closed eyes (Wake: they fade out). */
  closedCls?: string;
  /** Class on the ink drop (Writing: it pulses). */
  dropCls?: string;
  /** A faint edge along the lower-right arc (the lying head). */
  chinEdge?: boolean;
  /** Each ear in its own group with a class (twitches). */
  earCls?: readonly [string, string];
}

export function Head({
  eyes = "open",
  eyeCls = "fb blink",
  headCls = "",
  tongue = false,
  dy = 0,
  earRot = 22,
  earDy = 0,
  eyeShift = [0, 0],
  mouth = "smile",
  tear = false,
  closedCls = "",
  dropCls,
  chinEdge = false,
  earCls,
}: HeadProps) {
  let eyesNode: ReactNode;
  if (eyes === "closed") {
    eyesNode = <path className={closedCls} d="M43 53 Q48 57 53 53 M67 53 Q72 57 77 53" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />;
  } else if (eyes === "happy") {
    eyesNode = <path d="M41 53 Q48 47 55 53 M65 53 Q72 47 79 53" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />;
  } else if (eyes === "pained") {
    eyesNode = <path d="M43 55 Q48 48 53 55 M67 55 Q72 48 77 55" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />;
  } else {
    const scale = eyes === "wide" ? "translate(60 52) scale(1.14) translate(-60 -52)" : undefined;
    eyesNode = (
      <g transform={`translate(${eyeShift[0]} ${eyeShift[1]})`}>
        <g className={eyeCls}>
          <g transform={scale}>
            <ellipse cx="48" cy="52" rx="7" ry="8.5" fill={INK} />
            <ellipse cx="72" cy="52" rx="7" ry="8.5" fill={INK} />
            <circle cx="50.5" cy="49" r="2.4" fill="#fff" />
            <circle cx="74.5" cy="49" r="2.4" fill="#fff" />
            <circle cx="46" cy="56" r="1.1" fill="#fff" />
            <circle cx="70" cy="56" r="1.1" fill="#fff" />
          </g>
        </g>
      </g>
    );
  }
  const ears = earCls ? (
    <g>
      <g className={earCls[0]}>
        <Ear cx={40} rot={-earRot} />
        <Ear cx={40} rot={-earRot} inner />
      </g>
      <g className={earCls[1]}>
        <Ear cx={80} rot={earRot} />
        <Ear cx={80} rot={earRot} inner />
      </g>
    </g>
  ) : (
    <g transform={`translate(0 ${earDy})`}>
      <Ear cx={40} rot={-earRot} />
      <Ear cx={80} rot={earRot} />
      <Ear cx={40} rot={-earRot} inner />
      <Ear cx={80} rot={earRot} inner />
    </g>
  );
  return (
    <g transform={`translate(0 ${dy})`}>
      <g className={headCls}>
        {ears}
        <circle cx="60" cy="52" r="30" fill={CREAM} />
        <path className={dropCls} d="M60 24 C63 28 67 32 67 36 C67 40 64 42 60 42 C56 42 53 40 53 36 C53 32 57 28 60 24 Z" fill={INK} />
        {eyesNode}
        <circle cx="37" cy="63" r="5.5" fill={ROSE} opacity="0.6" />
        <circle cx="83" cy="63" r="5.5" fill={ROSE} opacity="0.6" />
        <ellipse cx="60" cy="63" rx="2.6" ry="2.2" fill={ROSE} />
        {mouth === "wobble" ? (
          <path d="M55 70 Q57.5 67 60 70 Q62.5 73 65 70" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        ) : (
          <path d="M55 68 Q60 72 65 68" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        )}
        {tear && (
          <g transform="translate(84 44)">
            <g className="tear">
              <path d="M0 -4.5 C2.2 -1.2 3 0.8 3 2.2 A3 3 0 0 1 -3 2.2 C-3 0.8 -2.2 -1.2 0 -4.5 Z" fill="#9fd3f0" />
              <circle cx="-1" cy="1.6" r="0.8" fill="#fff" opacity="0.8" />
            </g>
          </g>
        )}
        {tongue && <ellipse className="tongue" cx="60" cy="71" rx="2.6" ry="3.2" fill={ROSE} />}
        {chinEdge && <path d="M60 82 A30 30 0 0 0 79.3 75" fill="none" stroke={EDGE} strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />}
      </g>
    </g>
  );
}

export function PawPrint({ cx }: { cx: number }) {
  const toes: ReadonlyArray<readonly [number, number]> = [
    [cx - 6.5, 91.6],
    [cx - 2.3, 90.2],
    [cx + 2.3, 90.2],
    [cx + 6.5, 91.6],
  ];
  return (
    <>
      <ellipse cx={cx} cy="93" rx="10" ry="5" fill={CREAM} />
      <path
        d={`M${cx - 4.8} 93.2 C${cx - 4.8} 91.8 ${cx - 2.6} 91.2 ${cx} 91.6 C${cx + 2.6} 91.2 ${cx + 4.8} 91.8 ${cx + 4.8} 93.2 C${cx + 4.8} 95.4 ${cx + 2.6} 96.6 ${cx} 96.6 C${cx - 2.6} 96.6 ${cx - 4.8} 95.4 ${cx - 4.8} 93.2 Z`}
        fill={PINK}
      />
      {toes.map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="1.25" ry="1.05" fill={PINK} />
      ))}
    </>
  );
}

export function Hand({ cx }: { cx: number }) {
  return (
    <>
      <ellipse cx={cx} cy="80" rx="7" ry="5.5" fill={CREAM} stroke={EDGE} strokeWidth="1.1" />
      <path d={`M${cx - 2.4} 85.4 L${cx - 1.8} 80.8 M${cx + 2.4} 85.4 L${cx + 1.8} 80.8`} fill="none" stroke={EDGE} strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
}

export const FRONT_TAIL = "M88 88 C106 92 120 80 116 62 C114 54 108 50 104 54";

/** The sitting front body: a wide ellipse, the chin mark, the hind paw prints, the thin tail. The hands are drawn by the caller, after the head. */
export function FrontBody({ tailCls = "tail", bodyCls = "fb breathe" }: { tailCls?: string; bodyCls?: string }) {
  return (
    <>
      <ellipse cx="60" cy="96" rx="38" ry="4" fill="rgba(0,0,0,0.35)" />
      <path className={tailCls} d={FRONT_TAIL} fill="none" stroke={CREAM} strokeWidth="4.5" strokeLinecap="round" />
      <g className={bodyCls}>
        <ellipse cx="60" cy="78" rx="32" ry="20" fill={CREAM} />
        <ellipse cx="60" cy="84" rx="27" ry="6" fill={CHIN} />
      </g>
      <PawPrint cx={44} />
      <PawPrint cx={76} />
    </>
  );
}

export function SideFoot({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  const tip = cx - rx + 1.6;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={CREAM} stroke={EDGE} strokeWidth="0.8" />
      <ellipse cx={tip} cy={cy + 0.6} rx="1.3" ry="1.1" fill={PINK} />
      <ellipse cx={tip + 3.2} cy={cy + 1.2} rx="1.3" ry="1.1" fill={PINK} />
    </>
  );
}

export const GROUND_TAIL_ROOT = "M100 86 C110 90 104 95 88 95";
export const GROUND_TAIL_TIP = "M88 95 C76 95 62 95 46 93";
export const UP_TAIL = "M100 86 C118 84 122 64 110 56";

/** The pink shade along the back of a tail tip, like the mark on the back. */
export function TailShade({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  return (
    <>
      <defs>
        <filter id="blTail">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry="1.8" fill="#f6d6d6" opacity="0.9" filter="url(#blTail)" />
    </>
  );
}

/** The profile ground tail in two strokes: the root on the body, the tip (with the shade) lifting under its own class. */
export function GroundTail({ tipCls }: { tipCls: string }) {
  return (
    <>
      <path d={GROUND_TAIL_ROOT} fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
      <g className={tipCls}>
        <path d={GROUND_TAIL_TIP} fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" />
        <TailShade cx={67} cy={91.6} rx={13} />
      </g>
    </>
  );
}

export interface SideBodyProps {
  uid: string;
  tail?: "ground" | "up" | "none";
  /** Class of the ground tail's tip (tailLift, tailLiftRestless, tailStill…) or of the up tail. */
  tailCls?: string;
  legCls?: string;
  bodyCls?: string;
  /** Leave the near leg to the caller (grooming, lie down). */
  legOnTop?: boolean;
}

/** The sitting profile body, facing left. */
export function SideBody({ uid, tail = "ground", tailCls = "tailStill", legCls = "", bodyCls = "fb breathe", legOnTop = false }: SideBodyProps) {
  return (
    <g transform="translate(2 2)">
      <ellipse cx="66" cy="97" rx="44" ry="3.5" fill="rgba(0,0,0,0.35)" />
      <defs>
        <filter id={`bl${uid}`}>
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <clipPath id={`rp${uid}`}>
          <ellipse cx="86" cy="78" rx="20" ry="17" />
        </clipPath>
      </defs>
      {tail === "up" && <path className={tailCls} d={UP_TAIL} fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />}
      <g className={bodyCls}>
        <ellipse cx="86" cy="78" rx="20" ry="17" fill={CREAM} />
        <path d="M44 66 C42 76 42 86 44 95 L80 95 C80 84 84 70 96 64 C90 56 72 54 56 58 Z" fill={CREAM} />
        <ellipse cx="54" cy="74" rx="10" ry="4" fill={PINK} filter={`url(#bl${uid})`} />
        <ellipse cx="88" cy="65" rx="6" ry="11" fill="#f6d6d6" opacity="0.9" transform="rotate(-30 88 65)" filter={`url(#bl${uid})`} clipPath={`url(#rp${uid})`} />
      </g>
      <rect x="55" y="76" width="10" height="20" rx="5" fill="#efe6dc" />
      <SideFoot cx={60} cy={95} rx={6} ry={3} />
      {!legOnTop && (
        <g className={legCls}>
          <rect x="44" y="74" width="11" height="22" rx="5.5" fill={CREAM} />
          <SideFoot cx={49.5} cy={95} rx={7} ry={3.5} />
        </g>
      )}
      <SideFoot cx={88} cy={95} rx={8} ry={3.5} />
      {tail === "ground" && <GroundTail tipCls={tailCls} />}
    </g>
  );
}

/** The near front leg alone, to draw over the head. */
export function SideLeg({ cls }: { cls: string }) {
  return (
    <g transform="translate(2 2)">
      <g className={cls}>
        <rect x="44" y="74" width="11" height="22" rx="5.5" fill={CREAM} />
        <SideFoot cx={49.5} cy={95} rx={7} ry={3.5} />
      </g>
    </g>
  );
}

/** The frame every clip is drawn in. */
export function Figure({ label, children, width = 190, height = 136 }: { label: string; children: ReactNode; width?: number; height?: number }) {
  return (
    <svg className="ink" role="img" aria-label={label} viewBox="-10 0 140 100" width={width} height={height}>
      {children}
    </svg>
  );
}
