CREATE TYPE "public"."scene_status" AS ENUM('proposed', 'accepted');--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "status" "scene_status" DEFAULT 'accepted' NOT NULL;--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "replaces" uuid;--> statement-breakpoint
ALTER TABLE "scene" ADD CONSTRAINT "scene_replaces_scene_id_fk" FOREIGN KEY ("replaces") REFERENCES "public"."scene"("id") ON DELETE cascade ON UPDATE no action;