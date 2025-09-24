-- CreateEnum
CREATE TYPE "public"."AtmStatus" AS ENUM ('ACTIVE', 'MAINTENANCE', 'OUT_OF_ORDER', 'INACTIVE');

-- CreateTable
CREATE TABLE "public"."provinces" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provinces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."communes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "province_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "communes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."atms" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "status" "public"."AtmStatus" NOT NULL DEFAULT 'ACTIVE',
    "model" TEXT,
    "serial_number" TEXT,
    "install_date" TIMESTAMP(3),
    "last_maintenance" TIMESTAMP(3),
    "operator_id" TEXT NOT NULL,
    "commune_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "atms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "provinces_name_key" ON "public"."provinces"("name");

-- CreateIndex
CREATE UNIQUE INDEX "provinces_code_key" ON "public"."provinces"("code");

-- CreateIndex
CREATE UNIQUE INDEX "communes_code_key" ON "public"."communes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "communes_name_province_id_key" ON "public"."communes"("name", "province_id");

-- CreateIndex
CREATE UNIQUE INDEX "atms_serial_number_key" ON "public"."atms"("serial_number");

-- AddForeignKey
ALTER TABLE "public"."communes" ADD CONSTRAINT "communes_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "public"."provinces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."atms" ADD CONSTRAINT "atms_operator_id_fkey" FOREIGN KEY ("operator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."atms" ADD CONSTRAINT "atms_commune_id_fkey" FOREIGN KEY ("commune_id") REFERENCES "public"."communes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
