-- Category tree: parent groups (Topwear, Bottomwear, Footwear) with subcategories.

-- AlterTable: slug starts nullable so existing rows can be backfilled.
ALTER TABLE "Category" ADD COLUMN "parentId" TEXT,
ADD COLUMN "slug" TEXT;

-- Backfill slugs from names: "T-Shirts" -> "t-shirts".
UPDATE "Category"
SET "slug" = trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'));

ALTER TABLE "Category" ALTER COLUMN "slug" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
