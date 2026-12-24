/** The Harbour in Winter: a colder sky, snow on three planes, smoke from the two chimneys, bare trees with thin twigs and soft snow on
 *  some branches, a low heap of snow under the nearer ones, and the scene's own shapes under snow (`snow`, #456).
 *  Generated from the canvas board "Harbour, Winter" (SeasonHarbourWinter2.dc.html); its own motion is the classes in winter.css. */
import Harbour from "./Harbour";
import "./winter.css";

export default function WinterHarbour() {
  return (
    <Harbour
      sky={
        <linearGradient id="harbour-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101a3c" /><stop offset="0.5" stopColor="#2c3a66" /><stop offset="0.85" stopColor="#5a6890" /><stop offset="1" stopColor="#93a0b8" /></linearGradient>
      }
      chimneys={
        <g id="harbour-chimneys">
        <rect x="594.5" y="231.0" width="11" height="22" fill="#24213b" /><rect x="593.0" y="228.0" width="14" height="4" fill="#14152e" />
        <g className="harbour-winter-smoke" style={{ animationDelay: "0s" }}><path transform="translate(600 227) scale(0.12) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        <g className="harbour-winter-smoke" style={{ animationDelay: "-3s" }}><path transform="translate(600 227) scale(0.12) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        <g className="harbour-winter-smoke" style={{ animationDelay: "-6s" }}><path transform="translate(600 227) scale(0.12) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        <rect x="983.0" y="166.0" width="14" height="26" fill="#24213b" /><rect x="981.5" y="163.0" width="17" height="4" fill="#14152e" />
        <g className="harbour-winter-smoke" style={{ animationDelay: "0s" }}><path transform="translate(990 162) scale(0.15) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        <g className="harbour-winter-smoke" style={{ animationDelay: "-3s" }}><path transform="translate(990 162) scale(0.15) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        <g className="harbour-winter-smoke" style={{ animationDelay: "-6s" }}><path transform="translate(990 162) scale(0.15) translate(-875 -164)" d="M700 150 Q760 120 830 138 Q890 108 960 136 Q1010 122 1050 150 L1050 164 L700 164 Z" fill="#c9cfe6" /></g>
        </g>
      }
      trees={
        <g id="harbour-trees">
        <ellipse cx="219.0" cy="440.7" rx="11.1" ry="2.0" fill="#060818" opacity="0.35" />
        <path d="M217.3 440.5 L218.0 425.9 L220.0 425.9 L220.7 440.5 Z" fill="#5a4658" />
        <path d="M219.0 426.7 Q 213.7 417.3 203.9 413.3" fill="none" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="213.2" y1="419.1" x2="206.8" y2="418.3" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="207.5" y1="415.0" x2="202.3" y2="415.4" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M214.3 419.4 Q 210.9 415.9 206.5 413.7" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M214.3 419.4 Q 210.9 415.9 206.5 413.7" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 213.7 416.7 205.1 408.1" fill="none" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="210.1" y1="413.6" x2="202.7" y2="411.8" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="208.6" y1="411.8" x2="209.5" y2="407.6" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="208.2" y1="411.4" x2="201.7" y2="409.6" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 213.3 413.6 209.8 403.9" fill="none" stroke="#5a4658" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="211.9" y1="409.4" x2="207.6" y2="407.3" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M216.3 419.5 Q 213.1 412.1 210.8 405.9" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M216.3 419.5 Q 213.1 412.1 210.8 405.9" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.6" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 218.2 414.8 219.1 406.3" fill="none" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="218.6" y1="414.9" x2="223.1" y2="409.9" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M218.6 414.9 Q 218.6 409.8 219.1 405.6" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M218.6 414.9 Q 218.6 409.8 219.1 405.6" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 223.5 413.3 225.6 403.7" fill="none" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="222.5" y1="415.6" x2="226.5" y2="412.2" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="222.8" y1="414.6" x2="220.4" y2="411.2" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M222.3 415.5 Q 223.8 410.6 224.8 406.3" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M222.3 415.5 Q 223.8 410.6 224.8 406.3" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 221.3 419.3 230.6 413.1" fill="none" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="225.7" y1="416.8" x2="231.5" y2="415.2" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="223.0" y1="419.6" x2="229.1" y2="418.5" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="225.6" y1="417.0" x2="229.9" y2="416.5" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M219.0 426.7 Q 223.7 418.5 236.0 412.2" fill="none" stroke="#5a4658" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="227.2" y1="417.6" x2="228.6" y2="413.4" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <line x1="229.6" y1="416.0" x2="230.3" y2="408.9" stroke="#5a4658" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M224.5 419.1 Q 229.0 415.0 235.9 411.5" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M224.5 419.1 Q 229.0 415.0 235.9 411.5" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.6" strokeLinecap="round" />
        <ellipse cx="318.0" cy="447.5" rx="14.7" ry="2.7" fill="#060818" opacity="0.35" />
        <path d="M315.8 447.2 L316.7 427.9 L319.3 427.9 L320.2 447.2 Z" fill="#5a4658" />
        <path d="M318.0 428.9 Q 309.8 418.8 298.1 411.2" fill="none" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="307.0" y1="417.8" x2="298.3" y2="416.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="303.5" y1="415.0" x2="294.0" y2="412.8" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 314.2 415.6 309.1 403.6" fill="none" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="310.9" y1="407.9" x2="304.5" y2="404.8" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="311.7" y1="409.9" x2="314.8" y2="400.5" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M314.8 417.6 Q 312.9 412.0 310.8 406.7" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M314.8 417.6 Q 312.9 412.0 310.8 406.7" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.0" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 313.7 407.3 312.8 391.1" fill="none" stroke="#5a4658" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="314.8" y1="410.4" x2="321.5" y2="403.3" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="313.9" y1="404.0" x2="319.2" y2="398.2" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 321.6 407.9 329.3 393.8" fill="none" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="325.9" y1="401.0" x2="332.9" y2="396.0" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="326.4" y1="399.8" x2="331.5" y2="397.1" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="322.1" y1="411.4" x2="319.4" y2="404.0" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M318.0 428.9 Q 328.2 417.7 343.8 410.3" fill="none" stroke="#5a4658" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="329.6" y1="418.6" x2="331.7" y2="409.7" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="337.4" y1="413.6" x2="339.7" y2="406.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="337.3" y1="413.7" x2="344.9" y2="413.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M326.6 419.9 Q 332.3 415.3 339.2 411.6" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M326.6 419.9 Q 332.3 415.3 339.2 411.6" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="0.8" strokeLinecap="round" />
        <ellipse cx="442.0" cy="455.7" rx="19.2" ry="3.5" fill="#060818" opacity="0.35" />
        <path d="M439.1 455.4 L440.2 430.1 L443.8 430.1 L444.9 455.4 Z" fill="#5a4658" />
        <path d="M442.0 431.4 Q 428.1 418.1 410.0 408.0" fill="none" stroke="#5a4658" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="428.0" y1="419.6" x2="426.7" y2="408.5" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="417.5" y1="412.5" x2="414.8" y2="402.3" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="426.4" y1="418.4" x2="413.8" y2="418.6" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M428.6 418.7 Q 419.9 412.2 410.0 406.7" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M428.6 418.7 Q 419.9 412.2 410.0 406.7" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 435.9 404.2 427.3 386.2" fill="none" stroke="#5a4658" strokeWidth="1.7" strokeLinecap="round" />
        <line x1="435.2" y1="406.2" x2="428.9" y2="401.0" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 444.7 403.9 450.4 381.3" fill="none" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="447.8" y1="392.7" x2="455.8" y2="387.7" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="446.4" y1="400.1" x2="455.1" y2="392.5" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M442.0 431.4 Q 452.6 414.6 473.3 407.0" fill="none" stroke="#5a4658" strokeWidth="2.3" strokeLinecap="round" />
        <line x1="457.0" y1="415.5" x2="467.1" y2="414.7" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="456.6" y1="415.8" x2="458.6" y2="403.3" stroke="#5a4658" strokeWidth="0.9" strokeLinecap="round" />
        <ellipse cx="597.0" cy="466.1" rx="24.6" ry="4.5" fill="#060818" opacity="0.35" />
        <path d="M593.3 465.7 L594.7 433.3 L599.3 433.3 L600.7 465.7 Z" fill="#5a4658" />
        <path d="M597.0 434.9 Q 587.9 415.6 561.9 403.2" fill="none" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="561.9" y1="403.2" x2="557.2" y2="395.9" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="561.9" y1="403.2" x2="553.9" y2="403.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="569.7" y1="406.9" x2="566.7" y2="398.0" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="568.2" y1="401.6" x2="566.7" y2="397.2" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="569.4" y1="407.1" x2="567.8" y2="393.8" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 584.6 409.3 566.8 385.5" fill="none" stroke="#5a4658" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="566.8" y1="385.5" x2="565.9" y2="375.4" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="566.8" y1="385.5" x2="558.0" y2="381.5" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="572.1" y1="392.6" x2="574.0" y2="381.2" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="573.1" y1="386.1" x2="574.0" y2="380.4" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="575.7" y1="398.0" x2="565.7" y2="392.3" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 601.7 402.7 603.9 382.2" fill="none" stroke="#5a4658" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="603.9" y1="382.2" x2="612.1" y2="371.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="603.9" y1="382.2" x2="599.0" y2="370.4" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="603.2" y1="388.3" x2="613.1" y2="380.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="608.2" y1="383.7" x2="613.1" y2="379.8" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="601.6" y1="401.6" x2="612.2" y2="388.4" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="601.5" y1="402.3" x2="597.1" y2="393.2" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M601.1 403.9 Q 602.6 392.6 603.6 383.4" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M601.1 403.9 Q 602.6 392.6 603.6 383.4" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 605.8 410.1 617.1 390.5" fill="none" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="617.1" y1="390.5" x2="624.9" y2="386.3" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="617.1" y1="390.5" x2="617.3" y2="380.1" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="613.7" y1="396.4" x2="622.6" y2="394.1" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="618.1" y1="394.5" x2="622.6" y2="393.3" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="609.7" y1="404.5" x2="622.9" y2="400.7" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="610.7" y1="402.4" x2="603.3" y2="388.2" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M605.2 412.4 Q 609.4 402.9 614.0 394.4" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="3.7" strokeLinecap="round" />
        <path d="M605.2 412.4 Q 609.4 402.9 614.0 394.4" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M597.0 434.9 Q 611.6 416.7 626.4 411.1" fill="none" stroke="#5a4658" strokeWidth="3.0" strokeLinecap="round" />
        <line x1="626.4" y1="411.1" x2="633.0" y2="412.4" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="626.4" y1="411.1" x2="630.6" y2="406.2" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="622.0" y1="412.8" x2="628.2" y2="415.7" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="625.1" y1="413.4" x2="628.2" y2="414.9" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="610.1" y1="421.1" x2="609.9" y2="406.9" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="612.2" y1="419.4" x2="612.7" y2="409.8" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="621.8" y1="413.1" x2="626.2" y2="402.1" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <ellipse cx="804.0" cy="480.0" rx="31.8" ry="5.8" fill="#060818" opacity="0.35" />
        <path d="M799.2 479.4 L801.1 437.6 L806.9 437.6 L808.8 479.4 Z" fill="#5a4658" />
        <path d="M804.0 439.7 Q 783.9 413.8 757.5 404.8" fill="none" stroke="#5a4658" strokeWidth="2.7" strokeLinecap="round" />
        <line x1="757.5" y1="404.8" x2="748.1" y2="393.5" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="757.5" y1="404.8" x2="743.6" y2="407.2" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="765.4" y1="407.5" x2="759.4" y2="394.9" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="762.4" y1="400.4" x2="759.4" y2="394.1" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="775.6" y1="413.4" x2="773.7" y2="393.6" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="781.5" y1="417.4" x2="761.4" y2="421.2" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="769.8" y1="410.1" x2="756.4" y2="409.7" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 797.9 398.8 775.8 365.6" fill="none" stroke="#5a4658" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="775.8" y1="365.6" x2="775.1" y2="346.6" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="775.8" y1="365.6" x2="763.2" y2="359.0" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="782.4" y1="375.6" x2="785.6" y2="360.8" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="784.0" y1="367.4" x2="785.6" y2="360.0" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="787.5" y1="386.0" x2="775.8" y2="379.3" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="795.5" y1="405.2" x2="798.4" y2="393.8" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M799.4 415.3 Q 794.7 398.2 786.9 382.5" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="4.8" strokeLinecap="round" />
        <path d="M799.4 415.3 Q 794.7 398.2 786.9 382.5" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 807.2 404.5 803.6 374.2" fill="none" stroke="#5a4658" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="803.6" y1="374.2" x2="809.7" y2="361.0" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="803.6" y1="374.2" x2="794.7" y2="361.8" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="804.7" y1="383.3" x2="814.8" y2="370.8" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="809.7" y1="376.2" x2="814.8" y2="370.0" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="805.4" y1="399.6" x2="797.4" y2="388.0" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="804.9" y1="389.1" x2="796.6" y2="380.3" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M805.5 407.8 Q 805.6 389.3 803.6 372.4" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="4.0" strokeLinecap="round" />
        <path d="M805.5 407.8 Q 805.6 389.3 803.6 372.4" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 809.3 396.7 828.4 361.9" fill="none" stroke="#5a4658" strokeWidth="2.9" strokeLinecap="round" />
        <line x1="828.4" y1="361.9" x2="846.0" y2="351.9" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="828.4" y1="361.9" x2="828.4" y2="348.1" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="822.7" y1="372.3" x2="840.0" y2="367.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="831.3" y1="369.2" x2="840.0" y2="366.8" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="815.3" y1="391.2" x2="807.9" y2="377.6" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="813.8" y1="395.3" x2="809.1" y2="374.6" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="811.0" y1="404.4" x2="805.0" y2="391.1" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M809.6 407.4 Q 814.7 387.8 823.1 370.1" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="5.1" strokeLinecap="round" />
        <path d="M809.6 407.4 Q 814.7 387.8 823.1 370.1" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M804.0 439.7 Q 821.9 417.5 836.9 401.8" fill="none" stroke="#5a4658" strokeWidth="2.7" strokeLinecap="round" />
        <line x1="836.9" y1="401.8" x2="847.9" y2="398.9" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="836.9" y1="401.8" x2="839.6" y2="391.6" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="832.4" y1="406.5" x2="841.3" y2="406.4" stroke="#5a4658" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="836.9" y1="405.7" x2="841.3" y2="405.6" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="828.0" y1="411.3" x2="847.5" y2="412.0" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="818.1" y1="422.7" x2="832.5" y2="418.2" stroke="#5a4658" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M812.9 426.6 Q 823.8 413.6 833.5 403.2" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="4.3" strokeLinecap="round" />
        <path d="M812.9 426.6 Q 823.8 413.6 833.5 403.2" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="1.9" strokeLinecap="round" />
        <ellipse cx="1095.0" cy="499.3" rx="42.6" ry="7.8" fill="#060818" opacity="0.35" />
        <path d="M1088.6 498.6 L1091.1 442.5 L1098.9 442.5 L1101.4 498.6 Z" fill="#5a4658" />
        <path d="M1095.0 445.3 Q 1081.3 411.3 1038.2 393.0" fill="none" stroke="#5a4658" strokeWidth="5.1" strokeLinecap="round" />
        <line x1="1038.2" y1="393.0" x2="1028.9" y2="380.0" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1038.2" y1="393.0" x2="1025.2" y2="394.3" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1051.1" y1="398.5" x2="1044.1" y2="380.2" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1047.6" y1="388.6" x2="1044.1" y2="379.4" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1070.0" y1="411.7" x2="1049.4" y2="407.3" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1076.8 391.0 1051.4 354.7" fill="none" stroke="#5a4658" strokeWidth="3.7" strokeLinecap="round" />
        <line x1="1051.4" y1="354.7" x2="1049.9" y2="330.0" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="1051.4" y1="354.7" x2="1032.1" y2="345.1" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="1059.0" y1="365.6" x2="1062.6" y2="346.8" stroke="#5a4658" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="1060.8" y1="355.4" x2="1062.6" y2="346.0" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.7" strokeLinecap="round" />
        <line x1="1067.0" y1="380.0" x2="1050.0" y2="376.1" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1079.2" y1="404.5" x2="1054.5" y2="388.9" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1076.1" y1="397.8" x2="1083.8" y2="369.6" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1101.2 395.8 1091.6 362.9" fill="none" stroke="#5a4658" strokeWidth="5.3" strokeLinecap="round" />
        <line x1="1091.6" y1="362.9" x2="1097.0" y2="342.9" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="1091.6" y1="362.9" x2="1079.0" y2="350.2" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="1094.5" y1="372.8" x2="1104.6" y2="355.0" stroke="#5a4658" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="1099.5" y1="363.1" x2="1104.6" y2="354.2" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1097.1" y1="397.1" x2="1113.1" y2="382.7" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1097.2" y1="398.4" x2="1110.0" y2="383.2" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M1097.4 405.2 Q 1097.4 386.9 1094.4 371.7" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="5.7" strokeLinecap="round" />
        <path d="M1097.4 405.2 Q 1097.4 386.9 1094.4 371.7" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1104.5 390.8 1121.1 345.4" fill="none" stroke="#5a4658" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="1121.1" y1="345.4" x2="1140.9" y2="329.7" stroke="#5a4658" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1121.1" y1="345.4" x2="1117.9" y2="323.9" stroke="#5a4658" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1116.1" y1="359.0" x2="1135.1" y2="350.5" stroke="#5a4658" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1125.6" y1="354.0" x2="1135.1" y2="349.7" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="1105.7" y1="395.1" x2="1125.9" y2="373.7" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1112.9" y1="369.9" x2="1126.8" y2="362.3" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1108.0" y1="386.6" x2="1096.8" y2="367.6" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M1102.1 407.1 Q 1108.9 377.4 1118.1 350.8" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="5.9" strokeLinecap="round" />
        <path d="M1102.1 407.1 Q 1108.9 377.4 1118.1 350.8" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1111.5 403.1 1156.2 368.6" fill="none" stroke="#5a4658" strokeWidth="5.0" strokeLinecap="round" />
        <line x1="1156.2" y1="368.6" x2="1177.7" y2="366.3" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1156.2" y1="368.6" x2="1164.2" y2="350.4" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1142.8" y1="379.0" x2="1159.9" y2="381.4" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1151.3" y1="379.4" x2="1159.9" y2="380.6" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1122.0" y1="400.8" x2="1149.0" y2="392.4" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1125.5" y1="396.8" x2="1151.2" y2="386.2" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M1095.0 445.3 Q 1109.1 414.0 1139.8 397.6" fill="none" stroke="#5a4658" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="1139.8" y1="397.6" x2="1152.2" y2="398.3" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1139.8" y1="397.6" x2="1148.5" y2="384.4" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1130.6" y1="402.5" x2="1140.8" y2="405.8" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1135.7" y1="403.4" x2="1140.8" y2="405.0" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1114.3" y1="416.6" x2="1117.0" y2="396.7" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <line x1="1112.3" y1="418.7" x2="1111.4" y2="394.2" stroke="#5a4658" strokeWidth="2.0" strokeLinecap="round" />
        <ellipse cx="1405.0" cy="520.5" rx="55.2" ry="10.1" fill="#060818" opacity="0.35" />
        <path d="M1396.7 519.6 L1399.9 446.9 L1410.1 446.9 L1413.3 519.6 Z" fill="#5a4658" />
        <path d="M1405.0 450.6 Q 1383.3 409.5 1331.8 381.8" fill="none" stroke="#5a4658" strokeWidth="6.4" strokeLinecap="round" />
        <line x1="1331.8" y1="381.8" x2="1323.5" y2="367.5" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1331.8" y1="381.8" x2="1309.4" y2="381.9" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1347.2" y1="390.1" x2="1342.1" y2="371.9" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1344.7" y1="380.2" x2="1342.1" y2="371.1" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="1366.6" y1="404.8" x2="1333.1" y2="401.7" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="1364.8" y1="403.3" x2="1341.0" y2="402.5" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1398.6 391.6 1370.2 353.9" fill="none" stroke="#5a4658" strokeWidth="6.5" strokeLinecap="round" />
        <line x1="1370.2" y1="353.9" x2="1368.1" y2="332.1" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1370.2" y1="353.9" x2="1350.8" y2="345.1" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1378.7" y1="365.2" x2="1381.8" y2="345.5" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1380.3" y1="354.5" x2="1381.8" y2="344.7" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="1378.5" y1="366.0" x2="1394.6" y2="335.0" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="1389.4" y1="387.4" x2="1358.6" y2="372.8" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M1400.4 418.3 Q 1394.9 393.8 1384.9 373.7" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="6.8" strokeLinecap="round" />
        <path d="M1400.4 418.3 Q 1394.9 393.8 1384.9 373.7" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="2.9" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1399.2 387.7 1416.3 351.8" fill="none" stroke="#5a4658" strokeWidth="6.5" strokeLinecap="round" />
        <line x1="1416.3" y1="351.8" x2="1438.0" y2="337.7" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1416.3" y1="351.8" x2="1415.3" y2="334.0" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1411.2" y1="362.6" x2="1430.1" y2="356.2" stroke="#5a4658" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="1420.7" y1="358.6" x2="1430.1" y2="355.4" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
        <line x1="1406.6" y1="383.1" x2="1388.7" y2="359.4" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="1408.4" y1="374.6" x2="1393.7" y2="346.2" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M1404.3 397.1 Q 1405.9 377.1 1411.0 361.3" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="8.0" strokeLinecap="round" />
        <path d="M1404.3 397.1 Q 1405.9 377.1 1411.0 361.3" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M1405.0 450.6 Q 1429.3 405.6 1487.5 380.0" fill="none" stroke="#5a4658" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="1487.5" y1="380.0" x2="1506.9" y2="382.6" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1487.5" y1="380.0" x2="1502.3" y2="360.8" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1470.0" y1="387.7" x2="1488.9" y2="395.3" stroke="#5a4658" strokeWidth="1.1" strokeLinecap="round" />
        <line x1="1479.5" y1="390.7" x2="1488.9" y2="394.5" stroke="#c6d0e6" strokeOpacity="0.8" strokeWidth="1.0" strokeLinecap="round" />
        <line x1="1436.8" y1="411.3" x2="1461.1" y2="412.0" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="1463.0" y1="392.5" x2="1470.1" y2="369.9" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="1454.8" y1="397.6" x2="1481.9" y2="397.7" stroke="#5a4658" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M1433.6 410.3 Q 1455.4 390.3 1487.5 376.1" fill="none" stroke="#b8c4de" strokeOpacity="0.28" strokeWidth="7.1" strokeLinecap="round" />
        <path d="M1433.6 410.3 Q 1455.4 390.3 1487.5 376.1" fill="none" stroke="#c6d0e6" strokeOpacity="0.72" strokeWidth="3.0" strokeLinecap="round" />
        </g>
      }
      snow
    >
      <g id="harbour-winter-drifts">
      <ellipse cx="219.0" cy="441.4" rx="14.4" ry="1.3" fill="#30364c" opacity="0.5" />
      <path d="M209.5 440.7 Q213.3 439.7 217.3 439.6 Q228.7 439.8 236.6 440.7 Q226.1 441.5 219.0 441.4 Q214.2 441.3 209.5 440.7 Z" fill="#b5c3e0" />
      <path d="M214.2 441.0 Q219.0 441.5 236.6 440.7 Q224.3 440.9 214.2 441.0 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="241.0" cy="440.9" rx="3.7" ry="0.6" fill="#b5c3e0" opacity="0.8" />
      <ellipse cx="318.0" cy="448.4" rx="19.1" ry="1.8" fill="#30364c" opacity="0.5" />
      <path d="M295.1 447.5 Q304.2 446.2 319.4 446.0 Q323.9 446.7 328.8 447.5 Q322.3 448.5 318.0 448.4 Q306.5 448.2 295.1 447.5 Z" fill="#b5c3e0" />
      <path d="M306.5 447.9 Q318.0 448.6 328.8 447.5 Q321.2 447.7 306.5 447.9 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="442.0" cy="456.9" rx="25.0" ry="2.3" fill="#30364c" opacity="0.5" />
      <path d="M411.8 455.7 Q423.9 453.5 437.9 453.2 Q451.7 454.4 459.6 455.7 Q449.1 457.4 442.0 457.2 Q426.9 456.9 411.8 455.7 Z" fill="#b5c3e0" />
      <path d="M426.9 456.4 Q442.0 457.6 459.6 455.7 Q447.3 456.1 426.9 456.4 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="597.0" cy="467.6" rx="32.0" ry="3.0" fill="#30364c" opacity="0.5" />
      <path d="M577.0 466.1 Q585.0 463.7 593.3 463.4 Q616.2 464.5 632.0 466.1 Q611.0 468.0 597.0 467.7 Q587.0 467.5 577.0 466.1 Z" fill="#b5c3e0" />
      <path d="M587.0 466.9 Q597.0 468.1 632.0 466.1 Q607.5 466.5 587.0 466.9 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="632.1" cy="466.6" rx="7.5" ry="1.2" fill="#b5c3e0" opacity="0.8" />
      <ellipse cx="804.0" cy="481.9" rx="41.3" ry="3.8" fill="#30364c" opacity="0.5" />
      <path d="M770.6 480.0 Q784.0 476.8 809.3 476.4 Q833.3 477.2 857.3 480.0 Q825.3 482.5 804.0 482.2 Q787.3 481.8 770.6 480.0 Z" fill="#b5c3e0" />
      <path d="M787.3 481.1 Q804.0 482.7 857.3 480.0 Q820.0 480.5 787.3 481.1 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="862.2" cy="480.7" rx="11.5" ry="1.8" fill="#b5c3e0" opacity="0.8" />
      <ellipse cx="1095.0" cy="501.9" rx="55.4" ry="5.1" fill="#30364c" opacity="0.5" />
      <path d="M1027.5 499.3 Q1054.5 496.2 1092.6 495.9 Q1114.7 496.3 1130.8 499.3 Q1109.3 501.7 1095.0 501.4 Q1061.3 501.0 1027.5 499.3 Z" fill="#b5c3e0" />
      <path d="M1061.3 500.3 Q1095.0 501.9 1130.8 499.3 Q1105.7 499.8 1061.3 500.3 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="1405.0" cy="523.8" rx="71.8" ry="6.6" fill="#30364c" opacity="0.5" />
      <path d="M1345.2 520.5 Q1369.1 516.7 1401.6 516.2 Q1436.1 517.2 1461.6 520.5 Q1427.6 523.5 1405.0 523.1 Q1375.1 522.6 1345.2 520.5 Z" fill="#b5c3e0" />
      <path d="M1375.1 521.8 Q1405.0 523.7 1461.6 520.5 Q1422.0 521.1 1375.1 521.8 Z" fill="#8d9bbf" opacity="0.6" />
      <ellipse cx="1335.6" cy="521.4" rx="18.5" ry="3.0" fill="#b5c3e0" opacity="0.8" />
      </g>
      <g id="harbour-season">
      <g className="harbour-winter-snow-far">
      <circle cx="275" cy="582" r="1.7" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="275" cy="-318" r="1.7" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="522" cy="120" r="1.4" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="522" cy="-780" r="1.4" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="1334" cy="388" r="1.6" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="1334" cy="-512" r="1.6" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="58" cy="855" r="1.3" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="58" cy="-45" r="1.3" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="4" cy="712" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="4" cy="-188" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="468" cy="605" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="468" cy="-295" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="62" cy="22" r="1.0" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="62" cy="-878" r="1.0" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="780" cy="702" r="1.2" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="780" cy="-198" r="1.2" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="59" cy="540" r="1.2" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="59" cy="-360" r="1.2" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="1015" cy="566" r="1.2" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="1015" cy="-334" r="1.2" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="448" cy="779" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="448" cy="-121" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="44" cy="426" r="1.7" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="44" cy="-474" r="1.7" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="1315" cy="102" r="1.1" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="1315" cy="-798" r="1.1" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="607" cy="123" r="1.6" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="607" cy="-777" r="1.6" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1025" cy="432" r="1.4" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1025" cy="-468" r="1.4" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="388" cy="310" r="1.2" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="388" cy="-590" r="1.2" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1022" cy="866" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="1022" cy="-34" r="1.8" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="70" cy="491" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="70" cy="-409" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="848" cy="680" r="1.1" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="848" cy="-220" r="1.1" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="1439" cy="794" r="1.5" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1439" cy="-106" r="1.5" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="898" cy="679" r="1.4" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="898" cy="-221" r="1.4" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1066" cy="860" r="1.3" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="1066" cy="-40" r="1.3" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="60" cy="480" r="1.0" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="60" cy="-420" r="1.0" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1259" cy="607" r="1.5" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1259" cy="-293" r="1.5" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="345" cy="514" r="1.2" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="345" cy="-386" r="1.2" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="408" cy="552" r="1.7" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="408" cy="-348" r="1.7" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="828" cy="526" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="828" cy="-374" r="1.3" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="723" cy="470" r="1.7" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="723" cy="-430" r="1.7" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1247" cy="746" r="1.0" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1247" cy="-154" r="1.0" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1049" cy="828" r="1.1" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1049" cy="-72" r="1.1" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="420" cy="436" r="1.8" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="420" cy="-464" r="1.8" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="746" cy="583" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="746" cy="-317" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="846" cy="496" r="1.7" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="846" cy="-404" r="1.7" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="3" cy="551" r="1.4" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="3" cy="-349" r="1.4" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="678" cy="469" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="678" cy="-431" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1301" cy="181" r="1.4" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="1301" cy="-719" r="1.4" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="187" cy="817" r="1.4" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="187" cy="-83" r="1.4" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="522" cy="33" r="1.7" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="522" cy="-867" r="1.7" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="170" cy="888" r="1.0" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="170" cy="-12" r="1.0" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="575" cy="255" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="575" cy="-645" r="1.2" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="378" cy="352" r="1.2" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="378" cy="-548" r="1.2" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="522" cy="540" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="522" cy="-360" r="1.8" fill="#ffffff" fillOpacity="0.53" />
      <circle cx="1327" cy="728" r="1.2" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1327" cy="-172" r="1.2" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1016" cy="485" r="1.1" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1016" cy="-415" r="1.1" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="703" cy="431" r="1.6" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="703" cy="-469" r="1.6" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="519" cy="747" r="1.4" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="519" cy="-153" r="1.4" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="1240" cy="442" r="1.7" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="1240" cy="-458" r="1.7" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="36" cy="406" r="1.1" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="36" cy="-494" r="1.1" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="328" cy="456" r="1.6" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="328" cy="-444" r="1.6" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="1115" cy="852" r="1.2" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="1115" cy="-48" r="1.2" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="1423" cy="528" r="1.4" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="1423" cy="-372" r="1.4" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="62" cy="404" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="62" cy="-496" r="1.5" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1351" cy="646" r="1.3" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="1351" cy="-254" r="1.3" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="257" cy="217" r="1.7" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="257" cy="-683" r="1.7" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="156" cy="317" r="1.7" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="156" cy="-583" r="1.7" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="324" cy="426" r="1.5" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="324" cy="-474" r="1.5" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="1148" cy="899" r="1.7" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="1148" cy="-1" r="1.7" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="445" cy="583" r="1.4" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="445" cy="-317" r="1.4" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1275" cy="521" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="1275" cy="-379" r="1.0" fill="#ffffff" fillOpacity="0.44" />
      <circle cx="202" cy="210" r="1.5" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="202" cy="-690" r="1.5" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1211" cy="198" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1211" cy="-702" r="1.4" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="798" cy="303" r="1.4" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="798" cy="-597" r="1.4" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="1253" cy="892" r="1.3" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1253" cy="-8" r="1.3" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="321" cy="205" r="1.7" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="321" cy="-695" r="1.7" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="1153" cy="801" r="1.1" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="1153" cy="-99" r="1.1" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="545" cy="690" r="1.1" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="545" cy="-210" r="1.1" fill="#ffffff" fillOpacity="0.48" />
      <circle cx="1121" cy="352" r="1.7" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1121" cy="-548" r="1.7" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1094" cy="496" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="1094" cy="-404" r="1.6" fill="#ffffff" fillOpacity="0.51" />
      <circle cx="133" cy="742" r="1.0" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="133" cy="-158" r="1.0" fill="#ffffff" fillOpacity="0.43" />
      <circle cx="341" cy="551" r="1.2" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="341" cy="-349" r="1.2" fill="#ffffff" fillOpacity="0.55" />
      <circle cx="1229" cy="518" r="1.7" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="1229" cy="-382" r="1.7" fill="#ffffff" fillOpacity="0.47" />
      <circle cx="696" cy="116" r="1.2" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="696" cy="-784" r="1.2" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="1236" cy="798" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="1236" cy="-102" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="277" cy="593" r="1.4" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="277" cy="-307" r="1.4" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="80" cy="416" r="1.1" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="80" cy="-484" r="1.1" fill="#ffffff" fillOpacity="0.57" />
      <circle cx="301" cy="848" r="1.1" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="301" cy="-52" r="1.1" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="1203" cy="800" r="1.7" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="1203" cy="-100" r="1.7" fill="#ffffff" fillOpacity="0.42" />
      <circle cx="1126" cy="229" r="1.5" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="1126" cy="-671" r="1.5" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="747" cy="302" r="1.5" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="747" cy="-598" r="1.5" fill="#ffffff" fillOpacity="0.59" />
      <circle cx="937" cy="283" r="1.1" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="937" cy="-617" r="1.1" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="605" cy="12" r="1.5" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="605" cy="-888" r="1.5" fill="#ffffff" fillOpacity="0.4" />
      <circle cx="846" cy="117" r="1.7" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="846" cy="-783" r="1.7" fill="#ffffff" fillOpacity="0.56" />
      <circle cx="384" cy="245" r="1.6" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="384" cy="-655" r="1.6" fill="#ffffff" fillOpacity="0.52" />
      <circle cx="331" cy="118" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="331" cy="-782" r="1.4" fill="#ffffff" fillOpacity="0.54" />
      <circle cx="325" cy="761" r="1.7" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="325" cy="-139" r="1.7" fill="#ffffff" fillOpacity="0.49" />
      <circle cx="774" cy="825" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="774" cy="-75" r="1.8" fill="#ffffff" fillOpacity="0.58" />
      <circle cx="602" cy="563" r="1.2" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="602" cy="-337" r="1.2" fill="#ffffff" fillOpacity="0.5" />
      <circle cx="205" cy="212" r="1.5" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="205" cy="-688" r="1.5" fill="#ffffff" fillOpacity="0.41" />
      <circle cx="21" cy="805" r="1.8" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="21" cy="-95" r="1.8" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1221" cy="327" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      <circle cx="1221" cy="-573" r="1.4" fill="#ffffff" fillOpacity="0.46" />
      </g>
      <g className="harbour-winter-snow-mid">
      <circle cx="115" cy="93" r="1.9" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="115" cy="-807" r="1.9" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="1371" cy="874" r="2.1" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1371" cy="-26" r="2.1" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1242" cy="36" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="1242" cy="-864" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="882" cy="653" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="882" cy="-247" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="1042" cy="380" r="2.3" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="1042" cy="-520" r="2.3" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="549" cy="36" r="2.7" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="549" cy="-864" r="2.7" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="652" cy="389" r="2.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="652" cy="-511" r="2.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="336" cy="573" r="2.0" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="336" cy="-327" r="2.0" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="361" cy="332" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="361" cy="-568" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="736" cy="526" r="2.5" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="736" cy="-374" r="2.5" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="912" cy="815" r="2.2" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="912" cy="-85" r="2.2" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="745" cy="808" r="2.4" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="745" cy="-92" r="2.4" fill="#ffffff" fillOpacity="0.67" />
      <circle cx="912" cy="165" r="2.8" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="912" cy="-735" r="2.8" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="944" cy="670" r="2.3" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="944" cy="-230" r="2.3" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="1020" cy="512" r="2.3" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1020" cy="-388" r="2.3" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1355" cy="465" r="2.7" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="1355" cy="-435" r="2.7" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="1162" cy="743" r="2.7" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="1162" cy="-157" r="2.7" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="996" cy="674" r="2.0" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="996" cy="-226" r="2.0" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="1432" cy="855" r="2.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="1432" cy="-45" r="2.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="549" cy="791" r="2.7" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="549" cy="-109" r="2.7" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="1032" cy="575" r="2.3" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1032" cy="-325" r="2.3" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="1204" cy="416" r="2.1" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="1204" cy="-484" r="2.1" fill="#ffffff" fillOpacity="0.64" />
      <circle cx="1048" cy="375" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1048" cy="-525" r="2.7" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="154" cy="803" r="2.6" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="154" cy="-97" r="2.6" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="391" cy="762" r="1.9" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="391" cy="-138" r="1.9" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="100" cy="279" r="2.4" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="100" cy="-621" r="2.4" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="217" cy="772" r="2.3" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="217" cy="-128" r="2.3" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="501" cy="844" r="2.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="501" cy="-56" r="2.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="866" cy="734" r="2.6" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="866" cy="-166" r="2.6" fill="#ffffff" fillOpacity="0.61" />
      <circle cx="737" cy="176" r="2.0" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="737" cy="-724" r="2.0" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="235" cy="69" r="1.8" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="235" cy="-831" r="1.8" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="43" cy="382" r="2.1" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="43" cy="-518" r="2.1" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="321" cy="752" r="2.0" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="321" cy="-148" r="2.0" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="789" cy="603" r="1.8" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="789" cy="-297" r="1.8" fill="#ffffff" fillOpacity="0.8" />
      <circle cx="310" cy="37" r="1.8" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="310" cy="-863" r="1.8" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="1285" cy="760" r="2.5" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="1285" cy="-140" r="2.5" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="1000" cy="31" r="2.1" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="1000" cy="-869" r="2.1" fill="#ffffff" fillOpacity="0.71" />
      <circle cx="1239" cy="757" r="1.8" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="1239" cy="-143" r="1.8" fill="#ffffff" fillOpacity="0.65" />
      <circle cx="822" cy="883" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="822" cy="-17" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="461" cy="95" r="2.5" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="461" cy="-805" r="2.5" fill="#ffffff" fillOpacity="0.66" />
      <circle cx="208" cy="24" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="208" cy="-876" r="2.2" fill="#ffffff" fillOpacity="0.77" />
      <circle cx="261" cy="530" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="261" cy="-370" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="1054" cy="335" r="1.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="1054" cy="-565" r="1.9" fill="#ffffff" fillOpacity="0.79" />
      <circle cx="530" cy="268" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="530" cy="-632" r="2.4" fill="#ffffff" fillOpacity="0.68" />
      <circle cx="36" cy="716" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="36" cy="-184" r="2.4" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="116" cy="259" r="1.8" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="116" cy="-641" r="1.8" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="196" cy="464" r="2.4" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="196" cy="-436" r="2.4" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="64" cy="252" r="2.0" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="64" cy="-648" r="2.0" fill="#ffffff" fillOpacity="0.69" />
      <circle cx="513" cy="82" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="513" cy="-818" r="2.4" fill="#ffffff" fillOpacity="0.72" />
      <circle cx="1277" cy="726" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="1277" cy="-174" r="2.2" fill="#ffffff" fillOpacity="0.74" />
      <circle cx="570" cy="538" r="2.6" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="570" cy="-362" r="2.6" fill="#ffffff" fillOpacity="0.63" />
      <circle cx="787" cy="418" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="787" cy="-482" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="179" cy="246" r="1.9" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="179" cy="-654" r="1.9" fill="#ffffff" fillOpacity="0.6" />
      <circle cx="474" cy="107" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="474" cy="-793" r="2.0" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="951" cy="464" r="2.1" fill="#ffffff" fillOpacity="0.73" />
      <circle cx="951" cy="-436" r="2.1" fill="#ffffff" fillOpacity="0.73" />
      </g>
      <g className="harbour-winter-snow-near">
      <circle cx="487" cy="606" r="3.9" fill="#ffffff" fillOpacity="0.82" />
      <circle cx="487" cy="-294" r="3.9" fill="#ffffff" fillOpacity="0.82" />
      <circle cx="1236" cy="485" r="4.0" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1236" cy="-415" r="4.0" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="26" cy="857" r="3.8" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="26" cy="-43" r="3.8" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="392" cy="734" r="3.8" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="392" cy="-166" r="3.8" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="975" cy="406" r="4.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="975" cy="-494" r="4.0" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="1300" cy="155" r="4.4" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="1300" cy="-745" r="4.4" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="31" cy="687" r="4.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="31" cy="-213" r="4.2" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="1210" cy="43" r="3.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="1210" cy="-857" r="3.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="551" cy="484" r="4.0" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="551" cy="-416" r="4.0" fill="#ffffff" fillOpacity="0.93" />
      <circle cx="793" cy="731" r="4.3" fill="#ffffff" fillOpacity="0.84" />
      <circle cx="793" cy="-169" r="4.3" fill="#ffffff" fillOpacity="0.84" />
      <circle cx="1181" cy="455" r="4.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="1181" cy="-445" r="4.5" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="748" cy="99" r="3.1" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="748" cy="-801" r="3.1" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="528" cy="688" r="3.7" fill="#ffffff" fillOpacity="0.88" />
      <circle cx="528" cy="-212" r="3.7" fill="#ffffff" fillOpacity="0.88" />
      <circle cx="616" cy="431" r="3.8" fill="#ffffff" fillOpacity="0.83" />
      <circle cx="616" cy="-469" r="3.8" fill="#ffffff" fillOpacity="0.83" />
      <circle cx="718" cy="546" r="3.9" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="718" cy="-354" r="3.9" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="689" cy="698" r="4.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="689" cy="-202" r="4.5" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="572" cy="620" r="4.1" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="572" cy="-280" r="4.1" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="668" cy="554" r="4.4" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="668" cy="-346" r="4.4" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="1342" cy="216" r="4.0" fill="#ffffff" fillOpacity="0.95" />
      <circle cx="1342" cy="-684" r="4.0" fill="#ffffff" fillOpacity="0.95" />
      <circle cx="546" cy="291" r="3.2" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="546" cy="-609" r="3.2" fill="#ffffff" fillOpacity="0.85" />
      <circle cx="1308" cy="495" r="3.1" fill="#ffffff" fillOpacity="0.91" />
      <circle cx="1308" cy="-405" r="3.1" fill="#ffffff" fillOpacity="0.91" />
      <circle cx="840" cy="154" r="3.0" fill="#ffffff" fillOpacity="0.84" />
      <circle cx="840" cy="-746" r="3.0" fill="#ffffff" fillOpacity="0.84" />
      <circle cx="850" cy="893" r="3.2" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="850" cy="-7" r="3.2" fill="#ffffff" fillOpacity="0.87" />
      <circle cx="92" cy="386" r="4.1" fill="#ffffff" fillOpacity="0.82" />
      <circle cx="92" cy="-514" r="4.1" fill="#ffffff" fillOpacity="0.82" />
      <circle cx="571" cy="517" r="3.4" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="571" cy="-383" r="3.4" fill="#ffffff" fillOpacity="0.76" />
      <circle cx="14" cy="78" r="3.2" fill="#ffffff" fillOpacity="0.86" />
      <circle cx="14" cy="-822" r="3.2" fill="#ffffff" fillOpacity="0.86" />
      </g>
      </g>
    </Harbour>
  );
}
