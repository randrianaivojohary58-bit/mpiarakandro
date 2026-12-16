-- CreateEnum
CREATE TYPE "ProspectStatus" AS ENUM ('NEW', 'CONTACTED', 'IN_PROGRESS', 'CONVERTED', 'LOST', 'ARCHIVED');

-- CreateTable
CREATE TABLE "prospects" (
    "id" UUID NOT NULL,
    "teamId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "ownerMailingId" UUID,
    "firstContactById" UUID,
    "displayName" TEXT NOT NULL,
    "externalId" TEXT,
    "platform" TEXT,
    "country" TEXT,
    "language" TEXT,
    "notes" TEXT,
    "status" "ProspectStatus" NOT NULL DEFAULT 'NEW',
    "firstContactAt" TIMESTAMPTZ(3),
    "lastActivityAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prospects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prospect_transfers" (
    "id" UUID NOT NULL,
    "prospectId" UUID NOT NULL,
    "fromUserId" UUID NOT NULL,
    "toUserId" UUID NOT NULL,
    "transferredById" UUID NOT NULL,
    "reason" TEXT,
    "transferredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prospect_transfers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "prospects_teamId_status_idx" ON "prospects"("teamId", "status");

-- CreateIndex
CREATE INDEX "prospects_ownerMailingId_status_idx" ON "prospects"("ownerMailingId", "status");

-- CreateIndex
CREATE INDEX "prospects_createdById_idx" ON "prospects"("createdById");

-- CreateIndex
CREATE INDEX "prospects_firstContactAt_idx" ON "prospects"("firstContactAt");

-- CreateIndex
CREATE INDEX "prospect_transfers_prospectId_transferredAt_idx" ON "prospect_transfers"("prospectId", "transferredAt");

-- CreateIndex
CREATE INDEX "prospect_transfers_fromUserId_idx" ON "prospect_transfers"("fromUserId");

-- CreateIndex
CREATE INDEX "prospect_transfers_toUserId_idx" ON "prospect_transfers"("toUserId");

-- AddForeignKey
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_ownerMailingId_fkey" FOREIGN KEY ("ownerMailingId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_firstContactById_fkey" FOREIGN KEY ("firstContactById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospect_transfers" ADD CONSTRAINT "prospect_transfers_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "prospects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospect_transfers" ADD CONSTRAINT "prospect_transfers_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospect_transfers" ADD CONSTRAINT "prospect_transfers_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prospect_transfers" ADD CONSTRAINT "prospect_transfers_transferredById_fkey" FOREIGN KEY ("transferredById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
