/**
 * The pace of the wallpaper and of Ink. Left to the browser, their animations are drawn at every refresh of the screen, and the
 * Harbour kept a laptop's fan at full speed (#625). Here a timer moves them: 24 times a second, and 4 for the lights and the
 * reflections, which are many and change over seconds. The spinners and the rest of the app are the browser's, as ever.
 */
export const STEP_MS = 42;
/** A light moves once in so many steps. */
export const LIGHTS_EVERY = 6;
/** After a pause (the tab hidden, the laptop asleep) the scene goes on from where it was: no step is longer than this. */
const LONGEST_STEP_MS = 250;

/** The keyframes that go at the slow pace: only changes of light, or a drift of a few pixels, over three seconds or more. */
const LIGHTS = new Set([
  "flick", "summer-star",
  "harbour-twinkle", "harbour-glint", "harbour-lap", "harbour-halo", "harbour-flick", "harbour-shimmer",
  "xmas-twinkle", "xmas-water",
]);

type Pace = "moving" | "light" | "not ours";

function paceOf(animation: Animation): Pace {
  if (!(animation instanceof CSSAnimation) || !(animation.effect instanceof KeyframeEffect)) return "not ours";
  if (!animation.effect.target?.closest(".room, .ink-live")) return "not ours";
  return LIGHTS.has(animation.animationName) ? "light" : "moving";
}

/** Moves the document's scene while the tab is visible; returns a stop function, which gives the animations back to the browser. */
export function bindPaceToDocument(): () => void {
  const paces = new WeakMap<Animation, Pace>();
  let timer: ReturnType<typeof setInterval> | undefined;
  let last = 0;
  let steps = 0;
  let sinceLights = 0;

  const step = () => {
    const now = performance.now();
    const elapsed = Math.min(now - last, LONGEST_STEP_MS);
    last = now;
    steps += 1;
    sinceLights += elapsed;
    const lightsToo = steps % LIGHTS_EVERY === 0;
    for (const animation of document.getAnimations()) {
      let pace = paces.get(animation);
      if (pace === undefined) {
        pace = paceOf(animation);
        paces.set(animation, pace);
        if (pace !== "not ours") animation.pause();
      }
      if (pace === "not ours" || (pace === "light" && !lightsToo)) continue;
      animation.currentTime = Number(animation.currentTime) + (pace === "light" ? sinceLights : elapsed);
    }
    if (lightsToo) sinceLights = 0;
  };

  const run = () => {
    if (timer !== undefined) return;
    last = performance.now();
    timer = setInterval(step, STEP_MS);
  };
  const halt = () => {
    clearInterval(timer);
    timer = undefined;
  };
  const onVisibility = () => (document.hidden ? halt() : run());
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();
  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    halt();
    for (const animation of document.getAnimations()) if ((paces.get(animation) ?? "not ours") !== "not ours") animation.play();
  };
}
