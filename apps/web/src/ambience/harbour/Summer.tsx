/** The Harbour in Summer: a blue-hour sky with a peach glow at the horizon, turquoise water, a string of warm bulbs from lamp to lamp, three more boats along the far quay (a sailing boat, a motorboat under a canopy, a fishing boat), fish jumping, an outboard motor on our boat, fireflies with a halo, trees in green and olive, three gulls crossing the sky now and then.
 *  Generated from the canvas board "Harbour, Summer" (SeasonHarbourSummer3.dc.html), the gulls from SeasonHarbourSummer4.dc.html; its own motion is the classes in summer.css. */
import Harbour, { VEIL } from "./Harbour";
import "./summer.css";

export default function SummerHarbour() {
  return (
    <Harbour
      sky={
        <linearGradient id="harbour-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16246a" /><stop offset="0.42" stopColor="#3350a2" /><stop offset="0.72" stopColor="#7a6fae" /><stop offset="0.9" stopColor="#d08a86" /><stop offset="1" stopColor="#e39d68" /></linearGradient>
      }
      sea={
        <linearGradient id="harbour-sea" x1="0" y1="420" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#b98a8e" /><stop offset="0.1" stopColor="#3f7896" /><stop offset="0.4" stopColor="#1f4a74" /><stop offset="1" stopColor="#0c1c3e" /></linearGradient>
      }
      clouds={
        <><defs><radialGradient id="harbour-summer-dusk" cx="0.12" cy="1" r="0.75" gradientTransform="translate(0 0.3) scale(1 0.7)"><stop offset="0" stopColor="#e39d68" stopOpacity="0.85" /><stop offset="0.5" stopColor="#df9478" stopOpacity="0.38" /><stop offset="1" stopColor="#e88f86" stopOpacity="0" /></radialGradient></defs><rect id="harbour-summer-dusk-glow" width="1440" height="440" fill="url(#harbour-summer-dusk)" />{VEIL}<g className="harbour-summer-gulls"><path className="harbour-summer-gull" d="M700 112 q 7 -7 14 0 q 7 -7 14 0" fill="none" stroke="#d6cfe8" strokeWidth="2.6" strokeLinecap="round" /><path className="harbour-summer-gull" d="M648 132 q 5.6 -5.6 11.2 0 q 5.6 -5.6 11.2 0" fill="none" stroke="#d6cfe8" strokeWidth="2.6" strokeLinecap="round" /><path className="harbour-summer-gull" d="M608 98 q 4.9 -4.9 9.8 0 q 4.9 -4.9 9.8 0" fill="none" stroke="#d6cfe8" strokeWidth="2.6" strokeLinecap="round" /></g></>
      }
      aboard={
        <><g id="harbour-motor"><line x1="807" y1="640" x2="814" y2="762" stroke="#232634" strokeWidth="11" strokeLinecap="round" /><path d="M803 744 L826 740 L828 748 L805 752 Z" fill="#232634" /><path d="M808 758 L822 770 L812 774 Z" fill="#1b1e2a" /><rect x="787" y="627" width="34" height="13" rx="3" fill="#1b2038" transform="rotate(-12.7 804 633)" /><g transform="rotate(-12.7 803 606)"><rect x="780" y="574" width="48" height="60" rx="13" fill="#2f3f5c" /><rect x="780" y="574" width="48" height="22" rx="11" fill="#4a5f86" /><rect x="784" y="604" width="40" height="5" rx="2" fill="#d9d2bd" /></g><line x1="790" y1="612" x2="732" y2="598" stroke="#1b2038" strokeWidth="5" strokeLinecap="round" /><line x1="746" y1="601" x2="732" y2="598" stroke="#3a3d5c" strokeWidth="8" strokeLinecap="round" /></g></>
      }
      trees={
        <>
        <g id="harbour-summer-lightrefl">
        <rect x="432.1" y="478.1" width="8.8" height="0.8" rx="0.4" fill="#ffd07a" fillOpacity="0.73" />
        <rect x="427.1" y="486.4" width="12.0" height="0.8" rx="0.4" fill="#ffd07a" fillOpacity="0.30" />
        <rect x="446.2" y="480.0" width="10.1" height="0.9" rx="0.4" fill="#ffd07a" fillOpacity="0.52" />
        <rect x="450.6" y="483.4" width="8.8" height="0.9" rx="0.4" fill="#ffd07a" fillOpacity="0.42" />
        <rect x="447.6" y="488.8" width="10.3" height="0.9" rx="0.4" fill="#ffd07a" fillOpacity="0.31" />
        <rect x="459.6" y="481.9" width="11.3" height="0.9" rx="0.5" fill="#ffd07a" fillOpacity="0.62" />
        <rect x="459.4" y="486.7" width="8.7" height="0.9" rx="0.5" fill="#ffd07a" fillOpacity="0.58" />
        <rect x="476.2" y="483.8" width="9.4" height="0.9" rx="0.5" fill="#ffd07a" fillOpacity="0.46" />
        <rect x="479.5" y="487.6" width="9.9" height="0.9" rx="0.5" fill="#ffd07a" fillOpacity="0.49" />
        <rect x="498.5" y="485.7" width="9.8" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.73" />
        <rect x="495.1" y="489.5" width="9.2" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.35" />
        <rect x="510.9" y="487.8" width="11.6" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.57" />
        <rect x="512.2" y="491.7" width="11.7" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.55" />
        <rect x="534.1" y="490.2" width="10.4" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.56" />
        <rect x="535.2" y="495.6" width="13.9" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.51" />
        <rect x="544.4" y="500.9" width="8.6" height="1.0" rx="0.5" fill="#ffd07a" fillOpacity="0.30" />
        <rect x="556.8" y="492.6" width="14.8" height="1.1" rx="0.5" fill="#ffd07a" fillOpacity="0.54" />
        <rect x="563.0" y="498.4" width="10.6" height="1.1" rx="0.5" fill="#ffd07a" fillOpacity="0.42" />
        <rect x="581.6" y="494.9" width="13.0" height="1.1" rx="0.5" fill="#ffd07a" fillOpacity="0.64" />
        <rect x="582.7" y="499.8" width="11.9" height="1.1" rx="0.5" fill="#ffd07a" fillOpacity="0.52" />
        <rect x="573.7" y="503.6" width="13.9" height="1.1" rx="0.5" fill="#ffd07a" fillOpacity="0.37" />
        <rect x="602.1" y="497.3" width="10.6" height="1.1" rx="0.6" fill="#ffd07a" fillOpacity="0.55" />
        <rect x="599.9" y="502.4" width="11.5" height="1.1" rx="0.6" fill="#ffd07a" fillOpacity="0.49" />
        <rect x="600.9" y="509.0" width="11.0" height="1.1" rx="0.6" fill="#ffd07a" fillOpacity="0.26" />
        <rect x="620.2" y="499.7" width="11.4" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.52" />
        <rect x="623.4" y="505.6" width="10.5" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.37" />
        <rect x="644.9" y="502.1" width="16.9" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.69" />
        <rect x="637.0" y="508.2" width="17.0" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.40" />
        <rect x="641.1" y="514.5" width="13.8" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.26" />
        <rect x="671.1" y="504.4" width="12.2" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.71" />
        <rect x="670.8" y="509.4" width="12.4" height="1.2" rx="0.6" fill="#ffd07a" fillOpacity="0.50" />
        <rect x="692.0" y="507.3" width="13.5" height="1.3" rx="0.6" fill="#ffd07a" fillOpacity="0.59" />
        <rect x="687.9" y="513.5" width="15.3" height="1.3" rx="0.6" fill="#ffd07a" fillOpacity="0.36" />
        <rect x="715.7" y="510.6" width="11.6" height="1.3" rx="0.7" fill="#ffd07a" fillOpacity="0.71" />
        <rect x="718.3" y="517.9" width="19.0" height="1.3" rx="0.7" fill="#ffd07a" fillOpacity="0.57" />
        <rect x="726.2" y="524.6" width="12.2" height="1.3" rx="0.7" fill="#ffd07a" fillOpacity="0.36" />
        <rect x="757.2" y="514.0" width="15.6" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.71" />
        <rect x="743.5" y="519.9" width="19.5" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.36" />
        <rect x="750.2" y="525.6" width="18.0" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.40" />
        <rect x="773.4" y="517.3" width="16.5" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.50" />
        <rect x="785.0" y="524.1" width="13.9" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.45" />
        <rect x="781.2" y="530.0" width="19.9" height="1.4" rx="0.7" fill="#ffd07a" fillOpacity="0.29" />
        <rect x="802.8" y="520.7" width="19.4" height="1.5" rx="0.7" fill="#ffd07a" fillOpacity="0.49" />
        <rect x="803.4" y="527.0" width="20.1" height="1.5" rx="0.7" fill="#ffd07a" fillOpacity="0.42" />
        <rect x="803.5" y="536.6" width="20.1" height="1.5" rx="0.7" fill="#ffd07a" fillOpacity="0.33" />
        <rect x="839.9" y="524.0" width="12.3" height="1.5" rx="0.8" fill="#ffd07a" fillOpacity="0.61" />
        <rect x="841.5" y="531.9" width="16.1" height="1.5" rx="0.8" fill="#ffd07a" fillOpacity="0.35" />
        <rect x="837.5" y="536.5" width="12.4" height="1.5" rx="0.8" fill="#ffd07a" fillOpacity="0.26" />
        <rect x="862.5" y="527.4" width="21.1" height="1.6" rx="0.8" fill="#ffd07a" fillOpacity="0.54" />
        <rect x="869.9" y="535.2" width="15.5" height="1.6" rx="0.8" fill="#ffd07a" fillOpacity="0.49" />
        <rect x="911.6" y="530.7" width="15.4" height="1.6" rx="0.8" fill="#ffd07a" fillOpacity="0.49" />
        <rect x="908.3" y="539.1" width="12.6" height="1.6" rx="0.8" fill="#ffd07a" fillOpacity="0.48" />
        <rect x="903.3" y="546.8" width="13.0" height="1.6" rx="0.8" fill="#ffd07a" fillOpacity="0.34" />
        <rect x="935.7" y="534.7" width="20.0" height="1.7" rx="0.8" fill="#ffd07a" fillOpacity="0.60" />
        <rect x="935.0" y="543.2" width="20.9" height="1.7" rx="0.8" fill="#ffd07a" fillOpacity="0.46" />
        <rect x="976.9" y="539.4" width="16.1" height="1.7" rx="0.9" fill="#ffd07a" fillOpacity="0.69" />
        <rect x="974.2" y="546.3" width="16.2" height="1.7" rx="0.9" fill="#ffd07a" fillOpacity="0.43" />
        <rect x="1027.9" y="544.1" width="15.6" height="1.8" rx="0.9" fill="#ffd07a" fillOpacity="0.67" />
        <rect x="1020.3" y="552.3" width="24.3" height="1.8" rx="0.9" fill="#ffd07a" fillOpacity="0.38" />
        <rect x="1023.6" y="563.1" width="17.9" height="1.8" rx="0.9" fill="#ffd07a" fillOpacity="0.37" />
        <rect x="1071.9" y="548.8" width="16.4" height="1.9" rx="0.9" fill="#ffd07a" fillOpacity="0.48" />
        <rect x="1074.4" y="556.7" width="15.9" height="1.9" rx="0.9" fill="#ffd07a" fillOpacity="0.36" />
        <rect x="1053.9" y="568.7" width="25.2" height="1.9" rx="0.9" fill="#ffd07a" fillOpacity="0.37" />
        <rect x="1112.0" y="553.5" width="22.7" height="1.9" rx="1.0" fill="#ffd07a" fillOpacity="0.68" />
        <rect x="1110.6" y="561.4" width="21.8" height="1.9" rx="1.0" fill="#ffd07a" fillOpacity="0.53" />
        <rect x="1093.7" y="570.7" width="27.3" height="1.9" rx="1.0" fill="#ffd07a" fillOpacity="0.35" />
        <rect x="1142.7" y="558.2" width="18.9" height="2.0" rx="1.0" fill="#ffd07a" fillOpacity="0.63" />
        <rect x="1144.0" y="567.2" width="25.8" height="2.0" rx="1.0" fill="#ffd07a" fillOpacity="0.44" />
        <rect x="1200.6" y="562.9" width="23.9" height="2.1" rx="1.0" fill="#ffd07a" fillOpacity="0.52" />
        <rect x="1195.2" y="574.3" width="29.1" height="2.1" rx="1.0" fill="#ffd07a" fillOpacity="0.45" />
        <rect x="1191.6" y="585.5" width="24.1" height="2.1" rx="1.0" fill="#ffd07a" fillOpacity="0.37" />
        <rect x="1240.8" y="567.5" width="26.0" height="2.2" rx="1.1" fill="#ffd07a" fillOpacity="0.48" />
        <rect x="1240.5" y="577.8" width="27.5" height="2.2" rx="1.1" fill="#ffd07a" fillOpacity="0.45" />
        <rect x="1291.8" y="573.2" width="19.4" height="2.2" rx="1.1" fill="#ffd07a" fillOpacity="0.60" />
        <rect x="1288.3" y="583.9" width="31.3" height="2.2" rx="1.1" fill="#ffd07a" fillOpacity="0.53" />
        <rect x="1343.2" y="579.7" width="27.4" height="2.3" rx="1.2" fill="#ffd07a" fillOpacity="0.72" />
        <rect x="1337.2" y="591.9" width="22.9" height="2.3" rx="1.2" fill="#ffd07a" fillOpacity="0.40" />
        <rect x="1334.4" y="601.6" width="27.0" height="2.3" rx="1.2" fill="#ffd07a" fillOpacity="0.40" />
        <rect x="1396.1" y="586.3" width="34.9" height="2.4" rx="1.2" fill="#ffd07a" fillOpacity="0.59" />
        <rect x="1406.6" y="598.0" width="32.4" height="2.4" rx="1.2" fill="#ffd07a" fillOpacity="0.46" />
        <rect x="1408.4" y="608.4" width="30.5" height="2.4" rx="1.2" fill="#ffd07a" fillOpacity="0.38" />
        </g>
        <g id="harbour-summer-lights">
        <path d="M434.3 357.1 L437.3 357.1 L440.2 357.0 L443.1 356.8 L446.0 356.5 L448.9 356.1 L451.9 355.7 L454.8 355.2 L457.7 354.6 L460.6 354.0 L463.5 353.3 L466.4 352.5 L469.4 351.6 L472.3 350.7 L475.2 349.7 L478.1 348.6 L481.0 347.5 L483.9 346.2 L486.9 344.9 L489.8 343.6 L492.7 342.1 L495.6 340.6 L498.5 339.0 L501.5 337.4 L504.4 335.6 L507.3 333.8 L510.2 331.9 L513.1 330.0 L516.0 328.0 L519.0 325.9 L521.9 323.7 L525.5 325.3 L529.2 326.9 L532.8 328.3 L536.5 329.7 L540.1 330.9 L543.8 332.1 L547.4 333.2 L551.1 334.1 L554.7 335.0 L558.4 335.8 L562.0 336.5 L565.7 337.1 L569.4 337.6 L573.0 338.0 L576.7 338.4 L580.3 338.6 L584.0 338.7 L587.6 338.8 L591.3 338.7 L594.9 338.6 L598.6 338.3 L602.2 338.0 L605.9 337.5 L609.5 337.0 L613.2 336.4 L616.8 335.7 L620.5 334.9 L624.1 334.0 L627.8 333.0 L631.4 331.9 L635.1 330.7 L638.7 329.4 L642.4 328.0 L646.0 326.6 L649.7 325.0 L653.3 323.3 L657.0 321.6 L660.6 319.8 L664.3 317.8 L667.9 315.8 L671.6 313.7 L675.2 311.4 L678.9 309.1 L682.6 306.7 L686.2 304.2 L689.9 301.6 L693.5 298.9 L697.2 296.1 L702.3 298.2 L707.4 300.2 L712.6 302.0 L717.7 303.7 L722.9 305.3 L728.0 306.7 L733.1 308.1 L738.3 309.3 L743.4 310.4 L748.6 311.3 L753.7 312.2 L758.9 312.9 L764.0 313.5 L769.1 314.0 L774.3 314.3 L779.4 314.6 L784.6 314.7 L789.7 314.7 L794.8 314.5 L800.0 314.3 L805.1 313.9 L810.3 313.4 L815.4 312.8 L820.5 312.0 L825.7 311.1 L830.8 310.2 L836.0 309.0 L841.1 307.8 L846.2 306.4 L851.4 305.0 L856.5 303.4 L861.7 301.6 L866.8 299.8 L871.9 297.8 L877.1 295.7 L882.2 293.5 L887.4 291.1 L892.5 288.7 L897.7 286.1 L902.8 283.4 L907.9 280.6 L913.1 277.6 L918.2 274.5 L923.4 271.3 L928.5 268.0 L933.6 264.6 L938.8 261.0 L943.9 257.3 L951.1 260.0 L958.3 262.5 L965.5 264.9 L972.7 267.1 L979.9 269.1 L987.2 271.0 L994.4 272.7 L1001.6 274.2 L1008.8 275.6 L1016.0 276.8 L1023.2 277.9 L1030.4 278.8 L1037.6 279.5 L1044.8 280.1 L1052.0 280.5 L1059.2 280.7 L1066.4 280.8 L1073.6 280.7 L1080.8 280.5 L1088.0 280.1 L1095.2 279.5 L1102.4 278.8 L1109.7 277.9 L1116.9 276.9 L1124.1 275.7 L1131.3 274.3 L1138.5 272.7 L1145.7 271.0 L1152.9 269.2 L1160.1 267.1 L1167.3 264.9 L1174.5 262.6 L1181.7 260.1 L1188.9 257.4 L1196.1 254.6 L1203.3 251.6 L1210.5 248.4 L1217.7 245.1 L1224.9 241.6 L1232.2 237.9 L1239.4 234.1 L1246.6 230.1 L1253.8 226.0 L1261.0 221.7 L1268.2 217.2 L1275.4 212.6 L1282.6 207.8 L1289.8 202.9 L1299.9 206.4 L1310.0 209.7 L1320.0 212.8 L1330.1 215.7 L1340.2 218.3 L1350.3 220.8 L1360.4 223.0 L1370.5 225.0 L1380.5 226.8 L1390.6 228.4 L1400.7 229.7 L1410.8 230.8 L1420.9 231.8 L1431.0 232.4 L1441.0 232.9 L1451.1 233.2 L1461.2 233.2" fill="none" stroke="#15162e" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="443.1" cy="358.2" r="4.5" fill="#ffc86a" opacity="0.16" />
        <circle cx="443.1" cy="358.2" r="1.4" fill="#ffdf9a" />
        <circle cx="460.6" cy="355.5" r="4.7" fill="#ffc86a" opacity="0.16" />
        <circle cx="460.6" cy="355.5" r="1.5" fill="#ffdf9a" />
        <circle cx="478.1" cy="350.1" r="4.8" fill="#ffc86a" opacity="0.16" />
        <circle cx="478.1" cy="350.1" r="1.5" fill="#ffdf9a" />
        <circle cx="495.6" cy="342.2" r="5.0" fill="#ffc86a" opacity="0.16" />
        <circle cx="495.6" cy="342.2" r="1.5" fill="#ffdf9a" />
        <circle cx="513.1" cy="331.6" r="5.1" fill="#ffc86a" opacity="0.16" />
        <circle cx="513.1" cy="331.6" r="1.6" fill="#ffdf9a" />
        <circle cx="532.8" cy="330.0" r="5.3" fill="#ffc86a" opacity="0.16" />
        <circle cx="532.8" cy="330.0" r="1.6" fill="#ffdf9a" />
        <circle cx="554.7" cy="336.7" r="5.5" fill="#ffc86a" opacity="0.16" />
        <circle cx="554.7" cy="336.7" r="1.7" fill="#ffdf9a" />
        <circle cx="576.7" cy="340.1" r="5.6" fill="#ffc86a" opacity="0.16" />
        <circle cx="576.7" cy="340.1" r="1.8" fill="#ffdf9a" />
        <circle cx="598.6" cy="340.1" r="5.8" fill="#ffc86a" opacity="0.16" />
        <circle cx="598.6" cy="340.1" r="1.8" fill="#ffdf9a" />
        <circle cx="620.5" cy="336.7" r="6.0" fill="#ffc86a" opacity="0.16" />
        <circle cx="620.5" cy="336.7" r="1.9" fill="#ffdf9a" />
        <circle cx="642.4" cy="330.0" r="6.2" fill="#ffc86a" opacity="0.16" />
        <circle cx="642.4" cy="330.0" r="1.9" fill="#ffdf9a" />
        <circle cx="664.3" cy="319.8" r="6.4" fill="#ffc86a" opacity="0.16" />
        <circle cx="664.3" cy="319.8" r="2.0" fill="#ffdf9a" />
        <circle cx="686.2" cy="306.3" r="6.6" fill="#ffc86a" opacity="0.16" />
        <circle cx="686.2" cy="306.3" r="2.1" fill="#ffdf9a" />
        <circle cx="712.6" cy="304.1" r="6.8" fill="#ffc86a" opacity="0.16" />
        <circle cx="712.6" cy="304.1" r="2.1" fill="#ffdf9a" />
        <circle cx="743.4" cy="312.6" r="7.0" fill="#ffc86a" opacity="0.16" />
        <circle cx="743.4" cy="312.6" r="2.2" fill="#ffdf9a" />
        <circle cx="774.3" cy="316.6" r="7.3" fill="#ffc86a" opacity="0.16" />
        <circle cx="774.3" cy="316.6" r="2.3" fill="#ffdf9a" />
        <circle cx="805.1" cy="316.3" r="7.6" fill="#ffc86a" opacity="0.16" />
        <circle cx="805.1" cy="316.3" r="2.4" fill="#ffdf9a" />
        <circle cx="836.0" cy="311.5" r="7.8" fill="#ffc86a" opacity="0.16" />
        <circle cx="836.0" cy="311.5" r="2.4" fill="#ffdf9a" />
        <circle cx="866.8" cy="302.3" r="8.1" fill="#ffc86a" opacity="0.16" />
        <circle cx="866.8" cy="302.3" r="2.5" fill="#ffdf9a" />
        <circle cx="897.7" cy="288.7" r="8.4" fill="#ffc86a" opacity="0.16" />
        <circle cx="897.7" cy="288.7" r="2.6" fill="#ffdf9a" />
        <circle cx="928.5" cy="270.7" r="8.6" fill="#ffc86a" opacity="0.16" />
        <circle cx="928.5" cy="270.7" r="2.7" fill="#ffdf9a" />
        <circle cx="965.5" cy="267.7" r="8.9" fill="#ffc86a" opacity="0.16" />
        <circle cx="965.5" cy="267.7" r="2.8" fill="#ffdf9a" />
        <circle cx="1008.8" cy="278.5" r="9.3" fill="#ffc86a" opacity="0.16" />
        <circle cx="1008.8" cy="278.5" r="2.9" fill="#ffdf9a" />
        <circle cx="1052.0" cy="283.5" r="9.7" fill="#ffc86a" opacity="0.16" />
        <circle cx="1052.0" cy="283.5" r="3.0" fill="#ffdf9a" />
        <circle cx="1095.2" cy="282.7" r="10.0" fill="#ffc86a" opacity="0.16" />
        <circle cx="1095.2" cy="282.7" r="3.1" fill="#ffdf9a" />
        <circle cx="1138.5" cy="276.0" r="10.4" fill="#ffc86a" opacity="0.16" />
        <circle cx="1138.5" cy="276.0" r="3.2" fill="#ffdf9a" />
        <circle cx="1181.7" cy="263.4" r="10.8" fill="#ffc86a" opacity="0.16" />
        <circle cx="1181.7" cy="263.4" r="3.4" fill="#ffdf9a" />
        <circle cx="1224.9" cy="245.1" r="11.1" fill="#ffc86a" opacity="0.16" />
        <circle cx="1224.9" cy="245.1" r="3.5" fill="#ffdf9a" />
        <circle cx="1268.2" cy="220.8" r="11.5" fill="#ffc86a" opacity="0.16" />
        <circle cx="1268.2" cy="220.8" r="3.6" fill="#ffdf9a" />
        <circle cx="1320.0" cy="216.5" r="11.9" fill="#ffc86a" opacity="0.16" />
        <circle cx="1320.0" cy="216.5" r="3.7" fill="#ffdf9a" />
        <circle cx="1380.5" cy="230.7" r="12.4" fill="#ffc86a" opacity="0.16" />
        <circle cx="1380.5" cy="230.7" r="3.9" fill="#ffdf9a" />
        <circle cx="1441.0" cy="237.0" r="12.9" fill="#ffc86a" opacity="0.16" />
        <circle cx="1441.0" cy="237.0" r="4.0" fill="#ffdf9a" />
        </g>
        <g id="harbour-trees">
        <ellipse cx="219.0" cy="440.7" rx="11.1" ry="2.0" fill="#060818" opacity="0.35" />
        <path d="M217.3 440.5 L218.0 425.9 L220.0 425.9 L220.7 440.5 Z" fill="#2a1b2a" />
        <path d="M219.0 426.7 Q 213.5 420.2 206.8 415.2" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 216.7 418.5 213.8 411.9" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 221.2 418.3 223.8 411.5" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 224.7 419.8 231.6 414.4" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="219.0" cy="407.2" r="13.9" fill="#3d6e4c" />
        <circle cx="209.4" cy="412.8" r="10.4" fill="#487a54" />
        <circle cx="229.4" cy="411.7" r="10.9" fill="#345f44" />
        <circle cx="214.9" cy="399.8" r="9.2" fill="#568a60" />
        <circle cx="224.9" cy="401.3" r="8.7" fill="#3d6e4c" />
        <circle cx="204.2" cy="406.3" r="6.7" fill="#487a54" />
        <circle cx="234.5" cy="405.4" r="6.3" fill="#345f44" />
        <path d="M219.0 426.7 Q 212.7 417.2 205.0 409.3" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M219.0 426.7 Q 216.3 415.6 213.0 405.9" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M219.0 426.7 Q 221.5 415.4 224.5 405.6" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M219.0 426.7 Q 225.5 416.8 233.5 408.5" fill="none" stroke="#2a1b2a" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="229.2" cy="412.3" r="2.6" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="211.9" cy="407.0" r="2.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="227.4" cy="402.6" r="2.6" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="221.5" cy="415.4" r="2.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="212.5" cy="412.2" r="2.9" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="211.6" cy="415.5" r="3.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="228.2" cy="415.3" r="2.4" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="225.8" cy="415.2" r="3.0" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="218.2" cy="398.3" r="2.6" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="222.3" cy="415.5" r="3.5" fill="#6fa07a" fillOpacity="0.5" />
        <ellipse cx="318.0" cy="447.5" rx="14.7" ry="2.7" fill="#060818" opacity="0.35" />
        <path d="M315.8 447.2 L316.7 427.9 L319.3 427.9 L320.2 447.2 Z" fill="#2a1b2a" />
        <path d="M318.0 428.9 Q 310.7 420.3 301.8 413.7" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 314.9 418.1 311.1 409.2" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 320.9 417.8 324.4 408.8" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 325.5 419.8 334.7 412.7" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="318.0" cy="403.1" r="18.4" fill="#487a54" />
        <circle cx="305.3" cy="410.5" r="13.7" fill="#345f44" />
        <circle cx="331.7" cy="409.0" r="14.5" fill="#568a60" />
        <circle cx="312.6" cy="393.3" r="12.2" fill="#3d6e4c" />
        <circle cx="325.8" cy="395.3" r="11.5" fill="#487a54" />
        <circle cx="298.4" cy="401.9" r="8.8" fill="#345f44" />
        <circle cx="338.6" cy="400.7" r="8.3" fill="#568a60" />
        <path d="M318.0 428.9 Q 309.6 416.4 299.4 405.8" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M318.0 428.9 Q 314.4 414.1 310.1 401.4" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M318.0 428.9 Q 321.3 413.9 325.3 400.9" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M318.0 428.9 Q 326.6 415.9 337.2 404.8" fill="none" stroke="#2a1b2a" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="303.7" cy="412.3" r="4.1" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="308.4" cy="402.4" r="3.4" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="323.9" cy="410.6" r="2.7" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="299.5" cy="412.0" r="3.4" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="328.3" cy="388.5" r="3.4" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="326.7" cy="394.9" r="4.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="333.7" cy="389.3" r="2.5" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="319.6" cy="414.9" r="3.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="306.9" cy="400.3" r="2.5" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="307.1" cy="400.8" r="3.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="307.5" cy="394.9" r="2.9" fill="#6fa07a" fillOpacity="0.5" />
        <ellipse cx="442.0" cy="455.7" rx="19.2" ry="3.5" fill="#060818" opacity="0.35" />
        <path d="M439.1 455.4 L440.2 430.1 L443.8 430.1 L444.9 455.4 Z" fill="#2a1b2a" />
        <path d="M442.0 431.4 Q 432.5 420.2 420.9 411.6" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 438.0 417.3 433.0 405.8" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 445.7 417.0 450.3 405.2" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 451.8 419.6 463.8 410.3" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="442.0" cy="397.8" r="24.0" fill="#345f44" />
        <circle cx="425.4" cy="407.4" r="17.9" fill="#568a60" />
        <circle cx="459.9" cy="405.5" r="18.9" fill="#3d6e4c" />
        <circle cx="435.0" cy="385.0" r="16.0" fill="#487a54" />
        <circle cx="452.2" cy="387.6" r="15.0" fill="#345f44" />
        <circle cx="416.4" cy="396.2" r="11.5" fill="#568a60" />
        <circle cx="468.9" cy="394.6" r="10.9" fill="#3d6e4c" />
        <path d="M442.0 431.4 Q 431.1 415.1 417.7 401.3" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M442.0 431.4 Q 437.4 412.2 431.7 395.6" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M442.0 431.4 Q 446.3 411.9 451.6 394.9" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M442.0 431.4 Q 453.3 414.4 467.0 400.0" fill="none" stroke="#2a1b2a" strokeWidth="1.9" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="465.3" cy="413.5" r="3.4" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="420.7" cy="409.3" r="5.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="450.7" cy="389.9" r="4.9" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="447.5" cy="400.0" r="3.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="438.5" cy="393.1" r="5.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="467.3" cy="413.5" r="4.8" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="439.2" cy="388.5" r="3.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="417.8" cy="395.7" r="4.1" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="435.9" cy="411.4" r="4.7" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="445.1" cy="387.3" r="3.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="433.0" cy="383.6" r="4.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="467.5" cy="403.4" r="3.7" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="462.2" cy="407.9" r="5.3" fill="#6fa07a" fillOpacity="0.5" />
        <ellipse cx="597.0" cy="466.1" rx="24.6" ry="4.5" fill="#060818" opacity="0.35" />
        <path d="M593.3 465.7 L594.7 433.3 L599.3 433.3 L600.7 465.7 Z" fill="#2a1b2a" />
        <path d="M597.0 434.9 Q 584.8 420.6 569.9 409.5" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 591.8 416.9 585.5 402.1" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 601.8 416.5 607.7 401.3" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 609.5 419.7 624.9 407.8" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="597.0" cy="391.9" r="30.7" fill="#568a60" />
        <circle cx="575.7" cy="404.2" r="23.0" fill="#3d6e4c" />
        <circle cx="620.0" cy="401.7" r="24.2" fill="#487a54" />
        <circle cx="588.0" cy="375.5" r="20.5" fill="#345f44" />
        <circle cx="610.1" cy="378.7" r="19.3" fill="#568a60" />
        <circle cx="564.2" cy="389.8" r="14.8" fill="#3d6e4c" />
        <circle cx="631.4" cy="387.8" r="13.9" fill="#487a54" />
        <path d="M597.0 434.9 Q 583.0 414.0 565.9 396.4" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M597.0 434.9 Q 591.1 410.3 583.8 389.0" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M597.0 434.9 Q 602.5 409.9 609.3 388.2" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M597.0 434.9 Q 611.4 413.2 629.1 394.7" fill="none" stroke="#2a1b2a" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="579.8" cy="392.9" r="5.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="603.8" cy="396.8" r="4.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="565.1" cy="406.7" r="5.1" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="579.6" cy="414.2" r="5.8" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="619.1" cy="389.7" r="6.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="574.1" cy="397.2" r="7.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="598.5" cy="402.2" r="6.6" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="568.4" cy="403.0" r="6.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="584.0" cy="368.7" r="7.3" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="595.2" cy="401.1" r="7.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="611.0" cy="410.7" r="5.6" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="616.7" cy="388.2" r="7.6" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="621.9" cy="371.8" r="4.6" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="578.4" cy="412.8" r="5.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="605.3" cy="381.4" r="6.0" fill="#a9b45a" fillOpacity="0.55" />
        <ellipse cx="804.0" cy="480.0" rx="31.8" ry="5.8" fill="#060818" opacity="0.35" />
        <path d="M799.2 479.4 L801.1 437.6 L806.9 437.6 L808.8 479.4 Z" fill="#2a1b2a" />
        <path d="M804.0 439.7 Q 788.3 421.2 769.0 406.8" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 797.3 416.4 789.2 397.3" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 810.2 415.9 817.8 396.2" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 820.2 420.1 840.0 404.7" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="804.0" cy="384.1" r="39.8" fill="#3d6e4c" />
        <circle cx="776.4" cy="400.0" r="29.7" fill="#487a54" />
        <circle cx="833.7" cy="396.8" r="31.3" fill="#345f44" />
        <circle cx="792.3" cy="362.9" r="26.5" fill="#568a60" />
        <circle cx="821.0" cy="367.1" r="24.9" fill="#3d6e4c" />
        <circle cx="761.6" cy="381.4" r="19.1" fill="#487a54" />
        <circle cx="848.5" cy="378.8" r="18.0" fill="#345f44" />
        <path d="M804.0 439.7 Q 785.9 412.7 763.8 389.9" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M804.0 439.7 Q 796.3 407.9 786.9 380.3" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M804.0 439.7 Q 811.1 407.4 819.8 379.3" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M804.0 439.7 Q 822.7 411.6 845.4 387.8" fill="none" stroke="#2a1b2a" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="781.6" cy="358.5" r="7.2" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="774.7" cy="356.3" r="7.2" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="839.4" cy="401.0" r="8.9" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="780.4" cy="385.0" r="6.6" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="776.2" cy="358.7" r="6.3" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="840.2" cy="402.8" r="9.1" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="829.5" cy="364.0" r="6.8" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="814.8" cy="396.9" r="9.4" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="836.2" cy="357.5" r="8.2" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="818.6" cy="383.1" r="6.1" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="801.8" cy="357.7" r="9.8" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="835.0" cy="385.6" r="6.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="838.7" cy="387.1" r="9.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="833.5" cy="383.2" r="7.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="812.4" cy="378.5" r="6.1" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="787.5" cy="401.8" r="5.5" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="765.5" cy="390.4" r="6.6" fill="#6fa07a" fillOpacity="0.5" />
        <ellipse cx="1095.0" cy="499.3" rx="42.6" ry="7.8" fill="#060818" opacity="0.35" />
        <path d="M1088.6 498.6 L1091.1 442.5 L1098.9 442.5 L1101.4 498.6 Z" fill="#2a1b2a" />
        <path d="M1095.0 445.3 Q 1073.9 420.4 1048.1 401.3" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1086.1 414.1 1075.1 388.5" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1103.3 413.4 1113.5 387.1" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1116.7 419.0 1143.3 398.4" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" />
        <circle cx="1095.0" cy="370.8" r="53.2" fill="#487a54" />
        <circle cx="1058.1" cy="392.1" r="39.8" fill="#345f44" />
        <circle cx="1134.8" cy="387.8" r="41.9" fill="#568a60" />
        <circle cx="1079.4" cy="342.4" r="35.5" fill="#3d6e4c" />
        <circle cx="1117.7" cy="348.0" r="33.4" fill="#487a54" />
        <circle cx="1038.2" cy="367.2" r="25.6" fill="#345f44" />
        <circle cx="1154.6" cy="363.6" r="24.1" fill="#568a60" />
        <path d="M1095.0 445.3 Q 1070.7 409.1 1041.1 378.6" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1095.0 445.3 Q 1084.7 402.7 1072.1 365.8" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1095.0 445.3 Q 1104.6 402.0 1116.2 364.4" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1095.0 445.3 Q 1120.0 407.7 1150.5 375.7" fill="none" stroke="#2a1b2a" strokeWidth="4.3" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="1109.0" cy="388.7" r="12.2" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1145.3" cy="388.6" r="13.0" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1041.5" cy="366.2" r="13.1" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1111.9" cy="401.7" r="7.8" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1091.5" cy="348.3" r="10.6" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1103.4" cy="329.2" r="8.5" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1069.9" cy="403.0" r="12.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1056.3" cy="393.2" r="8.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1108.3" cy="338.5" r="7.1" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1137.2" cy="345.3" r="8.5" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1149.8" cy="399.4" r="8.9" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1147.4" cy="372.2" r="11.4" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1061.5" cy="405.0" r="11.5" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1148.0" cy="401.1" r="9.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1079.2" cy="341.7" r="8.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1045.6" cy="352.8" r="11.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1038.6" cy="383.5" r="9.3" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1073.4" cy="395.0" r="10.2" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1074.1" cy="367.4" r="11.6" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1044.7" cy="407.8" r="7.2" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1123.4" cy="397.1" r="7.2" fill="#6fa07a" fillOpacity="0.5" />
        <ellipse cx="1405.0" cy="520.5" rx="55.2" ry="10.1" fill="#060818" opacity="0.35" />
        <path d="M1396.7 519.6 L1399.9 446.9 L1410.1 446.9 L1413.3 519.6 Z" fill="#2a1b2a" />
        <path d="M1405.0 450.6 Q 1377.7 418.4 1344.3 393.6" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1393.4 410.1 1379.2 377.0" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1415.8 409.2 1428.9 375.2" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1433.2 416.6 1467.6 389.9" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="1405.0" cy="354.0" r="69.0" fill="#345f44" />
        <circle cx="1357.2" cy="381.6" r="51.5" fill="#568a60" />
        <circle cx="1456.5" cy="376.1" r="54.3" fill="#3d6e4c" />
        <circle cx="1384.8" cy="317.2" r="46.0" fill="#487a54" />
        <circle cx="1434.4" cy="324.6" r="43.2" fill="#345f44" />
        <circle cx="1331.4" cy="349.4" r="33.1" fill="#568a60" />
        <circle cx="1482.3" cy="344.8" r="31.3" fill="#3d6e4c" />
        <path d="M1405.0 450.6 Q 1373.6 403.7 1335.2 364.1" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1405.0 450.6 Q 1391.7 395.4 1375.4 347.6" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1405.0 450.6 Q 1417.4 394.5 1432.5 345.7" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" strokeOpacity="0.28" />
        <path d="M1405.0 450.6 Q 1437.4 401.8 1476.9 360.4" fill="none" stroke="#2a1b2a" strokeWidth="5.5" strokeLinecap="round" strokeOpacity="0.28" />
        <circle cx="1448.2" cy="385.8" r="13.2" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1369.9" cy="298.8" r="14.7" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1400.6" cy="379.2" r="12.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1444.8" cy="327.7" r="15.8" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1438.8" cy="342.6" r="13.7" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1431.8" cy="319.2" r="13.8" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1449.9" cy="326.9" r="15.9" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1432.3" cy="388.1" r="12.0" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1345.1" cy="383.5" r="15.9" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1396.9" cy="308.7" r="10.8" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1424.9" cy="329.6" r="17.1" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1418.0" cy="320.1" r="14.6" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1384.4" cy="397.5" r="16.7" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1407.2" cy="367.0" r="15.0" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1450.0" cy="402.1" r="9.4" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1384.6" cy="362.5" r="11.7" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1418.1" cy="308.3" r="16.5" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1408.7" cy="311.2" r="14.7" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1377.4" cy="319.6" r="13.2" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1351.7" cy="321.0" r="16.4" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1434.2" cy="300.1" r="15.6" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1333.9" cy="334.0" r="16.7" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1422.7" cy="331.2" r="12.3" fill="#6fa07a" fillOpacity="0.5" />
        <circle cx="1388.7" cy="312.2" r="17.5" fill="#a9b45a" fillOpacity="0.55" />
        <circle cx="1339.3" cy="343.5" r="15.4" fill="#c2c86a" fillOpacity="0.5" />
        <circle cx="1390.0" cy="402.6" r="11.2" fill="#6fa07a" fillOpacity="0.5" />
        </g>
        </>
      }
      moored={
        <>
        <g id="harbour-moreboats">
        <g transform="translate(402 480) scale(0.62) translate(-615 -506)">
        <g className="harbour-sway harbour-slow">
        <polygon points="631.2,541.8 538.4,526.1 544.5,523.0 553.1,491.5 538.4,495.0 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,541.8 691.9,535.0 691.9,501.3 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,461.4 691.9,459.1 691.9,501.3 631.2,506.1" fill="#b9b4a4" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 553.1,491.5 538.4,495.0 631.2,506.1" fill="#ece6d4" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 546.2,456.7 538.4,464.1 631.2,470.6" fill="#d9d2bd" />
        <polygon points="631.2,470.6 691.9,467.8 691.9,459.1 631.2,461.4" fill="#a29d8d" />
        <polygon points="631.2,461.4 691.9,459.1 596.2,454.3 544.5,449.8 538.4,456.1" fill="#6b4e36" stroke="#b89468" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="590" y1="457" x2="590" y2="300" stroke="#c9b690" strokeWidth="3.0" strokeLinecap="round" />
        <line x1="590" y1="446" x2="652" y2="449" stroke="#c9b690" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="593,308 593,443 650,446" fill="#f2ecdc" />
        <polygon points="593,308 593,443 612,444" fill="#d8d0bc" />
        <polygon points="587,318 587,446 548,451" fill="#e6dfcc" />
        <line x1="590" y1="300" x2="544.5" y2="449.8" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="590" y1="300" x2="668" y2="459.5" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" />
        </g>
        </g>
        <g transform="translate(1000 554) scale(1.3) translate(-615 -506)">
        <g className="harbour-sway harbour-slow">
        <polygon points="631.2,541.8 538.4,526.1 544.5,523.0 553.1,491.5 538.4,495.0 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,541.8 691.9,535.0 691.9,501.3 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,461.4 691.9,459.1 691.9,501.3 631.2,506.1" fill="#27496a" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 553.1,491.5 538.4,495.0 631.2,506.1" fill="#3a6c96" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 546.2,456.7 538.4,464.1 631.2,470.6" fill="#d9d2bd" />
        <polygon points="631.2,470.6 691.9,467.8 691.9,459.1 631.2,461.4" fill="#a29d8d" />
        <polygon points="631.2,461.4 691.9,459.1 596.2,454.3 544.5,449.8 538.4,456.1" fill="#6b4e36" stroke="#b89468" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="588,458.2 588,444 606,444.6 606,459" fill="#ada897" />
        <polygon points="606,459 606,444.6 630,444 630,458.2" fill="#d9d2bd" />
        <polygon points="590,444 593,433 606,433.6 606,444.6" fill="#1b2038" opacity="0.85" />
        <polygon points="606,444.6 606,433.6 627,433 630,444" fill="#2a3358" opacity="0.85" />
        <line x1="570" y1="457" x2="570" y2="417" stroke="#c9b690" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="606" y1="459" x2="606" y2="416" stroke="#c9b690" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="646" y1="457.6" x2="646" y2="417" stroke="#c9b690" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="564,419.5 606,421 606,412 564,411" fill="#b5503c" />
        <polygon points="606,421 650,419.5 650,411 606,412" fill="#d96a50" />
        <polygon points="564,411 606,412 650,411 610,409.5" fill="#ee8a6c" />
        </g>
        </g>
        <g transform="translate(1296 591) scale(1.62) translate(-615 -506)">
        <g className="harbour-sway">
        <polygon points="631.2,541.8 538.4,526.1 544.5,523.0 553.1,491.5 538.4,495.0 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,541.8 691.9,535.0 691.9,501.3 631.2,506.1" fill="#060818" opacity="0.4" />
        <polygon points="631.2,461.4 691.9,459.1 691.9,501.3 631.2,506.1" fill="#755a26" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 553.1,491.5 538.4,495.0 631.2,506.1" fill="#a8843c" />
        <polygon points="631.2,461.4 538.4,456.1 544.5,449.8 546.2,456.7 538.4,464.1 631.2,470.6" fill="#d9d2bd" />
        <polygon points="631.2,470.6 691.9,467.8 691.9,459.1 631.2,461.4" fill="#a29d8d" />
        <polygon points="631.2,461.4 691.9,459.1 596.2,454.3 544.5,449.8 538.4,456.1" fill="#6b4e36" stroke="#b89468" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="605.5,458.8 571.6,456.9 571.6,406.7 605.5,406.0" fill="#ada897" />
        <polygon points="605.5,458.8 642.8,457.5 642.8,406.5 605.5,406.0" fill="#d9d2bd" />
        <polygon points="605.5,406.0 642.8,406.5 608.2,407.1 571.6,406.7" fill="#fff7df" />
        <polygon points="613.2,435.4 635.6,435.1 635.6,415.5 613.2,415.4" fill="#1b2038" />
        <polygon points="599.3,435.4 577.3,434.9 577.3,415.5 599.3,415.4" fill="#1b2038" />
        <line x1="582.1" y1="455.9" x2="582.1" y2="306.6" stroke="#c9b690" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="564.8" y1="342.7" x2="598.9" y2="345.0" stroke="#c9b690" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="582.1" y1="306.6" x2="544.5" y2="449.8" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="582.1" y1="306.6" x2="658.5" y2="460.0" stroke="#8d8fb0" strokeWidth="1.0" strokeLinecap="round" />
        <circle cx="582.1" cy="306.6" r="25.8" fill="url(#harbour-lamp)" />
        <circle className="harbour-flame" cx="582.1" cy="306.6" r="2.6" fill="#fff0c2" />
        </g>
        </g>
        </g>
        <g id="harbour-summer-boatrefl">
        <rect x="610.2" y="512.0" width="30.7" height="2.0" rx="1.0" fill="#3f6a5a" fillOpacity="0.63" />
        <rect x="567.1" y="519.4" width="38.5" height="2.7" rx="1.4" fill="#3f6a5a" fillOpacity="0.51" />
        <rect x="629.6" y="526.7" width="23.7" height="2.2" rx="1.1" fill="#3f6a5a" fillOpacity="0.55" />
        <rect x="600.5" y="536.2" width="38.5" height="1.9" rx="0.9" fill="#3f6a5a" fillOpacity="0.49" />
        <rect x="556.6" y="543.4" width="46.8" height="2.1" rx="1.0" fill="#3f6a5a" fillOpacity="0.39" />
        <rect x="597.7" y="552.6" width="41.5" height="1.9" rx="1.0" fill="#3f6a5a" fillOpacity="0.31" />
        <rect x="574.1" y="561.8" width="22.9" height="1.9" rx="0.9" fill="#5a8f7a" fillOpacity="0.29" />
        <rect x="565.0" y="570.7" width="48.7" height="2.2" rx="1.1" fill="#3f6a5a" fillOpacity="0.22" />
        <rect x="1019.1" y="560.0" width="50.0" height="2.3" rx="1.2" fill="#5b93c4" fillOpacity="0.56" />
        <rect x="945.4" y="569.4" width="30.3" height="2.3" rx="1.2" fill="#d96a50" fillOpacity="0.47" />
        <rect x="1016.6" y="578.4" width="29.0" height="2.5" rx="1.2" fill="#5b93c4" fillOpacity="0.52" />
        <rect x="979.2" y="588.7" width="40.8" height="2.2" rx="1.1" fill="#d96a50" fillOpacity="0.37" />
        <rect x="929.8" y="596.0" width="38.0" height="2.5" rx="1.2" fill="#5b93c4" fillOpacity="0.42" />
        <rect x="941.5" y="605.6" width="66.4" height="2.6" rx="1.3" fill="#d96a50" fillOpacity="0.39" />
        <rect x="980.9" y="614.0" width="64.3" height="2.2" rx="1.1" fill="#d96a50" fillOpacity="0.26" />
        <rect x="970.9" y="624.1" width="32.5" height="2.0" rx="1.0" fill="#d96a50" fillOpacity="0.22" />
        <rect x="1013.1" y="632.9" width="49.0" height="2.7" rx="1.3" fill="#5b93c4" fillOpacity="0.20" />
        <rect x="1337.2" y="598.0" width="51.7" height="2.7" rx="1.3" fill="#a8843c" fillOpacity="0.49" />
        <rect x="1311.3" y="605.6" width="66.3" height="1.8" rx="0.9" fill="#a8843c" fillOpacity="0.50" />
        <rect x="1278.4" y="612.6" width="54.6" height="2.2" rx="1.1" fill="#a8843c" fillOpacity="0.54" />
        <rect x="1198.6" y="621.7" width="64.3" height="2.5" rx="1.2" fill="#d6ac58" fillOpacity="0.46" />
        <rect x="1221.9" y="630.3" width="57.7" height="2.2" rx="1.1" fill="#a8843c" fillOpacity="0.43" />
        <rect x="1274.0" y="637.7" width="63.5" height="1.9" rx="1.0" fill="#a8843c" fillOpacity="0.47" />
        <rect x="1259.1" y="647.2" width="37.6" height="2.0" rx="1.0" fill="#d6ac58" fillOpacity="0.43" />
        <rect x="1265.6" y="656.6" width="57.3" height="1.9" rx="1.0" fill="#d6ac58" fillOpacity="0.34" />
        <rect x="1310.6" y="664.8" width="41.2" height="2.5" rx="1.3" fill="#d6ac58" fillOpacity="0.34" />
        <rect x="1282.5" y="672.5" width="35.3" height="2.8" rx="1.4" fill="#a8843c" fillOpacity="0.29" />
        <rect x="1281.3" y="683.1" width="71.2" height="2.1" rx="1.0" fill="#a8843c" fillOpacity="0.25" />
        <rect x="1309.8" y="691.2" width="52.1" height="2.0" rx="1.0" fill="#d6ac58" fillOpacity="0.21" />
        </g>
        </>
      }
    >
      <g id="harbour-fish">
      <g transform="translate(1110 735) scale(1.2 1.2)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "0.5s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "0.5s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "0.5s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1235 805) scale(1.3 1.3)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "6s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "6s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "6s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1335 770) scale(1.1 1.1)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "6s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "6s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "6s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1085 668) scale(-0.85 0.85)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "12s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "12s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "12s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1260 850) scale(-1.35 1.35)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "17.5s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "17.5s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "17.5s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1380 705) scale(-1.0 1.0)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "24s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "24s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "24s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(990 700) scale(0.95 0.95)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "29s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "29s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "29s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1300 840) scale(-1.3 1.3)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "35s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "35s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "35s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1195 800) scale(-1.1 1.1)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "35s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "35s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "35s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      <g transform="translate(1150 690) scale(0.9 0.9)"><ellipse className="harbour-summer-splash-a" style={{ animationDelay: "41.5s" }} cx="0" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><ellipse className="harbour-summer-splash-b" style={{ animationDelay: "41.5s" }} cx="72" cy="0" rx="13" ry="3.6" fill="none" stroke="#cfd8ee" strokeWidth="1.6" opacity="0" /><g className="harbour-summer-fish" style={{ animationDelay: "41.5s" }} opacity="0"><path d="M-9 0 L-19 -5.5 L-16 0 L-19 5.5 Z" fill="#8fa0c4" /><ellipse cx="0" cy="0" rx="11" ry="4.3" fill="#aab8d6" /><ellipse cx="1" cy="1.5" rx="7.5" ry="1.7" fill="#e6ecf8" /><circle cx="6.5" cy="-1" r="0.9" fill="#1b2038" /></g></g>
      </g>
      <g id="harbour-season">
      <g className="harbour-summer-firefly" style={{ animationDelay: "-1.6s", animationDuration: "4.7s" }}><circle cx="988" cy="743" r="8.8" fill="#ffd97a" opacity="0.22" /><circle cx="988" cy="743" r="2.5" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-2.8s", animationDuration: "6.4s" }}><circle cx="53" cy="603" r="10.4" fill="#ffd97a" opacity="0.22" /><circle cx="53" cy="603" r="3.0" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-4.2s", animationDuration: "6.9s" }}><circle cx="724" cy="713" r="10.4" fill="#ffd97a" opacity="0.22" /><circle cx="724" cy="713" r="3.0" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-2.5s", animationDuration: "4.7s" }}><circle cx="386" cy="661" r="10.4" fill="#ffd97a" opacity="0.22" /><circle cx="386" cy="661" r="3.0" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-3.0s", animationDuration: "7.7s" }}><circle cx="145" cy="486" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="145" cy="486" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-2.3s", animationDuration: "7.0s" }}><circle cx="1249" cy="462" r="10.4" fill="#ffd97a" opacity="0.22" /><circle cx="1249" cy="462" r="3.0" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-4.0s", animationDuration: "6.9s" }}><circle cx="248" cy="579" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="248" cy="579" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-5.5s", animationDuration: "5.6s" }}><circle cx="903" cy="474" r="8.8" fill="#ffd97a" opacity="0.22" /><circle cx="903" cy="474" r="2.5" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-4.3s", animationDuration: "4.0s" }}><circle cx="739" cy="452" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="739" cy="452" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-5.1s", animationDuration: "4.6s" }}><circle cx="882" cy="458" r="8.8" fill="#ffd97a" opacity="0.22" /><circle cx="882" cy="458" r="2.5" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-5.4s", animationDuration: "4.4s" }}><circle cx="524" cy="647" r="10.4" fill="#ffd97a" opacity="0.22" /><circle cx="524" cy="647" r="3.0" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-4.6s", animationDuration: "4.8s" }}><circle cx="1262" cy="431" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="1262" cy="431" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-5.4s", animationDuration: "4.5s" }}><circle cx="455" cy="599" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="455" cy="599" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-3.4s", animationDuration: "6.2s" }}><circle cx="75" cy="686" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="75" cy="686" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-2.4s", animationDuration: "6.6s" }}><circle cx="445" cy="645" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="445" cy="645" r="2.1" fill="#f6ff9e" /></g>
      <g className="harbour-summer-firefly" style={{ animationDelay: "-1.0s", animationDuration: "6.4s" }}><circle cx="231" cy="726" r="7.2" fill="#ffd97a" opacity="0.22" /><circle cx="231" cy="726" r="2.1" fill="#f6ff9e" /></g>
      </g>
    </Harbour>
  );
}
