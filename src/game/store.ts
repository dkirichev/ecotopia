import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  GameStateData, BuildingId, PlacedBuilding, ActiveEvent, PurchasedUpgrade, WorldId, Tile,
} from './types';
import {
  BUILDINGS, GRID_SIZE, generateAllWorlds, generateWorldGrid, ACHIEVEMENTS, ECO_EVENTS, UPGRADES,
  EVENT_CHANCE, calculateXpForLevel, getBuildingCost, getBuildingUpgradeCost,
  BUILDING_COST_SCALE, GRID_EXPANSIONS, WORLD_ORDER,
} from './data';
import { ts, getStoredLanguage } from '@/lib/i18n';
import { bgGameData } from '@/lib/translations/game-bg';

/** Get translated game-data name (building, world, upgrade, event, achievement). */
function tName(type: 'buildings' | 'worlds' | 'upgrades' | 'events' | 'achievements', id: string, fallback: string): string {
  if (getStoredLanguage() === 'en') return fallback;
  return (bgGameData as unknown as Record<string, Record<string, Record<string, string>>>)[type]?.[id]?.name ?? fallback;
}

/** Get translated game-data description (events). */
function tDesc(type: 'events', id: string, fallback: string): string {
  if (getStoredLanguage() === 'en') return fallback;
  return (bgGameData as unknown as Record<string, Record<string, Record<string, string>>>)[type]?.[id]?.description ?? fallback;
}

/** Expand an existing world grid to 12×12, preserving placed buildings. */
function expandGridTo12(oldGrid: Tile[][], worldId: WorldId): Tile[][] {
  if (oldGrid.length >= 12) return oldGrid;
  const freshGrid = generateWorldGrid(worldId, 12);
  for (let r = 0; r < oldGrid.length; r++) {
    for (let c = 0; c < oldGrid[r].length; c++) {
      freshGrid[r][c] = { ...oldGrid[r][c] };
    }
  }
  return freshGrid;
}

function createInitialState(): GameStateData {
  return {
    worlds: generateAllWorlds(),
    currentWorld: 'grasslands',
    resources: { leaves: 50, energy: 0, research: 0, ecoScore: 0 },
    metrics: { co2Level: 85, biodiversity: 5, airQuality: 15, waterPurity: 20, happiness: 20 },
    level: 1, xp: 0, xpToNextLevel: calculateXpForLevel(1),
    totalBuildingsPlaced: 0, buildingCounts: {},
    unlockedAchievements: [], purchasedUpgrades: [],
    activeEvents: [], selectedBuilding: null, selectedTile: null,
    floatingTexts: [], tickCount: 0,
    totalLeavesEarned: 0, totalEnergyEarned: 0, totalResearchEarned: 0,
    prestigeLevel: 0, prestigeMultiplier: 1, lastSaveTime: Date.now(),
    showTutorial: false, tutorialStep: 0,
    quizStreak: 0, totalQuizCorrect: 0, totalQuizAnswered: 0, lastQuizTime: Date.now(),
    dailyChallengesCompleted: [], dailyChallengeDate: new Date().toISOString().slice(0, 10),
    userId: null, username: null,
    sessionBuildingsPlaced: 0, sessionTreesPlaced: 0, sessionUpgradesBought: 0,
    sessionQuizCorrect: 0, sessionMinigamesPlayed: 0,
    showWorldSelection: false,
    gridSize: GRID_SIZE,
    unlockedWorlds: [],
    miniGameCooldowns: { recycling: 0, pollution: 0, quiz: 0 },
  };
}

export interface Notification {
  id: string; message: string; emoji: string;
  type: 'achievement' | 'event' | 'level' | 'warning' | 'quiz' | 'challenge' | 'info';
  createdAt: number;
}

interface GameStore extends GameStateData {
  notifications: Notification[];
  selectBuilding: (id: BuildingId | null) => void;
  selectTile: (row: number, col: number) => void;
  clearSelectedTile: () => void;
  placeBuilding: (row: number, col: number) => void;
  removeBuilding: (row: number, col: number) => void;
  replaceBuilding: (row: number, col: number) => void;
  upgradeBuilding: (row: number, col: number) => void;
  expandGrid: () => void;
  switchWorld: (worldId: WorldId) => void;
  tick: () => void;
  purchaseUpgrade: (upgradeId: string) => void;
  prestige: () => void;
  dismissNotification: (id: string) => void;
  addFloatingText: (text: string, x: number, y: number, color: string) => void;
  dismissTutorial: () => void;
  advanceTutorial: () => void;
  resetGame: () => void;
  answerQuiz: (correct: boolean) => void;
  completeDailyChallenge: (challengeId: string, reward: { leaves: number; energy: number; research: number }) => void;
  setUser: (userId: string, username: string, serverGameState?: Record<string, unknown> | null) => void;
  logout: () => void;
  startTutorial: () => void;
  openWorldSelection: () => void;
  closeWorldSelection: () => void;
  grantReward: (leaves: number, energy: number, research: number) => void;
  setMiniGameCooldown: (gameId: string, timestamp: number) => void;
}

