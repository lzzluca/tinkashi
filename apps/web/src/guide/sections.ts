/** The guide's sections, by the id each heading carries in guide.md (`## Title {#id}`): what a link from the app may point at. */
export const GUIDE_SECTIONS = ["start", "from-plot", "from-scenes", "ask", "review", "shape", "export", "import", "model", "room", "know", "community", "self-host", "thanks"] as const;
export type GuideSection = (typeof GUIDE_SECTIONS)[number];

/** The sections in groups, as the sidebar and the steps show them: every section once, in the guide's order. */
export const GUIDE_GROUPS: readonly { title: string; ids: readonly GuideSection[] }[] = [
  { title: "Get started", ids: ["start", "from-plot", "from-scenes"] },
  { title: "Working with Ink", ids: ["ask", "review", "shape"] },
  { title: "Your book", ids: ["export", "import"] },
  { title: "Settings", ids: ["model", "room"] },
  { title: "About", ids: ["know", "community", "self-host", "thanks"] },
];

/** A line on each section, for its card among the steps (/get-started/). */
export const GUIDE_BLURBS: Record<GuideSection, string> = {
  start: "Your first book, and the two ways into it.",
  "from-plot": "You know the story: write it, complete it with Ink, and break it into scenes.",
  "from-scenes": "You have moments in mind, or pages already written: bring them in and let Ink fill the gaps.",
  ask: "New scenes, rewrites, a voice to try, something to remember.",
  review: "Ink checks one thing at a time: ask about the one you care about.",
  shape: "A story structure, chapters, characters, notes and instructions.",
  export: "The whole book as one file, or a backup to import again.",
  import: "A folder of your files becomes scenes, characters and notes.",
  model: "The trial, then a key of your own and the model to pick.",
  room: "The wallpaper, its season and sounds, and Ink keeping you company.",
  know: "What leaves this server, and what Ink cannot do yet.",
  community: "Ask a question, suggest a feature, contribute, send feedback.",
  "self-host": "Run your own Tinkashi with Docker, on a machine of yours.",
  thanks: "The people and the sounds this app owes something to.",
};
