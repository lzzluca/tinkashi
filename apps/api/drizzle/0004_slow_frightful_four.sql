CREATE TYPE "public"."scene_category" AS ENUM('plot_twist', 'character_intro', 'clue', 'climax', 'resolution', 'exposition', 'rising_action', 'falling_action', 'flashback', 'foreshadowing', 'other');--> statement-breakpoint
CREATE TABLE "character" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"order_index" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "novel_meta" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"plot" text DEFAULT '' NOT NULL,
	"objectives" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "novel_meta_book_id_unique" UNIQUE("book_id")
);
--> statement-breakpoint
CREATE TABLE "question" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"question_text" text NOT NULL,
	"answer" text DEFAULT '' NOT NULL,
	"resolved" boolean DEFAULT false NOT NULL,
	"order_index" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scene" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"category" "scene_category" DEFAULT 'other' NOT NULL,
	"narrative_order" integer NOT NULL,
	"chronological_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "character" ADD CONSTRAINT "character_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "novel_meta" ADD CONSTRAINT "novel_meta_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question" ADD CONSTRAINT "question_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene" ADD CONSTRAINT "scene_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "character_book_id_idx" ON "character" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "novel_meta_book_id_idx" ON "novel_meta" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "question_book_id_idx" ON "question" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "scene_book_id_idx" ON "scene" USING btree ("book_id");--> statement-breakpoint
CREATE UNIQUE INDEX "scene_book_narrative_idx" ON "scene" USING btree ("book_id","narrative_order");