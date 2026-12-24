CREATE TABLE "trial" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"tokens_used" integer DEFAULT 0 NOT NULL,
	"ended" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "trial" ADD CONSTRAINT "trial_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- An account that already runs on a key of its own has no trial to come back to.
INSERT INTO "trial" ("user_id", "ended") SELECT "user_id", true FROM "model_settings";
