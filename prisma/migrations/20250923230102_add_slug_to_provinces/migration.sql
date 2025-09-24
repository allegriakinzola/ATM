/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `provinces` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `provinces` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."provinces" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "provinces_slug_key" ON "public"."provinces"("slug");
