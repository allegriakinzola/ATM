/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `atms` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `communes` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."atms" ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "public"."communes" ADD COLUMN     "slug" TEXT;

-- AlterTable
ALTER TABLE "public"."provinces" ALTER COLUMN "slug" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "atms_slug_key" ON "public"."atms"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "communes_slug_key" ON "public"."communes"("slug");
