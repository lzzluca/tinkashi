-- Pitch 35: the Objectives field goes; what a book is for is written in its
-- instructions. Not additive: the column's text is lost, asked for by the owner
-- on 2026-12-06 (issue #347), who had written none on the public instance.
ALTER TABLE "novel_meta" DROP COLUMN "objectives";