function getUpgradeLevel(upgrades: PurchasedUpgrade[], upgradeId: string): number {
  return upgrades.find((p) => p.upgradeId === upgradeId)?.level ?? 0;
}

function getCostScaleReduction(upgrades: PurchasedUpgrade[]): number {
  const level = getUpgradeLevel(upgrades, 'cost_reduction');
  return 1 - level * 0.03; // 3% per level
}

function getUpkeepReduction(upgrades: PurchasedUpgrade[]): number {
  const level = getUpgradeLevel(upgrades, 'upkeep_reduction');
  return 1 - level * 0.2;
}

function getProductionMultiplier(
  buildingId: BuildingId, upgrades: PurchasedUpgrade[],
  prestigeMultiplier: number, activeEvents: ActiveEvent[], buildingLevel: number
): number {
  let m = prestigeMultiplier;
  // Building level: each level adds 80% more
  m *= 1 + (buildingLevel - 1) * 0.8;
  // Building-specific upgrades
  const map: Record<string, string> = {
    tree_nursery: 'efficient_trees', solar_farm: 'solar_panels',
    wind_turbine: 'wind_tech', recycling_center: 'recycling_tech',
    water_purifier: 'water_tech', wildlife_reserve: 'biodiversity_research',
  };
  const specific = map[buildingId];
  if (specific) m *= 1 + getUpgradeLevel(upgrades, specific) * 0.4;
  // Global
  m *= 1 + getUpgradeLevel(upgrades, 'global_efficiency') * 0.2;
  // Events
  for (const ae of activeEvents) {
    if (ae.event.effects.productionMultiplier) m *= ae.event.effects.productionMultiplier;
  }
  return m;
}

function checkAdjacencyBonus(grid: GameStateData['worlds'][WorldId], row: number, col: number, buildingId: BuildingId): number {
  const building = BUILDINGS[buildingId];
  if (!building.adjacencyBonus) return 1;
  const neighbors = [[row-1,col],[row+1,col],[row,col-1],[row,col+1]];
  for (const [r,c] of neighbors) {
    if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) {
      if (grid[r][c].building?.buildingId === building.adjacencyBonus.targetBuilding) {
        return building.adjacencyBonus.bonusMultiplier;
      }
    }
  }
  return 1;
}

function addNotifs(state: GameStore, notifs: Notification[]): Notification[] {
  return notifs.length > 0 ? [...state.notifications, ...notifs] : state.notifications;
}

function processLevelUps(xp: number, level: number, xpToNext: number, notifs: Notification[]): { xp: number; level: number; xpToNextLevel: number } {
  while (xp >= xpToNext) {
    xp -= xpToNext;
    level++;
    xpToNext = calculateXpForLevel(level);
    notifs.push({ id: `level-${level}-${Date.now()}`, message: ts('notif.levelUp', { level }), emoji: '⭐', type: 'level', createdAt: Date.now() });
  }
  return { xp, level, xpToNextLevel: xpToNext };
}

