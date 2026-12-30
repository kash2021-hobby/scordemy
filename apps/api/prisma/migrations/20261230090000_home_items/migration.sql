-- CreateEnum
CREATE TYPE "HomeItemKind" AS ENUM ('promo', 'trending');

-- CreateTable
CREATE TABLE "home_items" (
    "id" UUID NOT NULL,
    "kind" "HomeItemKind" NOT NULL,
    "title" TEXT NOT NULL,
    "title_as" TEXT,
    "sub" TEXT,
    "kicker" TEXT,
    "badge" TEXT,
    "meta" TEXT,
    "theme" TEXT NOT NULL DEFAULT 'blue',
    "link" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "live" BOOLEAN NOT NULL DEFAULT false,
    "starts_at" TIMESTAMPTZ(3),
    "ends_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "home_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "home_items_kind_position_idx" ON "home_items"("kind", "position");
