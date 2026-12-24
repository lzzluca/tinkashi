CREATE TABLE "book" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapter" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"order_index" integer NOT NULL,
	"title" text,
	"text" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapter_beat_mapping" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"chapter_id" uuid NOT NULL,
	"processed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapter_beat_match" (
	"id" uuid PRIMARY KEY NOT NULL,
	"mapping_id" uuid NOT NULL,
	"beat_id" text NOT NULL,
	"confidence" real NOT NULL,
	"reasoning" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chapter_processing_status" (
	"book_id" uuid NOT NULL,
	"chapter_id" uuid NOT NULL,
	"blueprint_mapped_at" timestamp with time zone,
	"debug_checked_at" timestamp with time zone,
	CONSTRAINT "chapter_processing_status_book_id_chapter_id_pk" PRIMARY KEY("book_id","chapter_id")
);
--> statement-breakpoint
CREATE TABLE "entity" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"type" text NOT NULL,
	"type_label" text,
	"name" text NOT NULL,
	"aliases" text[] DEFAULT '{}' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_by" uuid NOT NULL,
	"last_edited_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "relation" (
	"id" uuid PRIMARY KEY NOT NULL,
	"book_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"predicate" text NOT NULL,
	"predicate_label" text,
	"object_id" uuid NOT NULL,
	"supersedes_relation_id" uuid,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text,
	"auth_provider" text DEFAULT 'email' NOT NULL,
	"external_provider_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "book" ADD CONSTRAINT "book_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter" ADD CONSTRAINT "chapter_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_beat_mapping" ADD CONSTRAINT "chapter_beat_mapping_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_beat_mapping" ADD CONSTRAINT "chapter_beat_mapping_chapter_id_chapter_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapter"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_beat_match" ADD CONSTRAINT "chapter_beat_match_mapping_id_chapter_beat_mapping_id_fk" FOREIGN KEY ("mapping_id") REFERENCES "public"."chapter_beat_mapping"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_processing_status" ADD CONSTRAINT "chapter_processing_status_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chapter_processing_status" ADD CONSTRAINT "chapter_processing_status_chapter_id_chapter_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."chapter"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity" ADD CONSTRAINT "entity_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity" ADD CONSTRAINT "entity_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity" ADD CONSTRAINT "entity_last_edited_by_user_id_fk" FOREIGN KEY ("last_edited_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relation" ADD CONSTRAINT "relation_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relation" ADD CONSTRAINT "relation_subject_id_entity_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relation" ADD CONSTRAINT "relation_object_id_entity_id_fk" FOREIGN KEY ("object_id") REFERENCES "public"."entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relation" ADD CONSTRAINT "relation_supersedes_relation_id_relation_id_fk" FOREIGN KEY ("supersedes_relation_id") REFERENCES "public"."relation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relation" ADD CONSTRAINT "relation_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "book_owner_id_idx" ON "book" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "chapter_book_id_idx" ON "chapter" USING btree ("book_id");--> statement-breakpoint
CREATE UNIQUE INDEX "chapter_book_order_idx" ON "chapter" USING btree ("book_id","order_index");--> statement-breakpoint
CREATE INDEX "chapter_beat_mapping_book_id_idx" ON "chapter_beat_mapping" USING btree ("book_id");--> statement-breakpoint
CREATE UNIQUE INDEX "chapter_beat_mapping_book_chapter_idx" ON "chapter_beat_mapping" USING btree ("book_id","chapter_id");--> statement-breakpoint
CREATE INDEX "chapter_beat_match_mapping_id_idx" ON "chapter_beat_match" USING btree ("mapping_id");--> statement-breakpoint
CREATE INDEX "entity_book_id_idx" ON "entity" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "relation_book_id_idx" ON "relation" USING btree ("book_id");--> statement-breakpoint
CREATE INDEX "relation_subject_id_idx" ON "relation" USING btree ("subject_id");--> statement-breakpoint
CREATE INDEX "relation_object_id_idx" ON "relation" USING btree ("object_id");