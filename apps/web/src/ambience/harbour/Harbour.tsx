/** The harbour at night in every season: the canal seen from the quay, the houses across with their two chimneys, three boats, the
 *  lamps, the moon. The drawing of the canvas board "Harbour at night, J" as reworked on "Harbour, Winter, try 18" (#456: lived-in
 *  houses with gables and a quarter behind them, lamps with volume, reflections in broken strokes), 1440 by 900 and cropped to fill
 *  the window; what moves in every season (stars, halos and windows, the water, the boats) is the `harbour-` classes in room.css.
 *  A season gives its sky, its seven trees along the far quay and whatever else is its own; Winter also asks for the snow that lies
 *  on the scene's own shapes, which is drawn here, each piece beside the shape it lies on. */
import type { ReactNode } from "react";

/** The canal at night: the water of every season but Summer. */
const NIGHT_SEA = (
  <linearGradient id="harbour-sea" x1="0" y1="420" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#6a5f8c" /><stop offset="0.12" stopColor="#3d4a78" /><stop offset="0.45" stopColor="#1f2b55" /><stop offset="1" stopColor="#0c1230" /></linearGradient>
);

const NIGHT_SKY = (
  <linearGradient id="harbour-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a52"></stop><stop offset="0.5" stopColor="#3a3a7e"></stop><stop offset="0.85" stopColor="#6b5583"></stop><stop offset="1" stopColor="#9c7a6e"></stop></linearGradient>
);

/** A faint silver veil in three bands, still: what the sky holds when a season gives nothing of its own. */
export const VEIL = (
  <g id="harbour-sky-veil" opacity="0.5"><defs><radialGradient id="harbour-veil" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#c9d2ee" stopOpacity="0.13" /><stop offset="0.6" stopColor="#c9d2ee" stopOpacity="0.05" /><stop offset="1" stopColor="#c9d2ee" stopOpacity="0" /></radialGradient></defs><ellipse cx="380" cy="170" rx="560" ry="42" fill="url(#harbour-veil)" /><ellipse cx="1080" cy="236" rx="520" ry="34" fill="url(#harbour-veil)" /><ellipse cx="700" cy="62" rx="640" ry="36" fill="url(#harbour-veil)" /></g>
);

const CHIMNEYS = (
  <g id="harbour-chimneys">
  <rect x="594.5" y="231.0" width="11" height="22" fill="#24213b" /><rect x="593.0" y="228.0" width="14" height="4" fill="#14152e" />
  <rect x="983.0" y="166.0" width="14" height="26" fill="#24213b" /><rect x="981.5" y="163.0" width="17" height="4" fill="#14152e" />
  </g>
);

interface HarbourProps {
  /** The gradient `harbour-sky`. */
  sky?: ReactNode;
  /** The water: the gradient `harbour-sea`. */
  sea?: ReactNode;
  /** What the sky holds by the moon: the veil, unless a season has clouds or birds of its own. */
  clouds?: ReactNode;
  /** The two chimneys on the roofs across the water. */
  chimneys?: ReactNode;
  /** The seven trees along the far quay, one between each pair of lamp posts. */
  trees: ReactNode;
  /** What else is moored along the far quay. */
  moored?: ReactNode;
  /** What our boat carries, rocking with it. */
  aboard?: ReactNode;
  /** What lies over the whole scene: what falls, what floats, what stands on our quay. */
  children?: ReactNode;
  /** Winter's: snow lying on the roofs, the sills, the lamps, the bollards and the boats, and a bank of it along our quay. */
  snow?: boolean;
}

