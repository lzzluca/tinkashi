-- A chapter becomes a row; a scene holds its chapter and its place in it.
-- DESTRUCTIVE: narrative_order, chapter_kind and chapter_title are dropped at
-- the end, after the rows are read into the new columns. The owner's explicit
-- exception to the additive rule (issue #23, 2026-11-28). The statements are
-- drizzle-kit's; the backfill between the adds and the drops is by hand, and
-- so is order_in_chapter being added nullable and made NOT NULL after it.
CREATE TABLE "chapter" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"kind" "chapter_kind" DEFAULT 'chapter' NOT NULL,
	"title" text,
	"order_index" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "chapter_id" uuid;--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "order_in_chapter" integer;--> statement-breakpoint
-- One chapter per heading, in the order the headings come in the book.
INSERT INTO "chapter" ("id", "book_id", "kind", "title", "order_index")
SELECT gen_random_uuid(), "book_id", "chapter_kind", "chapter_title",
       row_number() OVER (PARTITION BY "book_id" ORDER BY "narrative_order") - 1
FROM "scene"
WHERE "chapter_kind" IS NOT NULL;--> statement-breakpoint
-- A scene is in the chapter of the last heading at or before it (`run`, -1
-- before the first heading: no chapter), at its place among that run's scenes.
WITH "runs" AS (
	SELECT "id", "book_id", "narrative_order",
	       count("chapter_kind") OVER (PARTITION BY "book_id" ORDER BY "narrative_order") - 1 AS "run"
	FROM "scene"
), "places" AS (
	SELECT "id", "book_id", "run",
	       row_number() OVER (PARTITION BY "book_id", "run" ORDER BY "narrative_order") - 1 AS "place"
	FROM "runs"
)
UPDATE "scene" AS s
SET "chapter_id" = c."id", "order_in_chapter" = p."place"
FROM "places" p
LEFT JOIN "chapter" c ON c."book_id" = p."book_id" AND c."order_index" = p."run"
WHERE s."id" = p."id";--> statement-breakpoint
ALTER TABLE "scene" ALTER COLUMN "order_in_chapter" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "chapter" ADD CONSTRAINT "chapter_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "chapter_book_order_idx" ON "chapter" USING btree ("book_id","order_index");--> statement-breakpoint
CREATE UNIQUE INDEX "chapter_id_book_idx" ON "chapter" USING btree ("id","book_id");--> statement-breakpoint
ALTER TABLE "scene" ADD CONSTRAINT "scene_chapter_id_book_id_chapter_id_book_id_fk" FOREIGN KEY ("chapter_id","book_id") REFERENCES "public"."chapter"("id","book_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "scene_chapter_order_idx" ON "scene" USING btree ("chapter_id","order_in_chapter") WHERE chapter_id is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "scene_loose_order_idx" ON "scene" USING btree ("book_id","order_in_chapter") WHERE chapter_id is null;--> statement-breakpoint
DROP INDEX "scene_book_narrative_idx";--> statement-breakpoint
ALTER TABLE "scene" DROP COLUMN "narrative_order";--> statement-breakpoint
ALTER TABLE "scene" DROP COLUMN "chapter_kind";--> statement-breakpoint
ALTER TABLE "scene" DROP COLUMN "chapter_title";
