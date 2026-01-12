-- AlterTable
ALTER TABLE "hierarchies" ADD COLUMN     "responsableServiceId" TEXT;

-- AlterTable
ALTER TABLE "user_profiles" ALTER COLUMN "telPrincipal" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "hierarchies" ADD CONSTRAINT "hierarchies_responsableServiceId_fkey" FOREIGN KEY ("responsableServiceId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
