/** The room behind everything: a fixed layer no one can click or tab into, hidden from screen readers. */
import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { seasonShown, useAmbienceStore, wallpaperShown, type Wallpaper } from "./store";
import type { Season } from "./season";

/** A wallpaper's scenes, each loaded when it is the one on screen. */
type Scenes = Record<Season, LazyExoticComponent<ComponentType>>;
const SCENES: Record<Exclude<Wallpaper, "none" | "xmas">, Scenes> = {
  room: {
    spring: lazy(() => import("./room/Spring")),
    summer: lazy(() => import("./room/Summer")),
    autumn: lazy(() => import("./room/Autumn")),
    winter: lazy(() => import("./room/Winter")),
  },
  harbour: {
    spring: lazy(() => import("./harbour/Spring")),
    summer: lazy(() => import("./harbour/Summer")),
    autumn: lazy(() => import("./harbour/Autumn")),
    winter: lazy(() => import("./harbour/Winter")),
  },
};

const Xmas = lazy(() => import("./xmas/Xmas"));

/** The scene of the wallpaper and the season chosen, with nothing around it; nothing with None. */
export function WallpaperScene() {
  const wallpaper = useAmbienceStore(wallpaperShown);
  const season = useAmbienceStore(seasonShown);
  if (wallpaper === "none") return null;
  const Scene = wallpaper === "xmas" ? Xmas : SCENES[wallpaper][season];
  return (
    // while a scene loads, the layer's own canvas colour shows
    <Suspense fallback={null}>
      <Scene />
    </Suspense>
  );
}

export default function Backdrop() {
  const wallpaper = useAmbienceStore(wallpaperShown);
  // Under the preview the scene would be on the page twice, each copy animating: with hardware acceleration off,
  // Chrome flickers between the two when the pointer moves.
  const previewing = useAmbienceStore((s) => s.previewing);
  if (wallpaper === "none" || previewing) return null;
  return (
    <div className="room pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--canvas)]" aria-hidden="true" inert>
      <WallpaperScene />
    </div>
  );
}
