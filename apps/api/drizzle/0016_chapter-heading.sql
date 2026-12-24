CREATE TYPE "public"."chapter_kind" AS ENUM('chapter', 'prologue', 'interlude', 'epilogue');--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "chapter_kind" "chapter_kind";--> statement-breakpoint
ALTER TABLE "scene" ADD COLUMN "chapter_title" text;