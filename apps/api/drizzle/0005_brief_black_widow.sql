CREATE TABLE "note" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"order_index" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "chapter" CASCADE;--> statement-breakpoint
DROP TABLE "question" CASCADE;--> statement-breakpoint
ALTER TABLE "note" ADD CONSTRAINT "note_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "note_book_id_idx" ON "note" USING btree ("book_id");