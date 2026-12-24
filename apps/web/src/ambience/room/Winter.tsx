/** The Room in Winter: snow on three planes, snow on the roofs and the sill, a crescent moon, the city lit and a few windows switching on and off, two bare trees, a snowman.
 *  Generated from the canvas board "Room, Winter" (SeasonRoomWinter2.dc.html); its moving layers are the classes in winter.css and room.css. */
import { FIREPLACE_END } from "./Fireplace";
import { MantelLamp, MantelLampDefs, MantelPlant } from "./Mantel";
import Room from "./Room";
import "./winter.css";

/** On the mantel: the lamp, lit, and the plant with its last two leaves. */
function Mantel() {
  return (
    <>
      <MantelLamp />
      <MantelPlant season="winter" shadow={14} />
    </>
  );
}

/** A flame's left half and what it burns on: two logs over a bed of embers, three flames, six sparks that die under the arch. */
function Flames() {
  return (
    <>
      <rect x="1356" y="566" width="92" height="16" rx="8" fill="#3a2016" transform="rotate(-8 1400 574)" />
      <rect x="1366" y="578" width="92" height="16" rx="8" fill="#4a2a1a" transform="rotate(7 1410 586)" />
      <ellipse className="winter-ember" cx="1408" cy="590" rx="50" ry="9" fill="url(#fpEmber)" />
      <path className="winter-flame-c" d="M1362 582 C1346 540 1380 522 1374 488 C1398 508 1404 528 1402 544 C1414 516 1410 490 1422 460 C1444 498 1452 536 1446 582 Z" fill="#c93a1e" opacity="0.7" />
      <path className="winter-flame" d="M1372 580 C1360 548 1384 536 1380 506 C1400 524 1404 540 1400 552 C1412 530 1410 506 1420 484 C1438 512 1446 540 1440 580 Z" fill="url(#fpFlame)" />
      <path className="winter-flame-b" d="M1388 582 C1382 562 1396 552 1396 536 C1408 548 1410 560 1408 568 C1416 556 1418 544 1424 532 C1434 550 1436 566 1432 582 Z" fill="#fff3c4" opacity="0.9" />
      <circle className="winter-ember" cx="1378" cy="577" r="2.2" fill="#ffd27a" />
      <circle className="winter-ember winter-ember-b" cx="1398" cy="590" r="1.8" fill="#ff9a2e" />
      <circle className="winter-ember winter-ember-b" cx="1424" cy="573" r="2" fill="#ffd27a" />
      <circle className="winter-spark" cx="1392" cy="492" r="2" fill="#ffd27a" />
      <circle className="winter-spark" cx="1416" cy="478" r="1.6" fill="#ffb23e" />
      <circle className="winter-spark" cx="1404" cy="470" r="1.4" fill="#ffd27a" />
      <circle className="winter-spark" cx="1380" cy="510" r="1.5" fill="#ffb23e" />
      <circle className="winter-spark" cx="1426" cy="500" r="1.8" fill="#ffd27a" />
      <circle className="winter-spark" cx="1410" cy="486" r="1.3" fill="#fff3c4" />
    </>
  );
}

/** The fire along the wide opening: three fires side by side, each the board's half and its mirror, the last one past the scene's edge.
 *  Behind them the firebox's back wall in lit brick, dark at its side and under its arch; around them the fire's light on the stone, under the mantel and on the arch. */
const END = FIREPLACE_END;
/** Where the three fires stand, each about x 1440 moved by this much. */
const FIRES = [0, 150, 300];
/** The joints of one course of the firebox's bricks: 80 apart from `first`, from y to 30 under it, to the fireplace's end. */
const courses = (first: number, y: number) => Array.from({ length: Math.ceil((END - first) / 80) }, (_, i) => `M${first + i * 80} ${y} V${y + 30}`).join(" ");

function Fire() {
  return (
    <>
      <path d={`M1338 596 V474 Q1338 422 1402 414 H${FIREPLACE_END} V640 H1350 V596 Z`} fill="url(#fpBox)" />
      <g clipPath="url(#fpBoxClip)">
        <path className="winter-fire-glow" d={`M1338 446 H${END} M1338 476 H${END} M1338 506 H${END} M1338 536 H${END} M1338 566 H${END} ${courses(1372, 416)} ${courses(1412, 446)} ${courses(1360, 476)} ${courses(1400, 506)} ${courses(1352, 536)}`} fill="none" stroke="#ff8a3a" strokeWidth="1.5" opacity="0.3" />
        <path d={`M1338 596 V474 Q1338 422 1402 414 H${END} V436 H1404 Q1358 442 1358 482 V596 Z`} fill="#0a0504" opacity="0.5" />
      </g>
      <path d={`M1338 596 V474 Q1338 422 1402 414 H${END}`} fill="none" stroke="#0a0504" strokeWidth="16" opacity="0.6" filter="url(#blurL4)" />
      <path d={`M1326 470 Q1326 408 1400 400 H${END}`} fill="none" stroke="#ff9a4a" strokeWidth="5" opacity="0.22" filter="url(#blurS4)" />
      <g clipPath="url(#fpBreastClip)">
        {FIRES.map((dx) => <ellipse key={dx} className="winter-fire-glow" cx={1440 + dx} cy="520" rx="200" ry="200" fill="url(#fpCast)" opacity="0.55" />)}
      </g>
      <rect className="winter-fire-glow" x="1296" y="358" width={END - 1296} height="6" fill="#ff9a4a" opacity="0.28" />
      <path className="winter-fire-glow" d={`M1338 596 V474 Q1338 422 1402 414 H${END}`} fill="none" stroke="#ffb868" strokeWidth="2.5" opacity="0.6" />
      {FIRES.map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <ellipse cx="1440" cy="560" rx="80" ry="54" fill="#ff8a2c" opacity="0.28" filter="url(#blurXL4)" />
          <Flames />
          <g transform="translate(2880 0) scale(-1 1)"><Flames /></g>
        </g>
      ))}
    </>
  );
}

