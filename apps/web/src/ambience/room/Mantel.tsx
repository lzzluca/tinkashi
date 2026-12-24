/** What stands on the mantel all year (#443): a lamp, lit and dipping now and then but in Summer (#454), and a plant that follows the seasons. */
import { FIREPLACE_END } from "./Fireplace";

export function MantelLampDefs() {
  return (
    <>
      <radialGradient id="mantelGlow4" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffcf88" stopOpacity="0.6" />
        <stop offset="0.5" stopColor="#ffb860" stopOpacity="0.24" />
        <stop offset="1" stopColor="#ffb860" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mantelLines4" gradientUnits="userSpaceOnUse" x1="1296" y1="0" x2="1440" y2="0">
        <stop offset="0" stopColor="#f0b878" stopOpacity="0.5" />
        <stop offset="0.35" stopColor="#f6c488" stopOpacity="0.7" />
        <stop offset="1" stopColor="#f0b878" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="mantelShade4" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8c27a" />
        <stop offset="1" stopColor="#b97b3a" />
      </linearGradient>
      <clipPath id="mantelClip4"><rect x="1296" y="190" width={FIREPLACE_END - 1296} height="146" /></clipPath>
    </>
  );
}

/** The lamp. What it lights is `lamp-light`, which fades when it dips; `lamp-dark` is its shade going dark with it. Off, it lights nothing and its shade is dark. */
export function MantelLamp({ lit = true }: { lit?: boolean }) {
  return (
    <>
      {lit && <g className="lamp-light">
        <g clipPath="url(#mantelClip4)">
          <ellipse cx="1346" cy="280" rx="150" ry="130" fill="url(#mantelGlow4)" />
          <path d="M1296 232 H1440 M1296 272 H1440 M1296 312 H1440" fill="none" stroke="url(#mantelLines4)" strokeWidth="1.5" />
          <path d="M1302 296 L1390 296 L1410 336 L1284 336 Z" fill="#ffd28a" opacity="0.16" filter="url(#blurS4)" />
        </g>
        <ellipse cx="1346" cy="338.5" rx="52" ry="3.5" fill="#ffdf9a" opacity="0.55" filter="url(#blurS4)" />
      </g>}
      <ellipse cx="1346" cy="337" rx="26" ry="3" fill="#1a0c06" opacity="0.5" filter="url(#blurS4)" />
      <g transform="translate(1346 333) scale(0.42) translate(-1231 -690)">
        <rect x="1226" y="520" width="10" height="170" fill="#2a1711" />
        <ellipse cx="1231" cy="690" rx="48" ry="10" fill="#2a1711" />
        <path d="M1150 520 L1312 520 L1340 600 L1122 600 Z" fill="url(#mantelShade4)" />
        <path d="M1122 600 L1340 600 L1335 606 L1127 606 Z" fill="#fff0c0" opacity="0.8" />
        <path className={lit ? "lamp-dark" : undefined} d="M1150 520 L1312 520 L1340 600 L1335 606 L1127 606 L1122 600 Z" fill="#3a2010" opacity={lit ? "0" : "0.42"} />
      </g>
      {lit && <g className="lamp-light"><ellipse cx="1346" cy="296" rx="44" ry="10" fill="#ffd28a" opacity="0.3" filter="url(#blurS4)" /></g>}
    </>
  );
}

const LEAVES = [
  [1342, 258, 20, "#d9782c"], [1382, 246, -30, "#c94f2a"], [1349, 236, 40, "#e3a03a"],
  [1364, 244, 0, "#b8442a"], [1372, 270, 60, "#e3a03a"], [1354, 276, -50, "#c94f2a"],
] as const;

/** The plant, 100 to the right of where its pot was drawn: whole in a 16:9 window, a hint at the edge of a 16:10 one. In leaf and turning in autumn, nearly bare in winter, in flower in spring. `shadow` is how far right of the pot its shadow lies. */
export function MantelPlant({ season, shadow }: { season: "autumn" | "winter" | "spring"; shadow: number }) {
  return (
    <g transform="translate(100 0)">
      <ellipse cx={1362 + shadow} cy="337" rx="22" ry="3" fill="#1a0c06" opacity="0.5" filter="url(#blurS4)" />
      {season === "spring" ? (
        <>
          <path d="M1356.4 298 Q1345 278 1348 262" fill="none" stroke="#5f8f4a" strokeWidth="3" strokeLinecap="round" />
          <path d="M1340 264 Q1339 246 1345 248 L1348 254 L1351 248 Q1357 246 1356 264 Q1348 272 1340 264 Z" fill="#f08aa0" />
          <path d="M1362.0 298 Q1359 264 1362 248" fill="none" stroke="#5f8f4a" strokeWidth="3" strokeLinecap="round" />
          <path d="M1354 250 Q1353 232 1359 234 L1362 240 L1365 234 Q1371 232 1370 250 Q1362 258 1354 250 Z" fill="#f6c453" />
          <path d="M1367.6 298 Q1373 276 1376 260" fill="none" stroke="#5f8f4a" strokeWidth="3" strokeLinecap="round" />
          <path d="M1368 262 Q1367 244 1373 246 L1376 252 L1379 246 Q1385 244 1384 262 Q1376 270 1368 262 Z" fill="#e8607a" />
          <path d="M1356 298 Q1336 280 1340 262 Q1352 276 1360 298 Z M1368 298 Q1390 284 1388 266 Q1374 278 1364 298 Z" fill="#6f9a52" />
        </>
      ) : (
        <path d="M1362 298 V250 M1362 280 L1344 262 M1362 268 L1380 250 M1362 262 L1350 240" fill="none" stroke={season === "winter" ? "#2e1a10" : "#6b4a2c"} strokeWidth="3" strokeLinecap="round" />
      )}
      <path d="M1342 300 H1382 L1377 336 H1347 Z" fill="#b65f3e" />
      <rect x="1339" y="296" width="46" height="8" rx="2" fill="#cf7550" />
      {season === "autumn" && LEAVES.map(([cx, cy, turn, fill]) => <ellipse key={cx} cx={cx} cy={cy} rx="10" ry="6" fill={fill} transform={`rotate(${turn} ${cx} ${cy})`} />)}
      {season === "winter" && LEAVES.filter((_, i) => i === 1 || i === 5).map(([cx, cy, turn]) => <ellipse key={cx} cx={cx} cy={cy} rx="9" ry="5" fill="#7a3418" transform={`rotate(${turn} ${cx} ${cy})`} />)}
    </g>
  );
}
