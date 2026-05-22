import bcrypt from 'bcryptjs';
import { prisma } from './prisma';

export const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'P4$$w0rd!Iv4n!';

export function isAdmin(username: string): boolean {
  return username === ADMIN_USERNAME;
}

/**
 * Ensures the admin account exists in the database.
 * Called during login when username is 'admin' or during seed.
 */
export async function ensureAdminExists(): Promise<void> {
  const existing = await prisma.user.findUnique({ where: { username: ADMIN_USERNAME } });
  if (existing) return;

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.user.create({
    data: {
      username: ADMIN_USERNAME,
      passwordHash,
      bio: 'System Administrator',
      ecoScore: 0,
      level: 99,
    },
  });
}

/**
 * Maxed-out admin game state with all worlds, structures, and resources unlocked.
 */
export function getAdminGameState() {
  return {
    level: 99,
    resources: { leaves: 999999, energy: 999999, research: 999999, ecoScore: 999999 },
    metrics: { co2Level: 0, biodiversity: 100, airQuality: 100, waterPurity: 100, happiness: 100 },
    xp: 0,
    xpToNextLevel: 99999,
    totalBuildingsPlaced: 0,
    buildingCounts: {},
    unlockedAchievements: [],
    purchasedUpgrades: [],
    activeEvents: [],
    selectedBuilding: null,
    selectedTile: null,
    floatingTexts: [],
    tickCount: 0,
    totalLeavesEarned: 999999,
    totalEnergyEarned: 999999,
    totalResearchEarned: 999999,
    prestigeLevel: 10,
    prestigeMultiplier: 5,
    lastSaveTime: Date.now(),
    showTutorial: false,
    tutorialStep: 99,
    quizStreak: 0,
    totalQuizCorrect: 0,
    totalQuizAnswered: 0,
    lastQuizTime: 0,
    dailyChallengesCompleted: [],
    dailyChallengeDate: '',
    userId: null,
    username: ADMIN_USERNAME,
    sessionBuildingsPlaced: 0,
    sessionTreesPlaced: 0,
    sessionUpgradesBought: 0,
    sessionQuizCorrect: 0,
    sessionMinigamesPlayed: 0,
    showWorldSelection: false,
    gridSize: 12,
    miniGameCooldowns: { recycling: 0, pollution: 0, quiz: 0 },
  };
}
