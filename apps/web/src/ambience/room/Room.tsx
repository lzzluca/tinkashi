/** The Room in every season: the window's frame and sill, the curtain, the shelves, the fireplace, the desk with its plant, drink, book and pencils.
 *  A season gives what is outside the window (its children, clipped to the glass) and its sky; Summer also gives warmer colours and
 *  another drink. From the canvas boards "Room, <season>" (SeasonRoom….dc.html), widened past the board for wide windows. */
import type { ReactNode } from "react";
import Fireplace, { FireplaceDefs } from "./Fireplace";

export interface RoomPalette {
  room: string;
  leftWall: string;
  jamb: string;
  jambEdge: string;
  sill: string;
  sillEdge: string;
  shelf: string;
  shelfBoard: string;
  /** The desk, top to bottom. */
  desk: readonly [string, string, string];
  lamp: string;
  /** The fireplace's chimney breast, left to right, the lines between its bricks, and the lit edge under each course. */
  breast: readonly [string, string];
  brick: string;
  brickLit: string;
}

export const BROWN: RoomPalette = {
  room: "#2c1b16",
  leftWall: "#1f130e",
  jamb: "#1a0f0c",
  jambEdge: "#3b2419",
  sill: "#2a1710",
  sillEdge: "#5a3826",
  shelf: "#1c110d",
  shelfBoard: "#30201a",
  desk: ["#7a4529", "#5a3120", "#2e1810"],
  lamp: "#ffb860",
  breast: ["#4a2f26", "#3a241d"],
  brick: "#2c1a15",
  brickLit: "#8a5a44",
};

const SPINES = ["#8c3f2e", "#b57a2e", "#4f5a33", "#5b2f4d", "#8c5a2e", "#3f3a5a"];

/** Books on the three shelves between x0 and x1, as the hand-placed ones left of them. */
function books(x0: number, x1: number) {
  const rects = [];
  let i = 0;
  for (const bottom of [120, 300, 480]) {
    for (let x = x0 + 6; x + 18 < x1; i++) {
      const width = 10 + ((i * 7) % 9);
      const height = 70 + ((i * 11) % 25);
      rects.push(<rect key={`${bottom}-${x}`} x={x} y={bottom - height} width={width} height={height} fill={SPINES[i % SPINES.length]} />);
      x += width + 2 + (i % 5 === 0 ? 14 : 0);
    }
  }
  return rects;
}

