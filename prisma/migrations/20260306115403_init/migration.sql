-- CreateTable
CREATE TABLE "LeaderboardEntry" (
    "id" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "ecoScore" DOUBLE PRECISION NOT NULL,
    "level" INTEGER NOT NULL,
    "biodiversity" DOUBLE PRECISION NOT NULL,
    "co2Level" DOUBLE PRECISION NOT NULL,
    "airQuality" DOUBLE PRECISION NOT NULL,
    "waterPurity" DOUBLE PRECISION NOT NULL,
    "happiness" DOUBLE PRECISION NOT NULL,
    "totalBuildings" INTEGER NOT NULL,
    "prestigeLevel" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeaderboardEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GameSave" (
    "id" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "gameState" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GameSave_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeaderboardEntry_ecoScore_idx" ON "LeaderboardEntry"("ecoScore" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "GameSave_playerName_key" ON "GameSave"("playerName");
