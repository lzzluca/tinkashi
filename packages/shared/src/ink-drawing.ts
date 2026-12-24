// ============================================================
// INK'S DRAWING — what the drawing does, by name, and what Ink knows of it
// ============================================================
// The web draws Ink (apps/web/src/ink: `matrix.tsx` holds a picture for every
// name below, `player.ts` the rules of when each is shown). The names are
// here so that the voice can know them too: `INK_DRAWING_LINES` has a line
// for each, which Ink reads with its lore (`readLore`). A name added with no
// line fails the typecheck, the minutes in the lines are the ones the drawing
// waits by (`INK_LADDER_WAITS`), and /dev/ink shows each line under the clip
// it describes: change what a clip shows, and change its line here. Ink knows these rules, not what the drawing is
// doing at a given moment: that is never sent with a message.

/** How Ink sits: it goes down one at a time while nothing happens, and back up when something does. */
export const INK_BODIES = ["front", "profile", "lying"] as const;
export type InkBody = (typeof INK_BODIES)[number];

/** What Ink shows, by what the app is doing. */
export const INK_STATES = ["Idle", "Asleep", "Wake", "Listening", "Thinking", "Writing", "Error", "Poked"] as const;
export type InkStateName = (typeof INK_STATES)[number];

/** The small things Ink does now and then while nothing is happening. */
export const INK_TICS = ["Stretch", "Ball", "Grooming", "Look around", "Ear twitch", "Purr", "Kneading, then chin down"] as const;
export type InkTic = (typeof INK_TICS)[number];

/** What plays once on an event, over whatever Ink is doing. */
export const INK_REACTIONS = ["Delivery"] as const;
export type InkReaction = (typeof INK_REACTIONS)[number];

export type InkDrawing = InkBody | InkStateName | InkTic | InkReaction;

/**
 * The ladder of inactivity, in minutes: the random wait, lowest and highest, before Ink goes down one rung from
 * each body (from lying, to sleep). The drawing waits by these numbers and the lines below say them.
 */
export const INK_LADDER_WAITS: Record<InkBody, readonly [number, number]> = { front: [2, 5], profile: [3, 8], lying: [5, 10] };
const wait = (body: InkBody): string => `${INK_LADDER_WAITS[body][0]} to ${INK_LADDER_WAITS[body][1]}`;

/** What the user sees and when, said to Ink: one line for everything the drawing does. */
export const INK_DRAWING_LINES: Record<InkDrawing, string> = {
  front: "You sit facing the user. This is how you sit while the two of you are working.",
  profile: `After ${wait("front")} minutes in which nothing happens, you turn and sit sideways.`,
  lying: `After ${wait("profile")} more minutes in which nothing happens, you lie down, your paws tucked under you.`,

  Idle: "While nothing is happening you sit and breathe, and every few seconds you do one of your small things.",
  Asleep:
    `After ${wait("lying")} minutes lying down in which nothing happens, you fall asleep:` +
    " eyes shut, head low, breathing slowly. Now and then you " +
    "nap sitting sideways instead. You sleep because nothing has happened for a while. It says nothing about the book or about the user.",
  Wake: "At the first thing the user does after you fell asleep, your eyes open.",
  Listening: "While the user is typing a message to you, your ears stand straight up and your eyes are wide, on what they write.",
  Thinking: "From the moment a message is sent until your answer starts, a thought bubble with dots is over your head, you look up at it, and your tail is restless.",
  Writing:
    "While your answer is arriving, or a scene is being written, the ink drop on your forehead sheds small drops, your eyes are down on the page, " +
    "you nod, and your tail moves fast.",
  Error: "When a request has failed and the error is shown, your ears go down, your eyes shut tight with a tear beside them, and you shake your head.",
  Poked: "When the user clicks on you, you jump with wide eyes, for about a second, then go back to what you were doing.",

  Stretch: "Sitting facing the user, now and then you stretch: up on your hands, eyes shut, and back down.",
  Ball: "Sitting facing the user, now and then a ball of yarn rolls in: you pat it three times, push it away, and tilt your head when it is gone.",
  Grooming: "Sitting sideways, now and then you groom yourself: head down to the paw, paw up to the chin, four licks.",
  "Look around": "Now and then you look to one side, hold, then to the other.",
  "Ear twitch": "Now and then your left ear flicks, once.",
  Purr: "Now and then you shut your eyes in two happy arcs and rock your head once, slowly: you are purring.",
  "Kneading, then chin down": "Lying down, now and then you knead with your paws, one after the other, four times, then rest your chin.",

  Delivery:
    "When a turn of yours ends with new proposals in the timeline, a card appears in your thought bubble, you fold it into a paper plane and " +
    "fly it to the timeline, with a content face. Once for each turn that made a proposal.",
};

/** The lines as Ink reads them with its lore: what the block is, then one line for each thing the drawing does. */
export const INK_DRAWING =
  "What your drawing does on the user's screen, and when. You do not know what your drawing is doing at this moment: you know only these " +
  "rules. Asked why you do one of these things, answer from its line.\n" +
  Object.values(INK_DRAWING_LINES)
    .map((line) => `- ${line}`)
    .join("\n");
