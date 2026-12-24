/** The guide page's script: the edge of motion.ts. The text is in the HTML already and stays whole without this;
 *  here are the observers, the timers and the elements that move. Every position is set through the CSSOM
 *  (`style.setProperty`), never as a `style` attribute: the policy is `style-src 'self'` (deploy/csp.yml). */
import { createRoot } from "react-dom/client";
import { bindAmbienceToDocument, seasonShown, useAmbienceStore, wallpaperShown } from "../ambience/store";
import { Ink } from "../ink/Ink";
import { headingBeingRead, motionFor, nextLanding, typingSequence } from "./motion";
import { pageForHash } from "./pages";
import { GUIDE_SECTIONS } from "./sections";

const INK_HEIGHT = 77;
/** A leaf starts to fall this often (ms). */
const LEAF_EVERY_MS = 850;
const LEAF_COLOURS = 4;
/** Ink waits this long after the last block came or went before moving (ms). */
const FOLLOW_AFTER_MS = 300;

const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const setAll = (el: HTMLElement, props: Record<string, string>) => {
  for (const [name, value] of Object.entries(props)) el.style.setProperty(name, value);
};

/** A blot of ink appears behind each section heading when the heading is whole in sight. */
function startBlots(text: HTMLElement) {
  document.documentElement.classList.add("guide-blots");
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        seen.unobserve(entry.target);
      }
    },
    { threshold: 1 },
  );
  for (const heading of text.querySelectorAll("h2")) seen.observe(heading);
}

/** Ink, the app's own figure: hops in along a heading, sits on it, and moves to the heading of the section being read. */
function startInk(text: HTMLElement): (writing: boolean) => void {
  const seat = document.createElement("div");
  seat.className = "guide-ink";
  seat.ariaHidden = "true";
  const hop = document.createElement("div");
  hop.className = "guide-hop";
  seat.append(hop);
  seat.addEventListener("animationend", (event) => {
    if (event.target === seat) seat.classList.remove("walk");
  });
  const root = createRoot(hop);
  // The drop pulses in the app's Writing state only; at rest Ink is Idle.
  const draw = (writing: boolean) => root.render(<Ink body="front" state={writing ? "Writing" : "Idle"} playing={null} height={INK_HEIGHT} />);
  draw(false);

  const sitOn = (heading: HTMLElement) => {
    if (seat.parentElement === heading) return;
    seat.style.setProperty("--run", `${heading.offsetWidth + 40}px`);
    seat.classList.add("walk");
    // put into the page anew, the hop starts over
    heading.append(seat);
  };

  const blocks = [...text.querySelectorAll<HTMLElement>(":scope > h2, :scope > p, :scope > ol > li, :scope > ul > li")];
  const headings = blocks.map((block) => block.tagName === "H2");
  const inSight = new Set<number>();
  let timer = 0;
  // An observer, not scroll events: it also works when something around the page does the scrolling.
  const sight = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const at = blocks.indexOf(entry.target as HTMLElement);
        if (entry.isIntersecting) inSight.add(at);
        else inSight.delete(at);
      }
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const heading = blocks[headingBeingRead(headings, inSight) ?? -1];
        if (heading) sitOn(heading);
      }, FOLLOW_AFTER_MS);
    },
    { threshold: 0.6 },
  );
  for (const block of blocks) sight.observe(block);
  return draw;
}

/** The examples of a list type themselves, one after another. The whole text stays in the page, the part not yet
 *  typed hidden but in its place, so nothing moves. */
