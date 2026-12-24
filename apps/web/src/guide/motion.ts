/** The guide's motion as pure functions: what moves, which heading Ink sits on, how an example is typed.
 *  No DOM and no timers here: main.tsx holds those. */
import type { Season } from "../ambience/season";
import type { Wallpaper } from "../ambience/store";

export type Rng = () => number;

/** What falls down the page: the Room's leaves, in its autumn. */
export type Particles = "leaves" | "none";
export const particlesFor = (wallpaper: Wallpaper, season: Season): Particles => (wallpaper === "room" && season === "autumn" ? "leaves" : "none");

export interface Motion {
  typing: boolean;
  blots: boolean;
  ink: boolean;
  particles: Particles;
}

/** Under reduced motion nothing starts: the page is the still text, all of it visible. */
export function motionFor(reducedMotion: boolean, wallpaper: Wallpaper, season: Season): Motion {
  if (reducedMotion) return { typing: false, blots: false, ink: false, particles: "none" };
  return { typing: true, blots: true, ink: true, particles: particlesFor(wallpaper, season) };
}

/**
 * The heading of the section being read: the last heading at or before the middle block in sight.
 * `headings[i]` says whether block `i` of the page, in document order, is a section heading.
 */
export function headingBeingRead(headings: readonly boolean[], inSight: ReadonlySet<number>): number | null {
  const seen = [...inSight].sort((a, b) => a - b);
  const middle = seen[Math.floor(seen.length / 2)];
  if (middle === undefined) return null;
  const at = headings.lastIndexOf(true, middle);
  return at === -1 ? null : at;
}

export interface TypeStep {
  /** Which example, by its place in the list. */
  example: number;
  /** How many of its characters show after this step. */
  shown: number;
  /** How long to wait before the next step (ms). */
  wait: number;
}

const SPACE_MS = 55;
const KEY_MS: readonly [number, number] = [18, 48];
const AFTER_EXAMPLE_MS = 380;

/** The examples typed one after another, a character a step. */
export function typingSequence(texts: readonly string[], rng: Rng): TypeStep[] {
  return texts.flatMap((text, example) =>
    Array.from({ length: text.length }, (_, i) => ({
      example,
      shown: i + 1,
      wait: (text[i] === " " ? SPACE_MS : KEY_MS[0] + rng() * (KEY_MS[1] - KEY_MS[0])) + (i === text.length - 1 ? AFTER_EXAMPLE_MS : 0),
    })),
  );
}

/** A leaf lands on a word rarely: this long after the one before. */
export const LANDING_EVERY_MS: readonly [number, number] = [20_000, 30_000];
export const nextLanding = (rng: Rng): number => LANDING_EVERY_MS[0] + rng() * (LANDING_EVERY_MS[1] - LANDING_EVERY_MS[0]);
