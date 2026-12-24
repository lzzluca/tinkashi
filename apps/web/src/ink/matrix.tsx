/** Ink, the matrix: every state on every body, the tics and the transitions. The reference the player and the dev page read. */
import type { ReactNode } from "react";
import { INK_BODIES, INK_LADDER_WAITS, INK_STATES, type InkBody, type InkReaction, type InkStateName, type InkTic } from "@ink/shared";
import { Ball, Bubble, Delivery, ErrorHead, HappyEyes, GroomLeg, Hands, LHead, ListeningHead, LookHead, LyingFigure, LYING_HEAD_DY, Marks, TwitchHead, WakeEyes, WritingHead, Zzz } from "./clips";
import { FrontBody, GroundTail, Hand, Head, SideBody, SideLeg } from "./parts";

// The names are in `@ink/shared`, where Ink's voice has a line for each (`ink-drawing.ts`): a body, a state, a tic
// or a reaction drawn here under a name with no line there fails the typecheck.
export const BODIES = INK_BODIES;
export type Body = InkBody;

export const STATES = INK_STATES;
export type InkState = InkStateName;

/** What a state asks of the body, in words the player can say to any mascot. Ink maps it to the tail. */
export type Mood = "calm" | "restless" | "fast" | "still";
export const MOOD: Record<InkState, Mood> = {
  Idle: "calm",
  Asleep: "still",
  Wake: "still",
  Listening: "calm",
  Thinking: "restless",
  Writing: "fast",
  Error: "still",
  Poked: "still",
};

const FRONT_TAIL: Record<Mood, string> = { calm: "tail", restless: "tailRestless", fast: "tailFast", still: "" };
const PROFILE_TAIL: Record<Mood, string> = { calm: "tailLift", restless: "tailLiftRestless", fast: "tailLiftFast", still: "tailStill" };
const LYING_TAIL: Record<Mood, string> = { calm: "lyTail", restless: "lyTailRestless", fast: "lyTailFast", still: "lyTailStill" };

const HY = LYING_HEAD_DY;

function frontCell(state: InkState): ReactNode {
  const tail = FRONT_TAIL[MOOD[state]];
  switch (state) {
    case "Idle":
      return (<><FrontBody /><Head /><Hands cls="breatheHands" /></>);
    case "Asleep":
      return (<><g className="fb breatheSlow"><g className="sleepshift"><FrontBody tailCls="" bodyCls="" /><Head eyes="closed" dy={3} /><Hands /></g></g><Zzz /></>);
    case "Wake":
      return (<><FrontBody bodyCls="fb wakeBody" /><WakeEyes headCls="wakeHead" /><Hands cls="wakeHands" /></>);
    case "Listening":
      return (<><FrontBody /><ListeningHead dy={2} /><Hands cls="breatheHands" /></>);
    case "Thinking":
      return (<><FrontBody tailCls={tail} /><Head eyeCls="fb blink gaze" headCls="thinkTilt" eyeShift={[3, -2]} /><Hands cls="breatheHands" /><Bubble /></>);
    case "Writing":
      return (<><FrontBody tailCls={tail} /><WritingHead /><Hands cls="breatheHands" /></>);
    case "Error":
      return (<><FrontBody tailCls="" /><ErrorHead /><Hands /></>);
    case "Poked":
      return (<><g className="fb jump"><FrontBody tailCls="" /><Head eyes="wide" /><Hands /></g><Marks /></>);
  }
}

function profileCell(state: InkState): ReactNode {
  const tail = PROFILE_TAIL[MOOD[state]];
  const uid = `p${state}`;
  switch (state) {
    case "Idle":
      return (<><SideBody uid={uid} tailCls={tail} /><Head /></>);
    case "Asleep":
      return (<><g className="fb breatheSlow"><g className="sleepshift"><SideBody uid={uid} bodyCls="" /><Head eyes="closed" dy={3} /></g></g><Zzz /></>);
    case "Wake":
      return (<><SideBody uid={uid} /><WakeEyes /></>);
    case "Listening":
      return (<><SideBody uid={uid} tailCls={tail} /><ListeningHead dy={2} /></>);
    case "Thinking":
      return (<><SideBody uid={uid} tailCls={tail} /><Head eyeCls="fb blink gaze" headCls="thinkTilt" eyeShift={[3, -2]} /><Bubble /></>);
    case "Writing":
      return (<><SideBody uid={uid} tailCls={tail} /><WritingHead /></>);
    case "Error":
      return (<><SideBody uid={uid} /><ErrorHead /></>);
    case "Poked":
      return (<><g className="fb jump"><SideBody uid={uid} /><Head eyes="wide" /></g><Marks /></>);
  }
}

