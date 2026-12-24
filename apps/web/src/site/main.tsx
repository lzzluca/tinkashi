/** The site's home's script: Ink, the app's own figure, sitting on the word "cosy" of the headline, at rest (it
 *  breathes, blinks and moves its tail; under reduced motion ink.css stops all of it). While the pointer is on, or
 *  the focus in, a "Start writing" link, it shuts its eyes in a smile: the happy eyes of its drawing, a face the app
 *  itself has no state for. The page is whole without this script. */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Hands } from "../ink/clips";
import { Figure, FrontBody, Head } from "../ink/parts";

const INK_HEIGHT = 90;

/** The links that make Ink happy: the ones that open the app. */
const STARTS = 'a[href="https://app.tinkashi.com/"].primary';

function SittingInk() {
  const [happy, setHappy] = useState(false);
  useEffect(() => {
    const on = () => setHappy(true);
    const off = () => setHappy(false);
    const links = [...document.querySelectorAll<HTMLElement>(STARTS)];
    for (const link of links) {
      link.addEventListener("pointerenter", on);
      link.addEventListener("pointerleave", off);
      link.addEventListener("focus", on);
      link.addEventListener("blur", off);
    }
    return () => {
      for (const link of links) {
        link.removeEventListener("pointerenter", on);
        link.removeEventListener("pointerleave", off);
        link.removeEventListener("focus", on);
        link.removeEventListener("blur", off);
      }
    };
  }, []);
  return (
    <div className="ink-live" aria-hidden="true">
      <Figure label="Ink" width={(INK_HEIGHT * 140) / 100} height={INK_HEIGHT}>
        <FrontBody />
        <Head eyes={happy ? "happy" : "open"} />
        <Hands cls="breatheHands" />
      </Figure>
    </div>
  );
}

const perch = document.querySelector<HTMLElement>(".site-ink");
if (perch) createRoot(perch).render(<SittingInk />);
