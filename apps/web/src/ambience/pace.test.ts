// @vitest-environment jsdom
import { globSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { bindPaceToDocument, LIGHTS_EVERY, STEP_MS } from "./pace";

/** jsdom has no animations: what the pace needs of the browser's. */
class Effect {
  constructor(readonly target: Element | null) {}
}
class FakeAnimation {
  currentTime = 0;
  playState = "running";
  effect: Effect;
  constructor(readonly animationName: string, target: Element) {
    this.effect = new Effect(target);
  }
  pause() {
    this.playState = "paused";
  }
  play() {
    this.playState = "running";
  }
}

let animations: FakeAnimation[];
let hidden: boolean;
let unbind: () => void;
const inside = (className: string) => {
  const parent = document.createElement("div");
  parent.className = className;
  return parent.appendChild(document.createElement("i"));
};
const pass = (steps: number) => vi.advanceTimersByTime(steps * STEP_MS);

beforeEach(() => {
  vi.useFakeTimers();
  animations = [];
  hidden = false;
  vi.stubGlobal("CSSAnimation", FakeAnimation);
  vi.stubGlobal("KeyframeEffect", Effect);
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  document.getAnimations = () => animations as unknown as Animation[];
  unbind = bindPaceToDocument();
});
afterEach(() => {
  unbind();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("moves a boat and Ink at every step, and keeps the time", () => {
  const boat = new FakeAnimation("harbour-rock", inside("room"));
  const tail = new FakeAnimation("tail", inside("ink-live"));
  animations = [boat, tail];
  pass(1);
  expect(boat.playState).toBe("paused");
  expect(boat.currentTime).toBeCloseTo(STEP_MS);
  pass(LIGHTS_EVERY - 1);
  expect(boat.currentTime).toBeCloseTo(STEP_MS * LIGHTS_EVERY);
  expect(tail.currentTime).toBeCloseTo(STEP_MS * LIGHTS_EVERY);
});

it("moves a light once in several steps, by all the time gone by", () => {
  const glint = new FakeAnimation("harbour-glint", inside("room"));
  animations = [glint];
  pass(LIGHTS_EVERY - 1);
  expect(glint.currentTime).toBe(0);
  pass(1);
  expect(glint.currentTime).toBeCloseTo(STEP_MS * LIGHTS_EVERY);
});

it("takes in an animation that starts later, a clip of Ink's", () => {
  pass(3);
  const clip = new FakeAnimation("jump", inside("ink-live"));
  animations = [clip];
  pass(2);
  expect(clip.currentTime).toBeCloseTo(STEP_MS * 2);
});

it("leaves the rest of the app to the browser", () => {
  const spinner = new FakeAnimation("spin", inside("panel"));
  animations = [spinner];
  pass(LIGHTS_EVERY);
  expect(spinner.playState).toBe("running");
  expect(spinner.currentTime).toBe(0);
});

it("stands still while the tab is hidden, and goes on from where it was", () => {
  const boat = new FakeAnimation("harbour-rock", inside("room"));
  animations = [boat];
  pass(1);
  hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  pass(1000);
  expect(boat.currentTime).toBeCloseTo(STEP_MS);
  hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  pass(1);
  expect(boat.currentTime).toBeCloseTo(STEP_MS * 2);
});

it("gives the animations back to the browser when it stops", () => {
  const boat = new FakeAnimation("harbour-rock", inside("room"));
  animations = [boat];
  pass(1);
  unbind();
  expect(boat.playState).toBe("running");
});

it("names, for the slow pace, only keyframes that exist", () => {
  const css = globSync("src/ambience/**/*.css").map((file) => readFileSync(file, "utf8")).join("\n");
  const names = readFileSync("src/ambience/pace.ts", "utf8").match(/new Set\(\[([\s\S]*?)\]\)/)![1]!.match(/[\w-]+/g)!;
  expect(names.length).toBeGreaterThan(5);
  for (const name of names) expect(css).toContain(`@keyframes ${name}{`);
});