function checkAchievements(state: GameStateData, current: string[], notifs: Notification[]): string[] {
  let achs = [...current];
  for (const a of ACHIEVEMENTS) {
    if (!achs.includes(a.id) && a.check(state)) {
      achs.push(a.id);
      notifs.push({ id: `ach-${a.id}-${Date.now()}`, message: ts('notif.achievement', { name: tName('achievements', a.id, a.name) }), emoji: a.emoji, type: 'achievement', createdAt: Date.now() });
    }
  }
  return achs;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      notifications: [],

      selectBuilding: (id) => set({ selectedBuilding: id, selectedTile: null }),
      selectTile: (row, col) => {
        const state = get();
        const grid = state.worlds[state.currentWorld];
        const tile = grid[row][col];
        if (tile.building) {
          set({ selectedTile: { row, col }, selectedBuilding: null });
        }
      },
      clearSelectedTile: () => set({ selectedTile: null }),

      switchWorld: (worldId) => set({ currentWorld: worldId, selectedBuilding: null, selectedTile: null }),

      placeBuilding: (row, col) => {
        const state = get();
        const { selectedBuilding, currentWorld, resources, buildingCounts } = state;
        if (!selectedBuilding) return;

        const building = BUILDINGS[selectedBuilding];
        const grid = state.worlds[currentWorld];
        const tile = grid[row][col];
        if (tile.building) return;
        if (!building.allowedTerrain.includes(tile.terrain)) return;
        if (building.unlockLevel > state.level) return;
        if (building.worldExclusive && building.worldExclusive !== currentWorld) return;

        const count = buildingCounts[selectedBuilding] || 0;
        const scaleReduction = getCostScaleReduction(state.purchasedUpgrades);
        const effectiveScale = 1 + (BUILDING_COST_SCALE - 1) * scaleReduction;
        const scaledCost = {
          leaves: Math.floor(building.baseCost.leaves * Math.pow(effectiveScale, count)),
          energy: Math.floor(building.baseCost.energy * Math.pow(effectiveScale, count)),
          research: Math.floor(building.baseCost.research * Math.pow(effectiveScale, count)),
        };

        if (resources.leaves < scaledCost.leaves || resources.energy < scaledCost.energy || resources.research < scaledCost.research) return;

        const newWorlds = { ...state.worlds };
        const newGrid = grid.map(r => r.map(t => ({ ...t })));
        newGrid[row][col] = { ...newGrid[row][col], building: { buildingId: selectedBuilding, level: 1, placedAt: Date.now() } };
        newWorlds[currentWorld] = newGrid;

        const newResources = {
          ...resources,
          leaves: resources.leaves - scaledCost.leaves,
          energy: resources.energy - scaledCost.energy,
          research: resources.research - scaledCost.research,
        };

        const newMetrics = { ...state.metrics };
        const eff = building.effects;
        newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level + eff.co2));
        newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity + eff.biodiversity));
        newMetrics.airQuality = Math.max(0, Math.min(100, newMetrics.airQuality + eff.airQuality));
        newMetrics.waterPurity = Math.max(0, Math.min(100, newMetrics.waterPurity + eff.waterPurity));
        newMetrics.happiness = Math.max(0, Math.min(100, newMetrics.happiness + eff.happiness));

        const notifs: Notification[] = [];
        const newCounts = { ...buildingCounts, [selectedBuilding]: count + 1 };
        let { xp, level, xpToNextLevel } = processLevelUps(state.xp + 15, state.level, state.xpToNextLevel, notifs);

        const newState: Partial<GameStore> = {
          worlds: newWorlds, resources: newResources, metrics: newMetrics,
          totalBuildingsPlaced: state.totalBuildingsPlaced + 1,
          buildingCounts: newCounts,
          xp, level, xpToNextLevel,
          sessionBuildingsPlaced: state.sessionBuildingsPlaced + 1,
          sessionTreesPlaced: state.sessionTreesPlaced + (selectedBuilding === 'tree_nursery' ? 1 : 0),
        };

        const tempState = { ...state, ...newState } as GameStateData;
        newState.unlockedAchievements = checkAchievements(tempState, state.unlockedAchievements, notifs);
        newState.notifications = addNotifs(state, notifs);
        set(newState);
      },

      removeBuilding: (row, col) => {
        const state = get();
        const grid = state.worlds[state.currentWorld];
        const tile = grid[row][col];
        if (!tile.building) return;

        const building = BUILDINGS[tile.building.buildingId];
        const newWorlds = { ...state.worlds };
        const newGrid = grid.map(r => r.map(t => ({ ...t })));
        newGrid[row][col] = { ...newGrid[row][col], building: null };
        newWorlds[state.currentWorld] = newGrid;

        const refund = {
          leaves: Math.floor(building.baseCost.leaves * 0.3),
          energy: Math.floor(building.baseCost.energy * 0.3),
        };

        const newMetrics = { ...state.metrics };
        const eff = building.effects;
        newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level - eff.co2));
        newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity - eff.biodiversity));
        newMetrics.airQuality = Math.max(0, Math.min(100, newMetrics.airQuality - eff.airQuality));
        newMetrics.waterPurity = Math.max(0, Math.min(100, newMetrics.waterPurity - eff.waterPurity));
        newMetrics.happiness = Math.max(0, Math.min(100, newMetrics.happiness - eff.happiness));

        set({
          worlds: newWorlds, metrics: newMetrics, selectedTile: null,
          resources: { ...state.resources, leaves: state.resources.leaves + refund.leaves, energy: state.resources.energy + refund.energy },
        });
      },

      replaceBuilding: (row, col) => {
        const state = get();
        const { selectedBuilding, currentWorld, resources, buildingCounts } = state;
        if (!selectedBuilding) return;

        const grid = state.worlds[currentWorld];
        const tile = grid[row][col];
        if (!tile.building) return;

        const oldBuilding = BUILDINGS[tile.building.buildingId];
        const newBuildingDef = BUILDINGS[selectedBuilding];
        if (!newBuildingDef) return;
        if (newBuildingDef.unlockLevel > state.level) return;
        if (newBuildingDef.worldExclusive && newBuildingDef.worldExclusive !== currentWorld) return;
        if (!newBuildingDef.allowedTerrain.includes(tile.terrain)) return;

        // 30% refund from old building
        const refund = {
          leaves: Math.floor(oldBuilding.baseCost.leaves * 0.3),
          energy: Math.floor(oldBuilding.baseCost.energy * 0.3),
          research: Math.floor(oldBuilding.baseCost.research * 0.3),
        };

        // Scaled cost for new building
        const oldBuildingId = tile.building.buildingId;
        const newCount = buildingCounts[selectedBuilding] || 0;
        const scaleReduction = getCostScaleReduction(state.purchasedUpgrades);
        const effectiveScale = 1 + (BUILDING_COST_SCALE - 1) * scaleReduction;
        const scaledCost = {
          leaves: Math.floor(newBuildingDef.baseCost.leaves * Math.pow(effectiveScale, newCount)),
          energy: Math.floor(newBuildingDef.baseCost.energy * Math.pow(effectiveScale, newCount)),
          research: Math.floor(newBuildingDef.baseCost.research * Math.pow(effectiveScale, newCount)),
        };

        // Check affordability after refund
        if (resources.leaves + refund.leaves < scaledCost.leaves ||
            resources.energy + refund.energy < scaledCost.energy ||
            resources.research + refund.research < scaledCost.research) return;

        // Update grid
        const newWorlds = { ...state.worlds };
        const newGrid = grid.map(r => r.map(t => ({ ...t })));
        newGrid[row][col] = { ...newGrid[row][col], building: { buildingId: selectedBuilding, level: 1, placedAt: Date.now() } };
        newWorlds[currentWorld] = newGrid;

        // Update resources
        const newResources = {
          ...resources,
          leaves: resources.leaves + refund.leaves - scaledCost.leaves,
          energy: resources.energy + refund.energy - scaledCost.energy,
          research: resources.research + refund.research - scaledCost.research,
        };

        // Update metrics: reverse old, apply new
        const newMetrics = { ...state.metrics };
        const oldEff = oldBuilding.effects;
        newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level - oldEff.co2));
        newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity - oldEff.biodiversity));
        newMetrics.airQuality = Math.max(0, Math.min(100, newMetrics.airQuality - oldEff.airQuality));
        newMetrics.waterPurity = Math.max(0, Math.min(100, newMetrics.waterPurity - oldEff.waterPurity));
        newMetrics.happiness = Math.max(0, Math.min(100, newMetrics.happiness - oldEff.happiness));
        const newEff = newBuildingDef.effects;
        newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level + newEff.co2));
        newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity + newEff.biodiversity));
        newMetrics.airQuality = Math.max(0, Math.min(100, newMetrics.airQuality + newEff.airQuality));
        newMetrics.waterPurity = Math.max(0, Math.min(100, newMetrics.waterPurity + newEff.waterPurity));
        newMetrics.happiness = Math.max(0, Math.min(100, newMetrics.happiness + newEff.happiness));

        // Update building counts
        const oldCount = buildingCounts[oldBuildingId] || 0;
        const newCounts = { ...buildingCounts, [oldBuildingId]: Math.max(0, oldCount - 1), [selectedBuilding]: newCount + 1 };

        const notifs: Notification[] = [{
          id: `replace-${Date.now()}`, message: ts('notif.replaced', { old: tName('buildings', oldBuildingId, oldBuilding.name), new: tName('buildings', selectedBuilding, newBuildingDef.name) }),
          emoji: newBuildingDef.emoji, type: 'achievement', createdAt: Date.now(),
        }];
        const { xp, level, xpToNextLevel } = processLevelUps(state.xp + 15, state.level, state.xpToNextLevel, notifs);

        const newState: Partial<GameStore> = {
          worlds: newWorlds, resources: newResources, metrics: newMetrics,
          buildingCounts: newCounts, xp, level, xpToNextLevel,
          selectedTile: null,
        };
        const tempState = { ...state, ...newState } as GameStateData;
        newState.unlockedAchievements = checkAchievements(tempState, state.unlockedAchievements, notifs);
        newState.notifications = addNotifs(state, notifs);
        set(newState);
      },

      expandGrid: () => {
        const state = get();
        const currentSize = state.gridSize;
        const nextExpansion = GRID_EXPANSIONS.find(e => e.size > currentSize);
        if (!nextExpansion) return;
        if (state.level < nextExpansion.level) return;
        const { cost } = nextExpansion;
        if (state.resources.leaves < cost.leaves || state.resources.energy < cost.energy || state.resources.research < cost.research) return;

        // Build new grids for all worlds, preserving buildings
        const newWorlds = { ...state.worlds };
        for (const wid of WORLD_ORDER) {
          const oldGrid = state.worlds[wid];
          const freshGrid = generateWorldGrid(wid, nextExpansion.size);
          // Copy old buildings into top-left corner
          for (let r = 0; r < oldGrid.length; r++) {
            for (let c = 0; c < oldGrid[r].length; c++) {
              freshGrid[r][c] = { ...oldGrid[r][c] };
            }
          }
          newWorlds[wid] = freshGrid;
        }

        const notifs: Notification[] = [{
          id: `grid-expand-${Date.now()}`, message: ts('notif.gridExpanded', { label: nextExpansion.label }),
          emoji: '📐', type: 'level', createdAt: Date.now(),
        }];

        set({
          worlds: newWorlds,
          gridSize: nextExpansion.size,
          resources: {
            ...state.resources,
            leaves: state.resources.leaves - cost.leaves,
            energy: state.resources.energy - cost.energy,
            research: state.resources.research - cost.research,
          },
          notifications: addNotifs(state, notifs),
        });
      },

      upgradeBuilding: (row, col) => {
        const state = get();
        const grid = state.worlds[state.currentWorld];
        const tile = grid[row][col];
        if (!tile.building || tile.building.level >= 5) return;

        const building = BUILDINGS[tile.building.buildingId];
        const cost = getBuildingUpgradeCost(building, tile.building.level);

        if (state.resources.leaves < cost.leaves || state.resources.energy < cost.energy || state.resources.research < cost.research) return;

        const newWorlds = { ...state.worlds };
        const newGrid = grid.map(r => r.map(t => ({ ...t })));
        newGrid[row][col] = {
          ...newGrid[row][col],
          building: { ...tile.building, level: tile.building.level + 1 },
        };
        newWorlds[state.currentWorld] = newGrid;

        const notifs: Notification[] = [];
        const { xp, level, xpToNextLevel } = processLevelUps(state.xp + 20, state.level, state.xpToNextLevel, notifs);

        // Upgrading also gives metric bonuses
        const eff = building.effects;
        const newMetrics = { ...state.metrics };
        newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level + eff.co2 * 0.3));
        newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity + eff.biodiversity * 0.3));
        newMetrics.airQuality = Math.max(0, Math.min(100, newMetrics.airQuality + eff.airQuality * 0.3));
        newMetrics.waterPurity = Math.max(0, Math.min(100, newMetrics.waterPurity + eff.waterPurity * 0.3));
        newMetrics.happiness = Math.max(0, Math.min(100, newMetrics.happiness + eff.happiness * 0.3));

        const newState: Partial<GameStore> = {
          worlds: newWorlds, metrics: newMetrics, xp, level, xpToNextLevel,
          resources: {
            ...state.resources,
            leaves: state.resources.leaves - cost.leaves,
            energy: state.resources.energy - cost.energy,
            research: state.resources.research - cost.research,
          },
          sessionUpgradesBought: state.sessionUpgradesBought + 1,
        };

        const tempState = { ...state, ...newState } as GameStateData;
        newState.unlockedAchievements = checkAchievements(tempState, state.unlockedAchievements, notifs);
        newState.notifications = addNotifs(state, notifs);
        set(newState);
      },

      tick: () => {
        const state = get();
        let leavesGain = 0, energyGain = 0, researchGain = 0;
        let totalUpkeep = 0;
        const upkeepReduction = getUpkeepReduction(state.purchasedUpgrades);

        // Production from ALL worlds
        for (const worldId of Object.keys(state.worlds) as WorldId[]) {
          const grid = state.worlds[worldId];
          for (let r = 0; r < grid.length; r++) {
            for (let c = 0; c < grid[r].length; c++) {
              const tile = grid[r][c];
              if (!tile.building) continue;
              const building = BUILDINGS[tile.building.buildingId];
              const m = getProductionMultiplier(tile.building.buildingId, state.purchasedUpgrades, state.prestigeMultiplier, state.activeEvents, tile.building.level);
              const adj = checkAdjacencyBonus(grid, r, c, tile.building.buildingId);
              leavesGain += building.production.leaves * m * adj;
              energyGain += building.production.energy * m * adj;
              researchGain += building.production.research * m * adj;
              totalUpkeep += building.upkeep * upkeepReduction;
            }
          }
        }

        // Deduct upkeep from energy
        energyGain -= totalUpkeep;

        // Eco score only gains when player has placed buildings
        const hasBuildings = state.totalBuildingsPlaced > 0;
        const ecoScoreGain = hasBuildings
          ? ((100 - state.metrics.co2Level) * 0.008 + state.metrics.biodiversity * 0.008 +
              state.metrics.airQuality * 0.008 + state.metrics.waterPurity * 0.008 +
              state.metrics.happiness * 0.008) *
            (1 + getUpgradeLevel(state.purchasedUpgrades, 'eco_awareness') * 0.15)
          : 0;

        const newResources = {
          leaves: state.resources.leaves + leavesGain,
          energy: Math.max(0, state.resources.energy + energyGain),
          research: state.resources.research + researchGain,
          ecoScore: state.resources.ecoScore + ecoScoreGain,
        };

        const notifs: Notification[] = [];
        let { xp, level, xpToNextLevel } = processLevelUps(state.xp + ecoScoreGain * 0.3, state.level, state.xpToNextLevel, notifs);

        // Events
        let newActiveEvents = state.activeEvents.filter(ae => Date.now() < ae.endTime);
        if (Math.random() < EVENT_CHANCE && newActiveEvents.length < 2) {
          const event = ECO_EVENTS[Math.floor(Math.random() * ECO_EVENTS.length)];
          newActiveEvents = [...newActiveEvents, { event, startTime: Date.now(), endTime: Date.now() + event.duration * 1000 }];
          notifs.push({ id: `event-${event.id}-${Date.now()}`, message: ts('notif.eventStarted', { name: tName('events', event.id, event.name), desc: tDesc('events', event.id, event.description) }), emoji: event.emoji, type: 'event', createdAt: Date.now() });
          if (event.effects.leavesBonus) newResources.leaves += event.effects.leavesBonus;
          if (event.effects.destroyRandomBuilding) {
            // Destroy a random tree in current world
            const grid = state.worlds[state.currentWorld];
            const trees: { r: number; c: number }[] = [];
            for (let r = 0; r < grid.length; r++)
              for (let c = 0; c < grid[r].length; c++)
                if (grid[r][c].building?.buildingId === 'tree_nursery') trees.push({ r, c });
            if (trees.length > 0) {
              const target = trees[Math.floor(Math.random() * trees.length)];
              const newWorlds = { ...state.worlds };
              const newGrid = grid.map(row => row.map(t => ({ ...t })));
              newGrid[target.r][target.c] = { ...newGrid[target.r][target.c], building: null };
              newWorlds[state.currentWorld] = newGrid;
              set({ worlds: newWorlds });
            }
          }
        }

        // Event metric effects (gradual)
        const newMetrics = { ...state.metrics };
        for (const ae of newActiveEvents) {
          if (ae.event.effects.co2Change) newMetrics.co2Level = Math.max(0, Math.min(100, newMetrics.co2Level + ae.event.effects.co2Change * 0.005));
          if (ae.event.effects.biodiversityChange) newMetrics.biodiversity = Math.max(0, Math.min(100, newMetrics.biodiversity + ae.event.effects.biodiversityChange * 0.005));
        }

        const newFloatingTexts = state.floatingTexts.filter(ft => Date.now() - ft.createdAt < 1500);

        const tempState = {
          ...state, resources: newResources, metrics: newMetrics, level,
          totalLeavesEarned: state.totalLeavesEarned + Math.max(0, leavesGain),
          totalEnergyEarned: state.totalEnergyEarned + Math.max(0, energyGain),
          totalResearchEarned: state.totalResearchEarned + Math.max(0, researchGain),
        } as GameStateData;
        const newAchievements = checkAchievements(tempState, state.unlockedAchievements, notifs);

        // Mini-game reminder when resources are low
        if (
          state.resources.leaves < 50 &&
          state.resources.energy < 20 &&
          state.totalBuildingsPlaced > 0 &&
          Math.random() < 1 / 120
        ) {
          notifs.push({
            id: `minigame-hint-${Date.now()}`,
            message: ts('notif.minigameHint'),
            emoji: '🎮',
            type: 'info' as const,
            createdAt: Date.now(),
          });
        }

        set({
          resources: newResources, metrics: newMetrics, activeEvents: newActiveEvents,
          floatingTexts: newFloatingTexts, tickCount: state.tickCount + 1,
          totalLeavesEarned: state.totalLeavesEarned + Math.max(0, leavesGain),
          totalEnergyEarned: state.totalEnergyEarned + Math.max(0, energyGain),
          totalResearchEarned: state.totalResearchEarned + Math.max(0, researchGain),
          xp, level, xpToNextLevel, unlockedAchievements: newAchievements,
          notifications: addNotifs(state, notifs),
        });
      },

      purchaseUpgrade: (upgradeId) => {
        const state = get();
        const upgrade = UPGRADES.find(u => u.id === upgradeId);
        if (!upgrade) return;
        const currentLevel = getUpgradeLevel(state.purchasedUpgrades, upgradeId);
        if (currentLevel >= upgrade.maxLevel) return;

        const costMul = Math.pow(2.2, currentLevel);
        const cost = {
          leaves: Math.floor(upgrade.cost.leaves * costMul),
          energy: Math.floor(upgrade.cost.energy * costMul),
          research: Math.floor(upgrade.cost.research * costMul),
        };
        if (state.resources.leaves < cost.leaves || state.resources.energy < cost.energy || state.resources.research < cost.research) return;

        let newUpgrades = [...state.purchasedUpgrades];
        const existing = newUpgrades.find(u => u.upgradeId === upgradeId);
        if (existing) newUpgrades = newUpgrades.map(u => u.upgradeId === upgradeId ? { ...u, level: u.level + 1 } : u);
        else newUpgrades.push({ upgradeId, level: 1 });

        set({
          resources: { ...state.resources, leaves: state.resources.leaves - cost.leaves, energy: state.resources.energy - cost.energy, research: state.resources.research - cost.research },
          purchasedUpgrades: newUpgrades,
          sessionUpgradesBought: state.sessionUpgradesBought + 1,
          notifications: [...state.notifications, { id: `upgrade-${upgradeId}-${Date.now()}`, message: ts('notif.upgraded', { name: tName('upgrades', upgradeId, upgrade.name), level: currentLevel + 1 }), emoji: upgrade.emoji, type: 'achievement', createdAt: Date.now() }],
        });
      },

      prestige: () => {
        const state = get();
        if (state.level < 15) return;
        const newPrestigeLevel = state.prestigeLevel + 1;
        const newPrestigeMultiplier = 1 + newPrestigeLevel * 0.3;
        const initial = createInitialState();
        set({
          ...initial,
          prestigeLevel: newPrestigeLevel, prestigeMultiplier: newPrestigeMultiplier,
          showTutorial: false, unlockedAchievements: state.unlockedAchievements,
          userId: state.userId, username: state.username,
          notifications: [{ id: `prestige-${Date.now()}`, message: ts('notif.prestige', { multiplier: newPrestigeMultiplier.toFixed(2) }), emoji: '🔄', type: 'level', createdAt: Date.now() }],
        });
      },

      answerQuiz: (correct) => {
        const state = get();
        const notifs: Notification[] = [];
        if (correct) {
          const streakBonus = 1 + state.quizStreak * 0.2;
          const leavesBonus = Math.floor(100 * streakBonus);
          const energyBonus = Math.floor(30 * streakBonus);
          const researchBonus = Math.floor(10 * streakBonus);
          notifs.push({ id: `quiz-correct-${Date.now()}`, message: ts('notif.quizCorrect', { leaves: leavesBonus, energy: energyBonus, research: researchBonus, streak: state.quizStreak + 1 }), emoji: '✅', type: 'quiz', createdAt: Date.now() });
          set({
            quizStreak: state.quizStreak + 1, totalQuizCorrect: state.totalQuizCorrect + 1,
            totalQuizAnswered: state.totalQuizAnswered + 1, lastQuizTime: Date.now(),
            sessionQuizCorrect: state.sessionQuizCorrect + 1,
            resources: {
              ...state.resources,
              leaves: state.resources.leaves + leavesBonus,
              energy: state.resources.energy + energyBonus,
              research: state.resources.research + researchBonus,
            },
            notifications: addNotifs(state, notifs),
          });
        } else {
          notifs.push({ id: `quiz-wrong-${Date.now()}`, message: ts('notif.quizWrong'), emoji: '❌', type: 'quiz', createdAt: Date.now() });
          set({
            quizStreak: 0, totalQuizAnswered: state.totalQuizAnswered + 1,
            lastQuizTime: Date.now(),
            notifications: addNotifs(state, notifs),
          });
        }
        // Check quiz achievements after
        const newState = get();
        const achNotifs: Notification[] = [];
        const newAchs = checkAchievements(newState, newState.unlockedAchievements, achNotifs);
        if (achNotifs.length > 0) set({ unlockedAchievements: newAchs, notifications: addNotifs(newState, achNotifs) });
      },

      completeDailyChallenge: (challengeId, reward) => {
        const state = get();
        if (state.dailyChallengesCompleted.includes(challengeId)) return;
        set({
          dailyChallengesCompleted: [...state.dailyChallengesCompleted, challengeId],
          resources: {
            ...state.resources,
            leaves: state.resources.leaves + reward.leaves,
            energy: state.resources.energy + reward.energy,
            research: state.resources.research + reward.research,
          },
          notifications: [...state.notifications, {
            id: `challenge-${Date.now()}`, message: ts('notif.challengeComplete', { leaves: reward.leaves }), emoji: '🎯', type: 'challenge', createdAt: Date.now(),
          }],
        });
      },

      dismissNotification: (id) => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),
      addFloatingText: (text, x, y, color) => set(s => ({ floatingTexts: [...s.floatingTexts, { id: `ft-${Date.now()}-${Math.random()}`, text, x, y, color, createdAt: Date.now() }] })),
      dismissTutorial: () => set({ showTutorial: false }),
      advanceTutorial: () => set(s => ({ tutorialStep: s.tutorialStep + 1, showTutorial: s.tutorialStep < 7 })),
      resetGame: () => set({ ...createInitialState(), notifications: [] }),
      setUser: (userId, username, serverGameState) => {
        // Admin account gets maxed-out state
        if (username === 'admin') {
          const fresh = createInitialState();
          set({
            ...fresh, notifications: [],
            userId, username,
            level: 99,
            resources: { leaves: 999999, energy: 999999, research: 999999, ecoScore: 999999 },
            metrics: { co2Level: 0, biodiversity: 100, airQuality: 100, waterPurity: 100, happiness: 100 },
            xpToNextLevel: 99999,
            totalLeavesEarned: 999999, totalEnergyEarned: 999999, totalResearchEarned: 999999,
            prestigeLevel: 10, prestigeMultiplier: 5,
            gridSize: 12,
            unlockedWorlds: ['grasslands', 'ocean', 'arctic', 'jungle', 'volcanic'],
            showTutorial: false, tutorialStep: 99,
            worlds: Object.fromEntries(
              Object.entries(fresh.worlds).map(([wId, grid]) => {
                const expanded = expandGridTo12(grid as import('./types').Tile[][], wId as WorldId);
                return [wId, expanded];
              })
            ) as Record<WorldId, import('./types').Tile[][]>,
          });
          return;
        }

        // Regular user: always reset to defaults, then apply server state
        // This ensures admin edits and DB state are always authoritative
        const fresh = createInitialState();
        set({ ...fresh, notifications: [], userId, username });

        if (serverGameState && typeof serverGameState === 'object') {
          const gs = serverGameState as Record<string, unknown>;
          const restored: Partial<GameStateData> = {};

          if (gs.resources) restored.resources = gs.resources as GameStateData['resources'];
          if (gs.metrics) restored.metrics = gs.metrics as GameStateData['metrics'];
          if (typeof gs.level === 'number') restored.level = gs.level;
          if (typeof gs.xp === 'number') restored.xp = gs.xp;
          if (typeof gs.xpToNextLevel === 'number') restored.xpToNextLevel = gs.xpToNextLevel;
          if (typeof gs.totalBuildingsPlaced === 'number') restored.totalBuildingsPlaced = gs.totalBuildingsPlaced;
          if (gs.buildingCounts) restored.buildingCounts = gs.buildingCounts as GameStateData['buildingCounts'];
          if (Array.isArray(gs.unlockedAchievements)) restored.unlockedAchievements = gs.unlockedAchievements as string[];
          if (Array.isArray(gs.purchasedUpgrades)) restored.purchasedUpgrades = gs.purchasedUpgrades as GameStateData['purchasedUpgrades'];
          if (typeof gs.totalLeavesEarned === 'number') restored.totalLeavesEarned = gs.totalLeavesEarned;
          if (typeof gs.totalEnergyEarned === 'number') restored.totalEnergyEarned = gs.totalEnergyEarned;
          if (typeof gs.totalResearchEarned === 'number') restored.totalResearchEarned = gs.totalResearchEarned;
          if (typeof gs.prestigeLevel === 'number') restored.prestigeLevel = gs.prestigeLevel;
          if (typeof gs.prestigeMultiplier === 'number') restored.prestigeMultiplier = gs.prestigeMultiplier;
          if (typeof gs.gridSize === 'number') restored.gridSize = gs.gridSize;
          if (Array.isArray(gs.unlockedWorlds)) restored.unlockedWorlds = gs.unlockedWorlds as string[];
          if (gs.worlds) restored.worlds = gs.worlds as GameStateData['worlds'];
          if (typeof gs.currentWorld === 'string') restored.currentWorld = gs.currentWorld as WorldId;
          if (typeof gs.quizStreak === 'number') restored.quizStreak = gs.quizStreak;
          if (typeof gs.totalQuizCorrect === 'number') restored.totalQuizCorrect = gs.totalQuizCorrect;
          if (typeof gs.totalQuizAnswered === 'number') restored.totalQuizAnswered = gs.totalQuizAnswered;
          if (typeof gs.showTutorial === 'boolean') restored.showTutorial = gs.showTutorial;
          if (typeof gs.tutorialStep === 'number') restored.tutorialStep = gs.tutorialStep;
          if (Array.isArray(gs.dailyChallengesCompleted)) restored.dailyChallengesCompleted = gs.dailyChallengesCompleted as string[];
          if (typeof gs.dailyChallengeDate === 'string') restored.dailyChallengeDate = gs.dailyChallengeDate;
          if (gs.miniGameCooldowns) restored.miniGameCooldowns = gs.miniGameCooldowns as GameStateData['miniGameCooldowns'];

          set(restored);

          // Reconcile grid size: if gridSize was changed (e.g. by admin),
          // expand or shrink all world grids to match
          const afterSet = get();
          const targetSize = afterSet.gridSize;
          const currentGridSize = afterSet.worlds.grasslands?.length ?? GRID_SIZE;
          if (targetSize !== currentGridSize) {
            const newWorlds = { ...afterSet.worlds };
            for (const wid of WORLD_ORDER) {
              const oldGrid = afterSet.worlds[wid];
              const freshGrid = generateWorldGrid(wid, targetSize);
              // Preserve existing buildings within the new bounds
              const copyRows = Math.min(oldGrid.length, targetSize);
              for (let r = 0; r < copyRows; r++) {
                const copyCols = Math.min(oldGrid[r].length, targetSize);
                for (let c = 0; c < copyCols; c++) {
                  freshGrid[r][c] = { ...oldGrid[r][c] };
                }
              }
              newWorlds[wid] = freshGrid;
            }
            set({ worlds: newWorlds });
          }
        }
      },
      logout: () => set({ ...createInitialState(), notifications: [] }),
      startTutorial: () => set({ showTutorial: true, tutorialStep: 0 }),
      openWorldSelection: () => set({ showWorldSelection: true }),
      closeWorldSelection: () => set({ showWorldSelection: false }),

      setMiniGameCooldown: (gameId, timestamp) => set((state) => ({
        miniGameCooldowns: { ...state.miniGameCooldowns, [gameId]: timestamp },
      })),

      grantReward: (leaves, energy, research) => {
        const state = get();
        set({
          resources: {
            ...state.resources,
            leaves: state.resources.leaves + leaves,
            energy: state.resources.energy + energy,
            research: state.resources.research + research,
          },
          totalLeavesEarned: state.totalLeavesEarned + leaves,
          totalEnergyEarned: state.totalEnergyEarned + energy,
          totalResearchEarned: state.totalResearchEarned + research,
          sessionMinigamesPlayed: state.sessionMinigamesPlayed + 1,
          notifications: [...state.notifications, {
            id: `minigame-reward-${Date.now()}`,
            message: ts('notif.minigameReward', { leaves, energy, research }),
            emoji: '🎮',
            type: 'achievement' as const,
            createdAt: Date.now(),
          }],
        });
      },
    }),
    {
      name: 'ecotopia-v2-save',
      // Don't auto-rehydrate from localStorage — server DB is the source of truth.
      // The persist middleware still WRITES to localStorage (for offline/quick renders),
      // but on every page load AuthGate fetches from the server and setUser applies it.
      skipHydration: true,
      partialize: (state) => {
        const { notifications, floatingTexts, ...rest } = state;
        return rest;
      },
    }
  )
);
