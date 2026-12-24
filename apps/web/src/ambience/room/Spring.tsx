/** The Room in Spring: a blue to lilac to pink sky with a diffuse glow, short creamy clouds crossing, lilac buildings, two cherry trees, petals falling slowly, flowers on the sill nodding now and then.
 *  Since #470 a pastel late afternoon: a lighter sky with a soft peach above the roofs, opaque crowns with small petals, flowers in colonies with tufts of grass, a rosy light and a slant of it on the desk, a butterfly now and then.
 *  Generated from the canvas board "Room, Spring" (SeasonRoomSpringDay11.dc.html); its moving layers are the classes in spring.css and room.css. */
import { MantelLamp, MantelLampDefs, MantelPlant } from "./Mantel";
import Room from "./Room";
import "./spring.css";

/** On the mantel: the lamp and the plant in flower. */
function Mantel() {
  return (
    <>
      <MantelLamp />
      <MantelPlant season="spring" shadow={0} />
    </>
  );
}

/** A cloud around its own origin: an outline with a nearly sharp edge and, clipped to it, its light and shade well blurred. */
const CLOUD = (
  <><g filter="url(#cloudedge4)" opacity="0.9" fill="#f9d9e6"><ellipse cx="0" cy="0" rx="170" ry="13" /><ellipse cx="-34" cy="-9" rx="104" ry="10" /><ellipse cx="62" cy="-5" rx="72" ry="8" /><ellipse cx="-110" cy="4" rx="70" ry="6" /><ellipse cx="14" cy="9" rx="150" ry="9" /></g><g clipPath="url(#cloudclip4)"><g filter="url(#cloudvol4)"><ellipse cx="14" cy="13" rx="160" ry="9" fill="#a987c4" fillOpacity="0.5" /><ellipse cx="-34" cy="-10" rx="110" ry="10" fill="#ffffff" fillOpacity="0.85" /><ellipse cx="62" cy="-6" rx="76" ry="8" fill="#ffffff" fillOpacity="0.8" /><ellipse cx="-110" cy="5" rx="74" ry="6" fill="#ffd9c4" fillOpacity="0.6" /></g></g></>
);