/** The mug of every season but Summer, steaming. */
function Mug() {
  return (
    <g>
      <ellipse cx="470" cy="712" rx="78" ry="18" fill="#c9a06a" />
      <ellipse cx="470" cy="708" rx="78" ry="18" fill="#e0b57a" />
      <path d="M418 628 L522 628 L512 704 Q470 718 428 704 Z" fill="url(#mug4)" />
      <ellipse cx="470" cy="628" rx="52" ry="12" fill="#e8928a" />
      <ellipse cx="470" cy="630" rx="42" ry="8" fill="#6a2c2a" />
      <path d="M520 644 C552 640 556 684 522 690" fill="none" stroke="#c86a5c" strokeWidth="12" strokeLinecap="round" />
      <path className="steam" d="M452 614 C446 596 462 590 456 572 C450 556 466 548 460 532" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      <path className="steam2" d="M484 616 C478 598 494 592 488 574" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

interface RoomProps {
  /** The season's own gradients: `sky4`, `haze4`, `sun4` and whatever else its view names. */
  defs: ReactNode;
  /** What is outside the window, drawn in the board's 1440 by 900 and clipped to the glass. */
  children: ReactNode;
  palette?: RoomPalette;
  /** What stands on the desk left of the book. */
  drink?: ReactNode;
  /** How dark the corners get, 0 to 1. */
  vignette?: number;
  /** What stands on the fireplace's mantel. */
  mantel: ReactNode;
  /** A lit fireplace: what burns in its opening and its light on the room. Without one its screen is closed. */
  fire?: { opening: ReactNode; light: ReactNode };
  /** A warm light on the desk's left corner too, as on its right one. */
  leftLight?: boolean;
  /** Where the room's light comes from, which is where its shadows fall away from: the hearth at the right, or the window. And how dark they are, 0 to 1. */
  shadows: { from: "hearth" | "window"; strength: number };
  /** The window's own light on the room: on the desk, under the shadows and the things, and on the room, over them. */
  windowLight?: { desk: ReactNode; room: ReactNode };
  /** How strong the lamp's pool of light on the desk is, 0 to 1, when it is not whole. */
  lampPool?: number;
}

/** The soft shadows on the desk, under the pot, the drink, the notebook and the two pencils: to the left of a light at the right, towards us from the window's. */
function DeskShadows({ from, strength }: RoomProps["shadows"]) {
  const hearth = from === "hearth";
  const shade = { fill: hearth ? "#0d0604" : "#1a0a04", opacity: strength };
  return (
    <g id="desk-shadows">
      <ellipse cx={hearth ? 124 : 150} cy={hearth ? 682 : 690} rx={hearth ? 92 : 78} ry={hearth ? 11 : 15} {...shade} filter="url(#blurL4)" />
      <ellipse cx={hearth ? 448 : 466} cy={hearth ? 722 : 726} rx={hearth ? 92 : 88} ry={hearth ? 15 : 17} {...shade} filter="url(#blurL4)" />
      <g transform="translate(680 700) skewX(-8)">
        <path d={hearth ? "M-20 56 L300 26 L600 58 L598 282 L300 252 L-22 280 Z" : "M-10 54 L300 24 L610 54 L610 286 L300 256 L-10 286 Z"} {...shade} filter="url(#blurL4)" />
      </g>
      <g transform="translate(30 5)">
        <rect x={hearth ? 552 : 560} y={hearth ? 671 : 672} width="150" height="7" rx="3.5" {...shade} filter="url(#blurS4)" transform="rotate(-12 560 664)" />
        <rect x={hearth ? 592 : 600} y={hearth ? 697 : 698} width="140" height="7" rx="3.5" {...shade} filter="url(#blurS4)" transform="rotate(-6 600 690)" />
      </g>
    </g>
  );
}

export default function Room({ defs, children, palette = BROWN, drink = <Mug />, vignette = 0.4, mantel, fire, leftLight = false, shadows, windowLight, lampPool }: RoomProps) {
  return (
    <svg aria-hidden="true" viewBox="-480 0 2400 900" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        {defs}
        <FireplaceDefs breast={palette.breast} />
        <linearGradient id="glass4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.09" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="desk4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.desk[0]} />
          <stop offset="0.35" stopColor={palette.desk[1]} />
          <stop offset="1" stopColor={palette.desk[2]} />
        </linearGradient>
        <radialGradient id="lamp4" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={palette.lamp} stopOpacity="0.6" />
          <stop offset="0.5" stopColor={palette.lamp} stopOpacity="0.18" />
          <stop offset="1" stopColor={palette.lamp} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="vig4" gradientUnits="userSpaceOnUse" cx="720" cy="360" r="1152" gradientTransform="matrix(1 0 0 0.625 0 135)">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={vignette} />
        </radialGradient>
        <linearGradient id="mug4" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9796a" />
          <stop offset="1" stopColor="#a84e44" />
        </linearGradient>
        <linearGradient id="pot4" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c2653f" />
          <stop offset="1" stopColor="#7d3d27" />
        </linearGradient>
        <linearGradient id="sideL4" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="sideR4" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <clipPath id="glassClip4"><rect x="40" y="0" width="1250" height="600" /></clipPath>
        <filter id="grain4"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="soft4"><feGaussianBlur stdDeviation="1.2" /></filter>
        <filter id="blurS4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="blurL4" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
        <linearGradient id="shade4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="-480" y="0" width="2400" height="900" fill={palette.room} />

      <g clipPath="url(#glassClip4)">{children}</g>

      <rect x="-480" y="0" width="480" height="640" fill={palette.leftWall} />
      <g id="curtain">
        <rect x="-200" y="0" width="200" height="640" fill="#4a2a3a" />
        <rect x="-200" y="0" width="22" height="640" fill="#3a2030" />
        <rect x="-160" y="0" width="18" height="640" fill="#3a2030" />
        <rect x="-122" y="0" width="24" height="640" fill="#56323f" />
        <rect x="-82" y="0" width="16" height="640" fill="#3a2030" />
        <rect x="-46" y="0" width="20" height="640" fill="#56323f" />
        <rect x="-210" y="0" width="220" height="14" fill={palette.sill} />
      </g>
      <rect x="-320" y="250" width="90" height="110" rx="3" fill={palette.jambEdge} />
      <rect x="-312" y="258" width="74" height="94" fill="#5e3d5e" />
      <circle cx="-275" cy="296" r="18" fill="#e9a56e" fillOpacity="0.8" />
      <rect x="0" y="0" width="40" height="640" fill={palette.jamb} />
      <rect x="1290" y="0" width="60" height="640" fill={palette.jamb} />
      <rect x="36" y="0" width="6" height="600" fill={palette.jambEdge} />
      <rect x="1288" y="0" width="6" height="600" fill={palette.jambEdge} />
      <rect x="-480" y="596" width="1830" height="44" fill={palette.sill} />
      <rect x="-480" y="596" width="1830" height="6" fill={palette.sillEdge} />

      <rect x="1350" y="0" width="570" height="900" fill={palette.shelf} />
      <rect x="1350" y="120" width="570" height="6" fill={palette.shelfBoard} />
      <rect x="1350" y="300" width="570" height="6" fill={palette.shelfBoard} />
      <rect x="1350" y="480" width="570" height="6" fill={palette.shelfBoard} />
      {books(1440, 1920)}
      <rect x="1356" y="30" width="14" height="90" fill="#8c3f2e" />
      <rect x="1372" y="44" width="12" height="76" fill="#b57a2e" />
      <rect x="1386" y="36" width="16" height="84" fill="#4f5a33" />
      <rect x="1404" y="50" width="10" height="70" fill="#5b2f4d" />
      <rect x="1416" y="40" width="18" height="80" fill="#8c5a2e" />
      <rect x="1356" y="210" width="18" height="90" fill="#5b2f4d" />
      <rect x="1376" y="226" width="12" height="74" fill="#8c3f2e" />
      <rect x="1390" y="216" width="14" height="84" fill="#b57a2e" />
      <rect x="1406" y="230" width="12" height="70" fill="#4f5a33" />
      <rect x="1420" y="214" width="14" height="86" fill="#3f3a5a" />
      <rect x="1356" y="392" width="12" height="88" fill="#b57a2e" />
      <rect x="1370" y="400" width="16" height="80" fill="#8c3f2e" />
      <rect x="1388" y="386" width="14" height="94" fill="#5b2f4d" />
      <rect x="1404" y="404" width="12" height="76" fill="#8c5a2e" />
      <rect x="1418" y="396" width="16" height="84" fill="#4f5a33" />

      <Fireplace brick={palette.brick} brickLit={palette.brickLit} wall={palette.shelf} mantel={mantel} opening={fire?.opening} />

      <rect x="-480" y="640" width="2400" height="260" fill="url(#desk4)" />
      <rect x="-480" y="640" width="2400" height="40" fill="url(#shade4)" />
      {windowLight && <g id="window-light">{windowLight.desk}</g>}
      <ellipse cx="1150" cy="700" rx="520" ry="260" fill="url(#lamp4)" opacity={lampPool} />
      <DeskShadows {...shadows} />

      <g id="sill-plant">
        <path d="M90 560 L230 560 L212 680 L108 680 Z" fill="url(#pot4)" />
        <rect x="82" y="548" width="156" height="22" rx="4" fill="#c86d45" />
        <path d="M160 548 C150 500 120 470 70 450 C110 452 150 480 160 520 C168 470 200 440 250 430 C215 448 180 490 164 548 Z" fill="#657d40" />
        {/* each leaf: its face, and one darker shape along its lower side (an opaque shade, no shine) */}
        <g transform="translate(60 440) rotate(-30)"><ellipse rx="34" ry="20" fill="#859d50" /><path d="M-34 0 A34 20 0 0 0 34 0 Q7 19 -34 0 Z" fill="#748c45" /></g>
        <g transform="translate(96 400) rotate(-60)"><ellipse rx="30" ry="18" fill="#93a85e" /><path d="M-30 0 A30 18 0 0 0 30 0 Q6 17 -30 0 Z" fill="#748c45" /></g>
        <g transform="translate(250 424) rotate(30)"><ellipse rx="34" ry="20" fill="#859d50" /><path d="M-34 0 A34 20 0 0 0 34 0 Q7 19 -34 0 Z" fill="#748c45" /></g>
        <g transform="translate(214 380) rotate(60)"><ellipse rx="30" ry="18" fill="#93a85e" /><path d="M-30 0 A30 18 0 0 0 30 0 Q6 17 -30 0 Z" fill="#748c45" /></g>
        <g transform="translate(160 470) rotate(-10)"><ellipse rx="36" ry="22" fill="#8ca357" /><path d="M-36 0 A36 22 0 0 0 36 0 Q7 21 -36 0 Z" fill="#748c45" /></g>
        <g transform="translate(196 500) rotate(20)"><ellipse rx="30" ry="18" fill="#859d50" /><path d="M-30 0 A30 18 0 0 0 30 0 Q6 17 -30 0 Z" fill="#748c45" /></g>
        <g transform="translate(124 506) rotate(-25)"><ellipse rx="30" ry="18" fill="#93a85e" /><path d="M-30 0 A30 18 0 0 0 30 0 Q6 17 -30 0 Z" fill="#748c45" /></g>
      </g>

      {drink}

      <g transform="translate(680 700) skewX(-8)">
        <path d="M0 40 L300 10 L300 230 L0 260 Z" fill="#e6d7bc" />
        <path d="M300 10 L600 40 L600 260 L300 230 Z" fill="#efe2c9" />
        <path d="M296 10 L304 10 L304 232 L296 232 Z" fill="#c9b596" />
        <g stroke="#8a7a66" strokeOpacity="0.45" strokeWidth="1.4">
          {[62, 80, 98, 116, 134, 152, 170, 188, 206, 224].map((y) => <line key={y} x1="24" y1={y} x2="276" y2={y - 24} />)}
          {[38, 56, 74, 92, 110, 128, 146, 164, 182].map((y) => <line key={y} x1="324" y1={y} x2="576" y2={y + 24} />)}
        </g>
      </g>

      <g id="pencils" transform="translate(30 5)">
        <rect x="547" y="664" width="18" height="9" rx="3" fill="#e8c9a0" transform="rotate(-12 560 664)" />
        <rect x="560" y="664" width="150" height="9" rx="4" fill="#2f6b57" transform="rotate(-12 560 664)" />
        <rect x="600" y="690" width="140" height="9" rx="4" fill="#355a9a" transform="rotate(-6 600 690)" />
      </g>

      <g id="hearth-light">
        {windowLight?.room}
        {fire?.light ?? (
          <>
            {leftLight && <circle cx="60" cy="760" r="420" fill="url(#fpGlow)" opacity="0.45" />}
            <circle cx="1380" cy="760" r="420" fill="url(#fpGlow)" opacity="0.45" />
          </>
        )}
      </g>

      <rect x="-480" y="0" width="2400" height="900" fill="url(#vig4)" />
      <rect x="-480" y="0" width="480" height="900" fill="url(#sideL4)" />
      <rect x="1440" y="0" width="480" height="900" fill="url(#sideR4)" />
      <rect x="-480" y="0" width="2400" height="900" filter="url(#grain4)" opacity="0.07" />
    </svg>
  );
}