function lyingCell(state: InkState): ReactNode {
  const tail = LYING_TAIL[MOOD[state]];
  const uid = `l${state}`;
  switch (state) {
    case "Idle":
      return (<><LyingFigure uid={uid} /><LHead dy={HY} /></>);
    case "Asleep":
      return (<><LyingFigure uid={uid} tail={tail} /><LHead eyes="closed" dy={HY} /><Zzz dy={HY} /></>);
    case "Wake":
      return (<><LyingFigure uid={uid} tail={tail} /><WakeEyes dy={HY} lying /></>);
    case "Listening":
      return (<><LyingFigure uid={uid} /><ListeningHead dy={HY + 2} lying /></>);
    case "Thinking":
      return (<><LyingFigure uid={uid} tail={tail} /><LHead eyeCls="fb blink gaze" headCls="thinkTilt" eyeShift={[3, -2]} dy={HY} /><Bubble /></>);
    case "Writing":
      return (<><LyingFigure uid={uid} tail={tail} /><WritingHead dy={HY} lying /></>);
    case "Error":
      return (<><LyingFigure uid={uid} tail={tail} /><ErrorHead dy={HY} lying /></>);
    case "Poked":
      return (<><g className="fb jump"><LyingFigure uid={uid} tail={tail} bodyCls="" /><LHead eyes="wide" dy={HY} /></g><Marks dy={HY} /></>);
  }
}

export function renderCell(body: Body, state: InkState): ReactNode {
  switch (body) {
    case "front":
      return frontCell(state);
    case "profile":
      return profileCell(state);
    case "lying":
      return lyingCell(state);
  }
}

export interface Tic {
  name: InkTic;
  body: Body;
  caption: string;
  /** One cycle of the clip, in seconds. */
  duration: number;
  /** How often it is picked, relative to the other tics of its body. */
  weight: number;
  render: () => ReactNode;
}

/**
 * The one-shots that interrupt Idle, per body; look around and the ear twitch are head tics and fit any body.
 * What Ink is told of each is its line in `INK_DRAWING_LINES` (`@ink/shared`), shown under the clip on /dev/ink:
 * a change to what a clip shows changes that line too.
 */
export const TICS: readonly Tic[] = [
  { name: "Stretch", body: "front", duration: 7, weight: 2, caption: "Up on the hands, eyes shut, back down.", render: () => (<><FrontBody bodyCls="fb stretchBody" /><Head eyeCls="fb squint" headCls="stretchHead" /><Hands cls="stretchHands" /></>) },
  { name: "Ball", body: "front", duration: 10, weight: 1, caption: "The yarn rolls in from the right, three pats, a push, off for good; a puzzled tilt.", render: () => (<><FrontBody /><Ball cx={84} cy={93} cls="ball2" /><Head eyeCls="fb blink ballgaze2" headCls="ballTilt" /><g className="breatheHands"><Hand cx={51} /></g><g className="pat"><Hand cx={69} /></g></>) },
  { name: "Grooming", body: "profile", duration: 6, weight: 1, caption: "The head bows to the paw, the paw rises to the chin, four licks. The tail in front of the paw at rest.", render: () => (<><SideBody uid="tg" legOnTop tail="none" /><Head eyes="happy" headCls="groomHead" tongue /><GroomLeg /><g transform="translate(2 2)"><GroundTail tipCls="tailLift" /></g></>) },
  { name: "Look around", body: "front", duration: 7, weight: 3, caption: "Eyes to one side, hold, to the other, back.", render: () => (<><FrontBody /><LookHead /><Hands cls="breatheHands" /></>) },
  { name: "Look around", body: "profile", duration: 7, weight: 3, caption: "The same head tic.", render: () => (<><SideBody uid="tlp" tailCls="tailLift" /><LookHead /></>) },
  { name: "Look around", body: "lying", duration: 7, weight: 3, caption: "The same head tic.", render: () => (<><LyingFigure uid="tll" /><LookHead dy={HY} lying /></>) },
  { name: "Ear twitch", body: "front", duration: 4, weight: 3, caption: "The left ear flicks once.", render: () => (<><FrontBody /><TwitchHead /><Hands cls="breatheHands" /></>) },
  { name: "Ear twitch", body: "profile", duration: 4, weight: 3, caption: "The same head tic.", render: () => (<><SideBody uid="tep" tailCls="tailLift" /><TwitchHead /></>) },
  { name: "Ear twitch", body: "lying", duration: 4, weight: 3, caption: "The same head tic.", render: () => (<><LyingFigure uid="tel" /><TwitchHead dy={HY} lying /></>) },
  { name: "Purr", body: "front", duration: 5, weight: 2, caption: "Eyes shut in two arcs, the content face; the head rocks once, slowly.", render: () => (<><FrontBody /><Head eyes="happy" headCls="purr" /><Hands cls="breatheHands" /></>) },
  { name: "Purr", body: "profile", duration: 5, weight: 2, caption: "The same, in profile.", render: () => (<><SideBody uid="tpp" tailCls="tailLift" /><Head eyes="happy" headCls="purr" /></>) },
  { name: "Purr", body: "lying", duration: 5, weight: 2, caption: "The same, lying.", render: () => (<><LyingFigure uid="tpl" /><LHead eyes="happy" headCls="purr" dy={HY} /></>) },
  { name: "Kneading, then chin down", body: "lying", duration: 8, weight: 1, caption: "Eyes to a slit, the tail lifts off the paws and stays up; the paws lift from the shoulder and come down pressing forward, in turn, four times; the tail comes down, the head sinks onto the paws and rests; back up.", render: () => (<><LyingFigure uid="tcq" tail="lyTailKnead" knead /><LHead eyeCls="fb dozeEyes" headCls="dozeHead" dy={HY} /></>) },
];

