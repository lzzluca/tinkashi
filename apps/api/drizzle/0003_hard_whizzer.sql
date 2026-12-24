DROP TABLE "chapter_beat_mapping" CASCADE;--> statement-breakpoint
DROP TABLE "chapter_beat_match" CASCADE;--> statement-breakpoint
DROP TABLE "entity" CASCADE;--> statement-breakpoint
DROP TABLE "relation" CASCADE;--> statement-breakpoint
ALTER TABLE "chapter" DROP COLUMN "summary";--> statement-breakpoint
ALTER TABLE "chapter" DROP COLUMN "summary_generated_at";