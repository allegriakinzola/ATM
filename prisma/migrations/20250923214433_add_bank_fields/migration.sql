/*
  Warnings:

  - A unique constraint covering the columns `[bank_code]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[license_number]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "bank_address" TEXT,
ADD COLUMN     "bank_code" TEXT,
ADD COLUMN     "bank_email" TEXT,
ADD COLUMN     "bank_name" TEXT,
ADD COLUMN     "bank_phone" TEXT,
ADD COLUMN     "license_number" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_bank_code_key" ON "public"."users"("bank_code");

-- CreateIndex
CREATE UNIQUE INDEX "users_license_number_key" ON "public"."users"("license_number");
