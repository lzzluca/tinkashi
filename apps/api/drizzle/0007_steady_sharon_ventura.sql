-- Scenes now hold a single user-written text: keep the summaries that would
-- otherwise be lost, then drop the column.
UPDATE "scene" SET "content" = "summary" WHERE "content" = '' AND "summary" <> '';--> statement-breakpoint
ALTER TABLE "scene" DROP COLUMN "summary";
