CREATE TYPE "public"."llm_role" AS ENUM('chat', 'writer', 'reviewer', 'summary');--> statement-breakpoint
CREATE TABLE "llm_call" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"book_id" uuid NOT NULL,
	"turn_id" uuid NOT NULL,
	"role" "llm_role" NOT NULL,
	"provider" text NOT NULL,
	"model" text NOT NULL,
	"system" text NOT NULL,
	"messages" jsonb NOT NULL,
	"response_text" text NOT NULL,
	"tool_calls" jsonb NOT NULL,
	"input_tokens" integer,
	"output_tokens" integer,
	"duration_ms" integer NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "llm_call" ADD CONSTRAINT "llm_call_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "llm_call" ADD CONSTRAINT "llm_call_book_id_book_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."book"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "llm_call_turn_id_idx" ON "llm_call" USING btree ("turn_id");--> statement-breakpoint
CREATE INDEX "llm_call_created_at_idx" ON "llm_call" USING btree ("created_at");