export default function SpringRoom() {
  return (
    <Room vignette={0.3} mantel={<Mantel />} leftLight shadows={{ from: "window", strength: 0.42 }}
      windowLight={{
        desk: (
          <>
            <ellipse cx="680" cy="668" rx="820" ry="170" fill="url(#springrose4)" />
            <rect x="120" y="640" width="1200" height="2.5" fill="url(#springsill4)" />
            <g id="spring-slant"><polygon points="416,642 704,642 1104,900 686,900" fill="url(#springslant4)" /><polygon points="432,642 688,642 1081,900 709,900" fill="url(#springslant4)" /><polygon points="447,642 673,642 1057,900 733,900" fill="url(#springslant4)" /><polygon points="463,642 657,642 1034,900 756,900" fill="url(#springslant4)" /><polygon points="756,642 914,642 1414,900 1186,900" fill="url(#springslant4)" /><polygon points="764,642 906,642 1402,900 1198,900" fill="url(#springslant4)" /><polygon points="772,642 898,642 1390,900 1210,900" fill="url(#springslant4)" /><polygon points="779,642 891,642 1378,900 1222,900" fill="url(#springslant4)" /></g>
          </>
        ),
        room: null,
      }}
      defs={
        <>
          <MantelLampDefs />
          <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a6cc4" />
          <stop offset="0.4" stopColor="#aca4d8" />
          <stop offset="0.6" stopColor="#d6b4cf" />
          <stop offset="0.8" stopColor="#f2c8c2" />
          <stop offset="1" stopColor="#f8d5c0" />
          </linearGradient>
          <linearGradient id="haze4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c6d6a6" stopOpacity="0" /><stop offset="0.84" stopColor="#c6d6a6" stopOpacity="0" /><stop offset="0.885" stopColor="#c6d6a6" stopOpacity="0.8" /><stop offset="0.94" stopColor="#a3d184" stopOpacity="0.8" /><stop offset="1" stopColor="#7cc862" stopOpacity="0.85" /></linearGradient>
          <radialGradient id="springrose4" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd2dc" stopOpacity="0.2" /><stop offset="1" stopColor="#ffd2dc" stopOpacity="0" /></radialGradient>
          <linearGradient id="springsill4" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffdce4" stopOpacity="0" /><stop offset="0.5" stopColor="#ffdce4" stopOpacity="0.5" /><stop offset="1" stopColor="#ffdce4" stopOpacity="0" /></linearGradient>
          <linearGradient id="springslant4" x1="0" y1="640" x2="0" y2="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ffc6d0" stopOpacity="0.055" /><stop offset="1" stopColor="#ffc6d0" stopOpacity="0" /></linearGradient>
          <radialGradient id="sun4" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd0c0" stopOpacity="0.42" />
          <stop offset="0.35" stopColor="#ffd0c0" stopOpacity="0.26" />
          <stop offset="0.7" stopColor="#ffd0c0" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffd0c0" stopOpacity="0" />
          </radialGradient>
        </>
      }
    >
      <rect x="40" y="0" width="1250" height="600" fill="url(#sky4)" />
      <ellipse cx="760" cy="500" rx="620" ry="380" fill="url(#sun4)" />
      <defs><filter id="cloudedge4" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="0.9" /></filter><filter id="cloudvol4" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="6" /></filter><clipPath id="cloudclip4"><ellipse cx="0" cy="0" rx="170" ry="13" /><ellipse cx="-34" cy="-9" rx="104" ry="10" /><ellipse cx="62" cy="-5" rx="72" ry="8" /><ellipse cx="-110" cy="4" rx="70" ry="6" /><ellipse cx="14" cy="9" rx="150" ry="9" /></clipPath></defs>
      <g className="spring-cloud" style={{ animationDuration: "150s" }}>
      <g transform="translate(0 0)"><g transform="translate(72 110) scale(0.68 1.11)">{CLOUD}</g><g transform="translate(610 238) scale(0.44 0.82)">{CLOUD}</g></g>
      <g transform="translate(-1250 0)"><g transform="translate(72 110) scale(0.68 1.11)">{CLOUD}</g><g transform="translate(610 238) scale(0.44 0.82)">{CLOUD}</g></g>
      </g>
      <g className="spring-cloud" style={{ animationDuration: "210s" }}>
      <g transform="translate(0 0)"><g transform="translate(422 82) scale(0.82 1.35)">{CLOUD}</g><g transform="translate(884 64) scale(0.66 1.15)">{CLOUD}</g></g>
      <g transform="translate(-1250 0)"><g transform="translate(422 82) scale(0.82 1.35)">{CLOUD}</g><g transform="translate(884 64) scale(0.66 1.15)">{CLOUD}</g></g>
      </g>
      <g className="spring-cloud" style={{ animationDuration: "270s" }}>
      <g transform="translate(0 0)"><g transform="translate(954 128) scale(0.56 0.92)">{CLOUD}</g><g transform="translate(1268 144) scale(0.45 0.78)">{CLOUD}</g></g>
      <g transform="translate(-1250 0)"><g transform="translate(954 128) scale(0.56 0.92)">{CLOUD}</g><g transform="translate(1268 144) scale(0.45 0.78)">{CLOUD}</g></g>
      </g>
      <g className="spring-cloud" style={{ animationDuration: "300s" }}>
      <g transform="translate(0 0)"><g transform="translate(1059 68) scale(0.79 1.3)">{CLOUD}</g><g transform="translate(1501 54) scale(0.63 1.11)">{CLOUD}</g></g>
      <g transform="translate(-1250 0)"><g transform="translate(1059 68) scale(0.79 1.3)">{CLOUD}</g><g transform="translate(1501 54) scale(0.63 1.11)">{CLOUD}</g></g>
      </g>
      <g transform="translate(40 0)" filter="url(#soft4)" opacity="0.9">
      <g id="far">
      <rect x="0" y="298" width="24" height="126" fill="#8486ba" />
      <rect x="6" y="288" width="12" height="12" fill="#8486ba" />
      <rect x="27" y="317" width="37" height="107" fill="#8486ba" />
      <rect x="33" y="325" width="3" height="4" fill="#f6d7a0" opacity="0.23" />
      <rect x="51" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.24" />
      <rect x="69" y="363" width="39" height="61" fill="#8486ba" />
      <rect x="75" y="371" width="3" height="4" fill="#f6d7a0" opacity="0.21" />
      <rect x="111" y="339" width="56" height="85" fill="#8486ba" />
      <rect x="117" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.17" />
      <rect x="144" y="380" width="3" height="4" fill="#ffe9c2" opacity="0.20" />
      <rect x="170" y="358" width="24" height="66" fill="#8486ba" />
      <rect x="176" y="348" width="12" height="12" fill="#8486ba" />
      <rect x="176" y="366" width="3" height="4" fill="#f6d7a0" opacity="0.20" />
      <rect x="197" y="359" width="55" height="65" fill="#8486ba" />
      <rect x="212" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="203" y="378" width="3" height="4" fill="#ffe9c2" opacity="0.19" />
      <rect x="230" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.26" />
      <rect x="212" y="400" width="3" height="4" fill="#f6d7a0" opacity="0.29" />
      <rect x="254" y="303" width="55" height="121" fill="#8486ba" />
      <rect x="278" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.23" />
      <rect x="312" y="321" width="32" height="103" fill="#8486ba" />
      <rect x="318" y="329" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="327" y="351" width="3" height="4" fill="#f6d7a0" opacity="0.24" />
      <rect x="318" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="327" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="347" y="291" width="40" height="133" fill="#8486ba" />
      <rect x="362" y="310" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="362" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="371" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.20" />
      <rect x="353" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="362" y="365" width="3" height="4" fill="#f6d7a0" opacity="0.29" />
      <rect x="391" y="329" width="41" height="95" fill="#8486ba" />
      <rect x="415" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="406" y="403" width="3" height="4" fill="#ffe9c2" opacity="0.28" />
      <rect x="438" y="341" width="43" height="83" fill="#8486ba" />
      <rect x="462" y="393" width="3" height="4" fill="#f6d7a0" opacity="0.29" />
      <rect x="444" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="453" y="404" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="484" y="318" width="58" height="106" fill="#8486ba" />
      <rect x="498" y="308" width="29" height="12" fill="#8486ba" />
      <rect x="490" y="326" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="526" y="348" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="526" y="370" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="517" y="381" width="3" height="4" fill="#ffe9c2" opacity="0.23" />
      <rect x="549" y="375" width="58" height="49" fill="#8486ba" />
      <rect x="563" y="365" width="29" height="12" fill="#8486ba" />
      <rect x="564" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.24" />
      <rect x="564" y="405" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="613" y="317" width="42" height="107" fill="#8486ba" />
      <rect x="637" y="347" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="637" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.21" />
      <rect x="628" y="391" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="619" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.20" />
      <rect x="661" y="291" width="24" height="133" fill="#8486ba" />
      <rect x="667" y="281" width="12" height="12" fill="#8486ba" />
      <rect x="667" y="321" width="3" height="4" fill="#f6d7a0" opacity="0.27" />
      <rect x="688" y="302" width="55" height="122" fill="#8486ba" />
      <rect x="721" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.19" />
      <rect x="730" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="748" y="366" width="44" height="58" fill="#8486ba" />
      <rect x="759" y="356" width="22" height="12" fill="#8486ba" />
      <rect x="754" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="754" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.21" />
      <rect x="763" y="396" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="781" y="396" width="3" height="4" fill="#ffe9c2" opacity="0.20" />
      <rect x="795" y="328" width="45" height="96" fill="#8486ba" />
      <rect x="801" y="369" width="3" height="4" fill="#f6d7a0" opacity="0.20" />
      <rect x="819" y="402" width="3" height="4" fill="#f6d7a0" opacity="0.23" />
      <rect x="846" y="376" width="48" height="48" fill="#8486ba" />
      <rect x="852" y="406" width="3" height="4" fill="#ffe9c2" opacity="0.25" />
      <rect x="901" y="324" width="44" height="100" fill="#8486ba" />
      <rect x="912" y="314" width="22" height="12" fill="#8486ba" />
      <rect x="934" y="332" width="3" height="4" fill="#f6d7a0" opacity="0.27" />
      <rect x="916" y="343" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="916" y="354" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="934" y="387" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="916" y="398" width="3" height="4" fill="#f6d7a0" opacity="0.26" />
      <rect x="947" y="353" width="51" height="71" fill="#8486ba" />
      <rect x="962" y="361" width="3" height="4" fill="#ffe9c2" opacity="0.29" />
      <rect x="953" y="372" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="953" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="971" y="394" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="1005" y="316" width="46" height="108" fill="#8486ba" />
      <rect x="1016" y="306" width="23" height="12" fill="#8486ba" />
      <rect x="1029" y="346" width="3" height="4" fill="#f6d7a0" opacity="0.19" />
      <rect x="1029" y="368" width="3" height="4" fill="#f6d7a0" opacity="0.28" />
      <rect x="1020" y="379" width="3" height="4" fill="#f6d7a0" opacity="0.23" />
      <rect x="1011" y="390" width="3" height="4" fill="#ffe9c2" opacity="0.26" />
      <rect x="1053" y="372" width="28" height="52" fill="#8486ba" />
      <rect x="1060" y="362" width="14" height="12" fill="#8486ba" />
      <rect x="1068" y="380" width="3" height="4" fill="#f6d7a0" opacity="0.21" />
      <rect x="1087" y="303" width="48" height="121" fill="#8486ba" />
      <rect x="1099" y="293" width="24" height="12" fill="#8486ba" />
      <rect x="1120" y="377" width="3" height="4" fill="#f6d7a0" opacity="0.27" />
      <rect x="1102" y="388" width="3" height="4" fill="#f6d7a0" opacity="0.29" />
      <rect x="1111" y="388" width="3" height="4" fill="#ffe9c2" opacity="0.26" />
      <rect x="1120" y="399" width="3" height="4" fill="#f6d7a0" opacity="0.21" />
      <rect x="1141" y="343" width="27" height="81" fill="#8486ba" />
      <rect x="1147" y="333" width="13" height="12" fill="#8486ba" />
      <rect x="1147" y="373" width="3" height="4" fill="#f6d7a0" opacity="0.22" />
      <rect x="1156" y="384" width="3" height="4" fill="#f6d7a0" opacity="0.24" />
      <rect x="1147" y="406" width="3" height="4" fill="#f6d7a0" opacity="0.17" />
      <rect x="1173" y="293" width="30" height="131" fill="#8486ba" />
      <rect x="1188" y="345" width="3" height="4" fill="#f6d7a0" opacity="0.25" />
      <rect x="1188" y="356" width="3" height="4" fill="#ffe9c2" opacity="0.17" />
      <rect x="1179" y="367" width="3" height="4" fill="#f6d7a0" opacity="0.26" />
      <rect x="1179" y="389" width="3" height="4" fill="#f6d7a0" opacity="0.18" />
      <rect x="1205" y="335" width="29" height="89" fill="#8486ba" />
      <rect x="1237" y="344" width="29" height="80" fill="#8486ba" />
      <rect x="1252" y="374" width="3" height="4" fill="#f6d7a0" opacity="0.29" />
      <rect x="1271" y="330" width="24" height="94" fill="#8486ba" />
      <rect x="1277" y="320" width="12" height="12" fill="#8486ba" />
      <rect x="1297" y="311" width="24" height="113" fill="#8486ba" />
      </g>
      <g id="mid">
      <rect x="0" y="400" width="40" height="74" fill="#66689c" />
      <rect x="10" y="390" width="20" height="12" fill="#66689c" />
      <rect x="18" y="422" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="46" y="342" width="65" height="132" fill="#66689c" />
      <rect x="62" y="332" width="32" height="12" fill="#66689c" />
      <rect x="76" y="378" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="64" y="392" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="88" y="406" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="52" y="434" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="64" y="434" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="76" y="434" width="5" height="6" fill="#ffdda8" opacity="0.20" />
      <rect x="52" y="448" width="5" height="6" fill="#ffdda8" opacity="0.25" />
      <rect x="116" y="305" width="58" height="169" fill="#66689c" />
      <rect x="146" y="313" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="122" y="327" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="134" y="341" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="146" y="341" width="5" height="6" fill="#ffdda8" opacity="0.27" />
      <rect x="134" y="355" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="146" y="355" width="5" height="6" fill="#f2c27c" opacity="0.21" />
      <rect x="146" y="369" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="134" y="383" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="134" y="397" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="122" y="453" width="5" height="6" fill="#ffdda8" opacity="0.27" />
      <rect x="158" y="453" width="5" height="6" fill="#ffdda8" opacity="0.20" />
      <rect x="178" y="333" width="83" height="141" fill="#66689c" />
      <rect x="184" y="341" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="196" y="341" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="220" y="341" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="196" y="355" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="220" y="355" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      <rect x="184" y="369" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="232" y="369" width="5" height="6" fill="#ffdda8" opacity="0.22" />
      <rect x="196" y="397" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="184" y="411" width="5" height="6" fill="#ffdda8" opacity="0.29" />
      <rect x="220" y="439" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="244" y="439" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="208" y="453" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="232" y="453" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="267" y="388" width="81" height="86" fill="#66689c" />
      <rect x="287" y="378" width="40" height="12" fill="#66689c" />
      <rect x="285" y="396" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="273" y="424" width="5" height="6" fill="#ffdda8" opacity="0.22" />
      <rect x="297" y="424" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="309" y="452" width="5" height="6" fill="#f2c27c" opacity="0.21" />
      <rect x="353" y="396" width="83" height="78" fill="#66689c" />
      <rect x="373" y="386" width="41" height="12" fill="#66689c" />
      <rect x="371" y="418" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="395" y="418" width="5" height="6" fill="#ffdda8" opacity="0.18" />
      <rect x="407" y="432" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="383" y="446" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="439" y="363" width="41" height="111" fill="#66689c" />
      <rect x="483" y="340" width="76" height="134" fill="#66689c" />
      <rect x="525" y="348" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="501" y="404" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="525" y="404" width="5" height="6" fill="#f2c27c" opacity="0.24" />
      <rect x="489" y="418" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="513" y="418" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      <rect x="525" y="418" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="566" y="304" width="43" height="170" fill="#66689c" />
      <rect x="576" y="294" width="21" height="12" fill="#66689c" />
      <rect x="572" y="354" width="5" height="6" fill="#ffdda8" opacity="0.22" />
      <rect x="572" y="396" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="612" y="305" width="84" height="169" fill="#66689c" />
      <rect x="633" y="295" width="42" height="12" fill="#66689c" />
      <rect x="654" y="313" width="5" height="6" fill="#f2c27c" opacity="0.18" />
      <rect x="630" y="327" width="5" height="6" fill="#ffdda8" opacity="0.23" />
      <rect x="642" y="327" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="666" y="327" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="654" y="341" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="654" y="355" width="5" height="6" fill="#f2c27c" opacity="0.30" />
      <rect x="630" y="383" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="618" y="397" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="642" y="397" width="5" height="6" fill="#f2c27c" opacity="0.27" />
      <rect x="678" y="397" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="654" y="411" width="5" height="6" fill="#ffdda8" opacity="0.23" />
      <rect x="678" y="425" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="642" y="439" width="5" height="6" fill="#f2c27c" opacity="0.24" />
      <rect x="678" y="439" width="5" height="6" fill="#ffdda8" opacity="0.27" />
      <rect x="654" y="453" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="702" y="317" width="87" height="157" fill="#66689c" />
      <rect x="744" y="325" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="756" y="325" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="708" y="353" width="5" height="6" fill="#ffdda8" opacity="0.29" />
      <rect x="756" y="367" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="744" y="381" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="756" y="381" width="5" height="6" fill="#ffdda8" opacity="0.23" />
      <rect x="768" y="381" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="744" y="409" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="708" y="423" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="732" y="423" width="5" height="6" fill="#f2c27c" opacity="0.27" />
      <rect x="720" y="437" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="744" y="451" width="5" height="6" fill="#ffdda8" opacity="0.20" />
      <rect x="792" y="338" width="67" height="136" fill="#66689c" />
      <rect x="810" y="346" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="810" y="360" width="5" height="6" fill="#ffdda8" opacity="0.29" />
      <rect x="822" y="388" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="822" y="402" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="798" y="416" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="822" y="416" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="810" y="430" width="5" height="6" fill="#f2c27c" opacity="0.18" />
      <rect x="864" y="362" width="79" height="112" fill="#66689c" />
      <rect x="883" y="352" width="39" height="12" fill="#66689c" />
      <rect x="882" y="370" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="894" y="370" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="882" y="384" width="5" height="6" fill="#ffdda8" opacity="0.28" />
      <rect x="906" y="398" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="870" y="412" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="870" y="440" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="894" y="440" width="5" height="6" fill="#f2c27c" opacity="0.20" />
      <rect x="870" y="454" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="894" y="454" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="947" y="320" width="53" height="154" fill="#66689c" />
      <rect x="953" y="328" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      <rect x="977" y="342" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="965" y="454" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="1005" y="339" width="81" height="135" fill="#66689c" />
      <rect x="1047" y="347" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="1059" y="347" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      <rect x="1059" y="361" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="1071" y="375" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="1035" y="389" width="5" height="6" fill="#ffdda8" opacity="0.21" />
      <rect x="1059" y="389" width="5" height="6" fill="#f2c27c" opacity="0.17" />
      <rect x="1011" y="431" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="1023" y="445" width="5" height="6" fill="#f2c27c" opacity="0.26" />
      <rect x="1092" y="379" width="63" height="95" fill="#66689c" />
      <rect x="1098" y="401" width="5" height="6" fill="#f2c27c" opacity="0.29" />
      <rect x="1134" y="401" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="1098" y="415" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="1110" y="415" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="1122" y="415" width="5" height="6" fill="#f2c27c" opacity="0.23" />
      <rect x="1134" y="429" width="5" height="6" fill="#ffdda8" opacity="0.26" />
      <rect x="1162" y="407" width="81" height="67" fill="#66689c" />
      <rect x="1192" y="415" width="5" height="6" fill="#ffdda8" opacity="0.18" />
      <rect x="1192" y="429" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="1168" y="443" width="5" height="6" fill="#f2c27c" opacity="0.27" />
      <rect x="1216" y="443" width="5" height="6" fill="#f2c27c" opacity="0.28" />
      <rect x="1245" y="339" width="53" height="135" fill="#66689c" />
      <rect x="1275" y="347" width="5" height="6" fill="#f2c27c" opacity="0.22" />
      <rect x="1251" y="361" width="5" height="6" fill="#ffdda8" opacity="0.21" />
      <rect x="1275" y="361" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      <rect x="1251" y="375" width="5" height="6" fill="#f2c27c" opacity="0.21" />
      <rect x="1251" y="389" width="5" height="6" fill="#f2c27c" opacity="0.19" />
      <rect x="1275" y="431" width="5" height="6" fill="#ffdda8" opacity="0.25" />
      <rect x="1305" y="399" width="39" height="75" fill="#66689c" />
      <rect x="1314" y="389" width="19" height="12" fill="#66689c" />
      <rect x="1323" y="407" width="5" height="6" fill="#ffdda8" opacity="0.20" />
      <rect x="1311" y="421" width="5" height="6" fill="#f2c27c" opacity="0.25" />
      </g>
      <g id="near">
      <rect x="0" y="466" width="1250" height="80" fill="#8486ba" opacity="0.6" />
      <rect x="0" y="413" width="136" height="131" fill="#4a4c7c" />
      <rect x="34" y="403" width="68" height="12" fill="#4a4c7c" />
      <rect x="102" y="421" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect className="flick" x="118" y="457" width="7" height="9" fill="#ffd28a" opacity="0.27" />
      <rect className="flick" x="54" y="475" width="7" height="9" fill="#ffd28a" opacity="0.23" />
      <rect className="flick" x="86" y="475" width="7" height="9" fill="#ffd28a" opacity="0.29" />
      <rect x="6" y="511" width="7" height="9" fill="#f0b35a" opacity="0.24" />
      <rect x="118" y="511" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect x="142" y="400" width="66" height="144" fill="#4a4c7c" />
      <rect x="158" y="390" width="33" height="12" fill="#4a4c7c" />
      <rect x="148" y="498" width="7" height="9" fill="#f0b35a" opacity="0.29" />
      <rect x="164" y="498" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect x="148" y="516" width="7" height="9" fill="#f0b35a" opacity="0.21" />
      <rect x="214" y="392" width="83" height="152" fill="#4a4c7c" />
      <rect x="234" y="382" width="41" height="12" fill="#4a4c7c" />
      <rect className="flick" x="252" y="400" width="7" height="9" fill="#ffd28a" opacity="0.19" />
      <rect x="236" y="418" width="7" height="9" fill="#f0b35a" opacity="0.23" />
      <rect x="252" y="418" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect x="268" y="418" width="7" height="9" fill="#f0b35a" opacity="0.21" />
      <rect className="flick" x="236" y="436" width="7" height="9" fill="#ffd28a" opacity="0.21" />
      <rect x="252" y="472" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect className="flick" x="268" y="472" width="7" height="9" fill="#ffd28a" opacity="0.27" />
      <rect x="252" y="490" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect x="302" y="430" width="87" height="114" fill="#4a4c7c" />
      <rect x="323" y="420" width="43" height="12" fill="#4a4c7c" />
      <rect className="flick" x="340" y="474" width="7" height="9" fill="#ffd28a" opacity="0.20" />
      <rect className="flick" x="340" y="492" width="7" height="9" fill="#ffd28a" opacity="0.25" />
      <rect x="391" y="438" width="77" height="106" fill="#4a4c7c" />
      <rect x="410" y="428" width="38" height="12" fill="#4a4c7c" />
      <rect x="445" y="446" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="397" y="464" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect x="413" y="464" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="429" y="464" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect x="413" y="482" width="7" height="9" fill="#f0b35a" opacity="0.23" />
      <rect x="429" y="482" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="445" y="482" width="7" height="9" fill="#f0b35a" opacity="0.23" />
      <rect x="429" y="518" width="7" height="9" fill="#f0b35a" opacity="0.27" />
      <rect x="475" y="461" width="94" height="83" fill="#4a4c7c" />
      <rect x="545" y="469" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="497" y="487" width="7" height="9" fill="#f0b35a" opacity="0.25" />
      <rect className="flick" x="481" y="505" width="7" height="9" fill="#ffd28a" opacity="0.17" />
      <rect x="529" y="505" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect x="545" y="505" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect x="575" y="457" width="93" height="87" fill="#4a4c7c" />
      <rect x="598" y="447" width="46" height="12" fill="#4a4c7c" />
      <rect className="flick" x="581" y="483" width="7" height="9" fill="#ffd28a" opacity="0.20" />
      <rect x="613" y="483" width="7" height="9" fill="#f0b35a" opacity="0.25" />
      <rect x="629" y="483" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect x="629" y="501" width="7" height="9" fill="#f0b35a" opacity="0.22" />
      <rect className="flick" x="629" y="519" width="7" height="9" fill="#ffd28a" opacity="0.24" />
      <rect x="673" y="361" width="129" height="183" fill="#4a4c7c" />
      <rect x="679" y="369" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect x="695" y="369" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect className="flick" x="759" y="369" width="7" height="9" fill="#ffd28a" opacity="0.29" />
      <rect className="flick" x="743" y="387" width="7" height="9" fill="#ffd28a" opacity="0.29" />
      <rect x="711" y="405" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="743" y="405" width="7" height="9" fill="#f0b35a" opacity="0.19" />
      <rect x="679" y="423" width="7" height="9" fill="#f0b35a" opacity="0.27" />
      <rect className="flick" x="695" y="441" width="7" height="9" fill="#ffd28a" opacity="0.29" />
      <rect x="711" y="441" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect x="743" y="441" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect className="flick" x="759" y="441" width="7" height="9" fill="#ffd28a" opacity="0.21" />
      <rect x="775" y="441" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect x="727" y="459" width="7" height="9" fill="#f0b35a" opacity="0.28" />
      <rect x="775" y="459" width="7" height="9" fill="#f0b35a" opacity="0.27" />
      <rect x="695" y="477" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect x="727" y="477" width="7" height="9" fill="#f0b35a" opacity="0.25" />
      <rect x="743" y="477" width="7" height="9" fill="#f0b35a" opacity="0.27" />
      <rect x="711" y="495" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect x="727" y="495" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect x="743" y="495" width="7" height="9" fill="#f0b35a" opacity="0.17" />
      <rect x="806" y="444" width="133" height="100" fill="#4a4c7c" />
      <rect x="839" y="434" width="66" height="12" fill="#4a4c7c" />
      <rect x="812" y="470" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect className="flick" x="844" y="470" width="7" height="9" fill="#ffd28a" opacity="0.27" />
      <rect className="flick" x="860" y="470" width="7" height="9" fill="#ffd28a" opacity="0.21" />
      <rect x="908" y="470" width="7" height="9" fill="#f0b35a" opacity="0.22" />
      <rect x="812" y="488" width="7" height="9" fill="#f0b35a" opacity="0.21" />
      <rect x="828" y="488" width="7" height="9" fill="#f0b35a" opacity="0.24" />
      <rect x="946" y="434" width="106" height="110" fill="#4a4c7c" />
      <rect className="flick" x="968" y="442" width="7" height="9" fill="#ffd28a" opacity="0.26" />
      <rect x="1000" y="442" width="7" height="9" fill="#f0b35a" opacity="0.22" />
      <rect x="952" y="478" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect x="1032" y="478" width="7" height="9" fill="#f0b35a" opacity="0.20" />
      <rect className="flick" x="1000" y="496" width="7" height="9" fill="#ffd28a" opacity="0.26" />
      <rect x="984" y="514" width="7" height="9" fill="#f0b35a" opacity="0.23" />
      <rect x="1000" y="514" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect x="1057" y="378" width="66" height="166" fill="#4a4c7c" />
      <rect x="1073" y="368" width="33" height="12" fill="#4a4c7c" />
      <rect x="1063" y="422" width="7" height="9" fill="#f0b35a" opacity="0.25" />
      <rect className="flick" x="1095" y="440" width="7" height="9" fill="#ffd28a" opacity="0.28" />
      <rect x="1063" y="458" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect x="1095" y="458" width="7" height="9" fill="#f0b35a" opacity="0.24" />
      <rect className="flick" x="1079" y="476" width="7" height="9" fill="#ffd28a" opacity="0.19" />
      <rect x="1129" y="403" width="99" height="141" fill="#4a4c7c" />
      <rect className="flick" x="1135" y="429" width="7" height="9" fill="#ffd28a" opacity="0.29" />
      <rect x="1183" y="429" width="7" height="9" fill="#f0b35a" opacity="0.18" />
      <rect className="flick" x="1199" y="429" width="7" height="9" fill="#ffd28a" opacity="0.17" />
      <rect x="1151" y="483" width="7" height="9" fill="#f0b35a" opacity="0.27" />
      <rect x="1199" y="483" width="7" height="9" fill="#f0b35a" opacity="0.19" />
      <rect className="flick" x="1199" y="501" width="7" height="9" fill="#ffd28a" opacity="0.17" />
      <rect x="1234" y="433" width="124" height="111" fill="#4a4c7c" />
      <rect x="1288" y="441" width="7" height="9" fill="#f0b35a" opacity="0.19" />
      <rect x="1336" y="441" width="7" height="9" fill="#f0b35a" opacity="0.23" />
      <rect x="1256" y="477" width="7" height="9" fill="#f0b35a" opacity="0.26" />
      <rect className="flick" x="1320" y="495" width="7" height="9" fill="#ffd28a" opacity="0.20" />
      <rect x="1336" y="513" width="7" height="9" fill="#f0b35a" opacity="0.22" />
      </g>

      </g>
      <rect x="40" y="200" width="1250" height="400" fill="url(#haze4)" />
      <g transform="translate(40 0)">
      <g id="trees">
      <ellipse cx="1010.0" cy="621.8" rx="54" ry="11.8" fill="#27452c" opacity="0.45" filter="url(#blurL4)" />
      <path d="M1002.8 616.0 L1005.6 552.8 L1014.4 552.8 L1017.2 616.0 Z" fill="#3a1d14" />
      <path d="M1010.0 556.0 Q 988.9 528.0 957.2 506.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1001.0 520.8 987.6 492.0" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1018.3 520.0 1030.8 490.4" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <path d="M1010.0 556.0 Q 1031.8 526.4 1064.4 503.2" fill="none" stroke="#3a1d14" strokeWidth="4.8" strokeLinecap="round" />
      <circle cx="1010.4" cy="477.0" r="57.5" fill="#dc9bb3" />
      <circle cx="1007.5" cy="468.1" r="59.2" fill="#eeb6c8" />
      <circle cx="967.3" cy="498.4" r="42.9" fill="#dc9bb3" />
      <circle cx="965.1" cy="491.8" r="44.3" fill="#eeb6c8" />
      <circle cx="1061.3" cy="500.7" r="48.9" fill="#dc9bb3" />
      <circle cx="1058.8" cy="493.1" r="50.4" fill="#d58ea9" />
      <circle cx="989.7" cy="439.7" r="38.4" fill="#f9d6df" />
      <circle cx="1032.5" cy="442.5" r="35.6" fill="#eeb6c8" />
      <circle cx="951.7" cy="474.8" r="30.1" fill="#dc9bb3" />
      <circle cx="950.1" cy="470.2" r="31.0" fill="#f9d6df" />
      <circle cx="1080.1" cy="460.8" r="26.3" fill="#d58ea9" />
      <ellipse cx="961.3" cy="509.9" rx="3.0" ry="1.9" fill="#d58ea9" transform="rotate(-50 961.3 509.9)" />
      <ellipse cx="973.1" cy="505.0" rx="3.0" ry="2.2" fill="#fff3f5" transform="rotate(-17 973.1 505.0)" />
      <ellipse cx="969.9" cy="510.6" rx="2.7" ry="2.1" fill="#fff3f5" transform="rotate(-4 969.9 510.6)" />
      <ellipse cx="962.0" cy="508.9" rx="3.8" ry="2.5" fill="#fff3f5" transform="rotate(55 962.0 508.9)" />
      <ellipse cx="957.5" cy="513.5" rx="3.7" ry="2.4" fill="#fff3f5" transform="rotate(50 957.5 513.5)" />
      <ellipse cx="987.0" cy="477.7" rx="3.1" ry="1.9" fill="#fff3f5" transform="rotate(-50 987.0 477.7)" />
      <ellipse cx="988.0" cy="462.4" rx="3.8" ry="3.0" fill="#fff3f5" transform="rotate(-24 988.0 462.4)" />
      <ellipse cx="977.0" cy="473.0" rx="3.6" ry="2.8" fill="#d58ea9" transform="rotate(27 977.0 473.0)" />
      <ellipse cx="1028.5" cy="499.7" rx="3.3" ry="2.1" fill="#fff3f5" transform="rotate(-40 1028.5 499.7)" />
      <ellipse cx="1028.5" cy="498.2" rx="2.7" ry="1.7" fill="#d58ea9" transform="rotate(-14 1028.5 498.2)" />
      <ellipse cx="1035.6" cy="496.5" rx="3.3" ry="2.1" fill="#d58ea9" transform="rotate(-46 1035.6 496.5)" />
      <ellipse cx="958.5" cy="504.6" rx="3.6" ry="2.8" fill="#fff3f5" transform="rotate(9 958.5 504.6)" />
      <ellipse cx="944.9" cy="501.2" rx="4.2" ry="2.6" fill="#fff3f5" transform="rotate(39 944.9 501.2)" />
      <ellipse cx="958.3" cy="500.7" rx="2.9" ry="1.9" fill="#fff3f5" transform="rotate(2 958.3 500.7)" />
      <ellipse cx="1044.9" cy="430.8" rx="3.6" ry="2.5" fill="#fff3f5" transform="rotate(-36 1044.9 430.8)" />
      <ellipse cx="1048.3" cy="425.1" rx="3.0" ry="1.9" fill="#fff3f5" transform="rotate(51 1048.3 425.1)" />
      <ellipse cx="1043.2" cy="429.7" rx="4.0" ry="2.7" fill="#fff3f5" transform="rotate(12 1043.2 429.7)" />
      <ellipse cx="1049.7" cy="442.3" rx="4.0" ry="3.0" fill="#fff3f5" transform="rotate(-11 1049.7 442.3)" />
      <ellipse cx="1043.2" cy="448.2" rx="4.0" ry="3.1" fill="#d58ea9" transform="rotate(-17 1043.2 448.2)" />
      <ellipse cx="1035.8" cy="453.9" rx="4.0" ry="2.7" fill="#fff3f5" transform="rotate(-33 1035.8 453.9)" />
      <ellipse cx="1031.6" cy="435.0" rx="3.0" ry="2.4" fill="#d58ea9" transform="rotate(-51 1031.6 435.0)" />
      <ellipse cx="1067.8" cy="425.2" rx="2.7" ry="2.1" fill="#fff3f5" transform="rotate(-26 1067.8 425.2)" />
      <ellipse cx="1060.4" cy="425.0" rx="2.9" ry="2.1" fill="#fff3f5" transform="rotate(35 1060.4 425.0)" />
      <ellipse cx="1057.7" cy="429.4" rx="3.9" ry="2.5" fill="#fff3f5" transform="rotate(18 1057.7 429.4)" />
      <ellipse cx="1063.2" cy="425.1" rx="3.9" ry="2.9" fill="#d58ea9" transform="rotate(10 1063.2 425.1)" />
      <ellipse cx="1018.3" cy="507.6" rx="3.7" ry="2.4" fill="#d58ea9" transform="rotate(39 1018.3 507.6)" />
      <ellipse cx="1017.6" cy="499.7" rx="3.3" ry="2.0" fill="#fff3f5" transform="rotate(-46 1017.6 499.7)" />
      <ellipse cx="1004.9" cy="511.1" rx="3.6" ry="2.2" fill="#fff3f5" transform="rotate(38 1004.9 511.1)" />
      <ellipse cx="976.9" cy="460.6" rx="3.2" ry="1.9" fill="#d58ea9" transform="rotate(-2 976.9 460.6)" />
      <ellipse cx="968.2" cy="467.9" rx="3.1" ry="2.0" fill="#fff3f5" transform="rotate(-9 968.2 467.9)" />
      <ellipse cx="975.8" cy="464.2" rx="3.6" ry="2.8" fill="#fff3f5" transform="rotate(-5 975.8 464.2)" />
      <ellipse cx="967.8" cy="466.3" rx="3.3" ry="2.4" fill="#d58ea9" transform="rotate(21 967.8 466.3)" />
      <ellipse cx="971.2" cy="470.2" rx="3.3" ry="2.5" fill="#fff3f5" transform="rotate(51 971.2 470.2)" />
      <ellipse cx="976.1" cy="467.8" rx="3.4" ry="2.3" fill="#fff3f5" transform="rotate(55 976.1 467.8)" />
      <ellipse cx="978.5" cy="464.4" rx="3.6" ry="2.3" fill="#fff3f5" transform="rotate(40 978.5 464.4)" />
      <ellipse cx="972.8" cy="457.1" rx="2.7" ry="1.8" fill="#d58ea9" transform="rotate(-15 972.8 457.1)" />
      <ellipse cx="976.9" cy="434.8" rx="3.6" ry="2.6" fill="#fff3f5" transform="rotate(-20 976.9 434.8)" />
      <ellipse cx="966.4" cy="442.5" rx="3.9" ry="2.7" fill="#d58ea9" transform="rotate(4 966.4 442.5)" />
      <ellipse cx="977.5" cy="438.2" rx="3.3" ry="2.1" fill="#d58ea9" transform="rotate(-14 977.5 438.2)" />
      <ellipse cx="1002.2" cy="454.8" rx="3.6" ry="2.6" fill="#fff3f5" transform="rotate(-24 1002.2 454.8)" />
      <ellipse cx="1008.4" cy="448.2" rx="3.5" ry="2.4" fill="#fff3f5" transform="rotate(-49 1008.4 448.2)" />
      <ellipse cx="1010.5" cy="453.7" rx="4.0" ry="2.7" fill="#fff3f5" transform="rotate(-38 1010.5 453.7)" />
      <ellipse cx="1004.2" cy="452.4" rx="2.6" ry="2.1" fill="#d58ea9" transform="rotate(42 1004.2 452.4)" />
      <ellipse cx="1000.0" cy="456.6" rx="2.8" ry="1.8" fill="#d58ea9" transform="rotate(24 1000.0 456.6)" />
      <ellipse cx="1056.6" cy="475.0" rx="4.1" ry="3.3" fill="#fff3f5" transform="rotate(1 1056.6 475.0)" />
      <ellipse cx="1048.2" cy="465.4" rx="3.6" ry="2.7" fill="#fff3f5" transform="rotate(58 1048.2 465.4)" />
      <ellipse cx="1048.4" cy="463.6" rx="3.0" ry="2.1" fill="#fff3f5" transform="rotate(-13 1048.4 463.6)" />
      <ellipse cx="1054.0" cy="481.4" rx="3.6" ry="2.9" fill="#d58ea9" transform="rotate(-9 1054.0 481.4)" />
      <ellipse cx="1039.7" cy="474.7" rx="3.1" ry="2.1" fill="#fff3f5" transform="rotate(-28 1039.7 474.7)" />
      <ellipse cx="976.8" cy="510.1" rx="3.5" ry="2.7" fill="#fff3f5" transform="rotate(-11 976.8 510.1)" />
      <ellipse cx="966.3" cy="511.9" rx="2.7" ry="2.2" fill="#d58ea9" transform="rotate(57 966.3 511.9)" />
      <ellipse cx="962.3" cy="526.0" rx="4.1" ry="3.0" fill="#fff3f5" transform="rotate(21 962.3 526.0)" />
      <ellipse cx="970.8" cy="447.2" rx="2.8" ry="1.8" fill="#fff3f5" transform="rotate(-54 970.8 447.2)" />
      <ellipse cx="967.7" cy="464.9" rx="3.7" ry="2.6" fill="#d58ea9" transform="rotate(-27 967.7 464.9)" />
      <ellipse cx="967.0" cy="455.2" rx="3.8" ry="2.4" fill="#d58ea9" transform="rotate(-50 967.0 455.2)" />
      <ellipse cx="963.9" cy="456.9" rx="4.2" ry="2.8" fill="#d58ea9" transform="rotate(29 963.9 456.9)" />
      <ellipse cx="1036.0" cy="501.6" rx="4.1" ry="3.2" fill="#d58ea9" transform="rotate(11 1036.0 501.6)" />
      <ellipse cx="1035.5" cy="511.9" rx="4.0" ry="2.5" fill="#fff3f5" transform="rotate(-33 1035.5 511.9)" />
      <ellipse cx="1040.9" cy="504.4" rx="2.7" ry="1.7" fill="#d58ea9" transform="rotate(-28 1040.9 504.4)" />
      <ellipse cx="1045.8" cy="490.9" rx="4.0" ry="2.6" fill="#fff3f5" transform="rotate(-6 1045.8 490.9)" />
      <ellipse cx="1056.8" cy="485.1" rx="3.7" ry="2.4" fill="#d58ea9" transform="rotate(-50 1056.8 485.1)" />
      <ellipse cx="1057.6" cy="493.9" rx="3.9" ry="2.5" fill="#fff3f5" transform="rotate(1 1057.6 493.9)" />
      <ellipse cx="1058.1" cy="482.0" rx="4.0" ry="2.8" fill="#d58ea9" transform="rotate(51 1058.1 482.0)" />
      <ellipse cx="1061.6" cy="480.6" rx="3.2" ry="2.5" fill="#d58ea9" transform="rotate(15 1061.6 480.6)" />
      <ellipse cx="1029.5" cy="511.9" rx="4.1" ry="2.7" fill="#fff3f5" transform="rotate(54 1029.5 511.9)" />
      <ellipse cx="1010.8" cy="511.5" rx="3.9" ry="2.5" fill="#fff3f5" transform="rotate(42 1010.8 511.5)" />
      <ellipse cx="1017.7" cy="499.5" rx="4.0" ry="2.9" fill="#fff3f5" transform="rotate(46 1017.7 499.5)" />
      <ellipse cx="1017.1" cy="473.0" rx="4.0" ry="2.9" fill="#fff3f5" transform="rotate(17 1017.1 473.0)" />
      <ellipse cx="1008.4" cy="482.8" rx="4.1" ry="3.2" fill="#fff3f5" transform="rotate(-55 1008.4 482.8)" />
      <ellipse cx="1005.0" cy="478.3" rx="3.6" ry="2.3" fill="#fff3f5" transform="rotate(-51 1005.0 478.3)" />
      <ellipse cx="979.3" cy="486.4" rx="3.7" ry="2.3" fill="#d58ea9" transform="rotate(45 979.3 486.4)" />
      <ellipse cx="981.9" cy="488.0" rx="2.7" ry="1.8" fill="#fff3f5" transform="rotate(-58 981.9 488.0)" />
      <ellipse cx="986.2" cy="489.9" rx="2.6" ry="1.9" fill="#fff3f5" transform="rotate(-29 986.2 489.9)" />
      <ellipse cx="984.5" cy="491.3" rx="3.9" ry="2.6" fill="#fff3f5" transform="rotate(17 984.5 491.3)" />
      <ellipse cx="975.4" cy="476.1" rx="4.2" ry="3.1" fill="#d58ea9" transform="rotate(-22 975.4 476.1)" />
      <ellipse cx="962.6" cy="472.3" rx="2.9" ry="2.2" fill="#fff3f5" transform="rotate(-33 962.6 472.3)" />
      <ellipse cx="981.1" cy="476.0" rx="4.1" ry="2.7" fill="#d58ea9" transform="rotate(-8 981.1 476.0)" />
      <ellipse cx="981.0" cy="470.3" rx="3.3" ry="2.4" fill="#fff3f5" transform="rotate(-25 981.0 470.3)" />
      <ellipse cx="1037.7" cy="461.8" rx="3.6" ry="2.6" fill="#fff3f5" transform="rotate(18 1037.7 461.8)" />
      <ellipse cx="1032.5" cy="455.4" rx="4.2" ry="2.6" fill="#fff3f5" transform="rotate(-33 1032.5 455.4)" />
      <ellipse cx="1036.7" cy="456.6" rx="2.9" ry="2.1" fill="#d58ea9" transform="rotate(22 1036.7 456.6)" />
      <ellipse cx="1028.6" cy="464.3" rx="4.2" ry="2.7" fill="#fff3f5" transform="rotate(47 1028.6 464.3)" />
      <ellipse cx="1040.8" cy="464.3" rx="3.1" ry="2.4" fill="#fff3f5" transform="rotate(-41 1040.8 464.3)" />
      <ellipse cx="1021.2" cy="500.8" rx="2.9" ry="2.1" fill="#fff3f5" transform="rotate(38 1021.2 500.8)" />
      <ellipse cx="1014.1" cy="486.5" rx="3.0" ry="2.2" fill="#fff3f5" transform="rotate(34 1014.1 486.5)" />
      <ellipse cx="1019.9" cy="494.7" rx="3.2" ry="2.5" fill="#fff3f5" transform="rotate(-33 1019.9 494.7)" />
      <ellipse cx="1013.9" cy="496.5" rx="2.9" ry="2.3" fill="#d58ea9" transform="rotate(26 1013.9 496.5)" />
      <ellipse cx="1019.2" cy="490.0" rx="3.7" ry="2.8" fill="#fff3f5" transform="rotate(-35 1019.2 490.0)" />
      <ellipse cx="1198.0" cy="624.4" rx="60" ry="12.9" fill="#27452c" opacity="0.45" filter="url(#blurL4)" />
      <path d="M1189.9 618.5 L1193.0 547.4 L1203.0 547.4 L1206.1 618.5 Z" fill="#3a1d14" />
      <path d="M1198.0 551.0 Q 1174.2 519.5 1138.6 495.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1187.9 511.4 1172.8 479.0" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1207.4 510.5 1221.4 477.2" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M1198.0 551.0 Q 1222.5 517.7 1259.2 491.6" fill="none" stroke="#3a1d14" strokeWidth="5.4" strokeLinecap="round" />
      <circle cx="1203.0" cy="469.0" r="71.2" fill="#cfa3c4" />
      <circle cx="1199.4" cy="458.0" r="73.4" fill="#e3b8d3" />
      <circle cx="1157.9" cy="486.7" r="50.5" fill="#cfa3c4" />
      <circle cx="1155.3" cy="478.9" r="52.1" fill="#e3b8d3" />
      <circle cx="1252.7" cy="485.0" r="48.4" fill="#cfa3c4" />
      <circle cx="1250.3" cy="477.5" r="49.9" fill="#c690b6" />
      <circle cx="1177.9" cy="415.9" r="49.8" fill="#f4d9e9" />
      <circle cx="1230.7" cy="427.5" r="40.9" fill="#e3b8d3" />
      <circle cx="1132.2" cy="457.3" r="34.4" fill="#cfa3c4" />
      <circle cx="1130.4" cy="452.0" r="35.4" fill="#f4d9e9" />
      <circle cx="1278.9" cy="451.5" r="29.4" fill="#cfa3c4" />
      <circle cx="1277.4" cy="446.9" r="30.3" fill="#c690b6" />
      <ellipse cx="1258.2" cy="505.0" rx="3.4" ry="2.3" fill="#fff4fa" transform="rotate(-9 1258.2 505.0)" />
      <ellipse cx="1268.1" cy="493.5" rx="2.7" ry="1.7" fill="#fff4fa" transform="rotate(-30 1268.1 493.5)" />
      <ellipse cx="1257.6" cy="507.6" rx="4.1" ry="3.0" fill="#fff4fa" transform="rotate(8 1257.6 507.6)" />
      <ellipse cx="1142.8" cy="492.9" rx="4.2" ry="2.7" fill="#fff4fa" transform="rotate(-58 1142.8 492.9)" />
      <ellipse cx="1143.7" cy="489.9" rx="3.9" ry="2.9" fill="#c690b6" transform="rotate(3 1143.7 489.9)" />
      <ellipse cx="1153.0" cy="483.3" rx="3.9" ry="3.0" fill="#fff4fa" transform="rotate(-12 1153.0 483.3)" />
      <ellipse cx="1132.5" cy="483.8" rx="2.6" ry="1.9" fill="#fff4fa" transform="rotate(35 1132.5 483.8)" />
      <ellipse cx="1140.9" cy="476.4" rx="3.3" ry="2.0" fill="#fff4fa" transform="rotate(11 1140.9 476.4)" />
      <ellipse cx="1229.3" cy="429.0" rx="4.2" ry="2.9" fill="#fff4fa" transform="rotate(18 1229.3 429.0)" />
      <ellipse cx="1222.8" cy="441.3" rx="2.6" ry="1.9" fill="#fff4fa" transform="rotate(-31 1222.8 441.3)" />
      <ellipse cx="1223.8" cy="430.1" rx="2.7" ry="1.7" fill="#fff4fa" transform="rotate(-5 1223.8 430.1)" />
      <ellipse cx="1210.3" cy="470.0" rx="2.9" ry="1.9" fill="#fff4fa" transform="rotate(9 1210.3 470.0)" />
      <ellipse cx="1209.4" cy="456.5" rx="3.2" ry="2.3" fill="#c690b6" transform="rotate(-56 1209.4 456.5)" />
      <ellipse cx="1208.2" cy="461.2" rx="4.0" ry="2.5" fill="#fff4fa" transform="rotate(-45 1208.2 461.2)" />
      <ellipse cx="1220.4" cy="466.2" rx="2.9" ry="1.8" fill="#fff4fa" transform="rotate(-43 1220.4 466.2)" />
      <ellipse cx="1211.3" cy="461.2" rx="3.9" ry="3.0" fill="#fff4fa" transform="rotate(60 1211.3 461.2)" />
      <ellipse cx="1190.4" cy="432.4" rx="3.5" ry="2.3" fill="#fff4fa" transform="rotate(0 1190.4 432.4)" />
      <ellipse cx="1193.0" cy="438.7" rx="3.6" ry="2.7" fill="#fff4fa" transform="rotate(36 1193.0 438.7)" />
      <ellipse cx="1202.4" cy="439.5" rx="3.1" ry="2.1" fill="#fff4fa" transform="rotate(7 1202.4 439.5)" />
      <ellipse cx="1277.1" cy="490.6" rx="2.7" ry="1.9" fill="#fff4fa" transform="rotate(-6 1277.1 490.6)" />
      <ellipse cx="1270.0" cy="497.8" rx="2.9" ry="2.1" fill="#fff4fa" transform="rotate(-38 1270.0 497.8)" />
      <ellipse cx="1273.4" cy="513.9" rx="4.1" ry="3.3" fill="#fff4fa" transform="rotate(-60 1273.4 513.9)" />
      <ellipse cx="1277.9" cy="498.3" rx="3.4" ry="2.1" fill="#fff4fa" transform="rotate(-17 1277.9 498.3)" />
      <ellipse cx="1264.2" cy="491.9" rx="3.4" ry="2.4" fill="#fff4fa" transform="rotate(-52 1264.2 491.9)" />
      <ellipse cx="1187.3" cy="431.5" rx="2.8" ry="2.1" fill="#fff4fa" transform="rotate(-17 1187.3 431.5)" />
      <ellipse cx="1188.6" cy="427.7" rx="3.5" ry="2.5" fill="#fff4fa" transform="rotate(17 1188.6 427.7)" />
      <ellipse cx="1193.1" cy="429.4" rx="3.8" ry="2.7" fill="#fff4fa" transform="rotate(-22 1193.1 429.4)" />
      <ellipse cx="1123.5" cy="458.5" rx="3.4" ry="2.4" fill="#fff4fa" transform="rotate(19 1123.5 458.5)" />
      <ellipse cx="1118.0" cy="454.3" rx="4.2" ry="3.0" fill="#fff4fa" transform="rotate(11 1118.0 454.3)" />
      <ellipse cx="1126.1" cy="448.7" rx="4.1" ry="3.0" fill="#c690b6" transform="rotate(29 1126.1 448.7)" />
      <ellipse cx="1124.5" cy="452.3" rx="3.1" ry="2.0" fill="#fff4fa" transform="rotate(-20 1124.5 452.3)" />
      <ellipse cx="1127.8" cy="443.0" rx="3.6" ry="2.3" fill="#c690b6" transform="rotate(-39 1127.8 443.0)" />
      <ellipse cx="1185.2" cy="497.9" rx="4.0" ry="2.9" fill="#fff4fa" transform="rotate(-4 1185.2 497.9)" />
      <ellipse cx="1192.7" cy="503.1" rx="2.7" ry="1.6" fill="#c690b6" transform="rotate(-60 1192.7 503.1)" />
      <ellipse cx="1188.4" cy="487.2" rx="2.9" ry="2.3" fill="#fff4fa" transform="rotate(22 1188.4 487.2)" />
      <ellipse cx="1176.3" cy="498.2" rx="3.3" ry="2.5" fill="#fff4fa" transform="rotate(-49 1176.3 498.2)" />
      <ellipse cx="1207.4" cy="424.3" rx="2.7" ry="1.6" fill="#c690b6" transform="rotate(-5 1207.4 424.3)" />
      <ellipse cx="1205.8" cy="424.9" rx="3.0" ry="2.0" fill="#fff4fa" transform="rotate(52 1205.8 424.9)" />
      <ellipse cx="1205.9" cy="425.2" rx="3.2" ry="2.4" fill="#fff4fa" transform="rotate(2 1205.9 425.2)" />
      <ellipse cx="1202.8" cy="432.2" rx="3.5" ry="2.2" fill="#fff4fa" transform="rotate(-3 1202.8 432.2)" />
      <ellipse cx="1161.5" cy="414.8" rx="2.7" ry="1.7" fill="#fff4fa" transform="rotate(-4 1161.5 414.8)" />
      <ellipse cx="1171.9" cy="405.1" rx="4.0" ry="2.7" fill="#fff4fa" transform="rotate(53 1171.9 405.1)" />
      <ellipse cx="1175.6" cy="403.7" rx="3.8" ry="2.9" fill="#fff4fa" transform="rotate(-12 1175.6 403.7)" />
      <ellipse cx="1185.1" cy="415.0" rx="3.7" ry="2.6" fill="#c690b6" transform="rotate(52 1185.1 415.0)" />
      <ellipse cx="1262.7" cy="468.6" rx="4.1" ry="2.7" fill="#fff4fa" transform="rotate(-56 1262.7 468.6)" />
      <ellipse cx="1260.4" cy="471.1" rx="3.9" ry="2.9" fill="#fff4fa" transform="rotate(39 1260.4 471.1)" />
      <ellipse cx="1259.5" cy="473.7" rx="3.2" ry="2.2" fill="#fff4fa" transform="rotate(48 1259.5 473.7)" />
      <ellipse cx="1265.1" cy="495.2" rx="2.6" ry="1.9" fill="#c690b6" transform="rotate(0 1265.1 495.2)" />
      <ellipse cx="1264.3" cy="476.2" rx="2.9" ry="1.9" fill="#fff4fa" transform="rotate(9 1264.3 476.2)" />
      <ellipse cx="1252.5" cy="474.7" rx="3.7" ry="2.9" fill="#c690b6" transform="rotate(41 1252.5 474.7)" />
      <ellipse cx="1261.0" cy="492.2" rx="3.2" ry="2.2" fill="#fff4fa" transform="rotate(44 1261.0 492.2)" />
      <ellipse cx="1255.2" cy="471.5" rx="4.0" ry="3.0" fill="#fff4fa" transform="rotate(-28 1255.2 471.5)" />
      <ellipse cx="1252.4" cy="477.6" rx="3.6" ry="2.3" fill="#fff4fa" transform="rotate(27 1252.4 477.6)" />
      <ellipse cx="1261.5" cy="476.2" rx="2.7" ry="2.0" fill="#c690b6" transform="rotate(-41 1261.5 476.2)" />
      <ellipse cx="1253.5" cy="488.5" rx="3.3" ry="2.1" fill="#c690b6" transform="rotate(25 1253.5 488.5)" />
      <ellipse cx="1265.0" cy="485.1" rx="3.8" ry="2.7" fill="#fff4fa" transform="rotate(42 1265.0 485.1)" />
      <ellipse cx="1246.1" cy="479.2" rx="2.9" ry="1.8" fill="#c690b6" transform="rotate(5 1246.1 479.2)" />
      <ellipse cx="1177.6" cy="507.5" rx="3.4" ry="2.3" fill="#fff4fa" transform="rotate(13 1177.6 507.5)" />
      <ellipse cx="1186.9" cy="514.9" rx="4.1" ry="3.0" fill="#fff4fa" transform="rotate(18 1186.9 514.9)" />
      <ellipse cx="1176.9" cy="508.8" rx="4.0" ry="2.7" fill="#c690b6" transform="rotate(52 1176.9 508.8)" />
      <ellipse cx="1160.5" cy="485.7" rx="2.7" ry="2.0" fill="#fff4fa" transform="rotate(60 1160.5 485.7)" />
      <ellipse cx="1156.0" cy="471.2" rx="4.0" ry="3.1" fill="#c690b6" transform="rotate(45 1156.0 471.2)" />
      <ellipse cx="1137.2" cy="484.7" rx="3.4" ry="2.3" fill="#fff4fa" transform="rotate(-39 1137.2 484.7)" />
      <ellipse cx="1152.4" cy="484.6" rx="3.3" ry="2.6" fill="#fff4fa" transform="rotate(49 1152.4 484.6)" />
      <ellipse cx="1186.2" cy="464.3" rx="3.0" ry="2.2" fill="#fff4fa" transform="rotate(-60 1186.2 464.3)" />
      <ellipse cx="1191.2" cy="468.0" rx="3.1" ry="2.3" fill="#c690b6" transform="rotate(30 1191.2 468.0)" />
      <ellipse cx="1194.1" cy="453.3" rx="3.8" ry="3.0" fill="#c690b6" transform="rotate(28 1194.1 453.3)" />
      <ellipse cx="1194.0" cy="447.2" rx="2.8" ry="1.8" fill="#c690b6" transform="rotate(11 1194.0 447.2)" />
      <ellipse cx="1255.2" cy="453.3" rx="3.1" ry="1.9" fill="#fff4fa" transform="rotate(-48 1255.2 453.3)" />
      <ellipse cx="1257.2" cy="451.7" rx="3.0" ry="1.9" fill="#c690b6" transform="rotate(-46 1257.2 451.7)" />
      <ellipse cx="1263.5" cy="443.8" rx="3.0" ry="2.4" fill="#fff4fa" transform="rotate(-9 1263.5 443.8)" />
      <ellipse cx="1172.4" cy="490.6" rx="3.4" ry="2.6" fill="#fff4fa" transform="rotate(30 1172.4 490.6)" />
      <ellipse cx="1176.8" cy="478.2" rx="3.4" ry="2.2" fill="#c690b6" transform="rotate(-39 1176.8 478.2)" />
      <ellipse cx="1175.1" cy="497.1" rx="2.9" ry="2.2" fill="#fff4fa" transform="rotate(7 1175.1 497.1)" />
      <ellipse cx="1171.6" cy="504.9" rx="3.9" ry="2.8" fill="#fff4fa" transform="rotate(35 1171.6 504.9)" />
      <ellipse cx="1180.6" cy="474.8" rx="4.2" ry="3.1" fill="#fff4fa" transform="rotate(-2 1180.6 474.8)" />
      <ellipse cx="1185.3" cy="462.0" rx="2.8" ry="2.0" fill="#c690b6" transform="rotate(55 1185.3 462.0)" />
      <ellipse cx="1204.3" cy="458.9" rx="3.6" ry="2.7" fill="#fff4fa" transform="rotate(-26 1204.3 458.9)" />
      <ellipse cx="1184.4" cy="469.4" rx="3.6" ry="2.6" fill="#fff4fa" transform="rotate(5 1184.4 469.4)" />
      <ellipse cx="1227.1" cy="446.8" rx="2.7" ry="1.7" fill="#fff4fa" transform="rotate(8 1227.1 446.8)" />
      <ellipse cx="1233.5" cy="458.7" rx="3.7" ry="2.4" fill="#fff4fa" transform="rotate(-5 1233.5 458.7)" />
      <ellipse cx="1232.5" cy="461.0" rx="3.8" ry="2.7" fill="#c690b6" transform="rotate(10 1232.5 461.0)" />
      <ellipse cx="1172.6" cy="465.1" rx="3.4" ry="2.3" fill="#c690b6" transform="rotate(38 1172.6 465.1)" />
      <ellipse cx="1178.0" cy="476.8" rx="3.7" ry="2.5" fill="#c690b6" transform="rotate(-29 1178.0 476.8)" />
      <ellipse cx="1169.6" cy="479.3" rx="3.5" ry="2.4" fill="#fff4fa" transform="rotate(0 1169.6 479.3)" />
      <ellipse cx="1271.3" cy="429.2" rx="3.7" ry="2.9" fill="#fff4fa" transform="rotate(-14 1271.3 429.2)" />
      <ellipse cx="1248.9" cy="438.9" rx="3.9" ry="2.5" fill="#fff4fa" transform="rotate(57 1248.9 438.9)" />
      <ellipse cx="1242.1" cy="429.0" rx="2.7" ry="2.0" fill="#c690b6" transform="rotate(-56 1242.1 429.0)" />
      <ellipse cx="1268.1" cy="422.5" rx="3.6" ry="2.3" fill="#c690b6" transform="rotate(-5 1268.1 422.5)" />
      <ellipse cx="1169.9" cy="506.7" rx="3.9" ry="3.1" fill="#fff4fa" transform="rotate(58 1169.9 506.7)" />
      <ellipse cx="1159.2" cy="509.0" rx="3.9" ry="2.7" fill="#c690b6" transform="rotate(44 1159.2 509.0)" />
      <ellipse cx="1171.2" cy="497.8" rx="3.1" ry="2.2" fill="#c690b6" transform="rotate(55 1171.2 497.8)" />
      <ellipse cx="1175.3" cy="499.3" rx="2.6" ry="1.8" fill="#fff4fa" transform="rotate(-11 1175.3 499.3)" />
      <ellipse cx="1208.6" cy="460.0" rx="3.3" ry="2.1" fill="#fff4fa" transform="rotate(13 1208.6 460.0)" />
      <ellipse cx="1206.0" cy="461.7" rx="3.6" ry="2.4" fill="#c690b6" transform="rotate(-11 1206.0 461.7)" />
      <ellipse cx="1190.4" cy="459.5" rx="3.6" ry="2.6" fill="#c690b6" transform="rotate(26 1190.4 459.5)" />
      <ellipse cx="1204.2" cy="448.5" rx="3.1" ry="2.0" fill="#fff4fa" transform="rotate(20 1204.2 448.5)" />
      </g>
      </g>
      <g transform="translate(40 0)">
      <g id="rain" />

      </g>
      <g transform="translate(40 0)">
      <ellipse className="spring-petal" cx="120" cy="-16" rx="5.5" ry="3.2" fill="#f7c4cf" style={{ animationDelay: "0.0s" }} />
      <ellipse className="spring-petal" cx="380" cy="-16" rx="5.5" ry="3.2" fill="#f2a7b8" style={{ animationDelay: "-5.5s" }} />
      <ellipse className="spring-petal" cx="640" cy="-16" rx="5.5" ry="3.2" fill="#f2a7b8" style={{ animationDelay: "-11.0s" }} />
      <ellipse className="spring-petal" cx="900" cy="-16" rx="5.5" ry="3.2" fill="#ffe3ea" style={{ animationDelay: "-16.5s" }} />
      <ellipse className="spring-petal" cx="1100" cy="-16" rx="5.5" ry="3.2" fill="#ffe3ea" style={{ animationDelay: "-22.0s" }} />
      <ellipse className="spring-petal" cx="260" cy="-16" rx="5.5" ry="3.2" fill="#e58aa2" style={{ animationDelay: "-8.8s" }} />
      <ellipse className="spring-petal" cx="760" cy="-16" rx="5.5" ry="3.2" fill="#f7c4cf" style={{ animationDelay: "-18.7s" }} />
      <ellipse className="spring-petal" cx="520" cy="-16" rx="5.5" ry="3.2" fill="#f2a7b8" style={{ animationDelay: "-2.6s" }} />
      <ellipse className="spring-petal" cx="1010" cy="-16" rx="5.5" ry="3.2" fill="#f2a7b8" style={{ animationDelay: "-13.4s" }} />
      <ellipse className="spring-petal" cx="450" cy="-16" rx="5.5" ry="3.2" fill="#ffe3ea" style={{ animationDelay: "-7.3s" }} />
      <ellipse className="spring-petal" cx="200" cy="-16" rx="5.5" ry="3.2" fill="#ffe3ea" style={{ animationDelay: "-20.2s" }} />
      <ellipse className="spring-petal" cx="840" cy="-16" rx="5.5" ry="3.2" fill="#e58aa2" style={{ animationDelay: "-1.3s" }} />
      </g>
      <g id="spring-grass">
      <path d="M97.3 602 Q95.6 594.7 91.7 591.2" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M97.3 602 Q97.0 593.6 96.1 588.1" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M97.3 602 Q98.6 592.6 101.6 586.9" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M144.4 602 Q141.9 591.9 136.2 587.3" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M144.4 602 Q143.8 593.9 142.5 588.6" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M144.4 602 Q145.4 595.3 147.7 591.4" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M260.2 602 L256.5 592.9" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M260.2 602 L261.4 593.0" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M260.2 602 L265.1 593.7" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M232.3 602 L229.6 595.0" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M232.3 602 L232.7 596.0" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M232.3 602 L235.3 596.0" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M303.4 602 Q301.8 594.7 298.3 591.0" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M303.4 602 Q302.5 593.8 300.6 588.6" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M303.4 602 Q303.9 594.8 305.2 590.2" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M303.4 602 Q306.1 592.0 312.6 588.2" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M332.7 602 Q331.1 594.7 327.3 591.2" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M332.7 602 Q332.4 594.6 331.5 589.7" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M332.7 602 Q333.4 594.1 335.0 589.1" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M363.6 602 Q361.9 595.8 357.9 593.3" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M363.6 602 Q363.1 591.9 361.7 585.3" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M363.6 602 Q364.7 592.3 367.2 586.3" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M458.6 602 L454.1 594.8" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M458.6 602 L458.3 596.0" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M458.6 602 L461.4 595.8" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M515.6 602 Q514.0 594.8 510.1 591.3" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M515.6 602 Q515.0 596.3 513.6 592.6" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M515.6 602 Q517.0 591.8 520.3 585.7" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M538.1 602 Q536.1 593.7 531.5 589.8" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M538.1 602 Q537.7 596.5 536.6 593.0" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M538.1 602 Q538.9 593.7 540.6 588.3" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M609.1 602 Q607.1 594.1 602.5 590.6" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M609.1 602 Q608.4 592.6 606.7 586.5" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M609.1 602 Q609.8 596.2 611.4 592.7" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M609.1 602 Q611.3 593.7 616.4 590.2" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M719.3 602 Q717.6 594.7 713.7 591.1" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M719.3 602 Q718.3 592.6 716.0 586.7" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M719.3 602 Q720.7 592.8 723.9 587.3" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M679.7 602 L677.0 594.3" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M679.7 602 L679.5 592.1" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M679.7 602 L685.2 594.2" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M921.1 602 Q919.0 593.9 914.3 590.3" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M921.1 602 Q920.8 592.1 920.0 585.5" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M921.1 602 Q922.1 591.9 924.7 585.5" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M887.5 602 L884.2 596.3" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M887.5 602 L887.6 592.7" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M887.5 602 L891.9 594.3" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M996.7 602 Q994.6 593.3 989.8 589.2" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M996.7 602 Q996.1 591.8 994.6 585.1" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M996.7 602 Q997.8 593.3 1000.3 588.0" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1110.0 602 Q1108.4 595.9 1104.8 593.3" fill="none" stroke="#7cc060" strokeWidth="2" strokeLinecap="round" />
      <path d="M1110.0 602 Q1109.5 593.8 1108.4 588.5" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M1110.0 602 Q1110.7 596.1 1112.3 592.4" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M1082.8 602 L1078.6 594.3" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1082.8 602 L1083.2 593.2" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1082.8 602 L1087.0 593.2" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1121.7 602 L1116.8 594.3" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1121.7 602 L1121.9 592.6" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1121.7 602 L1124.3 595.8" fill="none" stroke="#3f8a3c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1162.7 602 Q1160.2 592.0 1154.5 587.5" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1162.7 602 Q1162.1 594.3 1160.6 589.4" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M1162.7 602 Q1163.8 592.3 1166.2 586.2" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1162.7 602 Q1164.4 596.1 1168.3 593.9" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1338.9 602 Q1336.7 593.9 1331.5 590.7" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1338.9 602 Q1338.7 592.0 1338.3 585.3" fill="none" stroke="#5fae4e" strokeWidth="2" strokeLinecap="round" />
      <path d="M1338.9 602 Q1340.1 593.6 1342.9 588.5" fill="none" stroke="#4a9440" strokeWidth="2" strokeLinecap="round" />
      <path d="M1348.1 602 L1344.8 592.8" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1348.1 602 L1348.6 592.4" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M1348.1 602 L1351.5 596.6" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g id="flowers">
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-5.4s" }}>
      <path d="M88.1 602 Q 87.5 584.5 84.9 567.1" fill="none" stroke="#4a9440" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="82.1" cy="589.8" rx="7.7" ry="3.1" fill="#5fae4e" transform="rotate(28 82.1 589.8)" />
      <circle cx="84.9" cy="561.5" r="4.3" fill="#c9a6f0" />
      <circle cx="90.2" cy="565.4" r="4.3" fill="#c9a6f0" />
      <circle cx="88.2" cy="571.6" r="4.3" fill="#c9a6f0" />
      <circle cx="81.7" cy="571.6" r="4.3" fill="#c9a6f0" />
      <circle cx="79.7" cy="565.4" r="4.3" fill="#c9a6f0" />
      <circle cx="84.9" cy="567.1" r="2.9" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-6.2s" }}>
      <path d="M102.1 602 Q 101.2 590.6 97.4 579.2" fill="none" stroke="#4a9440" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="107.1" cy="594.0" rx="6.4" ry="2.5" fill="#5fae4e" transform="rotate(-28 107.1 594.0)" />
      <circle cx="97.4" cy="574.6" r="3.5" fill="#c9a6f0" />
      <circle cx="101.8" cy="577.8" r="3.5" fill="#c9a6f0" />
      <circle cx="100.1" cy="582.9" r="3.5" fill="#c9a6f0" />
      <circle cx="94.7" cy="582.9" r="3.5" fill="#c9a6f0" />
      <circle cx="93.0" cy="577.8" r="3.5" fill="#c9a6f0" />
      <circle cx="97.4" cy="579.2" r="2.4" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "12.5s", animationDelay: "-9.1s" }}>
      <path d="M123.6 602 Q 123.2 586.5 121.4 570.9" fill="none" stroke="#4a9440" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="130.1" cy="591.1" rx="8.3" ry="3.3" fill="#5fae4e" transform="rotate(-28 130.1 591.1)" />
      <circle cx="121.4" cy="564.9" r="4.6" fill="#ff9fb0" />
      <circle cx="127.1" cy="569.1" r="4.6" fill="#ff9fb0" />
      <circle cx="124.9" cy="575.8" r="4.6" fill="#ff9fb0" />
      <circle cx="117.9" cy="575.8" r="4.6" fill="#ff9fb0" />
      <circle cx="115.7" cy="569.1" r="4.6" fill="#ff9fb0" />
      <circle cx="121.4" cy="570.9" r="3.1" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-10.2s" }}>
      <path d="M137.1 602 Q 136.3 592.4 133.2 582.8" fill="none" stroke="#4a9440" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="131.0" cy="595.3" rx="7.9" ry="3.2" fill="#5fae4e" transform="rotate(28 131.0 595.3)" />
      <circle cx="133.2" cy="577.1" r="4.4" fill="#c9a6f0" />
      <circle cx="138.6" cy="581.0" r="4.4" fill="#c9a6f0" />
      <circle cx="136.5" cy="587.4" r="4.4" fill="#c9a6f0" />
      <circle cx="129.8" cy="587.4" r="4.4" fill="#c9a6f0" />
      <circle cx="127.8" cy="581.0" r="4.4" fill="#c9a6f0" />
      <circle cx="133.2" cy="582.8" r="3.0" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-0.7s" }}>
      <path d="M155.4 602 Q 156.2 588.1 159.6 574.3" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="151.0" cy="592.3" rx="5.6" ry="2.3" fill="#5fae4e" transform="rotate(28 151.0 592.3)" />
      <circle cx="159.6" cy="570.2" r="3.1" fill="#c9a6f0" />
      <circle cx="163.5" cy="573.0" r="3.1" fill="#c9a6f0" />
      <circle cx="162.0" cy="577.6" r="3.1" fill="#c9a6f0" />
      <circle cx="157.2" cy="577.6" r="3.1" fill="#c9a6f0" />
      <circle cx="155.8" cy="573.0" r="3.1" fill="#c9a6f0" />
      <circle cx="159.6" cy="574.3" r="2.1" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "14s", animationDelay: "-1.4s" }}>
      <path d="M171.4 602 Q 170.8 586.8 168.3 571.6" fill="none" stroke="#4a9440" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="177.6" cy="591.3" rx="7.9" ry="3.2" fill="#5fae4e" transform="rotate(-28 177.6 591.3)" />
      <circle cx="168.3" cy="565.9" r="4.4" fill="#ffd166" />
      <circle cx="173.8" cy="569.8" r="4.4" fill="#ffd166" />
      <circle cx="171.7" cy="576.2" r="4.4" fill="#ffd166" />
      <circle cx="165.0" cy="576.2" r="4.4" fill="#ffd166" />
      <circle cx="162.9" cy="569.8" r="4.4" fill="#ffd166" />
      <circle cx="168.3" cy="571.6" r="3.0" fill="#f2a13a" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-11.9s" }}>
      <path d="M295.8 602 Q 296.5 588.1 299.4 574.3" fill="none" stroke="#4a9440" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="290.8" cy="592.3" rx="6.5" ry="2.6" fill="#5fae4e" transform="rotate(28 290.8 592.3)" />
      <circle cx="299.4" cy="569.6" r="3.6" fill="#ff9fb0" />
      <circle cx="303.8" cy="572.8" r="3.6" fill="#ff9fb0" />
      <circle cx="302.1" cy="578.0" r="3.6" fill="#ff9fb0" />
      <circle cx="296.6" cy="578.0" r="3.6" fill="#ff9fb0" />
      <circle cx="294.9" cy="572.8" r="3.6" fill="#ff9fb0" />
      <circle cx="299.4" cy="574.3" r="2.4" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-8.7s" }}>
      <path d="M323.0 602 Q 323.2 588.4 324.2 574.7" fill="none" stroke="#4a9440" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="318.2" cy="592.5" rx="6.1" ry="2.5" fill="#5fae4e" transform="rotate(28 318.2 592.5)" />
      <circle cx="324.2" cy="570.3" r="3.4" fill="#ff9fb0" />
      <circle cx="328.5" cy="573.4" r="3.4" fill="#ff9fb0" />
      <circle cx="326.8" cy="578.3" r="3.4" fill="#ff9fb0" />
      <circle cx="321.6" cy="578.3" r="3.4" fill="#ff9fb0" />
      <circle cx="320.0" cy="573.4" r="3.4" fill="#ff9fb0" />
      <circle cx="324.2" cy="574.7" r="2.3" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-11.2s" }}>
      <path d="M340.0 602 Q 340.7 589.8 343.3 577.5" fill="none" stroke="#4a9440" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="346.6" cy="593.4" rx="8.5" ry="3.4" fill="#5fae4e" transform="rotate(-28 346.6 593.4)" />
      <circle cx="343.3" cy="571.4" r="4.7" fill="#ff9fb0" />
      <circle cx="349.1" cy="575.6" r="4.7" fill="#ff9fb0" />
      <circle cx="346.9" cy="582.5" r="4.7" fill="#ff9fb0" />
      <circle cx="339.6" cy="582.5" r="4.7" fill="#ff9fb0" />
      <circle cx="337.4" cy="575.6" r="4.7" fill="#ff9fb0" />
      <circle cx="343.3" cy="577.5" r="3.2" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-9.0s" }}>
      <path d="M355.2 602 Q 355.4 583.5 356.3 565.0" fill="none" stroke="#4a9440" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="349.3" cy="589.1" rx="7.6" ry="3.0" fill="#5fae4e" transform="rotate(28 349.3 589.1)" />
      <circle cx="356.3" cy="559.5" r="4.2" fill="#ff9fb0" />
      <circle cx="361.5" cy="563.3" r="4.2" fill="#ff9fb0" />
      <circle cx="359.5" cy="569.4" r="4.2" fill="#ff9fb0" />
      <circle cx="353.1" cy="569.4" r="4.2" fill="#ff9fb0" />
      <circle cx="351.1" cy="563.3" r="4.2" fill="#ff9fb0" />
      <circle cx="356.3" cy="565.0" r="2.9" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "14s", animationDelay: "-10.9s" }}>
      <path d="M379.3 602 Q 378.6 584.3 375.7 566.6" fill="none" stroke="#4a9440" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="372.8" cy="589.6" rx="8.4" ry="3.4" fill="#5fae4e" transform="rotate(28 372.8 589.6)" />
      <circle cx="375.7" cy="560.5" r="4.7" fill="#ff9fb0" />
      <circle cx="381.5" cy="564.7" r="4.7" fill="#ff9fb0" />
      <circle cx="379.3" cy="571.5" r="4.7" fill="#ff9fb0" />
      <circle cx="372.2" cy="571.5" r="4.7" fill="#ff9fb0" />
      <circle cx="369.9" cy="564.7" r="4.7" fill="#ff9fb0" />
      <circle cx="375.7" cy="566.6" r="3.2" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-10.8s" }}>
      <path d="M481.7 602 Q 482.7 588.7 486.7 575.4" fill="none" stroke="#4a9440" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="488.4" cy="592.7" rx="8.6" ry="3.4" fill="#5fae4e" transform="rotate(-28 488.4 592.7)" />
      <circle cx="486.7" cy="569.2" r="4.8" fill="#ff9fb0" />
      <circle cx="492.6" cy="573.5" r="4.8" fill="#ff9fb0" />
      <circle cx="490.3" cy="580.4" r="4.8" fill="#ff9fb0" />
      <circle cx="483.0" cy="580.4" r="4.8" fill="#ff9fb0" />
      <circle cx="480.8" cy="573.5" r="4.8" fill="#ff9fb0" />
      <circle cx="486.7" cy="575.4" r="3.3" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "14s", animationDelay: "-11.3s" }}>
      <path d="M506.6 602 Q 506.3 578.5 505.2 555.0" fill="none" stroke="#4a9440" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="499.7" cy="585.6" rx="8.9" ry="3.5" fill="#5fae4e" transform="rotate(28 499.7 585.6)" />
      <circle cx="505.2" cy="548.6" r="4.9" fill="#ff9fb0" />
      <circle cx="511.2" cy="553.1" r="4.9" fill="#ff9fb0" />
      <circle cx="508.9" cy="560.2" r="4.9" fill="#ff9fb0" />
      <circle cx="501.4" cy="560.2" r="4.9" fill="#ff9fb0" />
      <circle cx="499.1" cy="553.1" r="4.9" fill="#ff9fb0" />
      <circle cx="505.2" cy="555.0" r="3.3" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-3.7s" }}>
      <path d="M532.0 602 Q 532.2 582.3 532.8 562.7" fill="none" stroke="#4a9440" strokeWidth="2.1" strokeLinecap="round" />
      <ellipse cx="526.4" cy="588.2" rx="7.2" ry="2.9" fill="#5fae4e" transform="rotate(28 526.4 588.2)" />
      <circle cx="532.8" cy="557.5" r="4.0" fill="#ff9fb0" />
      <circle cx="537.8" cy="561.1" r="4.0" fill="#ff9fb0" />
      <circle cx="535.9" cy="566.9" r="4.0" fill="#ff9fb0" />
      <circle cx="529.8" cy="566.9" r="4.0" fill="#ff9fb0" />
      <circle cx="527.9" cy="561.1" r="4.0" fill="#ff9fb0" />
      <circle cx="532.8" cy="562.7" r="2.7" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "12.5s", animationDelay: "-2.4s" }}>
      <path d="M547.9 602 Q 547.8 582.6 547.3 563.3" fill="none" stroke="#4a9440" strokeWidth="2.7" strokeLinecap="round" />
      <ellipse cx="555.2" cy="588.4" rx="9.3" ry="3.7" fill="#5fae4e" transform="rotate(-28 555.2 588.4)" />
      <circle cx="547.3" cy="556.5" r="5.2" fill="#ffffff" />
      <circle cx="553.7" cy="561.2" r="5.2" fill="#ffffff" />
      <circle cx="551.3" cy="568.7" r="5.2" fill="#ffffff" />
      <circle cx="543.4" cy="568.7" r="5.2" fill="#ffffff" />
      <circle cx="540.9" cy="561.2" r="5.2" fill="#ffffff" />
      <circle cx="547.3" cy="563.3" r="3.5" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-1.6s" }}>
      <path d="M574.6 602 Q 574.4 578.8 573.4 555.7" fill="none" stroke="#4a9440" strokeWidth="2.7" strokeLinecap="round" />
      <ellipse cx="581.9" cy="585.8" rx="9.4" ry="3.7" fill="#5fae4e" transform="rotate(-28 581.9 585.8)" />
      <circle cx="573.4" cy="548.9" r="5.2" fill="#ff9fb0" />
      <circle cx="579.9" cy="553.6" r="5.2" fill="#ff9fb0" />
      <circle cx="577.4" cy="561.2" r="5.2" fill="#ff9fb0" />
      <circle cx="569.5" cy="561.2" r="5.2" fill="#ff9fb0" />
      <circle cx="567.0" cy="553.6" r="5.2" fill="#ff9fb0" />
      <circle cx="573.4" cy="555.7" r="3.5" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-5.4s" }}>
      <path d="M601.8 602 Q 602.7 581.9 606.3 561.7" fill="none" stroke="#4a9440" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="594.8" cy="587.9" rx="9.1" ry="3.6" fill="#5fae4e" transform="rotate(28 594.8 587.9)" />
      <circle cx="606.3" cy="555.2" r="5.1" fill="#ff9fb0" />
      <circle cx="612.6" cy="559.7" r="5.1" fill="#ff9fb0" />
      <circle cx="610.2" cy="567.0" r="5.1" fill="#ff9fb0" />
      <circle cx="602.5" cy="567.0" r="5.1" fill="#ff9fb0" />
      <circle cx="600.1" cy="559.7" r="5.1" fill="#ff9fb0" />
      <circle cx="606.3" cy="561.7" r="3.4" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-2.4s" }}>
      <path d="M776.8 602 Q 777.0 586.0 778.2 570.1" fill="none" stroke="#4a9440" strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx="772.1" cy="590.8" rx="6.0" ry="2.4" fill="#5fae4e" transform="rotate(28 772.1 590.8)" />
      <circle cx="778.2" cy="565.7" r="3.4" fill="#c9a6f0" />
      <circle cx="782.3" cy="568.7" r="3.4" fill="#c9a6f0" />
      <circle cx="780.7" cy="573.6" r="3.4" fill="#c9a6f0" />
      <circle cx="775.6" cy="573.6" r="3.4" fill="#c9a6f0" />
      <circle cx="774.0" cy="568.7" r="3.4" fill="#c9a6f0" />
      <circle cx="778.2" cy="570.1" r="2.3" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "12.5s", animationDelay: "-6.5s" }}>
      <path d="M792.8 602 Q 793.2 587.2 794.9 572.3" fill="none" stroke="#4a9440" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="797.2" cy="591.6" rx="5.6" ry="2.2" fill="#5fae4e" transform="rotate(-28 797.2 591.6)" />
      <circle cx="794.9" cy="568.3" r="3.1" fill="#c9a6f0" />
      <circle cx="798.8" cy="571.1" r="3.1" fill="#c9a6f0" />
      <circle cx="797.3" cy="575.6" r="3.1" fill="#c9a6f0" />
      <circle cx="792.6" cy="575.6" r="3.1" fill="#c9a6f0" />
      <circle cx="791.1" cy="571.1" r="3.1" fill="#c9a6f0" />
      <circle cx="794.9" cy="572.3" r="2.1" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "9.5s", animationDelay: "-4.9s" }}>
      <path d="M814.3 602 Q 815.0 591.1 817.8 580.3" fill="none" stroke="#4a9440" strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx="806.8" cy="594.4" rx="9.7" ry="3.9" fill="#5fae4e" transform="rotate(28 806.8 594.4)" />
      <circle cx="817.8" cy="573.2" r="5.4" fill="#c9a6f0" />
      <circle cx="824.5" cy="578.1" r="5.4" fill="#c9a6f0" />
      <circle cx="821.9" cy="585.9" r="5.4" fill="#c9a6f0" />
      <circle cx="813.7" cy="585.9" r="5.4" fill="#c9a6f0" />
      <circle cx="811.1" cy="578.1" r="5.4" fill="#c9a6f0" />
      <circle cx="817.8" cy="580.3" r="3.7" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "12.5s", animationDelay: "-10.9s" }}>
      <path d="M967.0 602 Q 966.1 588.2 962.8 574.3" fill="none" stroke="#4a9440" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="972.1" cy="592.3" rx="6.6" ry="2.6" fill="#5fae4e" transform="rotate(-28 972.1 592.3)" />
      <circle cx="962.8" cy="569.5" r="3.7" fill="#ffd166" />
      <circle cx="967.4" cy="572.8" r="3.7" fill="#ffd166" />
      <circle cx="965.6" cy="578.2" r="3.7" fill="#ffd166" />
      <circle cx="960.1" cy="578.2" r="3.7" fill="#ffd166" />
      <circle cx="958.3" cy="572.8" r="3.7" fill="#ffd166" />
      <circle cx="962.8" cy="574.3" r="2.5" fill="#f2a13a" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-9.7s" }}>
      <path d="M985.9 602 Q 986.0 587.6 986.4 573.1" fill="none" stroke="#4a9440" strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx="981.3" cy="591.9" rx="5.9" ry="2.4" fill="#5fae4e" transform="rotate(28 981.3 591.9)" />
      <circle cx="986.4" cy="568.9" r="3.3" fill="#c9a6f0" />
      <circle cx="990.5" cy="571.8" r="3.3" fill="#c9a6f0" />
      <circle cx="988.9" cy="576.6" r="3.3" fill="#c9a6f0" />
      <circle cx="983.9" cy="576.6" r="3.3" fill="#c9a6f0" />
      <circle cx="982.3" cy="571.8" r="3.3" fill="#c9a6f0" />
      <circle cx="986.4" cy="573.1" r="2.2" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-6.3s" }}>
      <path d="M1015.0 602 Q 1014.1 578.6 1010.8 555.2" fill="none" stroke="#4a9440" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="1020.9" cy="585.6" rx="7.6" ry="3.0" fill="#5fae4e" transform="rotate(-28 1020.9 585.6)" />
      <circle cx="1010.8" cy="549.7" r="4.2" fill="#ffd166" />
      <circle cx="1016.1" cy="553.5" r="4.2" fill="#ffd166" />
      <circle cx="1014.1" cy="559.7" r="4.2" fill="#ffd166" />
      <circle cx="1007.6" cy="559.7" r="4.2" fill="#ffd166" />
      <circle cx="1005.6" cy="553.5" r="4.2" fill="#ffd166" />
      <circle cx="1010.8" cy="555.2" r="2.9" fill="#f2a13a" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "14s", animationDelay: "-1.1s" }}>
      <path d="M1151.1 602 Q 1152.0 593.5 1155.3 585.0" fill="none" stroke="#4a9440" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="1145.1" cy="596.0" rx="7.8" ry="3.1" fill="#5fae4e" transform="rotate(28 1145.1 596.0)" />
      <circle cx="1155.3" cy="579.3" r="4.3" fill="#ff9fb0" />
      <circle cx="1160.7" cy="583.2" r="4.3" fill="#ff9fb0" />
      <circle cx="1158.6" cy="589.5" r="4.3" fill="#ff9fb0" />
      <circle cx="1152.0" cy="589.5" r="4.3" fill="#ff9fb0" />
      <circle cx="1149.9" cy="583.2" r="4.3" fill="#ff9fb0" />
      <circle cx="1155.3" cy="585.0" r="2.9" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-2.7s" }}>
      <path d="M1174.6 602 Q 1175.2 591.7 1177.4 581.4" fill="none" stroke="#4a9440" strokeWidth="2.7" strokeLinecap="round" />
      <ellipse cx="1167.3" cy="594.8" rx="9.4" ry="3.8" fill="#5fae4e" transform="rotate(28 1167.3 594.8)" />
      <circle cx="1177.4" cy="574.6" r="5.2" fill="#ff9fb0" />
      <circle cx="1183.9" cy="579.3" r="5.2" fill="#ff9fb0" />
      <circle cx="1181.4" cy="586.9" r="5.2" fill="#ff9fb0" />
      <circle cx="1173.4" cy="586.9" r="5.2" fill="#ff9fb0" />
      <circle cx="1171.0" cy="579.3" r="5.2" fill="#ff9fb0" />
      <circle cx="1177.4" cy="581.4" r="3.6" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-8.4s" }}>
      <path d="M1193.1 602 Q 1192.3 584.3 1189.2 566.5" fill="none" stroke="#4a9440" strokeWidth="2.0" strokeLinecap="round" />
      <ellipse cx="1198.6" cy="589.6" rx="7.1" ry="2.8" fill="#5fae4e" transform="rotate(-28 1198.6 589.6)" />
      <circle cx="1189.2" cy="561.4" r="3.9" fill="#ff9fb0" />
      <circle cx="1194.0" cy="565.0" r="3.9" fill="#ff9fb0" />
      <circle cx="1192.2" cy="570.7" r="3.9" fill="#ff9fb0" />
      <circle cx="1186.2" cy="570.7" r="3.9" fill="#ff9fb0" />
      <circle cx="1184.3" cy="565.0" r="3.9" fill="#ff9fb0" />
      <circle cx="1189.2" cy="566.5" r="2.7" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-10.2s" }}>
      <path d="M1206.5 602 Q 1206.7 580.4 1207.7 558.7" fill="none" stroke="#4a9440" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="1200.1" cy="586.9" rx="8.2" ry="3.3" fill="#5fae4e" transform="rotate(28 1200.1 586.9)" />
      <circle cx="1207.7" cy="552.8" r="4.6" fill="#ff9fb0" />
      <circle cx="1213.3" cy="556.9" r="4.6" fill="#ff9fb0" />
      <circle cx="1211.1" cy="563.5" r="4.6" fill="#ff9fb0" />
      <circle cx="1204.2" cy="563.5" r="4.6" fill="#ff9fb0" />
      <circle cx="1202.0" cy="556.9" r="4.6" fill="#ff9fb0" />
      <circle cx="1207.7" cy="558.7" r="3.1" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "11s", animationDelay: "-2.6s" }}>
      <path d="M1234.1 602 Q 1234.7 582.5 1237.2 563.1" fill="none" stroke="#4a9440" strokeWidth="1.9" strokeLinecap="round" />
      <ellipse cx="1239.2" cy="588.4" rx="6.5" ry="2.6" fill="#5fae4e" transform="rotate(-28 1239.2 588.4)" />
      <circle cx="1237.2" cy="558.3" r="3.6" fill="#ffffff" />
      <circle cx="1241.7" cy="561.6" r="3.6" fill="#ffffff" />
      <circle cx="1240.0" cy="566.9" r="3.6" fill="#ffffff" />
      <circle cx="1234.4" cy="566.9" r="3.6" fill="#ffffff" />
      <circle cx="1232.7" cy="561.6" r="3.6" fill="#ffffff" />
      <circle cx="1237.2" cy="563.1" r="2.5" fill="#f2c14e" />
      </g>
      <g className="spring-nod" style={{ animationDuration: "14s", animationDelay: "-10.0s" }}>
      <path d="M1262.2 602 Q 1262.6 590.7 1264.4 579.4" fill="none" stroke="#4a9440" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="1257.4" cy="594.1" rx="6.1" ry="2.5" fill="#5fae4e" transform="rotate(28 1257.4 594.1)" />
      <circle cx="1264.4" cy="575.0" r="3.4" fill="#ff9fb0" />
      <circle cx="1268.6" cy="578.0" r="3.4" fill="#ff9fb0" />
      <circle cx="1267.0" cy="583.0" r="3.4" fill="#ff9fb0" />
      <circle cx="1261.8" cy="583.0" r="3.4" fill="#ff9fb0" />
      <circle cx="1260.2" cy="578.0" r="3.4" fill="#ff9fb0" />
      <circle cx="1264.4" cy="579.4" r="2.3" fill="#f2c14e" />
      </g>
      </g>
      <g transform="translate(640 520)">
      <g className="spring-butterfly">
      <g transform="rotate(-18)">
      <path className="spring-wing" d="M0 0 Q-9 -12 -12 -3 Q-13 4 0 0 M0 1 Q-8 4 -7 9 Q-3 10 0 1" fill="#f6b84e" />
      <path className="spring-wing spring-wing-r" d="M0 0 Q9 -12 12 -3 Q13 4 0 0 M0 1 Q8 4 7 9 Q3 10 0 1" fill="#f2a13a" />
      <path d="M0 -3 L0 8" stroke="#5a3a1c" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      </g>
      </g>
      <rect x="40" y="0" width="1250" height="600" fill="url(#glass4)" />
    </Room>
  );
}
