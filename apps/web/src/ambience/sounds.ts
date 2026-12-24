/** Which loops are heard for a wallpaper in a season (issue #248). The loops are cut from recordings the owner chose (docs/proposals-design-docs/28-vibe.md, "Sounds: sources and files").
 *  `sounds/boat.m4a` and `sounds/rope.m4a`, the Harbour's first two loops, are kept at the owner's word and are no longer played. */
import autumn from "./sounds/autumn.m4a";
import birds from "./sounds/birds.m4a";
import fireplace from "./sounds/fireplace.m4a";
import gulls from "./sounds/gulls.m4a";
import harbour from "./sounds/harbour.m4a";
import xmas from "./sounds/xmas.m4a";
import type { Season } from "./season";
import type { Wallpaper } from "./store";

const ROOM: Record<Season, readonly string[]> = { spring: [birds], summer: [gulls, birds], autumn: [autumn], winter: [fireplace] };

/** The files to play together, each in a loop. */
export function soundsFor(wallpaper: Wallpaper, season: Season): readonly string[] {
  if (wallpaper === "room") return ROOM[season];
  if (wallpaper === "harbour") return season === "summer" ? [harbour, gulls] : [harbour];
  if (wallpaper === "xmas") return [xmas];
  return [];
}