async function typeExamples(examples: readonly HTMLElement[], onTyping: (on: boolean) => void) {
  const texts = examples.map((example) => example.textContent ?? "");
  const parts = examples.map((example, i) => {
    const typed = document.createElement("span");
    typed.className = "guide-typed";
    const rest = document.createElement("span");
    rest.className = "guide-rest";
    rest.textContent = texts[i] ?? "";
    example.replaceChildren(typed, rest);
    return { typed, rest };
  });
  onTyping(true);
  for (const step of typingSequence(texts, Math.random)) {
    const part = parts[step.example];
    const full = texts[step.example];
    if (!part || full === undefined) continue;
    examples.forEach((example, i) => example.classList.toggle("typing", i === step.example));
    part.typed.textContent = full.slice(0, step.shown);
    part.rest.textContent = full.slice(step.shown);
    await wait(step.wait);
  }
  examples.forEach((example, i) => {
    example.classList.remove("typing");
    example.textContent = texts[i] ?? "";
  });
  onTyping(false);
}

/** Each list that holds examples types them when it comes into sight, once. */
function startTyping(text: HTMLElement, onTyping: (on: boolean) => void) {
  for (const list of text.querySelectorAll("ul, ol")) {
    const examples = [...list.querySelectorAll<HTMLElement>(".say")];
    if (examples.length === 0) continue;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seen.disconnect();
        void typeExamples(examples, onTyping);
      },
      { threshold: 0.25 },
    );
    seen.observe(list);
  }
}

/** Autumn's leaves fall down the window; now and then one lands on a word, covers it and blows away. */
function startLeaves(text: HTMLElement) {
  const stage = document.createElement("div");
  stage.className = "guide-stage";
  stage.ariaHidden = "true";
  document.body.append(stage);

  const leaf = (kind: "falling" | "landing", props: Record<string, string>) => {
    const el = document.createElement("i");
    el.className = `guide-leaf ${kind} c${Math.floor(Math.random() * LEAF_COLOURS)}`;
    setAll(el, props);
    el.addEventListener("animationend", (event) => {
      if (event.target === el) el.remove();
    });
    stage.append(el);
  };

  const fall = () => {
    if (document.hidden) return;
    const x = between(-40, innerWidth - 20);
    leaf("falling", {
      "--x0": `${x}px`,
      "--y0": `${scrollY - 30}px`,
      "--x1": `${x + between(60, 200)}px`,
      "--y1": `${scrollY + innerHeight + 30}px`,
      "--r": `${between(180, 620)}deg`,
      "--d": `${between(7, 11).toFixed(1)}s`,
      "--w": `${(22 * between(0.7, 1.5)).toFixed(1)}px`,
    });
  };

  const land = () => {
    window.setTimeout(land, nextLanding(Math.random));
    if (document.hidden) return;
    const words = [...text.querySelectorAll("strong, code")]
      .map((word) => word.getBoundingClientRect())
      .filter((box) => box.top > 20 && box.bottom < innerHeight - 20 && box.width < 220);
    const box = words[Math.floor(Math.random() * words.length)];
    if (!box) return;
    const width = Math.max(box.height * 1.5, 30);
    leaf("landing", {
      "--w": `${width}px`,
      "--x": `${box.left + scrollX + box.width / 2 - width / 2}px`,
      "--y": `${box.top + scrollY + box.height / 2 - width / 2}px`,
    });
  };

  fall();
  window.setInterval(fall, LEAF_EVERY_MS);
  window.setTimeout(land, nextLanding(Math.random));
}

// A link from before the guide had a page a section (`/guide/#import`, in a chat saved then) opens that section's page.
const moved = location.pathname === "/guide/" ? pageForHash(location.hash, GUIDE_SECTIONS) : null;
if (moved) location.replace(moved);

// The reader's own wallpaper (the app's choice in localStorage); with none stored, the store's default, the Room.
bindAmbienceToDocument();
const ambience = useAmbienceStore.getState();
const motion = motionFor(matchMedia("(prefers-reduced-motion: reduce)").matches, wallpaperShown(ambience), seasonShown(ambience));
const text = document.querySelector<HTMLElement>(".guide-text");
if (text) {
  if (motion.blots) startBlots(text);
  const drawInk = motion.ink ? startInk(text) : () => undefined;
  if (motion.typing) startTyping(text, drawInk);
  if (motion.particles === "leaves") startLeaves(text);
}