export interface Transition {
  name: string;
  from: Body;
  to: Body;
  caption: string;
  /** One cycle of the clip, in seconds (the board loops it). */
  duration: number;
  /** The app starts the clip this many seconds in (the way back is the second half of the same clip)… */
  delay: number;
  /** …and swaps to the destination body after this many seconds, where the clip shows it at rest. */
  cut: number;
  render: () => ReactNode;
}

function LieDown({ uid }: { uid: string }) {
  return (
    <>
      <g className="lieA"><SideBody uid={`${uid}a`} bodyCls="" legOnTop tail="none" /></g>
      <g className="lieLegFade"><SideLeg cls="lieLeg" /></g>
      <g className="lieA"><g transform="translate(2 2)"><GroundTail tipCls="tailStill" /></g></g>
      <g className="lieB"><LyingFigure uid={`${uid}b`} tail="lyTailStill" bodyCls="" /></g>
      <Head headCls="lieHead" />
    </>
  );
}

/** The only clips that change the body; they run only in Idle. */
export const TRANSITIONS: readonly Transition[] = [
  {
    name: "Turn, crouch", from: "front", to: "profile", duration: 6, delay: 0, cut: 3.3,
    caption: "Hands down, pause, the body fades under them, it sits up, the hands fade. Back the same way.",
    render: () => (
      <>
        <g className="crouch"><g className="turnA2"><FrontBody tailCls="" /></g><g className="turnB2"><SideBody uid="xu" bodyCls="" /></g></g>
        <Head eyeCls="fb turnBlink2" headCls="turnHead" />
        <g className="handsHold"><g className="handL"><Hand cx={51} /></g><g className="handR"><Hand cx={69} /></g></g>
      </>
    ),
  },
  {
    name: "Turn, back", from: "profile", to: "front", duration: 6, delay: 3, cut: 2.3,
    caption: "The crouch turn, its second half.",
    render: () => TRANSITIONS[0]!.render(),
  },
  { name: "Lie down", from: "profile", to: "lying", duration: 7, delay: 0, cut: 3.5, caption: "Head dips, body crouches, the paw swings forward, the loaf settles.", render: () => <LieDown uid="xl" /> },
  { name: "Get up", from: "lying", to: "profile", duration: 7, delay: 3.6, cut: 2, caption: "Lie down played backwards: the loaf lifts, the paw swings back under, Ink sits.", render: () => <g className="rev"><LieDown uid="xg" /></g> },
];

/** The ladder of inactivity, in minutes: the random wait before going down one rung. */
/** One-shots on an event, over whatever state is on. */
export interface Reaction {
  name: InkReaction;
  /** Seconds. */
  duration: number;
  caption: string;
  render: (body: Body) => ReactNode;
}

/** Offering as a one-shot: when a turn ends with more proposals than it started with (and no error), the card is thought up, folded and flown to the timeline. */
export function renderDelivery(body: Body, uid: string): ReactNode {
  switch (body) {
    case "front":
      return (<><FrontBody /><Head eyeCls="dlvEyes" /><HappyEyes cls="dlvHappy" /><Hands cls="breatheHands" /><Delivery /></>);
    case "profile":
      return (<><SideBody uid={uid} tailCls="fb tailSway" /><Head eyeCls="dlvEyes" /><HappyEyes cls="dlvHappy" /><Delivery /></>);
    case "lying":
      return (<><LyingFigure uid={uid} /><LHead eyeCls="dlvEyes" dy={HY} /><HappyEyes cls="dlvHappy" dy={HY} /><Delivery dy={HY} /></>);
  }
}

export const DELIVERY: Reaction = {
  name: "Delivery",
  duration: 6,
  caption: "A card in the bubble, grown until it can be read, folded into a paper plane, flown left to the timeline, the eyes following; the content face. Once per turn that made a proposal.",
  render: (body) => renderDelivery(body, `dlv${body}`),
};

/** Where Ink sits (px): the perch on the open panel, the same size on the closed rail (72 read too small next to the open panel), the feet this many px above the edge. */
export const PANEL_HEIGHT = 104;
export const RAIL_HEIGHT = 104;
export const RAIL_LIFT = 3;
/** On the rail the profile and the loaf sit shifted left, so their weight is over the rail (viewBox units). */
export const RAIL_OFFSET: Record<Body, number> = { front: 0, profile: -14, lying: -12 };

export const LADDER_WAITS = INK_LADDER_WAITS;