export default function WinterRoom() {
  return (
    <Room mantel={<Mantel />} shadows={{ from: "hearth", strength: 0.55 }}
      fire={{ opening: <Fire />, light: <><circle className="winter-fire-glow" cx="1440" cy="600" r="430" fill="url(#fpGlow)" /><ellipse className="winter-fire-glow" cx="1500" cy="700" rx="520" ry="70" fill="url(#fpCast)" opacity="0.5" /></> }}
      defs={
        <>
          <radialGradient id="fpCast" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb060" stopOpacity="0.6" />
          <stop offset="0.5" stopColor="#ff8a3a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff7a2a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fpEmber" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff0b0" />
          <stop offset="0.4" stopColor="#ff9a2e" />
          <stop offset="1" stopColor="#c2331a" stopOpacity="0" />
          </radialGradient>
          <clipPath id="fpBreastClip"><path d={`M1296 190 H${FIREPLACE_END} V640 H1350 V596 H1296 Z`} /></clipPath>
          <clipPath id="fpBoxClip"><path d={`M1338 596 V474 Q1338 422 1402 414 H${FIREPLACE_END} V640 H1350 V596 Z`} /></clipPath>
          <filter id="blurXL4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
          <MantelLampDefs />
          <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2138" />
          <stop offset="0.5" stopColor="#38426a" />
          <stop offset="0.82" stopColor="#77799c" />
          <stop offset="1" stopColor="#cdb9c6" />
          </linearGradient>
          <linearGradient id="haze4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c4e6" stopOpacity="0" />
          <stop offset="1" stopColor="#b9c4e6" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="sun4" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#dfe6ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#dfe6ff" stopOpacity="0" />
          </radialGradient>
        </>
      }
    >
      <rect x="40" y="0" width="1250" height="600" fill="url(#sky4)" />
      {/* the Harbour's veil (#472): three long pale bands, barely there, that break the sky's flat tint */}
      <g id="winter-sky-veil" opacity="0.5"><defs><radialGradient id="winterveil4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#c9d2ee" stopOpacity="0.13" /><stop offset="0.6" stopColor="#c9d2ee" stopOpacity="0.05" /><stop offset="1" stopColor="#c9d2ee" stopOpacity="0" /></radialGradient></defs><ellipse cx="360" cy="176" rx="520" ry="42" fill="url(#winterveil4)" /><ellipse cx="980" cy="244" rx="480" ry="34" fill="url(#winterveil4)" /><ellipse cx="640" cy="70" rx="580" ry="36" fill="url(#winterveil4)" /></g>
      <circle cx="760" cy="470" r="260" fill="url(#sun4)" />
      <defs><radialGradient id="moonhalo4" gradientUnits="userSpaceOnUse" cx="430" cy="150" r="170"><stop offset="0" stopColor="#dfe6ff" stopOpacity="0.3" /><stop offset="0.45" stopColor="#dfe6ff" stopOpacity="0.1" /><stop offset="1" stopColor="#dfe6ff" stopOpacity="0" /></radialGradient></defs>
      <circle cx="430" cy="150" r="170" fill="url(#moonhalo4)" />
      <path id="moon" transform="rotate(-24 430 150)" d="M430 114 A 36 36 0 0 0 430 186 A 20.2 36 0 0 1 430 114 Z" fill="#f2eede" />
      <g transform="translate(40 0)" filter="url(#soft4)" opacity="0.9">
      <g id="far">
      <rect x="0" y="298" width="24" height="126" fill="#6e7896" />
      <rect x="15" y="361" width="3" height="4" fill="#ffe9c2" opacity="0.76" />
      <rect x="6" y="288" width="12" height="12" fill="#6e7896" />
      <rect x="27" y="317" width="37" height="107" fill="#6e7896" />
      <rect x="33" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.76" />
      <rect x="60" y="358" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="42" y="391" width="3" height="4" fill="#ffe9c2" opacity="0.64" />
      <rect x="42" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="51" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.91" />
      <rect x="60" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.56" />
      <rect x="33" y="325" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="51" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.80" />
      <rect x="69" y="363" width="39" height="61" fill="#6e7896" />
      <rect x="102" y="393" width="3" height="4" fill="#ffe9c2" opacity="0.81" />
      <rect x="102" y="415" width="3" height="4" fill="#f6d7a0" opacity="0.67" />
      <rect x="75" y="371" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="111" y="339" width="56" height="85" fill="#6e7896" />
      <rect x="117" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="126" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.85" />
      <rect x="135" y="347" width="3" height="4" fill="#ffe9c2" opacity="0.91" />
      <rect x="144" y="369" width="3" height="4" fill="#ffe9c2" opacity="0.65" />
      <rect x="162" y="358" width="3" height="4" fill="#ffe9c2" opacity="0.89" />
      <rect x="117" y="402" width="3" height="4" fill="#ffe9c2" opacity="0.70" />
      <rect x="153" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="162" y="413" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="144" y="391" width="3" height="4" fill="#ffe9c2" opacity="0.81" />
      <rect x="117" y="347" width="3" height="4" fill="#ffe9c2" opacity="0.69" />
      <rect x="135" y="413" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="117" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="144" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.65" />
      <rect x="170" y="358" width="24" height="66" fill="#6e7896" />
      <rect x="185" y="366" width="3" height="4" fill="#ffe9c2" opacity="0.84" />
      <rect x="176" y="348" width="12" height="12" fill="#6e7896" />
      <rect x="176" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="197" y="359" width="55" height="65" fill="#6e7896" />
      <rect x="230" y="367" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="221" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="212" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="203" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.63" />
      <rect x="230" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.87" />
      <rect x="212" y="400" width="3" height="4" fill="#f6d7a0" opacity="0.96" />
      <rect x="254" y="303" width="55" height="121" fill="#6e7896" />
      <rect x="269" y="344" width="3" height="4" fill="#ffe9c2" opacity="0.55" />
      <rect x="287" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="278" y="377" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="260" y="322" width="3" height="4" fill="#f6d7a0" opacity="0.88" />
      <rect x="296" y="333" width="3" height="4" fill="#f6d7a0" opacity="0.86" />
      <rect x="296" y="344" width="3" height="4" fill="#ffe9c2" opacity="0.83" />
      <rect x="305" y="311" width="3" height="4" fill="#ffe9c2" opacity="0.74" />
      <rect x="296" y="311" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="305" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="278" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="312" y="321" width="32" height="103" fill="#6e7896" />
      <rect x="336" y="340" width="3" height="4" fill="#ffe9c2" opacity="0.62" />
      <rect x="336" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="318" y="395" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="318" y="384" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="318" y="329" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="327" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="318" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="327" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="347" y="291" width="40" height="133" fill="#6e7896" />
      <rect x="353" y="354" width="3" height="4" fill="#ffe9c2" opacity="0.88" />
      <rect x="371" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="371" y="398" width="3" height="4" fill="#ffe9c2" opacity="0.63" />
      <rect x="371" y="365" width="3" height="4" fill="#ffe9c2" opacity="0.87" />
      <rect x="371" y="376" width="3" height="4" fill="#ffe9c2" opacity="0.64" />
      <rect x="362" y="310" width="3" height="4" fill="#f6d7a0" opacity="0.91" />
      <rect x="362" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="371" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="353" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="362" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.97" />
      <rect x="391" y="329" width="41" height="95" fill="#6e7896" />
      <rect x="424" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.75" />
      <rect x="397" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="397" y="414" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="415" y="359" width="3" height="4" fill="#ffe9c2" opacity="0.78" />
      <rect x="415" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.95" />
      <rect x="406" y="403" width="3" height="4" fill="#ffe9c2" opacity="0.91" />
      <rect x="438" y="341" width="43" height="83" fill="#6e7896" />
      <rect x="453" y="349" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="453" y="415" width="3" height="4" fill="#ffe9c2" opacity="0.89" />
      <rect x="462" y="360" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="444" y="382" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="462" y="393" width="3" height="4" fill="#f6d7a0" opacity="0.96" />
      <rect x="444" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="453" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.95" />
      <rect x="484" y="318" width="58" height="106" fill="#6e7896" />
      <rect x="490" y="414" width="3" height="4" fill="#f6d7a0" opacity="0.58" />
      <rect x="508" y="381" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="526" y="326" width="3" height="4" fill="#ffe9c2" opacity="0.65" />
      <rect x="508" y="392" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="508" y="348" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="535" y="392" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="490" y="403" width="3" height="4" fill="#f6d7a0" opacity="0.77" />
      <rect x="498" y="308" width="29" height="12" fill="#6e7896" />
      <rect x="490" y="326" width="3" height="4" fill="#f6d7a0" opacity="0.56" />
      <rect x="526" y="348" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="526" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="517" y="381" width="3" height="4" fill="#ffe9c2" opacity="0.78" />
      <rect x="549" y="375" width="58" height="49" fill="#6e7896" />
      <rect x="582" y="416" width="3" height="4" fill="#ffe9c2" opacity="0.56" />
      <rect x="573" y="416" width="3" height="4" fill="#f6d7a0" opacity="0.93" />
      <rect x="582" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="591" y="416" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="600" y="416" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="563" y="365" width="29" height="12" fill="#6e7896" />
      <rect x="564" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.80" />
      <rect x="564" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="613" y="317" width="42" height="107" fill="#6e7896" />
      <rect x="619" y="347" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="646" y="325" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="646" y="358" width="3" height="4" fill="#ffe9c2" opacity="0.86" />
      <rect x="646" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="619" y="336" width="3" height="4" fill="#ffe9c2" opacity="0.60" />
      <rect x="637" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="646" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="637" y="347" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="637" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="628" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.93" />
      <rect x="619" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="661" y="291" width="24" height="133" fill="#6e7896" />
      <rect x="676" y="409" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="676" y="299" width="3" height="4" fill="#ffe9c2" opacity="0.86" />
      <rect x="667" y="281" width="12" height="12" fill="#6e7896" />
      <rect x="667" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="688" y="302" width="55" height="122" fill="#6e7896" />
      <rect x="703" y="409" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="712" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="721" y="310" width="3" height="4" fill="#f6d7a0" opacity="0.94" />
      <rect x="721" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.91" />
      <rect x="730" y="321" width="3" height="4" fill="#ffe9c2" opacity="0.89" />
      <rect x="694" y="409" width="3" height="4" fill="#ffe9c2" opacity="0.85" />
      <rect x="703" y="398" width="3" height="4" fill="#ffe9c2" opacity="0.82" />
      <rect x="712" y="332" width="3" height="4" fill="#f6d7a0" opacity="0.94" />
      <rect x="730" y="409" width="3" height="4" fill="#ffe9c2" opacity="0.93" />
      <rect x="739" y="409" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="721" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.94" />
      <rect x="721" y="409" width="3" height="4" fill="#ffe9c2" opacity="0.82" />
      <rect x="730" y="398" width="3" height="4" fill="#ffe9c2" opacity="0.69" />
      <rect x="739" y="343" width="3" height="4" fill="#ffe9c2" opacity="0.62" />
      <rect x="703" y="354" width="3" height="4" fill="#ffe9c2" opacity="0.71" />
      <rect x="721" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="730" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="748" y="366" width="44" height="58" fill="#6e7896" />
      <rect x="759" y="356" width="22" height="12" fill="#6e7896" />
      <rect x="754" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="754" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="763" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="781" y="396" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="795" y="328" width="45" height="96" fill="#6e7896" />
      <rect x="810" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.76" />
      <rect x="810" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="828" y="336" width="3" height="4" fill="#ffe9c2" opacity="0.60" />
      <rect x="837" y="402" width="3" height="4" fill="#ffe9c2" opacity="0.77" />
      <rect x="801" y="358" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="801" y="391" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="828" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.87" />
      <rect x="819" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.66" />
      <rect x="837" y="413" width="3" height="4" fill="#ffe9c2" opacity="0.59" />
      <rect x="837" y="391" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="801" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="819" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.78" />
      <rect x="846" y="376" width="48" height="48" fill="#6e7896" />
      <rect x="861" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.61" />
      <rect x="879" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="852" y="406" width="3" height="4" fill="#ffe9c2" opacity="0.84" />
      <rect x="901" y="324" width="44" height="100" fill="#6e7896" />
      <rect x="912" y="314" width="22" height="12" fill="#6e7896" />
      <rect x="934" y="332" width="3" height="4" fill="#f6d7a0" opacity="0.90" />
      <rect x="916" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="916" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="934" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.56" />
      <rect x="916" y="398" width="3" height="4" fill="#f6d7a0" opacity="0.85" />
      <rect x="947" y="353" width="51" height="71" fill="#6e7896" />
      <rect x="962" y="383" width="3" height="4" fill="#f6d7a0" opacity="0.87" />
      <rect x="971" y="383" width="3" height="4" fill="#ffe9c2" opacity="0.63" />
      <rect x="962" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="953" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.91" />
      <rect x="962" y="361" width="3" height="4" fill="#ffe9c2" opacity="0.96" />
      <rect x="953" y="372" width="3" height="4" fill="#f6d7a0" opacity="0.57" />
      <rect x="953" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="971" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="1005" y="316" width="46" height="108" fill="#6e7896" />
      <rect x="1038" y="357" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="1011" y="401" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="1020" y="357" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="1047" y="335" width="3" height="4" fill="#f6d7a0" opacity="0.86" />
      <rect x="1047" y="379" width="3" height="4" fill="#f6d7a0" opacity="0.86" />
      <rect x="1029" y="412" width="3" height="4" fill="#ffe9c2" opacity="0.65" />
      <rect x="1047" y="357" width="3" height="4" fill="#ffe9c2" opacity="0.76" />
      <rect x="1020" y="335" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="1038" y="346" width="3" height="4" fill="#ffe9c2" opacity="0.68" />
      <rect x="1016" y="306" width="23" height="12" fill="#6e7896" />
      <rect x="1029" y="346" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="1029" y="368" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="1020" y="379" width="3" height="4" fill="#f6d7a0" opacity="0.75" />
      <rect x="1011" y="390" width="3" height="4" fill="#ffe9c2" opacity="0.87" />
      <rect x="1053" y="372" width="28" height="52" fill="#6e7896" />
      <rect x="1077" y="391" width="3" height="4" fill="#ffe9c2" opacity="0.73" />
      <rect x="1077" y="402" width="3" height="4" fill="#ffe9c2" opacity="0.59" />
      <rect x="1059" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.80" />
      <rect x="1077" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="1060" y="362" width="14" height="12" fill="#6e7896" />
      <rect x="1068" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="1087" y="303" width="48" height="121" fill="#6e7896" />
      <rect x="1120" y="322" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="1129" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.61" />
      <rect x="1093" y="322" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="1093" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.73" />
      <rect x="1102" y="377" width="3" height="4" fill="#ffe9c2" opacity="0.88" />
      <rect x="1120" y="366" width="3" height="4" fill="#ffe9c2" opacity="0.89" />
      <rect x="1111" y="311" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="1093" y="344" width="3" height="4" fill="#ffe9c2" opacity="0.80" />
      <rect x="1102" y="410" width="3" height="4" fill="#ffe9c2" opacity="0.69" />
      <rect x="1111" y="333" width="3" height="4" fill="#ffe9c2" opacity="0.83" />
      <rect x="1099" y="293" width="24" height="12" fill="#6e7896" />
      <rect x="1120" y="377" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="1102" y="388" width="3" height="4" fill="#f6d7a0" opacity="0.97" />
      <rect x="1111" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.85" />
      <rect x="1120" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="1141" y="343" width="27" height="81" fill="#6e7896" />
      <rect x="1156" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="1165" y="351" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="1165" y="373" width="3" height="4" fill="#ffe9c2" opacity="0.74" />
      <rect x="1147" y="333" width="13" height="12" fill="#6e7896" />
      <rect x="1147" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="1156" y="384" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="1147" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.57" />
      <rect x="1173" y="293" width="30" height="131" fill="#6e7896" />
      <rect x="1188" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="1197" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.64" />
      <rect x="1197" y="411" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="1179" y="356" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="1188" y="345" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="1188" y="356" width="3" height="4" fill="#ffe9c2" opacity="0.59" />
      <rect x="1179" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.86" />
      <rect x="1179" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="1205" y="335" width="29" height="89" fill="#6e7896" />
      <rect x="1211" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="1220" y="398" width="3" height="4" fill="#ffe9c2" opacity="0.88" />
      <rect x="1229" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="1211" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="1220" y="354" width="3" height="4" fill="#ffe9c2" opacity="0.88" />
      <rect x="1237" y="344" width="29" height="80" fill="#6e7896" />
      <rect x="1252" y="407" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="1243" y="385" width="3" height="4" fill="#ffe9c2" opacity="0.84" />
      <rect x="1243" y="352" width="3" height="4" fill="#ffe9c2" opacity="0.74" />
      <rect x="1252" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.98" />
      <rect x="1271" y="330" width="24" height="94" fill="#6e7896" />
      <rect x="1286" y="393" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="1277" y="371" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="1277" y="320" width="12" height="12" fill="#6e7896" />
      <rect x="1297" y="311" width="24" height="113" fill="#6e7896" />
      <rect x="1303" y="363" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="1303" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.57" />
      <rect x="1312" y="319" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="1303" y="330" width="3" height="4" fill="#f6d7a0" opacity="0.67" />
      <rect x="1303" y="341" width="3" height="4" fill="#ffe9c2" opacity="0.74" />
      <rect x="1312" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      </g>
      <g id="mid">
      <rect x="0" y="400" width="40" height="74" fill="#4c5674" />
      <rect x="-1" y="397" width="42" height="5" rx="2" fill="#cfd6ea" />
      <rect x="6" y="408" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="30" y="436" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="10" y="390" width="20" height="12" fill="#4c5674" />
      <rect x="9" y="387" width="22" height="5" rx="2" fill="#cfd6ea" />
      <rect x="18" y="422" width="5" height="6" fill="#f2c27c" opacity="0.86" />
      <rect x="46" y="342" width="65" height="132" fill="#4c5674" />
      <rect x="45" y="339" width="67" height="5" rx="2" fill="#cfd6ea" />
      <rect x="52" y="420" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="88" y="364" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="52" y="462" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="88" y="350" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="62" y="332" width="32" height="12" fill="#4c5674" />
      <rect x="61" y="329" width="34" height="5" rx="2" fill="#cfd6ea" />
      <rect x="76" y="378" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="64" y="392" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="88" y="406" width="5" height="6" fill="#ffdda8" opacity="0.94" />
      <rect x="52" y="434" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="64" y="434" width="5" height="6" fill="#f2c27c" opacity="0.97" />
      <rect x="76" y="434" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="52" y="448" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="116" y="305" width="58" height="169" fill="#4c5674" />
      <rect x="115" y="302" width="60" height="5" rx="2" fill="#cfd6ea" />
      <rect x="122" y="411" width="5" height="6" fill="#ffdda8" opacity="0.94" />
      <rect x="134" y="453" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="158" y="341" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="146" y="397" width="5" height="6" fill="#ffdda8" opacity="0.63" />
      <rect x="134" y="425" width="5" height="6" fill="#ffdda8" opacity="0.68" />
      <rect x="134" y="411" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="122" y="369" width="5" height="6" fill="#ffdda8" opacity="0.59" />
      <rect x="122" y="439" width="5" height="6" fill="#ffdda8" opacity="0.81" />
      <rect x="134" y="439" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="146" y="313" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="122" y="327" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="134" y="341" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="146" y="341" width="5" height="6" fill="#ffdda8" opacity="0.88" />
      <rect x="134" y="355" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="146" y="355" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="146" y="369" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="134" y="383" width="5" height="6" fill="#f2c27c" opacity="0.75" />
      <rect x="134" y="397" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="122" y="453" width="5" height="6" fill="#ffdda8" opacity="0.88" />
      <rect x="158" y="453" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="178" y="333" width="83" height="141" fill="#4c5674" />
      <rect x="177" y="330" width="85" height="5" rx="2" fill="#cfd6ea" />
      <rect x="196" y="383" width="5" height="6" fill="#ffdda8" opacity="0.76" />
      <rect x="220" y="369" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="220" y="383" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="244" y="383" width="5" height="6" fill="#f2c27c" opacity="0.90" />
      <rect x="232" y="439" width="5" height="6" fill="#ffdda8" opacity="0.57" />
      <rect x="196" y="425" width="5" height="6" fill="#ffdda8" opacity="0.76" />
      <rect x="220" y="425" width="5" height="6" fill="#ffdda8" opacity="0.93" />
      <rect x="244" y="355" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="244" y="425" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="184" y="341" width="5" height="6" fill="#f2c27c" opacity="0.91" />
      <rect x="196" y="341" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="220" y="341" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="196" y="355" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="220" y="355" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="184" y="369" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="232" y="369" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="196" y="397" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="184" y="411" width="5" height="6" fill="#ffdda8" opacity="0.96" />
      <rect x="220" y="439" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="244" y="439" width="5" height="6" fill="#f2c27c" opacity="0.69" />
      <rect x="208" y="453" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="232" y="453" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="267" y="388" width="81" height="86" fill="#4c5674" />
      <rect x="266" y="385" width="83" height="5" rx="2" fill="#cfd6ea" />
      <rect x="297" y="396" width="5" height="6" fill="#ffdda8" opacity="0.59" />
      <rect x="321" y="438" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="273" y="396" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="285" y="438" width="5" height="6" fill="#ffdda8" opacity="0.62" />
      <rect x="287" y="378" width="40" height="12" fill="#4c5674" />
      <rect x="286" y="375" width="42" height="5" rx="2" fill="#cfd6ea" />
      <rect x="285" y="396" width="5" height="6" fill="#ffdda8" opacity="0.93" />
      <rect x="273" y="424" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="297" y="424" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="309" y="452" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="353" y="396" width="83" height="78" fill="#4c5674" />
      <rect x="352" y="393" width="85" height="5" rx="2" fill="#cfd6ea" />
      <rect x="359" y="404" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="371" y="460" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="407" y="404" width="5" height="6" fill="#ffdda8" opacity="0.92" />
      <rect x="419" y="432" width="5" height="6" fill="#ffdda8" opacity="0.81" />
      <rect x="407" y="418" width="5" height="6" fill="#ffdda8" opacity="0.70" />
      <rect className="winter-window-a" style={{ animationDuration: "79s", animationDelay: "-48.8s" }} x="371" y="446" width="5" height="6" fill="#ffdda8" opacity="0.62" />
      <rect x="383" y="404" width="5" height="6" fill="#ffdda8" opacity="0.75" />
      <rect x="431" y="418" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="407" y="460" width="5" height="6" fill="#f2c27c" opacity="0.87" />
      <rect x="373" y="386" width="41" height="12" fill="#4c5674" />
      <rect x="372" y="383" width="43" height="5" rx="2" fill="#cfd6ea" />
      <rect x="371" y="418" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="395" y="418" width="5" height="6" fill="#ffdda8" opacity="0.62" />
      <rect x="407" y="432" width="5" height="6" fill="#f2c27c" opacity="0.96" />
      <rect x="383" y="446" width="5" height="6" fill="#f2c27c" opacity="0.75" />
      <rect x="439" y="363" width="41" height="111" fill="#4c5674" />
      <rect x="438" y="360" width="43" height="5" rx="2" fill="#cfd6ea" />
      <rect x="445" y="413" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="445" y="455" width="5" height="6" fill="#f2c27c" opacity="0.55" />
      <rect x="457" y="427" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="457" y="441" width="5" height="6" fill="#ffdda8" opacity="0.93" />
      <rect x="469" y="413" width="5" height="6" fill="#ffdda8" opacity="0.67" />
      <rect x="469" y="371" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="469" y="427" width="5" height="6" fill="#ffdda8" opacity="0.89" />
      <rect x="483" y="340" width="76" height="134" fill="#4c5674" />
      <rect x="482" y="337" width="78" height="5" rx="2" fill="#cfd6ea" />
      <rect x="513" y="404" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="537" y="362" width="5" height="6" fill="#ffdda8" opacity="0.69" />
      <rect x="537" y="390" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="501" y="348" width="5" height="6" fill="#f2c27c" opacity="0.82" />
      <rect x="525" y="432" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="513" y="460" width="5" height="6" fill="#f2c27c" opacity="0.75" />
      <rect x="537" y="348" width="5" height="6" fill="#f2c27c" opacity="0.92" />
      <rect x="489" y="362" width="5" height="6" fill="#ffdda8" opacity="0.58" />
      <rect x="549" y="446" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="525" y="348" width="5" height="6" fill="#ffdda8" opacity="0.85" />
      <rect x="501" y="404" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="525" y="404" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="489" y="418" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="513" y="418" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="525" y="418" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="566" y="304" width="43" height="170" fill="#4c5674" />
      <rect x="565" y="301" width="45" height="5" rx="2" fill="#cfd6ea" />
      <rect x="572" y="452" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="596" y="312" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="584" y="368" width="5" height="6" fill="#f2c27c" opacity="0.81" />
      <rect x="584" y="382" width="5" height="6" fill="#f2c27c" opacity="0.87" />
      <rect x="584" y="452" width="5" height="6" fill="#ffdda8" opacity="0.82" />
      <rect x="596" y="354" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="596" y="410" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="572" y="424" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="584" y="326" width="5" height="6" fill="#f2c27c" opacity="0.86" />
      <rect x="584" y="354" width="5" height="6" fill="#ffdda8" opacity="0.78" />
      <rect x="596" y="326" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="596" y="368" width="5" height="6" fill="#ffdda8" opacity="0.84" />
      <rect x="596" y="452" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="576" y="294" width="21" height="12" fill="#4c5674" />
      <rect x="575" y="291" width="23" height="5" rx="2" fill="#cfd6ea" />
      <rect x="572" y="354" width="5" height="6" fill="#ffdda8" opacity="0.73" />
      <rect x="572" y="396" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="612" y="305" width="84" height="169" fill="#4c5674" />
      <rect x="611" y="302" width="86" height="5" rx="2" fill="#cfd6ea" />
      <rect x="642" y="341" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="654" y="327" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="666" y="397" width="5" height="6" fill="#f2c27c" opacity="0.70" />
      <rect x="618" y="355" width="5" height="6" fill="#f2c27c" opacity="0.64" />
      <rect x="666" y="439" width="5" height="6" fill="#ffdda8" opacity="0.55" />
      <rect x="678" y="369" width="5" height="6" fill="#f2c27c" opacity="0.88" />
      <rect x="690" y="439" width="5" height="6" fill="#ffdda8" opacity="0.63" />
      <rect x="618" y="369" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="690" y="313" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="618" y="411" width="5" height="6" fill="#ffdda8" opacity="0.73" />
      <rect x="618" y="425" width="5" height="6" fill="#ffdda8" opacity="0.88" />
      <rect className="winter-window-a" style={{ animationDuration: "119s", animationDelay: "-90.7s" }} x="690" y="383" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="654" y="439" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect className="winter-window-b" style={{ animationDuration: "97s", animationDelay: "-27.1s" }} x="666" y="369" width="5" height="6" fill="#ffdda8" opacity="0.63" />
      <rect x="678" y="383" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="690" y="369" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="633" y="295" width="42" height="12" fill="#4c5674" />
      <rect x="632" y="292" width="44" height="5" rx="2" fill="#cfd6ea" />
      <rect x="654" y="313" width="5" height="6" fill="#f2c27c" opacity="0.61" />
      <rect x="630" y="327" width="5" height="6" fill="#ffdda8" opacity="0.77" />
      <rect x="642" y="327" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="666" y="327" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="654" y="341" width="5" height="6" fill="#ffdda8" opacity="0.91" />
      <rect x="654" y="355" width="5" height="6" fill="#f2c27c" opacity="1.00" />
      <rect x="630" y="383" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="618" y="397" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="642" y="397" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="678" y="397" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="654" y="411" width="5" height="6" fill="#ffdda8" opacity="0.76" />
      <rect x="678" y="425" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="642" y="439" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="678" y="439" width="5" height="6" fill="#ffdda8" opacity="0.90" />
      <rect x="654" y="453" width="5" height="6" fill="#f2c27c" opacity="0.92" />
      <rect x="702" y="317" width="87" height="157" fill="#4c5674" />
      <rect x="701" y="314" width="89" height="5" rx="2" fill="#cfd6ea" />
      <rect x="708" y="367" width="5" height="6" fill="#ffdda8" opacity="0.55" />
      <rect x="720" y="353" width="5" height="6" fill="#ffdda8" opacity="0.56" />
      <rect x="768" y="353" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="780" y="339" width="5" height="6" fill="#ffdda8" opacity="0.88" />
      <rect x="732" y="353" width="5" height="6" fill="#ffdda8" opacity="0.79" />
      <rect x="780" y="325" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="720" y="325" width="5" height="6" fill="#ffdda8" opacity="0.69" />
      <rect x="732" y="451" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect className="winter-window-c" style={{ animationDuration: "83s", animationDelay: "-20.7s" }} x="744" y="339" width="5" height="6" fill="#ffdda8" opacity="0.67" />
      <rect x="768" y="325" width="5" height="6" fill="#ffdda8" opacity="0.82" />
      <rect x="780" y="451" width="5" height="6" fill="#ffdda8" opacity="0.67" />
      <rect x="708" y="451" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="732" y="395" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="768" y="423" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="744" y="325" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="756" y="325" width="5" height="6" fill="#ffdda8" opacity="0.93" />
      <rect x="708" y="353" width="5" height="6" fill="#ffdda8" opacity="0.99" />
      <rect x="756" y="367" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="744" y="381" width="5" height="6" fill="#f2c27c" opacity="0.64" />
      <rect x="756" y="381" width="5" height="6" fill="#ffdda8" opacity="0.75" />
      <rect x="768" y="381" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="744" y="409" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="708" y="423" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="732" y="423" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="720" y="437" width="5" height="6" fill="#f2c27c" opacity="0.64" />
      <rect x="744" y="451" width="5" height="6" fill="#ffdda8" opacity="0.69" />
      <rect x="792" y="338" width="67" height="136" fill="#4c5674" />
      <rect x="791" y="335" width="69" height="5" rx="2" fill="#cfd6ea" />
      <rect x="846" y="374" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="846" y="444" width="5" height="6" fill="#ffdda8" opacity="0.79" />
      <rect x="834" y="444" width="5" height="6" fill="#f2c27c" opacity="0.75" />
      <rect x="834" y="458" width="5" height="6" fill="#ffdda8" opacity="0.76" />
      <rect x="798" y="346" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="798" y="374" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="810" y="444" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="846" y="346" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="810" y="346" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="810" y="360" width="5" height="6" fill="#ffdda8" opacity="0.98" />
      <rect className="winter-window-a" style={{ animationDuration: "130s", animationDelay: "-49.5s" }} x="822" y="388" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="822" y="402" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="798" y="416" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="822" y="416" width="5" height="6" fill="#ffdda8" opacity="0.95" />
      <rect x="810" y="430" width="5" height="6" fill="#f2c27c" opacity="0.61" />
      <rect x="864" y="362" width="79" height="112" fill="#4c5674" />
      <rect x="863" y="359" width="81" height="5" rx="2" fill="#cfd6ea" />
      <rect x="870" y="398" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="882" y="412" width="5" height="6" fill="#ffdda8" opacity="0.64" />
      <rect x="918" y="440" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="930" y="454" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="894" y="398" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="906" y="370" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="930" y="398" width="5" height="6" fill="#f2c27c" opacity="0.70" />
      <rect x="883" y="352" width="39" height="12" fill="#4c5674" />
      <rect x="882" y="349" width="41" height="5" rx="2" fill="#cfd6ea" />
      <rect x="882" y="370" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="894" y="370" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="882" y="384" width="5" height="6" fill="#ffdda8" opacity="0.92" />
      <rect x="906" y="398" width="5" height="6" fill="#f2c27c" opacity="0.99" />
      <rect className="winter-window-a" style={{ animationDuration: "76s", animationDelay: "-8.6s" }} x="870" y="412" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="870" y="440" width="5" height="6" fill="#f2c27c" opacity="0.97" />
      <rect x="894" y="440" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="870" y="454" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="894" y="454" width="5" height="6" fill="#f2c27c" opacity="0.92" />
      <rect x="947" y="320" width="53" height="154" fill="#4c5674" />
      <rect x="946" y="317" width="55" height="5" rx="2" fill="#cfd6ea" />
      <rect x="965" y="398" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="989" y="328" width="5" height="6" fill="#ffdda8" opacity="0.68" />
      <rect x="953" y="356" width="5" height="6" fill="#ffdda8" opacity="0.80" />
      <rect x="953" y="384" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="977" y="384" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="989" y="342" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="965" y="426" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="953" y="328" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="977" y="342" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="965" y="454" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="1005" y="339" width="81" height="135" fill="#4c5674" />
      <rect x="1004" y="336" width="83" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1011" y="445" width="5" height="6" fill="#f2c27c" opacity="0.74" />
      <rect x="1023" y="389" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="1047" y="445" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="1071" y="403" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="1011" y="459" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="1035" y="361" width="5" height="6" fill="#f2c27c" opacity="0.89" />
      <rect x="1059" y="445" width="5" height="6" fill="#ffdda8" opacity="0.88" />
      <rect x="1035" y="375" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="1059" y="417" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="1047" y="347" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="1059" y="347" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="1059" y="361" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="1071" y="375" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="1035" y="389" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="1059" y="389" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="1011" y="431" width="5" height="6" fill="#f2c27c" opacity="0.99" />
      <rect x="1023" y="445" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="1092" y="379" width="63" height="95" fill="#4c5674" />
      <rect x="1091" y="376" width="65" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1098" y="429" width="5" height="6" fill="#ffdda8" opacity="0.58" />
      <rect x="1098" y="443" width="5" height="6" fill="#f2c27c" opacity="0.60" />
      <rect x="1110" y="429" width="5" height="6" fill="#ffdda8" opacity="0.91" />
      <rect x="1098" y="387" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="1146" y="429" width="5" height="6" fill="#f2c27c" opacity="0.92" />
      <rect x="1098" y="401" width="5" height="6" fill="#f2c27c" opacity="0.98" />
      <rect x="1134" y="401" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1098" y="415" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1110" y="415" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="1122" y="415" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="1134" y="429" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="1162" y="407" width="81" height="67" fill="#4c5674" />
      <rect x="1161" y="404" width="83" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1228" y="443" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="1228" y="457" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="1204" y="429" width="5" height="6" fill="#f2c27c" opacity="0.61" />
      <rect x="1192" y="415" width="5" height="6" fill="#ffdda8" opacity="0.61" />
      <rect x="1192" y="429" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1168" y="443" width="5" height="6" fill="#f2c27c" opacity="0.90" />
      <rect x="1216" y="443" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="1245" y="339" width="53" height="135" fill="#4c5674" />
      <rect x="1244" y="336" width="55" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1263" y="347" width="5" height="6" fill="#ffdda8" opacity="0.90" />
      <rect x="1287" y="417" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="1287" y="459" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="1287" y="375" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="1287" y="389" width="5" height="6" fill="#ffdda8" opacity="0.57" />
      <rect x="1287" y="403" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="1275" y="347" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="1251" y="361" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="1275" y="361" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="1251" y="375" width="5" height="6" fill="#f2c27c" opacity="0.70" />
      <rect x="1251" y="389" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="1275" y="431" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="1305" y="399" width="39" height="75" fill="#4c5674" />
      <rect x="1304" y="396" width="41" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1335" y="407" width="5" height="6" fill="#ffdda8" opacity="0.80" />
      <rect x="1311" y="435" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="1323" y="435" width="5" height="6" fill="#ffdda8" opacity="0.80" />
      <rect x="1314" y="389" width="19" height="12" fill="#4c5674" />
      <rect x="1313" y="386" width="21" height="5" rx="2" fill="#cfd6ea" />
      <rect x="1323" y="407" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="1311" y="421" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      </g>
      <g id="near">
      <rect x="0" y="413" width="136" height="131" fill="#2f3650" />
      <rect x="-1" y="410" width="138" height="5" rx="2" fill="#e8edf8" />
      <rect x="22" y="493" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="70" y="439" width="7" height="9" fill="#f0b35a" opacity="0.88" />
      <rect x="70" y="457" width="7" height="9" fill="#f0b35a" opacity="0.61" />
      <rect x="86" y="457" width="7" height="9" fill="#ffd28a" opacity="0.67" />
      <rect x="102" y="439" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="102" y="457" width="7" height="9" fill="#ffd28a" opacity="0.90" />
      <rect x="54" y="457" width="7" height="9" fill="#ffd28a" opacity="0.69" />
      <rect x="22" y="511" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="38" y="475" width="7" height="9" fill="#ffd28a" opacity="0.86" />
      <rect x="102" y="493" width="7" height="9" fill="#f0b35a" opacity="0.93" />
      <rect x="6" y="475" width="7" height="9" fill="#f0b35a" opacity="0.89" />
      <rect x="6" y="493" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="70" y="511" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect x="102" y="475" width="7" height="9" fill="#f0b35a" opacity="0.88" />
      <rect x="6" y="421" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="22" y="457" width="7" height="9" fill="#f0b35a" opacity="0.80" />
      <rect x="22" y="529" width="7" height="9" fill="#f0b35a" opacity="0.85" />
      <rect x="70" y="529" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect x="22" y="439" width="7" height="9" fill="#ffd28a" opacity="0.76" />
      <rect x="38" y="511" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect x="70" y="493" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="86" y="493" width="7" height="9" fill="#ffd28a" opacity="0.55" />
      <rect x="34" y="403" width="68" height="12" fill="#2f3650" />
      <rect x="33" y="400" width="70" height="5" rx="2" fill="#e8edf8" />
      <rect x="102" y="421" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect className="flick" x="118" y="457" width="7" height="9" fill="#ffd28a" opacity="0.90" />
      <rect className="flick" x="54" y="475" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect className="flick" x="86" y="475" width="7" height="9" fill="#ffd28a" opacity="0.96" />
      <rect x="6" y="511" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="118" y="511" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="142" y="400" width="66" height="144" fill="#2f3650" />
      <rect x="141" y="397" width="68" height="5" rx="2" fill="#e8edf8" />
      <rect x="180" y="498" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect x="148" y="426" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect x="180" y="408" width="7" height="9" fill="#ffd28a" opacity="0.74" />
      <rect x="180" y="426" width="7" height="9" fill="#ffd28a" opacity="0.58" />
      <rect x="148" y="408" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect x="180" y="516" width="7" height="9" fill="#ffd28a" opacity="0.95" />
      <rect x="148" y="480" width="7" height="9" fill="#ffd28a" opacity="0.63" />
      <rect x="164" y="426" width="7" height="9" fill="#ffd28a" opacity="0.58" />
      <rect x="158" y="390" width="33" height="12" fill="#2f3650" />
      <rect x="157" y="387" width="35" height="5" rx="2" fill="#e8edf8" />
      <rect x="148" y="498" width="7" height="9" fill="#f0b35a" opacity="0.96" />
      <rect x="164" y="498" width="7" height="9" fill="#f0b35a" opacity="0.85" />
      <rect x="148" y="516" width="7" height="9" fill="#f0b35a" opacity="0.72" />
      <rect x="214" y="392" width="83" height="152" fill="#2f3650" />
      <rect x="213" y="389" width="85" height="5" rx="2" fill="#e8edf8" />
      <rect x="236" y="508" width="7" height="9" fill="#ffd28a" opacity="0.60" />
      <rect x="284" y="436" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="220" y="490" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect x="252" y="436" width="7" height="9" fill="#ffd28a" opacity="0.61" />
      <rect x="268" y="454" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect x="284" y="472" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="236" y="400" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="284" y="526" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="268" y="490" width="7" height="9" fill="#f0b35a" opacity="0.81" />
      <rect x="234" y="382" width="41" height="12" fill="#2f3650" />
      <rect x="233" y="379" width="43" height="5" rx="2" fill="#e8edf8" />
      <rect className="flick" x="252" y="400" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect x="236" y="418" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="252" y="418" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="268" y="418" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect className="flick" x="236" y="436" width="7" height="9" fill="#ffd28a" opacity="0.70" />
      <rect x="252" y="472" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect className="flick" x="268" y="472" width="7" height="9" fill="#ffd28a" opacity="0.90" />
      <rect x="252" y="490" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="302" y="430" width="87" height="114" fill="#2f3650" />
      <rect x="301" y="427" width="89" height="5" rx="2" fill="#e8edf8" />
      <rect className="winter-window-b" style={{ animationDuration: "78s", animationDelay: "-27.7s" }} x="356" y="438" width="7" height="9" fill="#ffd28a" opacity="0.71" />
      <rect x="372" y="474" width="7" height="9" fill="#ffd28a" opacity="0.94" />
      <rect x="308" y="456" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="372" y="528" width="7" height="9" fill="#ffd28a" opacity="0.83" />
      <rect x="308" y="438" width="7" height="9" fill="#f0b35a" opacity="0.72" />
      <rect x="324" y="438" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="324" y="474" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="356" y="510" width="7" height="9" fill="#f0b35a" opacity="0.90" />
      <rect x="323" y="420" width="43" height="12" fill="#2f3650" />
      <rect x="322" y="417" width="45" height="5" rx="2" fill="#e8edf8" />
      <rect className="flick" x="340" y="474" width="7" height="9" fill="#ffd28a" opacity="0.67" />
      <rect className="flick" x="340" y="492" width="7" height="9" fill="#ffd28a" opacity="0.84" />
      <rect x="391" y="438" width="77" height="106" fill="#2f3650" />
      <rect x="390" y="435" width="79" height="5" rx="2" fill="#e8edf8" />
      <rect x="397" y="518" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect x="461" y="518" width="7" height="9" fill="#ffd28a" opacity="0.77" />
      <rect x="461" y="464" width="7" height="9" fill="#ffd28a" opacity="0.87" />
      <rect x="461" y="500" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect x="445" y="500" width="7" height="9" fill="#ffd28a" opacity="0.95" />
      <rect x="461" y="446" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="410" y="428" width="38" height="12" fill="#2f3650" />
      <rect x="409" y="425" width="40" height="5" rx="2" fill="#e8edf8" />
      <rect x="445" y="446" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="397" y="464" width="7" height="9" fill="#f0b35a" opacity="0.57" />
      <rect className="winter-window-c" style={{ animationDuration: "146s", animationDelay: "-103.3s" }} x="413" y="464" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="429" y="464" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="413" y="482" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="429" y="482" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="445" y="482" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect className="winter-window-c" style={{ animationDuration: "108s", animationDelay: "-63.3s" }} x="429" y="518" width="7" height="9" fill="#f0b35a" opacity="0.90" />
      <rect x="475" y="461" width="94" height="83" fill="#2f3650" />
      <rect x="474" y="458" width="96" height="5" rx="2" fill="#e8edf8" />
      <rect x="513" y="487" width="7" height="9" fill="#f0b35a" opacity="0.63" />
      <rect x="529" y="523" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="545" y="523" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="481" y="523" width="7" height="9" fill="#f0b35a" opacity="0.93" />
      <rect className="winter-window-b" style={{ animationDuration: "88s", animationDelay: "-5.7s" }} x="545" y="469" width="7" height="9" fill="#f0b35a" opacity="0.61" />
      <rect className="winter-window-b" style={{ animationDuration: "116s", animationDelay: "-19.3s" }} x="497" y="487" width="7" height="9" fill="#f0b35a" opacity="0.84" />
      <rect className="flick" x="481" y="505" width="7" height="9" fill="#ffd28a" opacity="0.59" />
      <rect x="529" y="505" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="545" y="505" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="575" y="457" width="93" height="87" fill="#2f3650" />
      <rect x="574" y="454" width="95" height="5" rx="2" fill="#e8edf8" />
      <rect x="597" y="465" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="661" y="465" width="7" height="9" fill="#f0b35a" opacity="0.84" />
      <rect x="581" y="501" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect x="597" y="501" width="7" height="9" fill="#ffd28a" opacity="0.94" />
      <rect x="597" y="483" width="7" height="9" fill="#ffd28a" opacity="0.79" />
      <rect x="645" y="501" width="7" height="9" fill="#f0b35a" opacity="0.80" />
      <rect x="661" y="483" width="7" height="9" fill="#f0b35a" opacity="0.55" />
      <rect className="winter-window-b" style={{ animationDuration: "95s", animationDelay: "-28.4s" }} x="645" y="483" width="7" height="9" fill="#ffd28a" opacity="0.73" />
      <rect x="598" y="447" width="46" height="12" fill="#2f3650" />
      <rect x="597" y="444" width="48" height="5" rx="2" fill="#e8edf8" />
      <rect className="flick" x="581" y="483" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      <rect x="613" y="483" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="629" y="483" width="7" height="9" fill="#f0b35a" opacity="0.56" />
      <rect className="winter-window-a" style={{ animationDuration: "150s", animationDelay: "-27.3s" }} x="629" y="501" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect className="flick" x="629" y="519" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="673" y="361" width="129" height="183" fill="#2f3650" />
      <rect x="672" y="358" width="131" height="5" rx="2" fill="#e8edf8" />
      <rect x="711" y="477" width="7" height="9" fill="#f0b35a" opacity="0.55" />
      <rect x="743" y="459" width="7" height="9" fill="#ffd28a" opacity="0.85" />
      <rect x="759" y="387" width="7" height="9" fill="#ffd28a" opacity="0.67" />
      <rect x="775" y="405" width="7" height="9" fill="#ffd28a" opacity="0.78" />
      <rect x="775" y="495" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="727" y="441" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="775" y="369" width="7" height="9" fill="#ffd28a" opacity="0.78" />
      <rect x="695" y="495" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect x="711" y="369" width="7" height="9" fill="#ffd28a" opacity="0.55" />
      <rect x="711" y="423" width="7" height="9" fill="#ffd28a" opacity="0.70" />
      <rect x="775" y="513" width="7" height="9" fill="#f0b35a" opacity="0.93" />
      <rect x="679" y="531" width="7" height="9" fill="#ffd28a" opacity="0.84" />
      <rect x="775" y="531" width="7" height="9" fill="#f0b35a" opacity="0.90" />
      <rect x="679" y="369" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="695" y="369" width="7" height="9" fill="#f0b35a" opacity="0.93" />
      <rect className="flick" x="759" y="369" width="7" height="9" fill="#ffd28a" opacity="0.97" />
      <rect className="flick" x="743" y="387" width="7" height="9" fill="#ffd28a" opacity="0.96" />
      <rect className="winter-window-c" style={{ animationDuration: "95s", animationDelay: "-83.2s" }} x="711" y="405" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="743" y="405" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect x="679" y="423" width="7" height="9" fill="#f0b35a" opacity="0.89" />
      <rect className="flick" x="695" y="441" width="7" height="9" fill="#ffd28a" opacity="0.97" />
      <rect x="711" y="441" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="743" y="441" width="7" height="9" fill="#f0b35a" opacity="0.66" />
      <rect className="flick" x="759" y="441" width="7" height="9" fill="#ffd28a" opacity="0.72" />
      <rect x="775" y="441" width="7" height="9" fill="#f0b35a" opacity="0.57" />
      <rect x="727" y="459" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="775" y="459" width="7" height="9" fill="#f0b35a" opacity="0.88" />
      <rect x="695" y="477" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="727" y="477" width="7" height="9" fill="#f0b35a" opacity="0.84" />
      <rect x="743" y="477" width="7" height="9" fill="#f0b35a" opacity="0.88" />
      <rect x="711" y="495" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="727" y="495" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="743" y="495" width="7" height="9" fill="#f0b35a" opacity="0.55" />
      <rect x="806" y="444" width="133" height="100" fill="#2f3650" />
      <rect x="805" y="441" width="135" height="5" rx="2" fill="#e8edf8" />
      <rect x="844" y="506" width="7" height="9" fill="#f0b35a" opacity="0.90" />
      <rect x="860" y="524" width="7" height="9" fill="#f0b35a" opacity="0.94" />
      <rect x="876" y="452" width="7" height="9" fill="#ffd28a" opacity="0.77" />
      <rect x="908" y="488" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect x="908" y="524" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect x="844" y="488" width="7" height="9" fill="#ffd28a" opacity="0.77" />
      <rect x="860" y="488" width="7" height="9" fill="#f0b35a" opacity="0.68" />
      <rect x="812" y="524" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect x="908" y="506" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      <rect x="924" y="524" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect x="876" y="470" width="7" height="9" fill="#ffd28a" opacity="0.61" />
      <rect x="876" y="524" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="860" y="506" width="7" height="9" fill="#f0b35a" opacity="0.79" />
      <rect x="839" y="434" width="66" height="12" fill="#2f3650" />
      <rect x="838" y="431" width="68" height="5" rx="2" fill="#e8edf8" />
      <rect x="812" y="470" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect className="flick" x="844" y="470" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect className="flick" x="860" y="470" width="7" height="9" fill="#ffd28a" opacity="0.72" />
      <rect x="908" y="470" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="812" y="488" width="7" height="9" fill="#f0b35a" opacity="0.70" />
      <rect x="828" y="488" width="7" height="9" fill="#f0b35a" opacity="0.81" />
      <rect x="946" y="434" width="106" height="110" fill="#2f3650" />
      <rect x="945" y="431" width="108" height="5" rx="2" fill="#e8edf8" />
      <rect x="968" y="514" width="7" height="9" fill="#f0b35a" opacity="0.84" />
      <rect x="984" y="442" width="7" height="9" fill="#ffd28a" opacity="0.78" />
      <rect x="1016" y="442" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="1016" y="496" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="952" y="496" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="1000" y="478" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="1032" y="496" width="7" height="9" fill="#ffd28a" opacity="0.59" />
      <rect x="968" y="496" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="984" y="460" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect className="flick" x="968" y="442" width="7" height="9" fill="#ffd28a" opacity="0.86" />
      <rect x="1000" y="442" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="952" y="478" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect x="1032" y="478" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect className="flick" x="1000" y="496" width="7" height="9" fill="#ffd28a" opacity="0.86" />
      <rect x="984" y="514" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="1000" y="514" width="7" height="9" fill="#f0b35a" opacity="0.60" />
      <rect x="1057" y="378" width="66" height="166" fill="#2f3650" />
      <rect x="1056" y="375" width="68" height="5" rx="2" fill="#e8edf8" />
      <rect x="1063" y="440" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect x="1095" y="512" width="7" height="9" fill="#ffd28a" opacity="0.87" />
      <rect x="1111" y="386" width="7" height="9" fill="#f0b35a" opacity="0.79" />
      <rect x="1063" y="404" width="7" height="9" fill="#f0b35a" opacity="0.95" />
      <rect x="1063" y="512" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect x="1079" y="404" width="7" height="9" fill="#ffd28a" opacity="0.73" />
      <rect x="1111" y="494" width="7" height="9" fill="#f0b35a" opacity="0.95" />
      <rect x="1063" y="530" width="7" height="9" fill="#f0b35a" opacity="0.81" />
      <rect x="1079" y="458" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      <rect x="1073" y="368" width="33" height="12" fill="#2f3650" />
      <rect x="1072" y="365" width="35" height="5" rx="2" fill="#e8edf8" />
      <rect x="1063" y="422" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect className="flick" x="1095" y="440" width="7" height="9" fill="#ffd28a" opacity="0.94" />
      <rect x="1063" y="458" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="1095" y="458" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect className="flick" x="1079" y="476" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect x="1129" y="403" width="99" height="141" fill="#2f3650" />
      <rect x="1128" y="400" width="101" height="5" rx="2" fill="#e8edf8" />
      <rect x="1199" y="519" width="7" height="9" fill="#ffd28a" opacity="0.59" />
      <rect x="1151" y="411" width="7" height="9" fill="#ffd28a" opacity="0.79" />
      <rect x="1135" y="447" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="1167" y="465" width="7" height="9" fill="#f0b35a" opacity="0.94" />
      <rect x="1215" y="501" width="7" height="9" fill="#f0b35a" opacity="0.70" />
      <rect x="1215" y="519" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="1135" y="411" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="1135" y="465" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="1167" y="483" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="1167" y="519" width="7" height="9" fill="#ffd28a" opacity="0.68" />
      <rect x="1215" y="447" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="1135" y="501" width="7" height="9" fill="#f0b35a" opacity="0.68" />
      <rect x="1167" y="411" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="1167" y="501" width="7" height="9" fill="#ffd28a" opacity="0.62" />
      <rect className="flick" x="1135" y="429" width="7" height="9" fill="#ffd28a" opacity="0.97" />
      <rect x="1183" y="429" width="7" height="9" fill="#f0b35a" opacity="0.60" />
      <rect className="flick" x="1199" y="429" width="7" height="9" fill="#ffd28a" opacity="0.57" />
      <rect x="1151" y="483" width="7" height="9" fill="#f0b35a" opacity="0.89" />
      <rect x="1199" y="483" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect className="flick" x="1199" y="501" width="7" height="9" fill="#ffd28a" opacity="0.57" />
      <rect x="1234" y="433" width="124" height="111" fill="#2f3650" />
      <rect x="1233" y="430" width="126" height="5" rx="2" fill="#e8edf8" />
      <rect x="1240" y="513" width="7" height="9" fill="#ffd28a" opacity="0.68" />
      <rect x="1256" y="513" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="1272" y="477" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect x="1304" y="495" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect x="1288" y="477" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="1256" y="441" width="7" height="9" fill="#ffd28a" opacity="0.58" />
      <rect x="1256" y="495" width="7" height="9" fill="#ffd28a" opacity="0.94" />
      <rect x="1304" y="531" width="7" height="9" fill="#ffd28a" opacity="0.73" />
      <rect x="1336" y="531" width="7" height="9" fill="#ffd28a" opacity="0.70" />
      <rect x="1320" y="477" width="7" height="9" fill="#f0b35a" opacity="0.72" />
      <rect x="1288" y="441" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect x="1336" y="441" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="1256" y="477" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect className="flick" x="1320" y="495" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      </g>

      </g>
      <rect x="40" y="200" width="1250" height="400" fill="url(#haze4)" />
      <g transform="translate(40 0)">
      <g id="trees">
      <ellipse cx="1026" cy="595.6" rx="64.4" ry="7" fill="#5a6aa0" opacity="0.55" filter="url(#blurL4)" />
      <path d="M991.5 616.7 L994.8 542.4 L1005.2 542.4 L1008.5 616.7 Z" fill="#3a2420" />
      <path d="M1000.0 546.2 Q 968.7 507.7 923.8 478.4" fill="none" stroke="#3a2420" strokeWidth="5.8" strokeLinecap="round" />
      <line x1="957.9" y1="503.6" x2="924.4" y2="499.4" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="944.5" y1="492.9" x2="907.8" y2="484.5" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1000.0 546.2 Q 985.5 495.5 966.0 449.3" fill="none" stroke="#3a2420" strokeWidth="5.2" strokeLinecap="round" />
      <line x1="972.7" y1="465.9" x2="948.4" y2="453.8" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="975.7" y1="473.4" x2="987.9" y2="437.3" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M987.8 503.0 Q 980.6 481.7 972.5 461.2" fill="none" stroke="#dfe6f4" strokeOpacity="0.35" strokeWidth="8.6" strokeLinecap="round" />
      <path d="M987.8 503.0 Q 980.6 481.7 972.5 461.2" fill="none" stroke="#f4f7fd" strokeOpacity="0.9" strokeWidth="3.7" strokeLinecap="round" />
      <path d="M1000.0 546.2 Q 983.5 463.6 980.0 401.4" fill="none" stroke="#3a2420" strokeWidth="6.4" strokeLinecap="round" />
      <line x1="987.7" y1="475.4" x2="1013.5" y2="448.2" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="984.4" y1="450.9" x2="1004.7" y2="428.4" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1000.0 546.2 Q 1013.9 465.9 1043.5 411.8" fill="none" stroke="#3a2420" strokeWidth="5.8" strokeLinecap="round" />
      <line x1="1030.1" y1="439.4" x2="1057.2" y2="420.2" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="1032.1" y1="434.8" x2="1051.8" y2="424.3" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="1015.6" y1="479.4" x2="1005.4" y2="450.7" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1000.0 546.2 Q 1039.2 503.6 1099.0 475.0" fill="none" stroke="#3a2420" strokeWidth="5.1" strokeLinecap="round" />
      <line x1="1044.6" y1="506.9" x2="1052.7" y2="472.7" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="1074.5" y1="487.8" x2="1083.3" y2="460.9" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="1073.9" y1="488.2" x2="1103.2" y2="487.5" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1032.8 511.9 Q 1054.9 494.4 1081.4 480.0" fill="none" stroke="#dfe6f4" strokeOpacity="0.35" strokeWidth="7.3" strokeLinecap="round" />
      <path d="M1032.8 511.9 Q 1054.9 494.4 1081.4 480.0" fill="none" stroke="#f4f7fd" strokeOpacity="0.9" strokeWidth="3.1" strokeLinecap="round" />
      <ellipse cx="1226" cy="598.4" rx="71.6" ry="7" fill="#5a6aa0" opacity="0.55" filter="url(#blurL4)" />
      <path d="M1190.5 619.3 L1194.2 535.6 L1205.8 535.6 L1209.5 619.3 Z" fill="#3a2420" />
      <path d="M1200.0 539.8 Q 1153.9 495.8 1094.0 462.3" fill="none" stroke="#3a2420" strokeWidth="5.4" strokeLinecap="round" />
      <line x1="1153.5" y1="500.7" x2="1149.3" y2="464.1" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <line x1="1118.9" y1="477.1" x2="1109.7" y2="443.4" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <line x1="1148.3" y1="496.8" x2="1106.5" y2="497.3" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <path d="M1155.5 497.8 Q 1126.8 476.2 1094.0 457.9" fill="none" stroke="#dfe6f4" strokeOpacity="0.35" strokeWidth="8.3" strokeLinecap="round" />
      <path d="M1155.5 497.8 Q 1126.8 476.2 1094.0 457.9" fill="none" stroke="#f4f7fd" strokeOpacity="0.9" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M1200.0 539.8 Q 1179.8 449.7 1151.4 390.2" fill="none" stroke="#3a2420" strokeWidth="5.7" strokeLinecap="round" />
      <line x1="1177.5" y1="456.4" x2="1156.7" y2="439.1" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <path d="M1200.0 539.8 Q 1209.1 448.6 1227.9 373.9" fill="none" stroke="#3a2420" strokeWidth="6.7" strokeLinecap="round" />
      <line x1="1219.3" y1="411.5" x2="1245.6" y2="395.1" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <line x1="1214.4" y1="436.2" x2="1243.3" y2="410.8" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <path d="M1200.0 539.8 Q 1235.1 484.2 1303.6 459.1" fill="none" stroke="#3a2420" strokeWidth="7.7" strokeLinecap="round" />
      <line x1="1249.6" y1="487.3" x2="1283.1" y2="484.5" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      <line x1="1248.3" y1="488.2" x2="1255.0" y2="446.8" stroke="#3a2420" strokeWidth="3.0" strokeLinecap="round" />
      </g>
      <g id="snowman" transform="translate(846 596) scale(1.25) translate(-905 -596)"><ellipse cx="932" cy="592" rx="34" ry="6" fill="#5a6aa0" opacity="0.6" filter="url(#blurS4)" /><line x1="888" y1="528" x2="866" y2="513" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" /><line x1="874" y1="518" x2="869" y2="508" stroke="#3a2420" strokeWidth="2" strokeLinecap="round" /><line x1="922" y1="528" x2="944" y2="515" stroke="#3a2420" strokeWidth="2.6" strokeLinecap="round" /><line x1="936" y1="520" x2="942" y2="509" stroke="#3a2420" strokeWidth="2" strokeLinecap="round" /><circle cx="905" cy="570" r="26" fill="#eef2fb" /><ellipse cx="912" cy="578" rx="17" ry="14" fill="#d5ddef" fillOpacity="0.8" /><circle cx="905" cy="532" r="19" fill="#eef2fb" /><ellipse cx="910" cy="538" rx="12" ry="10" fill="#d5ddef" fillOpacity="0.8" /><circle cx="905" cy="502" r="14" fill="#eef2fb" /><ellipse cx="909" cy="506" rx="8.5" ry="7" fill="#d5ddef" fillOpacity="0.8" /><rect x="913" y="514" width="8" height="21" rx="3" fill="#a83a34" transform="rotate(-8 917 514)" /><rect x="889" y="510" width="32" height="9" rx="4.5" fill="#c8483f" /><circle cx="905" cy="526" r="2" fill="#1b1e2a" /><circle cx="905" cy="536" r="2" fill="#1b1e2a" /><circle cx="905" cy="546" r="2" fill="#1b1e2a" /><circle cx="900" cy="499" r="1.9" fill="#1b1e2a" /><circle cx="910" cy="499" r="1.9" fill="#1b1e2a" /><polygon points="905,502 921,506 905,508" fill="#f08a3a" /><rect x="889" y="487" width="32" height="5" rx="2.5" fill="#2a2030" /><rect x="895" y="467" width="20" height="21" rx="2" fill="#2a2030" /><rect x="895" y="482" width="20" height="4" fill="#c8483f" /><ellipse cx="905" cy="467" rx="10.5" ry="3" fill="#eef2fb" /></g>
      </g>
      <g transform="translate(40 0)">
      <g id="snow">
      <g className="winter-snow-far">
      <circle cx="275" cy="582" r="1.7" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="275" cy="-18" r="1.7" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="522" cy="120" r="1.4" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="522" cy="-480" r="1.4" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="777" cy="214" r="1.1" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="777" cy="-386" r="1.1" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="798" cy="443" r="1.5" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="798" cy="-157" r="1.5" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="912" cy="272" r="1.6" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="912" cy="-328" r="1.6" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="209" cy="325" r="1.0" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="209" cy="-275" r="1.0" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="1108" cy="9" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="1108" cy="-591" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="443" cy="432" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="443" cy="-168" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="896" cy="507" r="1.4" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="896" cy="-93" r="1.4" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="448" cy="470" r="1.8" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="448" cy="-130" r="1.8" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="852" cy="569" r="1.7" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="852" cy="-31" r="1.7" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="607" cy="123" r="1.6" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="607" cy="-477" r="1.6" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1025" cy="432" r="1.4" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1025" cy="-168" r="1.4" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="388" cy="310" r="1.2" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="388" cy="-290" r="1.2" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1022" cy="517" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1022" cy="-83" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="983" cy="248" r="1.6" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="983" cy="-352" r="1.6" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="354" cy="375" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="354" cy="-225" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="767" cy="88" r="1.4" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="767" cy="-512" r="1.4" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="335" cy="533" r="1.7" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="335" cy="-67" r="1.7" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="60" cy="480" r="1.0" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="60" cy="-120" r="1.0" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1214" cy="592" r="1.3" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="1214" cy="-8" r="1.3" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="1028" cy="232" r="1.8" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="1028" cy="-368" r="1.8" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="1105" cy="561" r="1.2" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="1105" cy="-39" r="1.2" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="1183" cy="361" r="1.4" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="1183" cy="-239" r="1.4" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="1122" cy="5" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1122" cy="-595" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1049" cy="132" r="1.4" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="1049" cy="-468" r="1.4" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="872" cy="57" r="1.4" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="872" cy="-543" r="1.4" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1135" cy="204" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="1135" cy="-396" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="730" cy="424" r="1.3" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="730" cy="-176" r="1.3" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="678" cy="469" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="678" cy="-131" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="362" cy="563" r="1.5" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="362" cy="-37" r="1.5" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1128" cy="261" r="1.0" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1128" cy="-339" r="1.0" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="144" cy="85" r="1.7" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="144" cy="-515" r="1.7" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="575" cy="255" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="575" cy="-345" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="378" cy="352" r="1.2" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="378" cy="-248" r="1.2" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="522" cy="540" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="522" cy="-60" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="603" cy="465" r="1.6" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="603" cy="-135" r="1.6" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="233" cy="24" r="1.2" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="233" cy="-576" r="1.2" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="385" cy="264" r="1.1" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="385" cy="-336" r="1.1" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1044" cy="214" r="1.8" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="1044" cy="-386" r="1.8" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="42" cy="230" r="1.0" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="42" cy="-370" r="1.0" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="328" cy="456" r="1.6" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="328" cy="-144" r="1.6" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1115" cy="225" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1115" cy="-375" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1057" cy="461" r="1.2" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1057" cy="-139" r="1.2" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="808" cy="589" r="1.6" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="808" cy="-11" r="1.6" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="873" cy="60" r="1.6" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="873" cy="-540" r="1.6" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="434" cy="48" r="1.2" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="434" cy="-552" r="1.2" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="635" cy="305" r="1.6" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="635" cy="-295" r="1.6" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="516" cy="133" r="1.0" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="516" cy="-467" r="1.0" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="77" cy="222" r="1.8" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="77" cy="-378" r="1.8" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="351" cy="521" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="351" cy="-79" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="202" cy="210" r="1.5" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="202" cy="-390" r="1.5" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1211" cy="198" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1211" cy="-402" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="798" cy="303" r="1.4" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="798" cy="-297" r="1.4" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="823" cy="288" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="823" cy="-312" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="671" cy="576" r="1.6" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="671" cy="-24" r="1.6" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="436" cy="272" r="1.5" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="436" cy="-328" r="1.5" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1121" cy="352" r="1.7" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1121" cy="-248" r="1.7" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1094" cy="496" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="1094" cy="-104" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="133" cy="41" r="1.1" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="133" cy="-559" r="1.1" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="1102" cy="218" r="1.2" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1102" cy="-382" r="1.2" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1036" cy="261" r="1.3" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1036" cy="-339" r="1.3" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="596" cy="240" r="1.7" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="596" cy="-360" r="1.7" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="1001" cy="138" r="1.5" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="1001" cy="-462" r="1.5" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="656" cy="40" r="1.3" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="656" cy="-560" r="1.3" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="301" cy="128" r="1.3" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="301" cy="-472" r="1.3" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="774" cy="78" r="1.5" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="774" cy="-522" r="1.5" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="167" cy="273" r="1.3" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="167" cy="-327" r="1.3" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1094" cy="117" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1094" cy="-483" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="93" cy="302" r="1.0" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="93" cy="-298" r="1.0" fill="#ffffff" fillOpacity="0.53" />
      </g>
      <g className="winter-snow-mid">
      <circle cx="115" cy="93" r="1.9" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="115" cy="-507" r="1.9" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="631" cy="257" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="631" cy="-343" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1190" cy="162" r="2.8" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1190" cy="-438" r="2.8" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1042" cy="380" r="2.3" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="1042" cy="-220" r="2.3" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="549" cy="36" r="2.7" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="549" cy="-564" r="2.7" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="652" cy="389" r="2.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="652" cy="-211" r="2.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="336" cy="573" r="2.0" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="336" cy="-27" r="2.0" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="361" cy="332" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="361" cy="-268" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="736" cy="526" r="2.5" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="736" cy="-74" r="2.5" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="912" cy="424" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="912" cy="-176" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="745" cy="362" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="745" cy="-238" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="912" cy="165" r="2.8" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="912" cy="-435" r="2.8" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="944" cy="543" r="2.0" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="944" cy="-57" r="2.0" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="1020" cy="512" r="2.3" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1020" cy="-88" r="2.3" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="931" cy="472" r="2.2" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="931" cy="-128" r="2.2" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="1141" cy="467" r="2.3" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="1141" cy="-133" r="2.3" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="664" cy="170" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="664" cy="-430" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="982" cy="316" r="2.1" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="982" cy="-284" r="2.1" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1032" cy="575" r="2.3" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1032" cy="-25" r="2.3" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1204" cy="416" r="2.1" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="1204" cy="-184" r="2.1" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="1048" cy="375" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1048" cy="-225" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="154" cy="349" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="154" cy="-251" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="391" cy="108" r="1.9" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="391" cy="-492" r="1.9" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="559" cy="232" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="559" cy="-368" r="2.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="1069" cy="139" r="2.7" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="1069" cy="-461" r="2.7" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="431" cy="61" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="431" cy="-539" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="65" cy="58" r="2.2" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="65" cy="-542" r="2.2" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="48" cy="84" r="1.9" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="48" cy="-516" r="1.9" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="83" cy="21" r="2.2" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="83" cy="-579" r="2.2" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="321" cy="188" r="2.3" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="321" cy="-412" r="2.3" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="1207" cy="44" r="2.6" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="1207" cy="-556" r="2.6" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="74" cy="4" r="2.1" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="74" cy="-596" r="2.1" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="231" cy="292" r="2.1" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="231" cy="-308" r="2.1" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="918" cy="564" r="2.6" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="918" cy="-36" r="2.6" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="540" cy="411" r="2.7" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="540" cy="-189" r="2.7" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="968" cy="230" r="1.9" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="968" cy="-370" r="1.9" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="208" cy="24" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="208" cy="-576" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="261" cy="530" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="261" cy="-70" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="1054" cy="335" r="1.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="1054" cy="-265" r="1.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="530" cy="268" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="530" cy="-332" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="36" cy="571" r="2.8" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="36" cy="-29" r="2.8" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="518" cy="34" r="1.9" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="518" cy="-566" r="1.9" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="928" cy="237" r="2.3" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="928" cy="-363" r="2.3" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="64" cy="252" r="2.0" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="64" cy="-348" r="2.0" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="513" cy="82" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="513" cy="-518" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      </g>
      <g className="winter-snow-near">
      <circle cx="487" cy="557" r="3.2" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="487" cy="-43" r="3.2" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="970" cy="594" r="3.1" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="970" cy="-6" r="3.1" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="960" cy="265" r="3.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="960" cy="-335" r="3.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="963" cy="553" r="4.3" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="963" cy="-47" r="4.3" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="308" cy="237" r="4.0" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="308" cy="-363" r="4.0" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="1071" cy="399" r="4.2" fill="#ffffff" fillOpacity="0.88" />
      <circle cx="1071" cy="-201" r="4.2" fill="#ffffff" fillOpacity="0.88" />
      <circle cx="131" cy="163" r="4.2" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="131" cy="-437" r="4.2" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="616" cy="31" r="4.3" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="616" cy="-569" r="4.3" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="1218" cy="396" r="4.1" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="1218" cy="-204" r="4.1" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="808" cy="590" r="3.7" fill="#ffffff" fillOpacity="0.94" />
      <circle cx="808" cy="-10" r="3.7" fill="#ffffff" fillOpacity="0.94" />
      <circle cx="748" cy="99" r="3.1" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="748" cy="-501" r="3.1" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="528" cy="446" r="4.2" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="528" cy="-154" r="4.2" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="862" cy="519" r="4.3" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="862" cy="-81" r="4.3" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="1093" cy="599" r="3.7" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="1093" cy="-1" r="3.7" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="689" cy="29" r="4.4" fill="#ffffff" fillOpacity="0.95" />
      <circle cx="689" cy="-571" r="4.4" fill="#ffffff" fillOpacity="0.95" />
      <circle cx="334" cy="334" r="4.5" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="334" cy="-266" r="4.5" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="1165" cy="106" r="4.1" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="1165" cy="-494" r="4.1" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="1174" cy="273" r="3.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1174" cy="-327" r="3.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="990" cy="90" r="3.6" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="990" cy="-510" r="3.6" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="308" cy="20" r="3.5" fill="#ffffff" fillOpacity="0.9" />
      <circle cx="308" cy="-580" r="3.5" fill="#ffffff" fillOpacity="0.9" />
      <circle cx="243" cy="45" r="4.0" fill="#ffffff" fillOpacity="0.9" />
      <circle cx="243" cy="-555" r="4.0" fill="#ffffff" fillOpacity="0.9" />
      <circle cx="773" cy="600" r="3.5" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="773" cy="0" r="3.5" fill="#ffffff" fillOpacity="0.93" />
      </g></g>

      </g>
      <g transform="translate(40 0)">
      </g>
      <path d="M40 600 L40 586 Q 200 574 380 586 T 760 584 T 1100 586 T 1290 582 L1290 600 Z" fill="#eef2fb" />
      <rect x="40" y="0" width="1250" height="600" fill="url(#glass4)" />
    </Room>
  );
}
