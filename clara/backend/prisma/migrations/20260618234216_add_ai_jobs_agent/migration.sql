-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AgentActionType" ADD VALUE 'UPDATE_APPLICATION_STATUS';
ALTER TYPE "AgentActionType" ADD VALUE 'GENERATE_RESUME';
ALTER TYPE "AgentActionType" ADD VALUE 'CREATE_APPLICATION';
ALTER TYPE "AgentActionType" ADD VALUE 'NOTIFY_USER';

-- AlterEnum
ALTER TYPE "AgentRunStatus" ADD VALUE 'COMPLETED';

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "fitSummary" TEXT,
ADD COLUMN     "requirements" TEXT,
ADD COLUMN     "responsibilities" TEXT,
ADD COLUMN     "workplaceType" TEXT;
