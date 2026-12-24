/** The Room in Autumn: dusk, rain on the glass, leaves falling, two thinning trees on the right.
 *  Generated from the canvas board "Room, Autumn" (SeasonRoomAutumn.dc.html); its moving layers are the classes in autumn.css and room.css.
 *  The haze in its upper sky (#450) is one image, drawn once by scripts/autumn-haze.ts: its blurs were too heavy to move as shapes. */
import haze from "./autumn-haze.webp";
import { MantelLamp, MantelLampDefs, MantelPlant } from "./Mantel";
import Room from "./Room";
import "./autumn.css";

/** On the mantel: the lamp, lit, and the plant in its autumn leaves. */
function Mantel() {
  return (
    <>
      <MantelLamp />
      <MantelPlant season="autumn" shadow={14} />
    </>
  );
}

export default function AutumnRoom() {
  return (
    <Room mantel={<Mantel />} leftLight shadows={{ from: "hearth", strength: 0.48 }}
      defs={
        <>
          <MantelLampDefs />
          <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2446" />
          <stop offset="0.5" stopColor="#5e3d5e" />
          <stop offset="0.82" stopColor="#b8674a" />
          <stop offset="1" stopColor="#eaa262" />
          </linearGradient>
          <linearGradient id="haze4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9a56e" stopOpacity="0" />
          <stop offset="1" stopColor="#e9a56e" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="sun4" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
          </radialGradient>
        </>
      }
    >
      <rect x="40" y="0" width="1250" height="600" fill="url(#sky4)" />
      <circle cx="760" cy="470" r="260" fill="url(#sun4)" />
      {/* The haze's pattern twice, side by side, from when it slid; it stands still now (#474). */}
      <image id="autumn-haze" href={haze} x="-1210" y="0" width="2500" height="320" opacity="0.55" />
      <g transform="translate(40 0)" filter="url(#soft4)" opacity="0.9">
      <g id="far">
      <rect x="0" y="298" width="24" height="126" fill="#6a5a7e" />
      <rect x="6" y="288" width="12" height="12" fill="#6a5a7e" />
      <rect x="27" y="317" width="37" height="107" fill="#6a5a7e" />
      <rect x="33" y="325" width="3" height="4" fill="#f6d7a0" opacity="0.76" />
      <rect x="51" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.80" />
      <rect x="69" y="363" width="39" height="61" fill="#6a5a7e" />
      <rect x="75" y="371" width="3" height="4" fill="#f6d7a0" opacity="0.70" />
      <rect x="111" y="339" width="56" height="85" fill="#6a5a7e" />
      <rect x="117" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.58" />
      <rect x="144" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.65" />
      <rect x="170" y="358" width="24" height="66" fill="#6a5a7e" />
      <rect x="176" y="348" width="12" height="12" fill="#6a5a7e" />
      <rect x="176" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.65" />
      <rect x="197" y="359" width="55" height="65" fill="#6a5a7e" />
      <rect x="212" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="203" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.63" />
      <rect x="230" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.87" />
      <rect x="212" y="400" width="3" height="4" fill="#f6d7a0" opacity="0.96" />
      <rect x="254" y="303" width="55" height="121" fill="#6a5a7e" />
      <rect x="278" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.79" />
      <rect x="312" y="321" width="32" height="103" fill="#6a5a7e" />
      <rect x="318" y="329" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="327" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.82" />
      <rect x="318" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="327" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.55" />
      <rect x="347" y="291" width="40" height="133" fill="#6a5a7e" />
      <rect x="362" y="310" width="3" height="4" fill="#f6d7a0" opacity="0.91" />
      <rect x="362" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="371" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="353" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="362" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.97" />
      <rect x="391" y="329" width="41" height="95" fill="#6a5a7e" />
      <rect x="415" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.95" />
      <rect x="406" y="403" width="3" height="4" fill="#ffe9c2" opacity="0.91" />
      <rect x="438" y="341" width="43" height="83" fill="#6a5a7e" />
      <rect x="462" y="393" width="3" height="4" fill="#f6d7a0" opacity="0.96" />
      <rect x="444" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="453" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.95" />
      <rect x="484" y="318" width="58" height="106" fill="#6a5a7e" />
      <rect x="498" y="308" width="29" height="12" fill="#6a5a7e" />
      <rect x="490" y="326" width="3" height="4" fill="#f6d7a0" opacity="0.56" />
      <rect x="526" y="348" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="526" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="517" y="381" width="3" height="4" fill="#ffe9c2" opacity="0.78" />
      <rect x="549" y="375" width="58" height="49" fill="#6a5a7e" />
      <rect x="563" y="365" width="29" height="12" fill="#6a5a7e" />
      <rect x="564" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.80" />
      <rect x="564" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.59" />
      <rect x="613" y="317" width="42" height="107" fill="#6a5a7e" />
      <rect x="637" y="347" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="637" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="628" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.93" />
      <rect x="619" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="661" y="291" width="24" height="133" fill="#6a5a7e" />
      <rect x="667" y="281" width="12" height="12" fill="#6a5a7e" />
      <rect x="667" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="688" y="302" width="55" height="122" fill="#6a5a7e" />
      <rect x="721" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.64" />
      <rect x="730" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="748" y="366" width="44" height="58" fill="#6a5a7e" />
      <rect x="759" y="356" width="22" height="12" fill="#6a5a7e" />
      <rect x="754" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.84" />
      <rect x="754" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.72" />
      <rect x="763" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="781" y="396" width="3" height="4" fill="#ffe9c2" opacity="0.67" />
      <rect x="795" y="328" width="45" height="96" fill="#6a5a7e" />
      <rect x="801" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.69" />
      <rect x="819" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.78" />
      <rect x="846" y="376" width="48" height="48" fill="#6a5a7e" />
      <rect x="852" y="406" width="3" height="4" fill="#ffe9c2" opacity="0.84" />
      <rect x="901" y="324" width="44" height="100" fill="#6a5a7e" />
      <rect x="912" y="314" width="22" height="12" fill="#6a5a7e" />
      <rect x="934" y="332" width="3" height="4" fill="#f6d7a0" opacity="0.90" />
      <rect x="916" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="916" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="934" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.56" />
      <rect x="916" y="398" width="3" height="4" fill="#f6d7a0" opacity="0.85" />
      <rect x="947" y="353" width="51" height="71" fill="#6a5a7e" />
      <rect x="962" y="361" width="3" height="4" fill="#ffe9c2" opacity="0.96" />
      <rect x="953" y="372" width="3" height="4" fill="#f6d7a0" opacity="0.57" />
      <rect x="953" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="971" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.73" />
      <rect x="1005" y="316" width="46" height="108" fill="#6a5a7e" />
      <rect x="1016" y="306" width="23" height="12" fill="#6a5a7e" />
      <rect x="1029" y="346" width="3" height="4" fill="#f6d7a0" opacity="0.63" />
      <rect x="1029" y="368" width="3" height="4" fill="#f6d7a0" opacity="0.92" />
      <rect x="1020" y="379" width="3" height="4" fill="#f6d7a0" opacity="0.75" />
      <rect x="1011" y="390" width="3" height="4" fill="#ffe9c2" opacity="0.87" />
      <rect x="1053" y="372" width="28" height="52" fill="#6a5a7e" />
      <rect x="1060" y="362" width="14" height="12" fill="#6a5a7e" />
      <rect x="1068" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="1087" y="303" width="48" height="121" fill="#6a5a7e" />
      <rect x="1099" y="293" width="24" height="12" fill="#6a5a7e" />
      <rect x="1120" y="377" width="3" height="4" fill="#f6d7a0" opacity="0.89" />
      <rect x="1102" y="388" width="3" height="4" fill="#f6d7a0" opacity="0.97" />
      <rect x="1111" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.85" />
      <rect x="1120" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.71" />
      <rect x="1141" y="343" width="27" height="81" fill="#6a5a7e" />
      <rect x="1147" y="333" width="13" height="12" fill="#6a5a7e" />
      <rect x="1147" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.74" />
      <rect x="1156" y="384" width="3" height="4" fill="#f6d7a0" opacity="0.81" />
      <rect x="1147" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.57" />
      <rect x="1173" y="293" width="30" height="131" fill="#6a5a7e" />
      <rect x="1188" y="345" width="3" height="4" fill="#f6d7a0" opacity="0.83" />
      <rect x="1188" y="356" width="3" height="4" fill="#ffe9c2" opacity="0.59" />
      <rect x="1179" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.86" />
      <rect x="1179" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.62" />
      <rect x="1205" y="335" width="29" height="89" fill="#6a5a7e" />
      <rect x="1237" y="344" width="29" height="80" fill="#6a5a7e" />
      <rect x="1252" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.98" />
      <rect x="1271" y="330" width="24" height="94" fill="#6a5a7e" />
      <rect x="1277" y="320" width="12" height="12" fill="#6a5a7e" />
      <rect x="1297" y="311" width="24" height="113" fill="#6a5a7e" />
      </g>
      <g id="mid">
      <rect x="0" y="400" width="40" height="74" fill="#55425f" />
      <rect x="10" y="390" width="20" height="12" fill="#55425f" />
      <rect x="18" y="422" width="5" height="6" fill="#f2c27c" opacity="0.86" />
      <rect x="46" y="342" width="65" height="132" fill="#55425f" />
      <rect x="62" y="332" width="32" height="12" fill="#55425f" />
      <rect x="76" y="378" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="64" y="392" width="5" height="6" fill="#f2c27c" opacity="0.57" />
      <rect x="88" y="406" width="5" height="6" fill="#ffdda8" opacity="0.94" />
      <rect x="52" y="434" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="64" y="434" width="5" height="6" fill="#f2c27c" opacity="0.97" />
      <rect x="76" y="434" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="52" y="448" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="116" y="305" width="58" height="169" fill="#55425f" />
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
      <rect x="178" y="333" width="83" height="141" fill="#55425f" />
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
      <rect x="267" y="388" width="81" height="86" fill="#55425f" />
      <rect x="287" y="378" width="40" height="12" fill="#55425f" />
      <rect x="285" y="396" width="5" height="6" fill="#ffdda8" opacity="0.93" />
      <rect x="273" y="424" width="5" height="6" fill="#ffdda8" opacity="0.74" />
      <rect x="297" y="424" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="309" y="452" width="5" height="6" fill="#f2c27c" opacity="0.71" />
      <rect x="353" y="396" width="83" height="78" fill="#55425f" />
      <rect x="373" y="386" width="41" height="12" fill="#55425f" />
      <rect x="371" y="418" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="395" y="418" width="5" height="6" fill="#ffdda8" opacity="0.62" />
      <rect x="407" y="432" width="5" height="6" fill="#f2c27c" opacity="0.96" />
      <rect x="383" y="446" width="5" height="6" fill="#f2c27c" opacity="0.75" />
      <rect x="439" y="363" width="41" height="111" fill="#55425f" />
      <rect x="483" y="340" width="76" height="134" fill="#55425f" />
      <rect x="525" y="348" width="5" height="6" fill="#ffdda8" opacity="0.85" />
      <rect x="501" y="404" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="525" y="404" width="5" height="6" fill="#f2c27c" opacity="0.80" />
      <rect x="489" y="418" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="513" y="418" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="525" y="418" width="5" height="6" fill="#f2c27c" opacity="0.67" />
      <rect x="566" y="304" width="43" height="170" fill="#55425f" />
      <rect x="576" y="294" width="21" height="12" fill="#55425f" />
      <rect x="572" y="354" width="5" height="6" fill="#ffdda8" opacity="0.73" />
      <rect x="572" y="396" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="612" y="305" width="84" height="169" fill="#55425f" />
      <rect x="633" y="295" width="42" height="12" fill="#55425f" />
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
      <rect x="702" y="317" width="87" height="157" fill="#55425f" />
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
      <rect x="792" y="338" width="67" height="136" fill="#55425f" />
      <rect x="810" y="346" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="810" y="360" width="5" height="6" fill="#ffdda8" opacity="0.98" />
      <rect x="822" y="388" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="822" y="402" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="798" y="416" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="822" y="416" width="5" height="6" fill="#ffdda8" opacity="0.95" />
      <rect x="810" y="430" width="5" height="6" fill="#f2c27c" opacity="0.61" />
      <rect x="864" y="362" width="79" height="112" fill="#55425f" />
      <rect x="883" y="352" width="39" height="12" fill="#55425f" />
      <rect x="882" y="370" width="5" height="6" fill="#f2c27c" opacity="0.68" />
      <rect x="894" y="370" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="882" y="384" width="5" height="6" fill="#ffdda8" opacity="0.92" />
      <rect x="906" y="398" width="5" height="6" fill="#f2c27c" opacity="0.99" />
      <rect x="870" y="412" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="870" y="440" width="5" height="6" fill="#f2c27c" opacity="0.97" />
      <rect x="894" y="440" width="5" height="6" fill="#f2c27c" opacity="0.66" />
      <rect x="870" y="454" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="894" y="454" width="5" height="6" fill="#f2c27c" opacity="0.92" />
      <rect x="947" y="320" width="53" height="154" fill="#55425f" />
      <rect x="953" y="328" width="5" height="6" fill="#f2c27c" opacity="0.83" />
      <rect x="977" y="342" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="965" y="454" width="5" height="6" fill="#f2c27c" opacity="0.76" />
      <rect x="1005" y="339" width="81" height="135" fill="#55425f" />
      <rect x="1047" y="347" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="1059" y="347" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="1059" y="361" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="1071" y="375" width="5" height="6" fill="#ffdda8" opacity="0.86" />
      <rect x="1035" y="389" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="1059" y="389" width="5" height="6" fill="#f2c27c" opacity="0.59" />
      <rect x="1011" y="431" width="5" height="6" fill="#f2c27c" opacity="0.99" />
      <rect x="1023" y="445" width="5" height="6" fill="#f2c27c" opacity="0.85" />
      <rect x="1092" y="379" width="63" height="95" fill="#55425f" />
      <rect x="1098" y="401" width="5" height="6" fill="#f2c27c" opacity="0.98" />
      <rect x="1134" y="401" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1098" y="415" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1110" y="415" width="5" height="6" fill="#f2c27c" opacity="0.77" />
      <rect x="1122" y="415" width="5" height="6" fill="#f2c27c" opacity="0.78" />
      <rect x="1134" y="429" width="5" height="6" fill="#ffdda8" opacity="0.87" />
      <rect x="1162" y="407" width="81" height="67" fill="#55425f" />
      <rect x="1192" y="415" width="5" height="6" fill="#ffdda8" opacity="0.61" />
      <rect x="1192" y="429" width="5" height="6" fill="#f2c27c" opacity="0.94" />
      <rect x="1168" y="443" width="5" height="6" fill="#f2c27c" opacity="0.90" />
      <rect x="1216" y="443" width="5" height="6" fill="#f2c27c" opacity="0.93" />
      <rect x="1245" y="339" width="53" height="135" fill="#55425f" />
      <rect x="1275" y="347" width="5" height="6" fill="#f2c27c" opacity="0.73" />
      <rect x="1251" y="361" width="5" height="6" fill="#ffdda8" opacity="0.72" />
      <rect x="1275" y="361" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      <rect x="1251" y="375" width="5" height="6" fill="#f2c27c" opacity="0.70" />
      <rect x="1251" y="389" width="5" height="6" fill="#f2c27c" opacity="0.63" />
      <rect x="1275" y="431" width="5" height="6" fill="#ffdda8" opacity="0.83" />
      <rect x="1305" y="399" width="39" height="75" fill="#55425f" />
      <rect x="1314" y="389" width="19" height="12" fill="#55425f" />
      <rect x="1323" y="407" width="5" height="6" fill="#ffdda8" opacity="0.66" />
      <rect x="1311" y="421" width="5" height="6" fill="#f2c27c" opacity="0.84" />
      </g>
      <g id="near">
      <rect x="0" y="413" width="136" height="131" fill="#3e2f45" />
      <rect x="34" y="403" width="68" height="12" fill="#3e2f45" />
      <rect x="102" y="421" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect className="flick" x="118" y="457" width="7" height="9" fill="#ffd28a" opacity="0.90" />
      <rect className="flick" x="54" y="475" width="7" height="9" fill="#ffd28a" opacity="0.75" />
      <rect className="flick" x="86" y="475" width="7" height="9" fill="#ffd28a" opacity="0.96" />
      <rect x="6" y="511" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect x="118" y="511" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="142" y="400" width="66" height="144" fill="#3e2f45" />
      <rect x="158" y="390" width="33" height="12" fill="#3e2f45" />
      <rect x="148" y="498" width="7" height="9" fill="#f0b35a" opacity="0.96" />
      <rect x="164" y="498" width="7" height="9" fill="#f0b35a" opacity="0.85" />
      <rect x="148" y="516" width="7" height="9" fill="#f0b35a" opacity="0.72" />
      <rect x="214" y="392" width="83" height="152" fill="#3e2f45" />
      <rect x="234" y="382" width="41" height="12" fill="#3e2f45" />
      <rect className="flick" x="252" y="400" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect x="236" y="418" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="252" y="418" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="268" y="418" width="7" height="9" fill="#f0b35a" opacity="0.71" />
      <rect className="flick" x="236" y="436" width="7" height="9" fill="#ffd28a" opacity="0.70" />
      <rect x="252" y="472" width="7" height="9" fill="#f0b35a" opacity="0.58" />
      <rect className="flick" x="268" y="472" width="7" height="9" fill="#ffd28a" opacity="0.90" />
      <rect x="252" y="490" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect x="302" y="430" width="87" height="114" fill="#3e2f45" />
      <rect x="323" y="420" width="43" height="12" fill="#3e2f45" />
      <rect className="flick" x="340" y="474" width="7" height="9" fill="#ffd28a" opacity="0.67" />
      <rect className="flick" x="340" y="492" width="7" height="9" fill="#ffd28a" opacity="0.84" />
      <rect x="391" y="438" width="77" height="106" fill="#3e2f45" />
      <rect x="410" y="428" width="38" height="12" fill="#3e2f45" />
      <rect x="445" y="446" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="397" y="464" width="7" height="9" fill="#f0b35a" opacity="0.57" />
      <rect x="413" y="464" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="429" y="464" width="7" height="9" fill="#f0b35a" opacity="0.91" />
      <rect x="413" y="482" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="429" y="482" width="7" height="9" fill="#f0b35a" opacity="0.62" />
      <rect x="445" y="482" width="7" height="9" fill="#f0b35a" opacity="0.76" />
      <rect x="429" y="518" width="7" height="9" fill="#f0b35a" opacity="0.90" />
      <rect x="475" y="461" width="94" height="83" fill="#3e2f45" />
      <rect x="545" y="469" width="7" height="9" fill="#f0b35a" opacity="0.61" />
      <rect x="497" y="487" width="7" height="9" fill="#f0b35a" opacity="0.84" />
      <rect className="flick" x="481" y="505" width="7" height="9" fill="#ffd28a" opacity="0.59" />
      <rect x="529" y="505" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="545" y="505" width="7" height="9" fill="#f0b35a" opacity="0.59" />
      <rect x="575" y="457" width="93" height="87" fill="#3e2f45" />
      <rect x="598" y="447" width="46" height="12" fill="#3e2f45" />
      <rect className="flick" x="581" y="483" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      <rect x="613" y="483" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect x="629" y="483" width="7" height="9" fill="#f0b35a" opacity="0.56" />
      <rect x="629" y="501" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect className="flick" x="629" y="519" width="7" height="9" fill="#ffd28a" opacity="0.82" />
      <rect x="673" y="361" width="129" height="183" fill="#3e2f45" />
      <rect x="679" y="369" width="7" height="9" fill="#f0b35a" opacity="0.92" />
      <rect x="695" y="369" width="7" height="9" fill="#f0b35a" opacity="0.93" />
      <rect className="flick" x="759" y="369" width="7" height="9" fill="#ffd28a" opacity="0.97" />
      <rect className="flick" x="743" y="387" width="7" height="9" fill="#ffd28a" opacity="0.96" />
      <rect x="711" y="405" width="7" height="9" fill="#f0b35a" opacity="0.62" />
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
      <rect x="806" y="444" width="133" height="100" fill="#3e2f45" />
      <rect x="839" y="434" width="66" height="12" fill="#3e2f45" />
      <rect x="812" y="470" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect className="flick" x="844" y="470" width="7" height="9" fill="#ffd28a" opacity="0.88" />
      <rect className="flick" x="860" y="470" width="7" height="9" fill="#ffd28a" opacity="0.72" />
      <rect x="908" y="470" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="812" y="488" width="7" height="9" fill="#f0b35a" opacity="0.70" />
      <rect x="828" y="488" width="7" height="9" fill="#f0b35a" opacity="0.81" />
      <rect x="946" y="434" width="106" height="110" fill="#3e2f45" />
      <rect className="flick" x="968" y="442" width="7" height="9" fill="#ffd28a" opacity="0.86" />
      <rect x="1000" y="442" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      <rect x="952" y="478" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect x="1032" y="478" width="7" height="9" fill="#f0b35a" opacity="0.67" />
      <rect className="flick" x="1000" y="496" width="7" height="9" fill="#ffd28a" opacity="0.86" />
      <rect x="984" y="514" width="7" height="9" fill="#f0b35a" opacity="0.78" />
      <rect x="1000" y="514" width="7" height="9" fill="#f0b35a" opacity="0.60" />
      <rect x="1057" y="378" width="66" height="166" fill="#3e2f45" />
      <rect x="1073" y="368" width="33" height="12" fill="#3e2f45" />
      <rect x="1063" y="422" width="7" height="9" fill="#f0b35a" opacity="0.83" />
      <rect className="flick" x="1095" y="440" width="7" height="9" fill="#ffd28a" opacity="0.94" />
      <rect x="1063" y="458" width="7" height="9" fill="#f0b35a" opacity="0.87" />
      <rect x="1095" y="458" width="7" height="9" fill="#f0b35a" opacity="0.82" />
      <rect className="flick" x="1079" y="476" width="7" height="9" fill="#ffd28a" opacity="0.64" />
      <rect x="1129" y="403" width="99" height="141" fill="#3e2f45" />
      <rect className="flick" x="1135" y="429" width="7" height="9" fill="#ffd28a" opacity="0.97" />
      <rect x="1183" y="429" width="7" height="9" fill="#f0b35a" opacity="0.60" />
      <rect className="flick" x="1199" y="429" width="7" height="9" fill="#ffd28a" opacity="0.57" />
      <rect x="1151" y="483" width="7" height="9" fill="#f0b35a" opacity="0.89" />
      <rect x="1199" y="483" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect className="flick" x="1199" y="501" width="7" height="9" fill="#ffd28a" opacity="0.57" />
      <rect x="1234" y="433" width="124" height="111" fill="#3e2f45" />
      <rect x="1288" y="441" width="7" height="9" fill="#f0b35a" opacity="0.64" />
      <rect x="1336" y="441" width="7" height="9" fill="#f0b35a" opacity="0.77" />
      <rect x="1256" y="477" width="7" height="9" fill="#f0b35a" opacity="0.86" />
      <rect className="flick" x="1320" y="495" width="7" height="9" fill="#ffd28a" opacity="0.66" />
      <rect x="1336" y="513" width="7" height="9" fill="#f0b35a" opacity="0.74" />
      </g>

      </g>
      <rect x="40" y="200" width="1250" height="400" fill="url(#haze4)" />
      <g id="autumn-ground">
      <defs>
      <linearGradient id="autumnground4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#a98152" />
      <stop offset="1" stopColor="#806040" />
      </linearGradient>
      </defs>
      <rect x="40" y="545" width="1250" height="57" fill="url(#autumnground4)" />
      <rect x="40" y="544" width="1250" height="3" fill="#c09a64" opacity="0.5" />
      <defs>
      <radialGradient id="autumntreeshade4" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#3a281c" stopOpacity="0.42" />
      <stop offset="1" stopColor="#3a281c" stopOpacity="0" />
      </radialGradient>
      </defs>
      <ellipse cx="1050" cy="597" rx="92" ry="13" fill="url(#autumntreeshade4)" />
      <ellipse cx="1238" cy="597" rx="100" ry="13" fill="url(#autumntreeshade4)" />
      <ellipse cx="94.8" cy="585.0" rx="2.9" ry="1.3" fill="#b5562b" transform="rotate(28 94.8 585.0)" />
      <ellipse cx="85.3" cy="587.4" rx="2.9" ry="1.7" fill="#9a4a26" transform="rotate(-33 85.3 587.4)" />
      <ellipse cx="81.5" cy="588.8" rx="3.5" ry="1.9" fill="#a25a28" transform="rotate(-29 81.5 588.8)" />
      <ellipse cx="80.7" cy="588.5" rx="4.4" ry="2.3" fill="#c9813a" transform="rotate(2 80.7 588.5)" />
      <ellipse cx="91.7" cy="586.7" rx="3.1" ry="1.8" fill="#cc9a54" transform="rotate(34 91.7 586.7)" />
      <ellipse cx="102.5" cy="589.7" rx="2.7" ry="1.3" fill="#c9813a" transform="rotate(-14 102.5 589.7)" />
      <ellipse cx="81.9" cy="588.2" rx="3.4" ry="1.6" fill="#a25a28" transform="rotate(16 81.9 588.2)" />
      <ellipse cx="102.0" cy="588.9" rx="4.2" ry="2.5" fill="#c9813a" transform="rotate(2 102.0 588.9)" />
      <ellipse cx="101.6" cy="588.9" rx="2.7" ry="1.4" fill="#8c3d22" transform="rotate(33 101.6 588.9)" />
      <ellipse cx="149.5" cy="573.6" rx="3.2" ry="1.6" fill="#9a4a26" transform="rotate(-28 149.5 573.6)" />
      <ellipse cx="157.5" cy="577.0" rx="3.0" ry="1.7" fill="#a25a28" transform="rotate(-3 157.5 577.0)" />
      <ellipse cx="139.4" cy="577.7" rx="4.4" ry="2.5" fill="#9a4a26" transform="rotate(-28 139.4 577.7)" />
      <ellipse cx="154.4" cy="576.6" rx="3.2" ry="2.0" fill="#c9813a" transform="rotate(-26 154.4 576.6)" />
      <ellipse cx="148.8" cy="572.9" rx="3.5" ry="2.1" fill="#a25a28" transform="rotate(-25 148.8 572.9)" />
      <ellipse cx="144.0" cy="574.5" rx="3.9" ry="2.5" fill="#c9813a" transform="rotate(2 144.0 574.5)" />
      <ellipse cx="141.2" cy="575.4" rx="2.9" ry="1.3" fill="#a25a28" transform="rotate(25 141.2 575.4)" />
      <ellipse cx="144.2" cy="576.5" rx="3.8" ry="2.2" fill="#b5562b" transform="rotate(-26 144.2 576.5)" />
      <ellipse cx="149.6" cy="572.6" rx="3.8" ry="2.1" fill="#b5562b" transform="rotate(-8 149.6 572.6)" />
      <ellipse cx="417.4" cy="590.6" rx="3.3" ry="1.5" fill="#cc9a54" transform="rotate(34 417.4 590.6)" />
      <ellipse cx="389.4" cy="593.3" rx="2.7" ry="1.3" fill="#a25a28" transform="rotate(-34 389.4 593.3)" />
      <ellipse cx="426.6" cy="592.9" rx="4.2" ry="2.7" fill="#8c3d22" transform="rotate(-17 426.6 592.9)" />
      <ellipse cx="405.2" cy="590.5" rx="3.6" ry="2.1" fill="#a25a28" transform="rotate(11 405.2 590.5)" />
      <ellipse cx="386.2" cy="593.4" rx="3.8" ry="2.0" fill="#cc9a54" transform="rotate(1 386.2 593.4)" />
      <ellipse cx="380.8" cy="593.7" rx="4.2" ry="2.5" fill="#8c3d22" transform="rotate(8 380.8 593.7)" />
      <ellipse cx="406.6" cy="593.0" rx="4.3" ry="2.0" fill="#cc9a54" transform="rotate(-14 406.6 593.0)" />
      <ellipse cx="381.2" cy="593.2" rx="3.2" ry="1.7" fill="#9a4a26" transform="rotate(-1 381.2 593.2)" />
      <ellipse cx="404.4" cy="592.4" rx="4.2" ry="2.5" fill="#b5562b" transform="rotate(-36 404.4 592.4)" />
      <ellipse cx="400.4" cy="588.5" rx="3.1" ry="1.8" fill="#cc9a54" transform="rotate(6 400.4 588.5)" />
      <ellipse cx="385.2" cy="593.9" rx="3.5" ry="2.1" fill="#c9813a" transform="rotate(-13 385.2 593.9)" />
      <ellipse cx="391.7" cy="592.6" rx="4.5" ry="2.1" fill="#c9813a" transform="rotate(-32 391.7 592.6)" />
      <ellipse cx="429.2" cy="593.4" rx="4.0" ry="2.5" fill="#cc9a54" transform="rotate(-5 429.2 593.4)" />
      <ellipse cx="411.2" cy="592.0" rx="2.7" ry="1.3" fill="#cc9a54" transform="rotate(-40 411.2 592.0)" />
      <ellipse cx="429.9" cy="593.9" rx="3.1" ry="1.6" fill="#c9813a" transform="rotate(34 429.9 593.9)" />
      <ellipse cx="452.1" cy="577.5" rx="3.1" ry="1.8" fill="#9a4a26" transform="rotate(29 452.1 577.5)" />
      <ellipse cx="463.0" cy="579.0" rx="3.9" ry="2.3" fill="#b5562b" transform="rotate(7 463.0 579.0)" />
      <ellipse cx="467.2" cy="581.2" rx="3.2" ry="1.7" fill="#8c3d22" transform="rotate(-1 467.2 581.2)" />
      <ellipse cx="463.7" cy="580.7" rx="3.0" ry="1.9" fill="#cc9a54" transform="rotate(-34 463.7 580.7)" />
      <ellipse cx="464.7" cy="581.3" rx="4.0" ry="1.8" fill="#cc9a54" transform="rotate(1 464.7 581.3)" />
      <ellipse cx="448.2" cy="581.6" rx="3.7" ry="1.9" fill="#9a4a26" transform="rotate(22 448.2 581.6)" />
      <ellipse cx="462.8" cy="580.5" rx="4.1" ry="2.1" fill="#b5562b" transform="rotate(12 462.8 580.5)" />
      <ellipse cx="446.8" cy="579.1" rx="3.7" ry="1.7" fill="#cc9a54" transform="rotate(20 446.8 579.1)" />
      <ellipse cx="453.2" cy="579.0" rx="3.6" ry="2.1" fill="#9a4a26" transform="rotate(3 453.2 579.0)" />
      <ellipse cx="708.7" cy="587.8" rx="4.3" ry="2.0" fill="#a25a28" transform="rotate(10 708.7 587.8)" />
      <ellipse cx="733.9" cy="587.5" rx="3.4" ry="1.8" fill="#b5562b" transform="rotate(17 733.9 587.5)" />
      <ellipse cx="704.3" cy="587.3" rx="3.5" ry="1.9" fill="#9a4a26" transform="rotate(26 704.3 587.3)" />
      <ellipse cx="733.9" cy="587.3" rx="3.7" ry="2.3" fill="#cc9a54" transform="rotate(-33 733.9 587.3)" />
      <ellipse cx="707.7" cy="586.7" rx="4.3" ry="2.7" fill="#c9813a" transform="rotate(8 707.7 586.7)" />
      <ellipse cx="718.9" cy="586.2" rx="3.3" ry="2.1" fill="#8c3d22" transform="rotate(-6 718.9 586.2)" />
      <ellipse cx="723.3" cy="583.3" rx="3.4" ry="1.6" fill="#9a4a26" transform="rotate(-12 723.3 583.3)" />
      <ellipse cx="733.5" cy="586.6" rx="4.5" ry="2.1" fill="#b5562b" transform="rotate(-1 733.5 586.6)" />
      <ellipse cx="912.2" cy="590.8" rx="3.0" ry="1.7" fill="#8c3d22" transform="rotate(29 912.2 590.8)" />
      <ellipse cx="921.3" cy="592.0" rx="2.9" ry="1.6" fill="#c9813a" transform="rotate(-33 921.3 592.0)" />
      <ellipse cx="894.2" cy="591.8" rx="4.3" ry="2.2" fill="#b5562b" transform="rotate(1 894.2 591.8)" />
      <ellipse cx="888.3" cy="591.6" rx="3.8" ry="2.4" fill="#c9813a" transform="rotate(30 888.3 591.6)" />
      <ellipse cx="905.4" cy="589.0" rx="3.0" ry="1.4" fill="#8c3d22" transform="rotate(9 905.4 589.0)" />
      <ellipse cx="909.2" cy="589.9" rx="4.3" ry="2.8" fill="#8c3d22" transform="rotate(-31 909.2 589.9)" />
      <ellipse cx="911.4" cy="592.2" rx="4.0" ry="1.9" fill="#a25a28" transform="rotate(-22 911.4 592.2)" />
      <ellipse cx="901.7" cy="587.2" rx="2.9" ry="1.6" fill="#9a4a26" transform="rotate(34 901.7 587.2)" />
      <ellipse cx="898.7" cy="591.0" rx="4.4" ry="2.7" fill="#8c3d22" transform="rotate(-39 898.7 591.0)" />
      <ellipse cx="905.0" cy="588.4" rx="3.0" ry="1.4" fill="#8c3d22" transform="rotate(-20 905.0 588.4)" />
      <ellipse cx="892.1" cy="592.7" rx="3.5" ry="1.9" fill="#c9813a" transform="rotate(-31 892.1 592.7)" />
      <ellipse cx="1031.4" cy="589.8" rx="2.6" ry="1.2" fill="#8c3d22" transform="rotate(32 1031.4 589.8)" />
      <ellipse cx="992.2" cy="589.8" rx="3.4" ry="1.7" fill="#b5562b" transform="rotate(-2 992.2 589.8)" />
      <ellipse cx="1005.8" cy="589.4" rx="2.8" ry="1.3" fill="#8c3d22" transform="rotate(-20 1005.8 589.4)" />
      <ellipse cx="1021.3" cy="588.3" rx="3.7" ry="1.9" fill="#8c3d22" transform="rotate(-28 1021.3 588.3)" />
      <ellipse cx="1001.2" cy="588.8" rx="4.3" ry="2.5" fill="#8c3d22" transform="rotate(26 1001.2 588.8)" />
      <ellipse cx="1006.6" cy="585.8" rx="4.4" ry="2.1" fill="#8c3d22" transform="rotate(-39 1006.6 585.8)" />
      <ellipse cx="1020.2" cy="588.7" rx="3.0" ry="1.4" fill="#9a4a26" transform="rotate(36 1020.2 588.7)" />
      <ellipse cx="1021.3" cy="589.5" rx="4.4" ry="2.6" fill="#cc9a54" transform="rotate(-12 1021.3 589.5)" />
      <ellipse cx="1002.3" cy="589.2" rx="3.5" ry="1.8" fill="#c9813a" transform="rotate(-5 1002.3 589.2)" />
      <ellipse cx="1021.1" cy="586.7" rx="4.5" ry="2.9" fill="#cc9a54" transform="rotate(3 1021.1 586.7)" />
      <ellipse cx="1025.4" cy="588.5" rx="3.5" ry="2.0" fill="#9a4a26" transform="rotate(-35 1025.4 588.5)" />
      <ellipse cx="982.0" cy="589.8" rx="3.7" ry="2.1" fill="#cc9a54" transform="rotate(13 982.0 589.8)" />
      <ellipse cx="985.9" cy="589.2" rx="3.8" ry="2.2" fill="#cc9a54" transform="rotate(22 985.9 589.2)" />
      <ellipse cx="1015.1" cy="585.1" rx="2.7" ry="1.3" fill="#9a4a26" transform="rotate(-34 1015.1 585.1)" />
      <ellipse cx="1041.6" cy="589.5" rx="3.2" ry="2.0" fill="#8c3d22" transform="rotate(-29 1041.6 589.5)" />
      <ellipse cx="1057.3" cy="594.4" rx="3.1" ry="1.5" fill="#cc9a54" transform="rotate(-11 1057.3 594.4)" />
      <ellipse cx="1051.4" cy="594.7" rx="3.8" ry="1.9" fill="#b5562b" transform="rotate(-7 1051.4 594.7)" />
      <ellipse cx="1092.0" cy="595.2" rx="3.9" ry="1.8" fill="#cc9a54" transform="rotate(11 1092.0 595.2)" />
      <ellipse cx="1047.1" cy="595.4" rx="2.8" ry="1.3" fill="#a25a28" transform="rotate(19 1047.1 595.4)" />
      <ellipse cx="1077.0" cy="594.0" rx="3.2" ry="2.0" fill="#b5562b" transform="rotate(3 1077.0 594.0)" />
      <ellipse cx="1063.6" cy="595.1" rx="3.2" ry="1.6" fill="#c9813a" transform="rotate(-25 1063.6 595.1)" />
      <ellipse cx="1052.6" cy="594.7" rx="2.7" ry="1.3" fill="#b5562b" transform="rotate(-2 1052.6 594.7)" />
      <ellipse cx="1072.4" cy="594.6" rx="2.8" ry="1.3" fill="#a25a28" transform="rotate(8 1072.4 594.6)" />
      <ellipse cx="1071.1" cy="595.6" rx="2.7" ry="1.3" fill="#8c3d22" transform="rotate(-25 1071.1 595.6)" />
      <ellipse cx="1067.3" cy="595.5" rx="2.7" ry="1.7" fill="#8c3d22" transform="rotate(8 1067.3 595.5)" />
      <ellipse cx="1084.0" cy="592.8" rx="3.3" ry="2.0" fill="#8c3d22" transform="rotate(39 1084.0 592.8)" />
      <ellipse cx="1094.8" cy="596.0" rx="2.9" ry="1.6" fill="#a25a28" transform="rotate(23 1094.8 596.0)" />
      <ellipse cx="1056.2" cy="594.5" rx="4.0" ry="2.0" fill="#a25a28" transform="rotate(-37 1056.2 594.5)" />
      <ellipse cx="1085.8" cy="594.1" rx="4.3" ry="2.8" fill="#a25a28" transform="rotate(26 1085.8 594.1)" />
      <ellipse cx="1099.2" cy="580.2" rx="3.5" ry="1.7" fill="#a25a28" transform="rotate(37 1099.2 580.2)" />
      <ellipse cx="1105.7" cy="580.8" rx="3.7" ry="2.1" fill="#8c3d22" transform="rotate(-30 1105.7 580.8)" />
      <ellipse cx="1102.6" cy="579.2" rx="3.7" ry="1.9" fill="#a25a28" transform="rotate(37 1102.6 579.2)" />
      <ellipse cx="1106.9" cy="580.2" rx="2.8" ry="1.6" fill="#c9813a" transform="rotate(6 1106.9 580.2)" />
      <ellipse cx="1083.0" cy="580.9" rx="4.1" ry="1.9" fill="#c9813a" transform="rotate(-15 1083.0 580.9)" />
      <ellipse cx="1100.6" cy="577.1" rx="4.2" ry="2.5" fill="#8c3d22" transform="rotate(-38 1100.6 577.1)" />
      <ellipse cx="1104.3" cy="580.3" rx="3.2" ry="1.7" fill="#a25a28" transform="rotate(7 1104.3 580.3)" />
      <ellipse cx="1221.6" cy="591.7" rx="4.0" ry="2.3" fill="#a25a28" transform="rotate(0 1221.6 591.7)" />
      <ellipse cx="1219.9" cy="590.7" rx="3.7" ry="2.4" fill="#9a4a26" transform="rotate(-10 1219.9 590.7)" />
      <ellipse cx="1199.9" cy="587.6" rx="4.3" ry="2.0" fill="#8c3d22" transform="rotate(5 1199.9 587.6)" />
      <ellipse cx="1209.2" cy="589.8" rx="3.8" ry="1.9" fill="#8c3d22" transform="rotate(24 1209.2 589.8)" />
      <ellipse cx="1191.7" cy="588.4" rx="3.9" ry="2.4" fill="#a25a28" transform="rotate(-13 1191.7 588.4)" />
      <ellipse cx="1228.7" cy="591.8" rx="3.2" ry="1.8" fill="#9a4a26" transform="rotate(-1 1228.7 591.8)" />
      <ellipse cx="1221.3" cy="591.4" rx="3.4" ry="1.5" fill="#cc9a54" transform="rotate(-36 1221.3 591.4)" />
      <ellipse cx="1209.3" cy="592.0" rx="2.8" ry="1.6" fill="#8c3d22" transform="rotate(-13 1209.3 592.0)" />
      <ellipse cx="1189.9" cy="588.0" rx="3.5" ry="2.0" fill="#9a4a26" transform="rotate(-18 1189.9 588.0)" />
      <ellipse cx="1170.0" cy="590.6" rx="4.1" ry="2.0" fill="#b5562b" transform="rotate(-16 1170.0 590.6)" />
      <ellipse cx="1188.4" cy="589.6" rx="3.6" ry="2.1" fill="#9a4a26" transform="rotate(-5 1188.4 589.6)" />
      <ellipse cx="1198.2" cy="587.5" rx="2.8" ry="1.6" fill="#cc9a54" transform="rotate(5 1198.2 587.5)" />
      <ellipse cx="1190.6" cy="586.2" rx="3.6" ry="1.8" fill="#c9813a" transform="rotate(-38 1190.6 586.2)" />
      <ellipse cx="1211.3" cy="588.7" rx="3.8" ry="1.8" fill="#8c3d22" transform="rotate(11 1211.3 588.7)" />
      <ellipse cx="1199.7" cy="586.7" rx="2.9" ry="1.7" fill="#a25a28" transform="rotate(-15 1199.7 586.7)" />
      <ellipse cx="1268.2" cy="592.7" rx="3.4" ry="2.1" fill="#c9813a" transform="rotate(16 1268.2 592.7)" />
      <ellipse cx="1266.0" cy="595.0" rx="4.3" ry="2.4" fill="#9a4a26" transform="rotate(36 1266.0 595.0)" />
      <ellipse cx="1252.6" cy="594.1" rx="3.5" ry="1.6" fill="#cc9a54" transform="rotate(25 1252.6 594.1)" />
      <ellipse cx="1254.9" cy="594.5" rx="4.3" ry="2.1" fill="#cc9a54" transform="rotate(-27 1254.9 594.5)" />
      <ellipse cx="1281.1" cy="595.6" rx="4.2" ry="2.5" fill="#cc9a54" transform="rotate(-40 1281.1 595.6)" />
      <ellipse cx="1242.1" cy="595.5" rx="4.5" ry="2.8" fill="#8c3d22" transform="rotate(-4 1242.1 595.5)" />
      <ellipse cx="1261.3" cy="593.5" rx="3.1" ry="1.8" fill="#b5562b" transform="rotate(8 1261.3 593.5)" />
      <ellipse cx="1260.8" cy="589.8" rx="4.1" ry="2.4" fill="#9a4a26" transform="rotate(3 1260.8 589.8)" />
      <ellipse cx="1251.9" cy="592.3" rx="4.4" ry="2.4" fill="#c9813a" transform="rotate(5 1251.9 592.3)" />
      <ellipse cx="1263.4" cy="592.7" rx="4.6" ry="2.3" fill="#9a4a26" transform="rotate(-4 1263.4 592.7)" />
      <ellipse cx="1273.4" cy="593.9" rx="3.2" ry="2.0" fill="#8c3d22" transform="rotate(24 1273.4 593.9)" />
      </g>
      <g transform="translate(40 0)">
      <g id="trees">
      <ellipse cx="1010.0" cy="621.8" rx="54" ry="11.8" fill="#150c1c" opacity="0.45" filter="url(#blurL4)" />
      <path d="M1002.8 616.0 L1005.6 552.8 L1014.4 552.8 L1017.2 616.0 Z" fill="#3a1d14" />
      <path d="M1010.0 556.0 Q 986.2 528.0 957.2 506.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 999.9 520.8 987.6 492.0" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1019.4 520.0 1030.8 490.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1034.5 526.4 1064.4 503.2" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="1009.6" cy="470.3" r="55.8" fill="#b5562b" />
      <circle cx="971.9" cy="491.3" r="45.3" fill="#b5562b" />
      <circle cx="1058.6" cy="487.1" r="48.2" fill="#8c3d22" />
      <circle cx="993.5" cy="435.5" r="39.3" fill="#d27e3c" />
      <circle cx="1037.6" cy="445.4" r="39.8" fill="#b5562b" />
      <circle cx="942.7" cy="465.2" r="26.6" fill="#d27e3c" />
      <circle cx="1077.3" cy="467.0" r="28.0" fill="#8c3d22" />
      <ellipse cx="965.9" cy="501.4" rx="4.7" ry="2.6" fill="#cf9850" transform="rotate(-18 965.9 501.4)" />
      <ellipse cx="966.9" cy="502.2" rx="4.3" ry="2.2" fill="#cf9850" transform="rotate(13 966.9 502.2)" />
      <ellipse cx="949.3" cy="502.3" rx="4.0" ry="2.3" fill="#d8a85e" transform="rotate(37 949.3 502.3)" />
      <ellipse cx="977.5" cy="466.1" rx="5.1" ry="3.3" fill="#cf9850" transform="rotate(-54 977.5 466.1)" />
      <ellipse cx="977.5" cy="478.7" rx="4.9" ry="3.2" fill="#d8a85e" transform="rotate(13 977.5 478.7)" />
      <ellipse cx="982.1" cy="469.6" rx="4.6" ry="3.2" fill="#cf9850" transform="rotate(-40 982.1 469.6)" />
      <ellipse cx="1028.7" cy="488.3" rx="4.2" ry="2.6" fill="#d8a85e" transform="rotate(-49 1028.7 488.3)" />
      <ellipse cx="1031.1" cy="494.7" rx="5.0" ry="2.8" fill="#cf9850" transform="rotate(-9 1031.1 494.7)" />
      <ellipse cx="1032.3" cy="505.3" rx="4.7" ry="2.7" fill="#d8a85e" transform="rotate(-18 1032.3 505.3)" />
      <ellipse cx="945.6" cy="502.7" rx="4.1" ry="2.3" fill="#cf9850" transform="rotate(-21 945.6 502.7)" />
      <ellipse cx="947.4" cy="498.5" rx="4.8" ry="2.4" fill="#d8a85e" transform="rotate(43 947.4 498.5)" />
      <ellipse cx="944.5" cy="503.4" rx="4.8" ry="2.9" fill="#cf9850" transform="rotate(-6 944.5 503.4)" />
      <ellipse cx="1051.8" cy="429.8" rx="4.2" ry="2.9" fill="#d8a85e" transform="rotate(-13 1051.8 429.8)" />
      <ellipse cx="1046.9" cy="428.2" rx="4.6" ry="3.1" fill="#cf9850" transform="rotate(-54 1046.9 428.2)" />
      <ellipse cx="1053.3" cy="420.3" rx="3.7" ry="2.0" fill="#cf9850" transform="rotate(17 1053.3 420.3)" />
      <ellipse cx="1042.2" cy="445.3" rx="3.6" ry="2.1" fill="#d8a85e" transform="rotate(-59 1042.2 445.3)" />
      <ellipse cx="1045.9" cy="443.4" rx="3.5" ry="2.1" fill="#cf9850" transform="rotate(-49 1045.9 443.4)" />
      <ellipse cx="1038.3" cy="438.1" rx="3.4" ry="2.0" fill="#cf9850" transform="rotate(30 1038.3 438.1)" />
      <ellipse cx="1055.0" cy="422.8" rx="4.5" ry="2.5" fill="#d8a85e" transform="rotate(52 1055.0 422.8)" />
      <ellipse cx="1058.1" cy="424.1" rx="5.0" ry="2.8" fill="#cf9850" transform="rotate(-38 1058.1 424.1)" />
      <ellipse cx="1063.7" cy="419.5" rx="3.5" ry="2.3" fill="#cf9850" transform="rotate(-35 1063.7 419.5)" />
      <ellipse cx="1063.7" cy="431.3" rx="4.3" ry="2.5" fill="#cf9850" transform="rotate(10 1063.7 431.3)" />
      <ellipse cx="1011.4" cy="507.8" rx="3.3" ry="2.1" fill="#d8a85e" transform="rotate(14 1011.4 507.8)" />
      <ellipse cx="1021.0" cy="505.7" rx="4.2" ry="2.6" fill="#cf9850" transform="rotate(52 1021.0 505.7)" />
      <ellipse cx="1010.7" cy="504.6" rx="3.8" ry="2.5" fill="#d8a85e" transform="rotate(-43 1010.7 504.6)" />
      <ellipse cx="1022.4" cy="515.8" rx="4.1" ry="2.5" fill="#d8a85e" transform="rotate(33 1022.4 515.8)" />
      <ellipse cx="972.9" cy="461.1" rx="3.7" ry="2.2" fill="#c2622f" transform="rotate(45 972.9 461.1)" />
      <ellipse cx="979.4" cy="461.4" rx="4.2" ry="2.3" fill="#d8a85e" transform="rotate(16 979.4 461.4)" />
      <ellipse cx="975.4" cy="463.8" rx="4.0" ry="2.5" fill="#cf9850" transform="rotate(-36 975.4 463.8)" />
      <ellipse cx="971.1" cy="461.7" rx="3.3" ry="1.9" fill="#c2622f" transform="rotate(10 971.1 461.7)" />
      <ellipse cx="971.9" cy="463.7" rx="4.8" ry="2.7" fill="#c2622f" transform="rotate(-59 971.9 463.7)" />
      <ellipse cx="967.6" cy="465.9" rx="3.5" ry="2.0" fill="#c2622f" transform="rotate(46 967.6 465.9)" />
      <ellipse cx="979.7" cy="448.3" rx="3.7" ry="2.4" fill="#cf9850" transform="rotate(-32 979.7 448.3)" />
      <ellipse cx="977.6" cy="446.7" rx="3.3" ry="2.1" fill="#cf9850" transform="rotate(-13 977.6 446.7)" />
      <ellipse cx="977.5" cy="446.5" rx="4.5" ry="2.4" fill="#d8a85e" transform="rotate(-50 977.5 446.5)" />
      <ellipse cx="1012.1" cy="450.9" rx="4.6" ry="2.3" fill="#c2622f" transform="rotate(60 1012.1 450.9)" />
      <ellipse cx="998.1" cy="445.1" rx="4.2" ry="2.5" fill="#c2622f" transform="rotate(0 998.1 445.1)" />
      <ellipse cx="1008.4" cy="445.8" rx="3.6" ry="1.9" fill="#c2622f" transform="rotate(-44 1008.4 445.8)" />
      <ellipse cx="1057.7" cy="476.3" rx="3.9" ry="2.7" fill="#c2622f" transform="rotate(59 1057.7 476.3)" />
      <ellipse cx="1066.8" cy="475.8" rx="3.8" ry="2.6" fill="#cf9850" transform="rotate(-20 1066.8 475.8)" />
      <ellipse cx="1046.5" cy="477.9" rx="3.8" ry="2.4" fill="#c2622f" transform="rotate(-5 1046.5 477.9)" />
      <ellipse cx="1054.6" cy="480.7" rx="4.1" ry="2.6" fill="#d8a85e" transform="rotate(-2 1054.6 480.7)" />
      <ellipse cx="964.5" cy="520.0" rx="3.3" ry="1.7" fill="#c2622f" transform="rotate(9 964.5 520.0)" />
      <ellipse cx="975.3" cy="516.2" rx="3.9" ry="2.7" fill="#d8a85e" transform="rotate(-50 975.3 516.2)" />
      <ellipse cx="965.3" cy="522.6" rx="4.4" ry="2.9" fill="#d8a85e" transform="rotate(33 965.3 522.6)" />
      <ellipse cx="961.0" cy="523.1" rx="4.7" ry="2.4" fill="#d8a85e" transform="rotate(10 961.0 523.1)" />
      <ellipse cx="948.8" cy="457.0" rx="3.8" ry="2.6" fill="#d8a85e" transform="rotate(4 948.8 457.0)" />
      <ellipse cx="970.6" cy="461.1" rx="3.8" ry="2.3" fill="#cf9850" transform="rotate(-32 970.6 461.1)" />
      <ellipse cx="975.1" cy="455.5" rx="3.3" ry="1.7" fill="#cf9850" transform="rotate(28 975.1 455.5)" />
      <ellipse cx="971.7" cy="461.7" rx="5.2" ry="3.3" fill="#c2622f" transform="rotate(-11 971.7 461.7)" />
      <ellipse cx="1031.3" cy="509.9" rx="5.1" ry="2.8" fill="#c2622f" transform="rotate(12 1031.3 509.9)" />
      <ellipse cx="1040.4" cy="517.7" rx="4.9" ry="3.0" fill="#cf9850" transform="rotate(-21 1040.4 517.7)" />
      <ellipse cx="1036.0" cy="508.0" rx="4.2" ry="2.8" fill="#d8a85e" transform="rotate(-6 1036.0 508.0)" />
      <ellipse cx="1051.7" cy="489.0" rx="4.1" ry="2.6" fill="#cf9850" transform="rotate(-38 1051.7 489.0)" />
      <ellipse cx="1047.9" cy="493.5" rx="3.9" ry="2.4" fill="#d8a85e" transform="rotate(-25 1047.9 493.5)" />
      <ellipse cx="1054.3" cy="484.7" rx="3.6" ry="2.3" fill="#d8a85e" transform="rotate(37 1054.3 484.7)" />
      <ellipse cx="1014.4" cy="507.3" rx="4.7" ry="2.5" fill="#c2622f" transform="rotate(-33 1014.4 507.3)" />
      <ellipse cx="1007.8" cy="503.9" rx="4.3" ry="2.2" fill="#d8a85e" transform="rotate(-54 1007.8 503.9)" />
      <ellipse cx="1032.2" cy="500.6" rx="4.2" ry="2.1" fill="#c2622f" transform="rotate(53 1032.2 500.6)" />
      <ellipse cx="1004.2" cy="480.9" rx="3.6" ry="1.9" fill="#cf9850" transform="rotate(15 1004.2 480.9)" />
      <ellipse cx="1014.4" cy="480.4" rx="5.0" ry="3.3" fill="#d8a85e" transform="rotate(-37 1014.4 480.4)" />
      <ellipse cx="1010.8" cy="476.5" rx="4.5" ry="2.6" fill="#cf9850" transform="rotate(-38 1010.8 476.5)" />
      <ellipse cx="1017.5" cy="479.4" rx="4.4" ry="3.0" fill="#d8a85e" transform="rotate(46 1017.5 479.4)" />
      <ellipse cx="976.4" cy="500.8" rx="3.8" ry="1.9" fill="#c2622f" transform="rotate(45 976.4 500.8)" />
      <ellipse cx="978.3" cy="490.8" rx="5.1" ry="2.6" fill="#cf9850" transform="rotate(47 978.3 490.8)" />
      <ellipse cx="982.0" cy="503.6" rx="3.6" ry="2.3" fill="#d8a85e" transform="rotate(58 982.0 503.6)" />
      <ellipse cx="967.9" cy="492.3" rx="4.8" ry="3.3" fill="#cf9850" transform="rotate(46 967.9 492.3)" />
      <ellipse cx="982.2" cy="477.5" rx="3.5" ry="2.0" fill="#d8a85e" transform="rotate(-37 982.2 477.5)" />
      <ellipse cx="973.5" cy="465.5" rx="4.4" ry="2.7" fill="#c2622f" transform="rotate(6 973.5 465.5)" />
      <ellipse cx="967.6" cy="481.5" rx="4.7" ry="3.2" fill="#d8a85e" transform="rotate(-59 967.6 481.5)" />
      <ellipse cx="979.4" cy="474.4" rx="4.5" ry="2.7" fill="#cf9850" transform="rotate(-34 979.4 474.4)" />
      <ellipse cx="1035.3" cy="467.5" rx="3.7" ry="2.1" fill="#cf9850" transform="rotate(-38 1035.3 467.5)" />
      <ellipse cx="1029.2" cy="452.9" rx="3.7" ry="2.6" fill="#c2622f" transform="rotate(-19 1029.2 452.9)" />
      <ellipse cx="1028.7" cy="457.1" rx="4.6" ry="2.4" fill="#cf9850" transform="rotate(-49 1028.7 457.1)" />
      <ellipse cx="1012.3" cy="500.5" rx="5.0" ry="2.9" fill="#c2622f" transform="rotate(11 1012.3 500.5)" />
      <ellipse cx="1012.8" cy="483.7" rx="3.4" ry="2.0" fill="#c2622f" transform="rotate(60 1012.8 483.7)" />
      <ellipse cx="1013.3" cy="500.0" rx="3.5" ry="2.2" fill="#c2622f" transform="rotate(-14 1013.3 500.0)" />
      <ellipse cx="1198.0" cy="624.4" rx="60" ry="12.9" fill="#150c1c" opacity="0.45" filter="url(#blurL4)" />
      <path d="M1189.9 618.5 L1193.0 547.4 L1203.0 547.4 L1206.1 618.5 Z" fill="#3a1d14" />
      <path d="M1198.0 551.0 Q 1171.3 519.5 1138.6 495.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1186.7 511.4 1172.8 479.0" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1208.5 510.5 1221.4 477.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1225.5 517.7 1259.2 491.6" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <circle cx="1201.0" cy="454.7" r="71.8" fill="#c9813a" />
      <circle cx="1146.9" cy="480.9" r="52.8" fill="#c9813a" />
      <circle cx="1250.8" cy="476.7" r="48.8" fill="#a25a28" />
      <circle cx="1175.7" cy="417.1" r="43.3" fill="#dfa24e" />
      <circle cx="1230.1" cy="424.2" r="46.3" fill="#c9813a" />
      <circle cx="1130.1" cy="447.1" r="31.9" fill="#dfa24e" />
      <circle cx="1273.5" cy="442.3" r="30.4" fill="#a25a28" />
      <ellipse cx="1267.6" cy="497.7" rx="4.2" ry="2.9" fill="#d6a65e" transform="rotate(-40 1267.6 497.7)" />
      <ellipse cx="1268.2" cy="499.9" rx="4.1" ry="2.3" fill="#cc9a54" transform="rotate(-6 1268.2 499.9)" />
      <ellipse cx="1263.7" cy="497.8" rx="5.0" ry="3.3" fill="#cc9a54" transform="rotate(24 1263.7 497.8)" />
      <ellipse cx="1131.4" cy="493.1" rx="3.9" ry="2.8" fill="#b9602c" transform="rotate(5 1131.4 493.1)" />
      <ellipse cx="1143.4" cy="487.4" rx="4.5" ry="3.0" fill="#cc9a54" transform="rotate(-19 1143.4 487.4)" />
      <ellipse cx="1135.3" cy="490.5" rx="4.1" ry="2.4" fill="#d6a65e" transform="rotate(14 1135.3 490.5)" />
      <ellipse cx="1223.9" cy="437.2" rx="3.8" ry="1.9" fill="#d6a65e" transform="rotate(15 1223.9 437.2)" />
      <ellipse cx="1217.7" cy="431.9" rx="4.4" ry="2.5" fill="#b9602c" transform="rotate(28 1217.7 431.9)" />
      <ellipse cx="1227.4" cy="433.4" rx="5.0" ry="3.0" fill="#cc9a54" transform="rotate(-21 1227.4 433.4)" />
      <ellipse cx="1229.9" cy="443.9" rx="5.0" ry="2.7" fill="#b9602c" transform="rotate(-24 1229.9 443.9)" />
      <ellipse cx="1215.8" cy="456.4" rx="5.1" ry="3.6" fill="#cc9a54" transform="rotate(38 1215.8 456.4)" />
      <ellipse cx="1215.1" cy="460.7" rx="4.3" ry="2.7" fill="#d6a65e" transform="rotate(-50 1215.1 460.7)" />
      <ellipse cx="1205.6" cy="467.8" rx="4.6" ry="2.4" fill="#b9602c" transform="rotate(-40 1205.6 467.8)" />
      <ellipse cx="1207.4" cy="459.0" rx="3.5" ry="2.2" fill="#cc9a54" transform="rotate(-8 1207.4 459.0)" />
      <ellipse cx="1198.0" cy="439.2" rx="3.2" ry="1.8" fill="#cc9a54" transform="rotate(14 1198.0 439.2)" />
      <ellipse cx="1202.0" cy="450.9" rx="4.6" ry="3.0" fill="#d6a65e" transform="rotate(-25 1202.0 450.9)" />
      <ellipse cx="1202.7" cy="443.8" rx="4.2" ry="2.5" fill="#cc9a54" transform="rotate(38 1202.7 443.8)" />
      <ellipse cx="1195.3" cy="443.1" rx="3.6" ry="2.3" fill="#b9602c" transform="rotate(29 1195.3 443.1)" />
      <ellipse cx="1267.5" cy="504.0" rx="4.8" ry="3.3" fill="#b9602c" transform="rotate(56 1267.5 504.0)" />
      <ellipse cx="1277.2" cy="506.1" rx="3.8" ry="1.9" fill="#b9602c" transform="rotate(43 1277.2 506.1)" />
      <ellipse cx="1263.0" cy="501.8" rx="3.7" ry="2.0" fill="#b9602c" transform="rotate(-3 1263.0 501.8)" />
      <ellipse cx="1254.7" cy="499.8" rx="3.5" ry="2.2" fill="#d6a65e" transform="rotate(13 1254.7 499.8)" />
      <ellipse cx="1197.4" cy="434.3" rx="4.9" ry="2.7" fill="#b9602c" transform="rotate(53 1197.4 434.3)" />
      <ellipse cx="1189.5" cy="432.5" rx="4.7" ry="2.5" fill="#d6a65e" transform="rotate(-26 1189.5 432.5)" />
      <ellipse cx="1192.3" cy="428.9" rx="4.7" ry="3.1" fill="#b9602c" transform="rotate(20 1192.3 428.9)" />
      <ellipse cx="1129.7" cy="455.0" rx="4.6" ry="2.9" fill="#d6a65e" transform="rotate(3 1129.7 455.0)" />
      <ellipse cx="1126.0" cy="448.9" rx="5.1" ry="3.2" fill="#b9602c" transform="rotate(-29 1126.0 448.9)" />
      <ellipse cx="1127.3" cy="452.4" rx="3.7" ry="2.0" fill="#cc9a54" transform="rotate(-37 1127.3 452.4)" />
      <ellipse cx="1130.1" cy="442.0" rx="4.0" ry="2.3" fill="#d6a65e" transform="rotate(16 1130.1 442.0)" />
      <ellipse cx="1183.3" cy="488.0" rx="4.3" ry="2.8" fill="#d6a65e" transform="rotate(-32 1183.3 488.0)" />
      <ellipse cx="1174.4" cy="505.4" rx="3.9" ry="2.7" fill="#d6a65e" transform="rotate(-47 1174.4 505.4)" />
      <ellipse cx="1186.7" cy="498.4" rx="4.1" ry="2.4" fill="#d6a65e" transform="rotate(26 1186.7 498.4)" />
      <ellipse cx="1199.7" cy="424.9" rx="3.2" ry="1.9" fill="#cc9a54" transform="rotate(14 1199.7 424.9)" />
      <ellipse cx="1204.1" cy="431.0" rx="3.8" ry="2.0" fill="#cc9a54" transform="rotate(-40 1204.1 431.0)" />
      <ellipse cx="1199.4" cy="431.9" rx="3.3" ry="2.0" fill="#d6a65e" transform="rotate(27 1199.4 431.9)" />
      <ellipse cx="1204.2" cy="420.5" rx="4.5" ry="2.6" fill="#b9602c" transform="rotate(31 1204.2 420.5)" />
      <ellipse cx="1165.8" cy="412.3" rx="4.0" ry="2.2" fill="#cc9a54" transform="rotate(4 1165.8 412.3)" />
      <ellipse cx="1177.6" cy="423.3" rx="3.7" ry="2.1" fill="#d6a65e" transform="rotate(12 1177.6 423.3)" />
      <ellipse cx="1167.6" cy="413.8" rx="3.4" ry="1.9" fill="#b9602c" transform="rotate(51 1167.6 413.8)" />
      <ellipse cx="1168.5" cy="414.9" rx="4.5" ry="2.6" fill="#b9602c" transform="rotate(-35 1168.5 414.9)" />
      <ellipse cx="1266.0" cy="464.8" rx="4.7" ry="3.1" fill="#d6a65e" transform="rotate(-59 1266.0 464.8)" />
      <ellipse cx="1270.4" cy="463.5" rx="4.7" ry="2.3" fill="#cc9a54" transform="rotate(27 1270.4 463.5)" />
      <ellipse cx="1278.3" cy="475.2" rx="3.6" ry="2.4" fill="#cc9a54" transform="rotate(-22 1278.3 475.2)" />
      <ellipse cx="1239.9" cy="491.3" rx="3.6" ry="2.5" fill="#d6a65e" transform="rotate(-49 1239.9 491.3)" />
      <ellipse cx="1259.6" cy="488.3" rx="3.3" ry="2.2" fill="#d6a65e" transform="rotate(31 1259.6 488.3)" />
      <ellipse cx="1248.7" cy="482.0" rx="3.9" ry="2.6" fill="#cc9a54" transform="rotate(53 1248.7 482.0)" />
      <ellipse cx="1257.2" cy="474.9" rx="3.3" ry="1.9" fill="#d6a65e" transform="rotate(49 1257.2 474.9)" />
      <ellipse cx="1261.2" cy="487.5" rx="3.2" ry="1.8" fill="#cc9a54" transform="rotate(-30 1261.2 487.5)" />
      <ellipse cx="1261.4" cy="491.5" rx="4.1" ry="2.6" fill="#b9602c" transform="rotate(29 1261.4 491.5)" />
      <ellipse cx="1261.7" cy="484.0" rx="3.5" ry="2.3" fill="#cc9a54" transform="rotate(-2 1261.7 484.0)" />
      <ellipse cx="1171.0" cy="517.1" rx="4.1" ry="2.5" fill="#d6a65e" transform="rotate(0 1171.0 517.1)" />
      <ellipse cx="1186.9" cy="503.8" rx="4.1" ry="2.2" fill="#b9602c" transform="rotate(-40 1186.9 503.8)" />
      <ellipse cx="1167.3" cy="505.8" rx="4.7" ry="2.7" fill="#cc9a54" transform="rotate(-48 1167.3 505.8)" />
      <ellipse cx="1174.3" cy="499.3" rx="4.8" ry="2.5" fill="#b9602c" transform="rotate(5 1174.3 499.3)" />
      <ellipse cx="1154.1" cy="485.0" rx="4.0" ry="2.8" fill="#b9602c" transform="rotate(-33 1154.1 485.0)" />
      <ellipse cx="1147.0" cy="488.4" rx="5.2" ry="3.5" fill="#b9602c" transform="rotate(-41 1147.0 488.4)" />
      <ellipse cx="1153.8" cy="494.4" rx="4.9" ry="2.8" fill="#cc9a54" transform="rotate(58 1153.8 494.4)" />
      <ellipse cx="1163.3" cy="486.8" rx="5.2" ry="3.0" fill="#b9602c" transform="rotate(31 1163.3 486.8)" />
      <ellipse cx="1192.3" cy="452.7" rx="4.7" ry="2.7" fill="#d6a65e" transform="rotate(-54 1192.3 452.7)" />
      <ellipse cx="1193.7" cy="449.6" rx="3.3" ry="2.3" fill="#b9602c" transform="rotate(-54 1193.7 449.6)" />
      <ellipse cx="1193.4" cy="461.1" rx="3.3" ry="1.9" fill="#b9602c" transform="rotate(17 1193.4 461.1)" />
      <ellipse cx="1265.7" cy="450.9" rx="3.7" ry="2.4" fill="#d6a65e" transform="rotate(-8 1265.7 450.9)" />
      <ellipse cx="1265.0" cy="466.8" rx="4.1" ry="2.3" fill="#cc9a54" transform="rotate(10 1265.0 466.8)" />
      <ellipse cx="1258.0" cy="442.4" rx="5.1" ry="3.3" fill="#b9602c" transform="rotate(23 1258.0 442.4)" />
      <ellipse cx="1183.0" cy="494.5" rx="3.4" ry="2.0" fill="#b9602c" transform="rotate(31 1183.0 494.5)" />
      <ellipse cx="1167.4" cy="501.9" rx="3.9" ry="2.3" fill="#cc9a54" transform="rotate(58 1167.4 501.9)" />
      <ellipse cx="1182.6" cy="509.2" rx="5.0" ry="2.7" fill="#cc9a54" transform="rotate(47 1182.6 509.2)" />
      <ellipse cx="1166.0" cy="506.1" rx="5.1" ry="2.6" fill="#cc9a54" transform="rotate(-21 1166.0 506.1)" />
      <ellipse cx="1175.5" cy="465.2" rx="4.0" ry="2.4" fill="#b9602c" transform="rotate(-5 1175.5 465.2)" />
      <ellipse cx="1182.7" cy="455.3" rx="3.6" ry="1.8" fill="#d6a65e" transform="rotate(46 1182.7 455.3)" />
      <ellipse cx="1177.3" cy="466.6" rx="5.0" ry="3.3" fill="#d6a65e" transform="rotate(14 1177.3 466.6)" />
      <ellipse cx="1197.8" cy="467.7" rx="3.7" ry="2.4" fill="#b9602c" transform="rotate(57 1197.8 467.7)" />
      <ellipse cx="1231.9" cy="455.8" rx="3.5" ry="1.7" fill="#d6a65e" transform="rotate(4 1231.9 455.8)" />
      <ellipse cx="1231.2" cy="461.3" rx="5.1" ry="3.4" fill="#d6a65e" transform="rotate(-53 1231.2 461.3)" />
      <ellipse cx="1229.1" cy="455.8" rx="3.3" ry="2.2" fill="#d6a65e" transform="rotate(49 1229.1 455.8)" />
      <ellipse cx="1173.6" cy="480.3" rx="3.8" ry="2.5" fill="#d6a65e" transform="rotate(-19 1173.6 480.3)" />
      <ellipse cx="1170.0" cy="482.5" rx="4.5" ry="2.2" fill="#d6a65e" transform="rotate(-48 1170.0 482.5)" />
      <ellipse cx="1174.8" cy="478.5" rx="4.2" ry="2.1" fill="#b9602c" transform="rotate(35 1174.8 478.5)" />
      <ellipse cx="1169.7" cy="470.5" rx="4.9" ry="2.5" fill="#b9602c" transform="rotate(-29 1169.7 470.5)" />
      <ellipse cx="1245.2" cy="429.3" rx="4.5" ry="2.8" fill="#cc9a54" transform="rotate(14 1245.2 429.3)" />
      <ellipse cx="1267.3" cy="433.8" rx="4.2" ry="2.6" fill="#d6a65e" transform="rotate(36 1267.3 433.8)" />
      <ellipse cx="1255.5" cy="426.0" rx="3.3" ry="1.7" fill="#cc9a54" transform="rotate(-40 1255.5 426.0)" />
      <ellipse cx="1160.6" cy="509.5" rx="4.4" ry="2.4" fill="#cc9a54" transform="rotate(59 1160.6 509.5)" />
      <ellipse cx="1158.6" cy="498.5" rx="3.2" ry="1.6" fill="#d6a65e" transform="rotate(-36 1158.6 498.5)" />
      <ellipse cx="1158.1" cy="505.5" rx="3.3" ry="1.8" fill="#cc9a54" transform="rotate(3 1158.1 505.5)" />
      <ellipse cx="1195.7" cy="457.3" rx="3.4" ry="2.3" fill="#d6a65e" transform="rotate(47 1195.7 457.3)" />
      <ellipse cx="1198.5" cy="466.2" rx="4.0" ry="2.3" fill="#d6a65e" transform="rotate(53 1198.5 466.2)" />
      <ellipse cx="1209.4" cy="455.0" rx="3.4" ry="2.0" fill="#d6a65e" transform="rotate(-45 1209.4 455.0)" />
      <ellipse cx="1210.6" cy="464.6" rx="4.4" ry="2.2" fill="#d6a65e" transform="rotate(19 1210.6 464.6)" />
      </g>
      </g>
      <g transform="translate(40 0)">
      <g id="rain" className="autumn-rain">
      <line x1="0" y1="236" x2="-3" y2="258" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="753" y1="394" x2="750" y2="412" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1.2" />
      <line x1="47" y1="482" x2="44" y2="500" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="621" y1="62" x2="618" y2="80" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="16" y1="13" x2="13" y2="31" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="318" y1="36" x2="315" y2="73" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="678" y1="348" x2="675" y2="370" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="312" y1="62" x2="309" y2="97" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="992" y1="85" x2="989" y2="105" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="1131" y1="161" x2="1128" y2="204" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="933" y1="568" x2="930" y2="587" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="1202" y1="130" x2="1199" y2="170" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="1030" y1="185" x2="1027" y2="207" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="898" y1="494" x2="895" y2="510" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="579" y1="415" x2="576" y2="450" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="899" y1="308" x2="896" y2="338" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="1209" y1="289" x2="1206" y2="326" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="1062" y1="132" x2="1059" y2="161" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="1047" y1="444" x2="1044" y2="475" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="1036" y1="90" x2="1033" y2="112" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="609" y1="225" x2="606" y2="240" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="761" y1="533" x2="758" y2="553" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="1257" y1="399" x2="1254" y2="433" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="66" y1="323" x2="63" y2="360" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="297" y1="314" x2="294" y2="352" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="771" y1="242" x2="768" y2="281" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="581" y1="428" x2="578" y2="454" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="760" y1="297" x2="757" y2="336" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="836" y1="403" x2="833" y2="443" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="603" y1="382" x2="600" y2="400" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="343" y1="494" x2="340" y2="508" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="101" y1="77" x2="98" y2="115" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="683" y1="571" x2="680" y2="604" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="568" y1="26" x2="565" y2="44" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="629" y1="265" x2="626" y2="301" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="970" y1="519" x2="967" y2="553" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="1196" y1="135" x2="1193" y2="161" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="953" y1="279" x2="950" y2="304" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="476" y1="359" x2="473" y2="401" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="478" y1="572" x2="475" y2="611" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="936" y1="257" x2="933" y2="276" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="107" y1="423" x2="104" y2="445" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="1061" y1="138" x2="1058" y2="163" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="348" y1="291" x2="345" y2="311" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="956" y1="243" x2="953" y2="267" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="61" y1="214" x2="58" y2="240" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="1203" y1="387" x2="1200" y2="402" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="945" y1="349" x2="942" y2="375" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="1009" y1="271" x2="1006" y2="293" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="1076" y1="538" x2="1073" y2="561" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="84" y1="63" x2="81" y2="105" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="697" y1="520" x2="694" y2="552" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="390" y1="145" x2="387" y2="180" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="403" y1="113" x2="400" y2="145" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="506" y1="71" x2="503" y2="91" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1.2" />
      <line x1="829" y1="344" x2="826" y2="369" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="176" y1="280" x2="173" y2="294" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1.2" />
      <line x1="754" y1="449" x2="751" y2="480" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="796" y1="250" x2="793" y2="274" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="814" y1="202" x2="811" y2="244" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="812" y1="191" x2="809" y2="217" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="120" y1="380" x2="117" y2="423" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="1123" y1="509" x2="1120" y2="523" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1.2" />
      <line x1="403" y1="109" x2="400" y2="151" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="59" y1="25" x2="56" y2="57" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="159" y1="291" x2="156" y2="313" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="367" y1="533" x2="364" y2="566" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="306" y1="99" x2="303" y2="138" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="213" y1="484" x2="210" y2="500" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="416" y1="210" x2="413" y2="232" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="733" y1="20" x2="730" y2="51" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="922" y1="275" x2="919" y2="301" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="1011" y1="318" x2="1008" y2="346" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="1214" y1="462" x2="1211" y2="497" stroke="#ffffff" strokeOpacity="0.07" strokeWidth="1.2" />
      <line x1="829" y1="542" x2="826" y2="558" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1.2" />
      <line x1="111" y1="155" x2="108" y2="169" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="213" y1="476" x2="210" y2="510" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="125" y1="211" x2="122" y2="233" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="833" y1="458" x2="830" y2="501" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="540" y1="291" x2="537" y2="318" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <line x1="554" y1="402" x2="551" y2="422" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="511" y1="351" x2="508" y2="392" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="698" y1="175" x2="695" y2="212" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="225" y1="204" x2="222" y2="230" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="1055" y1="140" x2="1052" y2="157" stroke="#ffffff" strokeOpacity="0.11" strokeWidth="1.2" />
      <line x1="19" y1="17" x2="16" y2="47" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1.2" />
      <line x1="204" y1="500" x2="201" y2="525" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1.2" />
      <line x1="1215" y1="228" x2="1212" y2="258" stroke="#ffffff" strokeOpacity="0.13" strokeWidth="1.2" />
      <line x1="258" y1="490" x2="255" y2="532" stroke="#ffffff" strokeOpacity="0.09" strokeWidth="1.2" />
      <line x1="12" y1="18" x2="9" y2="50" stroke="#ffffff" strokeOpacity="0.10" strokeWidth="1.2" />
      <ellipse cx="614" cy="26" rx="4.0" ry="5.6" fill="#ffffff" fillOpacity="0.31" />
      <ellipse cx="804" cy="452" rx="3.9" ry="5.5" fill="#ffffff" fillOpacity="0.30" />
      <ellipse cx="932" cy="319" rx="1.7" ry="2.4" fill="#ffffff" fillOpacity="0.19" />
      <ellipse cx="568" cy="39" rx="2.9" ry="4.1" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="155" cy="185" rx="3.7" ry="5.2" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="1227" cy="52" rx="4.0" ry="5.6" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="647" cy="7" rx="3.0" ry="4.1" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="616" cy="425" rx="2.5" ry="3.6" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="389" cy="11" rx="3.8" ry="5.3" fill="#ffffff" fillOpacity="0.23" />
      <ellipse cx="252" cy="379" rx="2.0" ry="2.8" fill="#ffffff" fillOpacity="0.25" />
      <ellipse cx="198" cy="528" rx="4.4" ry="6.2" fill="#ffffff" fillOpacity="0.15" />
      <ellipse cx="776" cy="504" rx="2.8" ry="4.0" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="73" cy="558" rx="1.6" ry="2.2" fill="#ffffff" fillOpacity="0.18" />
      <ellipse cx="709" cy="196" rx="3.5" ry="4.9" fill="#ffffff" fillOpacity="0.15" />
      <ellipse cx="266" cy="288" rx="2.0" ry="2.8" fill="#ffffff" fillOpacity="0.30" />
      <ellipse cx="191" cy="260" rx="2.6" ry="3.7" fill="#ffffff" fillOpacity="0.23" />
      <ellipse cx="427" cy="270" rx="4.1" ry="5.7" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="109" cy="439" rx="1.6" ry="2.3" fill="#ffffff" fillOpacity="0.32" />
      <ellipse cx="217" cy="576" rx="3.4" ry="4.7" fill="#ffffff" fillOpacity="0.12" />
      <ellipse cx="716" cy="52" rx="1.9" ry="2.7" fill="#ffffff" fillOpacity="0.21" />
      <ellipse cx="917" cy="130" rx="1.6" ry="2.3" fill="#ffffff" fillOpacity="0.24" />
      <ellipse cx="134" cy="220" rx="4.3" ry="6.0" fill="#ffffff" fillOpacity="0.23" />
      <ellipse cx="67" cy="505" rx="4.0" ry="5.6" fill="#ffffff" fillOpacity="0.20" />
      <ellipse cx="829" cy="517" rx="1.7" ry="2.4" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="1162" cy="466" rx="3.8" ry="5.3" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="553" cy="416" rx="3.7" ry="5.2" fill="#ffffff" fillOpacity="0.18" />
      <ellipse cx="106" cy="213" rx="3.9" ry="5.4" fill="#ffffff" fillOpacity="0.32" />
      <ellipse cx="440" cy="377" rx="2.5" ry="3.5" fill="#ffffff" fillOpacity="0.25" />
      <ellipse cx="22" cy="316" rx="3.9" ry="5.5" fill="#ffffff" fillOpacity="0.18" />
      <ellipse cx="311" cy="37" rx="1.9" ry="2.6" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="467" cy="552" rx="1.8" ry="2.5" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="608" cy="184" rx="3.9" ry="5.5" fill="#ffffff" fillOpacity="0.27" />
      <ellipse cx="99" cy="184" rx="3.0" ry="4.2" fill="#ffffff" fillOpacity="0.17" />
      <ellipse cx="19" cy="26" rx="2.3" ry="3.2" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="871" cy="399" rx="3.6" ry="5.0" fill="#ffffff" fillOpacity="0.31" />
      <ellipse cx="1070" cy="68" rx="3.5" ry="4.9" fill="#ffffff" fillOpacity="0.26" />
      <ellipse cx="1208" cy="298" rx="2.2" ry="3.1" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="180" cy="591" rx="2.6" ry="3.7" fill="#ffffff" fillOpacity="0.29" />
      <ellipse cx="570" cy="517" rx="3.7" ry="5.2" fill="#ffffff" fillOpacity="0.13" />
      <ellipse cx="983" cy="99" rx="3.0" ry="4.2" fill="#ffffff" fillOpacity="0.15" />
      <ellipse cx="409" cy="334" rx="2.4" ry="3.4" fill="#ffffff" fillOpacity="0.16" />
      <ellipse cx="413" cy="558" rx="2.7" ry="3.8" fill="#ffffff" fillOpacity="0.32" />
      <ellipse cx="425" cy="137" rx="3.3" ry="4.7" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="148" cy="491" rx="4.2" ry="5.9" fill="#ffffff" fillOpacity="0.27" />
      <ellipse cx="265" cy="222" rx="3.2" ry="4.5" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="696" cy="189" rx="3.1" ry="4.3" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="342" cy="589" rx="1.9" ry="2.7" fill="#ffffff" fillOpacity="0.27" />
      <ellipse cx="775" cy="164" rx="3.0" ry="4.2" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="210" cy="483" rx="4.0" ry="5.5" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="779" cy="219" rx="2.1" ry="3.0" fill="#ffffff" fillOpacity="0.26" />
      <ellipse cx="314" cy="158" rx="2.8" ry="3.9" fill="#ffffff" fillOpacity="0.29" />
      <ellipse cx="396" cy="389" rx="2.7" ry="3.8" fill="#ffffff" fillOpacity="0.24" />
      <ellipse cx="8" cy="354" rx="3.7" ry="5.2" fill="#ffffff" fillOpacity="0.15" />
      <ellipse cx="996" cy="89" rx="2.2" ry="3.1" fill="#ffffff" fillOpacity="0.20" />
      <ellipse cx="880" cy="231" rx="2.9" ry="4.1" fill="#ffffff" fillOpacity="0.12" />
      <ellipse cx="1005" cy="596" rx="2.3" ry="3.3" fill="#ffffff" fillOpacity="0.23" />
      <ellipse cx="1121" cy="241" rx="2.7" ry="3.7" fill="#ffffff" fillOpacity="0.29" />
      <ellipse cx="646" cy="490" rx="2.1" ry="2.9" fill="#ffffff" fillOpacity="0.13" />
      <ellipse cx="1105" cy="317" rx="2.9" ry="4.1" fill="#ffffff" fillOpacity="0.22" />
      <ellipse cx="225" cy="592" rx="2.7" ry="3.8" fill="#ffffff" fillOpacity="0.30" />
      <ellipse cx="171" cy="74" rx="2.9" ry="4.0" fill="#ffffff" fillOpacity="0.18" />
      <ellipse cx="233" cy="334" rx="3.9" ry="5.4" fill="#ffffff" fillOpacity="0.25" />
      <ellipse cx="773" cy="160" rx="1.8" ry="2.5" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="609" cy="471" rx="1.9" ry="2.7" fill="#ffffff" fillOpacity="0.15" />
      <ellipse cx="758" cy="418" rx="2.4" ry="3.4" fill="#ffffff" fillOpacity="0.20" />
      <ellipse cx="735" cy="559" rx="2.5" ry="3.5" fill="#ffffff" fillOpacity="0.14" />
      <ellipse cx="719" cy="56" rx="2.3" ry="3.2" fill="#ffffff" fillOpacity="0.27" />
      <ellipse cx="590" cy="593" rx="3.6" ry="5.0" fill="#ffffff" fillOpacity="0.24" />
      <ellipse cx="367" cy="126" rx="4.4" ry="6.1" fill="#ffffff" fillOpacity="0.30" />
      <ellipse cx="695" cy="361" rx="4.3" ry="6.0" fill="#ffffff" fillOpacity="0.21" />
      </g>
      <g id="running">
      <g className="autumn-run" style={{ animationDuration: "17s", animationDelay: "-13.6s" }}><ellipse cx="212" cy="96" rx="3.6" ry="5.2" fill="#ffffff" fillOpacity="0.34" /></g>
      <g className="autumn-run" style={{ animationDuration: "23s", animationDelay: "-6s" }}><ellipse cx="690" cy="150" rx="4.1" ry="5.9" fill="#ffffff" fillOpacity="0.32" /></g>
      <g className="autumn-run" style={{ animationDuration: "19s", animationDelay: "-2s" }}><ellipse cx="1010" cy="60" rx="3.3" ry="4.8" fill="#ffffff" fillOpacity="0.3" /></g>
      <g className="autumn-run" style={{ animationDuration: "29s", animationDelay: "-17s" }}><ellipse cx="430" cy="250" rx="3.8" ry="5.4" fill="#ffffff" fillOpacity="0.33" /></g>
      </g>

      </g>
      <g transform="translate(40 0)">
      <ellipse className="autumn-leaf" cx="120" cy="-40" rx="8" ry="4.5" fill="#e8a23c" style={{ animationDelay: "0s" }} />
      <ellipse className="autumn-leaf" cx="380" cy="-40" rx="8" ry="4.5" fill="#d97a35" style={{ animationDelay: "-2.5s" }} />
      <ellipse className="autumn-leaf" cx="640" cy="-40" rx="8" ry="4.5" fill="#c9622c" style={{ animationDelay: "-5s" }} />
      <ellipse className="autumn-leaf" cx="900" cy="-40" rx="8" ry="4.5" fill="#e8a23c" style={{ animationDelay: "-7.5s" }} />
      <ellipse className="autumn-leaf" cx="1100" cy="-40" rx="8" ry="4.5" fill="#b4502a" style={{ animationDelay: "-10s" }} />
      <ellipse className="autumn-leaf" cx="260" cy="-40" rx="8" ry="4.5" fill="#d97a35" style={{ animationDelay: "-4s" }} />
      <ellipse className="autumn-leaf" cx="760" cy="-40" rx="8" ry="4.5" fill="#e8a23c" style={{ animationDelay: "-8.5s" }} />
      <ellipse className="autumn-leaf" cx="520" cy="-40" rx="8" ry="4.5" fill="#c9622c" style={{ animationDelay: "-1.2s" }} />
      </g>
      <rect x="40" y="0" width="1250" height="600" fill="url(#glass4)" />
    </Room>
  );
}
