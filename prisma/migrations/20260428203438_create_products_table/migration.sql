/*
  Warnings:

  - You are about to drop the column `calories_per_100g` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `carbs_per_100g` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `created_by` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `fat_per_100g` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `is_verified` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `protein_per_100g` on the `products` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[usda_food_id]` on the table `products` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `calories` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `carbs` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fats` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name_en` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name_uk` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `proteins` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `products` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_created_by_fkey";

-- DropIndex
DROP INDEX "idx_products_name";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "calories_per_100g",
DROP COLUMN "carbs_per_100g",
DROP COLUMN "created_by",
DROP COLUMN "fat_per_100g",
DROP COLUMN "is_verified",
DROP COLUMN "name",
DROP COLUMN "protein_per_100g",
ADD COLUMN     "calories" DECIMAL(8,2) NOT NULL,
ADD COLUMN     "carbs" DECIMAL(8,2) NOT NULL,
ADD COLUMN     "fats" DECIMAL(8,2) NOT NULL,
ADD COLUMN     "fiber" DECIMAL(8,2),
ADD COLUMN     "name_en" VARCHAR(255) NOT NULL,
ADD COLUMN     "name_uk" VARCHAR(255) NOT NULL,
ADD COLUMN     "proteins" DECIMAL(8,2) NOT NULL,
ADD COLUMN     "source" VARCHAR(50),
ADD COLUMN     "updated_at" TIMESTAMP(6) NOT NULL,
ADD COLUMN     "usda_food_id" INTEGER,
ADD COLUMN     "user_id" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "products_usda_food_id_key" ON "products"("usda_food_id");

-- CreateIndex
CREATE INDEX "products_name_uk_idx" ON "products"("name_uk");

-- CreateIndex
CREATE INDEX "products_name_en_idx" ON "products"("name_en");

-- CreateIndex
CREATE INDEX "products_user_id_idx" ON "products"("user_id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
