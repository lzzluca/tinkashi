-- A scene says whether it is an outline or prose (decided by the owner on
-- 2026-12-15). Additive. The scenes there are set as the app told them apart
-- until now: under 150 words an outline, 150 and over prose (isProse in
-- packages/shared/src/words.ts, which counts runs of non-space characters).
ALTER TABLE "scene" ADD COLUMN "outline" boolean DEFAULT true NOT NULL;--> statement-breakpoint
UPDATE "scene" SET "outline" = false
  WHERE (SELECT count(*) FROM regexp_matches("content", '\S+', 'g')) >= 150;
