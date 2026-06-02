-- Create the new DealStage table
CREATE TABLE "DealStage" (
  "id" SERIAL NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "position" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DealStage_pkey" PRIMARY KEY ("id")
);

-- Seed the 5 default stages
INSERT INTO "DealStage" ("name", "category", "position", "updatedAt") VALUES
  ('Lead',          'OPEN', 0, NOW()),
  ('Contacted',     'OPEN', 1, NOW()),
  ('Proposal Sent', 'OPEN', 2, NOW()),
  ('Won',           'WON',  3, NOW()),
  ('Lost',          'LOST', 4, NOW());

-- Add stageId column as nullable first (so existing rows don't fail)
ALTER TABLE "Deal" ADD COLUMN "stageId" INTEGER;

-- Map existing stage enum values to the new DealStage IDs
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Lead')          WHERE "stage" = 'LEAD';
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Contacted')     WHERE "stage" = 'CONTACTED';
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Proposal Sent') WHERE "stage" = 'PROPOSAL_SENT';
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Won')           WHERE "stage" = 'WON';
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Lost')          WHERE "stage" = 'LOST';

-- Fallback: any unmatched deal goes to Lead
UPDATE "Deal" SET "stageId" = (SELECT id FROM "DealStage" WHERE "name" = 'Lead') WHERE "stageId" IS NULL;

-- Now make it NOT NULL
ALTER TABLE "Deal" ALTER COLUMN "stageId" SET NOT NULL;

-- Add foreign key
ALTER TABLE "Deal" ADD CONSTRAINT "Deal_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "DealStage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Drop the old stage enum column
ALTER TABLE "Deal" DROP COLUMN "stage";

-- Drop the old Stage enum type
DROP TYPE IF EXISTS "Stage";
