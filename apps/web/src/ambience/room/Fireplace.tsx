/** The Room's fireplace, right of the window: the chimney breast, the mantel and a wide opening, closed by an iron screen unless a
 *  season lights it. From the canvas boards "Room, <season>, the fireplace" (Room…Fireplace.dc.html), which show its left end: here it
 *  goes on past the scene's right edge, so that no window, however wide, shows all of it. The things on the mantel are the season's. */
import type { ReactNode } from "react";

/** Where the fireplace stops, in its own coordinates: the scene's right edge (x 1920) once the group is scaled by 1.3 about x 1440. */
export const FIREPLACE_END = 1810;
const END = FIREPLACE_END;

/** x from `first` to the fireplace's end, a `step` apart. */
const every = (first: number, step: number) => Array.from({ length: Math.ceil((END - first) / step) }, (_, i) => first + i * step);

/** The iron screen of a fireplace that is not lit, with its row of small panes. */
function Screen() {
  return (
    <>
      <path d={`M1338 596 V474 Q1338 422 1402 414 H${END} V640 H1350 V596 Z`} fill="url(#fpDoor)" />
      <path d={`M1338 596 V474 Q1338 422 1402 414 H${END}`} fill="none" stroke="#9a938c" strokeWidth="3" />
      <path d={`M1372 470 Q1372 446 1404 442 H${END} V520 H1372 Z`} fill="#2a2523" stroke="#9a938c" strokeWidth="2" />
      <path d={`${every(1406, 34).map((x) => `M${x} 442 V520`).join(" ")} M1372 482 H${END}`} stroke="#9a938c" strokeWidth="2" />
      <rect x="1350" y="540" width="8" height="26" rx="4" fill="#8a7f76" />
      {every(1380, 40).map((x) => <circle key={x} cx={x} cy="560" r="3" fill="#3f3a38" />)}
    </>
  );
}

interface FireplaceProps {
  /** The lines between the chimney breast's bricks, and the lit edge under each course. */
  brick: string;
  brickLit: string;
  /** The wall behind it. */
  wall: string;
  /** What stands on the mantel. */
  mantel: ReactNode;
  /** What is in the opening: a fire. Without one, the screen. */
  opening?: ReactNode;
}

/** The fireplace's gradients; `breast` is the chimney breast, left to right. */
export function FireplaceDefs({ breast }: { breast: readonly [string, string] }) {
  return (
    <>
      <radialGradient id="fpGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffb45a" stopOpacity="0.55" />
        <stop offset="0.45" stopColor="#ff8a3a" stopOpacity="0.2" />
        <stop offset="1" stopColor="#ff8a3a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="fpFlame" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ffe9a6" />
        <stop offset="0.45" stopColor="#ffb23e" />
        <stop offset="1" stopColor="#e2542a" />
      </linearGradient>
      <linearGradient id="fpBreast" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={breast[0]} />
        <stop offset="1" stopColor={breast[1]} />
      </linearGradient>
      <radialGradient id="fpBox" cx="0.75" cy="0.8" r="0.9">
        <stop offset="0" stopColor="#5a2412" />
        <stop offset="1" stopColor="#140a08" />
      </radialGradient>
      <linearGradient id="fpDoor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7a746f" />
        <stop offset="1" stopColor="#565150" />
      </linearGradient>
    </>
  );
}

export default function Fireplace({ brick, brickLit, wall, mantel, opening = <Screen /> }: FireplaceProps) {
  return (
    <>
      <rect x="1253" y="0" width="100" height="640" fill={wall} />
      <g id="fireplace" transform="translate(1440 720) scale(1.3) translate(-1440 -640)">
        <path d={`M1296 190 H${END} V640 H1350 V596 H1296 Z`} fill="url(#fpBreast)" />
        <g stroke={brick} strokeWidth="2" opacity="0.7" fill="none">
          <path d={`M1296 230 H${END} M1296 270 H${END} M1296 310 H${END} M1296 400 H${END} M1296 440 H1326 M1296 480 H1326 M1296 520 H1326 M1296 560 H1326`} />
          <path d={`${every(1376, 70).map((x) => `M${x} 190 V230 M${x} 270 V310`).join(" ")} ${every(1340, 70).map((x) => `M${x} 230 V270`).join(" ")} M1312 400 V440 M1312 480 V520`} />
        </g>
        <rect x="1296" y="190" width="3" height="406" fill="#fff" opacity="0.08" />
        <rect x="1284" y="336" width={END - 1284} height="18" rx="3" fill="#7a4e30" />
        <rect x="1284" y="336" width={END - 1284} height="5" rx="2" fill="#a06a40" />
        <rect x="1292" y="354" width={END - 1292} height="10" fill="#5a3824" />
        <rect x="1296" y="364" width={END - 1296} height="30" fill="url(#shade4)" />
        <path id="fireplace-lit" d={`M1296 232 H${END} M1296 272 H${END} M1296 312 H${END} M1296 402 H${END} M1296 442 H1326 M1296 482 H1326 M1296 522 H1326 M1296 562 H1326`} fill="none" stroke={brickLit} strokeWidth="1" opacity="0.35" />
        <path d={`M1326 596 V470 Q1326 408 1400 400 H${END} V640 H1350 V596 Z`} fill="#241410" />
        {opening}
        {mantel}
      </g>
    </>
  );
}
