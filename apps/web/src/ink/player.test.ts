import { describe, expect, it } from "vitest";
import { bodyOf, deriveState, initialPlayer, NO_SIGNALS, onPoke, POKE_MS, tick, type Player, type Signals } from "./player";

const rng = () => 0.5;
const minutes = (m: number) => m * 60_000;

function run(p: Player, s: Signals, from: number, to: number, step = 1000): Player {
  for (let t = from; t <= to; t += step) p = tick(s, p, t, rng);
  return p;
}

describe("deriveState", () => {
  const p = initialPlayer(0, rng);
  it("follows the precedence", () => {
    expect(deriveState(NO_SIGNALS, p, 0)).toBe("Idle");
    expect(deriveState({ ...NO_SIGNALS, typing: true }, p, 0)).toBe("Listening");
    expect(deriveState({ ...NO_SIGNALS, proposals: 1 }, p, 0)).toBe("Idle");
    expect(deriveState({ ...NO_SIGNALS, proposals: 1, stream: "waiting" }, p, 0)).toBe("Thinking");
    expect(deriveState({ ...NO_SIGNALS, stream: "text" }, p, 0)).toBe("Writing");
    expect(deriveState({ ...NO_SIGNALS, stream: "text", error: true }, p, 0)).toBe("Error");
    expect(deriveState({ ...NO_SIGNALS, error: true }, onPoke(p, 0, rng), 10)).toBe("Poked");
    expect(deriveState({ ...NO_SIGNALS, error: true }, onPoke(p, 0, rng), POKE_MS)).toBe("Error");
  });
});

describe("Delivery", () => {
  it("plays once when a turn ends with more proposals than it began with, not when it ends in an error", () => {
    let p = initialPlayer(0, rng);
    p = tick({ ...NO_SIGNALS, stream: "waiting", proposals: 2 }, p, 1000, rng);
    p = tick({ ...NO_SIGNALS, stream: "text", proposals: 3 }, p, 2000, rng);
    expect(p.playing).toBeNull();
    p = tick({ ...NO_SIGNALS, proposals: 3 }, p, 3000, rng);
    expect(p.playing?.kind).toBe("reaction");
    p = run(p, { ...NO_SIGNALS, proposals: 3 }, 4000, 8000);
    expect(p.playing?.kind).toBe("reaction");
    p = tick({ ...NO_SIGNALS, proposals: 3 }, p, 9000, rng);
    expect(p.playing?.kind ?? null).not.toBe("reaction");
    // a turn that proposes nothing
    p = tick({ ...NO_SIGNALS, stream: "waiting", proposals: 3 }, p, 10000, rng);
    p = tick({ ...NO_SIGNALS, proposals: 3 }, p, 11000, rng);
    expect(p.playing?.kind ?? null).not.toBe("reaction");
    // a turn that proposes and fails
    p = tick({ ...NO_SIGNALS, stream: "waiting", proposals: 3 }, p, 12000, rng);
    p = tick({ ...NO_SIGNALS, error: true, proposals: 5 }, p, 13000, rng);
    expect(p.playing?.kind ?? null).not.toBe("reaction");
  });
});

describe("the ladder", () => {
  it("goes down one rung at a time, through the transitions, and falls asleep at the bottom", () => {
    let p = initialPlayer(0, rng);
    const seen: string[] = [];
    for (let t = 0; t <= minutes(20); t += 1000) {
      p = tick(NO_SIGNALS, p, t, rng);
      const b = p.ladder.asleep ? "asleep" : p.playing?.kind === "transition" ? `${p.playing.transition.name}` : bodyOf(p);
      if (seen.at(-1) !== b) seen.push(b);
    }
    expect(seen).toEqual(["front", "Turn, crouch", "profile", "Lie down", "lying", "asleep"]);
    expect(deriveState(NO_SIGNALS, p, minutes(20))).toBe("Asleep");
  });

  it("sometimes naps sitting in profile instead of lying down, and goes down again after waking", () => {
    // rng 0.1 < NAP_CHANCE: the first choice in profile is a nap
    const napRng = () => 0.1;
    let p = initialPlayer(0, napRng);
    const seen: string[] = [];
    for (let t = 0; t <= minutes(12); t += 1000) {
      p = tick(NO_SIGNALS, p, t, napRng);
      const b = p.ladder.asleep ? `asleep/${bodyOf(p)}` : p.playing?.kind === "transition" ? p.playing.transition.name : bodyOf(p);
      if (seen.at(-1) !== b) seen.push(b);
    }
    expect(seen).toEqual(["front", "Turn, crouch", "profile", "asleep/profile"]);
    p = tick({ ...NO_SIGNALS, typing: true }, p, minutes(12) + 1000, napRng);
    expect(p.ladder.asleep).toBe(false);
    expect(Number.isFinite(p.ladder.downAt)).toBe(true);
  });

  it("wakes on input and climbs back one rung per tic", () => {
    let p = initialPlayer(0, rng);
    p = run(p, NO_SIGNALS, 0, minutes(18));
    expect(p.ladder.asleep).toBe(true);
    const t0 = minutes(18) + 1000;
    p = tick({ ...NO_SIGNALS, typing: true }, p, t0, rng);
    expect(deriveState({ ...NO_SIGNALS, typing: true }, p, t0)).toBe("Wake");
    expect(deriveState({ ...NO_SIGNALS, typing: true }, p, t0 + 600)).toBe("Listening");
    expect(p.ladder.asleep).toBe(false);
    expect(bodyOf(p)).toBe("lying");
    p = run(p, NO_SIGNALS, t0 + 1000, t0 + 12_000);
    expect(bodyOf(p)).toBe("profile");
    expect(p.ladder.wantsUp).toBe(true);
    p = run(p, NO_SIGNALS, t0 + 12_000, t0 + 45_000);
    expect(bodyOf(p)).toBe("front");
    expect(p.ladder.wantsUp).toBe(false);
  });

  it("never moves the body while a state is on", () => {
    let p = initialPlayer(0, rng);
    p = run(p, { ...NO_SIGNALS, stream: "text" }, 0, minutes(20));
    expect(bodyOf(p)).toBe("front");
    expect(p.playing).toBeNull();
  });
});

describe("the tics", () => {
  it("fire in Idle, for the current body, never the same twice in a row", () => {
    let p = initialPlayer(0, rng);
    const seen: string[] = [];
    for (let t = 0; t < minutes(3); t += 1000) {
      p = tick(NO_SIGNALS, p, t, rng);
      if (p.playing?.kind === "tic" && seen.at(-1) !== `${p.playing.tic.name}@${p.playing.until}`) seen.push(`${p.playing.tic.name}@${p.playing.until}`);
    }
    expect(seen.length).toBeGreaterThan(3);
    const names = seen.map((s) => s.split("@")[0]);
    for (let i = 1; i < names.length; i++) expect(names[i]).not.toBe(names[i - 1]);
  });
});
