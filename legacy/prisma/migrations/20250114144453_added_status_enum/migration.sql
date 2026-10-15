/*
  Warnings:

  - The `status` column on the `Budget` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "Status" AS ENUM ('Pending', 'Ongoing', 'Completed');

-- AlterTable
ALTER TABLE "Budget" DROP COLUMN "status",
ADD COLUMN     "status" "Status" NOT NULL DEFAULT 'Pending';
