import type { DragEvent } from "react";

/**
 * What makes a card of a list the user puts in order by hand draggable: dropped
 * on another card it takes its place, and `reorder` is handed every id in the new order.
 */
export const dragOrderProps = (id: string, ids: string[], reorder: (ids: string[]) => void) => ({
  draggable: true,
  onDragStart: (e: DragEvent) => {
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  },
  onDragOver: (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  },
  onDrop: (e: DragEvent) => {
    e.preventDefault();
    const dragged = e.dataTransfer.getData("text/plain");
    const from = ids.indexOf(dragged);
    const to = ids.indexOf(id);
    if (from === -1 || to === -1 || from === to) return;
    const next = ids.filter((other) => other !== dragged);
    next.splice(to, 0, dragged);
    reorder(next);
  },
});

export type DragOrderProps = ReturnType<typeof dragOrderProps>;
