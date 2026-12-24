ALTER TABLE "novel_meta" ADD COLUMN "instructions" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "instructions" text DEFAULT '' NOT NULL;