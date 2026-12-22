-- AlterTable
ALTER TABLE "timeline_items" ADD COLUMN "title" TEXT;
ALTER TABLE "timeline_items" ADD COLUMN "free_preview" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "timeline_items" ADD COLUMN "notify_students" BOOLEAN NOT NULL DEFAULT false;
