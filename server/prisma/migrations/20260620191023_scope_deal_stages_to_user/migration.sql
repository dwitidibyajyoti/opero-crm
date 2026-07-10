-- AlterTable
ALTER TABLE "DealStage" ADD COLUMN     "createdById" INTEGER;

-- AddForeignKey
ALTER TABLE "DealStage" ADD CONSTRAINT "DealStage_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
