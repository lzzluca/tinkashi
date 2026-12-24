/** Ink as drawn right now: the body it is in, the face of the state, or the one-shot in progress. Pure rendering; the player decides. */
import type { CSSProperties } from "react";
import { renderCell, type Body, type InkState } from "./matrix";
import { Figure } from "./parts";
import type { Player } from "./player";

/** Wake's clip opens the eyes 1.8s in; the state lasts 0.5s, so start it there. */
const STATE_DELAY: Partial<Record<InkState, number>> = { Wake: 1.8 };

export function Ink({ body, state, playing, height = 104, offsetX = 0 }: { body: Body; state: InkState; playing: Player["playing"]; height?: number; offsetX?: number }) {
  let content;
  let delay = 0;
  let key: string;
  if (playing?.kind === "tic") {
    content = playing.tic.render();
    key = `tic:${playing.tic.name}:${playing.until}`;
  } else if (playing?.kind === "reaction") {
    content = playing.reaction.render(body);
    key = `reaction:${playing.reaction.name}:${playing.until}`;
  } else if (playing?.kind === "transition") {
    content = playing.transition.render();
    delay = playing.transition.delay;
    key = `transition:${playing.transition.name}:${playing.until}`;
  } else {
    content = renderCell(body, state);
    delay = STATE_DELAY[state] ?? 0;
    key = `${body}:${state}`;
  }
  const width = (height * 140) / 100;
  const style = { "--ink-delay": `-${delay}s` } as CSSProperties;
  return (
    <div key={key} className={delay ? "ink-live delayed" : "ink-live"} style={style} aria-hidden="true">
      <Figure label="Ink" width={width} height={height}>
        <g transform={`translate(${offsetX} 0)`}>{content}</g>
      </Figure>
    </div>
  );
}
