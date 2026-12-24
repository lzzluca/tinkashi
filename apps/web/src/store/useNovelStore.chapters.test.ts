import { describe, expect, it } from "vitest";
import type { ChapterRow } from "@ink/shared";
import { chapterOrder, pointerSide } from "./useNovelStore";

const chapters = ["a", "b", "c", "d"].map((id) => ({ id }) as ChapterRow);

describe("where a dragged chapter lands", () => {
  it("reads the side off the half of the chapter the pointer is in, whatever the direction of the drag", () => {
    const box = { top: 200, height: 100 };
    expect(pointerSide(box, 200)).toBe("before");
    expect(pointerSide(box, 249)).toBe("before");
    expect(pointerSide(box, 250)).toBe("after");
    expect(pointerSide(box, 300)).toBe("after");
  });

  it("places the chapter before or after another: at either end of the book and between two, up or down", () => {
    expect(chapterOrder(chapters, "c", "a", "before")).toEqual(["c", "a", "b", "d"]);
    expect(chapterOrder(chapters, "a", "d", "after")).toEqual(["b", "c", "d", "a"]);
    expect(chapterOrder(chapters, "a", "c", "before")).toEqual(["b", "a", "c", "d"]);
    expect(chapterOrder(chapters, "d", "a", "after")).toEqual(["a", "d", "b", "c"]);
  });

  it("has nowhere to land in the two gaps around the chapter itself, on itself, or for an id that is no chapter", () => {
    expect(chapterOrder(chapters, "b", "a", "after")).toBeNull();
    expect(chapterOrder(chapters, "b", "c", "before")).toBeNull();
    expect(chapterOrder(chapters, "b", "b", "before")).toBeNull();
    expect(chapterOrder(chapters, "b", "b", "after")).toBeNull();
    expect(chapterOrder(chapters, "x", "a", "before")).toBeNull();
    expect(chapterOrder(chapters, "a", "x", "after")).toBeNull();
  });
});
