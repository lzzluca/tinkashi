import { asc, sql, type SQL } from "drizzle-orm";
import { chapter, scene } from "../../db/schema.js";

/**
 * What a query of scenes is ordered by to come back in narrative order:
 * `.orderBy(...byNarrativeOrder)`. The one place that says what that order
 * is: the loose scenes first (no chapter), then the chapters in order, the
 * scenes in order inside each. `inNarrativeOrder` (shared) is the same order
 * for rows already read.
 */
export const byNarrativeOrder: SQL[] = [
  sql`(select ${chapter.orderIndex} from ${chapter} where ${chapter.id} = ${scene.chapterId}) asc nulls first`,
  asc(scene.orderInChapter),
];
