/** The Room in Summer (#454, #466): a warm sunset, a large sun, soft wisps across its lower half, that gives light (soft rays that turn, a halo, a spill over the far buildings), small stars pulsing in the top of the sky, white gulls crossing, a lawn with a broken hedge under the buildings, two green trees, warm on the side toward the sun; the room in warm orange and lit by the window, a faint slant of the sunset across the desk, its lamp off, orange juice with ice on the desk, drops running down the glass.
 *  Generated from the canvas board "Room, Summer" (SeasonRoomSummer11.dc.html); its moving layers are the classes in summer.css and room.css. */
import { MantelLamp, MantelLampDefs } from "./Mantel";
import Room, { type RoomPalette } from "./Room";
import "./summer.css";

/** The Room's colours in Summer: the same room, warmer. */
const ORANGE: RoomPalette = {
  room: "#422411",
  leftWall: "#3c210e",
  jamb: "#381e0d",
  jambEdge: "#72401b",
  sill: "#562e13",
  sillEdge: "#a4632b",
  shelf: "#38220f",
  shelfBoard: "#57361a",
  desk: ["#b0632a", "#8c4d21", "#633617"],
  lamp: "#ffa94a",
  breast: ["#6a4426", "#57361a"],
  brick: "#3e2612",
  brickLit: "#c89a6a",
};

/** Orange juice with ice, a straw and a slice on the rim, where the mug stands in the other seasons. */
function Juice() {
  return (
    <g>
    <ellipse cx="470" cy="712" rx="78" ry="18" fill="#c9a06a" />
    <ellipse cx="470" cy="708" rx="78" ry="18" fill="#e0b57a" />
    <line x1="488" y1="698" x2="522" y2="548" stroke="#e05a6a" strokeWidth="6" strokeLinecap="round" />
    <path d="M430 632 L510 632 L503 704 L437 704 Z" fill="#f59a2e" />
    <ellipse cx="470" cy="704" rx="33" ry="6" fill="#e0852a" />
    <ellipse cx="470" cy="632" rx="40" ry="8" fill="#ffb347" />
    <g className="summer-ice"><rect x="443" y="620" width="21" height="21" rx="4" fill="#ffffff" fillOpacity="0.55" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.5" transform="rotate(-12 453 630)" /></g>
    <g className="summer-ice summer-ice-1"><rect x="470" y="624" width="20" height="20" rx="4" fill="#ffffff" fillOpacity="0.5" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.5" transform="rotate(14 480 634)" /></g>
    <g className="summer-ice summer-ice-2"><rect x="455" y="644" width="19" height="19" rx="4" fill="#ffffff" fillOpacity="0.3" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.5" transform="rotate(28 464 653)" /></g>
    <path d="M424 596 L516 596 L504 706 L436 706 Z" fill="#ffffff" fillOpacity="0.14" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="2" />
    <g id="condensation"><ellipse cx="441" cy="640" rx="1.6" ry="2.00" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="440.5" cy="639.3" r="0.5" fill="#ffffff" fillOpacity="0.9" /><ellipse cx="497" cy="655" rx="1.9" ry="2.38" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="496.4" cy="654.1" r="0.6" fill="#ffffff" fillOpacity="0.9" /><ellipse cx="452" cy="688" rx="1.4" ry="1.75" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="451.6" cy="687.4" r="0.4" fill="#ffffff" fillOpacity="0.9" /><ellipse cx="489" cy="692" rx="2.2" ry="2.75" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="488.3" cy="691.0" r="0.7" fill="#ffffff" fillOpacity="0.9" /><ellipse cx="470" cy="668" rx="1.5" ry="1.88" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="469.6" cy="667.3" r="0.4" fill="#ffffff" fillOpacity="0.9" /><g className="summer-run" style={{ animationDuration: "11s", animationDelay: "-2s" }}><line x1="447" y1="601" x2="447" y2="610" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2.2" strokeLinecap="round" /><ellipse cx="447" cy="610" rx="2.4" ry="3.00" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="446.3" cy="608.9" r="0.7" fill="#ffffff" fillOpacity="0.9" /></g><g className="summer-run" style={{ animationDuration: "15s", animationDelay: "-9s" }}><line x1="494" y1="607" x2="494" y2="616" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.9" strokeLinecap="round" /><ellipse cx="494" cy="616" rx="2.1" ry="2.62" fill="#ffffff" fillOpacity="0.42" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.7" /><circle cx="493.4" cy="615.1" r="0.6" fill="#ffffff" fillOpacity="0.9" /></g></g>
    <ellipse cx="470" cy="596" rx="46" ry="9" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2" />
    <circle cx="430" cy="594" r="17" fill="#ffb347" stroke="#f08a1e" strokeWidth="4" />
    <path d="M430 579 L430 609 M415 594 L445 594 M419.5 583.5 L440.5 604.5 M440.5 583.5 L419.5 604.5" fill="none" stroke="#ffd58a" strokeWidth="1.6" />
    </g>
  );
}

/** On the mantel: the lamp, off, and a teddy bear in sunglasses and a striped swimsuit where the plant stands the rest of the year. */
function Mantel() {
  return (
    <>
      <MantelLamp lit={false} />
      <g transform="translate(100 0)">
      <ellipse cx="1366" cy="337" rx="34" ry="3.5" fill="#1a0c06" opacity="0.55" filter="url(#blurS4)" />
      <ellipse cx="1366" cy="304" rx="24" ry="26" fill="#b9854f" />
      <ellipse cx="1366" cy="302" rx="13" ry="15" fill="#d6ab78" />
      <path d="M1343 312 Q1366 322 1389 312 L1387 330 Q1366 338 1345 330 Z" fill="#2f8fd0" />
      <path d="M1344 318 Q1366 328 1388 318" fill="none" stroke="#ffffff" strokeWidth="3" />
      <path d="M1345 326 Q1366 335 1387 326" fill="none" stroke="#ffffff" strokeWidth="2" />
      <ellipse cx="1346" cy="326" rx="14" ry="10" fill="#b9854f" />
      <ellipse cx="1386" cy="326" rx="14" ry="10" fill="#b9854f" />
      <ellipse cx="1340" cy="326" rx="6" ry="7" fill="#e3c39a" />
      <ellipse cx="1392" cy="326" rx="6" ry="7" fill="#e3c39a" />
      <ellipse cx="1340" cy="298" rx="8" ry="14" fill="#9a6a3a" transform="rotate(25 1340 298)" />
      <ellipse cx="1392" cy="298" rx="8" ry="14" fill="#9a6a3a" transform="rotate(-25 1392 298)" />
      <circle cx="1349" cy="246" r="9" fill="#9a6a3a" />
      <circle cx="1383" cy="246" r="9" fill="#9a6a3a" />
      <circle cx="1349" cy="246" r="4.5" fill="#e3c39a" />
      <circle cx="1383" cy="246" r="4.5" fill="#e3c39a" />
      <circle cx="1366" cy="262" r="22" fill="#b9854f" />
      <ellipse cx="1366" cy="270" rx="10" ry="8" fill="#e3c39a" />
      <ellipse cx="1366" cy="267" rx="3.5" ry="2.5" fill="#3a2418" />
      <path d="M1361 272 Q1366 277 1371 272" fill="none" stroke="#3a2418" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="1348" y="252" width="15" height="10" rx="4" fill="#15171c" />
      <rect x="1369" y="252" width="15" height="10" rx="4" fill="#15171c" />
      <path d="M1363 255 H1369 M1348 255 L1344 252 M1384 255 L1388 252" stroke="#15171c" strokeWidth="2" />
      <path d="M1351 255 l5 0 M1372 255 l5 0" stroke="#7fa6d6" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </>
  );
}

