export type TerrainType = 'grass' | 'water' | 'desert' | 'mountain' | 'forest' | 'ice' | 'volcanic' | 'jungle' | 'coral' | 'tundra';

export type WorldId = 'grasslands' | 'ocean' | 'arctic' | 'jungle' | 'volcanic';

export type BuildingId =
  | 'tree_nursery' | 'solar_farm' | 'wind_turbine' | 'organic_farm'
  | 'water_purifier' | 'recycling_center' | 'community_garden' | 'wildlife_reserve'
  | 'electric_bus' | 'research_lab' | 'bee_sanctuary' | 'botanical_garden' | 'carbon_capture'
  | 'coral_farm' | 'tidal_generator' | 'ocean_cleanup' | 'kelp_forest'
  | 'geothermal_plant' | 'ice_research' | 'arctic_reserve' | 'snow_collector'
  | 'canopy_tower' | 'medicinal_garden' | 'rainforest_preserve' | 'waterfall_gen'
  | 'magma_forge' | 'obsidian_lab' | 'volcanic_greenhouse' | 'crystal_cave';

export interface BuildingDef {
  id: BuildingId;
  name: string;
  emoji: string;
  description: string;
  baseCost: { leaves: number; energy: number; research: number };
  production: { leaves: number; energy: number; research: number };
  upkeep: number;
  effects: { co2: number; biodiversity: number; airQuality: number; waterPurity: number; happiness: number };
  unlockLevel: number;
  allowedTerrain: TerrainType[];
  worldExclusive?: WorldId;
  adjacencyBonus?: { targetBuilding: BuildingId; bonusMultiplier: number; description: string };
}

export interface PlacedBuilding {
  buildingId: BuildingId;
  level: number;
  placedAt: number;
}

export interface Tile {
  terrain: TerrainType;
  building: PlacedBuilding | null;
}

export interface WorldDef {
  id: WorldId;
  name: string;
  emoji: string;
  description: string;
  unlockLevel: number;
  terrainWeights: { type: TerrainType; weight: number }[];
  color: string;
}

export interface Resources { leaves: number; energy: number; research: number; ecoScore: number }
export interface Metrics { co2Level: number; biodiversity: number; airQuality: number; waterPurity: number; happiness: number }

export interface Achievement {
  id: string; name: string; description: string; emoji: string;
  check: (state: GameStateData) => boolean;
}

export interface EcoEvent {
  id: string; name: string; emoji: string; description: string; duration: number;
  effects: Partial<{ productionMultiplier: number; co2Change: number; biodiversityChange: number; leavesBonus: number; destroyRandomBuilding: boolean }>;
}

export interface ActiveEvent { event: EcoEvent; startTime: number; endTime: number }

export interface Upgrade {
  id: string; name: string; emoji: string; description: string;
  cost: { leaves: number; energy: number; research: number };
  effect: string; unlockLevel: number; maxLevel: number;
}

export interface PurchasedUpgrade { upgradeId: string; level: number }
export interface FloatingText { id: string; text: string; x: number; y: number; color: string; createdAt: number }

export interface QuizQuestion {
  id: string; question: string; options: string[]; correctIndex: number;
  explanation: string; difficulty: 'easy' | 'medium' | 'hard';
}

export interface DailyChallenge {
  id: string; title: string; description: string; emoji: string;
  target: number; stat: string;
  reward: { leaves: number; energy: number; research: number };
}

export interface GameStateData {
  worlds: Record<WorldId, Tile[][]>;
  currentWorld: WorldId;
  resources: Resources;
  metrics: Metrics;
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalBuildingsPlaced: number;
  buildingCounts: Record<string, number>;
  unlockedAchievements: string[];
  purchasedUpgrades: PurchasedUpgrade[];
  activeEvents: ActiveEvent[];
  selectedBuilding: BuildingId | null;
  selectedTile: { row: number; col: number } | null;
  floatingTexts: FloatingText[];
  tickCount: number;
  totalLeavesEarned: number;
  totalEnergyEarned: number;
  totalResearchEarned: number;
  prestigeLevel: number;
  prestigeMultiplier: number;
  lastSaveTime: number;
  showTutorial: boolean;
  tutorialStep: number;
  quizStreak: number;
  totalQuizCorrect: number;
  totalQuizAnswered: number;
  lastQuizTime: number;
  dailyChallengesCompleted: string[];
  dailyChallengeDate: string;
  userId: string | null;
  username: string | null;
  sessionBuildingsPlaced: number;
  sessionTreesPlaced: number;
  sessionUpgradesBought: number;
  sessionQuizCorrect: number;
  sessionMinigamesPlayed: number;
  gridSize: number;
  unlockedWorlds: string[];
  showWorldSelection: boolean;
  miniGameCooldowns: Record<string, number>;
}