export default function Harbour({ sky = NIGHT_SKY, sea = NIGHT_SEA, clouds = VEIL, chimneys = CHIMNEYS, trees, moored, aboard, children, snow = false }: HarbourProps) {
  return (
<svg aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
  <defs>{sky}{sea}<linearGradient id="harbour-quay" x1="0" y1="420" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#4a4d70" /><stop offset="1" stopColor="#2d3050" /></linearGradient><radialGradient id="harbour-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#f6ecd2" stopOpacity="0.6" /><stop offset="0.5" stopColor="#f6ecd2" stopOpacity="0.1" /><stop offset="1" stopColor="#f6ecd2" stopOpacity="0" /></radialGradient><radialGradient id="harbour-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffc277" stopOpacity="0.6" /><stop offset="0.45" stopColor="#ffc277" stopOpacity="0.15" /><stop offset="1" stopColor="#ffc277" stopOpacity="0" /></radialGradient></defs>
  {/* A canal harbour at night, from our quay, the view turned 42 degrees to the right of the canal's axis:
       a boat moored in front of us, the canal running away past the left edge, its vanishing point out of frame, the houses across the water only. */}
  <defs><linearGradient id="harbour-postlight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9a85c" stopOpacity="0.8" /><stop offset="0.45" stopColor="#a9834c" stopOpacity="0.35" /><stop offset="1" stopColor="#a9834c" stopOpacity="0" /></linearGradient></defs>
  <defs><radialGradient id="harbour-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe0a0" stopOpacity="0.5" /><stop offset="0.5" stopColor="#ffd28a" stopOpacity="0.2" /><stop offset="1" stopColor="#ffd28a" stopOpacity="0" /></radialGradient><radialGradient id="harbour-wall" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.2" /><stop offset="0.55" stopColor="#ffcf7a" stopOpacity="0.08" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
  <rect width="1440" height="440" fill="url(#harbour-sky)" />
  <g fill="#f2e6d8"><circle className="harbour-star" cx="936" cy="294" r="1.5" /><circle className="harbour-star" cx="935" cy="268" r="1" /><circle className="harbour-star" cx="388" cy="270" r="1.5" /><circle className="harbour-star" cx="1299" cy="322" r="1" /><circle className="harbour-star" cx="202" cy="236" r="1.2" /><circle className="harbour-star" cx="300" cy="54" r="0.8" /><circle className="harbour-star" cx="1229" cy="210" r="1.5" /><circle className="harbour-star" cx="1349" cy="323" r="1" /><circle className="harbour-star" cx="1286" cy="15" r="0.8" /><circle className="harbour-star" cx="131" cy="26" r="1" /><circle className="harbour-star" cx="505" cy="315" r="0.8" /><circle className="harbour-star" cx="960" cy="175" r="1.5" /><circle className="harbour-star" cx="1220" cy="108" r="1" /><circle className="harbour-star" cx="1321" cy="158" r="1.5" /><circle className="harbour-star" cx="19" cy="51" r="1.5" /><circle className="harbour-star" cx="1351" cy="150" r="1.5" /><circle className="harbour-star" cx="1138" cy="50" r="1.2" /><circle className="harbour-star" cx="655" cy="125" r="1.2" /><circle className="harbour-star" cx="70" cy="43" r="0.8" /><circle className="harbour-star" cx="830" cy="63" r="1.2" /><circle className="harbour-star" cx="801" cy="42" r="0.8" /><circle className="harbour-star" cx="1412" cy="8" r="1" /><circle className="harbour-star" cx="439" cy="34" r="1.5" /><circle className="harbour-star" cx="778" cy="211" r="1.5" /><circle className="harbour-star" cx="159" cy="297" r="1" /><circle className="harbour-star" cx="1392" cy="146" r="1.2" /><circle className="harbour-star" cx="188" cy="167" r="1.2" /><circle className="harbour-star" cx="41" cy="217" r="0.8" /><circle className="harbour-star" cx="285" cy="134" r="0.8" /><circle className="harbour-star" cx="32" cy="38" r="1.5" /><circle className="harbour-star" cx="1007" cy="98" r="1" /><circle className="harbour-star" cx="926" cy="268" r="1" /><circle className="harbour-star" cx="278" cy="222" r="1.5" /><circle className="harbour-star" cx="248" cy="210" r="1.5" /><circle className="harbour-star" cx="445" cy="8" r="1.2" /><circle className="harbour-star" cx="1223" cy="163" r="0.8" /><circle className="harbour-star" cx="441" cy="103" r="1.5" /><circle className="harbour-star" cx="1242" cy="336" r="0.8" /><circle className="harbour-star" cx="96" cy="82" r="1" /><circle className="harbour-star" cx="914" cy="140" r="0.8" /><circle className="harbour-star" cx="1259" cy="176" r="1.2" /><circle className="harbour-star" cx="800" cy="45" r="0.8" /><circle className="harbour-star" cx="194" cy="114" r="1" /><circle className="harbour-star" cx="41" cy="315" r="1.2" /><circle className="harbour-star" cx="771" cy="326" r="1.5" /><circle className="harbour-star" cx="270" cy="308" r="1.5" /></g>
  <circle cx="860" cy="118" r="260" fill="url(#harbour-glow)" />
  <circle cx="860" cy="118" r="74" fill="#f6ecd2" />
  <circle cx="834" cy="98" r="13" fill="#e9dcc0" opacity="0.7" />
  <circle cx="886" cy="146" r="8" fill="#e9dcc0" opacity="0.6" />
  <circle cx="876" cy="88" r="5.5" fill="#e9dcc0" opacity="0.5" />
  <circle cx="852" cy="154" r="5" fill="#e9dcc0" opacity="0.45" />
  {clouds}
  <polygon points="1540.0,496.3 -75.8,420.7 -80.1,420.7 1540.0,528.4" fill="url(#harbour-quay)" />
  {snow && <><polygon points="1540.0,521.5 -80.1,420.7 1540.0,528.4" fill="#aab3d2" opacity="0.8" /></>}
  <g id="harbour-backdrop" fill="#27305a" opacity="0.57"><polygon points="505,430 505,252 548,246 548,430" opacity="0.6" /><polygon points="640,430 640,226 668,214 700,226 700,430" opacity="0.6" /><polygon points="1040,430 1040,186 1100,180 1100,430" opacity="0.6" /><polygon points="250,430 250,322 290,300 330,322 330,430" /><polygon points="338,430 338,330 420,326 420,430" /><polygon points="468,430 468,232 484,190 500,232 500,430" /><polygon points="575,430 575,214 640,208 640,430" /><polygon points="700,430 700,232 750,204 800,232 800,430" /><polygon points="950,430 950,176 995,146 1040,176 1040,430" /><polygon points="1215,430 1215,84 1300,76 1300,430" /></g>
  <polygon points="64.4,427.2 -19.9,423.3 -19.9,408.9 64.4,395.7" fill="#2b2a4a" />
  <defs><linearGradient id="harbour-eave-0" gradientUnits="userSpaceOnUse" x1="-19.9" y1="408.9" x2="-19.5" y2="411.7"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-0" gradientUnits="userSpaceOnUse" x1="-19.9" y1="423.3" x2="-19.8" y2="421.9"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="-19.9,408.9 64.4,395.7 64.4,402.1 -19.9,411.8" fill="url(#harbour-eave-0)" />
  <polygon points="64.4,427.2 -19.9,423.3 -19.9,421.9 64.4,424.0" fill="url(#harbour-foot-0)" />
  
  <polygon points="64.4,395.7 -19.9,408.9 -19.9,406.9 64.4,393.2" fill="#1c1b36" />
  {snow && <><polygon points="-19.9,406.9 64.4,393.2 64.4,394.7 57.4,395.9 50.4,397.5 43.3,398.5 36.3,399.4 29.3,400.2 22.3,401.9 15.2,402.9 8.2,404.0 1.2,404.7 -5.8,406.1 -12.9,407.4 -19.9,408.5" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="64.4,395.7 70.7,395.7 70.7,427.2 64.4,427.2" fill="#1b1b35" />
  <polygon points="64.4,393.2 70.7,393.2 70.7,395.7 64.4,395.7" fill="#121228" />
  {snow && <><polygon points="64.4,393.2 70.7,393.2 70.7,394.7 64.4,394.7" fill="#aab3d2" /></>}
  <polygon points="148.4,431.2 64.4,427.2 64.4,385.5 148.4,366.8" fill="#30294d" />
  <defs><linearGradient id="harbour-eave-1" gradientUnits="userSpaceOnUse" x1="64.4" y1="385.5" x2="66.2" y2="393.5"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-1" gradientUnits="userSpaceOnUse" x1="64.4" y1="427.2" x2="64.6" y2="423.0"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="64.4,385.5 148.4,366.8 148.4,379.7 64.4,393.9" fill="url(#harbour-eave-1)" />
  <polygon points="148.4,431.2 64.4,427.2 64.4,423.0 148.4,424.8" fill="url(#harbour-foot-1)" />
  
  <polygon points="148.4,366.8 64.4,385.5 64.4,381.1 148.4,362.1" fill="#1c1b36" />
  {snow && <><polygon points="64.4,381.1 148.4,362.1 148.4,365.2 141.4,366.5 134.4,368.8 127.4,370.6 120.4,372.1 113.4,372.5 106.4,374.9 99.4,376.6 92.4,378.7 85.4,379.1 78.4,380.8 71.4,382.8 64.4,384.8" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="148.4,366.8 161.3,366.8 161.3,431.2 148.4,431.2" fill="#1e1a36" />
  <polygon points="148.4,362.1 161.3,362.1 161.3,366.8 148.4,366.8" fill="#121228" />
  {snow && <><polygon points="148.4,362.1 161.3,362.1 161.3,364.9 148.4,364.9" fill="#aab3d2" /></>}
  <polygon points="237.2,435.3 148.4,431.2 148.4,382.5 237.2,368.6" fill="#3d3560" />
  <defs><linearGradient id="harbour-eave-2" gradientUnits="userSpaceOnUse" x1="148.4" y1="382.5" x2="149.9" y2="392.1"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-2" gradientUnits="userSpaceOnUse" x1="148.4" y1="431.2" x2="148.6" y2="426.4"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="148.4,382.5 237.2,368.6 237.2,381.9 148.4,392.3" fill="url(#harbour-eave-2)" />
  <polygon points="237.2,435.3 148.4,431.2 148.4,426.4 237.2,428.7" fill="url(#harbour-foot-2)" />
  
  <polygon points="237.2,368.6 148.4,382.5 148.4,376.2 237.2,361.4" fill="#1c1b36" />
  {snow && <><polygon points="148.4,376.2 237.2,361.4 237.2,366.9 229.8,367.0 222.4,368.5 215.0,370.3 207.6,372.4 200.2,371.9 192.8,373.3 185.4,374.4 178.0,377.2 170.6,377.2 163.2,377.9 155.8,379.0 148.4,381.3" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="237.2,368.6 250.5,368.6 250.5,435.3 237.2,435.3" fill="#242040" />
  <polygon points="237.2,361.4 250.5,361.4 250.5,368.6 237.2,368.6" fill="#121228" />
  {snow && <><polygon points="237.2,361.4 250.5,361.4 250.5,365.7 237.2,365.7" fill="#aab3d2" /></>}
  <polygon points="235.0,421.8 232.4,421.8 232.4,408.5 235.0,408.4" fill="#2b2645" />
  <polygon points="228.1,421.8 225.6,421.7 225.6,408.7 228.1,408.6" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="221.4,421.7 219.0,421.7 219.0,408.9 221.4,408.8" fill="#2b2645" />
  <polygon points="215.1,421.7 212.8,421.7 212.8,409.2 215.1,409.1" fill="#2b2645" />
  <polygon points="209.0,421.6 206.7,421.6 206.7,409.4 209.0,409.3" fill="#ffcf7a" />
  <polygon points="203.1,421.6 201.0,421.6 201.0,409.6 203.1,409.5" fill="#2b2645" />
  <polygon points="197.5,421.6 195.4,421.6 195.4,409.8 197.5,409.7" fill="#2b2645" />
  <polygon points="192.0,421.6 190.0,421.5 190.0,410.0 192.0,409.9" fill="#ffcf7a" />
  <polygon points="186.8,421.5 184.9,421.5 184.9,410.2 186.8,410.1" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="181.7,421.5 179.9,421.5 179.9,410.3 181.7,410.3" fill="#ffcf7a" />
  <polygon points="176.9,421.5 175.1,421.5 175.1,410.5 176.9,410.4" fill="#ffcf7a" />
  <polygon points="172.2,421.4 170.5,421.4 170.5,410.7 172.2,410.6" fill="#ffcf7a" />
  <polygon points="167.7,421.4 166.0,421.4 166.0,410.8 167.7,410.8" fill="#2b2645" />
  <polygon points="235.0,395.8 232.4,396.0 232.4,382.7 235.0,382.4" fill="#2b2645" />
  <polygon points="228.1,396.3 225.6,396.5 225.6,383.5 228.1,383.2" fill="#2b2645" />
  <polygon points="221.4,396.8 219.0,397.0 219.0,384.2 221.4,384.0" fill="#2b2645" />
  <polygon points="215.1,397.3 212.8,397.5 212.8,385.0 215.1,384.7" fill="#2b2645" />
  <polygon points="209.0,397.8 206.7,397.9 206.7,385.7 209.0,385.4" fill="#ffcf7a" />
  <polygon points="203.1,398.2 201.0,398.4 201.0,386.3 203.1,386.1" fill="#2b2645" />
  <polygon points="197.5,398.6 195.4,398.8 195.4,387.0 197.5,386.7" fill="#2b2645" />
  <polygon points="192.0,399.0 190.0,399.2 190.0,387.6 192.0,387.4" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="186.8,399.4 184.9,399.5 184.9,388.2 186.8,388.0" fill="#2b2645" />
  <polygon points="181.7,399.8 179.9,399.9 179.9,388.8 181.7,388.5" fill="#2b2645" />
  <polygon points="176.9,400.1 175.1,400.3 175.1,389.3 176.9,389.1" fill="#ffcf7a" />
  <polygon points="172.2,400.5 170.5,400.6 170.5,389.8 172.2,389.6" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="167.7,400.8 166.0,400.9 166.0,390.4 167.7,390.2" fill="#ffcf7a" />
  <polygon points="331.5,439.7 237.2,435.3 237.2,368.6 331.5,353.8" fill="#2a2d55" />
  <defs><linearGradient id="harbour-eave-3" gradientUnits="userSpaceOnUse" x1="237.2" y1="368.6" x2="239.2" y2="381.6"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-3" gradientUnits="userSpaceOnUse" x1="237.2" y1="435.3" x2="237.5" y2="428.7"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="237.2,368.6 331.5,353.8 331.5,370.9 237.2,381.9" fill="url(#harbour-eave-3)" />
  <polygon points="331.5,439.7 237.2,435.3 237.2,428.7 331.5,431.1" fill="url(#harbour-foot-3)" />
  
  <polygon points="331.5,353.8 237.2,368.6 237.2,360.0 331.5,344.2" fill="#1c1b36" />
  {snow && <><polygon points="237.2,360.0 331.5,344.2 331.5,352.2 323.6,352.4 315.8,352.7 307.9,354.1 300.1,357.6 292.2,357.6 284.4,358.5 276.5,358.5 268.6,362.1 260.8,363.0 252.9,363.8 245.1,363.8 237.2,366.0" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="331.5,353.8 348.7,353.8 348.7,439.7 331.5,439.7" fill="#1a1c3a" />
  <polygon points="331.5,344.2 348.7,344.2 348.7,353.8 331.5,353.8" fill="#121228" />
  {snow && <><polygon points="331.5,344.2 348.7,344.2 348.7,350.0 331.5,350.0" fill="#aab3d2" /></>}
  <polygon points="327.7,422.3 323.3,422.3 323.3,405.2 327.7,405.0" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="316.1,422.2 312.0,422.2 312.0,405.6 316.1,405.5" fill="#1e203d" />
  <polygon points="305.1,422.2 301.2,422.2 301.2,406.0 305.1,405.8" fill="#ffcf7a" />
  <polygon points="294.7,422.1 291.1,422.1 291.1,406.4 294.7,406.2" fill="#1e203d" />
  <polygon points="284.9,422.1 281.4,422.0 281.4,406.7 284.9,406.6" fill="#1e203d" />
  <polygon points="275.5,422.0 272.2,422.0 272.2,407.0 275.5,406.9" fill="#1e203d" />
  <polygon points="266.6,422.0 263.5,421.9 263.5,407.3 266.6,407.2" fill="#1e203d" />
  <polygon points="258.1,421.9 255.1,421.9 255.1,407.6 258.1,407.5" fill="#1e203d" />
  <polygon points="250.0,421.9 247.2,421.9 247.2,407.9 250.0,407.8" fill="#ffcf7a" />
  <polygon points="242.3,421.8 239.6,421.8 239.6,408.2 242.3,408.1" fill="#ffcf7a" />
  <polygon points="327.7,388.9 323.3,389.3 323.3,372.2 327.7,371.7" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="316.1,389.8 312.0,390.1 312.0,373.5 316.1,373.0" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="305.1,390.6 301.2,390.9 301.2,374.7 305.1,374.3" fill="#ffcf7a" />
  <polygon points="294.7,391.4 291.1,391.7 291.1,375.9 294.7,375.5" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="284.9,392.1 281.4,392.4 281.4,377.0 284.9,376.6" fill="#1e203d" />
  <polygon points="275.5,392.8 272.2,393.1 272.2,378.1 275.5,377.7" fill="#1e203d" />
  <polygon points="266.6,393.5 263.5,393.7 263.5,379.1 266.6,378.7" fill="#ffcf7a" />
  <polygon points="258.1,394.1 255.1,394.3 255.1,380.1 258.1,379.7" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="250.0,394.7 247.2,394.9 247.2,381.0 250.0,380.6" fill="#1e203d" />
  <polygon points="242.3,395.3 239.6,395.5 239.6,381.9 242.3,381.5" fill="#ffcf7a" />
  <polygon points="431.5,444.4 331.5,439.7 331.5,367.8 431.5,355.4" fill="#3a3356" />
  <defs><linearGradient id="harbour-eave-4" gradientUnits="userSpaceOnUse" x1="331.5" y1="367.8" x2="333.3" y2="381.9"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-4" gradientUnits="userSpaceOnUse" x1="331.5" y1="439.7" x2="331.8" y2="432.5"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="331.5,367.8 431.5,355.4 431.5,373.2 331.5,382.2" fill="url(#harbour-eave-4)" />
  <polygon points="431.5,444.4 331.5,439.7 331.5,432.5 431.5,435.4" fill="url(#harbour-foot-4)" />
  
  <polygon points="431.5,355.4 331.5,367.8 331.5,356.8 431.5,343.2" fill="#1c1b36" />
  {snow && <><polygon points="331.5,356.8 431.5,343.2 431.5,352.8 423.2,354.2 414.8,353.9 406.5,353.3 398.2,356.9 389.8,358.0 381.5,359.4 373.2,357.5 364.8,360.4 356.5,362.1 348.2,364.0 339.8,362.8 331.5,363.5" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="431.5,355.4 449.3,355.4 449.3,444.4 431.5,444.4" fill="#22203b" />
  <polygon points="431.5,343.2 449.3,343.2 449.3,355.4 431.5,355.4" fill="#121228" />
  {snow && <><polygon points="431.5,343.2 449.3,343.2 449.3,350.5 431.5,350.5" fill="#aab3d2" /></>}
  <polygon points="426.1,422.8 419.6,422.8 419.6,401.8 426.1,401.5" fill="#29243d" />
  <polygon points="419.6,422.8 420.6,422.8 420.6,401.8 419.6,401.8" fill="#564f74" />
  <polygon points="419.6,401.8 426.1,401.5 426.1,403.6 419.6,403.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="409.4,422.8 403.2,422.7 403.2,402.3 409.4,402.1" fill="#29243d" />
  <polygon points="403.2,422.7 404.1,422.7 404.1,402.3 403.2,402.3" fill="#564f74" />
  <polygon points="403.2,402.3 409.4,402.1 409.4,404.2 403.2,404.3" fill="#0b0c20" opacity="0.6" />
  <polygon points="393.7,422.7 387.9,422.6 387.9,402.9 393.7,402.7" fill="#29243d" />
  <polygon points="387.9,422.6 388.8,422.6 388.8,402.9 387.9,402.9" fill="#564f74" />
  <polygon points="387.9,402.9 393.7,402.7 393.7,404.7 387.9,404.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="378.9,422.6 373.5,422.6 373.5,403.4 378.9,403.2" fill="#ffcf7a" />
  <polygon points="373.5,422.6 374.3,422.6 374.3,403.4 373.5,403.4" fill="#937966" />
  <polygon points="373.5,403.4 378.9,403.2 378.9,405.1 373.5,405.3" fill="#0b0c20" opacity="0.6" />
  <polygon points="365.0,422.5 359.9,422.5 359.9,403.9 365.0,403.7" fill="#29243d" />
  <polygon points="359.9,422.5 360.7,422.5 360.7,403.9 359.9,403.9" fill="#564f74" />
  <polygon points="359.9,403.9 365.0,403.7 365.0,405.6 359.9,405.8" fill="#0b0c20" opacity="0.6" />
  <polygon points="352.0,422.4 347.1,422.4 347.1,404.3 352.0,404.2" fill="#ffcf7a" />
  <polygon points="339.6,422.4 335.0,422.3 335.0,404.8 339.6,404.6" fill="#29243d" />
  <polygon points="544.5,449.7 431.5,444.4 431.5,303.6 544.5,278.5" fill="#332f52" />
  <defs><linearGradient id="harbour-eave-5" gradientUnits="userSpaceOnUse" x1="431.5" y1="303.6" x2="437.5" y2="330.5"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-5" gradientUnits="userSpaceOnUse" x1="431.5" y1="444.4" x2="432.2" y2="430.4"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="431.5,303.6 544.5,278.5 544.5,312.7 431.5,331.8" fill="url(#harbour-eave-5)" />
  <polygon points="544.5,449.7 431.5,444.4 431.5,430.4 544.5,432.5" fill="url(#harbour-foot-5)" />
  
  <polygon points="544.5,278.5 431.5,303.6 431.5,289.8 544.5,264.1" fill="#1c1b36" />
  {snow && <><polygon points="431.5,289.8 544.5,264.1 544.5,273.6 535.1,277.9 525.7,280.2 516.2,279.2 506.8,282.1 497.4,284.8 488.0,289.6 478.6,288.3 469.2,290.4 459.8,292.4 450.3,297.5 440.9,298.3 431.5,298.5" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="544.5,278.5 578.7,278.5 578.7,449.7 544.5,449.7" fill="#1f1e39" />
  <polygon points="544.5,264.1 578.7,264.1 578.7,278.5 544.5,278.5" fill="#121228" />
  {snow && <><polygon points="544.5,264.1 578.7,264.1 578.7,272.7 544.5,272.7" fill="#aab3d2" /></>}
  <polygon points="535.9,423.4 526.2,423.4 526.2,397.9 535.9,397.6" fill="#24213b" />
  <polygon points="526.2,423.4 527.7,423.4 527.7,397.9 526.2,397.9" fill="#504c71" />
  <polygon points="526.2,397.9 535.9,397.6 535.9,400.2 526.2,400.4" fill="#0b0c20" opacity="0.6" />
  <polygon points="510.2,423.3 501.4,423.3 501.4,398.8 510.2,398.5" fill="#ffcf7a" />
  <polygon points="501.4,423.3 502.7,423.3 502.7,398.8 501.4,398.8" fill="#8f7764" />
  <polygon points="501.4,398.8 510.2,398.5 510.2,401.0 501.4,401.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="486.6,423.2 478.4,423.1 478.4,399.6 486.6,399.4" fill="#24213b" />
  <polygon points="478.4,423.1 479.6,423.1 479.6,399.6 478.4,399.6" fill="#504c71" />
  <polygon points="478.4,399.6 486.6,399.4 486.6,401.8 478.4,402.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="464.8,423.1 457.2,423.0 457.2,400.4 464.8,400.1" fill="#24213b" />
  <polygon points="457.2,423.0 458.3,423.0 458.3,400.4 457.2,400.4" fill="#504c71" />
  <polygon points="457.2,400.4 464.8,400.1 464.8,402.4 457.2,402.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="444.5,422.9 437.5,422.9 437.5,401.1 444.5,400.9" fill="#24213b" />
  <polygon points="437.5,422.9 438.6,422.9 438.6,401.1 437.5,401.1" fill="#504c71" />
  <polygon points="437.5,401.1 444.5,400.9 444.5,403.1 437.5,403.3" fill="#0b0c20" opacity="0.6" />
  <polygon points="535.9,373.5 526.2,374.2 526.2,348.7 535.9,347.6" fill="#ffcf7a" />
  <polygon points="526.2,374.2 527.7,374.1 527.7,348.5 526.2,348.7" fill="#8f7764" />
  <polygon points="526.2,348.7 535.9,347.6 535.9,350.2 526.2,351.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="510.2,375.4 501.4,376.0 501.4,351.6 510.2,350.6" fill="#ffcf7a" />
  <polygon points="501.4,376.0 502.7,375.9 502.7,351.5 501.4,351.6" fill="#8f7764" />
  <polygon points="501.4,351.6 510.2,350.6 510.2,353.1 501.4,354.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="486.6,377.1 478.4,377.7 478.4,354.2 486.6,353.3" fill="#24213b" />
  <polygon points="478.4,377.7 479.6,377.6 479.6,354.1 478.4,354.2" fill="#504c71" />
  <polygon points="478.4,354.2 486.6,353.3 486.6,355.7 478.4,356.6" fill="#0b0c20" opacity="0.6" />
  <polygon points="464.8,378.7 457.2,379.3 457.2,356.7 464.8,355.8" fill="#ffcf7a" />
  <polygon points="457.2,379.3 458.3,379.2 458.3,356.6 457.2,356.7" fill="#8f7764" />
  <polygon points="457.2,356.7 464.8,355.8 464.8,358.1 457.2,359.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="444.5,380.2 437.5,380.8 437.5,359.0 444.5,358.2" fill="#24213b" />
  <polygon points="437.5,380.8 438.6,380.7 438.6,358.9 437.5,359.0" fill="#504c71" />
  <polygon points="437.5,359.0 444.5,358.2 444.5,360.4 437.5,361.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="677.4,455.9 544.5,449.7 544.5,278.5 677.4,248.8" fill="#27324f" />
  <defs><linearGradient id="harbour-eave-6" gradientUnits="userSpaceOnUse" x1="544.5" y1="278.5" x2="551.8" y2="311.1"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-6" gradientUnits="userSpaceOnUse" x1="544.5" y1="449.7" x2="545.3" y2="432.5"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="544.5,278.5 677.4,248.8 677.4,290.3 544.5,312.7" fill="url(#harbour-eave-6)" />
  <polygon points="677.4,455.9 544.5,449.7 544.5,432.5 677.4,435.1" fill="url(#harbour-foot-6)" />
  
  <polygon points="677.4,248.8 544.5,278.5 544.5,261.6 677.4,231.4" fill="#1c1b36" />
  {snow && <><polygon points="544.5,261.6 677.4,231.4 677.4,241.7 666.3,245.5 655.2,251.1 644.2,252.0 633.1,253.3 622.0,253.7 611.0,260.7 599.9,262.3 588.8,264.5 577.7,263.5 566.6,269.0 555.6,272.9 544.5,274.7" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="677.4,248.8 718.8,248.8 718.8,455.9 677.4,455.9" fill="#191f38" />
  <polygon points="677.4,231.4 718.8,231.4 718.8,248.8 677.4,248.8" fill="#121228" />
  {snow && <><polygon points="677.4,231.4 718.8,231.4 718.8,241.8 677.4,241.8" fill="#aab3d2" /></>}
  <circle cx="657.9" cy="408.7" r="21.0" fill="url(#harbour-wall)" />
  <polygon points="664.9,424.2 650.9,424.1 650.9,393.5 664.9,393.0" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="650.9,424.1 653.0,424.1 653.0,393.4 650.9,393.5" fill="#887962" />
  <polygon points="650.9,393.5 664.9,393.0 664.9,396.1 650.9,396.6" fill="#0b0c20" opacity="0.6" />
  <polygon points="664.9,424.2 650.9,424.1 650.9,393.5 664.9,393.0" fill="none" stroke="#6a648f" strokeWidth="0.8" strokeLinejoin="round" />
  <line x1="657.9" y1="393.2" x2="657.9" y2="424.1" stroke="#6a648f" strokeWidth="0.6" />
  <polygon points="649.2,424.1 666.6,424.2 666.6,427.0 649.2,426.8" fill="#7a74a0" />
  {snow && <><polygon points="649.2,422.6 666.6,422.7 666.6,424.2 649.2,424.1" fill="#d3daee" /></>}
  <polygon points="627.9,424.0 615.2,423.9 615.2,394.8 627.9,394.3" fill="#ffcf7a" />
  <polygon points="615.2,423.9 617.1,423.9 617.1,394.7 615.2,394.8" fill="#887962" />
  <polygon points="615.2,394.8 627.9,394.3 627.9,397.3 615.2,397.7" fill="#0b0c20" opacity="0.6" />
  <circle cx="588.6" cy="409.7" r="17.4" fill="url(#harbour-wall)" />
  <polygon points="594.4,423.8 582.8,423.7 582.8,395.9 594.4,395.5" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="582.8,423.7 584.5,423.7 584.5,395.8 582.8,395.9" fill="#887962" />
  <polygon points="582.8,395.9 594.4,395.5 594.4,398.3 582.8,398.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="563.8,423.6 553.3,423.5 553.3,397.0 563.8,396.6" fill="#1e1e35" />
  <polygon points="553.3,423.5 554.9,423.5 554.9,396.9 553.3,397.0" fill="#474f6f" />
  <polygon points="553.3,397.0 563.8,396.6 563.8,399.3 553.3,399.6" fill="#0b0c20" opacity="0.6" />
  <polygon points="664.9,363.9 650.9,364.9 650.9,334.3 664.9,332.7" fill="#1e1e35" />
  <polygon points="650.9,364.9 653.0,364.8 653.0,334.1 650.9,334.3" fill="#474f6f" />
  <polygon points="650.9,334.3 664.9,332.7 664.9,335.8 650.9,337.4" fill="#0b0c20" opacity="0.6" />
  <polygon points="664.9,363.9 650.9,364.9 650.9,334.3 664.9,332.7" fill="none" stroke="#6a648f" strokeWidth="0.8" strokeLinejoin="round" />
  <line x1="657.9" y1="333.5" x2="657.9" y2="364.4" stroke="#6a648f" strokeWidth="0.6" />
  <polygon points="650.9,364.9 645.6,365.3 645.6,334.9 650.9,334.3" fill="#2f4a44" />
  <polygon points="670.2,363.5 664.9,363.9 664.9,332.7 670.2,332.1" fill="#2f4a44" />
  <polygon points="649.2,365.0 666.6,363.8 666.6,366.5 649.2,367.8" fill="#7a74a0" />
  {snow && <><polygon points="649.2,363.5 666.6,362.3 666.6,363.8 649.2,365.0" fill="#d3daee" /></>}
  <polygon points="627.9,366.6 615.2,367.6 615.2,338.4 627.9,337.0" fill="#1e1e35" />
  <polygon points="615.2,367.6 617.1,367.5 617.1,338.2 615.2,338.4" fill="#474f6f" />
  <polygon points="615.2,338.4 627.9,337.0 627.9,340.0 615.2,341.3" fill="#0b0c20" opacity="0.6" />
  <polygon points="594.4,369.1 582.8,370.0 582.8,342.2 594.4,340.8" fill="#1e1e35" />
  <polygon points="582.8,370.0 584.5,369.9 584.5,342.0 582.8,342.2" fill="#474f6f" />
  <polygon points="582.8,342.2 594.4,340.8 594.4,343.6 582.8,345.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="563.8,371.4 553.3,372.2 553.3,345.6 563.8,344.4" fill="#ffcf7a" />
  <polygon points="553.3,372.2 554.9,372.1 554.9,345.4 553.3,345.6" fill="#887962" />
  <polygon points="553.3,345.6 563.8,344.4 563.8,347.1 553.3,348.3" fill="#0b0c20" opacity="0.6" />
  <polygon points="839.7,463.5 677.4,455.9 677.4,299.6 839.7,274.1" fill="#30294d" />
  <defs><linearGradient id="harbour-eave-7" gradientUnits="userSpaceOnUse" x1="677.4" y1="299.6" x2="682.2" y2="330.1"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-7" gradientUnits="userSpaceOnUse" x1="677.4" y1="455.9" x2="678.1" y2="440.3"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="677.4,299.6 839.7,274.1 839.7,311.9 677.4,330.9" fill="url(#harbour-eave-7)" />
  <polygon points="839.7,463.5 677.4,455.9 677.4,440.3 839.7,444.5" fill="url(#harbour-foot-7)" />
  
  <polygon points="839.7,274.1 677.4,299.6 677.4,279.6 839.7,252.5" fill="#1c1b36" />
  {snow && <><polygon points="677.4,279.6 839.7,252.5 839.7,268.5 826.2,267.7 812.7,271.5 799.1,275.7 785.6,279.7 772.1,276.4 758.5,280.0 745.0,282.5 731.5,288.9 718.0,286.8 704.5,287.9 690.9,290.6 677.4,296.1" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="839.7,274.1 877.6,274.1 877.6,463.5 839.7,463.5" fill="#1e1a36" />
  <polygon points="839.7,252.5 877.6,252.5 877.6,274.1 839.7,274.1" fill="#121228" />
  {snow && <><polygon points="839.7,252.5 877.6,252.5 877.6,265.5 839.7,265.5" fill="#aab3d2" /></>}
  <polygon points="818.2,425.0 798.0,424.9 798.0,388.2 818.2,387.5" fill="#221d37" />
  <polygon points="798.0,424.9 801.0,424.9 801.0,388.1 798.0,388.2" fill="#4e486d" />
  <polygon points="798.0,388.2 818.2,387.5 818.2,391.2 798.0,391.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="818.2,425.0 798.0,424.9 798.0,388.2 818.2,387.5" fill="none" stroke="#6a648f" strokeWidth="1.0" strokeLinejoin="round" />
  <line x1="808.1" y1="387.9" x2="808.1" y2="424.9" stroke="#6a648f" strokeWidth="0.7" />
  <polygon points="795.6,424.9 820.6,425.0 820.6,428.3 795.6,428.2" fill="#7a74a0" />
  {snow && <><polygon points="795.6,423.1 820.6,423.2 820.6,425.0 795.6,424.9" fill="#d3daee" /></>}
  <polygon points="759.7,424.7 742.0,424.6 742.0,390.2 759.7,389.6" fill="#221d37" />
  <polygon points="742.0,424.6 744.7,424.6 744.7,390.1 742.0,390.2" fill="#4e486d" />
  <polygon points="742.0,390.2 759.7,389.6 759.7,393.1 742.0,393.6" fill="#0b0c20" opacity="0.6" />
  <polygon points="759.7,459.8 742.0,458.9 742.0,390.2 759.7,389.6" fill="#3a2a2e" />
  <polygon points="742.0,458.9 744.7,459.0 744.7,390.1 742.0,390.2" fill="#4e486d" />
  <polygon points="742.0,390.2 759.7,389.6 759.7,396.6 742.0,397.1" fill="#0b0c20" opacity="0.6" />
  <polygon points="759.7,459.8 742.0,458.9 742.0,390.2 759.7,389.6" fill="none" stroke="#6a648f" strokeWidth="0.9" strokeLinejoin="round" />
  <polygon points="744.1,390.1 757.6,389.7 757.6,395.3 744.1,395.6" fill="#ffcf7a" opacity="0.75" />
  <circle cx="756.2" cy="424.7" r="0.9" fill="#d9b070" />
  <polygon points="708.3,424.4 692.6,424.3 692.6,392.0 708.3,391.4" fill="#221d37" />
  <polygon points="692.6,424.3 695.0,424.3 695.0,391.9 692.6,392.0" fill="#4e486d" />
  <polygon points="692.6,392.0 708.3,391.4 708.3,394.7 692.6,395.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="708.3,424.4 692.6,424.3 692.6,392.0 708.3,391.4" fill="none" stroke="#6a648f" strokeWidth="0.8" strokeLinejoin="round" />
  <line x1="700.5" y1="391.7" x2="700.5" y2="424.4" stroke="#6a648f" strokeWidth="0.6" />
  <polygon points="690.7,424.3 710.2,424.4 710.2,427.3 690.7,427.2" fill="#7a74a0" />
  {snow && <><polygon points="690.7,422.7 710.2,422.8 710.2,424.4 690.7,424.3" fill="#d3daee" /></>}
  <circle cx="808.1" cy="334.7" r="30.3" fill="url(#harbour-wall)" />
  <polygon points="818.2,352.5 798.0,354.0 798.0,317.3 818.2,315.0" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="798.0,354.0 801.0,353.8 801.0,317.0 798.0,317.3" fill="#8d7461" />
  <polygon points="798.0,317.3 818.2,315.0 818.2,318.8 798.0,321.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="818.2,352.5 798.0,354.0 798.0,317.3 818.2,315.0" fill="none" stroke="#6a648f" strokeWidth="1.0" strokeLinejoin="round" />
  <line x1="808.1" y1="316.1" x2="808.1" y2="353.2" stroke="#6a648f" strokeWidth="0.7" />
  <polygon points="798.0,354.0 790.3,354.6 790.3,318.2 798.0,317.3" fill="#4a3a2c" />
  <polygon points="825.9,351.9 818.2,352.5 818.2,315.0 825.9,314.1" fill="#4a3a2c" />
  <polygon points="795.6,354.2 820.6,352.3 820.6,355.6 795.6,357.5" fill="#7a74a0" />
  {snow && <><polygon points="795.6,352.4 820.6,350.5 820.6,352.3 795.6,354.2" fill="#d3daee" /></>}
  <polygon points="759.7,356.8 742.0,358.1 742.0,323.8 759.7,321.7" fill="#ffcf7a" />
  <polygon points="742.0,358.1 744.7,357.9 744.7,323.5 742.0,323.8" fill="#8d7461" />
  <polygon points="742.0,323.8 759.7,321.7 759.7,325.2 742.0,327.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="759.7,356.8 742.0,358.1 742.0,323.8 759.7,321.7" fill="none" stroke="#6a648f" strokeWidth="0.9" strokeLinejoin="round" />
  <line x1="750.9" y1="322.8" x2="750.9" y2="357.5" stroke="#6a648f" strokeWidth="0.6" />
  <polygon points="739.9,358.3 761.8,356.6 761.8,359.7 739.9,361.3" fill="#7a74a0" />
  {snow && <><polygon points="739.9,356.6 761.8,354.9 761.8,356.6 739.9,358.3" fill="#d3daee" /></>}
  <circle cx="700.5" cy="344.9" r="23.5" fill="url(#harbour-wall)" />
  <polygon points="708.3,360.6 692.6,361.8 692.6,329.5 708.3,327.7" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="692.6,361.8 695.0,361.6 695.0,329.2 692.6,329.5" fill="#8d7461" />
  <polygon points="692.6,329.5 708.3,327.7 708.3,331.0 692.6,332.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="708.3,360.6 692.6,361.8 692.6,329.5 708.3,327.7" fill="none" stroke="#6a648f" strokeWidth="0.8" strokeLinejoin="round" />
  <line x1="700.5" y1="328.6" x2="700.5" y2="361.2" stroke="#6a648f" strokeWidth="0.6" />
  <polygon points="692.6,361.8 686.6,362.3 686.6,330.2 692.6,329.5" fill="#4a3a2c" />
  <polygon points="714.3,360.1 708.3,360.6 708.3,327.7 714.3,327.0" fill="#4a3a2c" />
  <polygon points="690.7,361.9 710.2,360.5 710.2,363.4 690.7,364.9" fill="#7a74a0" />
  {snow && <><polygon points="690.7,360.3 710.2,358.9 710.2,360.5 690.7,361.9" fill="#d3daee" /></>}
  <polygon points="1058.2,473.7 839.7,463.5 839.7,243.4 1058.2,201.9" fill="#473352" />
  <defs><linearGradient id="harbour-eave-8" gradientUnits="userSpaceOnUse" x1="839.7" y1="243.4" x2="847.8" y2="285.9"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-8" gradientUnits="userSpaceOnUse" x1="839.7" y1="463.5" x2="840.7" y2="441.5"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="839.7,243.4 1058.2,201.9 1058.2,256.3 839.7,287.4" fill="url(#harbour-eave-8)" />
  <polygon points="1058.2,473.7 839.7,463.5 839.7,441.5 1058.2,446.5" fill="url(#harbour-foot-8)" />
  
  <polygon points="1058.2,201.9 839.7,243.4 839.7,218.8 1058.2,175.7" fill="#1c1b36" />
  {snow && <><polygon points="839.7,218.8 1058.2,175.7 1058.2,196.3 1040.0,200.6 1021.8,201.0 1003.6,201.1 985.4,210.0 967.2,213.7 949.0,217.8 930.7,214.7 912.5,222.3 894.3,227.2 876.1,232.5 857.9,231.0 839.7,233.8" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="1058.2,201.9 1112.6,201.9 1112.6,473.7 1058.2,473.7" fill="#292039" />
  <polygon points="1058.2,175.7 1112.6,175.7 1112.6,201.9 1058.2,201.9" fill="#121228" />
  {snow && <><polygon points="1058.2,175.7 1112.6,175.7 1112.6,191.4 1058.2,191.4" fill="#aab3d2" /></>}
  <polygon points="1030.4,426.2 999.8,426.0 999.8,381.0 1030.4,379.9" fill="#2b2645" />
  <polygon points="999.8,426.0 1004.4,426.0 1004.4,380.8 999.8,381.0" fill="#604f71" />
  <polygon points="999.8,381.0 1030.4,379.9 1030.4,384.5 999.8,385.5" fill="#0b0c20" opacity="0.6" />
  <polygon points="1030.4,426.2 999.8,426.0 999.8,381.0 1030.4,379.9" fill="none" stroke="#6a648f" strokeWidth="1.5" strokeLinejoin="round" />
  <line x1="1015.1" y1="380.4" x2="1015.1" y2="426.1" stroke="#6a648f" strokeWidth="1.1" />
  <polygon points="996.1,426.0 1034.1,426.2 1034.1,430.3 996.1,430.0" fill="#7a74a0" />
  {snow && <><polygon points="996.1,423.7 1034.1,424.0 1034.1,426.2 996.1,426.0" fill="#d3daee" /></>}
  <polygon points="950.8,425.7 924.4,425.6 924.4,383.7 950.8,382.7" fill="#2b2645" />
  <polygon points="924.4,425.6 928.4,425.6 928.4,383.6 924.4,383.7" fill="#604f71" />
  <polygon points="924.4,383.7 950.8,382.7 950.8,387.0 924.4,387.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="950.8,468.7 924.4,467.5 924.4,383.7 950.8,382.7" fill="#3a2a2e" />
  <polygon points="924.4,467.5 928.4,467.7 928.4,383.6 924.4,383.7" fill="#604f71" />
  <polygon points="924.4,383.7 950.8,382.7 950.8,391.3 924.4,392.1" fill="#0b0c20" opacity="0.6" />
  <polygon points="950.8,468.7 924.4,467.5 924.4,383.7 950.8,382.7" fill="none" stroke="#6a648f" strokeWidth="1.3" strokeLinejoin="round" />
  <polygon points="927.6,383.6 947.6,382.8 947.6,389.7 927.6,390.3" fill="#ffcf7a" opacity="0.75" />
  <circle cx="945.5" cy="425.7" r="1.3" fill="#d9b070" />
  <polygon points="881.8,425.4 858.7,425.2 858.7,386.0 881.8,385.2" fill="#2b2645" />
  <polygon points="858.7,425.2 862.2,425.2 862.2,385.9 858.7,386.0" fill="#604f71" />
  <polygon points="858.7,386.0 881.8,385.2 881.8,389.2 858.7,389.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="881.8,425.4 858.7,425.2 858.7,386.0 881.8,385.2" fill="none" stroke="#6a648f" strokeWidth="1.2" strokeLinejoin="round" />
  <line x1="870.2" y1="385.6" x2="870.2" y2="425.3" stroke="#6a648f" strokeWidth="0.8" />
  <polygon points="855.9,425.2 884.6,425.4 884.6,429.0 855.9,428.7" fill="#7a74a0" />
  {snow && <><polygon points="855.9,423.2 884.6,423.5 884.6,425.4 855.9,425.2" fill="#d3daee" /></>}
  <polygon points="1030.4,336.7 999.8,339.0 999.8,294.0 1030.4,290.4" fill="#2b2645" />
  <polygon points="999.8,339.0 1004.4,338.7 1004.4,293.5 999.8,294.0" fill="#604f71" />
  <polygon points="999.8,294.0 1030.4,290.4 1030.4,295.0 999.8,298.5" fill="#0b0c20" opacity="0.6" />
  <polygon points="1030.4,336.7 999.8,339.0 999.8,294.0 1030.4,290.4" fill="none" stroke="#6a648f" strokeWidth="1.5" strokeLinejoin="round" />
  <line x1="1015.1" y1="292.2" x2="1015.1" y2="337.9" stroke="#6a648f" strokeWidth="1.1" />
  <polygon points="999.8,339.0 988.2,339.9 988.2,295.4 999.8,294.0" fill="#27405a" />
  <polygon points="1042.0,335.8 1030.4,336.7 1030.4,290.4 1042.0,289.0" fill="#27405a" />
  <polygon points="996.1,339.3 1034.1,336.4 1034.1,340.5 996.1,343.3" fill="#7a74a0" />
  {snow && <><polygon points="996.1,337.0 1034.1,334.2 1034.1,336.4 996.1,339.3" fill="#d3daee" /></>}
  <polygon points="950.8,342.6 924.4,344.6 924.4,302.7 950.8,299.6" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="924.4,344.6 928.4,344.3 928.4,302.2 924.4,302.7" fill="#9a7964" />
  <polygon points="924.4,302.7 950.8,299.6 950.8,303.9 924.4,306.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="950.8,342.6 924.4,344.6 924.4,302.7 950.8,299.6" fill="none" stroke="#6a648f" strokeWidth="1.3" strokeLinejoin="round" />
  <line x1="937.6" y1="301.1" x2="937.6" y2="343.6" stroke="#6a648f" strokeWidth="0.9" />
  <polygon points="921.2,344.8 954.0,342.4 954.0,346.1 921.2,348.6" fill="#7a74a0" />
  {snow && <><polygon points="921.2,342.8 954.0,340.3 954.0,342.4 921.2,344.8" fill="#d3daee" /></>}
  <polygon points="881.8,347.8 858.7,349.5 858.7,310.3 881.8,307.6" fill="#2b2645" />
  <polygon points="858.7,349.5 862.2,349.2 862.2,309.9 858.7,310.3" fill="#604f71" />
  <polygon points="858.7,310.3 881.8,307.6 881.8,311.6 858.7,314.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="881.8,347.8 858.7,349.5 858.7,310.3 881.8,307.6" fill="none" stroke="#6a648f" strokeWidth="1.2" strokeLinejoin="round" />
  <line x1="870.2" y1="309.0" x2="870.2" y2="348.6" stroke="#6a648f" strokeWidth="0.8" />
  <polygon points="858.7,349.5 849.9,350.1 849.9,311.3 858.7,310.3" fill="#27405a" />
  <polygon points="890.6,347.2 881.8,347.8 881.8,307.6 890.6,306.6" fill="#27405a" />
  <polygon points="855.9,349.7 884.6,347.6 884.6,351.1 855.9,353.2" fill="#7a74a0" />
  {snow && <><polygon points="855.9,347.8 884.6,345.7 884.6,347.6 855.9,349.7" fill="#d3daee" /></>}
  <polygon points="1361.3,487.9 1058.2,473.7 1058.2,201.9 1361.3,144.3" fill="#2a2d55" />
  <defs><linearGradient id="harbour-eave-9" gradientUnits="userSpaceOnUse" x1="1058.2" y1="201.9" x2="1068.2" y2="254.4"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-9" gradientUnits="userSpaceOnUse" x1="1058.2" y1="473.7" x2="1059.5" y2="446.6"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="1058.2,201.9 1361.3,144.3 1361.3,213.0 1058.2,256.3" fill="url(#harbour-eave-9)" />
  <polygon points="1361.3,487.9 1058.2,473.7 1058.2,446.5 1361.3,453.5" fill="url(#harbour-foot-9)" />
  
  <polygon points="1361.3,144.3 1058.2,201.9 1058.2,171.4 1361.3,111.6" fill="#1c1b36" />
  {snow && <><polygon points="1058.2,171.4 1361.3,111.6 1361.3,132.0 1336.0,136.7 1310.8,147.4 1285.5,152.1 1260.3,155.4 1235.0,153.8 1209.8,165.7 1184.5,170.9 1159.2,177.2 1134.0,174.3 1108.7,182.1 1083.5,190.3 1058.2,196.5" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="1361.3,144.3 1430.0,144.3 1430.0,487.9 1361.3,487.9" fill="#1a1c3a" />
  <polygon points="1361.3,111.6 1430.0,111.6 1430.0,144.3 1361.3,144.3" fill="#121228" />
  {snow && <><polygon points="1361.3,111.6 1430.0,111.6 1430.0,131.2 1361.3,131.2" fill="#aab3d2" /></>}
  <polygon points="1295.0,427.6 1248.6,427.4 1248.6,372.1 1295.0,370.4" fill="#1e203d" />
  <polygon points="1248.6,427.4 1255.6,427.4 1255.6,371.8 1248.6,372.1" fill="#494b74" />
  <polygon points="1248.6,372.1 1295.0,370.4 1295.0,376.1 1248.6,377.6" fill="#0b0c20" opacity="0.6" />
  <polygon points="1295.0,427.6 1248.6,427.4 1248.6,372.1 1295.0,370.4" fill="none" stroke="#6a648f" strokeWidth="2.3" strokeLinejoin="round" />
  <line x1="1271.8" y1="371.2" x2="1271.8" y2="427.5" stroke="#6a648f" strokeWidth="1.6" />
  <polygon points="1243.0,427.4 1300.6,427.6 1300.6,432.6 1243.0,432.4" fill="#7a74a0" />
  {snow && <><polygon points="1243.0,424.6 1300.6,424.9 1300.6,427.6 1243.0,427.4" fill="#d3daee" /></>}
  <polygon points="1140.0,426.8 1103.3,426.6 1103.3,377.3 1140.0,376.0" fill="#1e203d" />
  <polygon points="1103.3,426.6 1108.8,426.6 1108.8,377.1 1103.3,377.3" fill="#494b74" />
  <polygon points="1103.3,377.3 1140.0,376.0 1140.0,381.1 1103.3,382.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="1140.0,477.5 1103.3,475.8 1103.3,377.3 1140.0,376.0" fill="#3a2a2e" />
  <polygon points="1103.3,475.8 1108.8,476.1 1108.8,377.1 1103.3,377.3" fill="#494b74" />
  <polygon points="1103.3,377.3 1140.0,376.0 1140.0,386.1 1103.3,387.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="1140.0,477.5 1103.3,475.8 1103.3,377.3 1140.0,376.0" fill="none" stroke="#6a648f" strokeWidth="1.8" strokeLinejoin="round" />
  <polygon points="1107.7,377.1 1135.6,376.2 1135.6,384.3 1107.7,385.1" fill="#ffcf7a" opacity="0.75" />
  <circle cx="1132.7" cy="426.7" r="1.8" fill="#d9b070" />
  <polygon points="1295.0,317.0 1248.6,320.5 1248.6,265.2 1295.0,259.9" fill="#1e203d" />
  <polygon points="1248.6,320.5 1255.6,320.0 1255.6,264.4 1248.6,265.2" fill="#494b74" />
  <polygon points="1248.6,265.2 1295.0,259.9 1295.0,265.6 1248.6,270.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="1295.0,317.0 1248.6,320.5 1248.6,265.2 1295.0,259.9" fill="none" stroke="#6a648f" strokeWidth="2.3" strokeLinejoin="round" />
  <line x1="1271.8" y1="262.5" x2="1271.8" y2="318.8" stroke="#6a648f" strokeWidth="1.6" />
  <polygon points="1243.0,320.9 1300.6,316.6 1300.6,321.6 1243.0,325.9" fill="#7a74a0" />
  {snow && <><polygon points="1243.0,318.2 1300.6,313.8 1300.6,316.6 1243.0,320.9" fill="#d3daee" /></>}
  <polygon points="1140.0,328.6 1103.3,331.3 1103.3,282.0 1140.0,277.8" fill="#1e203d" />
  <polygon points="1103.3,331.3 1108.8,330.9 1108.8,281.4 1103.3,282.0" fill="#494b74" />
  <polygon points="1103.3,282.0 1140.0,277.8 1140.0,282.9 1103.3,286.9" fill="#0b0c20" opacity="0.6" />
  <polygon points="1140.0,328.6 1103.3,331.3 1103.3,282.0 1140.0,277.8" fill="none" stroke="#6a648f" strokeWidth="1.8" strokeLinejoin="round" />
  <line x1="1121.7" y1="279.9" x2="1121.7" y2="330.0" stroke="#6a648f" strokeWidth="1.3" />
  <polygon points="1103.3,331.3 1089.4,332.3 1089.4,283.6 1103.3,282.0" fill="#4a3044" />
  <polygon points="1153.9,327.6 1140.0,328.6 1140.0,277.8 1153.9,276.2" fill="#4a3044" />
  <polygon points="1098.9,331.6 1144.4,328.3 1144.4,332.7 1098.9,336.1" fill="#7a74a0" />
  {snow && <><polygon points="1098.9,329.2 1144.4,325.8 1144.4,328.3 1098.9,331.6" fill="#d3daee" /></>}
  <polygon points="1881.8,512.3 1361.3,487.9 1361.3,96.4 1881.8,-19.7" fill="#453a4c" />
  <defs><linearGradient id="harbour-eave-10" gradientUnits="userSpaceOnUse" x1="1361.3" y1="96.4" x2="1378.0" y2="171.0"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-10" gradientUnits="userSpaceOnUse" x1="1361.3" y1="487.9" x2="1363.1" y2="448.8"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="1361.3,96.4 1881.8,-19.7 1881.8,86.7 1361.3,174.8" fill="url(#harbour-eave-10)" />
  <polygon points="1881.8,512.3 1361.3,487.9 1361.3,448.7 1881.8,459.1" fill="url(#harbour-foot-10)" />
  
  <polygon points="1881.8,-19.7 1361.3,96.4 1361.3,56.6 1881.8,-61.6" fill="#1c1b36" />
  {snow && <><polygon points="1361.3,56.6 1881.8,-61.6 1881.8,-36.6 1838.4,-21.2 1795.0,-6.0 1751.7,-3.0 1708.3,4.7 1664.9,12.7 1621.5,33.4 1578.2,37.6 1534.8,45.6 1491.4,50.0 1448.0,68.7 1404.7,79.6 1361.3,85.1" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="1881.8,-19.7 1988.2,-19.7 1988.2,512.3 1881.8,512.3" fill="#282336" />
  <polygon points="1881.8,-61.6 1988.2,-61.6 1988.2,-19.7 1881.8,-19.7" fill="#121228" />
  {snow && <><polygon points="1881.8,-61.6 1988.2,-61.6 1988.2,-36.5 1881.8,-36.5" fill="#aab3d2" /></>}
  <circle cx="1720.5" cy="392.6" r="122.9" fill="url(#harbour-wall)" />
  <polygon points="1761.4,430.2 1679.5,429.7 1679.5,356.7 1761.4,353.7" fill="#ffcf7a" />
  <polygon points="1679.5,429.7 1691.8,429.8 1691.8,356.2 1679.5,356.7" fill="#997d61" />
  <polygon points="1679.5,356.7 1761.4,353.7 1761.4,361.3 1679.5,364.0" fill="#0b0c20" opacity="0.6" />
  <polygon points="1761.4,430.2 1679.5,429.7 1679.5,356.7 1761.4,353.7" fill="none" stroke="#6a648f" strokeWidth="4.1" strokeLinejoin="round" />
  <line x1="1720.5" y1="355.2" x2="1720.5" y2="429.9" stroke="#6a648f" strokeWidth="2.9" />
  <polygon points="1669.7,429.6 1771.2,430.3 1771.2,436.8 1669.7,436.2" fill="#7a74a0" />
  {snow && <><polygon points="1669.7,426.0 1771.2,426.6 1771.2,430.3 1669.7,429.6" fill="#d3daee" /></>}
  <polygon points="1494.6,428.7 1434.2,428.4 1434.2,365.4 1494.6,363.3" fill="#ffcf7a" />
  <polygon points="1434.2,428.4 1443.3,428.4 1443.3,365.1 1434.2,365.4" fill="#997d61" />
  <polygon points="1434.2,365.4 1494.6,363.3 1494.6,369.8 1434.2,371.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="1494.6,428.7 1434.2,428.4 1434.2,365.4 1494.6,363.3" fill="none" stroke="#6a648f" strokeWidth="3.0" strokeLinejoin="round" />
  <line x1="1464.4" y1="364.4" x2="1464.4" y2="428.5" stroke="#6a648f" strokeWidth="2.1" />
  <polygon points="1427.0,428.4 1501.8,428.7 1501.8,434.4 1427.0,434.0" fill="#7a74a0" />
  {snow && <><polygon points="1427.0,425.2 1501.8,425.6 1501.8,428.7 1427.0,428.4" fill="#d3daee" /></>}
  <polygon points="1761.4,282.4 1679.5,288.5 1679.5,215.4 1761.4,205.9" fill="#29243d" />
  <polygon points="1679.5,288.5 1691.8,287.6 1691.8,214.0 1679.5,215.4" fill="#5f556d" />
  <polygon points="1679.5,215.4 1761.4,205.9 1761.4,213.6 1679.5,222.7" fill="#0b0c20" opacity="0.6" />
  <polygon points="1761.4,282.4 1679.5,288.5 1679.5,215.4 1761.4,205.9" fill="none" stroke="#6a648f" strokeWidth="4.1" strokeLinejoin="round" />
  <line x1="1720.5" y1="210.7" x2="1720.5" y2="285.4" stroke="#6a648f" strokeWidth="2.9" />
  <polygon points="1679.5,288.5 1648.4,290.8 1648.4,219.0 1679.5,215.4" fill="#2f4a44" />
  <polygon points="1792.5,280.1 1761.4,282.4 1761.4,205.9 1792.5,202.3" fill="#2f4a44" />
  <polygon points="1669.7,289.2 1771.2,281.7 1771.2,288.2 1669.7,295.8" fill="#7a74a0" />
  {snow && <><polygon points="1669.7,285.6 1771.2,278.0 1771.2,281.7 1669.7,289.2" fill="#d3daee" /></>}
  <circle cx="1464.4" cy="272.4" r="90.6" fill="url(#harbour-wall)" />
  <polygon points="1494.6,302.2 1434.2,306.7 1434.2,243.8 1494.6,236.8" fill="#ffcf7a" />
  <polygon points="1434.2,306.7 1443.3,306.0 1443.3,242.8 1434.2,243.8" fill="#997d61" />
  <polygon points="1434.2,243.8 1494.6,236.8 1494.6,243.3 1434.2,250.1" fill="#0b0c20" opacity="0.6" />
  <polygon points="1494.6,302.2 1434.2,306.7 1434.2,243.8 1494.6,236.8" fill="none" stroke="#6a648f" strokeWidth="3.0" strokeLinejoin="round" />
  <line x1="1464.4" y1="240.3" x2="1464.4" y2="304.4" stroke="#6a648f" strokeWidth="2.1" />
  <polygon points="1427.0,307.2 1501.8,301.7 1501.8,307.3 1427.0,312.9" fill="#7a74a0" />
  {snow && <><polygon points="1427.0,304.1 1501.8,298.5 1501.8,301.7 1427.0,307.2" fill="#d3daee" /></>}
  <polygon points="2984.3,563.9 1881.8,512.3 1881.8,175.7 2984.3,39.2" fill="#332f52" />
  <defs><linearGradient id="harbour-eave-11" gradientUnits="userSpaceOnUse" x1="1881.8" y1="175.7" x2="1890.0" y2="242.0"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.46" /><stop offset="0.3" stopColor="#0b0c20" stopOpacity="0.22" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient><linearGradient id="harbour-foot-11" gradientUnits="userSpaceOnUse" x1="1881.8" y1="512.3" x2="1883.4" y2="478.8"><stop offset="0" stopColor="#0b0c20" stopOpacity="0.38" /><stop offset="0.4" stopColor="#0b0c20" stopOpacity="0.14" /><stop offset="1" stopColor="#0b0c20" stopOpacity="0" /></linearGradient></defs>
  <polygon points="1881.8,175.7 2984.3,39.2 2984.3,144.1 1881.8,243.0" fill="url(#harbour-eave-11)" />
  <polygon points="2984.3,563.9 1881.8,512.3 1881.8,478.7 2984.3,511.5" fill="url(#harbour-foot-11)" />
  
  <polygon points="2984.3,39.2 1881.8,175.7 1881.8,122.6 2984.3,-27.0" fill="#1c1b36" />
  {snow && <><polygon points="1881.8,122.6 2984.3,-27.0 2984.3,22.2 2892.4,39.6 2800.6,45.7 2708.7,45.9 2616.8,67.9 2524.9,82.1 2433.1,98.6 2341.2,94.1 2249.3,111.6 2157.4,126.3 2065.6,145.5 1973.7,147.3 1881.8,154.5" fill="#d3daee" opacity="0.82" /></>}
  <polygon points="2984.3,39.2 3089.2,39.2 3089.2,563.9 2984.3,563.9" fill="#1f1e39" />
  <polygon points="2984.3,-27.0 3089.2,-27.0 3089.2,39.2 2984.3,39.2" fill="#121228" />
  {snow && <><polygon points="2984.3,-27.0 3089.2,-27.0 3089.2,12.7 2984.3,12.7" fill="#aab3d2" /></>}
  <polygon points="2701.4,435.4 2519.3,434.4 2519.3,326.6 2701.4,320.1" fill="#24213b" />
  <polygon points="2519.3,434.4 2546.6,434.5 2546.6,325.6 2519.3,326.6" fill="#504c71" />
  <polygon points="2519.3,326.6 2701.4,320.1 2701.4,331.6 2519.3,337.4" fill="#0b0c20" opacity="0.6" />
  <polygon points="2701.4,435.4 2519.3,434.4 2519.3,326.6 2701.4,320.1" fill="none" stroke="#6a648f" strokeWidth="9.1" strokeLinejoin="round" />
  <line x1="2610.4" y1="323.4" x2="2610.4" y2="434.9" stroke="#6a648f" strokeWidth="6.4" />
  <polygon points="2497.4,434.3 2723.3,435.5 2723.3,445.2 2497.4,444.0" fill="#7a74a0" />
  {snow && <><polygon points="2497.4,428.9 2723.3,430.2 2723.3,435.5 2497.4,434.3" fill="#d3daee" /></>}
  <polygon points="2136.3,432.3 2018.9,431.6 2018.9,344.5 2136.3,340.3" fill="#ffcf7a" className="harbour-flick" />
  <polygon points="2018.9,431.6 2036.5,431.7 2036.5,343.9 2018.9,344.5" fill="#8f7764" />
  <polygon points="2018.9,344.5 2136.3,340.3 2136.3,349.5 2018.9,353.2" fill="#0b0c20" opacity="0.6" />
  <polygon points="2136.3,432.3 2018.9,431.6 2018.9,344.5 2136.3,340.3" fill="none" stroke="#6a648f" strokeWidth="5.9" strokeLinejoin="round" />
  <line x1="2077.6" y1="342.4" x2="2077.6" y2="432.0" stroke="#6a648f" strokeWidth="4.1" />
  <polygon points="2004.8,431.5 2150.4,432.4 2150.4,440.2 2004.8,439.4" fill="#7a74a0" />
  {snow && <><polygon points="2004.8,427.2 2150.4,428.1 2150.4,432.4 2004.8,431.5" fill="#d3daee" /></>}
  <polygon points="1540.0,528.4 -80.1,420.7 -80.1,421.0 1540.0,585.8" fill="#1e2040" />
  <polygon points="1540.0,1000.0 1540.0,585.8 -80.1,421.0 -88.7,421.0 810.3,1000.0" fill="url(#harbour-sea)" />
  <g id="harbour-gables">{snow ? <><polygon points="758.5,246.6 792.8,248.6 843.1,278.9 808.9,278.9" fill="#9aa4c6" /></> : <><polygon points="758.5,246.6 792.8,248.6 843.1,278.9 808.9,278.9" fill="#17172f" /></>}<defs><linearGradient id="harbour-gablewall-0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#30294d" /><stop offset="0.35" stopColor="#30294d" stopOpacity="0.7" /><stop offset="1" stopColor="#30294d" stopOpacity="0" /></linearGradient></defs><polygon points="708.2,294.8 758.5,246.6 808.9,278.9" fill="#30294d" /><polygon points="708.2,294.8 808.9,278.9 808.9,316.7 708.2,332.6" fill="url(#harbour-gablewall-0)" /><polygon points="708.2,294.8 758.5,246.6 808.9,278.9 808.9,286.0 758.5,255.7 708.2,301.8" fill="#0b0c20" opacity="0.3" /><polyline points="708.2,294.8 758.5,246.6 808.9,278.9" fill="none" stroke="#14152e" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="butt" />{snow && <><polyline points="708.2,291.7 758.5,243.6 808.9,275.9" fill="none" stroke="#d3daee" strokeWidth="4.0" strokeLinejoin="round" strokeLinecap="butt" /></>}<circle cx="758.5" cy="274.8" r="7.5" fill="#1c1934" stroke="#6a648f" strokeWidth="1.2" />{snow ? <><polygon points="1167.3,120.5 1218.8,123.6 1294.6,166.8 1243.1,166.8" fill="#9aa4c6" /></> : <><polygon points="1167.3,120.5 1218.8,123.6 1294.6,166.8 1243.1,166.8" fill="#17172f" /></>}<defs><linearGradient id="harbour-gablewall-1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2d55" /><stop offset="0.35" stopColor="#2a2d55" stopOpacity="0.7" /><stop offset="1" stopColor="#2a2d55" stopOpacity="0" /></linearGradient></defs><polygon points="1091.5,195.6 1167.3,120.5 1243.1,166.8" fill="#2a2d55" /><polygon points="1091.5,195.6 1243.1,166.8 1243.1,235.4 1091.5,264.2" fill="url(#harbour-gablewall-1)" /><polygon points="1091.5,195.6 1167.3,120.5 1243.1,166.8 1243.1,177.4 1167.3,134.2 1091.5,206.2" fill="#0b0c20" opacity="0.3" /><polyline points="1091.5,195.6 1167.3,120.5 1243.1,166.8" fill="none" stroke="#14152e" strokeWidth="6.8" strokeLinejoin="round" strokeLinecap="butt" />{snow && <><polyline points="1091.5,191.0 1167.3,116.0 1243.1,162.2" fill="none" stroke="#d3daee" strokeWidth="6.1" strokeLinejoin="round" strokeLinecap="butt" /></>}<circle cx="1167.3" cy="163.0" r="11.4" fill="#ffcf7a" stroke="#6a648f" strokeWidth="1.8" />{snow ? <><polygon points="2543.3,-109.1 2715.7,-98.9 2969.3,62.4 2796.9,62.4" fill="#9aa4c6" /></> : <><polygon points="2543.3,-109.1 2715.7,-98.9 2969.3,62.4 2796.9,62.4" fill="#17172f" /></>}<defs><linearGradient id="harbour-gablewall-2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#332f52" /><stop offset="0.35" stopColor="#332f52" stopOpacity="0.7" /><stop offset="1" stopColor="#332f52" stopOpacity="0" /></linearGradient></defs><polygon points="2289.7,125.2 2543.3,-109.1 2796.9,62.4" fill="#332f52" /><polygon points="2289.7,125.2 2796.9,62.4 2796.9,167.3 2289.7,230.1" fill="url(#harbour-gablewall-2)" /><polygon points="2289.7,125.2 2543.3,-109.1 2796.9,62.4 2796.9,97.9 2543.3,-63.4 2289.7,160.7" fill="#0b0c20" opacity="0.3" /><polyline points="2289.7,125.2 2543.3,-109.1 2796.9,62.4" fill="none" stroke="#14152e" strokeWidth="22.8" strokeLinejoin="round" strokeLinecap="butt" />{snow && <><polyline points="2289.7,110.0 2543.3,-124.3 2796.9,47.2" fill="none" stroke="#d3daee" strokeWidth="20.3" strokeLinejoin="round" strokeLinecap="butt" /></>}<circle cx="2543.3" cy="32.9" r="38.0" fill="#1d1c36" stroke="#6a648f" strokeWidth="6.1" /></g>
  {chimneys}
  <line x1="1540.0" y1="528.4" x2="-80.1" y2="420.7" stroke="#6a6e9a" strokeWidth="2.0" strokeLinecap="round" />
  <circle cx="-75.7" cy="415.3" r="7" fill="#ff6b5e" opacity="0.25" />
  <circle className="harbour-flick" cx="-75.7" cy="415.3" r="2.2" fill="#ff6b5e" />
  <circle cx="-1.2" cy="415.5" r="7" fill="#6fe0a0" opacity="0.25" />
  <circle className="harbour-flick" cx="-1.2" cy="415.5" r="2.2" fill="#6fe0a0" />
  <defs><radialGradient id="harbour-reflglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.2" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient><linearGradient id="harbour-reflstroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffe3a6" stopOpacity="0" /><stop offset="0.3" stopColor="#ffe3a6" /><stop offset="0.7" stopColor="#ffe9b8" /><stop offset="1" stopColor="#ffe3a6" stopOpacity="0" /></linearGradient></defs>
  <ellipse cx="94.9" cy="458.4" rx="6.3" ry="22.0" fill="url(#harbour-reflglow)" />
  <ellipse cx="165.3" cy="473.0" rx="8.4" ry="30.2" fill="url(#harbour-reflglow)" />
  <ellipse cx="249.5" cy="490.4" rx="11.3" ry="40.2" fill="url(#harbour-reflglow)" />
  <ellipse cx="357.7" cy="512.9" rx="14.7" ry="53.0" fill="url(#harbour-reflglow)" />
  <ellipse cx="492.7" cy="540.9" rx="19.3" ry="68.9" fill="url(#harbour-reflglow)" />
  <ellipse cx="662.9" cy="576.2" rx="24.8" ry="89.1" fill="url(#harbour-reflglow)" />
  <ellipse cx="905.0" cy="626.4" rx="32.8" ry="117.8" fill="url(#harbour-reflglow)" />
  <ellipse cx="1249.6" cy="697.8" rx="44.1" ry="158.5" fill="url(#harbour-reflglow)" />
  <g className="harbour-refl" fill="url(#harbour-reflstroke)"><rect className="harbour-glint" x="92.8" y="439.4" width="3.5" height="0.9" rx="0.5" fillOpacity="0.73" /><rect className="harbour-glint" x="94.3" y="442.2" width="3.1" height="0.9" rx="0.5" fillOpacity="0.52" /><rect className="harbour-glint" x="92.6" y="444.5" width="6.5" height="0.9" rx="0.5" fillOpacity="0.62" /><rect className="harbour-glint" x="94.0" y="447.5" width="3.7" height="0.9" rx="0.5" fillOpacity="0.62" /><rect className="harbour-glint" x="92.6" y="450.7" width="6.0" height="0.9" rx="0.5" fillOpacity="0.63" /><rect className="harbour-glint" x="93.0" y="453.4" width="3.6" height="0.9" rx="0.5" fillOpacity="0.66" /><rect className="harbour-glint" x="91.2" y="457.1" width="6.8" height="0.9" rx="0.5" fillOpacity="0.66" /><rect className="harbour-glint" x="89.8" y="460.2" width="8.1" height="0.9" rx="0.5" fillOpacity="0.36" /><rect className="harbour-glint" x="91.0" y="462.9" width="8.6" height="0.9" rx="0.5" fillOpacity="0.41" /><rect className="harbour-glint" x="92.1" y="466.3" width="6.1" height="0.9" rx="0.5" fillOpacity="0.49" /><rect className="harbour-glint" x="91.9" y="470.6" width="8.0" height="0.9" rx="0.5" fillOpacity="0.60" /><rect className="harbour-glint" x="93.4" y="474.6" width="5.6" height="0.9" rx="0.5" fillOpacity="0.53" /><rect className="harbour-glint" x="163.2" y="446.8" width="6.7" height="0.9" rx="0.5" fillOpacity="0.71" /><rect className="harbour-glint" x="165.0" y="449.1" width="4.0" height="0.9" rx="0.5" fillOpacity="0.44" /><rect className="harbour-glint" x="161.7" y="452.2" width="5.8" height="0.9" rx="0.5" fillOpacity="0.78" /><rect className="harbour-glint" x="161.5" y="455.5" width="4.3" height="0.9" rx="0.5" fillOpacity="0.73" /><rect className="harbour-glint" x="161.0" y="458.0" width="8.6" height="0.9" rx="0.5" fillOpacity="0.85" /><rect className="harbour-glint" x="161.2" y="460.6" width="4.8" height="0.9" rx="0.5" fillOpacity="0.45" /><rect className="harbour-glint" x="159.8" y="463.4" width="7.8" height="0.9" rx="0.5" fillOpacity="0.75" /><rect className="harbour-glint" x="159.9" y="466.1" width="9.9" height="0.9" rx="0.5" fillOpacity="0.54" /><rect className="harbour-glint" x="161.3" y="469.2" width="8.5" height="0.9" rx="0.5" fillOpacity="0.60" /><rect className="harbour-glint" x="162.1" y="473.1" width="8.0" height="0.9" rx="0.5" fillOpacity="0.41" /><rect className="harbour-glint" x="159.9" y="476.0" width="11.1" height="0.9" rx="0.5" fillOpacity="0.30" /><rect className="harbour-glint" x="161.2" y="479.1" width="9.0" height="0.9" rx="0.5" fillOpacity="0.54" /><rect className="harbour-glint" x="161.2" y="481.7" width="9.5" height="0.9" rx="0.5" fillOpacity="0.42" /><rect className="harbour-glint" x="158.4" y="485.5" width="10.6" height="0.9" rx="0.5" fillOpacity="0.52" /><rect className="harbour-glint" x="161.8" y="489.9" width="7.7" height="0.9" rx="0.5" fillOpacity="0.37" /><rect className="harbour-glint" x="161.5" y="493.3" width="8.4" height="0.9" rx="0.5" fillOpacity="0.34" /><rect className="harbour-glint" x="159.6" y="496.8" width="12.0" height="0.9" rx="0.5" fillOpacity="0.46" /><rect className="harbour-glint" x="245.1" y="455.7" width="6.2" height="0.9" rx="0.5" fillOpacity="0.50" /><rect className="harbour-glint" x="244.0" y="458.6" width="9.2" height="0.9" rx="0.5" fillOpacity="0.57" /><rect className="harbour-glint" x="243.9" y="462.3" width="8.0" height="0.9" rx="0.5" fillOpacity="0.56" /><rect className="harbour-glint" x="242.6" y="465.7" width="11.1" height="0.9" rx="0.5" fillOpacity="0.43" /><rect className="harbour-glint" x="247.7" y="469.0" width="6.9" height="0.9" rx="0.5" fillOpacity="0.46" /><rect className="harbour-glint" x="245.4" y="471.9" width="11.3" height="0.9" rx="0.5" fillOpacity="0.53" /><rect className="harbour-glint" x="244.4" y="474.6" width="8.0" height="0.9" rx="0.5" fillOpacity="0.52" /><rect className="harbour-glint" x="247.0" y="477.9" width="9.1" height="0.9" rx="0.5" fillOpacity="0.41" /><rect className="harbour-glint" x="245.3" y="480.4" width="13.2" height="0.9" rx="0.5" fillOpacity="0.54" /><rect className="harbour-glint" x="243.9" y="484.9" width="13.5" height="0.9" rx="0.5" fillOpacity="0.70" /><rect className="harbour-glint" x="243.3" y="488.9" width="10.8" height="0.9" rx="0.5" fillOpacity="0.41" /><rect className="harbour-glint" x="245.2" y="491.7" width="11.6" height="0.9" rx="0.5" fillOpacity="0.33" /><rect className="harbour-glint" x="245.0" y="496.3" width="12.9" height="0.9" rx="0.5" fillOpacity="0.66" /><rect className="harbour-glint" x="244.2" y="500.4" width="7.5" height="0.9" rx="0.5" fillOpacity="0.40" /><rect className="harbour-glint" x="245.5" y="504.7" width="12.2" height="0.9" rx="0.5" fillOpacity="0.50" /><rect className="harbour-glint" x="244.4" y="508.4" width="10.1" height="0.9" rx="0.5" fillOpacity="0.55" /><rect className="harbour-glint" x="246.1" y="512.2" width="9.8" height="0.9" rx="0.5" fillOpacity="0.32" /><rect className="harbour-glint" x="242.5" y="517.2" width="17.1" height="0.9" rx="0.5" fillOpacity="0.25" /><rect className="harbour-glint" x="239.9" y="521.8" width="17.1" height="0.9" rx="0.5" fillOpacity="0.32" /><rect className="harbour-glint" x="244.3" y="526.3" width="13.1" height="0.9" rx="0.5" fillOpacity="0.22" /><rect className="harbour-glint" x="351.3" y="467.0" width="7.3" height="0.9" rx="0.5" fillOpacity="0.93" /><rect className="harbour-glint" x="352.9" y="471.7" width="7.3" height="0.9" rx="0.5" fillOpacity="0.56" /><rect className="harbour-glint" x="350.8" y="475.4" width="12.0" height="0.9" rx="0.5" fillOpacity="0.48" /><rect className="harbour-glint" x="355.0" y="479.1" width="8.0" height="0.9" rx="0.5" fillOpacity="0.57" /><rect className="harbour-glint" x="354.0" y="482.3" width="8.7" height="0.9" rx="0.5" fillOpacity="0.76" /><rect className="harbour-glint" x="350.1" y="486.3" width="14.3" height="1.0" rx="0.5" fillOpacity="0.55" /><rect className="harbour-glint" x="352.0" y="490.6" width="13.9" height="0.9" rx="0.5" fillOpacity="0.58" /><rect className="harbour-glint" x="348.6" y="494.4" width="12.7" height="1.0" rx="0.5" fillOpacity="0.55" /><rect className="harbour-glint" x="348.7" y="498.8" width="16.3" height="1.1" rx="0.5" fillOpacity="0.75" /><rect className="harbour-glint" x="349.9" y="504.1" width="10.9" height="0.9" rx="0.5" fillOpacity="0.69" /><rect className="harbour-glint" x="350.0" y="509.2" width="17.6" height="1.0" rx="0.5" fillOpacity="0.64" /><rect className="harbour-glint" x="349.6" y="514.2" width="10.0" height="0.9" rx="0.5" fillOpacity="0.37" /><rect className="harbour-glint" x="350.3" y="519.8" width="9.7" height="0.9" rx="0.5" fillOpacity="0.66" /><rect className="harbour-glint" x="350.5" y="524.0" width="9.7" height="1.1" rx="0.5" fillOpacity="0.62" /><rect className="harbour-glint" x="348.6" y="529.6" width="19.2" height="1.1" rx="0.6" fillOpacity="0.58" /><rect className="harbour-glint" x="349.7" y="533.5" width="18.8" height="0.9" rx="0.5" fillOpacity="0.31" /><rect className="harbour-glint" x="345.9" y="539.5" width="21.4" height="0.9" rx="0.5" fillOpacity="0.46" /><rect className="harbour-glint" x="349.3" y="545.9" width="13.6" height="0.9" rx="0.5" fillOpacity="0.46" /><rect className="harbour-glint" x="349.1" y="552.3" width="15.9" height="0.9" rx="0.5" fillOpacity="0.35" /><rect className="harbour-glint" x="354.5" y="557.7" width="12.3" height="0.9" rx="0.5" fillOpacity="0.35" /><rect className="harbour-glint" x="489.8" y="481.1" width="9.9" height="1.3" rx="0.7" fillOpacity="0.77" /><rect className="harbour-glint" x="489.2" y="486.4" width="13.5" height="1.3" rx="0.6" fillOpacity="0.47" /><rect className="harbour-glint" x="484.5" y="490.5" width="16.6" height="1.4" rx="0.7" fillOpacity="0.62" /><rect className="harbour-glint" x="484.6" y="496.5" width="11.2" height="1.1" rx="0.5" fillOpacity="0.68" /><rect className="harbour-glint" x="490.4" y="501.4" width="12.0" height="1.3" rx="0.7" fillOpacity="0.52" /><rect className="harbour-glint" x="486.1" y="507.6" width="14.5" height="1.4" rx="0.7" fillOpacity="0.49" /><rect className="harbour-glint" x="486.6" y="512.5" width="10.3" height="1.2" rx="0.6" fillOpacity="0.43" /><rect className="harbour-glint" x="482.6" y="517.9" width="14.2" height="1.3" rx="0.7" fillOpacity="0.81" /><rect className="harbour-glint" x="486.4" y="523.7" width="18.1" height="1.2" rx="0.6" fillOpacity="0.71" /><rect className="harbour-glint" x="487.1" y="530.0" width="17.2" height="1.3" rx="0.7" fillOpacity="0.51" /><rect className="harbour-glint" x="478.4" y="537.0" width="24.1" height="1.2" rx="0.6" fillOpacity="0.42" /><rect className="harbour-glint" x="485.1" y="544.1" width="21.0" height="1.4" rx="0.7" fillOpacity="0.41" /><rect className="harbour-glint" x="486.5" y="549.4" width="15.7" height="1.0" rx="0.5" fillOpacity="0.65" /><rect className="harbour-glint" x="483.1" y="557.5" width="16.2" height="1.4" rx="0.7" fillOpacity="0.45" /><rect className="harbour-glint" x="488.4" y="565.1" width="14.2" height="1.0" rx="0.5" fillOpacity="0.38" /><rect className="harbour-glint" x="477.5" y="571.5" width="22.2" height="1.3" rx="0.6" fillOpacity="0.39" /><rect className="harbour-glint" x="482.7" y="578.3" width="21.3" height="1.0" rx="0.5" fillOpacity="0.59" /><rect className="harbour-glint" x="479.4" y="585.1" width="22.8" height="1.0" rx="0.5" fillOpacity="0.47" /><rect className="harbour-glint" x="474.8" y="590.8" width="29.1" height="1.4" rx="0.7" fillOpacity="0.54" /><rect className="harbour-glint" x="477.1" y="597.8" width="27.9" height="1.3" rx="0.7" fillOpacity="0.44" /><rect className="harbour-glint" x="655.2" y="499.0" width="20.9" height="1.4" rx="0.7" fillOpacity="0.92" /><rect className="harbour-glint" x="653.8" y="506.2" width="18.1" height="1.3" rx="0.6" fillOpacity="0.58" /><rect className="harbour-glint" x="649.2" y="513.8" width="20.7" height="1.6" rx="0.8" fillOpacity="0.72" /><rect className="harbour-glint" x="657.3" y="521.3" width="14.4" height="1.8" rx="0.9" fillOpacity="0.44" /><rect className="harbour-glint" x="658.0" y="530.1" width="14.5" height="1.4" rx="0.7" fillOpacity="0.66" /><rect className="harbour-glint" x="649.7" y="537.6" width="22.5" height="1.5" rx="0.8" fillOpacity="0.44" /><rect className="harbour-glint" x="651.3" y="543.2" width="24.1" height="1.7" rx="0.9" fillOpacity="0.70" /><rect className="harbour-glint" x="658.0" y="550.2" width="17.7" height="1.5" rx="0.7" fillOpacity="0.36" /><rect className="harbour-glint" x="652.4" y="557.9" width="17.9" height="1.7" rx="0.9" fillOpacity="0.48" /><rect className="harbour-glint" x="649.7" y="565.3" width="23.3" height="1.7" rx="0.9" fillOpacity="0.70" /><rect className="harbour-glint" x="649.2" y="571.6" width="19.2" height="1.3" rx="0.6" fillOpacity="0.65" /><rect className="harbour-glint" x="652.8" y="580.8" width="18.4" height="1.3" rx="0.7" fillOpacity="0.62" /><rect className="harbour-glint" x="644.5" y="590.6" width="29.3" height="1.6" rx="0.8" fillOpacity="0.45" /><rect className="harbour-glint" x="646.8" y="597.7" width="25.9" height="1.6" rx="0.8" fillOpacity="0.38" /><rect className="harbour-glint" x="658.5" y="607.7" width="17.1" height="1.7" rx="0.9" fillOpacity="0.63" /><rect className="harbour-glint" x="650.3" y="616.0" width="28.0" height="1.6" rx="0.8" fillOpacity="0.62" /><rect className="harbour-glint" x="650.9" y="626.0" width="23.7" height="1.8" rx="0.9" fillOpacity="0.46" /><rect className="harbour-glint" x="655.6" y="636.4" width="18.1" height="1.7" rx="0.9" fillOpacity="0.41" /><rect className="harbour-glint" x="648.9" y="646.0" width="28.6" height="1.3" rx="0.7" fillOpacity="0.24" /><rect className="harbour-glint" x="893.5" y="524.3" width="24.9" height="2.0" rx="1.0" fillOpacity="0.92" /><rect className="harbour-glint" x="898.2" y="535.0" width="17.1" height="2.3" rx="1.2" fillOpacity="0.42" /><rect className="harbour-glint" x="895.9" y="543.3" width="19.4" height="1.6" rx="0.8" fillOpacity="0.87" /><rect className="harbour-glint" x="884.1" y="551.6" width="31.6" height="2.2" rx="1.1" fillOpacity="0.82" /><rect className="harbour-glint" x="891.5" y="561.4" width="33.7" height="2.2" rx="1.1" fillOpacity="0.54" /><rect className="harbour-glint" x="886.6" y="572.6" width="35.0" height="2.4" rx="1.2" fillOpacity="0.73" /><rect className="harbour-glint" x="889.3" y="582.3" width="19.5" height="1.6" rx="0.8" fillOpacity="0.44" /><rect className="harbour-glint" x="891.5" y="590.4" width="28.0" height="2.2" rx="1.1" fillOpacity="0.54" /><rect className="harbour-glint" x="896.2" y="601.3" width="24.8" height="2.0" rx="1.0" fillOpacity="0.51" /><rect className="harbour-glint" x="883.9" y="609.9" width="38.5" height="2.2" rx="1.1" fillOpacity="0.49" /><rect className="harbour-glint" x="881.6" y="620.6" width="32.8" height="1.8" rx="0.9" fillOpacity="0.41" /><rect className="harbour-glint" x="889.0" y="633.0" width="23.4" height="2.0" rx="1.0" fillOpacity="0.39" /><rect className="harbour-glint" x="883.3" y="642.0" width="30.1" height="1.7" rx="0.9" fillOpacity="0.34" /><rect className="harbour-glint" x="881.8" y="651.2" width="33.0" height="1.6" rx="0.8" fillOpacity="0.47" /><rect className="harbour-glint" x="884.0" y="662.0" width="39.3" height="1.6" rx="0.8" fillOpacity="0.43" /><rect className="harbour-glint" x="875.9" y="670.6" width="46.8" height="1.8" rx="0.9" fillOpacity="0.45" /><rect className="harbour-glint" x="880.3" y="680.2" width="38.9" height="1.9" rx="0.9" fillOpacity="0.28" /><rect className="harbour-glint" x="889.2" y="693.7" width="30.7" height="2.3" rx="1.1" fillOpacity="0.58" /><rect className="harbour-glint" x="894.0" y="704.6" width="30.8" height="1.8" rx="0.9" fillOpacity="0.45" /><rect className="harbour-glint" x="898.0" y="716.1" width="27.1" height="2.2" rx="1.1" fillOpacity="0.42" /><rect className="harbour-glint" x="887.5" y="725.3" width="25.8" height="1.6" rx="0.8" fillOpacity="0.24" /><rect className="harbour-glint" x="1227.1" y="560.5" width="33.7" height="3.2" rx="1.6" fillOpacity="0.93" /><rect className="harbour-glint" x="1238.8" y="572.2" width="38.3" height="3.3" rx="1.6" fillOpacity="0.41" /><rect className="harbour-glint" x="1224.5" y="582.9" width="34.7" height="3.3" rx="1.6" fillOpacity="0.54" /><rect className="harbour-glint" x="1234.5" y="597.6" width="23.9" height="2.6" rx="1.3" fillOpacity="0.72" /><rect className="harbour-glint" x="1240.8" y="613.1" width="26.4" height="3.0" rx="1.5" fillOpacity="0.78" /><rect className="harbour-glint" x="1224.5" y="626.4" width="47.0" height="2.6" rx="1.3" fillOpacity="0.47" /><rect className="harbour-glint" x="1225.1" y="641.6" width="36.6" height="2.4" rx="1.2" fillOpacity="0.69" /><rect className="harbour-glint" x="1227.2" y="655.9" width="44.3" height="2.6" rx="1.3" fillOpacity="0.41" /><rect className="harbour-glint" x="1241.6" y="671.3" width="25.7" height="2.7" rx="1.3" fillOpacity="0.63" /><rect className="harbour-glint" x="1235.9" y="682.2" width="32.7" height="3.2" rx="1.6" fillOpacity="0.71" /><rect className="harbour-glint" x="1233.8" y="699.5" width="40.5" height="3.2" rx="1.6" fillOpacity="0.45" /><rect className="harbour-glint" x="1243.4" y="713.1" width="29.6" height="2.6" rx="1.3" fillOpacity="0.34" /><rect className="harbour-glint" x="1236.6" y="728.7" width="31.7" height="2.2" rx="1.1" fillOpacity="0.39" /><rect className="harbour-glint" x="1234.3" y="740.1" width="33.8" height="2.9" rx="1.5" fillOpacity="0.29" /><rect className="harbour-glint" x="1219.5" y="753.3" width="62.6" height="2.4" rx="1.2" fillOpacity="0.43" /><rect className="harbour-glint" x="1224.3" y="771.6" width="51.8" height="3.1" rx="1.5" fillOpacity="0.33" /><rect className="harbour-glint" x="1225.3" y="784.9" width="34.0" height="3.1" rx="1.6" fillOpacity="0.26" /><rect className="harbour-glint" x="1221.9" y="805.6" width="39.7" height="3.2" rx="1.6" fillOpacity="0.40" /><rect className="harbour-glint" x="1219.8" y="819.9" width="64.9" height="2.9" rx="1.4" fillOpacity="0.48" /></g>
  <defs><linearGradient id="harbour-moonstroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3e3b8" stopOpacity="0" /><stop offset="0.3" stopColor="#f3e3b8" stopOpacity="1" /><stop offset="0.7" stopColor="#f3e3b8" stopOpacity="1" /><stop offset="1" stopColor="#f3e3b8" stopOpacity="0" /></linearGradient><radialGradient id="harbour-moonglow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#f3e3b8" stopOpacity="0.26" /><stop offset="0.6" stopColor="#f3e3b8" stopOpacity="0.1" /><stop offset="1" stopColor="#f3e3b8" stopOpacity="0" /></radialGradient></defs>
  <ellipse cx="860" cy="640" rx="150" ry="150" fill="url(#harbour-moonglow)" />
  <g className="harbour-moonpath" fill="url(#harbour-moonstroke)"><ellipse cx="855.5" cy="512.0" rx="20.3" ry="1.2" fillOpacity="0.72" /><ellipse cx="860.1" cy="516.1" rx="17.8" ry="0.9" fillOpacity="0.83" /><ellipse cx="853.7" cy="520.0" rx="25.4" ry="1.2" fillOpacity="0.98" /><ellipse cx="867.1" cy="524.8" rx="24.5" ry="1.0" fillOpacity="0.96" /><ellipse cx="822.0" cy="525.0" rx="8.5" ry="1.0" fillOpacity="0.30" /><ellipse cx="853.7" cy="529.7" rx="22.5" ry="1.4" fillOpacity="0.87" /><ellipse cx="904.9" cy="529.6" rx="9.8" ry="1.2" fillOpacity="0.41" /><ellipse cx="864.6" cy="534.1" rx="23.4" ry="1.1" fillOpacity="0.79" /><ellipse cx="894.6" cy="536.1" rx="14.5" ry="0.8" fillOpacity="0.44" /><ellipse cx="809.2" cy="533.8" rx="13.2" ry="1.2" fillOpacity="0.28" /><ellipse cx="865.5" cy="539.4" rx="34.8" ry="1.2" fillOpacity="0.81" /><ellipse cx="890.6" cy="537.8" rx="11.7" ry="0.9" fillOpacity="0.56" /><ellipse cx="905.8" cy="541.4" rx="5.6" ry="1.2" fillOpacity="0.38" /><ellipse cx="851.4" cy="544.5" rx="34.3" ry="1.4" fillOpacity="0.75" /><ellipse cx="856.0" cy="550.0" rx="27.6" ry="1.6" fillOpacity="0.82" /><ellipse cx="903.1" cy="549.1" rx="6.3" ry="0.9" fillOpacity="0.44" /><ellipse cx="920.0" cy="550.7" rx="12.5" ry="1.0" fillOpacity="0.35" /><ellipse cx="863.1" cy="554.7" rx="27.4" ry="1.1" fillOpacity="0.95" /><ellipse cx="822.9" cy="554.8" rx="9.0" ry="1.1" fillOpacity="0.39" /><ellipse cx="869.2" cy="559.6" rx="42.6" ry="1.6" fillOpacity="0.92" /><ellipse cx="906.4" cy="559.2" rx="18.4" ry="1.1" fillOpacity="0.43" /><ellipse cx="812.2" cy="558.1" rx="8.4" ry="1.2" fillOpacity="0.30" /><ellipse cx="869.6" cy="565.9" rx="37.9" ry="1.6" fillOpacity="0.72" /><ellipse cx="803.6" cy="567.8" rx="15.1" ry="1.2" fillOpacity="0.46" /><ellipse cx="870.6" cy="571.2" rx="38.3" ry="1.6" fillOpacity="0.79" /><ellipse cx="922.2" cy="571.1" rx="7.8" ry="1.3" fillOpacity="0.48" /><ellipse cx="856.8" cy="576.9" rx="50.3" ry="1.8" fillOpacity="0.97" /><ellipse cx="796.9" cy="576.0" rx="22.1" ry="1.1" fillOpacity="0.33" /><ellipse cx="866.8" cy="584.5" rx="43.0" ry="1.6" fillOpacity="0.77" /><ellipse cx="928.0" cy="583.4" rx="20.4" ry="1.3" fillOpacity="0.41" /><ellipse cx="854.4" cy="590.1" rx="32.2" ry="1.5" fillOpacity="0.91" /><ellipse cx="938.7" cy="589.5" rx="14.8" ry="1.1" fillOpacity="0.35" /><ellipse cx="863.2" cy="596.4" rx="37.9" ry="2.1" fillOpacity="0.95" /><ellipse cx="935.6" cy="594.7" rx="23.8" ry="1.4" fillOpacity="0.66" /><ellipse cx="797.3" cy="595.1" rx="21.5" ry="1.5" fillOpacity="0.40" /><ellipse cx="857.1" cy="604.9" rx="60.3" ry="1.8" fillOpacity="0.98" /><ellipse cx="813.0" cy="605.2" rx="10.9" ry="1.3" fillOpacity="0.55" /><ellipse cx="859.3" cy="613.1" rx="52.6" ry="2.3" fillOpacity="0.75" /><ellipse cx="788.9" cy="614.8" rx="8.4" ry="1.3" fillOpacity="0.64" /><ellipse cx="852.5" cy="622.4" rx="44.0" ry="1.8" fillOpacity="0.77" /><ellipse cx="948.9" cy="620.6" rx="13.8" ry="1.6" fillOpacity="0.65" /><ellipse cx="860.5" cy="631.5" rx="64.7" ry="2.3" fillOpacity="0.96" /><ellipse cx="765.0" cy="632.6" rx="20.5" ry="1.6" fillOpacity="0.60" /><ellipse cx="863.9" cy="638.9" rx="45.6" ry="1.7" fillOpacity="0.72" /><ellipse cx="761.0" cy="637.2" rx="27.0" ry="1.3" fillOpacity="0.27" /><ellipse cx="942.9" cy="640.0" rx="11.3" ry="1.9" fillOpacity="0.45" /><ellipse cx="860.4" cy="648.5" rx="59.8" ry="2.3" fillOpacity="0.84" /><ellipse cx="766.1" cy="650.0" rx="21.6" ry="2.0" fillOpacity="0.37" /><ellipse cx="758.7" cy="647.0" rx="22.9" ry="1.3" fillOpacity="0.45" /><ellipse cx="844.8" cy="656.2" rx="52.7" ry="2.4" fillOpacity="0.94" /><ellipse cx="927.0" cy="657.7" rx="33.0" ry="2.0" fillOpacity="0.35" /><ellipse cx="859.5" cy="667.9" rx="61.2" ry="2.8" fillOpacity="0.95" /><ellipse cx="941.6" cy="666.7" rx="28.7" ry="1.5" fillOpacity="0.57" /><ellipse cx="857.7" cy="675.9" rx="69.1" ry="1.9" fillOpacity="0.80" /><ellipse cx="789.0" cy="677.6" rx="24.5" ry="1.5" fillOpacity="0.64" /><ellipse cx="876.2" cy="684.5" rx="60.5" ry="2.1" fillOpacity="0.93" /><ellipse cx="951.4" cy="684.7" rx="34.7" ry="1.8" fillOpacity="0.47" /><ellipse cx="930.1" cy="685.3" rx="20.2" ry="1.7" fillOpacity="0.28" /><ellipse cx="872.7" cy="697.5" rx="78.4" ry="2.1" fillOpacity="0.96" /><ellipse cx="838.7" cy="707.6" rx="59.6" ry="3.2" fillOpacity="0.83" /><ellipse cx="752.3" cy="706.6" rx="30.9" ry="1.5" fillOpacity="0.32" /><ellipse cx="851.5" cy="717.0" rx="65.2" ry="2.5" fillOpacity="0.93" /><ellipse cx="766.3" cy="718.2" rx="26.5" ry="2.5" fillOpacity="0.27" /><ellipse cx="882.2" cy="726.6" rx="81.1" ry="2.8" fillOpacity="0.77" /><ellipse cx="984.3" cy="726.7" rx="16.4" ry="2.4" fillOpacity="0.69" /><ellipse cx="712.6" cy="725.9" rx="22.9" ry="2.4" fillOpacity="0.57" /><ellipse cx="852.6" cy="739.7" rx="79.9" ry="2.3" fillOpacity="0.74" /></g>
  <g stroke="#8fa3cf" strokeLinecap="round" opacity="0.4"><path className="harbour-lap" d="M1426.1 754.9 h92.3" strokeWidth="2.1" /><path className="harbour-lap" d="M1425.2 865.1 h124.8" strokeWidth="2.5" /><path className="harbour-lap" d="M1143.5 550.0 h58.5" strokeWidth="1.3" /><path className="harbour-lap" d="M1352.4 763.9 h44.5" strokeWidth="2.1" /><path className="harbour-lap" d="M1038.4 701.8 h66.0" strokeWidth="1.9" /><path className="harbour-lap" d="M926.3 738.0 h49.2" strokeWidth="2.0" /><path className="harbour-lap" d="M1359.8 636.4 h67.7" strokeWidth="1.6" /><path className="harbour-lap" d="M1452.6 595.1 h30.2" strokeWidth="1.5" /><path className="harbour-lap" d="M980.8 753.0 h35.6" strokeWidth="2.1" /><path className="harbour-lap" d="M1020.5 840.6 h60.2" strokeWidth="2.4" /><path className="harbour-lap" d="M1488.8 878.9 h70.9" strokeWidth="2.6" /><path className="harbour-lap" d="M1328.8 871.7 h104.5" strokeWidth="2.6" /><path className="harbour-lap" d="M1371.7 610.6 h59.1" strokeWidth="1.5" /><path className="harbour-lap" d="M1499.0 873.5 h71.1" strokeWidth="2.6" /><path className="harbour-lap" d="M999.7 664.6 h37.3" strokeWidth="1.7" /><path className="harbour-lap" d="M1064.7 562.5 h46.7" strokeWidth="1.3" /><path className="harbour-lap" d="M1395.4 541.2 h32.8" strokeWidth="1.2" /><path className="harbour-lap" d="M1462.9 646.9 h54.0" strokeWidth="1.7" /><path className="harbour-lap" d="M1151.0 648.9 h66.7" strokeWidth="1.7" /><path className="harbour-lap" d="M1388.0 559.7 h21.9" strokeWidth="1.3" /><path className="harbour-lap" d="M1475.5 798.7 h40.3" strokeWidth="2.3" /><path className="harbour-lap" d="M1095.8 811.8 h86.0" strokeWidth="2.3" /></g>
  <g stroke="#5a6a9a" strokeWidth="2" strokeLinecap="round" opacity="0.7"><path className="harbour-lap" d="M390.4 481.8 h26.0" /><path className="harbour-lap" d="M506.0 493.4 h34.8" /><path className="harbour-lap" d="M1111.8 553.3 h69.0" /><path className="harbour-lap" d="M923.0 547.9 h47.4" /><path className="harbour-lap" d="M211.4 461.1 h14.2" /><path className="harbour-lap" d="M207.9 462.6 h20.3" /><path className="harbour-lap" d="M496.3 483.5 h27.4" /><path className="harbour-lap" d="M165.8 472.9 h25.5" /><path className="harbour-lap" d="M277.2 469.4 h14.6" /><path className="harbour-lap" d="M245.1 457.4 h19.9" /><path className="harbour-lap" d="M227.1 466.6 h15.3" /><path className="harbour-lap" d="M284.5 461.5 h14.0" /><path className="harbour-lap" d="M240.7 500.4 h32.2" /><path className="harbour-lap" d="M432.0 483.7 h15.3" /></g>
  <circle cx="102.8" cy="408.4" r="32.9" fill="url(#harbour-wall)" />
  <ellipse cx="102.8" cy="432.3" rx="29.4" ry="1.2" fill="url(#harbour-pool)" />
  <ellipse cx="102.8" cy="432.3" rx="17.3" ry="0.6" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="102.8" cy="399.8" r="17.3" fill="url(#harbour-lamp)" />
  <line x1="102.8" y1="432.3" x2="102.8" y2="399.8" stroke="#14152e" strokeWidth="1.2" strokeLinecap="round" />
  <rect x="100.7" y="395.8" width="4.0" height="4.0" rx="0.6" fill="#ffd98a" />
  <polygon points="99.7,395.8 105.8,395.8 102.8,393.5" fill="#14152e" />
  {snow && <><polygon points="100.9,394.5 104.7,394.5 102.8,393.2" fill="#d3daee" /></>}
  <circle cx="175.6" cy="404.1" r="45.2" fill="url(#harbour-wall)" />
  <ellipse cx="175.6" cy="436.9" rx="40.5" ry="2.3" fill="url(#harbour-pool)" />
  <ellipse cx="175.6" cy="436.9" rx="23.8" ry="1.2" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="175.6" cy="392.2" r="23.8" fill="url(#harbour-lamp)" />
  <line x1="175.6" y1="436.9" x2="175.6" y2="392.2" stroke="#14152e" strokeWidth="1.6" strokeLinecap="round" />
  <rect x="172.9" y="386.7" width="5.6" height="5.5" rx="0.8" fill="#ffd98a" />
  <polygon points="171.5,386.7 179.8,386.7 175.6,383.4" fill="#14152e" />
  {snow && <><polygon points="173.1,385.0 178.2,385.0 175.6,383.0" fill="#d3daee" /></>}
  <circle cx="262.5" cy="398.9" r="60.0" fill="url(#harbour-wall)" />
  <ellipse cx="262.5" cy="442.4" rx="53.7" ry="4.0" fill="url(#harbour-pool)" />
  <ellipse cx="262.5" cy="442.4" rx="31.6" ry="2.1" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="262.5" cy="383.1" r="31.6" fill="url(#harbour-lamp)" />
  <line x1="262.5" y1="442.4" x2="262.5" y2="383.1" stroke="#14152e" strokeWidth="2.1" strokeLinecap="round" />
  <rect x="258.8" y="375.9" width="7.4" height="7.2" rx="1.1" fill="#ffd98a" />
  <polygon points="256.9,375.9 268.0,375.9 262.5,371.5" fill="#14152e" />
  {snow && <><polygon points="259.0,373.8 265.9,373.8 262.5,371.0" fill="#d3daee" /></>}
  <circle cx="373.5" cy="392.3" r="79.0" fill="url(#harbour-wall)" />
  <ellipse cx="373.5" cy="449.4" rx="70.7" ry="7.0" fill="url(#harbour-pool)" />
  <ellipse cx="373.5" cy="449.4" rx="41.6" ry="3.7" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="373.5" cy="371.5" r="41.6" fill="url(#harbour-lamp)" />
  <line x1="373.5" y1="449.4" x2="373.5" y2="371.5" stroke="#14152e" strokeWidth="2.8" strokeLinecap="round" />
  <rect x="370.8" y="445.2" width="5.3" height="5.3" rx="1.0" fill="#14152e" />
  <rect x="371.3" y="433.8" width="4.4" height="1.5" rx="0.6" fill="#1b1d3c" />
  <rect x="372.5" y="372.3" width="0.6" height="58.4" rx="0.3" fill="url(#harbour-postlight)" />
  <rect x="370.8" y="371.2" width="5.3" height="1.4" rx="0.6" fill="#14152e" />
  <rect x="368.6" y="362.0" width="9.7" height="9.5" rx="1.5" fill="#ffd98a" />
  <rect x="371.5" y="363.5" width="3.9" height="6.5" rx="1.6" fill="#fff4cc" opacity="0.85" />
  <rect x="368.6" y="362.0" width="9.7" height="9.5" rx="1.5" fill="none" stroke="#14152e" strokeWidth="0.4" />
  <line x1="373.5" y1="362.0" x2="373.5" y2="371.5" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.3" />
  <polygon points="366.2,362.0 380.7,362.0 373.5,356.3" fill="#14152e" />
  <polygon points="366.2,362.0 373.5,362.0 373.5,356.3" fill="#2a2d58" />
  <line x1="367.0" y1="362.2" x2="379.9" y2="362.2" stroke="#c99a52" strokeWidth="0.4" strokeLinecap="round" />
  <circle cx="373.5" cy="356.0" r="0.7" fill="#14152e" />
  {snow && <><polygon points="369.0,359.4 378.0,359.4 373.5,355.6" fill="#d3daee" /></>}
  <circle cx="511.1" cy="384.1" r="102.4" fill="url(#harbour-wall)" />
  <ellipse cx="511.1" cy="458.2" rx="91.6" ry="11.8" fill="url(#harbour-pool)" />
  <ellipse cx="511.1" cy="458.2" rx="53.9" ry="6.2" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="511.1" cy="357.1" r="53.9" fill="url(#harbour-lamp)" />
  <line x1="511.1" y1="458.2" x2="511.1" y2="357.1" stroke="#14152e" strokeWidth="3.6" strokeLinecap="round" />
  <rect x="507.7" y="452.8" width="6.8" height="6.8" rx="1.3" fill="#14152e" />
  <rect x="508.3" y="438.0" width="5.6" height="2.0" rx="0.7" fill="#1b1d3c" />
  <rect x="509.8" y="358.2" width="0.7" height="75.8" rx="0.4" fill="url(#harbour-postlight)" />
  <rect x="507.7" y="356.7" width="6.8" height="1.8" rx="0.7" fill="#14152e" />
  <rect x="504.8" y="344.8" width="12.6" height="12.4" rx="1.9" fill="#ffd98a" />
  <rect x="508.6" y="346.8" width="5.0" height="8.4" rx="2.0" fill="#fff4cc" opacity="0.85" />
  <rect x="504.8" y="344.8" width="12.6" height="12.4" rx="1.9" fill="none" stroke="#14152e" strokeWidth="0.6" />
  <line x1="511.1" y1="344.8" x2="511.1" y2="357.2" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.4" />
  <polygon points="501.7,344.8 520.5,344.8 511.1,337.3" fill="#14152e" />
  <polygon points="501.7,344.8 511.1,344.8 511.1,337.3" fill="#2a2d58" />
  <line x1="502.8" y1="345.1" x2="519.4" y2="345.1" stroke="#c99a52" strokeWidth="0.5" strokeLinecap="round" />
  <circle cx="511.1" cy="336.9" r="0.9" fill="#14152e" />
  {snow && <><polygon points="505.3,341.6 516.9,341.6 511.1,336.4" fill="#d3daee" /></>}
  <circle cx="683.3" cy="373.8" r="131.7" fill="url(#harbour-wall)" />
  <ellipse cx="683.3" cy="469.1" rx="117.8" ry="19.4" fill="url(#harbour-pool)" />
  <ellipse cx="683.3" cy="469.1" rx="69.3" ry="10.2" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="683.3" cy="339.1" r="69.3" fill="url(#harbour-lamp)" />
  <line x1="683.3" y1="469.1" x2="683.3" y2="339.1" stroke="#14152e" strokeWidth="4.6" strokeLinecap="round" />
  <rect x="678.9" y="462.2" width="8.7" height="8.7" rx="1.6" fill="#14152e" />
  <rect x="679.7" y="443.1" width="7.2" height="2.5" rx="0.9" fill="#1b1d3c" />
  <rect x="681.6" y="340.5" width="0.9" height="97.5" rx="0.5" fill="url(#harbour-postlight)" />
  <rect x="678.9" y="338.6" width="8.7" height="2.3" rx="0.9" fill="#14152e" />
  <rect x="675.2" y="323.2" width="16.2" height="15.9" rx="2.4" fill="#ffd98a" />
  <rect x="680.1" y="325.7" width="6.5" height="10.8" rx="2.6" fill="#fff4cc" opacity="0.85" />
  <rect x="675.2" y="323.2" width="16.2" height="15.9" rx="2.4" fill="none" stroke="#14152e" strokeWidth="0.7" />
  <line x1="683.3" y1="323.2" x2="683.3" y2="339.1" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.5" />
  <polygon points="671.2,323.2 695.4,323.2 683.3,313.7" fill="#14152e" />
  <polygon points="671.2,323.2 683.3,323.2 683.3,313.7" fill="#2a2d58" />
  <line x1="672.6" y1="323.6" x2="694.0" y2="323.6" stroke="#c99a52" strokeWidth="0.6" strokeLinecap="round" />
  <circle cx="683.3" cy="313.2" r="1.1" fill="#14152e" />
  {snow && <><polygon points="675.8,319.2 690.8,319.2 683.3,312.6" fill="#d3daee" /></>}
  <circle cx="925.7" cy="359.4" r="173.1" fill="url(#harbour-wall)" />
  <ellipse cx="925.7" cy="484.5" rx="154.9" ry="33.6" fill="url(#harbour-pool)" />
  <ellipse cx="925.7" cy="484.5" rx="91.1" ry="17.7" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="925.7" cy="313.8" r="91.1" fill="url(#harbour-lamp)" />
  <line x1="925.7" y1="484.5" x2="925.7" y2="313.8" stroke="#14152e" strokeWidth="6.1" strokeLinecap="round" />
  <rect x="919.9" y="475.4" width="11.6" height="11.6" rx="2.1" fill="#14152e" />
  <rect x="920.9" y="450.4" width="9.5" height="3.4" rx="1.2" fill="#1b1d3c" />
  <rect x="923.4" y="315.6" width="1.2" height="128.0" rx="0.6" fill="url(#harbour-postlight)" />
  <rect x="919.9" y="313.2" width="11.6" height="3.0" rx="1.2" fill="#14152e" />
  <rect x="915.1" y="292.9" width="21.2" height="20.9" rx="3.2" fill="#ffd98a" />
  <rect x="921.5" y="296.2" width="8.5" height="14.2" rx="3.4" fill="#fff4cc" opacity="0.85" />
  <rect x="915.1" y="292.9" width="21.2" height="20.9" rx="3.2" fill="none" stroke="#14152e" strokeWidth="1.0" />
  <line x1="925.7" y1="292.9" x2="925.7" y2="313.8" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.6" />
  <polygon points="909.7,292.9 941.6,292.9 925.7,280.4" fill="#14152e" />
  <polygon points="909.7,292.9 925.7,292.9 925.7,280.4" fill="#2a2d58" />
  <line x1="911.5" y1="293.4" x2="939.8" y2="293.4" stroke="#c99a52" strokeWidth="0.9" strokeLinecap="round" />
  <circle cx="925.7" cy="279.8" r="1.5" fill="#14152e" />
  {snow && <><polygon points="915.8,287.8 935.6,287.8 925.7,278.9" fill="#d3daee" /></>}
  <circle cx="1265.5" cy="338.9" r="230.8" fill="url(#harbour-wall)" />
  <ellipse cx="1265.5" cy="506.1" rx="206.5" ry="59.7" fill="url(#harbour-pool)" />
  <ellipse cx="1265.5" cy="506.1" rx="121.5" ry="31.4" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="1265.5" cy="278.2" r="121.5" fill="url(#harbour-lamp)" />
  <line x1="1265.5" y1="506.1" x2="1265.5" y2="278.2" stroke="#14152e" strokeWidth="8.1" strokeLinecap="round" />
  <rect x="1257.8" y="494.0" width="15.4" height="15.4" rx="2.8" fill="#14152e" />
  <rect x="1259.2" y="460.5" width="12.6" height="4.5" rx="1.6" fill="#1b1d3c" />
  <rect x="1262.5" y="280.6" width="1.6" height="170.9" rx="0.8" fill="url(#harbour-postlight)" />
  <rect x="1257.8" y="277.4" width="15.4" height="4.0" rx="1.6" fill="#14152e" />
  <rect x="1251.3" y="250.4" width="28.4" height="27.8" rx="4.3" fill="#ffd98a" />
  <rect x="1259.8" y="254.8" width="11.4" height="18.9" rx="4.5" fill="#fff4cc" opacity="0.85" />
  <rect x="1251.3" y="250.4" width="28.4" height="27.8" rx="4.3" fill="none" stroke="#14152e" strokeWidth="1.3" />
  <line x1="1265.5" y1="250.4" x2="1265.5" y2="278.2" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.8" />
  <polygon points="1244.3,250.4 1286.8,250.4 1265.5,233.7" fill="#14152e" />
  <polygon points="1244.3,250.4 1265.5,250.4 1265.5,233.7" fill="#2a2d58" />
  <line x1="1246.7" y1="251.0" x2="1284.4" y2="251.0" stroke="#c99a52" strokeWidth="1.1" strokeLinecap="round" />
  <circle cx="1265.5" cy="232.9" r="1.9" fill="#14152e" />
  {snow && <><polygon points="1252.4,243.7 1278.7,243.7 1265.5,231.7" fill="#d3daee" /></>}
  {trees}
  {moored}
  <g className="harbour-sway"><polygon points="631.2,541.8 538.4,526.1 544.5,523.0 553.1,491.5 538.4,495.0 631.2,506.1" fill="#060818" opacity="0.4" /><polygon points="631.2,541.8 691.9,535.0 691.9,501.3 631.2,506.1" fill="#060818" opacity="0.4" /><polygon points="631.2,461.4 691.9,459.1 691.9,501.3 631.2,506.1" fill="#2d4c40" /><polygon points="631.2,461.4 538.4,456.1 544.5,449.8 553.1,491.5 538.4,495.0 631.2,506.1" fill="#3f6a5a" /><polygon points="631.2,461.4 538.4,456.1 544.5,449.8 546.2,456.7 538.4,464.1 631.2,470.6" fill="#d9d2bd" /><polygon points="631.2,470.6 691.9,467.8 691.9,459.1 631.2,461.4" fill="#a29d8d" /><polygon points="631.2,461.4 691.9,459.1 596.2,454.3 544.5,449.8 538.4,456.1" fill="#6b4e36" stroke="#b89468" strokeWidth="1.5" strokeLinejoin="round" /><polygon points="605.5,458.8 571.6,456.9 571.6,406.7 605.5,406.0" fill="#ada897" /><polygon points="605.5,458.8 642.8,457.5 642.8,406.5 605.5,406.0" fill="#d9d2bd" /><polygon points="605.5,406.0 642.8,406.5 608.2,407.1 571.6,406.7" fill="#fff7df" />{snow && <><path d="M571.6 406.7 Q607.2 399.5 642.8 406.5 L608.2 408.6 Z" fill="#eef2fb" /></>}<polygon points="613.2,435.4 635.6,435.1 635.6,415.5 613.2,415.4" fill="#1b2038" /><polygon points="599.3,435.4 577.3,434.9 577.3,415.5 599.3,415.4" fill="#1b2038" /><line x1="582.1" y1="455.9" x2="582.1" y2="306.6" stroke="#c9b690" strokeWidth="3.2" strokeLinecap="round" /><line x1="564.8" y1="342.7" x2="598.9" y2="345.0" stroke="#c9b690" strokeWidth="2.2" strokeLinecap="round" /><line x1="582.1" y1="306.6" x2="544.5" y2="449.8" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" /><line x1="582.1" y1="306.6" x2="658.5" y2="460.0" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" /><circle cx="582.1" cy="306.6" r="25.8" fill="url(#harbour-lamp)" /><circle className="harbour-flame" cx="582.1" cy="306.6" r="2.6" fill="#fff0c2" /></g>
  <g className="harbour-sway harbour-slow"><polygon points="117.4,577.8 86.7,554.5 126.0,548.6 129.7,509.5 86.7,515.0 117.4,531.5" fill="#060818" opacity="0.4" /><polygon points="117.4,577.8 226.8,567.0 226.8,523.9 117.4,531.5" fill="#060818" opacity="0.4" /><polygon points="117.4,473.6 226.8,469.9 226.8,523.9 117.4,531.5" fill="#213557" /><polygon points="117.4,473.6 86.7,465.7 126.0,457.2 129.7,509.5 86.7,515.0 117.4,531.5" fill="#2f4a7a" /><polygon points="117.4,473.6 86.7,465.7 126.0,457.2 126.7,465.9 86.7,475.9 117.4,485.6" fill="#d9d2bd" /><polygon points="117.4,485.6 226.8,481.1 226.8,469.9 117.4,473.6" fill="#a29d8d" /><polygon points="117.4,473.6 226.8,469.9 182.7,463.0 126.0,457.2 86.7,465.7" fill="#6b4e36" stroke="#b89468" strokeWidth="1.5" strokeLinejoin="round" /><polygon points="125.0,469.4 111.8,466.4 111.8,403.3 125.0,402.2" fill="#a5a8b2" /><polygon points="125.0,469.4 188.0,467.4 188.0,402.9 125.0,402.2" fill="#cfd3df" /><polygon points="125.0,402.2 188.0,402.9 171.6,403.9 111.8,403.3" fill="#f4f8ff" />{snow && <><path d="M111.8 403.3 Q149.9 395.9 188.0 402.9 L171.6 405.4 Z" fill="#eef2fb" /></>}<polygon points="138.9,439.6 174.9,439.1 174.9,414.3 138.9,414.1" fill="#1b2038" /><polygon points="122.6,439.5 114.0,438.7 114.0,414.4 122.6,414.1" fill="#1b2038" /><line x1="138.8" y1="464.8" x2="138.8" y2="278.4" stroke="#c9b690" strokeWidth="3.9" strokeLinecap="round" /><line x1="108.8" y1="323.2" x2="167.8" y2="326.7" stroke="#c9b690" strokeWidth="2.8" strokeLinecap="round" /><line x1="138.8" y1="278.4" x2="126.0" y2="457.2" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" /><line x1="138.8" y1="278.4" x2="172.2" y2="471.4" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" /></g>
  <g className="harbour-rock"><polygon points="709.3,897.0 655.7,872.3 607.2,850.0 563.9,829.7 525.9,811.0 493.2,793.7 465.4,777.6 442.4,762.6 424.0,748.7 409.6,736.0 399.0,724.3 391.6,713.5 387.3,703.7 385.6,694.7 386.8,686.3 391.3,678.4 406.8,669.5 417.0,605.0 407.3,613.4 406.4,621.2 408.5,629.1 413.1,637.4 420.1,646.1 429.8,655.3 442.3,664.8 458.0,674.8 477.3,685.3 500.5,696.3 527.7,707.8 559.4,720.0 595.7,732.8 636.8,746.5 682.8,761.2 733.9,777.3" fill="#060818" opacity="0.4" /><polygon points="709.3,897.0 895.7,809.0 878.6,724.8 733.9,777.3" fill="#060818" opacity="0.4" /><polygon points="895.7,605.6 859.3,599.7 826.0,593.9 795.1,588.1 765.8,582.5 737.5,577.1 709.8,571.8 682.3,566.6 654.9,561.3 627.3,556.0 599.5,550.6 571.3,545.0 542.5,539.3 513.0,533.5 482.4,527.6 449.7,521.5 406.8,515.9 406.8,591.5 441.3,593.7 469.0,597.1 495.5,600.9 521.6,605.2 547.5,609.8 573.4,615.0 599.4,620.7 625.7,627.0 652.3,633.9 679.4,641.6 707.2,650.2 736.1,659.8 766.5,670.5 798.9,682.4 833.8,695.7 872.2,710.6" fill="#4a2f1d" /><polygon points="742.5,755.1 692.1,739.8 646.6,725.8 605.7,712.8 569.3,700.5 537.3,688.9 509.3,677.9 485.3,667.4 464.8,657.4 447.7,647.9 433.5,638.8 422.1,630.2 413.1,621.9 406.4,614.1 402.1,606.6 400.4,599.3 406.8,591.5 406.8,591.5 441.3,593.7 469.0,597.1 495.5,600.9 521.6,605.2 547.5,609.8 573.4,615.0 599.4,620.7 625.7,627.0 652.3,633.9 679.4,641.6 707.2,650.2 736.1,659.8 766.5,670.5 798.9,682.4 833.8,695.7 872.2,710.6" fill="#3d281a" /><line x1="729.0" y1="743.9" x2="423.2" y2="605.4" stroke="#251810" strokeWidth="2.5" strokeLinecap="round" /><line x1="770.8" y1="730.2" x2="434.6" y2="603.8" stroke="#251810" strokeWidth="2.5" strokeLinecap="round" /><line x1="809.2" y1="717.7" x2="445.7" y2="602.2" stroke="#251810" strokeWidth="2.5" strokeLinecap="round" /><line x1="844.7" y1="706.1" x2="456.7" y2="600.6" stroke="#251810" strokeWidth="2.5" strokeLinecap="round" /><line x1="812.5" y1="687.6" x2="839.0" y2="596.2" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="664.3" y1="731.3" x2="812.5" y2="687.6" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="760.3" y1="668.3" x2="789.1" y2="587.0" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="598.1" y1="710.3" x2="760.3" y2="668.3" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="712.9" y1="652.1" x2="743.1" y2="578.2" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="543.3" y1="691.2" x2="712.9" y2="652.1" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="668.4" y1="638.5" x2="698.8" y2="569.7" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="499.3" y1="673.6" x2="668.4" y2="638.5" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="625.7" y1="627.0" x2="654.9" y2="561.3" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="464.8" y1="657.4" x2="625.7" y2="627.0" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="583.8" y1="617.2" x2="610.7" y2="552.7" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="438.8" y1="642.4" x2="583.8" y2="617.2" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="542.3" y1="608.9" x2="565.6" y2="543.9" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="420.1" y1="628.5" x2="542.3" y2="608.9" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="500.7" y1="601.7" x2="519.0" y2="534.7" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="407.6" y1="615.6" x2="500.7" y2="601.7" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><line x1="458.1" y1="595.7" x2="469.7" y2="525.1" stroke="#633f27" strokeWidth="4.4" strokeLinecap="round" /><line x1="401.0" y1="603.6" x2="458.1" y2="595.7" stroke="#4f3421" strokeWidth="3.8" strokeLinecap="round" /><polygon points="576.1,666.4 793.4,619.6 793.4,626.6 576.1,675.1" fill="#49311c" /><polygon points="576.1,666.4 793.4,619.6 772.0,614.8 556.3,659.1" fill="#7a5330" />{snow && <><polygon points="576.1,666.4 793.4,619.6 772.0,614.8 556.3,659.1" fill="#d3daee" opacity="0.7" /></>}<polygon points="449.1,624.5 669.2,589.0 669.2,594.9 449.1,631.6" fill="#49311c" /><polygon points="449.1,624.5 669.2,589.0 653.6,585.6 435.7,619.4" fill="#7a5330" />{snow && <><polygon points="449.1,624.5 669.2,589.0 653.6,585.6 435.7,619.4" fill="#d3daee" opacity="0.7" /></>}<polygon points="400.8,591.9 557.3,571.5 557.3,576.8 400.8,597.9" fill="#49311c" /><polygon points="400.8,591.9 557.3,571.5 545.3,568.7 390.6,588.3" fill="#7a5330" />{snow && <><polygon points="400.8,591.9 557.3,571.5 545.3,568.7 390.6,588.3" fill="#d3daee" opacity="0.7" /></>}<polygon points="385.8,541.3 499.7,530.9 482.4,527.6 449.7,521.5 406.8,515.9 391.3,526.2 386.8,535.9" fill="#7a5330" /><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 417.0,605.0 407.3,613.4 406.4,621.2 408.5,629.1 413.1,637.4 420.1,646.1 429.8,655.3 442.3,664.8 458.0,674.8 477.3,685.3 500.5,696.3 527.7,707.8 559.4,720.0 595.7,732.8 636.8,746.5 682.8,761.2 733.9,777.3" fill="#553622" /><defs><linearGradient id="harbour-boatwarm" gradientUnits="userSpaceOnUse" x1="390" y1="640" x2="760" y2="760"><stop offset="0" stopColor="#ffb86a" stopOpacity="0.55" /><stop offset="0.6" stopColor="#ffb86a" stopOpacity="0.22" /><stop offset="1" stopColor="#ffb86a" stopOpacity="0" /></linearGradient><linearGradient id="harbour-boatcold" gradientUnits="userSpaceOnUse" x1="900" y1="600" x2="560" y2="560"><stop offset="0" stopColor="#dbe6ff" stopOpacity="0.85" /><stop offset="0.6" stopColor="#dbe6ff" stopOpacity="0.35" /><stop offset="1" stopColor="#dbe6ff" stopOpacity="0" /></linearGradient></defs><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 417.0,605.0 407.3,613.4 406.4,621.2 408.5,629.1 413.1,637.4 420.1,646.1 429.8,655.3 442.3,664.8 458.0,674.8 477.3,685.3 500.5,696.3 527.7,707.8 559.4,720.0 595.7,732.8 636.8,746.5 682.8,761.2 733.9,777.3" fill="url(#harbour-boatwarm)" /><polygon points="709.3,647.6 895.7,605.6 878.6,724.8 733.9,777.3" fill="#422a1a" /><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 409.4,538.7 395.4,548.6 391.8,557.9 391.6,567.2 394.0,576.5 399.1,585.9 407.0,595.2 418.2,604.5 432.9,613.8 451.6,622.9 474.7,631.7 502.3,640.4 534.8,649.0 572.4,657.4 615.0,665.6 662.9,673.7 715.8,681.9" fill="#8e8874" /><polygon points="709.3,647.6 895.7,605.6 891.3,636.1 715.8,681.9" fill="#6f6a5a" /><polyline points="725.9,735.2 674.0,722.6 627.2,710.8 585.4,699.5 548.6,688.7 516.5,678.1 489.1,667.8 465.9,657.7 446.9,647.8 431.6,638.1 419.7,628.6 410.7,619.3 404.5,610.3 400.9,601.5 399.9,592.9 402.0,584.4 413.6,575.2" fill="none" stroke="#332014" strokeWidth="2.5" strokeLinecap="round" /><line x1="725.9" y1="735.2" x2="884.3" y2="684.9" stroke="#332014" strokeWidth="2.5" strokeLinecap="round" /><polyline points="717.8,692.4 665.0,683.4 617.4,674.5 574.9,665.7 537.5,656.8 505.1,647.8 477.5,638.8 454.4,629.7 435.7,620.5 420.8,611.1 409.5,601.7 401.3,592.4 396.0,583.1 393.4,573.9 393.4,564.7 396.7,555.6 410.3,545.8" fill="none" stroke="#332014" strokeWidth="2.5" strokeLinecap="round" /><line x1="717.8" y1="692.4" x2="889.9" y2="645.6" stroke="#332014" strokeWidth="2.5" strokeLinecap="round" /><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 406.8,515.9 449.7,521.5 482.4,527.6 513.0,533.5 542.5,539.3 571.3,545.0 599.5,550.6 627.3,556.0 654.9,561.3 682.3,566.6 709.8,571.8 737.5,577.1 765.8,582.5 795.1,588.1 826.0,593.9 859.3,599.7 895.7,605.6" fill="none" stroke="#96683a" strokeWidth="7.6" strokeLinejoin="round" /><polyline points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5" fill="none" stroke="#ffc98a" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 406.8,515.9 449.7,521.5 482.4,527.6 513.0,533.5 542.5,539.3 571.3,545.0 599.5,550.6 627.3,556.0 654.9,561.3 682.3,566.6 709.8,571.8 737.5,577.1 765.8,582.5 795.1,588.1 826.0,593.9 859.3,599.7 895.7,605.6" fill="none" stroke="url(#harbour-boatcold)" strokeWidth="1.8" strokeLinejoin="round" transform="translate(0 -2.4)" />{snow && <><polygon points="709.3,647.6 655.7,642.2 607.2,636.4 563.9,630.2 525.9,623.4 493.2,616.2 465.4,608.5 442.4,600.5 424.0,592.0 409.6,583.1 399.0,573.9 391.6,564.6 387.3,555.1 385.6,545.5 386.8,535.9 391.3,526.2 406.8,515.9 406.8,515.9 449.7,521.5 482.4,527.6 513.0,533.5 542.5,539.3 571.3,545.0 599.5,550.6 627.3,556.0 654.9,561.3 682.3,566.6 709.8,571.8 737.5,577.1 765.8,582.5 795.1,588.1 826.0,593.9 859.3,599.7 895.7,605.6" fill="none" stroke="#d3daee" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70 16 120 30 44 12 90 22" transform="translate(0 -2.6)" /></>}<line x1="406.8" y1="507.6" x2="417.0" y2="605.0" stroke="#78532e" strokeWidth="6.3" strokeLinecap="round" />{aboard}</g>
  <polygon points="-100.0,1000.0 1286.9,1000.0 -88.7,420.7 -100.0,420.7" fill="url(#harbour-quay)" />
  {snow && <><g id="harbour-winter-bank"><polygon points="-52.9,436.0 -46.9,438.5 -41.0,441.0 -35.1,443.5 -29.1,446.0 -23.2,448.5 -17.2,451.0 -11.3,453.5 -5.4,456.0 0.6,458.5 6.5,461.0 12.4,463.5 18.4,466.0 24.3,468.5 30.2,471.0 36.2,473.5 42.1,476.0 48.1,478.5 54.0,481.0 59.9,483.5 65.9,486.0 71.8,488.5 77.7,491.0 83.7,493.5 89.6,496.0 95.6,498.5 101.5,501.0 107.4,503.5 113.4,506.0 119.3,508.5 125.2,511.0 131.2,513.5 137.1,516.0 143.0,518.5 149.0,521.0 154.9,523.5 160.9,526.0 166.8,528.5 172.7,531.0 178.7,533.5 184.6,536.0 190.5,538.5 196.5,541.0 202.4,543.5 208.3,546.0 214.3,548.5 220.2,551.0 226.2,553.5 232.1,556.0 238.0,558.5 244.0,561.0 249.9,563.5 255.8,566.0 261.8,568.5 267.7,571.0 273.7,573.5 279.6,576.0 285.5,578.5 291.5,581.0 297.4,583.5 303.3,586.0 309.3,588.5 315.2,591.0 321.1,593.5 327.1,596.0 333.0,598.5 339.0,601.0 344.9,603.5 350.8,606.0 356.8,608.5 362.7,611.0 368.6,613.5 374.6,616.0 380.5,618.5 386.5,621.0 392.4,623.5 398.3,626.0 404.3,628.5 410.2,631.0 416.1,633.5 422.1,636.0 428.0,638.5 433.9,641.0 439.9,643.5 445.8,646.0 451.8,648.5 457.7,651.0 463.6,653.5 469.6,656.0 475.5,658.5 481.4,661.0 487.4,663.5 493.3,666.0 499.3,668.5 505.2,671.0 511.1,673.5 517.1,676.0 523.0,678.5 528.9,681.0 534.9,683.5 540.8,686.0 546.7,688.5 552.7,691.0 558.6,693.5 564.6,696.0 570.5,698.5 576.4,701.0 582.4,703.5 588.3,706.0 594.2,708.5 600.2,711.0 606.1,713.5 612.0,716.0 618.0,718.5 623.9,721.0 629.9,723.5 635.8,726.0 641.7,728.5 647.7,731.0 653.6,733.5 659.5,736.0 665.5,738.5 671.4,741.0 677.4,743.5 683.3,746.0 689.2,748.5 695.2,751.0 701.1,753.5 707.0,756.0 713.0,758.5 718.9,761.0 724.8,763.5 730.8,766.0 736.7,768.5 742.7,771.0 748.6,773.5 754.5,776.0 760.5,778.5 766.4,781.0 772.3,783.5 778.3,786.0 784.2,788.5 790.2,791.0 796.1,793.5 802.0,796.0 808.0,798.5 813.9,801.0 819.8,803.5 825.8,806.0 831.7,808.5 837.6,811.0 843.6,813.5 849.5,816.0 855.5,818.5 861.4,821.0 867.3,823.5 873.3,826.0 879.2,828.5 885.1,831.0 891.1,833.5 897.0,836.0 902.9,838.5 908.9,841.0 914.8,843.5 920.8,846.0 926.7,848.5 932.6,851.0 938.6,853.5 944.5,856.0 950.4,858.5 956.4,861.0 962.3,863.5 968.3,866.0 974.2,868.5 980.1,871.0 986.1,873.5 992.0,876.0 997.9,878.5 1003.9,881.0 1009.8,883.5 1015.7,886.0 1021.7,888.5 1027.6,891.0 1033.6,893.5 1039.5,896.0 1045.4,898.5 1051.4,901.0 1057.3,903.5 1063.2,906.0 1069.2,908.5 996.8,921.8 988.9,919.3 980.7,916.7 972.2,914.1 963.4,911.6 954.3,909.0 944.9,906.4 935.4,903.9 925.7,901.3 916.0,898.7 906.2,896.2 896.4,893.6 886.7,891.0 877.2,888.4 867.8,885.9 858.7,883.3 849.8,880.7 841.3,878.2 833.2,875.6 825.5,873.0 818.3,870.5 811.5,867.9 805.2,865.3 799.5,862.8 794.3,860.2 789.6,857.6 785.4,855.1 781.7,852.5 778.4,849.9 775.6,847.4 773.2,844.8 771.1,842.2 769.4,839.6 767.9,837.1 766.5,834.5 765.3,831.9 764.2,829.4 763.1,826.8 761.9,824.2 760.6,821.7 759.2,819.1 757.6,816.5 755.8,814.0 753.7,811.4 751.3,808.8 748.6,806.3 745.7,803.7 742.4,801.1 738.9,798.6 735.2,796.0 731.2,793.4 727.1,790.8 722.9,788.3 718.6,785.7 714.3,783.1 710.0,780.6 705.8,778.0 701.8,775.4 698.0,772.9 694.3,770.3 690.9,767.7 687.8,765.2 685.0,762.6 682.3,760.0 679.9,757.5 677.0,754.9 671.1,752.3 665.2,749.8 659.3,747.2 653.5,744.6 647.6,742.1 641.7,739.5 635.8,736.9 629.9,734.3 624.0,731.8 618.1,729.2 612.3,726.6 606.4,724.1 600.5,721.5 594.6,718.9 588.7,716.4 582.8,713.8 577.0,711.2 571.1,708.7 565.2,706.1 559.3,703.5 551.3,701.0 540.3,698.4 529.4,695.8 519.0,693.3 509.0,690.7 499.7,688.1 491.1,685.5 483.3,683.0 476.3,680.4 470.2,677.8 464.7,675.3 460.0,672.7 455.8,670.1 452.0,667.6 448.5,665.0 445.0,662.4 441.5,659.9 437.7,657.3 433.5,654.7 428.9,652.2 423.6,649.6 417.8,647.0 411.5,644.5 404.7,641.9 397.5,639.3 390.1,636.7 382.6,634.2 375.2,631.6 368.1,629.0 361.4,626.5 355.2,623.9 349.4,621.3 344.1,618.8 339.1,616.2 334.2,613.6 329.3,611.1 324.1,608.5 318.3,605.9 311.8,603.4 304.3,600.8 295.9,598.2 286.5,595.7 276.2,593.1 265.5,590.5 254.6,588.0 243.9,585.4 233.9,582.8 225.1,580.2 217.7,577.7 211.9,575.1 207.8,572.5 205.2,570.0 203.7,567.4 202.9,564.8 202.2,562.3 201.2,559.7 199.4,557.1 196.7,554.6 193.0,552.0 188.7,549.4 184.0,546.9 179.4,544.3 175.4,541.7 172.0,539.2 169.2,536.6 166.6,534.0 163.5,531.4 159.2,528.9 153.3,526.3 145.7,523.7 136.8,521.2 127.5,518.6 119.0,516.0 112.3,513.5 108.0,510.9 105.7,508.3 104.3,505.8 100.3,503.2 94.4,500.6 88.5,498.1 82.7,495.5 76.8,492.9 70.1,490.4 63.7,487.8 56.7,485.2 47.7,482.6 36.8,480.1 26.1,477.5 18.8,474.9 15.8,472.4 14.4,469.8 10.9,467.2 4.6,464.7 -1.2,462.1 -5.2,459.5 -10.9,457.0 -18.3,454.4 -21.2,451.8 -23.3,449.3 -29.1,446.7 -35.0,444.1 -43.1,441.6 -49.8,439.0 -54.7,436.4" fill="#30364c" opacity="0.55" /><polygon points="-52.9,436.0 -46.9,438.5 -41.0,441.0 -35.1,443.5 -29.1,446.0 -23.2,448.5 -17.2,451.0 -11.3,453.5 -5.4,456.0 0.6,458.5 6.5,461.0 12.4,463.5 18.4,466.0 24.3,468.5 30.2,471.0 36.2,473.5 42.1,476.0 48.1,478.5 54.0,481.0 59.9,483.5 65.9,486.0 71.8,488.5 77.7,491.0 83.7,493.5 89.6,496.0 95.6,498.5 101.5,501.0 107.4,503.5 113.4,506.0 119.3,508.5 125.2,511.0 131.2,513.5 137.1,516.0 143.0,518.5 149.0,521.0 154.9,523.5 160.9,526.0 166.8,528.5 172.7,531.0 178.7,533.5 184.6,536.0 190.5,538.5 196.5,541.0 202.4,543.5 208.3,546.0 214.3,548.5 220.2,551.0 226.2,553.5 232.1,556.0 238.0,558.5 244.0,561.0 249.9,563.5 255.8,566.0 261.8,568.5 267.7,571.0 273.7,573.5 279.6,576.0 285.5,578.5 291.5,581.0 297.4,583.5 303.3,586.0 309.3,588.5 315.2,591.0 321.1,593.5 327.1,596.0 333.0,598.5 339.0,601.0 344.9,603.5 350.8,606.0 356.8,608.5 362.7,611.0 368.6,613.5 374.6,616.0 380.5,618.5 386.5,621.0 392.4,623.5 398.3,626.0 404.3,628.5 410.2,631.0 416.1,633.5 422.1,636.0 428.0,638.5 433.9,641.0 439.9,643.5 445.8,646.0 451.8,648.5 457.7,651.0 463.6,653.5 469.6,656.0 475.5,658.5 481.4,661.0 487.4,663.5 493.3,666.0 499.3,668.5 505.2,671.0 511.1,673.5 517.1,676.0 523.0,678.5 528.9,681.0 534.9,683.5 540.8,686.0 546.7,688.5 552.7,691.0 558.6,693.5 564.6,696.0 570.5,698.5 576.4,701.0 582.4,703.5 588.3,706.0 594.2,708.5 600.2,711.0 606.1,713.5 612.0,716.0 618.0,718.5 623.9,721.0 629.9,723.5 635.8,726.0 641.7,728.5 647.7,731.0 653.6,733.5 659.5,736.0 665.5,738.5 671.4,741.0 677.4,743.5 683.3,746.0 689.2,748.5 695.2,751.0 701.1,753.5 707.0,756.0 713.0,758.5 718.9,761.0 724.8,763.5 730.8,766.0 736.7,768.5 742.7,771.0 748.6,773.5 754.5,776.0 760.5,778.5 766.4,781.0 772.3,783.5 778.3,786.0 784.2,788.5 790.2,791.0 796.1,793.5 802.0,796.0 808.0,798.5 813.9,801.0 819.8,803.5 825.8,806.0 831.7,808.5 837.6,811.0 843.6,813.5 849.5,816.0 855.5,818.5 861.4,821.0 867.3,823.5 873.3,826.0 879.2,828.5 885.1,831.0 891.1,833.5 897.0,836.0 902.9,838.5 908.9,841.0 914.8,843.5 920.8,846.0 926.7,848.5 932.6,851.0 938.6,853.5 944.5,856.0 950.4,858.5 956.4,861.0 962.3,863.5 968.3,866.0 974.2,868.5 980.1,871.0 986.1,873.5 992.0,876.0 997.9,878.5 1003.9,881.0 1009.8,883.5 1015.7,886.0 1021.7,888.5 1027.6,891.0 1033.6,893.5 1039.5,896.0 1045.4,898.5 1051.4,901.0 1057.3,903.5 1063.2,906.0 1069.2,908.5 999.1,916.3 991.3,913.8 983.1,911.3 974.5,908.7 965.7,906.2 956.6,903.6 947.2,901.1 937.7,898.6 928.0,896.0 918.2,893.5 908.4,890.9 898.7,888.4 889.0,885.9 879.4,883.3 870.0,880.8 860.9,878.2 852.0,875.7 843.5,873.2 835.3,870.6 827.6,868.1 820.4,865.5 813.6,863.0 807.3,860.5 801.6,857.9 796.3,855.4 791.6,852.8 787.4,850.3 783.7,847.8 780.4,845.2 777.6,842.7 775.2,840.1 773.1,837.6 771.3,835.1 769.8,832.5 768.5,830.0 767.3,827.4 766.1,824.9 765.0,822.4 763.8,819.8 762.5,817.3 761.1,814.7 759.5,812.2 757.6,809.7 755.5,807.1 753.1,804.6 750.4,802.0 747.5,799.5 744.2,797.0 740.7,794.4 736.9,791.9 733.0,789.3 728.9,786.8 724.6,784.3 720.3,781.7 716.0,779.2 711.7,776.6 707.5,774.1 703.5,771.6 699.6,769.0 696.0,766.5 692.6,763.9 689.4,761.4 686.6,758.9 683.9,756.3 681.5,753.8 678.6,751.2 672.7,748.7 666.8,746.2 660.9,743.6 655.0,741.1 649.1,738.5 643.2,736.0 637.3,733.4 631.4,730.9 625.5,728.4 619.6,725.8 613.7,723.3 607.8,720.7 601.9,718.2 596.0,715.7 590.1,713.1 584.2,710.6 578.3,708.0 572.4,705.5 566.5,703.0 560.6,700.4 552.7,697.9 541.6,695.3 530.7,692.8 520.2,690.3 510.3,687.7 501.0,685.2 492.4,682.6 484.5,680.1 477.5,677.6 471.4,675.0 465.9,672.5 461.2,669.9 457.0,667.4 453.2,664.9 449.6,662.3 446.2,659.8 442.6,657.2 438.8,654.7 434.6,652.2 430.0,649.6 424.7,647.1 418.9,644.5 412.5,642.0 405.7,639.5 398.5,636.9 391.1,634.4 383.6,631.8 376.2,629.3 369.1,626.8 362.4,624.2 356.1,621.7 350.4,619.1 345.0,616.6 340.0,614.1 335.2,611.5 330.2,609.0 325.0,606.4 319.2,603.9 312.7,601.4 305.2,598.8 296.7,596.3 287.3,593.7 277.1,591.2 266.3,588.7 255.3,586.1 244.7,583.6 234.7,581.0 225.8,578.5 218.4,576.0 212.6,573.4 208.5,570.9 205.9,568.3 204.4,565.8 203.5,563.3 202.9,560.7 201.8,558.2 200.1,555.6 197.3,553.1 193.7,550.6 189.3,548.0 184.6,545.5 180.0,542.9 175.9,540.4 172.5,537.9 169.7,535.3 167.1,532.8 164.0,530.2 159.7,527.7 153.8,525.2 146.2,522.6 137.3,520.1 128.0,517.5 119.5,515.0 112.8,512.5 108.4,509.9 106.1,507.4 104.7,504.8 100.7,502.3 94.8,499.8 88.9,497.2 83.0,494.7 77.1,492.1 70.4,489.6 64.0,487.1 57.0,484.5 48.0,482.0 37.1,479.4 26.4,476.9 19.1,474.3 16.1,471.8 14.7,469.3 11.1,466.7 4.8,464.2 -1.0,461.6 -5.0,459.1 -10.7,456.6 -18.1,454.0 -21.1,451.5 -23.1,448.9 -29.0,446.4 -34.9,443.9 -43.0,441.3 -49.7,438.8 -54.6,436.2" fill="#8d9bbf" /><polygon points="-52.9,436.0 -46.9,438.5 -41.0,441.0 -35.1,443.5 -29.1,446.0 -23.2,448.5 -17.2,451.0 -11.3,453.5 -5.4,456.0 0.6,458.5 6.5,461.0 12.4,463.5 18.4,466.0 24.3,468.5 30.2,471.0 36.2,473.5 42.1,476.0 48.1,478.5 54.0,481.0 59.9,483.5 65.9,486.0 71.8,488.5 77.7,491.0 83.7,493.5 89.6,496.0 95.6,498.5 101.5,501.0 107.4,503.5 113.4,506.0 119.3,508.5 125.2,511.0 131.2,513.5 137.1,516.0 143.0,518.5 149.0,521.0 154.9,523.5 160.9,526.0 166.8,528.5 172.7,531.0 178.7,533.5 184.6,536.0 190.5,538.5 196.5,541.0 202.4,543.5 208.3,546.0 214.3,548.5 220.2,551.0 226.2,553.5 232.1,556.0 238.0,558.5 244.0,561.0 249.9,563.5 255.8,566.0 261.8,568.5 267.7,571.0 273.7,573.5 279.6,576.0 285.5,578.5 291.5,581.0 297.4,583.5 303.3,586.0 309.3,588.5 315.2,591.0 321.1,593.5 327.1,596.0 333.0,598.5 339.0,601.0 344.9,603.5 350.8,606.0 356.8,608.5 362.7,611.0 368.6,613.5 374.6,616.0 380.5,618.5 386.5,621.0 392.4,623.5 398.3,626.0 404.3,628.5 410.2,631.0 416.1,633.5 422.1,636.0 428.0,638.5 433.9,641.0 439.9,643.5 445.8,646.0 451.8,648.5 457.7,651.0 463.6,653.5 469.6,656.0 475.5,658.5 481.4,661.0 487.4,663.5 493.3,666.0 499.3,668.5 505.2,671.0 511.1,673.5 517.1,676.0 523.0,678.5 528.9,681.0 534.9,683.5 540.8,686.0 546.7,688.5 552.7,691.0 558.6,693.5 564.6,696.0 570.5,698.5 576.4,701.0 582.4,703.5 588.3,706.0 594.2,708.5 600.2,711.0 606.1,713.5 612.0,716.0 618.0,718.5 623.9,721.0 629.9,723.5 635.8,726.0 641.7,728.5 647.7,731.0 653.6,733.5 659.5,736.0 665.5,738.5 671.4,741.0 677.4,743.5 683.3,746.0 689.2,748.5 695.2,751.0 701.1,753.5 707.0,756.0 713.0,758.5 718.9,761.0 724.8,763.5 730.8,766.0 736.7,768.5 742.7,771.0 748.6,773.5 754.5,776.0 760.5,778.5 766.4,781.0 772.3,783.5 778.3,786.0 784.2,788.5 790.2,791.0 796.1,793.5 802.0,796.0 808.0,798.5 813.9,801.0 819.8,803.5 825.8,806.0 831.7,808.5 837.6,811.0 843.6,813.5 849.5,816.0 855.5,818.5 861.4,821.0 867.3,823.5 873.3,826.0 879.2,828.5 885.1,831.0 891.1,833.5 897.0,836.0 902.9,838.5 908.9,841.0 914.8,843.5 920.8,846.0 926.7,848.5 932.6,851.0 938.6,853.5 944.5,856.0 950.4,858.5 956.4,861.0 962.3,863.5 968.3,866.0 974.2,868.5 980.1,871.0 986.1,873.5 992.0,876.0 997.9,878.5 1003.9,881.0 1009.8,883.5 1015.7,886.0 1021.7,888.5 1027.6,891.0 1033.6,893.5 1039.5,896.0 1045.4,898.5 1051.4,901.0 1057.3,903.5 1063.2,906.0 1069.2,908.5 1003.0,908.5 995.2,906.0 986.9,903.5 978.4,901.0 969.5,898.5 960.4,896.0 951.0,893.5 941.5,891.0 931.8,888.5 922.0,886.0 912.2,883.5 902.4,881.0 892.6,878.5 883.0,876.0 873.6,873.5 864.5,871.0 855.6,868.5 847.1,866.0 838.9,863.5 831.2,861.0 823.9,858.5 817.1,856.0 810.8,853.5 805.0,851.0 799.8,848.5 795.0,846.0 790.8,843.5 787.1,841.0 783.8,838.5 781.0,836.0 778.5,833.5 776.4,831.0 774.6,828.5 773.1,826.0 771.7,823.5 770.5,821.0 769.3,818.5 768.2,816.0 767.0,813.5 765.7,811.0 764.2,808.5 762.6,806.0 760.7,803.5 758.6,801.0 756.2,798.5 753.5,796.0 750.5,793.5 747.2,791.0 743.7,788.5 739.9,786.0 735.9,783.5 731.8,781.0 727.5,778.5 723.2,776.0 718.8,773.5 714.5,771.0 710.3,768.5 706.2,766.0 702.4,763.5 698.7,761.0 695.3,758.5 692.1,756.0 689.2,753.5 686.6,751.0 684.2,748.5 681.2,746.0 675.3,743.5 669.3,741.0 663.4,738.5 657.5,736.0 651.6,733.5 645.7,731.0 639.8,728.5 633.8,726.0 627.9,723.5 622.0,721.0 616.1,718.5 610.2,716.0 604.3,713.5 598.3,711.0 592.4,708.5 586.5,706.0 580.6,703.5 574.7,701.0 568.8,698.5 562.8,696.0 554.8,693.5 543.7,691.0 532.9,688.5 522.4,686.0 512.4,683.5 503.0,681.0 494.4,678.5 486.6,676.0 479.6,673.5 473.4,671.0 467.9,668.5 463.1,666.0 458.9,663.5 455.1,661.0 451.6,658.5 448.1,656.0 444.5,653.5 440.7,651.0 436.5,648.5 431.8,646.0 426.5,643.5 420.7,641.0 414.3,638.5 407.4,636.0 400.2,633.5 392.8,631.0 385.3,628.5 377.9,626.0 370.8,623.5 364.0,621.0 357.7,618.5 351.9,616.0 346.6,613.5 341.5,611.0 336.7,608.5 331.7,606.0 326.5,603.5 320.7,601.0 314.1,598.5 306.6,596.0 298.1,593.5 288.7,591.0 278.4,588.5 267.6,586.0 256.6,583.5 245.9,581.0 235.9,578.5 227.1,576.0 219.6,573.5 213.8,571.0 209.7,568.5 207.0,566.0 205.5,563.5 204.7,561.0 204.0,558.5 202.9,556.0 201.1,553.5 198.4,551.0 194.7,548.5 190.3,546.0 185.6,543.5 181.0,541.0 176.9,538.5 173.5,536.0 170.6,533.5 168.0,531.0 164.8,528.5 160.5,526.0 154.6,523.5 147.0,521.0 138.1,518.5 128.8,516.0 120.2,513.5 113.5,511.0 109.1,508.5 106.8,506.0 105.4,503.5 101.3,501.0 95.4,498.5 89.5,496.0 83.6,493.5 77.7,491.0 70.9,488.5 64.5,486.0 57.5,483.5 48.5,481.0 37.5,478.5 26.9,476.0 19.5,473.5 16.5,471.0 15.1,468.5 11.5,466.0 5.2,463.5 -0.6,461.0 -4.7,458.5 -10.5,456.0 -17.9,453.5 -20.8,451.0 -22.9,448.5 -28.8,446.0 -34.7,443.5 -42.8,441.0 -49.6,438.5 -54.5,436.0" fill="#b5c3e0" /><polygon points="-53.0,436.0 -47.4,438.5 -41.2,441.0 -34.6,443.5 -28.7,446.0 -22.8,448.5 -18.0,451.0 -12.9,453.5 -6.6,456.0 -0.7,458.5 4.7,461.0 10.6,463.5 16.6,466.0 21.9,468.5 26.5,471.0 31.5,473.5 37.9,476.0 45.2,478.5 52.7,481.0 59.6,483.5 65.8,486.0 71.9,488.5 78.1,491.0 84.0,493.5 89.9,496.0 95.9,498.5 101.8,501.0 107.2,503.5 111.7,506.0 116.6,508.5 122.1,511.0 128.2,513.5 135.0,516.0 141.9,518.5 148.7,521.0 155.2,523.5 161.1,526.0 166.6,528.5 171.7,531.0 176.6,533.5 181.6,536.0 186.8,538.5 192.2,541.0 197.7,543.5 203.3,546.0 208.8,548.5 214.0,551.0 219.0,553.5 223.7,556.0 228.2,558.5 232.5,561.0 236.9,563.5 241.6,566.0 246.5,568.5 251.9,571.0 257.8,573.5 264.2,576.0 271.0,578.5 278.2,581.0 285.5,583.5 293.0,586.0 300.4,588.5 307.6,591.0 314.6,593.5 321.3,596.0 327.7,598.5 333.8,601.0 339.7,603.5 345.4,606.0 351.1,608.5 356.7,611.0 362.4,613.5 368.1,616.0 374.0,618.5 380.1,621.0 386.2,623.5 392.5,626.0 398.9,628.5 405.3,631.0 411.7,633.5 418.0,636.0 424.2,638.5 430.3,641.0 436.2,643.5 442.0,646.0 447.5,648.5 452.9,651.0 458.2,653.5 463.5,656.0 468.7,658.5 473.9,661.0 479.2,663.5 484.6,666.0 490.2,668.5 496.0,671.0 502.0,673.5 508.3,676.0 514.8,678.5 521.5,681.0 528.5,683.5 535.6,686.0 542.9,688.5 550.4,691.0 557.8,693.5 564.4,696.0 570.3,698.5 576.3,701.0 582.2,703.5 588.1,706.0 594.0,708.5 600.0,711.0 605.9,713.5 611.8,716.0 617.8,718.5 623.7,721.0 629.6,723.5 635.6,726.0 641.5,728.5 647.4,731.0 653.4,733.5 659.3,736.0 665.2,738.5 671.1,741.0 677.1,743.5 683.0,746.0 688.1,748.5 692.9,751.0 697.9,753.5 702.9,756.0 708.0,758.5 713.2,761.0 718.5,763.5 723.8,766.0 729.1,768.5 734.6,771.0 740.0,773.5 745.5,776.0 750.9,778.5 756.4,781.0 761.8,783.5 767.1,786.0 772.4,788.5 777.6,791.0 782.8,793.5 787.8,796.0 792.8,798.5 797.6,801.0 802.4,803.5 807.2,806.0 811.8,808.5 816.4,811.0 820.9,813.5 825.5,816.0 830.0,818.5 834.5,821.0 839.0,823.5 843.6,826.0 848.2,828.5 852.9,831.0 857.7,833.5 862.5,836.0 867.6,838.5 872.7,841.0 878.0,843.5 883.4,846.0 889.0,848.5 894.7,851.0 900.6,853.5 906.6,856.0 912.8,858.5 919.2,861.0 925.6,863.5 932.2,866.0 939.0,868.5 945.8,871.0 952.7,873.5 959.7,876.0 966.7,878.5 973.8,881.0 980.9,883.5 988.0,886.0 995.1,888.5 1002.1,891.0 1009.1,893.5 1016.1,896.0 1023.0,898.5 1029.8,901.0 1036.5,903.5 1043.2,906.0 1049.7,908.5 1049.7,908.5 1043.2,906.0 1036.5,903.5 1029.8,901.0 1021.0,898.5 1011.7,896.0 1002.0,893.5 991.9,891.0 981.4,888.5 970.4,886.0 959.1,883.5 947.6,881.0 935.8,878.5 923.9,876.0 912.0,873.5 900.2,871.0 888.9,868.5 881.1,866.0 873.6,863.5 866.4,861.0 859.5,858.5 852.9,856.0 846.7,853.5 840.9,851.0 835.4,848.5 830.4,846.0 825.7,843.5 821.3,841.0 817.3,838.5 813.6,836.0 810.2,833.5 807.0,831.0 807.0,828.5 807.6,826.0 808.2,823.5 808.7,821.0 808.9,818.5 808.9,816.0 808.4,813.5 807.5,811.0 806.1,808.5 804.2,806.0 801.8,803.5 797.6,801.0 792.8,798.5 787.8,796.0 782.8,793.5 777.6,791.0 772.4,788.5 767.1,786.0 761.8,783.5 756.4,781.0 750.9,778.5 745.5,776.0 740.0,773.5 734.6,771.0 729.1,768.5 723.8,766.0 718.5,763.5 713.2,761.0 708.0,758.5 702.9,756.0 697.9,753.5 692.9,751.0 688.1,748.5 683.0,746.0 677.1,743.5 671.1,741.0 665.2,738.5 659.3,736.0 653.4,733.5 647.4,731.0 641.5,728.5 635.6,726.0 629.6,723.5 623.7,721.0 617.8,718.5 611.8,716.0 605.9,713.5 600.0,711.0 594.0,708.5 588.1,706.0 582.2,703.5 576.3,701.0 570.3,698.5 564.4,696.0 557.8,693.5 550.4,691.0 542.9,688.5 535.6,686.0 528.5,683.5 521.5,681.0 514.8,678.5 508.3,676.0 502.0,673.5 496.0,671.0 490.2,668.5 484.6,666.0 479.2,663.5 473.9,661.0 468.7,658.5 463.5,656.0 458.2,653.5 452.9,651.0 447.5,648.5 442.0,646.0 436.2,643.5 430.3,641.0 424.2,638.5 418.0,636.0 411.7,633.5 405.3,631.0 398.9,628.5 392.5,626.0 386.2,623.5 380.1,621.0 374.0,618.5 368.1,616.0 362.4,613.5 356.7,611.0 351.1,608.5 345.4,606.0 339.7,603.5 333.8,601.0 327.7,598.5 321.3,596.0 314.6,593.5 307.0,591.0 296.4,588.5 284.0,586.0 270.0,583.5 258.8,581.0 250.0,578.5 241.9,576.0 234.9,573.5 229.1,571.0 224.4,568.5 220.8,566.0 218.1,563.5 215.8,561.0 215.5,558.5 216.3,556.0 215.2,553.5 212.5,551.0 208.4,548.5 203.3,546.0 197.7,543.5 192.2,541.0 186.8,538.5 181.6,536.0 176.6,533.5 171.7,531.0 166.6,528.5 161.1,526.0 155.2,523.5 148.7,521.0 141.9,518.5 135.0,516.0 128.2,513.5 122.1,511.0 116.6,508.5 111.7,506.0 107.2,503.5 101.8,501.0 95.9,498.5 89.9,496.0 84.0,493.5 78.1,491.0 71.9,488.5 65.8,486.0 59.6,483.5 52.7,481.0 43.7,478.5 31.3,476.0 24.3,473.5 20.5,471.0 20.0,468.5 16.3,466.0 9.8,463.5 3.7,461.0 -0.7,458.5 -6.7,456.0 -14.6,453.5 -18.0,451.0 -22.8,448.5 -28.7,446.0 -34.6,443.5 -41.2,441.0 -47.7,438.5 -53.0,436.0" fill="#cfd9ee" /><path d="M-20 712 C 28 700 62 722 84 744 C 100 760 132 756 150 780 C 176 814 214 812 232 842 C 246 866 276 876 290 905 L-20 905 Z" fill="#30364c" opacity="0.5" transform="translate(7 -5)" /><path d="M-20 712 C 28 700 62 722 84 744 C 100 760 132 756 150 780 C 176 814 214 812 232 842 C 246 866 276 876 290 905 L-20 905 Z" fill="#8d9bbf" transform="translate(3 -2)" /><path d="M-20 718 C 26 707 58 728 80 750 C 97 766 128 763 145 786 C 170 819 207 818 225 847 C 239 870 268 880 281 905 L-20 905 Z" fill="#b5c3e0" /><path d="M-20 772 C 24 758 58 784 84 818 C 100 838 140 846 150 905 L-20 905 Z" fill="#cfd9ee" /></g></>}
  <line x1="1162.8" y1="947.7" x2="-88.7" y2="420.7" stroke="#6a6e9a" strokeWidth="2.5" strokeLinecap="round" />
  <g opacity="0.7"><line x1="625.8" y1="985.5" x2="-78.6" y2="429.3" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /><line x1="46.6" y1="1285.0" x2="-88.9" y2="429.4" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /><line x1="157.8" y1="524.5" x2="-100.0" y2="541.7" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /><line x1="92.7" y1="497.1" x2="-100.0" y2="506.2" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /><line x1="42.8" y1="476.1" x2="-1040.6" y2="512.3" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /><line x1="2.4" y1="459.1" x2="-643.6" y2="473.8" stroke="#1f2142" strokeWidth="1.2" strokeLinecap="round" /></g>
  <path d="M685.9 458.8 Q704.5 467.2 723.0 458.9" fill="none" stroke="#c9b690" strokeWidth="1.7" strokeLinecap="round" />
  <path d="M115.2 473.0 Q91.6 487.3 68.1 476.6" fill="none" stroke="#c9b690" strokeWidth="2.1" strokeLinecap="round" />
  <path d="M674.4 644.2 Q615.9 683.1 557.4 651.4" fill="none" stroke="#c9b690" strokeWidth="6.3" strokeLinecap="round" />
  <ellipse cx="-12.4" cy="457.9" rx="6.0" ry="1.8" fill="#0e1028" opacity="0.6" />
  <rect x="-16.4" y="445.6" width="8.0" height="12.3" rx="1.4" fill="#3a3d5c" />
  <ellipse cx="-12.4" cy="445.6" rx="4.6" ry="1.6" fill="#5b5e80" />
  {snow && <><path d="M-16.7 445.6 Q-16.5 442.6 -12.4 442.6 Q-8.3 442.6 -8.1 445.6 Q-12.4 448.0 -16.7 445.6 Z" fill="#d3daee" /></>}
  <ellipse cx="26.2" cy="476.7" rx="9.0" ry="2.7" fill="#0e1028" opacity="0.6" />
  <rect x="20.2" y="458.3" width="12.0" height="18.3" rx="2.1" fill="#3a3d5c" />
  <ellipse cx="26.2" cy="458.3" rx="6.9" ry="2.4" fill="#5b5e80" />
  {snow && <><path d="M19.7 458.3 Q20.0 453.7 26.2 453.7 Q32.4 453.7 32.7 458.3 Q26.2 461.9 19.7 458.3 Z" fill="#d3daee" /></>}
  <ellipse cx="67.5" cy="496.7" rx="12.2" ry="3.7" fill="#0e1028" opacity="0.6" />
  <rect x="59.4" y="471.9" width="16.2" height="24.8" rx="2.8" fill="#3a3d5c" />
  <ellipse cx="67.5" cy="471.9" rx="9.3" ry="3.2" fill="#5b5e80" />
  {snow && <><path d="M58.8 471.9 Q59.1 465.8 67.5 465.8 Q75.9 465.8 76.2 471.9 Q67.5 476.7 58.8 471.9 Z" fill="#d3daee" /></>}
  <ellipse cx="154.0" cy="538.7" rx="18.9" ry="5.7" fill="#0e1028" opacity="0.6" />
  <rect x="141.4" y="500.3" width="25.1" height="38.4" rx="4.4" fill="#3a3d5c" />
  <ellipse cx="154.0" cy="500.3" rx="14.5" ry="5.0" fill="#5b5e80" />
  {snow && <><path d="M140.4 500.3 Q140.9 490.8 154.0 490.8 Q167.1 490.8 167.6 500.3 Q154.0 507.8 140.4 500.3 Z" fill="#d3daee" /></>}
  <ellipse cx="283.2" cy="601.5" rx="28.8" ry="8.6" fill="#0e1028" opacity="0.6" />
  <rect x="264.0" y="542.8" width="38.4" height="58.7" rx="6.7" fill="#3a3d5c" />
  <ellipse cx="283.2" cy="542.8" rx="22.1" ry="7.7" fill="#5b5e80" />
  {snow && <><path d="M262.4 542.8 Q263.3 528.2 283.2 528.2 Q303.1 528.2 304.0 542.8 Q283.2 554.3 262.4 542.8 Z" fill="#d3daee" /></>}
  <ellipse cx="538.2" cy="725.4" rx="48.5" ry="14.6" fill="#0e1028" opacity="0.6" />
  <rect x="505.9" y="626.6" width="64.7" height="98.8" rx="11.3" fill="#3a3d5c" />
  <ellipse cx="538.2" cy="626.6" rx="37.2" ry="12.9" fill="#5b5e80" />
  {snow && <><path d="M503.2 626.6 Q504.7 602.1 538.2 602.1 Q571.7 602.1 573.2 626.6 Q538.2 646.0 503.2 626.6 Z" fill="#d3daee" /></>}
  <ellipse cx="-67.6" cy="436.9" rx="31.1" ry="1.8" fill="url(#harbour-pool)" />
  <ellipse cx="-67.6" cy="436.9" rx="23.9" ry="1.2" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="-67.6" cy="399.1" r="23.9" fill="url(#harbour-lamp)" />
  <line x1="-67.6" y1="436.9" x2="-67.6" y2="399.1" stroke="#14152e" strokeWidth="1.6" strokeLinecap="round" />
  <rect x="-70.4" y="393.6" width="5.6" height="5.5" rx="0.8" fill="#ffd98a" />
  <polygon points="-71.8,393.6 -63.4,393.6 -67.6,390.3" fill="#14152e" />
  {snow && <><polygon points="-70.2,391.9 -65.0,391.9 -67.6,389.9" fill="#d3daee" /></>}
  <ellipse cx="-51.6" cy="448.8" rx="52.8" ry="5.2" fill="url(#harbour-pool)" />
  <ellipse cx="-51.6" cy="448.8" rx="40.6" ry="3.5" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="-51.6" cy="384.4" r="40.6" fill="url(#harbour-lamp)" />
  <line x1="-51.6" y1="448.8" x2="-51.6" y2="384.4" stroke="#14152e" strokeWidth="2.7" strokeLinecap="round" />
  <rect x="-54.2" y="444.8" width="5.1" height="5.1" rx="0.9" fill="#14152e" />
  <rect x="-53.7" y="435.9" width="4.2" height="1.5" rx="0.5" fill="#1b1d3c" />
  <rect x="-52.6" y="385.2" width="0.5" height="48.3" rx="0.3" fill="url(#harbour-postlight)" />
  <rect x="-54.2" y="384.1" width="5.1" height="1.4" rx="0.5" fill="#14152e" />
  <rect x="-56.4" y="375.1" width="9.5" height="9.3" rx="1.4" fill="#ffd98a" />
  <rect x="-53.5" y="376.6" width="3.8" height="6.3" rx="1.5" fill="#fff4cc" opacity="0.85" />
  <rect x="-56.4" y="375.1" width="9.5" height="9.3" rx="1.4" fill="none" stroke="#14152e" strokeWidth="0.4" />
  <line x1="-51.6" y1="375.1" x2="-51.6" y2="384.4" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.3" />
  <polygon points="-58.7,375.1 -44.5,375.1 -51.6,369.5" fill="#14152e" />
  <polygon points="-58.7,375.1 -51.6,375.1 -51.6,369.5" fill="#2a2d58" />
  <line x1="-57.9" y1="375.3" x2="-45.3" y2="375.3" stroke="#c99a52" strokeWidth="0.4" strokeLinecap="round" />
  <circle cx="-51.6" cy="369.2" r="0.6" fill="#14152e" />
  {snow && <><polygon points="-56.0,372.6 -47.2,372.6 -51.6,368.8" fill="#d3daee" /></>}
  <ellipse cx="-26.7" cy="467.3" rx="86.8" ry="14.2" fill="url(#harbour-pool)" />
  <ellipse cx="-26.7" cy="467.3" rx="66.8" ry="9.5" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="-26.7" cy="361.6" r="66.8" fill="url(#harbour-lamp)" />
  <line x1="-26.7" y1="467.3" x2="-26.7" y2="361.6" stroke="#14152e" strokeWidth="4.5" strokeLinecap="round" />
  <rect x="-31.0" y="460.6" width="8.5" height="8.5" rx="1.6" fill="#14152e" />
  <rect x="-30.2" y="446.2" width="7.0" height="2.5" rx="0.9" fill="#1b1d3c" />
  <rect x="-28.4" y="363.0" width="0.9" height="79.3" rx="0.5" fill="url(#harbour-postlight)" />
  <rect x="-31.0" y="361.2" width="8.5" height="2.2" rx="0.9" fill="#14152e" />
  <rect x="-34.5" y="346.3" width="15.6" height="15.3" rx="2.3" fill="#ffd98a" />
  <rect x="-29.8" y="348.7" width="6.2" height="10.4" rx="2.5" fill="#fff4cc" opacity="0.85" />
  <rect x="-34.5" y="346.3" width="15.6" height="15.3" rx="2.3" fill="none" stroke="#14152e" strokeWidth="0.7" />
  <line x1="-26.7" y1="346.3" x2="-26.7" y2="361.6" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.5" />
  <polygon points="-38.4,346.3 -15.0,346.3 -26.7,337.1" fill="#14152e" />
  <polygon points="-38.4,346.3 -26.7,346.3 -26.7,337.1" fill="#2a2d58" />
  <line x1="-37.0" y1="346.7" x2="-16.4" y2="346.7" stroke="#c99a52" strokeWidth="0.6" strokeLinecap="round" />
  <circle cx="-26.7" cy="336.7" r="1.1" fill="#14152e" />
  {snow && <><polygon points="-34.0,342.4 -19.4,342.4 -26.7,336.0" fill="#d3daee" /></>}
  <ellipse cx="10.3" cy="494.8" rx="137.3" ry="35.5" fill="url(#harbour-pool)" />
  <ellipse cx="10.3" cy="494.8" rx="105.6" ry="23.7" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="10.3" cy="327.6" r="105.6" fill="url(#harbour-lamp)" />
  <line x1="10.3" y1="494.8" x2="10.3" y2="327.6" stroke="#14152e" strokeWidth="7.0" strokeLinecap="round" />
  <rect x="3.7" y="484.3" width="13.3" height="13.3" rx="2.4" fill="#14152e" />
  <rect x="4.8" y="461.4" width="10.9" height="3.9" rx="1.4" fill="#1b1d3c" />
  <rect x="7.7" y="329.7" width="1.4" height="125.4" rx="0.7" fill="url(#harbour-postlight)" />
  <rect x="3.7" y="326.9" width="13.3" height="3.5" rx="1.4" fill="#14152e" />
  <rect x="-2.1" y="303.4" width="24.6" height="24.2" rx="3.7" fill="#ffd98a" />
  <rect x="5.3" y="307.3" width="9.8" height="16.5" rx="3.9" fill="#fff4cc" opacity="0.85" />
  <rect x="-2.1" y="303.4" width="24.6" height="24.2" rx="3.7" fill="none" stroke="#14152e" strokeWidth="1.1" />
  <line x1="10.3" y1="303.4" x2="10.3" y2="327.6" stroke="#14152e" strokeOpacity="0.55" strokeWidth="0.7" />
  <polygon points="-8.2,303.4 28.7,303.4 10.3,288.9" fill="#14152e" />
  <polygon points="-8.2,303.4 10.3,303.4 10.3,288.9" fill="#2a2d58" />
  <line x1="-6.1" y1="304.0" x2="26.6" y2="304.0" stroke="#c99a52" strokeWidth="1.0" strokeLinecap="round" />
  <circle cx="10.3" cy="288.2" r="1.7" fill="#14152e" />
  {snow && <><polygon points="-1.2,297.5 21.7,297.5 10.3,287.2" fill="#d3daee" /></>}
  <ellipse cx="72.3" cy="540.9" rx="221.9" ry="93.0" fill="url(#harbour-pool)" />
  <ellipse cx="72.3" cy="540.9" rx="170.7" ry="62.0" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="72.3" cy="270.7" r="170.7" fill="url(#harbour-lamp)" />
  <line x1="72.3" y1="540.9" x2="72.3" y2="270.7" stroke="#14152e" strokeWidth="11.4" strokeLinecap="round" />
  <rect x="61.5" y="523.8" width="21.7" height="21.7" rx="4.0" fill="#14152e" />
  <rect x="63.4" y="486.9" width="17.8" height="6.3" rx="2.3" fill="#1b1d3c" />
  <rect x="68.1" y="274.1" width="2.3" height="202.6" rx="1.1" fill="url(#harbour-postlight)" />
  <rect x="61.5" y="269.6" width="21.7" height="5.7" rx="2.3" fill="#14152e" />
  <rect x="52.4" y="231.6" width="39.8" height="39.1" rx="6.0" fill="#ffd98a" />
  <rect x="64.3" y="237.9" width="15.9" height="26.6" rx="6.4" fill="#fff4cc" opacity="0.85" />
  <rect x="52.4" y="231.6" width="39.8" height="39.1" rx="6.0" fill="none" stroke="#14152e" strokeWidth="1.8" />
  <line x1="72.3" y1="231.6" x2="72.3" y2="270.7" stroke="#14152e" strokeOpacity="0.55" strokeWidth="1.1" />
  <polygon points="42.4,231.6 102.2,231.6 72.3,208.1" fill="#14152e" />
  <polygon points="42.4,231.6 72.3,231.6 72.3,208.1" fill="#2a2d58" />
  <line x1="45.8" y1="232.5" x2="98.8" y2="232.5" stroke="#c99a52" strokeWidth="1.6" strokeLinecap="round" />
  <circle cx="72.3" cy="207.0" r="2.7" fill="#14152e" />
  {snow && <><polygon points="53.8,222.3 90.8,222.3 72.3,205.3" fill="#d3daee" /></>}
  <ellipse cx="216.4" cy="648.0" rx="418.5" ry="241.4" fill="url(#harbour-pool)" />
  <ellipse cx="216.4" cy="648.0" rx="321.9" ry="160.9" fill="url(#harbour-lamp)" />
  <circle className="harbour-halo" cx="216.4" cy="138.4" r="321.9" fill="url(#harbour-lamp)" />
  <line x1="216.4" y1="648.0" x2="216.4" y2="138.4" stroke="#14152e" strokeWidth="21.5" strokeLinecap="round" />
  <rect x="196.0" y="615.8" width="40.9" height="40.9" rx="7.5" fill="#14152e" />
  <rect x="199.6" y="546.1" width="33.5" height="11.8" rx="4.3" fill="#1b1d3c" />
  <rect x="208.4" y="144.8" width="4.3" height="382.2" rx="2.1" fill="url(#harbour-postlight)" />
  <rect x="196.0" y="136.2" width="40.9" height="10.8" rx="4.3" fill="#14152e" />
  <rect x="178.9" y="64.6" width="75.1" height="73.8" rx="11.3" fill="#ffd98a" />
  <rect x="201.4" y="76.4" width="30.0" height="50.2" rx="12.0" fill="#fff4cc" opacity="0.85" />
  <rect x="178.9" y="64.6" width="75.1" height="73.8" rx="11.3" fill="none" stroke="#14152e" strokeWidth="3.4" />
  <line x1="216.4" y1="64.6" x2="216.4" y2="138.4" stroke="#14152e" strokeOpacity="0.55" strokeWidth="2.1" />
  <polygon points="160.1,64.6 272.7,64.6 216.4,20.4" fill="#14152e" />
  <polygon points="160.1,64.6 216.4,64.6 216.4,20.4" fill="#2a2d58" />
  <line x1="166.5" y1="66.3" x2="266.2" y2="66.3" stroke="#c99a52" strokeWidth="3.0" strokeLinecap="round" />
  <circle cx="216.4" cy="18.2" r="5.2" fill="#14152e" />
  {snow && <><polygon points="181.5,47.4 251.3,47.4 216.4,15.1" fill="#d3daee" /></>}
  {children}
</svg>
  );
}