export default function SummerRoom() {
  return (
    <Room palette={ORANGE} drink={<Juice />} vignette={0.14} mantel={<Mantel />} shadows={{ from: "window", strength: 0.5 }} lampPool={0.35}
      windowLight={{
        desk: (
          <>
            <ellipse cx="720" cy="668" rx="760" ry="150" fill="url(#windowgold4)" />
            <rect x="120" y="640" width="1200" height="2.5" fill="url(#sillgold4)" />
            <g id="summer-slant"><defs><linearGradient id="summerslant4" x1="0" y1="640" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffd58a" stopOpacity="0.065" /><stop offset="1" stopColor="#ffd58a" stopOpacity="0" /></linearGradient></defs><polygon points="416,642 704,642 1104,900 686,900" fill="url(#summerslant4)" /><polygon points="432,642 688,642 1081,900 709,900" fill="url(#summerslant4)" /><polygon points="447,642 673,642 1057,900 733,900" fill="url(#summerslant4)" /><polygon points="463,642 657,642 1034,900 756,900" fill="url(#summerslant4)" /><polygon points="756,642 914,642 1414,900 1186,900" fill="url(#summerslant4)" /><polygon points="764,642 906,642 1402,900 1198,900" fill="url(#summerslant4)" /><polygon points="772,642 898,642 1390,900 1210,900" fill="url(#summerslant4)" /><polygon points="779,642 891,642 1378,900 1222,900" fill="url(#summerslant4)" /></g>
          </>
        ),
        room: (
          <>
            <rect x="1253" y="135" width="300" height="505" fill="url(#bricklight4)" />
            <ellipse cx="260" cy="800" rx="620" ry="210" fill="url(#floorgold4)" />
          </>
        ),
      }}
      defs={
        <>
          <MantelLampDefs />
          <radialGradient id="sunrays4" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="900"><stop offset="0.125" stopColor="#ffc27a" stopOpacity="0" /><stop offset="0.16" stopColor="#ffc27a" stopOpacity="0.225" /><stop offset="0.4" stopColor="#ff9e7e" stopOpacity="0.128" /><stop offset="0.8" stopColor="#e878a0" stopOpacity="0.045" /><stop offset="1" stopColor="#e878a0" stopOpacity="0" /></radialGradient>
          <radialGradient id="sunhalo4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd88a" stopOpacity="0.55" /><stop offset="0.28" stopColor="#ffd088" stopOpacity="0.52" /><stop offset="0.36" stopColor="#ffc680" stopOpacity="0.38" /><stop offset="0.55" stopColor="#ffb87a" stopOpacity="0.18" /><stop offset="0.8" stopColor="#ffae78" stopOpacity="0.06" /><stop offset="1" stopColor="#ffae78" stopOpacity="0" /></radialGradient>
          <radialGradient id="sunspill4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffc878" stopOpacity="0.6" /><stop offset="0.5" stopColor="#ffb46c" stopOpacity="0.28" /><stop offset="1" stopColor="#ffa868" stopOpacity="0" /></radialGradient>
          <radialGradient id="windowgold4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd27a" stopOpacity="0.34" /><stop offset="0.5" stopColor="#ffc870" stopOpacity="0.14" /><stop offset="1" stopColor="#ffc870" stopOpacity="0" /></radialGradient>
          <linearGradient id="sillgold4" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffd890" stopOpacity="0" /><stop offset="0.5" stopColor="#ffd890" stopOpacity="0.6" /><stop offset="1" stopColor="#ffd890" stopOpacity="0" /></linearGradient>
          <linearGradient id="bricklight4" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe2b0" stopOpacity="0.17" /><stop offset="1" stopColor="#ffe2b0" stopOpacity="0.07" /></linearGradient>
          <radialGradient id="floorgold4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffc878" stopOpacity="0.16" /><stop offset="1" stopColor="#ffc878" stopOpacity="0" /></radialGradient>
          <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f4a9c" />
          <stop offset="0.3" stopColor="#a2589a" />
          <stop offset="0.55" stopColor="#e06c86" />
          <stop offset="0.78" stopColor="#f68a5c" />
          <stop offset="1" stopColor="#ffb45e" />
          </linearGradient>
          <linearGradient id="haze4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a5a" stopOpacity="0" />
          <stop offset="1" stopColor="#ff9a5a" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="sunwide4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffc890" stopOpacity="0.5" /><stop offset="0.35" stopColor="#ffc890" stopOpacity="0.26" /><stop offset="0.7" stopColor="#ffc890" stopOpacity="0.08" /><stop offset="1" stopColor="#ffc890" stopOpacity="0" /></radialGradient>
          <radialGradient id="sun4" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd08a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
          </radialGradient>
        </>
      }
    >
      <rect x="40" y="0" width="1250" height="600" fill="url(#sky4)" />
      <ellipse className="summer-glow" cx="808" cy="440" rx="660" ry="290" fill="url(#sunwide4)" />
      <defs><linearGradient id="sunretro4" gradientUnits="userSpaceOnUse" x1="0" y1="118" x2="0" y2="354"><stop offset="0" stopColor="#ffe66d" /><stop offset="0.45" stopColor="#ffb347" /><stop offset="0.75" stopColor="#ff7a6b" /><stop offset="1" stopColor="#ff5fa2" /></linearGradient></defs>
      <g id="stars" fill="#fff3e0"><circle className="summer-star" cx="96" cy="34" r="1.1" fillOpacity="0.9" style={{ animationDuration: "3s", animationDelay: "-0.0s" }} /><circle className="summer-star" cx="258" cy="22" r="0.9" fillOpacity="0.9" style={{ animationDuration: "2.6s", animationDelay: "-0.0s" }} /><circle className="summer-star" cx="431" cy="48" r="1.1" fillOpacity="0.9" style={{ animationDuration: "3.6s", animationDelay: "-1.6s" }} /><circle className="summer-star" cx="598" cy="74" r="0.9" fillOpacity="0.7" style={{ animationDuration: "4.2s", animationDelay: "-3.6s" }} /><circle className="summer-star" cx="842" cy="26" r="1.1" fillOpacity="0.9" style={{ animationDuration: "4.8s", animationDelay: "-0.8s" }} /><circle className="summer-star" cx="1004" cy="40" r="0.9" fillOpacity="0.9" style={{ animationDuration: "3s", animationDelay: "-1.0s" }} /><circle className="summer-star" cx="1162" cy="90" r="1.1" fillOpacity="0.7" style={{ animationDuration: "2.6s", animationDelay: "-0.0s" }} /><circle className="summer-star" cx="388" cy="12" r="0.9" fillOpacity="0.9" style={{ animationDuration: "3.6s", animationDelay: "-0.2s" }} /></g>
      <g transform="translate(760 236)"><g className="summer-rays" fill="url(#sunrays4)"><path d="M0 0 L1090 -149 L1072 245 Z" opacity="0.213" /><path d="M0 0 L1093 -126 L1077 223 Z" opacity="0.252" /><path d="M0 0 L1095 -104 L1082 200 Z" opacity="0.252" /><path d="M0 0 L1097 -81 L1086 177 Z" opacity="0.252" /><path d="M0 0 L963 531 L712 838 Z" opacity="0.184" /><path d="M0 0 L952 551 L729 823 Z" opacity="0.217" /><path d="M0 0 L940 571 L747 808 Z" opacity="0.217" /><path d="M0 0 L928 591 L763 792 Z" opacity="0.217" /><path d="M0 0 L462 998 L126 1093 Z" opacity="0.187" /><path d="M0 0 L441 1008 L149 1090 Z" opacity="0.222" /><path d="M0 0 L420 1017 L172 1086 Z" opacity="0.222" /><path d="M0 0 L399 1025 L195 1083 Z" opacity="0.222" /><path d="M0 0 L-171 1087 L-594 926 Z" opacity="0.159" /><path d="M0 0 L-193 1083 L-574 938 Z" opacity="0.188" /><path d="M0 0 L-216 1079 L-554 950 Z" opacity="0.188" /><path d="M0 0 L-238 1074 L-534 962 Z" opacity="0.188" /><path d="M0 0 L-764 791 L-966 526 Z" opacity="0.193" /><path d="M0 0 L-780 775 L-955 546 Z" opacity="0.228" /><path d="M0 0 L-797 759 L-943 566 Z" opacity="0.228" /><path d="M0 0 L-812 742 L-931 586 Z" opacity="0.228" /><path d="M0 0 L-1083 193 L-1092 -132 Z" opacity="0.217" /><path d="M0 0 L-1087 170 L-1095 -109 Z" opacity="0.256" /><path d="M0 0 L-1090 147 L-1097 -86 Z" opacity="0.256" /><path d="M0 0 L-1093 124 L-1098 -63 Z" opacity="0.256" /><path d="M0 0 L-979 -501 L-713 -838 Z" opacity="0.146" /><path d="M0 0 L-968 -522 L-730 -823 Z" opacity="0.172" /><path d="M0 0 L-957 -542 L-747 -807 Z" opacity="0.172" /><path d="M0 0 L-946 -562 L-764 -791 Z" opacity="0.172" /><path d="M0 0 L-445 -1006 L-136 -1092 Z" opacity="0.137" /><path d="M0 0 L-424 -1015 L-159 -1088 Z" opacity="0.162" /><path d="M0 0 L-402 -1024 L-182 -1085 Z" opacity="0.162" /><path d="M0 0 L-381 -1032 L-205 -1081 Z" opacity="0.162" /><path d="M0 0 L164 -1088 L497 -981 Z" opacity="0.135" /><path d="M0 0 L187 -1084 L477 -991 Z" opacity="0.159" /><path d="M0 0 L209 -1080 L456 -1001 Z" opacity="0.159" /><path d="M0 0 L232 -1075 L435 -1010 Z" opacity="0.159" /><path d="M0 0 L703 -846 L957 -542 Z" opacity="0.206" /><path d="M0 0 L720 -831 L946 -562 Z" opacity="0.244" /><path d="M0 0 L737 -816 L934 -582 Z" opacity="0.244" /><path d="M0 0 L754 -801 L921 -601 Z" opacity="0.244" /><path d="M0 0 L1064 -279 L1093 126 Z" opacity="0.176" /><path d="M0 0 L1070 -257 L1095 103 Z" opacity="0.208" /><path d="M0 0 L1075 -235 L1097 80 Z" opacity="0.208" /><path d="M0 0 L1079 -212 L1099 57 Z" opacity="0.208" /></g></g>
      <circle className="summer-glow" cx="760" cy="236" r="420" fill="url(#sunhalo4)" />
      <g id="sun">
      <defs>
      <clipPath id="sundisc4">
      <circle cx="760" cy="236" r="118" />
      </clipPath>
      <radialGradient id="sunwisp4">
      <stop offset="0" stopColor="#d9648a" stopOpacity="0.8" />
      <stop offset="0.6" stopColor="#e0708a" stopOpacity="0.5" />
      <stop offset="1" stopColor="#e87c84" stopOpacity="0" />
      </radialGradient>
      </defs>
      <circle cx="760" cy="236" r="118" fill="url(#sunretro4)" />
      <g clipPath="url(#sundisc4)">
      <ellipse cx="730.7" cy="260.1" rx="105.4" ry="8.1" fill="url(#sunwisp4)" />
      <ellipse cx="759.6" cy="276.7" rx="142.9" ry="12.3" fill="url(#sunwisp4)" />
      <ellipse cx="727.5" cy="294.2" rx="121.9" ry="11.7" fill="url(#sunwisp4)" />
      <ellipse cx="781.0" cy="313.0" rx="147.0" ry="14.2" fill="url(#sunwisp4)" />
      <ellipse cx="738.3" cy="336.7" rx="138.8" ry="10.6" fill="url(#sunwisp4)" />
      <ellipse cx="722.0" cy="349.2" rx="110.7" ry="11.4" fill="url(#sunwisp4)" />
      </g>
      </g>
      <g transform="translate(40 0)" filter="url(#soft4)" opacity="0.9">
      <g id="far">
      <rect x="0" y="298" width="24" height="126" fill="#7a5580" />
      <rect x="6" y="288" width="12" height="12" fill="#7a5580" />
      <rect x="27" y="317" width="37" height="107" fill="#7a5580" />
      <rect x="33" y="325" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="51" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="69" y="363" width="39" height="61" fill="#7a5580" />
      <rect x="75" y="371" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="111" y="339" width="56" height="85" fill="#7a5580" />
      <rect x="117" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.49" />
      <rect x="144" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.55" />
      <rect x="170" y="358" width="24" height="66" fill="#7a5580" />
      <rect x="176" y="348" width="12" height="12" fill="#7a5580" />
      <rect x="176" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="197" y="359" width="55" height="65" fill="#7a5580" />
      <rect x="212" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.47" />
      <rect x="203" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.54" />
      <rect x="230" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="212" y="400" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="254" y="303" width="55" height="121" fill="#7a5580" />
      <rect x="278" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.67" />
      <rect x="312" y="321" width="32" height="103" fill="#7a5580" />
      <rect x="318" y="329" width="3" height="4" fill="#f6d7a0" opacity="0.78" />
      <rect x="327" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="318" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.50" />
      <rect x="327" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.47" />
      <rect x="347" y="291" width="40" height="133" fill="#7a5580" />
      <rect x="362" y="310" width="3" height="4" fill="#f6d7a0" opacity="0.77" />
      <rect x="362" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="371" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="353" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="362" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="391" y="329" width="41" height="95" fill="#7a5580" />
      <rect x="415" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="406" y="403" width="3" height="4" fill="#ffe9c2" opacity="0.77" />
      <rect x="438" y="341" width="43" height="83" fill="#7a5580" />
      <rect x="462" y="393" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="444" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="453" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="484" y="318" width="58" height="106" fill="#7a5580" />
      <rect x="498" y="308" width="29" height="12" fill="#7a5580" />
      <rect x="490" y="326" width="3" height="4" fill="#f6d7a0" opacity="0.48" />
      <rect x="526" y="348" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="526" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="517" y="381" width="3" height="4" fill="#ffe9c2" opacity="0.66" />
      <rect x="549" y="375" width="58" height="49" fill="#7a5580" />
      <rect x="563" y="365" width="29" height="12" fill="#7a5580" />
      <rect x="564" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.68" />
      <rect x="564" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.50" />
      <rect x="613" y="317" width="42" height="107" fill="#7a5580" />
      <rect x="637" y="347" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="637" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="628" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="619" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="661" y="291" width="24" height="133" fill="#7a5580" />
      <rect x="667" y="281" width="12" height="12" fill="#7a5580" />
      <rect x="667" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="688" y="302" width="55" height="122" fill="#7a5580" />
      <rect x="721" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.54" />
      <rect x="730" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.78" />
      <rect x="748" y="366" width="44" height="58" fill="#7a5580" />
      <rect x="759" y="356" width="22" height="12" fill="#7a5580" />
      <rect x="754" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="754" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.61" />
      <rect x="763" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="781" y="396" width="3" height="4" fill="#ffe9c2" opacity="0.57" />
      <rect x="795" y="328" width="45" height="96" fill="#7a5580" />
      <rect x="801" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="819" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.66" />
      <rect x="846" y="376" width="48" height="48" fill="#7a5580" />
      <rect x="852" y="406" width="3" height="4" fill="#ffe9c2" opacity="0.71" />
      <rect x="901" y="324" width="44" height="100" fill="#7a5580" />
      <rect x="912" y="314" width="22" height="12" fill="#7a5580" />
      <rect x="934" y="332" width="3" height="4" fill="#f6d7a0" opacity="0.77" />
      <rect x="916" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="916" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="934" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.48" />
      <rect x="916" y="398" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="947" y="353" width="51" height="71" fill="#7a5580" />
      <rect x="962" y="361" width="3" height="4" fill="#ffe9c2" opacity="0.82" />
      <rect x="953" y="372" width="3" height="4" fill="#f6d7a0" opacity="0.48" />
      <rect x="953" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="971" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="1005" y="316" width="46" height="108" fill="#7a5580" />
      <rect x="1016" y="306" width="23" height="12" fill="#7a5580" />
      <rect x="1029" y="346" width="3" height="4" fill="#f6d7a0" opacity="0.54" />
      <rect x="1029" y="368" width="3" height="4" fill="#f6d7a0" opacity="0.78" />
      <rect x="1020" y="379" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="1011" y="390" width="3" height="4" fill="#ffe9c2" opacity="0.74" />
      <rect x="1053" y="372" width="28" height="52" fill="#7a5580" />
      <rect x="1060" y="362" width="14" height="12" fill="#7a5580" />
      <rect x="1068" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="1087" y="303" width="48" height="121" fill="#7a5580" />
      <rect x="1099" y="293" width="24" height="12" fill="#7a5580" />
      <rect x="1120" y="377" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="1102" y="388" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="1111" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.72" />
      <rect x="1120" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.60" />
      <rect x="1141" y="343" width="27" height="81" fill="#7a5580" />
      <rect x="1147" y="333" width="13" height="12" fill="#7a5580" />
      <rect x="1147" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="1156" y="384" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="1147" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.48" />
      <rect x="1173" y="293" width="30" height="131" fill="#7a5580" />
      <rect x="1188" y="345" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="1188" y="356" width="3" height="4" fill="#ffe9c2" opacity="0.50" />
      <rect x="1179" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="1179" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.53" />
      <rect x="1205" y="335" width="29" height="89" fill="#7a5580" />
      <rect x="1237" y="344" width="29" height="80" fill="#7a5580" />
      <rect x="1252" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="1271" y="330" width="24" height="94" fill="#7a5580" />
      <rect x="1277" y="320" width="12" height="12" fill="#7a5580" />
      <rect x="1297" y="311" width="24" height="113" fill="#7a5580" />
      </g>
      <ellipse cx="760" cy="330" rx="430" ry="190" fill="url(#sunspill4)" />
      <g id="mid">
      <rect x="0" y="400" width="40" height="74" fill="#573a5c" />
      <rect x="10" y="390" width="20" height="12" fill="#573a5c" />
      <rect x="18" y="422" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="46" y="342" width="65" height="132" fill="#573a5c" />
      <rect x="62" y="332" width="32" height="12" fill="#573a5c" />
      <rect x="76" y="378" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="64" y="392" width="5" height="6" fill="#f2c27c" opacity="0.48" />
      <rect x="88" y="406" width="5" height="6" fill="#ffdda8" opacity="0.80" />
      <rect x="52" y="434" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="64" y="434" width="5" height="6" fill="#f2c27c" opacity="0.82" />
      <rect x="76" y="434" width="5" height="6" fill="#ffdda8" opacity="0.56" />
      <rect x="52" y="448" width="5" height="6" fill="#ffdda8" opacity="0.71" />
      <rect x="116" y="305" width="58" height="169" fill="#573a5c" />
      <rect x="146" y="313" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="122" y="327" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="134" y="341" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="146" y="341" width="5" height="6" fill="#ffdda8" opacity="0.75" />
      <rect x="134" y="355" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="146" y="355" width="5" height="6" fill="#f2c27c" opacity="0.60" />
      <rect x="146" y="369" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="134" y="383" width="5" height="6" fill="#f2c27c" opacity="0.64" />
      <rect x="134" y="397" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="122" y="453" width="5" height="6" fill="#ffdda8" opacity="0.75" />
      <rect x="158" y="453" width="5" height="6" fill="#ffdda8" opacity="0.55" />
      <rect x="178" y="333" width="83" height="141" fill="#573a5c" />
      <rect x="184" y="341" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="196" y="341" width="5" height="6" fill="#f2c27c" opacity="0.62" />
      <rect x="220" y="341" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="196" y="355" width="5" height="6" fill="#f2c27c" opacity="0.55" />
      <rect x="220" y="355" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="184" y="369" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="232" y="369" width="5" height="6" fill="#ffdda8" opacity="0.63" />
      <rect x="196" y="397" width="5" height="6" fill="#f2c27c" opacity="0.48" />
      <rect x="184" y="411" width="5" height="6" fill="#ffdda8" opacity="0.82" />
      <rect x="220" y="439" width="5" height="6" fill="#f2c27c" opacity="0.62" />
      <rect x="244" y="439" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="208" y="453" width="5" height="6" fill="#f2c27c" opacity="0.49" />
      <rect x="232" y="453" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="267" y="388" width="81" height="86" fill="#573a5c" />
      <rect x="287" y="378" width="40" height="12" fill="#573a5c" />
      <rect x="285" y="396" width="5" height="6" fill="#ffdda8" opacity="0.79" />
      <rect x="273" y="424" width="5" height="6" fill="#ffdda8" opacity="0.63" />
      <rect x="297" y="424" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="309" y="452" width="5" height="6" fill="#f2c27c" opacity="0.60" />
      <rect x="353" y="396" width="83" height="78" fill="#573a5c" />
      <rect x="373" y="386" width="41" height="12" fill="#573a5c" />
      <rect x="371" y="418" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="395" y="418" width="5" height="6" fill="#ffdda8" opacity="0.53" />
      <rect x="407" y="432" width="5" height="6" fill="#f2c27c" opacity="0.82" />
      <rect x="383" y="446" width="5" height="6" fill="#f2c27c" opacity="0.64" />
      <rect x="439" y="363" width="41" height="111" fill="#573a5c" />
      <rect x="483" y="340" width="76" height="134" fill="#573a5c" />
      <rect x="525" y="348" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="501" y="404" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="525" y="404" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="489" y="418" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="513" y="418" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="525" y="418" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="566" y="304" width="43" height="170" fill="#573a5c" />
      <rect x="576" y="294" width="21" height="12" fill="#573a5c" />
      <rect x="572" y="354" width="5" height="6" fill="#ffdda8" opacity="0.62" />
      <rect x="572" y="396" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="612" y="305" width="84" height="169" fill="#573a5c" />
      <rect x="633" y="295" width="42" height="12" fill="#573a5c" />
      <rect x="654" y="313" width="5" height="6" fill="#f2c27c" opacity="0.52" />
      <rect x="630" y="327" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="642" y="327" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="666" y="327" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="654" y="341" width="5" height="6" fill="#ffdda8" opacity="0.77" />
      <rect x="654" y="355" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="630" y="383" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="618" y="397" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="642" y="397" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="678" y="397" width="5" height="6" fill="#f2c27c" opacity="0.48" />
      <rect x="654" y="411" width="5" height="6" fill="#ffdda8" opacity="0.65" />
      <rect x="678" y="425" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="642" y="439" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="678" y="439" width="5" height="6" fill="#ffdda8" opacity="0.77" />
      <rect x="654" y="453" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="702" y="317" width="87" height="157" fill="#573a5c" />
      <rect x="744" y="325" width="5" height="6" fill="#f2c27c" opacity="0.49" />
      <rect x="756" y="325" width="5" height="6" fill="#ffdda8" opacity="0.79" />
      <rect x="708" y="353" width="5" height="6" fill="#ffdda8" opacity="0.84" />
      <rect x="756" y="367" width="5" height="6" fill="#f2c27c" opacity="0.62" />
      <rect x="744" y="381" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="756" y="381" width="5" height="6" fill="#ffdda8" opacity="0.64" />
      <rect x="768" y="381" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="744" y="409" width="5" height="6" fill="#f2c27c" opacity="0.48" />
      <rect x="708" y="423" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="732" y="423" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="720" y="437" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="744" y="451" width="5" height="6" fill="#ffdda8" opacity="0.59" />
      <rect x="792" y="338" width="67" height="136" fill="#573a5c" />
      <rect x="810" y="346" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="810" y="360" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="822" y="388" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="822" y="402" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="798" y="416" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="822" y="416" width="5" height="6" fill="#ffdda8" opacity="0.81" />
      <rect x="810" y="430" width="5" height="6" fill="#f2c27c" opacity="0.52" />
      <rect x="864" y="362" width="79" height="112" fill="#573a5c" />
      <rect x="883" y="352" width="39" height="12" fill="#573a5c" />
      <rect x="882" y="370" width="5" height="6" fill="#f2c27c" opacity="0.58" />
      <rect x="894" y="370" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="882" y="384" width="5" height="6" fill="#ffdda8" opacity="0.78" />
      <rect x="906" y="398" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="870" y="412" width="5" height="6" fill="#ffdda8" opacity="0.73" />
      <rect x="870" y="440" width="5" height="6" fill="#f2c27c" opacity="0.82" />
      <rect x="894" y="440" width="5" height="6" fill="#f2c27c" opacity="0.56" />
      <rect x="870" y="454" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="894" y="454" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="947" y="320" width="53" height="154" fill="#573a5c" />
      <rect x="953" y="328" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="977" y="342" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="965" y="454" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="1005" y="339" width="81" height="135" fill="#573a5c" />
      <rect x="1047" y="347" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="1059" y="347" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="1059" y="361" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="1071" y="375" width="5" height="6" fill="#ffdda8" opacity="0.73" />
      <rect x="1035" y="389" width="5" height="6" fill="#ffdda8" opacity="0.61" />
      <rect x="1059" y="389" width="5" height="6" fill="#f2c27c" opacity="0.50" />
      <rect x="1011" y="431" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="1023" y="445" width="5" height="6" fill="#f2c27c" opacity="0.72" />
      <rect x="1092" y="379" width="63" height="95" fill="#573a5c" />
      <rect x="1098" y="401" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="1134" y="401" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="1098" y="415" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="1110" y="415" width="5" height="6" fill="#f2c27c" opacity="0.65" />
      <rect x="1122" y="415" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="1134" y="429" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="1162" y="407" width="81" height="67" fill="#573a5c" />
      <rect x="1192" y="415" width="5" height="6" fill="#ffdda8" opacity="0.52" />
      <rect x="1192" y="429" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="1168" y="443" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="1216" y="443" width="5" height="6" fill="#f2c27c" opacity="0.79" />
      <rect x="1245" y="339" width="53" height="135" fill="#573a5c" />
      <rect x="1275" y="347" width="5" height="6" fill="#f2c27c" opacity="0.62" />
      <rect x="1251" y="361" width="5" height="6" fill="#ffdda8" opacity="0.61" />
      <rect x="1275" y="361" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="1251" y="375" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="1251" y="389" width="5" height="6" fill="#f2c27c" opacity="0.54" />
      <rect x="1275" y="431" width="5" height="6" fill="#ffdda8" opacity="0.71" />
      <rect x="1305" y="399" width="39" height="75" fill="#573a5c" />
      <rect x="1314" y="389" width="19" height="12" fill="#573a5c" />
      <rect x="1323" y="407" width="5" height="6" fill="#ffdda8" opacity="0.56" />
      <rect x="1311" y="421" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      </g>
      <g id="near">
      <rect x="0" y="413" width="136" height="131" fill="#38253f" />
      <rect x="34" y="403" width="68" height="12" fill="#38253f" />
      <rect x="102" y="421" width="7" height="9" fill="#f0b35a" opacity="0.49" />
      <rect className="flick" x="118" y="457" width="7" height="9" fill="#ffd28a" opacity="0.77" />
      <rect className="flick" x="54" y="475" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect className="flick" x="86" y="475" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="6" y="511" width="7" height="9" fill="#f0b35a" opacity="0.70" />
      <rect x="118" y="511" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect x="142" y="400" width="66" height="144" fill="#38253f" />
      <rect x="158" y="390" width="33" height="12" fill="#38253f" />
      <rect x="148" y="498" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="164" y="498" width="7" height="9" fill="#f0b35a" opacity="0.72" />
      <rect x="148" y="516" width="7" height="9" fill="#f0b35a" opacity="0.61" />
      <rect x="214" y="392" width="83" height="152" fill="#38253f" />
      <rect x="234" y="382" width="41" height="12" fill="#38253f" />
      <rect className="flick" x="252" y="400" width="7" height="9" fill="#ffd28a" opacity="0.54" />
      <rect x="236" y="418" width="7" height="9" fill="#f0b35a" opacity="0.66" />
      <rect x="252" y="418" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="268" y="418" width="7" height="9" fill="#f0b35a" opacity="0.60" />
      <rect className="flick" x="236" y="436" width="7" height="9" fill="#ffd28a" opacity="0.59" />
      <rect x="252" y="472" width="7" height="9" fill="#f0b35a" opacity="0.49" />
      <rect className="flick" x="268" y="472" width="7" height="9" fill="#ffd28a" opacity="0.77" />
      <rect x="252" y="490" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect x="302" y="430" width="87" height="114" fill="#38253f" />
      <rect x="323" y="420" width="43" height="12" fill="#38253f" />
      <rect className="flick" x="340" y="474" width="7" height="9" fill="#ffd28a" opacity="0.57" />
      <rect className="flick" x="340" y="492" width="7" height="9" fill="#ffd28a" opacity="0.71" />
      <rect x="391" y="438" width="77" height="106" fill="#38253f" />
      <rect x="410" y="428" width="38" height="12" fill="#38253f" />
      <rect x="445" y="446" width="7" height="9" fill="#f0b35a" opacity="0.53" />
      <rect x="397" y="464" width="7" height="9" fill="#f0b35a" opacity="0.48" />
      <rect x="413" y="464" width="7" height="9" fill="#f0b35a" opacity="0.53" />
      <rect x="429" y="464" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="413" y="482" width="7" height="9" fill="#f0b35a" opacity="0.65" />
      <rect x="429" y="482" width="7" height="9" fill="#f0b35a" opacity="0.53" />
      <rect x="445" y="482" width="7" height="9" fill="#f0b35a" opacity="0.65" />
      <rect x="429" y="518" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="475" y="461" width="94" height="83" fill="#38253f" />
      <rect x="545" y="469" width="7" height="9" fill="#f0b35a" opacity="0.52" />
      <rect x="497" y="487" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect className="flick" x="481" y="505" width="7" height="9" fill="#ffd28a" opacity="0.50" />
      <rect x="529" y="505" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="545" y="505" width="7" height="9" fill="#f0b35a" opacity="0.50" />
      <rect x="575" y="457" width="93" height="87" fill="#38253f" />
      <rect x="598" y="447" width="46" height="12" fill="#38253f" />
      <rect className="flick" x="581" y="483" width="7" height="9" fill="#ffd28a" opacity="0.56" />
      <rect x="613" y="483" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect x="629" y="483" width="7" height="9" fill="#f0b35a" opacity="0.48" />
      <rect x="629" y="501" width="7" height="9" fill="#f0b35a" opacity="0.63" />
      <rect className="flick" x="629" y="519" width="7" height="9" fill="#ffd28a" opacity="0.70" />
      <rect x="673" y="361" width="129" height="183" fill="#38253f" />
      <rect x="679" y="369" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="695" y="369" width="7" height="9" fill="#f0b35a" opacity="0.79" />
      <rect className="flick" x="759" y="369" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect className="flick" x="743" y="387" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="711" y="405" width="7" height="9" fill="#f0b35a" opacity="0.53" />
      <rect x="743" y="405" width="7" height="9" fill="#f0b35a" opacity="0.54" />
      <rect x="679" y="423" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect className="flick" x="695" y="441" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="711" y="441" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="743" y="441" width="7" height="9" fill="#f0b35a" opacity="0.56" />
      <rect className="flick" x="759" y="441" width="7" height="9" fill="#ffd28a" opacity="0.61" />
      <rect x="775" y="441" width="7" height="9" fill="#f0b35a" opacity="0.48" />
      <rect x="727" y="459" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="775" y="459" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="695" y="477" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="727" y="477" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect x="743" y="477" width="7" height="9" fill="#f0b35a" opacity="0.75" />
      <rect x="711" y="495" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="727" y="495" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="743" y="495" width="7" height="9" fill="#f0b35a" opacity="0.47" />
      <rect x="806" y="444" width="133" height="100" fill="#38253f" />
      <rect x="839" y="434" width="66" height="12" fill="#38253f" />
      <rect x="812" y="470" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect className="flick" x="844" y="470" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect className="flick" x="860" y="470" width="7" height="9" fill="#ffd28a" opacity="0.61" />
      <rect x="908" y="470" width="7" height="9" fill="#f0b35a" opacity="0.63" />
      <rect x="812" y="488" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="828" y="488" width="7" height="9" fill="#f0b35a" opacity="0.69" />
      <rect x="946" y="434" width="106" height="110" fill="#38253f" />
      <rect className="flick" x="968" y="442" width="7" height="9" fill="#ffd28a" opacity="0.73" />
      <rect x="1000" y="442" width="7" height="9" fill="#f0b35a" opacity="0.63" />
      <rect x="952" y="478" width="7" height="9" fill="#f0b35a" opacity="0.57" />
      <rect x="1032" y="478" width="7" height="9" fill="#f0b35a" opacity="0.57" />
      <rect className="flick" x="1000" y="496" width="7" height="9" fill="#ffd28a" opacity="0.73" />
      <rect x="984" y="514" width="7" height="9" fill="#f0b35a" opacity="0.66" />
      <rect x="1000" y="514" width="7" height="9" fill="#f0b35a" opacity="0.51" />
      <rect x="1057" y="378" width="66" height="166" fill="#38253f" />
      <rect x="1073" y="368" width="33" height="12" fill="#38253f" />
      <rect x="1063" y="422" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect className="flick" x="1095" y="440" width="7" height="9" fill="#ffd28a" opacity="0.80" />
      <rect x="1063" y="458" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="1095" y="458" width="7" height="9" fill="#f0b35a" opacity="0.70" />
      <rect className="flick" x="1079" y="476" width="7" height="9" fill="#ffd28a" opacity="0.54" />
      <rect x="1129" y="403" width="99" height="141" fill="#38253f" />
      <rect className="flick" x="1135" y="429" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="1183" y="429" width="7" height="9" fill="#f0b35a" opacity="0.51" />
      <rect className="flick" x="1199" y="429" width="7" height="9" fill="#ffd28a" opacity="0.48" />
      <rect x="1151" y="483" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect x="1199" y="483" width="7" height="9" fill="#f0b35a" opacity="0.54" />
      <rect className="flick" x="1199" y="501" width="7" height="9" fill="#ffd28a" opacity="0.48" />
      <rect x="1234" y="433" width="124" height="111" fill="#38253f" />
      <rect x="1288" y="441" width="7" height="9" fill="#f0b35a" opacity="0.54" />
      <rect x="1336" y="441" width="7" height="9" fill="#f0b35a" opacity="0.65" />
      <rect x="1256" y="477" width="7" height="9" fill="#f0b35a" opacity="0.73" />
      <rect className="flick" x="1320" y="495" width="7" height="9" fill="#ffd28a" opacity="0.56" />
      <rect x="1336" y="513" width="7" height="9" fill="#f0b35a" opacity="0.63" />
      </g>

      </g>
      <rect x="40" y="200" width="1250" height="400" fill="url(#haze4)" />
      <defs>
      <linearGradient id="summerlawn4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#a39f58" />
      <stop offset="0.3" stopColor="#858e50" />
      <stop offset="1" stopColor="#6c7645" />
      </linearGradient>
      </defs>
      <g id="summer-lawn">
      <rect x="40" y="544" width="1250" height="56" fill="url(#summerlawn4)" />
      <rect x="40" y="544" width="1250" height="3" fill="#e6c27a" opacity="0.55" />
      <path d="M78.1 560 C80.9 539.7 99.2 539.7 102.1 551.2 C107.9 522.6 144.8 522.6 150.6 548.9 C155.9 517.5 189.2 517.5 194.4 544.3 C197.7 520.1 218.8 520.1 222.1 547.2 C227.9 507.0 264.4 507.0 270.1 535.4 C275.1 525.7 306.7 525.7 311.7 550.1 C314.5 538.8 332.2 538.8 335.0 552.8 C336.8 535.5 348.0 535.5 349.7 560.0 L349.7 560 Z" fill="#9ba558" />
      <path d="M373.9 560 C380.5 530.5 422.1 530.5 428.7 546.2 C434.4 518.2 470.4 518.2 476.1 545.3 C481.6 521.9 516.1 521.9 521.6 548.6 C523.4 532.3 535.0 532.3 536.8 560.0 L536.8 560 Z" fill="#9ba558" />
      <path d="M744.6 560 C751.5 531.8 795.3 531.8 802.3 553.6 C806.4 516.0 832.5 516.0 836.6 541.9 C839.8 529.8 859.6 529.8 862.7 553.2 C863.8 528.7 870.5 528.7 871.5 560.0 L871.5 560 Z" fill="#9ba558" />
      <path d="M1170.7 560 C1175.3 533.6 1204.1 533.6 1208.7 550.2 C1214.0 511.9 1247.8 511.9 1253.2 540.6 C1256.9 521.5 1280.7 521.5 1284.4 546.3 C1287.1 535.0 1303.9 535.0 1306.6 551.9 C1309.1 527.5 1325.3 527.5 1327.9 560.0 L1327.9 560 Z" fill="#9ba558" />
      <path d="M65.1 562 C70.2 549.1 102.3 549.1 107.3 559.1 C111.4 547.6 137.0 547.6 141.0 557.0 C148.0 536.5 192.0 536.5 199.0 555.2 C205.5 534.6 246.7 534.6 253.2 550.8 C259.7 539.6 301.2 539.6 307.8 552.5 C310.1 541.8 324.8 541.8 327.1 562.0 L327.1 562 Z" fill="#74864a" />
      <path d="M360.5 562 C363.5 542.3 382.3 542.3 385.2 554.0 C391.8 545.5 433.4 545.5 439.9 555.2 C442.8 536.5 461.1 536.5 464.0 554.6 C467.7 535.0 490.6 535.0 494.2 555.4 C498.2 541.0 523.4 541.0 527.3 562.0 L527.3 562 Z" fill="#74864a" />
      <path d="M733.2 562 C739.1 538.3 776.5 538.3 782.4 552.5 C787.1 543.7 816.8 543.7 821.4 554.9 C825.4 547.7 850.8 547.7 854.8 557.2 C857.0 550.7 871.1 550.7 873.4 562.0 L873.4 562 Z" fill="#74864a" />
      <path d="M1164.3 562 C1167.7 548.6 1189.4 548.6 1192.8 558.3 C1197.7 540.4 1228.7 540.4 1233.6 555.6 C1239.0 545.2 1273.3 545.2 1278.7 554.4 C1280.9 543.5 1295.1 543.5 1297.4 562.0 L1297.4 562 Z" fill="#74864a" />
      <path d="M52.6 566 C58.5 558.4 95.8 558.4 101.7 563.4 C106.7 558.0 137.9 558.0 142.8 562.3 C147.6 554.7 178.1 554.7 182.9 562.5 C189.3 553.8 230.2 553.8 236.6 561.9 C241.7 554.3 274.0 554.3 279.1 561.2 C283.8 559.8 313.9 559.8 318.6 564.1 C323.8 561.2 356.8 561.2 362.0 566.0 L362.0 566 Z" fill="#85974e" />
      <path d="M358.4 566 C364.9 559.2 405.7 559.2 412.2 563.3 C414.9 558.1 432.5 558.1 435.3 563.9 C440.8 559.7 476.0 559.7 481.5 563.0 C484.3 555.9 501.7 555.9 504.4 563.7 C508.2 556.9 531.9 556.9 535.6 563.6 C537.3 559.1 548.0 559.1 549.7 566.0 L549.7 566 Z" fill="#85974e" />
      <path d="M724.4 566 C729.3 560.9 760.1 560.9 765.0 563.6 C768.7 556.4 792.5 556.4 796.3 562.8 C799.0 556.2 816.2 556.2 818.9 563.5 C821.8 560.3 840.1 560.3 843.0 564.5 C846.0 557.5 865.4 557.5 868.4 563.0 C870.7 557.6 884.8 557.6 887.0 566.0 L887.0 566 Z" fill="#85974e" />
      <path d="M1152.6 566 C1157.8 561.5 1190.4 561.5 1195.5 564.5 C1200.5 559.3 1231.5 559.3 1236.4 564.4 C1242.6 557.7 1281.2 557.7 1287.3 563.1 C1294.0 558.0 1335.9 558.0 1342.5 566.0 L1342.5 566 Z" fill="#85974e" />
      </g>
      <g transform="translate(40 0)">
      <g id="trees">
      <ellipse cx="1010.0" cy="621.8" rx="54" ry="11.8" fill="#2c2a16" opacity="0.5" filter="url(#blurL4)" />
      <g>
      <path d="M1002.8 616.0 L1005.6 552.8 L1014.4 552.8 L1017.2 616.0 Z" fill="#3a1d14" />
      <path d="M1010.0 556.0 Q 986.2 528.0 957.2 506.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 999.9 520.8 987.6 492.0" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1019.4 520.0 1030.8 490.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1034.5 526.4 1064.4 503.2" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="1012.8" cy="474.1" r="60.4" fill="#7a9a4c" />
      <circle cx="966.1" cy="491.2" r="46.9" fill="#7a9a4c" />
      <circle cx="1054.5" cy="492.8" r="46.4" fill="#4c7340" />
      <circle cx="995.0" cy="437.5" r="43.1" fill="#c9bd56" />
      <circle cx="1037.8" cy="445.1" r="38.3" fill="#7a9a4c" />
      <circle cx="947.7" cy="464.8" r="29.4" fill="#c9bd56" />
      <circle cx="1080.1" cy="461.4" r="29.3" fill="#4c7340" />
      <path d="M1010.0 556.0 Q 982.7 515.2 949.3 480.8" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1010.0 556.0 Q 998.4 508.0 984.2 466.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1010.0 556.0 Q 1020.8 507.2 1033.9 464.8" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1010.0 556.0 Q 1038.2 513.6 1072.6 477.6" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" strokeOpacity="0.28" />
      <ellipse cx="966.2" cy="497.5" rx="3.5" ry="2.5" fill="#c9bd56" transform="rotate(-4 966.2 497.5)" />
      <ellipse cx="960.2" cy="493.0" rx="4.6" ry="3.2" fill="#f0d870" transform="rotate(-55 960.2 493.0)" />
      <ellipse cx="959.7" cy="499.8" rx="4.5" ry="2.7" fill="#c9bd56" transform="rotate(56 959.7 499.8)" />
      <ellipse cx="971.6" cy="469.0" rx="3.9" ry="2.7" fill="#c9bd56" transform="rotate(-57 971.6 469.0)" />
      <ellipse cx="976.0" cy="466.7" rx="3.5" ry="2.0" fill="#f0d870" transform="rotate(4 976.0 466.7)" />
      <ellipse cx="983.0" cy="465.4" rx="3.0" ry="2.0" fill="#f0d870" transform="rotate(-35 983.0 465.4)" />
      <ellipse cx="946.7" cy="501.2" rx="3.1" ry="2.2" fill="#c9bd56" transform="rotate(-59 946.7 501.2)" />
      <ellipse cx="950.8" cy="503.8" rx="3.7" ry="2.4" fill="#c9bd56" transform="rotate(19 950.8 503.8)" />
      <ellipse cx="947.9" cy="505.4" rx="3.3" ry="1.8" fill="#c9bd56" transform="rotate(-54 947.9 505.4)" />
      <ellipse cx="952.2" cy="506.9" rx="4.3" ry="2.2" fill="#f0d870" transform="rotate(43 952.2 506.9)" />
      <ellipse cx="1049.3" cy="419.6" rx="4.2" ry="2.6" fill="#c9bd56" transform="rotate(41 1049.3 419.6)" />
      <ellipse cx="1048.3" cy="426.6" rx="3.3" ry="2.3" fill="#c9bd56" transform="rotate(-36 1048.3 426.6)" />
      <ellipse cx="1043.5" cy="420.2" rx="3.5" ry="2.5" fill="#f0d870" transform="rotate(-58 1043.5 420.2)" />
      <ellipse cx="1061.4" cy="432.8" rx="2.2" ry="1.4" fill="#f0d870" transform="rotate(6 1061.4 432.8)" />
      <ellipse cx="1061.3" cy="430.6" rx="3.0" ry="2.0" fill="#f0d870" transform="rotate(0 1061.3 430.6)" />
      <ellipse cx="1059.1" cy="423.3" rx="2.8" ry="1.8" fill="#f0d870" transform="rotate(-1 1059.1 423.3)" />
      <ellipse cx="1013.3" cy="512.6" rx="4.0" ry="2.6" fill="#c9bd56" transform="rotate(28 1013.3 512.6)" />
      <ellipse cx="1011.9" cy="507.9" rx="3.2" ry="2.0" fill="#c9bd56" transform="rotate(41 1011.9 507.9)" />
      <ellipse cx="1019.7" cy="517.2" rx="3.5" ry="2.3" fill="#c9bd56" transform="rotate(-53 1019.7 517.2)" />
      <ellipse cx="1018.0" cy="516.3" rx="3.5" ry="2.3" fill="#c9bd56" transform="rotate(-13 1018.0 516.3)" />
      <ellipse cx="980.4" cy="463.6" rx="3.8" ry="2.8" fill="#f0d870" transform="rotate(-26 980.4 463.6)" />
      <ellipse cx="970.3" cy="460.7" rx="4.1" ry="2.9" fill="#f0d870" transform="rotate(0 970.3 460.7)" />
      <ellipse cx="975.0" cy="469.3" rx="4.4" ry="3.0" fill="#f0d870" transform="rotate(-20 975.0 469.3)" />
      <ellipse cx="978.8" cy="469.9" rx="3.0" ry="1.6" fill="#f0d870" transform="rotate(-1 978.8 469.9)" />
      <ellipse cx="971.4" cy="440.5" rx="2.6" ry="1.8" fill="#f0d870" transform="rotate(19 971.4 440.5)" />
      <ellipse cx="973.5" cy="442.7" rx="3.5" ry="2.3" fill="#f0d870" transform="rotate(-58 973.5 442.7)" />
      <ellipse cx="976.5" cy="442.8" rx="3.6" ry="2.6" fill="#f0d870" transform="rotate(39 976.5 442.8)" />
      <ellipse cx="1048.9" cy="476.7" rx="4.3" ry="2.2" fill="#c9bd56" transform="rotate(42 1048.9 476.7)" />
      <ellipse cx="1051.8" cy="480.3" rx="3.7" ry="1.9" fill="#c9bd56" transform="rotate(4 1051.8 480.3)" />
      <ellipse cx="1056.1" cy="471.6" rx="4.8" ry="2.9" fill="#c9bd56" transform="rotate(58 1056.1 471.6)" />
      <ellipse cx="1047.3" cy="481.3" rx="3.5" ry="2.3" fill="#c9bd56" transform="rotate(-30 1047.3 481.3)" />
      <ellipse cx="969.4" cy="509.6" rx="3.6" ry="2.6" fill="#c9bd56" transform="rotate(36 969.4 509.6)" />
      <ellipse cx="978.8" cy="512.4" rx="4.2" ry="2.2" fill="#c9bd56" transform="rotate(-46 978.8 512.4)" />
      <ellipse cx="966.8" cy="517.5" rx="5.0" ry="3.3" fill="#f0d870" transform="rotate(-16 966.8 517.5)" />
      <ellipse cx="1039.9" cy="517.0" rx="3.0" ry="2.1" fill="#c9bd56" transform="rotate(4 1039.9 517.0)" />
      <ellipse cx="1032.5" cy="508.2" rx="3.1" ry="1.7" fill="#c9bd56" transform="rotate(12 1032.5 508.2)" />
      <ellipse cx="1036.4" cy="507.4" rx="3.8" ry="2.6" fill="#c9bd56" transform="rotate(-30 1036.4 507.4)" />
      <ellipse cx="1053.5" cy="480.0" rx="2.8" ry="1.6" fill="#c9bd56" transform="rotate(-12 1053.5 480.0)" />
      <ellipse cx="1050.5" cy="485.4" rx="3.7" ry="2.3" fill="#c9bd56" transform="rotate(48 1050.5 485.4)" />
      <ellipse cx="1048.6" cy="479.8" rx="3.4" ry="2.4" fill="#c9bd56" transform="rotate(-13 1048.6 479.8)" />
      <ellipse cx="1007.2" cy="472.1" rx="2.2" ry="1.5" fill="#f0d870" transform="rotate(-53 1007.2 472.1)" />
      <ellipse cx="1014.8" cy="478.5" rx="2.1" ry="1.4" fill="#f0d870" transform="rotate(26 1014.8 478.5)" />
      <ellipse cx="1009.7" cy="479.3" rx="2.6" ry="1.8" fill="#f0d870" transform="rotate(12 1009.7 479.3)" />
      <ellipse cx="1008.1" cy="471.8" rx="2.1" ry="1.1" fill="#f0d870" transform="rotate(-53 1008.1 471.8)" />
      <ellipse cx="981.3" cy="494.1" rx="4.2" ry="2.8" fill="#f0d870" transform="rotate(27 981.3 494.1)" />
      <ellipse cx="983.9" cy="493.6" rx="3.8" ry="2.6" fill="#c9bd56" transform="rotate(-24 983.9 493.6)" />
      <ellipse cx="977.0" cy="501.1" rx="4.0" ry="2.6" fill="#f0d870" transform="rotate(22 977.0 501.1)" />
      <ellipse cx="1032.0" cy="460.4" rx="3.6" ry="2.5" fill="#c9bd56" transform="rotate(30 1032.0 460.4)" />
      <ellipse cx="1035.4" cy="455.2" rx="3.6" ry="2.3" fill="#f0d870" transform="rotate(-14 1035.4 455.2)" />
      <ellipse cx="1030.4" cy="460.6" rx="4.3" ry="2.2" fill="#c9bd56" transform="rotate(-17 1030.4 460.6)" />
      <ellipse cx="1007.1" cy="486.3" rx="3.5" ry="1.8" fill="#f0d870" transform="rotate(2 1007.1 486.3)" />
      <ellipse cx="1020.0" cy="495.7" rx="3.1" ry="2.0" fill="#c9bd56" transform="rotate(-26 1020.0 495.7)" />
      <ellipse cx="1011.5" cy="498.6" rx="3.8" ry="2.1" fill="#c9bd56" transform="rotate(24 1011.5 498.6)" />
      <ellipse cx="1005.9" cy="500.2" rx="3.8" ry="2.5" fill="#c9bd56" transform="rotate(1 1005.9 500.2)" />
      </g>
      <ellipse cx="1198.0" cy="624.4" rx="60" ry="12.9" fill="#4a1c2e" opacity="0.5" filter="url(#blurL4)" />
      <g>
      <path d="M1189.9 618.5 L1193.0 547.4 L1203.0 547.4 L1206.1 618.5 Z" fill="#3a1d14" />
      <path d="M1198.0 551.0 Q 1171.3 519.5 1138.6 495.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1186.7 511.4 1172.8 479.0" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1208.5 510.5 1221.4 477.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1225.5 517.7 1259.2 491.6" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <circle cx="1202.6" cy="453.5" r="65.2" fill="#7a9a4c" />
      <circle cx="1146.2" cy="485.3" r="46.5" fill="#7a9a4c" />
      <circle cx="1244.9" cy="473.7" r="58.6" fill="#4c7340" />
      <circle cx="1172.8" cy="416.6" r="42.0" fill="#c9bd56" />
      <circle cx="1225.6" cy="426.9" r="46.2" fill="#7a9a4c" />
      <circle cx="1128.9" cy="451.7" r="34.8" fill="#c9bd56" />
      <circle cx="1270.5" cy="448.2" r="30.2" fill="#4c7340" />
      <path d="M1198.0 551.0 Q 1167.3 505.1 1129.7 466.4" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1198.0 551.0 Q 1185.0 497.0 1169.0 450.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1198.0 551.0 Q 1210.1 496.1 1224.9 448.4" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" strokeOpacity="0.28" />
      <path d="M1198.0 551.0 Q 1229.7 503.3 1268.4 462.8" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" strokeOpacity="0.28" />
      <ellipse cx="1146.1" cy="480.5" rx="4.4" ry="2.5" fill="#f0d870" transform="rotate(-13 1146.1 480.5)" />
      <ellipse cx="1130.0" cy="483.9" rx="4.1" ry="2.9" fill="#f0d870" transform="rotate(-8 1130.0 483.9)" />
      <ellipse cx="1130.6" cy="481.6" rx="5.6" ry="2.9" fill="#f0d870" transform="rotate(-44 1130.6 481.6)" />
      <ellipse cx="1138.4" cy="476.8" rx="4.0" ry="2.9" fill="#f0d870" transform="rotate(7 1138.4 476.8)" />
      <ellipse cx="1232.1" cy="429.2" rx="4.0" ry="2.7" fill="#f0d870" transform="rotate(-26 1232.1 429.2)" />
      <ellipse cx="1216.4" cy="426.2" rx="3.5" ry="1.9" fill="#f0d870" transform="rotate(17 1216.4 426.2)" />
      <ellipse cx="1213.2" cy="426.6" rx="5.0" ry="3.1" fill="#c9bd56" transform="rotate(37 1213.2 426.6)" />
      <ellipse cx="1223.0" cy="431.3" rx="5.3" ry="3.5" fill="#f0d870" transform="rotate(-16 1223.0 431.3)" />
      <ellipse cx="1193.6" cy="451.8" rx="5.6" ry="3.0" fill="#f0d870" transform="rotate(20 1193.6 451.8)" />
      <ellipse cx="1193.3" cy="448.6" rx="5.6" ry="3.7" fill="#c9bd56" transform="rotate(-43 1193.3 448.6)" />
      <ellipse cx="1177.4" cy="446.2" rx="4.9" ry="3.3" fill="#c9bd56" transform="rotate(20 1177.4 446.2)" />
      <ellipse cx="1187.7" cy="446.4" rx="5.2" ry="2.7" fill="#c9bd56" transform="rotate(1 1187.7 446.4)" />
      <ellipse cx="1268.3" cy="502.9" rx="5.0" ry="2.6" fill="#c9bd56" transform="rotate(59 1268.3 502.9)" />
      <ellipse cx="1267.0" cy="498.6" rx="4.9" ry="2.9" fill="#c9bd56" transform="rotate(46 1267.0 498.6)" />
      <ellipse cx="1269.5" cy="495.0" rx="4.7" ry="3.3" fill="#c9bd56" transform="rotate(40 1269.5 495.0)" />
      <ellipse cx="1276.6" cy="501.7" rx="4.9" ry="2.6" fill="#c9bd56" transform="rotate(-3 1276.6 501.7)" />
      <ellipse cx="1140.2" cy="451.4" rx="4.4" ry="3.0" fill="#f0d870" transform="rotate(-51 1140.2 451.4)" />
      <ellipse cx="1124.8" cy="451.3" rx="3.2" ry="2.0" fill="#c9bd56" transform="rotate(-39 1124.8 451.3)" />
      <ellipse cx="1126.3" cy="452.1" rx="3.7" ry="2.2" fill="#f0d870" transform="rotate(53 1126.3 452.1)" />
      <ellipse cx="1129.0" cy="457.1" rx="4.3" ry="3.0" fill="#f0d870" transform="rotate(-29 1129.0 457.1)" />
      <ellipse cx="1170.9" cy="493.1" rx="4.3" ry="2.4" fill="#c9bd56" transform="rotate(-19 1170.9 493.1)" />
      <ellipse cx="1184.9" cy="495.2" rx="3.8" ry="2.1" fill="#c9bd56" transform="rotate(-53 1184.9 495.2)" />
      <ellipse cx="1180.0" cy="499.8" rx="5.1" ry="3.0" fill="#c9bd56" transform="rotate(30 1180.0 499.8)" />
      <ellipse cx="1170.3" cy="414.9" rx="4.8" ry="2.8" fill="#f0d870" transform="rotate(-37 1170.3 414.9)" />
      <ellipse cx="1164.7" cy="417.7" rx="4.1" ry="3.0" fill="#f0d870" transform="rotate(-45 1164.7 417.7)" />
      <ellipse cx="1171.1" cy="414.1" rx="4.0" ry="2.6" fill="#f0d870" transform="rotate(17 1171.1 414.1)" />
      <ellipse cx="1269.0" cy="478.8" rx="4.0" ry="2.5" fill="#c9bd56" transform="rotate(22 1269.0 478.8)" />
      <ellipse cx="1264.1" cy="472.2" rx="3.4" ry="2.2" fill="#c9bd56" transform="rotate(-14 1264.1 472.2)" />
      <ellipse cx="1268.2" cy="477.0" rx="3.1" ry="2.4" fill="#c9bd56" transform="rotate(9 1268.2 477.0)" />
      <ellipse cx="1264.1" cy="475.7" rx="4.0" ry="2.0" fill="#c9bd56" transform="rotate(4 1264.1 475.7)" />
      <ellipse cx="1262.0" cy="469.3" rx="3.9" ry="2.6" fill="#c9bd56" transform="rotate(-53 1262.0 469.3)" />
      <ellipse cx="1248.7" cy="484.7" rx="4.2" ry="2.4" fill="#c9bd56" transform="rotate(-60 1248.7 484.7)" />
      <ellipse cx="1266.1" cy="485.5" rx="4.6" ry="2.7" fill="#c9bd56" transform="rotate(30 1266.1 485.5)" />
      <ellipse cx="1262.8" cy="473.1" rx="5.4" ry="3.1" fill="#c9bd56" transform="rotate(3 1262.8 473.1)" />
      <ellipse cx="1174.9" cy="490.7" rx="4.7" ry="2.4" fill="#f0d870" transform="rotate(5 1174.9 490.7)" />
      <ellipse cx="1169.8" cy="502.1" rx="4.6" ry="2.7" fill="#c9bd56" transform="rotate(35 1169.8 502.1)" />
      <ellipse cx="1180.2" cy="501.6" rx="6.0" ry="3.2" fill="#c9bd56" transform="rotate(-45 1180.2 501.6)" />
      <ellipse cx="1182.6" cy="505.1" rx="4.6" ry="3.2" fill="#c9bd56" transform="rotate(37 1182.6 505.1)" />
      <ellipse cx="1195.2" cy="455.1" rx="4.8" ry="3.3" fill="#f0d870" transform="rotate(54 1195.2 455.1)" />
      <ellipse cx="1184.8" cy="461.6" rx="4.3" ry="2.7" fill="#f0d870" transform="rotate(18 1184.8 461.6)" />
      <ellipse cx="1183.1" cy="460.1" rx="4.2" ry="2.3" fill="#c9bd56" transform="rotate(-10 1183.1 460.1)" />
      <ellipse cx="1252.6" cy="450.2" rx="5.5" ry="3.1" fill="#c9bd56" transform="rotate(47 1252.6 450.2)" />
      <ellipse cx="1255.3" cy="451.6" rx="5.8" ry="4.0" fill="#c9bd56" transform="rotate(-8 1255.3 451.6)" />
      <ellipse cx="1259.7" cy="467.9" rx="5.5" ry="4.0" fill="#c9bd56" transform="rotate(-56 1259.7 467.9)" />
      <ellipse cx="1186.7" cy="467.8" rx="4.7" ry="3.4" fill="#f0d870" transform="rotate(-14 1186.7 467.8)" />
      <ellipse cx="1182.8" cy="459.8" rx="5.4" ry="2.8" fill="#f0d870" transform="rotate(-37 1182.8 459.8)" />
      <ellipse cx="1189.1" cy="470.4" rx="5.2" ry="2.7" fill="#c9bd56" transform="rotate(-40 1189.1 470.4)" />
      <ellipse cx="1187.2" cy="467.1" rx="6.3" ry="4.4" fill="#f0d870" transform="rotate(-5 1187.2 467.1)" />
      <ellipse cx="1238.7" cy="453.5" rx="3.6" ry="2.2" fill="#c9bd56" transform="rotate(21 1238.7 453.5)" />
      <ellipse cx="1232.0" cy="453.6" rx="3.7" ry="2.6" fill="#c9bd56" transform="rotate(7 1232.0 453.6)" />
      <ellipse cx="1227.5" cy="456.6" rx="4.0" ry="2.5" fill="#c9bd56" transform="rotate(-51 1227.5 456.6)" />
      <ellipse cx="1224.9" cy="456.4" rx="2.7" ry="1.9" fill="#c9bd56" transform="rotate(-31 1224.9 456.4)" />
      <ellipse cx="1261.4" cy="421.7" rx="6.2" ry="4.4" fill="#c9bd56" transform="rotate(-27 1261.4 421.7)" />
      <ellipse cx="1260.3" cy="424.0" rx="5.6" ry="2.8" fill="#c9bd56" transform="rotate(-16 1260.3 424.0)" />
      <ellipse cx="1252.6" cy="432.6" rx="6.0" ry="3.5" fill="#c9bd56" transform="rotate(-58 1252.6 432.6)" />
      <ellipse cx="1251.8" cy="429.0" rx="5.8" ry="4.1" fill="#c9bd56" transform="rotate(0 1251.8 429.0)" />
      <ellipse cx="1163.6" cy="498.7" rx="5.5" ry="3.4" fill="#f0d870" transform="rotate(-42 1163.6 498.7)" />
      <ellipse cx="1172.9" cy="503.5" rx="4.1" ry="3.0" fill="#f0d870" transform="rotate(-15 1172.9 503.5)" />
      <ellipse cx="1166.6" cy="502.2" rx="5.0" ry="3.6" fill="#c9bd56" transform="rotate(47 1166.6 502.2)" />
      </g>
      </g>
      </g>
      <g transform="translate(40 0)">
      <g id="birds" className="summer-gulls">
      <g>
      <path className="summer-gull" d="M310 120 q 7.0 -7.0 14.0 0 q 7.0 -7.0 14.0 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M352 104 q 5.6 -5.6 11.2 0 q 5.6 -5.6 11.2 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M398 132 q 6.3 -6.3 12.6 0 q 6.3 -6.3 12.6 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M560 86 q 4.9 -4.9 9.8 0 q 4.9 -4.9 9.8 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M600 98 q 4.2 -4.2 8.4 0 q 4.2 -4.2 8.4 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M930 150 q 5.6 -5.6 11.2 0 q 5.6 -5.6 11.2 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      </g>
      <g transform="translate(-1250 0)">
      <path className="summer-gull" d="M310 120 q 7.0 -7.0 14.0 0 q 7.0 -7.0 14.0 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M352 104 q 5.6 -5.6 11.2 0 q 5.6 -5.6 11.2 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M398 132 q 6.3 -6.3 12.6 0 q 6.3 -6.3 12.6 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M560 86 q 4.9 -4.9 9.8 0 q 4.9 -4.9 9.8 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M600 98 q 4.2 -4.2 8.4 0 q 4.2 -4.2 8.4 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      <path className="summer-gull" d="M930 150 q 5.6 -5.6 11.2 0 q 5.6 -5.6 11.2 0" fill="none" stroke="#d9cfd2" strokeWidth="2.8" strokeLinecap="round" />
      </g></g>

      </g>
      <g transform="translate(40 0)">
      </g>
      <rect x="40" y="0" width="1250" height="600" fill="url(#glass4)" />
    </Room>
  );
}
