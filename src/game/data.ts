import { BuildingDef, BuildingId, Achievement, EcoEvent, Upgrade, TerrainType, WorldDef, WorldId, QuizQuestion, DailyChallenge, GameStateData, Tile } from './types';

export const GRID_SIZE = 6;

export const GRID_EXPANSIONS = [
  { size: 6, cost: { leaves: 0, energy: 0, research: 0 }, level: 1, label: '6×6 (Default)' },
  { size: 8, cost: { leaves: 500, energy: 200, research: 50 }, level: 5, label: '8×8' },
  { size: 10, cost: { leaves: 2000, energy: 800, research: 200 }, level: 15, label: '10×10' },
  { size: 12, cost: { leaves: 8000, energy: 3000, research: 800 }, level: 30, label: '12×12' },
];

export const TICK_INTERVAL = 1000;
export const EVENT_CHANCE = 0.015;
export const QUIZ_INTERVAL_MIN = 60000;  // 1 minute minimum between quizzes
export const QUIZ_INTERVAL_MAX = 180000; // 3 minutes maximum between quizzes
export const BUILDING_COST_SCALE = 1.18; // each duplicate costs 18% more
export const BUILDING_UPGRADE_SCALE = 2.5; // each level costs 2.5x more

// ─── WORLDS ───────────────────────────────────────────────
export const WORLDS: Record<WorldId, WorldDef> = {
  grasslands: {
    id: 'grasslands', name: 'Grasslands', emoji: '🌿', color: 'emerald',
    description: 'Temperate meadows — your first ecosystem to restore.',
    unlockLevel: 1,
    terrainWeights: [
      { type: 'grass', weight: 40 }, { type: 'forest', weight: 20 },
      { type: 'water', weight: 15 }, { type: 'desert', weight: 15 }, { type: 'mountain', weight: 10 },
    ],
  },
  ocean: {
    id: 'ocean', name: 'Ocean Depths', emoji: '🌊', color: 'blue',
    description: 'Vast oceans plagued by pollution. Restore marine ecosystems.',
    unlockLevel: 12,
    terrainWeights: [
      { type: 'water', weight: 50 }, { type: 'coral', weight: 25 },
      { type: 'grass', weight: 15 }, { type: 'mountain', weight: 10 },
    ],
  },
  arctic: {
    id: 'arctic', name: 'Arctic Tundra', emoji: '❄️', color: 'cyan',
    description: 'Frozen wilderness melting under climate change.',
    unlockLevel: 22,
    terrainWeights: [
      { type: 'tundra', weight: 35 }, { type: 'ice', weight: 25 },
      { type: 'water', weight: 20 }, { type: 'mountain', weight: 20 },
    ],
  },
  jungle: {
    id: 'jungle', name: 'Tropical Jungle', emoji: '🌴', color: 'green',
    description: 'Dense rainforests under threat of deforestation.',
    unlockLevel: 35,
    terrainWeights: [
      { type: 'jungle', weight: 40 }, { type: 'forest', weight: 20 },
      { type: 'water', weight: 20 }, { type: 'grass', weight: 20 },
    ],
  },
  volcanic: {
    id: 'volcanic', name: 'Volcanic Islands', emoji: '🌋', color: 'red',
    description: 'Extreme terrain with untapped geothermal potential.',
    unlockLevel: 50,
    terrainWeights: [
      { type: 'volcanic', weight: 30 }, { type: 'mountain', weight: 25 },
      { type: 'water', weight: 20 }, { type: 'desert', weight: 15 }, { type: 'grass', weight: 10 },
    ],
  },
};

export const WORLD_ORDER: WorldId[] = ['grasslands', 'ocean', 'arctic', 'jungle', 'volcanic'];

// ─── TERRAIN VISUALS ──────────────────────────────────────
export const TERRAIN_BG_COLORS: Record<TerrainType, string> = {
  grass: '#86efac', water: '#93c5fd', desert: '#fde68a', mountain: '#d1d5db',
  forest: '#6ee7b7', ice: '#cffafe', volcanic: '#fca5a5', jungle: '#4ade80',
  coral: '#a5b4fc', tundra: '#e0f2fe',
};

export const TERRAIN_LABELS: Record<TerrainType, string> = {
  grass: 'Grass', water: 'Water', desert: 'Desert', mountain: 'Mountain',
  forest: 'Forest', ice: 'Ice', volcanic: 'Volcanic', jungle: 'Jungle',
  coral: 'Coral Reef', tundra: 'Tundra',
};

// ─── BUILDINGS (REBALANCED — much higher costs, lower production) ─────
export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  // === UNIVERSAL BUILDINGS ===
  tree_nursery: {
    id: 'tree_nursery', name: 'Tree Nursery', emoji: '🌲',
    description: 'Plant trees to absorb CO₂ and generate leaves slowly.',
    baseCost: { leaves: 50, energy: 0, research: 0 },
    production: { leaves: 0.4, energy: 0, research: 0 }, upkeep: 0,
    effects: { co2: -0.8, biodiversity: 0.5, airQuality: 0.4, waterPurity: 0.2, happiness: 0.2 },
    unlockLevel: 1, allowedTerrain: ['grass', 'forest', 'desert', 'jungle'],
  },
  solar_farm: {
    id: 'solar_farm', name: 'Solar Farm', emoji: '☀️',
    description: 'Harness sunlight for clean energy generation.',
    baseCost: { leaves: 120, energy: 0, research: 0 },
    production: { leaves: 0, energy: 0.6, research: 0 }, upkeep: 0,
    effects: { co2: -0.3, biodiversity: 0, airQuality: 0.2, waterPurity: 0, happiness: 0.2 },
    unlockLevel: 2, allowedTerrain: ['grass', 'desert', 'tundra', 'volcanic'],
  },
  wind_turbine: {
    id: 'wind_turbine', name: 'Wind Turbine', emoji: '🌬️',
    description: 'Clean wind energy but slightly impacts wildlife.',
    baseCost: { leaves: 200, energy: 20, research: 0 },
    production: { leaves: 0.2, energy: 0.8, research: 0 }, upkeep: 0,
    effects: { co2: -0.5, biodiversity: -0.2, airQuality: 0.5, waterPurity: 0, happiness: 0.1 },
    unlockLevel: 4, allowedTerrain: ['grass', 'mountain', 'desert', 'tundra'],
  },
  organic_farm: {
    id: 'organic_farm', name: 'Organic Farm', emoji: '🌾',
    description: 'Sustainable farming for food and leaves.',
    baseCost: { leaves: 180, energy: 15, research: 0 },
    production: { leaves: 0.5, energy: 0, research: 0 }, upkeep: 0.1,
    effects: { co2: -0.2, biodiversity: 0.3, airQuality: 0.2, waterPurity: 0, happiness: 0.8 },
    unlockLevel: 5, allowedTerrain: ['grass', 'forest', 'jungle'],
    adjacencyBonus: { targetBuilding: 'bee_sanctuary', bonusMultiplier: 2, description: 'Adjacent bee sanctuary doubles output!' },
  },
  water_purifier: {
    id: 'water_purifier', name: 'Water Purifier', emoji: '💧',
    description: 'Filter and clean water sources.',
    baseCost: { leaves: 250, energy: 40, research: 0 },
    production: { leaves: 0.1, energy: 0, research: 0 }, upkeep: 0.2,
    effects: { co2: 0, biodiversity: 0.4, airQuality: 0, waterPurity: 1.5, happiness: 0.4 },
    unlockLevel: 6, allowedTerrain: ['water', 'grass', 'coral'],
  },
  community_garden: {
    id: 'community_garden', name: 'Community Garden', emoji: '🌻',
    description: 'Local food production reduces carbon footprint.',
    baseCost: { leaves: 280, energy: 30, research: 10 },
    production: { leaves: 0.6, energy: 0.1, research: 0.05 }, upkeep: 0.1,
    effects: { co2: 0, biodiversity: 3, airQuality: 0, waterPurity: 0, happiness: 4 },
    unlockLevel: 7, allowedTerrain: ['grass', 'forest', 'jungle'],
    adjacencyBonus: { targetBuilding: 'organic_farm', bonusMultiplier: 1.5, description: 'Adjacent organic farm boosts output by 50%!' },
  },
  recycling_center: {
    id: 'recycling_center', name: 'Recycling Center', emoji: '♻️',
    description: 'Convert waste into resources. Reduces pollution.',
    baseCost: { leaves: 350, energy: 50, research: 0 },
    production: { leaves: 0.8, energy: 0, research: 0 }, upkeep: 0.3,
    effects: { co2: -0.8, biodiversity: 0, airQuality: 0.6, waterPurity: 0.2, happiness: 0.4 },
    unlockLevel: 8, allowedTerrain: ['grass', 'desert', 'volcanic'],
  },
  electric_bus: {
    id: 'electric_bus', name: 'Electric Bus Station', emoji: '🚌',
    description: 'Green public transport system.',
    baseCost: { leaves: 400, energy: 80, research: 20 },
    production: { leaves: 0.3, energy: 0, research: 0.2 }, upkeep: 0.3,
    effects: { co2: -4, biodiversity: 0, airQuality: 5, waterPurity: 0, happiness: 3 },
    unlockLevel: 10, allowedTerrain: ['grass', 'desert'],
  },
  wildlife_reserve: {
    id: 'wildlife_reserve', name: 'Wildlife Reserve', emoji: '🦋',
    description: 'Protected habitat for endangered species.',
    baseCost: { leaves: 500, energy: 80, research: 10 },
    production: { leaves: 0.2, energy: 0, research: 0.15 }, upkeep: 0.3,
    effects: { co2: -0.5, biodiversity: 2.0, airQuality: 0.4, waterPurity: 0.3, happiness: 1.0 },
    unlockLevel: 10, allowedTerrain: ['grass', 'forest', 'water', 'jungle'],
  },
  research_lab: {
    id: 'research_lab', name: 'Research Lab', emoji: '🔬',
    description: 'Ecological research for scientific breakthroughs.',
    baseCost: { leaves: 600, energy: 100, research: 0 },
    production: { leaves: 0, energy: 0, research: 0.5 }, upkeep: 0.5,
    effects: { co2: 0, biodiversity: 0.2, airQuality: 0, waterPurity: 0, happiness: 0.3 },
    unlockLevel: 11, allowedTerrain: ['grass', 'mountain', 'tundra', 'volcanic'],
  },
  bee_sanctuary: {
    id: 'bee_sanctuary', name: 'Bee Sanctuary', emoji: '🐝',
    description: 'Protect pollinators — boosts adjacent farms!',
    baseCost: { leaves: 450, energy: 60, research: 15 },
    production: { leaves: 0.2, energy: 0, research: 0.1 }, upkeep: 0.2,
    effects: { co2: -0.3, biodiversity: 1.2, airQuality: 0.2, waterPurity: 0, happiness: 0.6 },
    unlockLevel: 9, allowedTerrain: ['grass', 'forest', 'jungle'],
    adjacencyBonus: { targetBuilding: 'organic_farm', bonusMultiplier: 2, description: 'Adjacent organic farms get double output!' },
  },
  botanical_garden: {
    id: 'botanical_garden', name: 'Botanical Garden', emoji: '🌸',
    description: 'Beautiful gardens for happiness and biodiversity.',
    baseCost: { leaves: 800, energy: 100, research: 30 },
    production: { leaves: 0.3, energy: 0, research: 0.1 }, upkeep: 0.3,
    effects: { co2: -0.6, biodiversity: 1.4, airQuality: 0.5, waterPurity: 0.2, happiness: 1.5 },
    unlockLevel: 14, allowedTerrain: ['grass', 'forest', 'jungle'],
  },
  carbon_capture: {
    id: 'carbon_capture', name: 'Carbon Capture', emoji: '🏭',
    description: 'Advanced tech to capture and store CO₂. Energy-hungry.',
    baseCost: { leaves: 1500, energy: 200, research: 50 },
    production: { leaves: 0, energy: -0.5, research: 0.2 }, upkeep: 0.8,
    effects: { co2: -2.5, biodiversity: 0, airQuality: 1.0, waterPurity: 0, happiness: 0.2 },
    unlockLevel: 18, allowedTerrain: ['grass', 'mountain', 'desert', 'volcanic'],
  },

  // === OCEAN WORLD EXCLUSIVES ===
  coral_farm: {
    id: 'coral_farm', name: 'Coral Farm', emoji: '🪸',
    description: 'Cultivate coral reefs to restore marine ecosystems.',
    baseCost: { leaves: 400, energy: 60, research: 20 },
    production: { leaves: 0.3, energy: 0, research: 0.1 }, upkeep: 0.2,
    effects: { co2: -0.5, biodiversity: 1.8, airQuality: 0, waterPurity: 1.0, happiness: 0.5 },
    unlockLevel: 12, allowedTerrain: ['coral', 'water'], worldExclusive: 'ocean',
  },
  tidal_generator: {
    id: 'tidal_generator', name: 'Tidal Generator', emoji: '🔋',
    description: 'Harness ocean tides for massive clean energy.',
    baseCost: { leaves: 700, energy: 0, research: 25 },
    production: { leaves: 0, energy: 1.2, research: 0 }, upkeep: 0.1,
    effects: { co2: -0.4, biodiversity: -0.1, airQuality: 0.1, waterPurity: 0, happiness: 0.3 },
    unlockLevel: 13, allowedTerrain: ['water', 'coral'], worldExclusive: 'ocean',
  },
  ocean_cleanup: {
    id: 'ocean_cleanup', name: 'Ocean Cleanup', emoji: '🌊',
    description: 'Remove plastic and toxins from ocean waters.',
    baseCost: { leaves: 600, energy: 120, research: 30 },
    production: { leaves: 0.4, energy: 0, research: 0.1 }, upkeep: 0.4,
    effects: { co2: -0.5, biodiversity: 1.5, airQuality: 0.2, waterPurity: 2.5, happiness: 0.6 },
    unlockLevel: 15, allowedTerrain: ['water', 'coral'], worldExclusive: 'ocean',
  },
  kelp_forest: {
    id: 'kelp_forest', name: 'Kelp Forest', emoji: '🪴',
    description: 'Underwater forests that absorb massive CO₂.',
    baseCost: { leaves: 500, energy: 80, research: 15 },
    production: { leaves: 0.5, energy: 0, research: 0.05 }, upkeep: 0.1,
    effects: { co2: -1.5, biodiversity: 1.0, airQuality: 0.3, waterPurity: 0.8, happiness: 0.3 },
    unlockLevel: 14, allowedTerrain: ['water', 'coral'], worldExclusive: 'ocean',
  },

  // === ARCTIC WORLD EXCLUSIVES ===
  geothermal_plant: {
    id: 'geothermal_plant', name: 'Geothermal Plant', emoji: '♨️',
    description: 'Tap into underground heat for endless clean energy.',
    baseCost: { leaves: 900, energy: 0, research: 40 },
    production: { leaves: 0, energy: 1.5, research: 0.1 }, upkeep: 0.2,
    effects: { co2: -0.3, biodiversity: 0, airQuality: 0.2, waterPurity: 0, happiness: 0.4 },
    unlockLevel: 22, allowedTerrain: ['tundra', 'mountain', 'ice'], worldExclusive: 'arctic',
  },
  ice_research: {
    id: 'ice_research', name: 'Ice Core Lab', emoji: '🧊',
    description: 'Study ice cores for climate research breakthroughs.',
    baseCost: { leaves: 800, energy: 150, research: 0 },
    production: { leaves: 0, energy: 0, research: 0.8 }, upkeep: 0.5,
    effects: { co2: -0.2, biodiversity: 0.3, airQuality: 0, waterPurity: 0, happiness: 0.5 },
    unlockLevel: 24, allowedTerrain: ['ice', 'tundra'], worldExclusive: 'arctic',
  },
  arctic_reserve: {
    id: 'arctic_reserve', name: 'Arctic Reserve', emoji: '🐧',
    description: 'Protect polar wildlife from habitat loss.',
    baseCost: { leaves: 1000, energy: 120, research: 35 },
    production: { leaves: 0.3, energy: 0, research: 0.2 }, upkeep: 0.3,
    effects: { co2: -0.6, biodiversity: 2.5, airQuality: 0.3, waterPurity: 0.5, happiness: 1.2 },
    unlockLevel: 26, allowedTerrain: ['ice', 'tundra', 'water'], worldExclusive: 'arctic',
  },
  snow_collector: {
    id: 'snow_collector', name: 'Snow Collector', emoji: '❄️',
    description: 'Harvest fresh meltwater for purification.',
    baseCost: { leaves: 600, energy: 70, research: 20 },
    production: { leaves: 0.2, energy: 0.1, research: 0 }, upkeep: 0.1,
    effects: { co2: 0, biodiversity: 0.2, airQuality: 0.1, waterPurity: 2.0, happiness: 0.3 },
    unlockLevel: 23, allowedTerrain: ['ice', 'tundra', 'mountain'], worldExclusive: 'arctic',
  },

  // === JUNGLE WORLD EXCLUSIVES ===
  canopy_tower: {
    id: 'canopy_tower', name: 'Canopy Tower', emoji: '🗼',
    description: 'Monitor rainforest canopy for conservation.',
    baseCost: { leaves: 1200, energy: 150, research: 50 },
    production: { leaves: 0.3, energy: 0, research: 0.4 }, upkeep: 0.3,
    effects: { co2: -0.8, biodiversity: 1.8, airQuality: 0.5, waterPurity: 0.2, happiness: 0.6 },
    unlockLevel: 35, allowedTerrain: ['jungle', 'forest'], worldExclusive: 'jungle',
  },
  medicinal_garden: {
    id: 'medicinal_garden', name: 'Medicinal Garden', emoji: '🧪',
    description: 'Cultivate medicinal plants for research and happiness.',
    baseCost: { leaves: 1000, energy: 100, research: 40 },
    production: { leaves: 0.4, energy: 0, research: 0.3 }, upkeep: 0.2,
    effects: { co2: -0.4, biodiversity: 1.2, airQuality: 0.3, waterPurity: 0.1, happiness: 1.5 },
    unlockLevel: 37, allowedTerrain: ['jungle', 'forest', 'grass'], worldExclusive: 'jungle',
  },
  rainforest_preserve: {
    id: 'rainforest_preserve', name: 'Rainforest Preserve', emoji: '🦜',
    description: 'Massive protected rainforest area. The ultimate biodiversity boost.',
    baseCost: { leaves: 2000, energy: 200, research: 80 },
    production: { leaves: 0.5, energy: 0, research: 0.2 }, upkeep: 0.5,
    effects: { co2: -2.0, biodiversity: 3.0, airQuality: 0.8, waterPurity: 0.5, happiness: 1.0 },
    unlockLevel: 40, allowedTerrain: ['jungle', 'forest'], worldExclusive: 'jungle',
  },
  waterfall_gen: {
    id: 'waterfall_gen', name: 'Waterfall Generator', emoji: '⛰️',
    description: 'Hydroelectric power from jungle waterfalls.',
    baseCost: { leaves: 1100, energy: 0, research: 45 },
    production: { leaves: 0, energy: 1.8, research: 0 }, upkeep: 0.2,
    effects: { co2: -0.3, biodiversity: 0.5, airQuality: 0.1, waterPurity: 1.0, happiness: 0.5 },
    unlockLevel: 36, allowedTerrain: ['water', 'jungle'], worldExclusive: 'jungle',
  },

  // === VOLCANIC WORLD EXCLUSIVES ===
  magma_forge: {
    id: 'magma_forge', name: 'Magma Forge', emoji: '🔥',
    description: 'Extreme geothermal energy from magma chambers.',
    baseCost: { leaves: 2500, energy: 0, research: 80 },
    production: { leaves: 0, energy: 3.0, research: 0.1 }, upkeep: 0.5,
    effects: { co2: -0.5, biodiversity: -0.3, airQuality: -0.2, waterPurity: 0, happiness: 0.3 },
    unlockLevel: 50, allowedTerrain: ['volcanic', 'mountain'], worldExclusive: 'volcanic',
  },
  obsidian_lab: {
    id: 'obsidian_lab', name: 'Obsidian Lab', emoji: '🔮',
    description: 'Cutting-edge volcanic materials research.',
    baseCost: { leaves: 2000, energy: 300, research: 0 },
    production: { leaves: 0, energy: 0, research: 1.2 }, upkeep: 0.8,
    effects: { co2: -0.3, biodiversity: 0.1, airQuality: 0, waterPurity: 0, happiness: 0.5 },
    unlockLevel: 52, allowedTerrain: ['volcanic', 'mountain'], worldExclusive: 'volcanic',
  },
  volcanic_greenhouse: {
    id: 'volcanic_greenhouse', name: 'Volcanic Greenhouse', emoji: '🌺',
    description: 'Grow rare plants using volcanic heat and minerals.',
    baseCost: { leaves: 1800, energy: 200, research: 60 },
    production: { leaves: 0.8, energy: 0, research: 0.3 }, upkeep: 0.4,
    effects: { co2: -0.8, biodiversity: 2.0, airQuality: 0.4, waterPurity: 0.2, happiness: 1.2 },
    unlockLevel: 53, allowedTerrain: ['volcanic', 'grass', 'desert'], worldExclusive: 'volcanic',
  },
  crystal_cave: {
    id: 'crystal_cave', name: 'Crystal Cave', emoji: '💎',
    description: 'Harness rare crystal energy. Massive eco score boost.',
    baseCost: { leaves: 3000, energy: 400, research: 100 },
    production: { leaves: 1.0, energy: 0.5, research: 0.5 }, upkeep: 0.6,
    effects: { co2: -1.0, biodiversity: 1.5, airQuality: 0.5, waterPurity: 0.5, happiness: 2.0 },
    unlockLevel: 55, allowedTerrain: ['volcanic', 'mountain'], worldExclusive: 'volcanic',
  },
};

export const BUILDING_ORDER: BuildingId[] = [
  'tree_nursery', 'solar_farm', 'wind_turbine', 'organic_farm', 'water_purifier',
  'community_garden', 'recycling_center', 'bee_sanctuary', 'electric_bus', 'wildlife_reserve', 'research_lab',
  'coral_farm', 'tidal_generator', 'kelp_forest', 'ocean_cleanup',
  'botanical_garden', 'carbon_capture',
  'geothermal_plant', 'snow_collector', 'ice_research', 'arctic_reserve',
  'canopy_tower', 'waterfall_gen', 'medicinal_garden', 'rainforest_preserve',
  'magma_forge', 'obsidian_lab', 'volcanic_greenhouse', 'crystal_cave',
];

// ─── GRID GENERATION ──────────────────────────────────────
export function generateWorldGrid(worldId: WorldId, size?: number): Tile[][] {
  const world = WORLDS[worldId];
  const gridSize = size ?? GRID_SIZE;
  const grid: Tile[][] = [];
  for (let row = 0; row < gridSize; row++) {
    grid[row] = [];
    for (let col = 0; col < gridSize; col++) {
      const rand = Math.random() * 100;
      let cumulative = 0;
      let terrain: TerrainType = world.terrainWeights[0].type;
      for (const tw of world.terrainWeights) {
        cumulative += tw.weight;
        if (rand < cumulative) { terrain = tw.type; break; }
      }
      grid[row][col] = { terrain, building: null };
    }
  }
  return grid;
}

export function generateAllWorlds(size?: number): Record<WorldId, Tile[][]> {
  const worlds: Partial<Record<WorldId, Tile[][]>> = {};
  for (const wid of WORLD_ORDER) {
    worlds[wid] = generateWorldGrid(wid, size);
  }
  return worlds as Record<WorldId, Tile[][]>;
}

// ─── BUILDING COST (scales with count) ────────────────────
export function getBuildingCost(building: BuildingDef, count: number) {
  const scale = Math.pow(BUILDING_COST_SCALE, count);
  return {
    leaves: Math.floor(building.baseCost.leaves * scale),
    energy: Math.floor(building.baseCost.energy * scale),
    research: Math.floor(building.baseCost.research * scale),
  };
}

export function getBuildingUpgradeCost(building: BuildingDef, currentLevel: number) {
  const scale = Math.pow(BUILDING_UPGRADE_SCALE, currentLevel);
  return {
    leaves: Math.floor(building.baseCost.leaves * scale * 0.8),
    energy: Math.floor(building.baseCost.energy * scale * 0.8),
    research: Math.floor(building.baseCost.research * scale * 0.8 + currentLevel * 5),
  };
}

// ─── XP CURVE (much steeper) ──────────────────────────────
export function calculateXpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.45, level - 1));
}

// ─── ACHIEVEMENTS ─────────────────────────────────────────
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_tree', name: 'First Steps', description: 'Plant your first tree nursery', emoji: '🌱',
    check: (s) => { const g = Object.values(s.worlds); return g.some(w => w.flat().some(t => t.building?.buildingId === 'tree_nursery')); } },
  { id: 'five_buildings', name: 'Builder', description: 'Place 5 buildings total', emoji: '🏗️',
    check: (s) => s.totalBuildingsPlaced >= 5 },
  { id: 'twenty_buildings', name: 'Urban Planner', description: 'Place 20 buildings total', emoji: '🌆',
    check: (s) => s.totalBuildingsPlaced >= 20 },
  { id: 'fifty_buildings', name: 'Eco Architect', description: 'Place 50 buildings total', emoji: '🏛️',
    check: (s) => s.totalBuildingsPlaced >= 50 },
  { id: 'hundred_buildings', name: 'Master Builder', description: 'Place 100 buildings total', emoji: '🏰',
    check: (s) => s.totalBuildingsPlaced >= 100 },
  { id: 'clean_air', name: 'Clean Air', description: 'Reach 70% air quality', emoji: '💨',
    check: (s) => s.metrics.airQuality >= 70 },
  { id: 'pure_water', name: 'Crystal Clear', description: 'Reach 70% water purity', emoji: '💎',
    check: (s) => s.metrics.waterPurity >= 70 },
  { id: 'biodiversity_champ', name: 'Biodiversity Champion', description: 'Reach 70% biodiversity', emoji: '🦜',
    check: (s) => s.metrics.biodiversity >= 70 },
  { id: 'carbon_neutral', name: 'Carbon Neutral', description: 'Reduce CO₂ below 30%', emoji: '🌍',
    check: (s) => s.metrics.co2Level <= 30 },
  { id: 'carbon_zero', name: 'Net Zero', description: 'Reduce CO₂ to 0%', emoji: '✨',
    check: (s) => s.metrics.co2Level <= 0 },
  { id: 'happy_planet', name: 'Happy Planet', description: 'Reach 80% happiness', emoji: '😊',
    check: (s) => s.metrics.happiness >= 80 },
  { id: 'level_5', name: 'Eco Enthusiast', description: 'Reach level 5', emoji: '⭐',
    check: (s) => s.level >= 5 },
  { id: 'level_10', name: 'Eco Warrior', description: 'Reach level 10', emoji: '🌟',
    check: (s) => s.level >= 10 },
  { id: 'level_25', name: 'Eco Legend', description: 'Reach level 25', emoji: '👑',
    check: (s) => s.level >= 25 },
  { id: 'level_50', name: 'Eco God', description: 'Reach level 50', emoji: '💫',
    check: (s) => s.level >= 50 },
  { id: 'rich_5000', name: 'Green Investor', description: 'Earn 5,000 total leaves', emoji: '💰',
    check: (s) => s.totalLeavesEarned >= 5000 },
  { id: 'rich_50000', name: 'Eco Tycoon', description: 'Earn 50,000 total leaves', emoji: '💎',
    check: (s) => s.totalLeavesEarned >= 50000 },
  { id: 'researcher', name: 'Researcher', description: 'Earn 500 total research', emoji: '🧪',
    check: (s) => s.totalResearchEarned >= 500 },
  { id: 'second_world', name: 'Explorer', description: 'Unlock the Ocean world', emoji: '🌊',
    check: (s) => s.level >= 12 },
  { id: 'third_world', name: 'Pioneer', description: 'Unlock the Arctic world', emoji: '❄️',
    check: (s) => s.level >= 22 },
  { id: 'fourth_world', name: 'Adventurer', description: 'Unlock the Jungle world', emoji: '🌴',
    check: (s) => s.level >= 35 },
  { id: 'fifth_world', name: 'Conqueror', description: 'Unlock the Volcanic world', emoji: '🌋',
    check: (s) => s.level >= 50 },
  { id: 'quiz_streak_5', name: 'Eco Scholar', description: 'Get 5 quiz answers correct in a row', emoji: '🎓',
    check: (s) => s.quizStreak >= 5 },
  { id: 'quiz_streak_10', name: 'Eco Professor', description: 'Get 10 quiz answers correct in a row', emoji: '📚',
    check: (s) => s.quizStreak >= 10 },
  { id: 'quiz_total_25', name: 'Knowledge Seeker', description: 'Answer 25 quiz questions correctly', emoji: '🧠',
    check: (s) => s.totalQuizCorrect >= 25 },
  { id: 'first_prestige', name: 'New Beginning', description: 'Prestige for the first time', emoji: '🔄',
    check: (s) => s.prestigeLevel >= 1 },
  { id: 'upgrade_building', name: 'Improved!', description: 'Upgrade any building to level 3', emoji: '⬆️',
    check: (s) => Object.values(s.worlds).some(w => w.flat().some(t => t.building && t.building.level >= 3)) },
  { id: 'max_building', name: 'Perfection', description: 'Upgrade any building to max level (5)', emoji: '🌟',
    check: (s) => Object.values(s.worlds).some(w => w.flat().some(t => t.building && t.building.level >= 5)) },
  { id: 'planet_restored', name: 'Planet Restored', description: 'All metrics above 80% and CO₂ below 10%', emoji: '🌏',
    check: (s) => s.metrics.co2Level <= 10 && s.metrics.biodiversity >= 80 && s.metrics.airQuality >= 80 && s.metrics.waterPurity >= 80 && s.metrics.happiness >= 80 },
];

// ─── ECO EVENTS ───────────────────────────────────────────
export const ECO_EVENTS: EcoEvent[] = [
  { id: 'forest_fire', name: 'Forest Fire!', emoji: '🔥', description: 'A wildfire threatens your ecosystem! A random tree is destroyed.',
    duration: 5, effects: { destroyRandomBuilding: true, co2Change: 3 } },
  { id: 'pollution_spike', name: 'Pollution Spike', emoji: '🏭', description: 'Industrial pollution increases CO₂.',
    duration: 20, effects: { co2Change: 5 } },
  { id: 'perfect_weather', name: 'Perfect Weather', emoji: '🌈', description: 'Beautiful weather doubles production for 25 seconds!',
    duration: 25, effects: { productionMultiplier: 2 } },
  { id: 'bird_migration', name: 'Bird Migration', emoji: '🦅', description: 'Migrating birds boost biodiversity!',
    duration: 20, effects: { biodiversityChange: 3 } },
  { id: 'green_grant', name: 'Green Grant', emoji: '💰', description: 'Government grant for eco efforts!',
    duration: 1, effects: { leavesBonus: 500 } },
  { id: 'coral_bloom', name: 'Coral Bloom', emoji: '🪸', description: 'Coral reefs are thriving!',
    duration: 20, effects: { biodiversityChange: 2 } },
  { id: 'solar_flare', name: 'Solar Bonus', emoji: '⚡', description: 'Intense sunlight boosts production!',
    duration: 25, effects: { productionMultiplier: 1.5 } },
  { id: 'volunteer_day', name: 'Volunteer Day', emoji: '🤝', description: 'Volunteers help clean up! CO₂ reduced.',
    duration: 15, effects: { co2Change: -5 } },
  { id: 'oil_spill', name: 'Oil Spill', emoji: '🛢️', description: 'Oil spill harms marine life and water purity!',
    duration: 20, effects: { co2Change: 4, biodiversityChange: -3 } },
  { id: 'monsoon', name: 'Monsoon Season', emoji: '🌧️', description: 'Heavy rains boost water purity but slow production.',
    duration: 20, effects: { productionMultiplier: 0.7 } },
];

// ─── UPGRADES ─────────────────────────────────────────────
export const UPGRADES: Upgrade[] = [
  { id: 'efficient_trees', name: 'Better Saplings', emoji: '🌱', description: 'Tree nurseries produce 40% more per level',
    cost: { leaves: 300, energy: 50, research: 20 }, effect: 'tree_nursery_production', unlockLevel: 5, maxLevel: 5 },
  { id: 'solar_panels', name: 'Advanced Panels', emoji: '⚡', description: 'Solar farms produce 40% more energy per level',
    cost: { leaves: 500, energy: 80, research: 30 }, effect: 'solar_farm_production', unlockLevel: 6, maxLevel: 5 },
  { id: 'wind_tech', name: 'Turbine Tech', emoji: '🌀', description: 'Wind turbines produce 40% more per level',
    cost: { leaves: 600, energy: 100, research: 40 }, effect: 'wind_turbine_production', unlockLevel: 8, maxLevel: 5 },
  { id: 'recycling_tech', name: 'Smart Recycling', emoji: '🔄', description: 'Recycling centers produce 40% more per level',
    cost: { leaves: 700, energy: 100, research: 50 }, effect: 'recycling_center_production', unlockLevel: 10, maxLevel: 5 },
  { id: 'global_efficiency', name: 'Global Efficiency', emoji: '🌍', description: 'All buildings produce 20% more per level',
    cost: { leaves: 2000, energy: 500, research: 200 }, effect: 'global_production', unlockLevel: 15, maxLevel: 5 },
  { id: 'eco_awareness', name: 'Eco Awareness', emoji: '📢', description: 'Earn 15% more eco score per level',
    cost: { leaves: 1000, energy: 200, research: 100 }, effect: 'eco_score_bonus', unlockLevel: 12, maxLevel: 5 },
  { id: 'water_tech', name: 'Filtration Tech', emoji: '🧪', description: 'Water purifiers 40% more effective per level',
    cost: { leaves: 600, energy: 100, research: 60 }, effect: 'water_purifier_production', unlockLevel: 9, maxLevel: 5 },
  { id: 'biodiversity_research', name: 'Bio Research', emoji: '🧬', description: 'Wildlife reserves 40% more effective per level',
    cost: { leaves: 1200, energy: 200, research: 100 }, effect: 'wildlife_reserve_production', unlockLevel: 14, maxLevel: 5 },
  { id: 'cost_reduction', name: 'Bulk Deals', emoji: '🏷️', description: 'Building cost scaling reduced by 3% per level',
    cost: { leaves: 1500, energy: 300, research: 150 }, effect: 'cost_scaling_reduction', unlockLevel: 16, maxLevel: 5 },
  { id: 'upkeep_reduction', name: 'Maintenance AI', emoji: '🤖', description: 'Building upkeep reduced by 20% per level',
    cost: { leaves: 800, energy: 200, research: 80 }, effect: 'upkeep_reduction', unlockLevel: 11, maxLevel: 5 },
];

// ─── QUIZ QUESTIONS ───────────────────────────────────────
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'q1', question: 'What percentage of Earth\'s water is freshwater?', options: ['3%', '10%', '25%', '50%'], correctIndex: 0,
    explanation: 'Only about 3% of Earth\'s water is freshwater, and most of it is locked in ice caps.', difficulty: 'easy' },
  { id: 'q2', question: 'Which gas is the primary contributor to the greenhouse effect?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], correctIndex: 2,
    explanation: 'Carbon dioxide (CO₂) is the primary greenhouse gas from human activities.', difficulty: 'easy' },
  { id: 'q3', question: 'How long does a plastic bottle take to decompose?', options: ['10 years', '50 years', '100 years', '450+ years'], correctIndex: 3,
    explanation: 'Plastic bottles can take 450 years or more to decompose in a landfill.', difficulty: 'easy' },
  { id: 'q4', question: 'What is the largest source of ocean pollution?', options: ['Oil spills', 'Land-based runoff', 'Ships', 'Underwater volcanoes'], correctIndex: 1,
    explanation: 'About 80% of ocean pollution comes from land-based sources like agricultural runoff.', difficulty: 'medium' },
  { id: 'q5', question: 'Which ecosystem absorbs the most carbon dioxide?', options: ['Rainforests', 'Oceans', 'Grasslands', 'Deserts'], correctIndex: 1,
    explanation: 'Oceans absorb about 30% of CO₂ produced by humans, more than any land ecosystem.', difficulty: 'medium' },
  { id: 'q6', question: 'What does "biodiversity" mean?', options: ['Number of trees', 'Variety of life forms', 'Amount of water', 'Size of habitat'], correctIndex: 1,
    explanation: 'Biodiversity refers to the variety and variability of life forms in an ecosystem.', difficulty: 'easy' },
  { id: 'q7', question: 'Which country has the largest area of rainforest?', options: ['Indonesia', 'Congo', 'Brazil', 'India'], correctIndex: 2,
    explanation: 'Brazil contains the largest portion of the Amazon rainforest.', difficulty: 'easy' },
  { id: 'q8', question: 'What is the main cause of coral reef bleaching?', options: ['Fishing', 'Ocean warming', 'Oil spills', 'Plastic pollution'], correctIndex: 1,
    explanation: 'Rising ocean temperatures cause corals to expel the algae living in their tissues, causing bleaching.', difficulty: 'medium' },
  { id: 'q9', question: 'How many species are estimated to go extinct each day?', options: ['1-5', '10-20', '50-100', '150-200'], correctIndex: 3,
    explanation: 'Scientists estimate 150-200 species go extinct every 24 hours.', difficulty: 'hard' },
  { id: 'q10', question: 'What percentage of the Amazon rainforest has been destroyed?', options: ['5%', '10%', '17%', '30%'], correctIndex: 2,
    explanation: 'Approximately 17% of the Amazon has been deforested in the last 50 years.', difficulty: 'medium' },
  { id: 'q11', question: 'Which renewable energy source generates the most electricity globally?', options: ['Solar', 'Wind', 'Hydropower', 'Geothermal'], correctIndex: 2,
    explanation: 'Hydropower is the largest renewable source, generating about 16% of global electricity.', difficulty: 'medium' },
  { id: 'q12', question: 'What is "carbon footprint"?', options: ['Fossil fuel reserves', 'CO₂ emissions by a person/org', 'Carbon in soil', 'Coal deposits'], correctIndex: 1,
    explanation: 'A carbon footprint is the total greenhouse gas emissions caused by an individual or organization.', difficulty: 'easy' },
  { id: 'q13', question: 'Which animal is most endangered by climate change?', options: ['Polar bear', 'House cat', 'Pigeon', 'Rat'], correctIndex: 0,
    explanation: 'Polar bears depend on sea ice, which is rapidly melting due to climate change.', difficulty: 'easy' },
  { id: 'q14', question: 'What is the ozone layer\'s primary function?', options: ['Keep Earth warm', 'Block UV radiation', 'Produce oxygen', 'Create wind'], correctIndex: 1,
    explanation: 'The ozone layer absorbs most of the Sun\'s harmful ultraviolet radiation.', difficulty: 'easy' },
  { id: 'q15', question: 'How much of the world\'s energy comes from fossil fuels?', options: ['About 40%', 'About 60%', 'About 80%', 'About 95%'], correctIndex: 2,
    explanation: 'Approximately 80% of the world\'s energy still comes from fossil fuels.', difficulty: 'medium' },
  { id: 'q16', question: 'What is "greenwashing"?', options: ['Cleaning with eco products', 'Painting buildings green', 'False eco-friendly marketing', 'Recycling paper'], correctIndex: 2,
    explanation: 'Greenwashing is when a company misleadingly markets products as environmentally friendly.', difficulty: 'medium' },
  { id: 'q17', question: 'Which country produces the most solar energy?', options: ['USA', 'Germany', 'China', 'India'], correctIndex: 2,
    explanation: 'China is the world\'s largest producer of solar energy.', difficulty: 'medium' },
  { id: 'q18', question: 'What does "sustainable development" mean?', options: ['Fast economic growth', 'Meeting needs without harming future generations', 'Building more factories', 'Using all natural resources'], correctIndex: 1,
    explanation: 'Sustainable development meets present needs without compromising future generations\' ability to meet theirs.', difficulty: 'easy' },
  { id: 'q19', question: 'What is the Great Pacific Garbage Patch?', options: ['A recycling center', 'A floating mass of ocean debris', 'A landfill in the Pacific', 'A conservation area'], correctIndex: 1,
    explanation: 'The Great Pacific Garbage Patch is a massive collection of floating trash in the North Pacific Ocean.', difficulty: 'easy' },
  { id: 'q20', question: 'Which sector produces the most greenhouse gases?', options: ['Transportation', 'Agriculture', 'Energy production', 'Manufacturing'], correctIndex: 2,
    explanation: 'Energy production (electricity and heat) is the largest source of greenhouse gas emissions globally.', difficulty: 'medium' },
  { id: 'q21', question: 'What percentage of global ice is in Antarctica?', options: ['50%', '70%', '90%', '99%'], correctIndex: 2,
    explanation: 'Antarctica holds about 90% of the world\'s ice and 70% of its fresh water.', difficulty: 'hard' },
  { id: 'q22', question: 'What is permafrost?', options: ['Permanent ice on mountains', 'Permanently frozen ground', 'Arctic ocean ice', 'Glacier core'], correctIndex: 1,
    explanation: 'Permafrost is ground that remains frozen for at least two consecutive years.', difficulty: 'medium' },
  { id: 'q23', question: 'How much food produced globally is wasted?', options: ['About 10%', 'About 20%', 'About 33%', 'About 50%'], correctIndex: 2,
    explanation: 'About one-third of all food produced globally is lost or wasted.', difficulty: 'medium' },
  { id: 'q24', question: 'What is the main benefit of mangrove forests?', options: ['Timber production', 'Coastal protection & carbon storage', 'Tourism', 'Mining'], correctIndex: 1,
    explanation: 'Mangroves protect coastlines from storms and store up to 4x more carbon than tropical forests.', difficulty: 'hard' },
  { id: 'q25', question: 'What is "ocean acidification"?', options: ['Oil in oceans', 'Decrease in ocean pH from CO₂', 'Toxic algae blooms', 'Ocean getting warmer'], correctIndex: 1,
    explanation: 'Ocean acidification occurs when CO₂ dissolves in seawater, lowering its pH.', difficulty: 'hard' },
  { id: 'q26', question: 'How many trees are cut down each year globally?', options: ['1 million', '100 million', '3.5 billion', '15 billion'], correctIndex: 3,
    explanation: 'Approximately 15 billion trees are cut down every year worldwide.', difficulty: 'hard' },
  { id: 'q27', question: 'Which pollinator is responsible for 1 in 3 bites of food?', options: ['Butterflies', 'Bees', 'Bats', 'Hummingbirds'], correctIndex: 1,
    explanation: 'Bees are responsible for pollinating about 1/3 of the food we eat.', difficulty: 'easy' },
  { id: 'q28', question: 'What year was the Paris Climate Agreement adopted?', options: ['2010', '2012', '2015', '2020'], correctIndex: 2,
    explanation: 'The Paris Agreement was adopted on December 12, 2015 at COP21.', difficulty: 'medium' },
  { id: 'q29', question: 'What is "composting"?', options: ['Burning waste', 'Decomposing organic matter into soil', 'Burying trash', 'Chemical recycling'], correctIndex: 1,
    explanation: 'Composting is the natural process of decomposing organic waste into nutrient-rich soil.', difficulty: 'easy' },
  { id: 'q30', question: 'Which ocean is the largest?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], correctIndex: 2,
    explanation: 'The Pacific Ocean is the largest, covering about 63 million square miles.', difficulty: 'easy' },
  { id: 'q31', question: 'What is deforestation\'s biggest driver?', options: ['Logging', 'Agriculture', 'Urbanization', 'Mining'], correctIndex: 1,
    explanation: 'Agricultural expansion is the leading cause of deforestation worldwide.', difficulty: 'medium' },
  { id: 'q32', question: 'What temperature increase does the Paris Agreement aim to limit?', options: ['0.5°C', '1.5°C', '3°C', '5°C'], correctIndex: 1,
    explanation: 'The Paris Agreement aims to limit warming to 1.5°C above pre-industrial levels.', difficulty: 'medium' },
  { id: 'q33', question: 'How much oxygen do oceans produce?', options: ['10%', '30%', '50-80%', '95%'], correctIndex: 2,
    explanation: 'Marine organisms, mainly phytoplankton, produce 50-80% of the oxygen in Earth\'s atmosphere.', difficulty: 'hard' },
  { id: 'q34', question: 'What is the most recycled material in the world?', options: ['Plastic', 'Paper', 'Steel', 'Glass'], correctIndex: 2,
    explanation: 'Steel is the most recycled material globally, with about 80-90% recycling rate.', difficulty: 'hard' },
  { id: 'q35', question: 'Which ecosystem stores the most carbon per area?', options: ['Tropical forests', 'Peatlands', 'Grasslands', 'Kelp forests'], correctIndex: 1,
    explanation: 'Peatlands store twice as much carbon as all the world\'s forests combined per unit area.', difficulty: 'hard' },
  { id: 'q36', question: 'What is the primary cause of soil erosion?', options: ['Wind', 'Water runoff', 'Deforestation and agriculture', 'Earthquakes'], correctIndex: 2,
    explanation: 'Human activities like deforestation and intensive agriculture are the leading causes of accelerated soil erosion.', difficulty: 'medium' },
  { id: 'q37', question: 'Which gas is responsible for the smell of rotten eggs near polluted water?', options: ['Carbon monoxide', 'Methane', 'Hydrogen sulfide', 'Ammonia'], correctIndex: 2,
    explanation: 'Hydrogen sulfide (H₂S) produces the characteristic rotten egg smell in polluted or stagnant water.', difficulty: 'medium' },
  { id: 'q38', question: 'What percentage of the world\'s species live in tropical rainforests?', options: ['About 20%', 'About 50%', 'About 70%', 'About 90%'], correctIndex: 1,
    explanation: 'Tropical rainforests are home to roughly 50% of all plant and animal species on Earth despite covering only 6% of land.', difficulty: 'medium' },
  { id: 'q39', question: 'What is "eutrophication"?', options: ['Soil becoming too acidic', 'Excess nutrients causing algal blooms in water', 'Air becoming too dry', 'Forests losing leaves'], correctIndex: 1,
    explanation: 'Eutrophication occurs when excess nutrients (usually nitrogen and phosphorus) cause algal blooms that deplete oxygen in water.', difficulty: 'hard' },
  { id: 'q40', question: 'Which animal is known as a "keystone species" in the ocean?', options: ['Shark', 'Sea otter', 'Dolphin', 'Whale'], correctIndex: 1,
    explanation: 'Sea otters are a keystone species because they control sea urchin populations, which otherwise destroy kelp forests.', difficulty: 'hard' },
  { id: 'q41', question: 'How much water does it take to produce 1 kg of beef?', options: ['500 liters', '2,000 liters', '8,000 liters', '15,000 liters'], correctIndex: 3,
    explanation: 'Producing 1 kg of beef requires approximately 15,000 liters of water when factoring in feed, drinking water, and processing.', difficulty: 'hard' },
  { id: 'q42', question: 'What is the "albedo effect"?', options: ['Heat absorption by oceans', 'Reflection of sunlight by surfaces', 'Wind patterns caused by mountains', 'Melting of polar ice'], correctIndex: 1,
    explanation: 'The albedo effect is the reflection of solar radiation by surfaces like ice and snow. As ice melts, less sunlight is reflected, accelerating warming.', difficulty: 'hard' },
  { id: 'q43', question: 'Which country has the most wind power capacity?', options: ['USA', 'Germany', 'China', 'Denmark'], correctIndex: 2,
    explanation: 'China has the world\'s largest installed wind power capacity, generating over 300 GW.', difficulty: 'medium' },
  { id: 'q44', question: 'What is "biomagnification"?', options: ['Growth of organisms', 'Increasing toxin concentration up the food chain', 'Plant photosynthesis', 'Bacteria multiplication'], correctIndex: 1,
    explanation: 'Biomagnification is the process where toxins become more concentrated as they move up each trophic level in the food chain.', difficulty: 'hard' },
  { id: 'q45', question: 'How long does it take for a glass bottle to decompose?', options: ['100 years', '500 years', '1,000 years', '1 million+ years'], correctIndex: 3,
    explanation: 'Glass can take over 1 million years to decompose in a landfill, though it is 100% recyclable.', difficulty: 'medium' },
  { id: 'q46', question: 'What is the largest desert in the world?', options: ['Sahara', 'Arabian', 'Antarctic', 'Gobi'], correctIndex: 2,
    explanation: 'Antarctica is technically the largest desert, as a desert is defined by precipitation, not temperature. It receives less than 200mm of precipitation per year.', difficulty: 'hard' },
  { id: 'q47', question: 'Which household action saves the most water?', options: ['Shorter showers', 'Fixing leaky faucets', 'Not watering lawns', 'Using a dishwasher'], correctIndex: 2,
    explanation: 'Reducing lawn watering saves the most water for households, as landscape irrigation accounts for nearly 30% of residential water use.', difficulty: 'medium' },
  { id: 'q48', question: 'What are "microplastics"?', options: ['Tiny plastic organisms', 'Plastic fragments less than 5mm', 'Biodegradable plastics', 'Plastic molecules in food'], correctIndex: 1,
    explanation: 'Microplastics are tiny plastic fragments less than 5mm in size, found everywhere from oceans to drinking water to human blood.', difficulty: 'easy' },
  { id: 'q49', question: 'Which type of energy has the smallest carbon footprint per kWh?', options: ['Solar', 'Wind', 'Nuclear', 'Hydropower'], correctIndex: 1,
    explanation: 'Wind energy has the lowest lifecycle carbon footprint at about 11g CO₂/kWh, even lower than solar and nuclear.', difficulty: 'hard' },
  { id: 'q50', question: 'What is a "carbon sink"?', options: ['A place that releases CO₂', 'A place that absorbs more CO₂ than it releases', 'A coal mine', 'An oil refinery'], correctIndex: 1,
    explanation: 'A carbon sink is any natural or artificial reservoir that absorbs and stores more carbon than it releases, like forests and oceans.', difficulty: 'easy' },
  { id: 'q51', question: 'How much of Earth\'s land surface is covered by forests?', options: ['About 10%', 'About 20%', 'About 31%', 'About 50%'], correctIndex: 2,
    explanation: 'Forests cover approximately 31% of Earth\'s land area, totaling about 4 billion hectares.', difficulty: 'medium' },
  { id: 'q52', question: 'What is "acid rain"?', options: ['Rain with pH below 5.6 caused by pollution', 'Normal rainfall in deserts', 'Rain during thunderstorms', 'Highly alkaline rain'], correctIndex: 0,
    explanation: 'Acid rain has a pH below 5.6 and is caused by sulfur dioxide and nitrogen oxides from burning fossil fuels mixing with atmospheric moisture.', difficulty: 'easy' },
  { id: 'q53', question: 'Which insect is most threatened by pesticides worldwide?', options: ['Butterflies', 'Bees', 'Ants', 'Beetles'], correctIndex: 1,
    explanation: 'Bees are particularly vulnerable to neonicotinoid pesticides, leading to colony collapse disorder and declining populations.', difficulty: 'easy' },
  { id: 'q54', question: 'What is the "greenhouse effect"?', options: ['Plants growing in greenhouses', 'Trapping of heat by atmospheric gases', 'Rising sea levels', 'Deforestation effects'], correctIndex: 1,
    explanation: 'The greenhouse effect is the natural process where atmospheric gases trap heat from the Sun, warming Earth\'s surface.', difficulty: 'easy' },
  { id: 'q55', question: 'Which country is the largest emitter of CO₂?', options: ['United States', 'India', 'China', 'Russia'], correctIndex: 2,
    explanation: 'China is the world\'s largest emitter of CO₂, producing about 30% of global emissions.', difficulty: 'easy' },
  { id: 'q56', question: 'What is "desertification"?', options: ['Building deserts for tourism', 'Land degradation in dry areas', 'Planting cacti', 'Desert wildlife migration'], correctIndex: 1,
    explanation: 'Desertification is the process by which fertile land becomes increasingly arid and unproductive due to climate change and human activities.', difficulty: 'medium' },
  { id: 'q57', question: 'How many liters of water does an average shower use per minute?', options: ['2 liters', '5 liters', '9 liters', '15 liters'], correctIndex: 2,
    explanation: 'A standard showerhead uses about 9 liters per minute, while low-flow showerheads use about 6 liters.', difficulty: 'medium' },
  { id: 'q58', question: 'What is "phytoplankton"?', options: ['Small fish', 'Microscopic marine plants', 'Seaweed', 'Coral polyps'], correctIndex: 1,
    explanation: 'Phytoplankton are microscopic marine organisms that photosynthesize and produce 50-80% of Earth\'s oxygen.', difficulty: 'medium' },
  { id: 'q59', question: 'Which layer of the atmosphere contains the ozone layer?', options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], correctIndex: 1,
    explanation: 'The ozone layer is located in the stratosphere, about 15-35 km above Earth\'s surface.', difficulty: 'medium' },
  { id: 'q60', question: 'What percentage of plastic waste is actually recycled globally?', options: ['About 9%', 'About 25%', 'About 50%', 'About 75%'], correctIndex: 0,
    explanation: 'Only about 9% of all plastic ever produced has been recycled. The rest ends up in landfills, incinerated, or polluting the environment.', difficulty: 'hard' },
  { id: 'q61', question: 'What is an "invasive species"?', options: ['Any wild animal', 'A non-native species that causes harm', 'An endangered animal', 'A newly discovered species'], correctIndex: 1,
    explanation: 'An invasive species is a non-native organism that spreads and causes ecological or economic harm in its new environment.', difficulty: 'easy' },
  { id: 'q62', question: 'Which gas makes up most of Earth\'s atmosphere?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], correctIndex: 2,
    explanation: 'Nitrogen makes up about 78% of Earth\'s atmosphere, followed by oxygen at about 21%.', difficulty: 'easy' },
  { id: 'q63', question: 'What is the "water cycle"?', options: ['Water treatment process', 'Continuous movement of water through the environment', 'Ocean currents', 'Plumbing system'], correctIndex: 1,
    explanation: 'The water cycle is the continuous movement of water through evaporation, condensation, precipitation, and collection.', difficulty: 'easy' },
  { id: 'q64', question: 'Which biome has the greatest biodiversity?', options: ['Tundra', 'Temperate forest', 'Tropical rainforest', 'Desert'], correctIndex: 2,
    explanation: 'Tropical rainforests have the greatest biodiversity of any biome, hosting millions of species in complex ecosystems.', difficulty: 'easy' },
  { id: 'q65', question: 'What is "biogas"?', options: ['Natural gas from fossils', 'Gas produced by decomposing organic matter', 'Synthetic fuel', 'Compressed air'], correctIndex: 1,
    explanation: 'Biogas is a renewable fuel produced by the breakdown of organic matter by anaerobic bacteria, mainly composed of methane and CO₂.', difficulty: 'medium' },
  { id: 'q66', question: 'How fast is sea level rising currently?', options: ['1mm per year', '3.3mm per year', '10mm per year', '25mm per year'], correctIndex: 1,
    explanation: 'Global sea level is currently rising at about 3.3mm per year, accelerating due to ice sheet melting and thermal expansion.', difficulty: 'hard' },
  { id: 'q67', question: 'What is "agroforestry"?', options: ['Factory farming', 'Combining trees with crops/livestock', 'Cutting forests for farms', 'Organic farming'], correctIndex: 1,
    explanation: 'Agroforestry integrates trees and shrubs into crop and animal farming systems, improving sustainability and biodiversity.', difficulty: 'medium' },
  { id: 'q68', question: 'Which type of pollution is the leading cause of death worldwide?', options: ['Water pollution', 'Air pollution', 'Soil pollution', 'Noise pollution'], correctIndex: 1,
    explanation: 'Air pollution causes an estimated 7 million premature deaths annually, making it the largest environmental health risk.', difficulty: 'medium' },
  { id: 'q69', question: 'What is "coral bleaching" caused by?', options: ['Cold water', 'Warm water stress', 'Too much sunlight', 'Overfishing'], correctIndex: 1,
    explanation: 'Coral bleaching occurs when stressed corals expel symbiotic algae due to elevated water temperatures, turning white.', difficulty: 'easy' },
  { id: 'q70', question: 'How many plastic bags are used worldwide each year?', options: ['1 million', '1 billion', '500 billion', '5 trillion'], correctIndex: 3,
    explanation: 'An estimated 5 trillion plastic bags are used globally each year, most for only a few minutes before being discarded.', difficulty: 'hard' },
  { id: 'q71', question: 'What is "rewilding"?', options: ['Building wildlife parks', 'Restoring natural processes and species to ecosystems', 'Releasing pets into the wild', 'Creating artificial habitats'], correctIndex: 1,
    explanation: 'Rewilding is a conservation approach focused on restoring natural ecosystems by reintroducing native species and natural processes.', difficulty: 'medium' },
  { id: 'q72', question: 'Which continent has the most biodiversity hotspots?', options: ['Africa', 'Asia', 'South America', 'Asia and Pacific Islands'], correctIndex: 3,
    explanation: 'The Asia-Pacific region contains the most biodiversity hotspots, including the Indo-Burma, Sundaland, and Philippines hotspots.', difficulty: 'hard' },
  { id: 'q73', question: 'What is the main ingredient in most fertilizers?', options: ['Carbon', 'Nitrogen', 'Iron', 'Calcium'], correctIndex: 1,
    explanation: 'Nitrogen is the primary ingredient in most fertilizers, essential for plant growth but harmful in excess due to water pollution.', difficulty: 'medium' },
  { id: 'q74', question: 'How long does a cigarette butt take to decompose?', options: ['1 month', '1 year', '10 years', '25 years'], correctIndex: 2,
    explanation: 'Cigarette butts take about 10 years to decompose and are the most littered item on Earth, leaching toxic chemicals.', difficulty: 'medium' },
  { id: 'q75', question: 'What is "vertical farming"?', options: ['Farming on hills', 'Growing crops in stacked layers indoors', 'Planting tall trees', 'Mountain agriculture'], correctIndex: 1,
    explanation: 'Vertical farming grows crops in vertically stacked layers, often in controlled indoor environments, using up to 95% less water.', difficulty: 'easy' },
  { id: 'q76', question: 'Which ocean current influences European climate the most?', options: ['Kuroshio Current', 'Gulf Stream', 'Antarctic Circumpolar', 'California Current'], correctIndex: 1,
    explanation: 'The Gulf Stream (and its extension, the North Atlantic Drift) carries warm water from the Gulf of Mexico to Europe, keeping it warmer than expected for its latitude.', difficulty: 'medium' },
  { id: 'q77', question: 'What percentage of Earth\'s water is in the oceans?', options: ['50%', '71%', '85%', '97%'], correctIndex: 3,
    explanation: 'About 97% of all water on Earth is saltwater in the oceans, leaving only 3% as freshwater.', difficulty: 'easy' },
  { id: 'q78', question: 'What is "light pollution"?', options: ['UV radiation damage', 'Excessive artificial light affecting ecosystems', 'Sunlight reflecting off buildings', 'Light from wildfires'], correctIndex: 1,
    explanation: 'Light pollution is excessive or misdirected artificial light that disrupts ecosystems, affects wildlife behavior, and obscures stars.', difficulty: 'easy' },
  { id: 'q79', question: 'Which material takes the longest to decompose?', options: ['Styrofoam', 'Glass', 'Aluminum', 'Plastic bags'], correctIndex: 1,
    explanation: 'Glass takes over 1 million years to decompose, making it the longest-lasting common waste material.', difficulty: 'medium' },
  { id: 'q80', question: 'What is "environmental DNA" (eDNA)?', options: ['Genetically modified organisms', 'DNA shed by organisms into their environment', 'Synthetic DNA for conservation', 'DNA of endangered species'], correctIndex: 1,
    explanation: 'Environmental DNA (eDNA) is genetic material shed by organisms into soil, water, or air, used to detect species presence without capturing them.', difficulty: 'hard' },
  { id: 'q81', question: 'How much of the world\'s electricity comes from renewable sources?', options: ['About 10%', 'About 20%', 'About 30%', 'About 50%'], correctIndex: 2,
    explanation: 'Approximately 30% of global electricity now comes from renewable sources, with hydropower, wind, and solar leading.', difficulty: 'medium' },
  { id: 'q82', question: 'What is the "dead zone" in the Gulf of Mexico?', options: ['A hurricane zone', 'An area with too little oxygen for marine life', 'A restricted fishing area', 'A deep ocean trench'], correctIndex: 1,
    explanation: 'The Gulf of Mexico dead zone is a hypoxic area where excess nutrients cause algal blooms that deplete oxygen, killing marine life.', difficulty: 'medium' },
  { id: 'q83', question: 'Which country has the most national parks?', options: ['USA', 'Australia', 'Brazil', 'China'], correctIndex: 1,
    explanation: 'Australia has over 500 national parks, the most of any country, covering about 28 million hectares.', difficulty: 'hard' },
  { id: 'q84', question: 'What is "carbon capture and storage" (CCS)?', options: ['Planting trees', 'Capturing CO₂ from sources and storing it underground', 'Reducing fossil fuel use', 'Building carbon-neutral homes'], correctIndex: 1,
    explanation: 'CCS is a technology that captures CO₂ emissions from industrial sources and stores them underground in geological formations.', difficulty: 'medium' },
  { id: 'q85', question: 'How many species are currently on the IUCN Red List as threatened?', options: ['About 5,000', 'About 15,000', 'About 44,000', 'About 100,000'], correctIndex: 2,
    explanation: 'Over 44,000 species are currently listed as threatened with extinction on the IUCN Red List.', difficulty: 'hard' },
  { id: 'q86', question: 'What is "permaculture"?', options: ['Permanent agriculture in greenhouses', 'Designing sustainable systems that mimic nature', 'Using only perennial crops', 'Farming without machines'], correctIndex: 1,
    explanation: 'Permaculture is a design philosophy that creates sustainable, self-sufficient agricultural systems by mimicking natural ecosystem patterns.', difficulty: 'medium' },
  { id: 'q87', question: 'Which animal helps spread seeds the most in tropical forests?', options: ['Elephants', 'Birds', 'Bats', 'Monkeys'], correctIndex: 0,
    explanation: 'Forest elephants are among the most important seed dispersers in tropical forests, spreading seeds over vast distances through their dung.', difficulty: 'hard' },
  { id: 'q88', question: 'What is "greywater"?', options: ['Polluted river water', 'Recycled wastewater from sinks and showers', 'Rainwater from roofs', 'Water with chemicals'], correctIndex: 1,
    explanation: 'Greywater is gently used water from sinks, showers, and laundry that can be recycled for irrigation and toilet flushing.', difficulty: 'medium' },
  { id: 'q89', question: 'What percentage of the Amazon rainforest is in Brazil?', options: ['About 40%', 'About 50%', 'About 60%', 'About 80%'], correctIndex: 2,
    explanation: 'Brazil contains about 60% of the Amazon rainforest, with the remainder spread across 8 other South American countries.', difficulty: 'medium' },
  { id: 'q90', question: 'What is "urban heat island" effect?', options: ['Volcanic activity in cities', 'Cities being warmer than surrounding rural areas', 'Heat from underground pipes', 'Air conditioning heat output'], correctIndex: 1,
    explanation: 'Urban heat islands occur because cities absorb and retain more heat due to concrete, asphalt, and reduced vegetation.', difficulty: 'medium' },
  { id: 'q91', question: 'Which planet in our solar system has runaway greenhouse effect?', options: ['Mars', 'Venus', 'Jupiter', 'Mercury'], correctIndex: 1,
    explanation: 'Venus has a runaway greenhouse effect with surface temperatures of 465°C, caused by its thick CO₂ atmosphere.', difficulty: 'medium' },
  { id: 'q92', question: 'What is the most energy-efficient form of transportation per passenger-km?', options: ['Electric car', 'Bus', 'Train', 'Bicycle'], correctIndex: 3,
    explanation: 'The bicycle is the most energy-efficient form of transportation, requiring only about 35 calories per mile per passenger.', difficulty: 'easy' },
  { id: 'q93', question: 'What is "bioremediation"?', options: ['Medical treatment with plants', 'Using organisms to clean up pollution', 'Genetic engineering', 'Biological warfare defense'], correctIndex: 1,
    explanation: 'Bioremediation uses microorganisms, fungi, or plants to break down or remove pollutants from contaminated environments.', difficulty: 'hard' },
  { id: 'q94', question: 'How much CO₂ does one tree absorb per year on average?', options: ['5 kg', '22 kg', '100 kg', '500 kg'], correctIndex: 1,
    explanation: 'A mature tree absorbs approximately 22 kg (48 lbs) of CO₂ per year, though this varies by species and conditions.', difficulty: 'medium' },
  { id: 'q95', question: 'What is the world\'s largest wetland?', options: ['Everglades', 'Pantanal', 'Okavango Delta', 'Sundarbans'], correctIndex: 1,
    explanation: 'The Pantanal in South America is the world\'s largest tropical wetland, spanning about 140,000-195,000 km² across Brazil, Bolivia, and Paraguay.', difficulty: 'hard' },
  { id: 'q96', question: 'Which food has the lowest carbon footprint per calorie?', options: ['Chicken', 'Rice', 'Lentils', 'Fish'], correctIndex: 2,
    explanation: 'Lentils and other legumes have among the lowest carbon footprints per calorie of any food, and they also fix nitrogen in soil.', difficulty: 'medium' },
  { id: 'q97', question: 'What is "fast fashion" associated with environmentally?', options: ['Quick delivery', 'Massive textile waste and pollution', 'Efficient manufacturing', 'Recycled clothing'], correctIndex: 1,
    explanation: 'Fast fashion contributes to massive textile waste, water pollution, and accounts for about 10% of global carbon emissions.', difficulty: 'easy' },
  { id: 'q98', question: 'How deep is the deepest point in the ocean?', options: ['About 5 km', 'About 8 km', 'About 11 km', 'About 15 km'], correctIndex: 2,
    explanation: 'The Mariana Trench\'s Challenger Deep is about 11 km (36,000 ft) deep — and even there, microplastics have been found.', difficulty: 'hard' },
  { id: 'q99', question: 'What is "blue carbon"?', options: ['Carbon in the atmosphere', 'Carbon captured by ocean ecosystems', 'Carbon from burning gas', 'Frozen carbon in glaciers'], correctIndex: 1,
    explanation: 'Blue carbon is carbon captured and stored by coastal and marine ecosystems like mangroves, seagrasses, and salt marshes.', difficulty: 'hard' },
  { id: 'q100', question: 'Which country generates the most geothermal energy?', options: ['Japan', 'Iceland', 'USA', 'New Zealand'], correctIndex: 2,
    explanation: 'The USA is the world\'s largest producer of geothermal energy, with most capacity in California and Nevada.', difficulty: 'hard' },
  { id: 'q101', question: 'What percentage of species could be at risk of extinction due to climate change by 2100?', options: ['About 5%', 'About 15%', 'About 25%', 'About 50%'], correctIndex: 2,
    explanation: 'Studies suggest that about 25% of species could face extinction risk by 2100 if current warming trends continue.', difficulty: 'hard' },
  { id: 'q102', question: 'What is the "circular economy"?', options: ['Round shopping centers', 'Economic model that eliminates waste through reuse', 'Currency exchange system', 'Rotating crop farming'], correctIndex: 1,
    explanation: 'A circular economy designs out waste and pollution by keeping products and materials in use through sharing, repairing, and recycling.', difficulty: 'medium' },
  { id: 'q103', question: 'Which bird has the longest migration route?', options: ['Albatross', 'Arctic tern', 'Swallow', 'Golden eagle'], correctIndex: 1,
    explanation: 'The Arctic tern migrates from Arctic to Antarctic and back each year, covering about 70,000 km — the longest migration of any animal.', difficulty: 'medium' },
  { id: 'q104', question: 'What is "ocean thermal energy conversion" (OTEC)?', options: ['Heating the ocean', 'Using temperature differences in ocean water to generate power', 'Cooling systems for ships', 'Underwater volcanoes'], correctIndex: 1,
    explanation: 'OTEC generates electricity by exploiting the temperature difference between warm surface water and cold deep ocean water.', difficulty: 'hard' },
  { id: 'q105', question: 'What is the biggest threat to freshwater biodiversity?', options: ['Climate change', 'Habitat loss and degradation', 'Overfishing', 'Invasive species'], correctIndex: 1,
    explanation: 'Habitat loss and degradation, including dam construction and water diversion, is the primary threat to freshwater biodiversity.', difficulty: 'medium' },
  { id: 'q106', question: 'How much energy can a single wind turbine generate?', options: ['Enough for 10 homes', 'Enough for 500 homes', 'Enough for 1,500 homes', 'Enough for 10,000 homes'], correctIndex: 2,
    explanation: 'A single modern onshore wind turbine can generate enough electricity to power approximately 1,500 average homes.', difficulty: 'medium' },
  { id: 'q107', question: 'What is "green infrastructure"?', options: ['Painted green buildings', 'Natural systems that provide ecological services', 'Electric power grids', 'Environmental regulations'], correctIndex: 1,
    explanation: 'Green infrastructure uses natural systems like wetlands, parks, and green roofs to manage stormwater, reduce heat, and improve air quality.', difficulty: 'easy' },
  { id: 'q108', question: 'Which type of farming produces the least greenhouse gas per calorie?', options: ['Cattle ranching', 'Poultry farming', 'Crop farming', 'Fish farming'], correctIndex: 2,
    explanation: 'Plant-based crop farming produces far fewer greenhouse gases per calorie than any form of animal agriculture.', difficulty: 'easy' },
  { id: 'q109', question: 'What is the "tragedy of the commons"?', options: ['A famous disaster', 'Overuse of shared resources by individuals', 'Failure of public parks', 'Economic recession'], correctIndex: 1,
    explanation: 'The tragedy of the commons describes how individuals acting in self-interest can deplete shared resources, like overfishing or overgrazing.', difficulty: 'medium' },
  { id: 'q110', question: 'How much oxygen does the Amazon rainforest produce?', options: ['About 5% of global O₂', 'About 6% of global O₂', 'About 20% of global O₂', 'About 50% of global O₂'], correctIndex: 1,
    explanation: 'The Amazon produces about 6% of the world\'s oxygen. The "lungs of the Earth" label is somewhat exaggerated — oceans produce most O₂.', difficulty: 'hard' },

  { id: 'q111', question: 'What is \'net zero\' emissions?', options: ['Zero pollution', 'Balancing emitted and removed greenhouse gases', 'No energy use', 'Zero carbon tax'], correctIndex: 1,
    explanation: 'Net zero means balancing the amount of greenhouse gases emitted with the amount removed from the atmosphere.', difficulty: 'easy' },
  { id: 'q112', question: 'What percentage of the world\'s freshwater is in glaciers?', options: ['About 30%', 'About 50%', 'About 69%', 'About 90%'], correctIndex: 2,
    explanation: 'Approximately 69% of the world\'s freshwater is locked in glaciers and ice caps.', difficulty: 'medium' },
  { id: 'q113', question: 'What is \'ecological footprint\'?', options: ['Size of a nature reserve', 'Measure of human demand on ecosystems', 'Animal tracking method', 'Forest coverage area'], correctIndex: 1,
    explanation: 'An ecological footprint measures how much biologically productive land and water an individual or population requires.', difficulty: 'easy' },
  { id: 'q114', question: 'Which country has the most wind turbines?', options: ['Germany', 'USA', 'China', 'India'], correctIndex: 2,
    explanation: 'China has the most installed wind turbines in the world, with over 150,000 turbines in operation.', difficulty: 'medium' },
  { id: 'q115', question: 'What is \'slash-and-burn\' agriculture?', options: ['Efficient modern farming', 'Clearing land by cutting and burning vegetation', 'Desert farming technique', 'Organic pest control'], correctIndex: 1,
    explanation: 'Slash-and-burn is a farming method where vegetation is cut down and burned to clear land, often leading to deforestation and soil degradation.', difficulty: 'easy' },
  { id: 'q116', question: 'How much of Earth\'s surface is covered by water?', options: ['About 50%', 'About 60%', 'About 71%', 'About 85%'], correctIndex: 2,
    explanation: 'Water covers approximately 71% of Earth\'s surface, with oceans holding about 96.5% of all Earth\'s water.', difficulty: 'easy' },
  { id: 'q117', question: 'What is \'thermal pollution\'?', options: ['Air pollution from heaters', 'Excessive heat raising water temperature', 'Heat from volcanoes', 'Sun damage to crops'], correctIndex: 1,
    explanation: 'Thermal pollution occurs when industrial processes discharge heated water into natural water bodies, harming aquatic ecosystems.', difficulty: 'medium' },
  { id: 'q118', question: 'Which tree species absorbs the most CO₂?', options: ['Pine', 'Oak', 'Mangrove', 'Eucalyptus'], correctIndex: 2,
    explanation: 'Mangrove trees absorb up to 4 times more CO₂ per hectare than terrestrial forests, making them exceptional carbon sinks.', difficulty: 'hard' },
  { id: 'q119', question: 'What is \'flyway\' in ecology?', options: ['Insect migration path', 'Bird migration route', 'Wind pattern', 'Airplane corridor'], correctIndex: 1,
    explanation: 'A flyway is a geographic route regularly used by migratory birds, connecting breeding and wintering grounds.', difficulty: 'medium' },
  { id: 'q120', question: 'How many earths would we need if everyone lived like an average American?', options: ['About 2', 'About 3', 'About 5', 'About 8'], correctIndex: 2,
    explanation: 'If everyone on Earth consumed resources like the average American, we would need approximately 5 Earths to sustain us.', difficulty: 'medium' },
  { id: 'q121', question: 'What is \'biochar\'?', options: ['Charcoal from biomass used to improve soil', 'A type of biofuel', 'Burned forest remains', 'Chemical fertilizer'], correctIndex: 0,
    explanation: 'Biochar is a stable form of carbon made from biomass through pyrolysis, used as a soil amendment that also sequesters carbon.', difficulty: 'hard' },
  { id: 'q122', question: 'Which country recycles the most waste?', options: ['Japan', 'Germany', 'Sweden', 'South Korea'], correctIndex: 1,
    explanation: 'Germany has one of the highest recycling rates in the world at about 67%, thanks to strict sorting laws and deposit systems.', difficulty: 'medium' },
  { id: 'q123', question: 'What is \'afforestation\'?', options: ['Removing forests', 'Planting trees where there were none before', 'Studying forests', 'Thinning forest canopy'], correctIndex: 1,
    explanation: 'Afforestation is planting trees on land that has not been forested recently, as opposed to reforestation which replants previously forested areas.', difficulty: 'easy' },
  { id: 'q124', question: 'How much energy does recycling aluminum save compared to making new?', options: ['About 25%', 'About 50%', 'About 75%', 'About 95%'], correctIndex: 3,
    explanation: 'Recycling aluminum saves about 95% of the energy needed to make new aluminum from raw bauxite ore.', difficulty: 'medium' },
  { id: 'q125', question: 'What is \'ocean deoxygenation\'?', options: ['Fish breathing more', 'Decreasing oxygen levels in oceans', 'Algae producing oxygen', 'Deep sea pressure changes'], correctIndex: 1,
    explanation: 'Ocean deoxygenation is the reduction of dissolved oxygen in oceans, caused by climate change and nutrient pollution, creating dead zones.', difficulty: 'hard' },
  { id: 'q126', question: 'Which material is the most recycled in the United States?', options: ['Glass', 'Aluminum cans', 'Paper and cardboard', 'Plastic bottles'], correctIndex: 2,
    explanation: 'Paper and cardboard are the most recycled materials in the US, with a recycling rate of about 68%.', difficulty: 'medium' },
  { id: 'q127', question: 'What is \'ecological succession\'?', options: ['Animal evolution', 'Gradual change in species composition over time', 'Forest fires', 'Species extinction'], correctIndex: 1,
    explanation: 'Ecological succession is the process by which an ecosystem\'s species composition changes over time after a disturbance.', difficulty: 'medium' },
  { id: 'q128', question: 'How long does a banana peel take to decompose?', options: ['1 week', '1 month', '2 years', '10 years'], correctIndex: 2,
    explanation: 'A banana peel takes about 2 years to fully decompose, though this varies by environment and conditions.', difficulty: 'medium' },
  { id: 'q129', question: 'What is \'aquifer depletion\'?', options: ['River drying up', 'Overuse of underground water reserves', 'Ocean evaporation', 'Lake pollution'], correctIndex: 1,
    explanation: 'Aquifer depletion occurs when groundwater is pumped out faster than it can be naturally replenished, threatening water supplies.', difficulty: 'medium' },
  { id: 'q130', question: 'Which ecosystem type has been most degraded by humans?', options: ['Forests', 'Wetlands', 'Grasslands', 'Coral reefs'], correctIndex: 1,
    explanation: 'Over 87% of the world\'s wetlands have been lost since 1700, making them the most degraded ecosystem type.', difficulty: 'hard' },
  { id: 'q131', question: 'What is \'carbon trading\'?', options: ['Selling coal', 'Market system for buying/selling emission permits', 'Carbon fiber manufacturing', 'Trading carbon-rich soil'], correctIndex: 1,
    explanation: 'Carbon trading (cap and trade) is a market-based system where companies buy and sell permits to emit greenhouse gases.', difficulty: 'medium' },
  { id: 'q132', question: 'How much of the world\'s coral reefs have been lost?', options: ['About 10%', 'About 25%', 'About 50%', 'About 75%'], correctIndex: 2,
    explanation: 'Approximately 50% of the world\'s coral reefs have been lost in the last 30 years due to warming, pollution, and acidification.', difficulty: 'hard' },
  { id: 'q133', question: 'What is \'regenerative agriculture\'?', options: ['Factory farming', 'Farming that restores soil health and ecosystems', 'Genetic crop modification', 'Year-round harvesting'], correctIndex: 1,
    explanation: 'Regenerative agriculture focuses on restoring soil health, increasing biodiversity, and sequestering carbon through practices like cover cropping and no-till.', difficulty: 'medium' },
  { id: 'q134', question: 'Which greenhouse gas has the highest warming potential per molecule?', options: ['CO\u2082', 'Methane', 'Nitrous oxide', 'Sulfur hexafluoride'], correctIndex: 3,
    explanation: 'Sulfur hexafluoride (SF₆) has a global warming potential 23,500 times greater than CO₂ over 100 years.', difficulty: 'hard' },
  { id: 'q135', question: 'What is \'watershed\'?', options: ['A water storage facility', 'An area of land that drains to a common water body', 'A waterfall', 'A dam'], correctIndex: 1,
    explanation: 'A watershed is an area of land where all water drains to a common outlet like a river, lake, or ocean.', difficulty: 'easy' },
  { id: 'q136', question: 'How many species of plants are estimated to exist on Earth?', options: ['About 50,000', 'About 150,000', 'About 390,000', 'About 1 million'], correctIndex: 2,
    explanation: 'Scientists estimate there are approximately 390,000 known plant species on Earth, with new ones still being discovered.', difficulty: 'hard' },
  { id: 'q137', question: 'What is \'e-waste\'?', options: ['Energy waste', 'Discarded electronic devices', 'Email spam', 'Expired batteries only'], correctIndex: 1,
    explanation: 'E-waste refers to discarded electronic devices and equipment. Over 50 million tonnes are generated annually, mostly not recycled.', difficulty: 'easy' },
  { id: 'q138', question: 'Which biome has the most permafrost?', options: ['Temperate forest', 'Tundra', 'Boreal forest/taiga', 'Alpine'], correctIndex: 2,
    explanation: 'The boreal forest (taiga) biome contains the most permafrost by area, spanning vast regions of Russia, Canada, and Alaska.', difficulty: 'hard' },
  { id: 'q139', question: 'What is \'biophilia\'?', options: ['Fear of nature', 'Innate human love of nature', 'Study of biology', 'Plant disease'], correctIndex: 1,
    explanation: 'Biophilia is the hypothesis that humans have an innate tendency to seek connections with nature and other living systems.', difficulty: 'medium' },
  { id: 'q140', question: 'How much waste does the average person produce per day?', options: ['About 0.5 kg', 'About 1 kg', 'About 2 kg', 'About 5 kg'], correctIndex: 2,
    explanation: 'The global average is about 0.74 kg per day, but in developed countries it can reach 2 kg or more per person per day.', difficulty: 'medium' },
  { id: 'q141', question: 'What is \'blue economy\'?', options: ['Banking industry', 'Sustainable use of ocean resources', 'Water trading', 'Sky-based energy'], correctIndex: 1,
    explanation: 'The blue economy refers to the sustainable use of ocean resources for economic growth, improved livelihoods, and ocean ecosystem health.', difficulty: 'medium' },
  { id: 'q142', question: 'Which animal is the top predator in most ocean ecosystems?', options: ['Whale', 'Shark', 'Orca', 'Giant squid'], correctIndex: 2,
    explanation: 'Orcas (killer whales) are apex predators in the ocean, with no natural predators and the ability to hunt sharks and whales.', difficulty: 'medium' },
  { id: 'q143', question: 'What is \'green hydrogen\'?', options: ['Hydrogen from natural gas', 'Hydrogen produced using renewable energy', 'Chlorine gas', 'Plant-based fuel'], correctIndex: 1,
    explanation: 'Green hydrogen is produced by splitting water using electricity from renewable sources, making it a zero-emission fuel.', difficulty: 'medium' },
  { id: 'q144', question: 'How old is the oldest known living tree?', options: ['About 1,000 years', 'About 2,500 years', 'About 5,000 years', 'About 10,000 years'], correctIndex: 2,
    explanation: 'Methuselah, a bristlecone pine in California, is over 4,850 years old, making it one of the oldest known living trees.', difficulty: 'hard' },
  { id: 'q145', question: 'What is \'microclimate\'?', options: ['Small weather station', 'Local climate of a small area differing from surroundings', 'Indoor temperature', 'Microscopic organisms\' effect on weather'], correctIndex: 1,
    explanation: 'A microclimate is the climate of a very small or specific area that differs from the surrounding region, like a forest floor or city block.', difficulty: 'easy' },
  { id: 'q146', question: 'Which country has pledged to be carbon negative?', options: ['Norway', 'Bhutan', 'Sweden', 'Costa Rica'], correctIndex: 1,
    explanation: 'Bhutan is the only country that is already carbon negative, absorbing more CO₂ than it produces thanks to its extensive forests.', difficulty: 'hard' },
  { id: 'q147', question: 'What is \'food miles\'?', options: ['Distance food travels from production to consumer', 'Calories in food', 'Farm size measurement', 'Food delivery speed'], correctIndex: 0,
    explanation: 'Food miles measure the distance food travels from where it\'s produced to where it\'s consumed, affecting its carbon footprint.', difficulty: 'easy' },
  { id: 'q148', question: 'How much methane do cows produce per day?', options: ['About 50 liters', 'About 100 liters', 'About 250 liters', 'About 500 liters'], correctIndex: 3,
    explanation: 'A single cow produces about 500 liters of methane per day through digestion, making livestock a significant source of greenhouse gases.', difficulty: 'hard' },
  { id: 'q149', question: 'What is \'environmental justice\'?', options: ['Punishing polluters', 'Fair treatment of all people regarding environmental laws', 'Environmental law enforcement', 'Nature conservation courts'], correctIndex: 1,
    explanation: 'Environmental justice ensures fair treatment and meaningful involvement of all people regardless of race or income in environmental decisions.', difficulty: 'easy' },
  { id: 'q150', question: 'Which renewable energy source is growing the fastest?', options: ['Hydropower', 'Wind', 'Solar', 'Geothermal'], correctIndex: 2,
    explanation: 'Solar energy is the fastest-growing renewable energy source, with capacity doubling approximately every 3 years.', difficulty: 'easy' },
  { id: 'q151', question: 'What is \'trophic cascade\'?', options: ['A waterfall ecosystem', 'Chain of effects when a top predator is removed/added', 'Tropical storm pattern', 'Plant growth cycle'], correctIndex: 1,
    explanation: 'A trophic cascade is an ecological phenomenon where changes in the top predator population ripple down through the food chain.', difficulty: 'hard' },
  { id: 'q152', question: 'How much CO₂ do oceans absorb annually?', options: ['About 1 billion tonnes', 'About 5 billion tonnes', 'About 10 billion tonnes', 'About 25 billion tonnes'], correctIndex: 2,
    explanation: 'Oceans absorb approximately 10 billion tonnes of CO₂ per year, about 25-30% of human emissions.', difficulty: 'hard' },
  { id: 'q153', question: 'What is \'noise pollution\' most harmful to?', options: ['Buildings', 'Marine mammals', 'Soil quality', 'Cloud formation'], correctIndex: 1,
    explanation: 'Marine mammals like whales and dolphins are severely affected by underwater noise pollution from ships and sonar, disrupting their communication.', difficulty: 'medium' },
  { id: 'q154', question: 'Which insect builds the most complex structures?', options: ['Ants', 'Bees', 'Termites', 'Wasps'], correctIndex: 2,
    explanation: 'Termites build mounds up to 9 meters tall with sophisticated ventilation systems that maintain constant temperature and humidity.', difficulty: 'medium' },
  { id: 'q155', question: 'What is \'passive house\' design?', options: ['Abandoned building', 'Ultra-low energy building standard', 'House without electricity', 'Solar-only powered house'], correctIndex: 1,
    explanation: 'Passive house is a building standard achieving 90% reduction in heating/cooling energy through insulation, airtightness, and heat recovery.', difficulty: 'medium' },
  { id: 'q156', question: 'How much of global greenhouse gas emissions come from agriculture?', options: ['About 5%', 'About 10%', 'About 18-20%', 'About 35%'], correctIndex: 2,
    explanation: 'Agriculture accounts for approximately 18-20% of global greenhouse gas emissions including methane from livestock and nitrous oxide from fertilizers.', difficulty: 'medium' },
  { id: 'q157', question: 'What is \'seed banking\'?', options: ['Growing seeds commercially', 'Storing seeds to preserve genetic diversity', 'Planting seeds in banks of rivers', 'Selling rare seeds'], correctIndex: 1,
    explanation: 'Seed banking preserves genetic diversity by storing seeds at low temperatures. The Svalbard Global Seed Vault holds over 1 million varieties.', difficulty: 'easy' },
  { id: 'q158', question: 'Which element is most abundant in Earth\'s atmosphere?', options: ['Oxygen', 'Nitrogen', 'Argon', 'Carbon dioxide'], correctIndex: 1,
    explanation: 'Nitrogen makes up 78.09% of Earth\'s atmosphere, while oxygen is second at 20.95%.', difficulty: 'easy' },
  { id: 'q159', question: 'What is \'environmental remediation\'?', options: ['Environmental education', 'Cleaning up contaminated sites', 'Nature photography', 'Building nature reserves'], correctIndex: 1,
    explanation: 'Environmental remediation is the process of removing pollutants or contaminants from soil, groundwater, sediment, or surface water.', difficulty: 'medium' },
  { id: 'q160', question: 'How many trees does it take to offset one person\'s annual CO₂ emissions?', options: ['About 5', 'About 15', 'About 50', 'About 100'], correctIndex: 2,
    explanation: 'It takes roughly 50 trees to absorb the average person\'s annual CO₂ emissions (about 4 tonnes globally, 16 tonnes in the US).', difficulty: 'medium' },
  { id: 'q161', question: 'What is the \'Coriolis effect\'?', options: ['Tidal patterns', 'Deflection of moving objects due to Earth\'s rotation', 'Volcanic eruption pattern', 'Coral growth pattern'], correctIndex: 1,
    explanation: 'The Coriolis effect causes moving air and water to curve due to Earth\'s rotation, influencing wind patterns and ocean currents.', difficulty: 'hard' },
  { id: 'q162', question: 'Which country uses the most renewable energy as percentage of total?', options: ['Germany', 'Norway', 'Iceland', 'Costa Rica'], correctIndex: 2,
    explanation: 'Iceland generates nearly 100% of its electricity from renewable sources (geothermal and hydropower).', difficulty: 'hard' },
  { id: 'q163', question: 'What is \'overexploitation\'?', options: ['Too many nature reserves', 'Harvesting species faster than they can reproduce', 'Excessive exploration', 'Over-studying ecosystems'], correctIndex: 1,
    explanation: 'Overexploitation means harvesting a renewable resource (fish, timber, wildlife) faster than it can naturally replenish itself.', difficulty: 'easy' },
  { id: 'q164', question: 'How much of the Earth\'s land is used for agriculture?', options: ['About 15%', 'About 25%', 'About 38%', 'About 55%'], correctIndex: 2,
    explanation: 'Approximately 38% of Earth\'s land surface is used for agriculture, with about one-third for crops and two-thirds for grazing.', difficulty: 'medium' },
  { id: 'q165', question: 'What is \'biomass energy\'?', options: ['Nuclear energy from cells', 'Energy from organic materials like wood and crops', 'Battery power', 'Muscle energy'], correctIndex: 1,
    explanation: 'Biomass energy is produced from organic materials such as wood, crop residues, and animal waste through burning, gasification, or fermentation.', difficulty: 'easy' },
  { id: 'q166', question: 'Which ocean zone has the most biodiversity?', options: ['Open ocean (pelagic)', 'Deep sea (abyssal)', 'Coral reef (neritic)', 'Polar waters'], correctIndex: 2,
    explanation: 'Coral reefs in the neritic zone support the highest marine biodiversity, often called the \'rainforests of the sea\'.', difficulty: 'medium' },
  { id: 'q167', question: 'What is \'edge effect\' in ecology?', options: ['Cliff erosion', 'Increased biodiversity where two habitats meet', 'Deforestation boundary', 'Species at risk of extinction'], correctIndex: 1,
    explanation: 'The edge effect describes the increased species diversity and abundance found at the boundary (ecotone) where two ecosystems meet.', difficulty: 'hard' },
  { id: 'q168', question: 'How much plastic enters the ocean each year?', options: ['About 1 million tonnes', 'About 4 million tonnes', 'About 8-12 million tonnes', 'About 50 million tonnes'], correctIndex: 2,
    explanation: 'An estimated 8-12 million metric tonnes of plastic enter the ocean annually, equivalent to a garbage truck of plastic every minute.', difficulty: 'medium' },
  { id: 'q169', question: 'What is \'silviculture\'?', options: ['Silver mining', 'Growing and managing forests', 'Cloud seeding', 'Silkworm farming'], correctIndex: 1,
    explanation: 'Silviculture is the practice of managing forest growth, composition, and health to meet specific objectives like timber or conservation.', difficulty: 'hard' },
  { id: 'q170', question: 'Which bird species was brought back from near extinction?', options: ['Dodo', 'California condor', 'Passenger pigeon', 'Great auk'], correctIndex: 1,
    explanation: 'The California condor was reduced to 27 individuals in 1987 but has been brought back to over 500 through captive breeding programs.', difficulty: 'medium' },
  { id: 'q171', question: 'What is \'xeriscaping\'?', options: ['Desert exploration', 'Landscaping that reduces water use', 'X-ray scanning of soil', 'Underground farming'], correctIndex: 1,
    explanation: 'Xeriscaping is a landscaping approach using drought-resistant plants and efficient irrigation to minimize water use.', difficulty: 'medium' },
  { id: 'q172', question: 'How much energy does a typical solar panel convert from sunlight?', options: ['About 5-10%', 'About 15-22%', 'About 40-50%', 'About 60-70%'], correctIndex: 1,
    explanation: 'Most commercial solar panels convert about 15-22% of sunlight into electricity, with premium panels reaching up to 23%.', difficulty: 'medium' },
  { id: 'q173', question: 'What is \'environmental indicator species\'?', options: ['Most common species in an area', 'Species whose health reflects ecosystem condition', 'Largest species in a habitat', 'Recently discovered species'], correctIndex: 1,
    explanation: 'Indicator species are organisms whose presence, absence, or abundance reflects the health and condition of their ecosystem.', difficulty: 'easy' },
  { id: 'q174', question: 'Which country has the longest coastline?', options: ['Australia', 'Russia', 'Canada', 'Indonesia'], correctIndex: 2,
    explanation: 'Canada has the longest coastline in the world at approximately 202,080 km, due to its many Arctic islands.', difficulty: 'medium' },
  { id: 'q175', question: 'What is \'soil salinization\'?', options: ['Adding salt to soil for farming', 'Buildup of salts in soil reducing fertility', 'Soil testing method', 'Beach sand formation'], correctIndex: 1,
    explanation: 'Soil salinization is the accumulation of water-soluble salts in soil, often from irrigation, that reduces crop productivity.', difficulty: 'medium' },
  { id: 'q176', question: 'How long can a seed remain viable in a seed bank?', options: ['About 10 years', 'About 50 years', 'About 200 years', 'Thousands of years'], correctIndex: 3,
    explanation: 'Some seeds can remain viable for thousands of years under proper storage conditions. A 2,000-year-old date palm seed was successfully germinated.', difficulty: 'hard' },
  { id: 'q177', question: 'What is \'gray water recycling\'?', options: ['Industrial waste treatment', 'Reusing water from sinks and showers', 'Filtering river water', 'Desalination'], correctIndex: 1,
    explanation: 'Gray water recycling reuses water from sinks, showers, and laundry for non-potable purposes like irrigation and toilet flushing.', difficulty: 'easy' },
  { id: 'q178', question: 'Which ecosystem provides the most value in ecosystem services?', options: ['Forests', 'Coral reefs', 'Wetlands', 'Grasslands'], correctIndex: 2,
    explanation: 'Wetlands provide the highest value in ecosystem services per hectare including flood protection, water purification, and carbon storage.', difficulty: 'hard' },
  { id: 'q179', question: 'What is \'precision agriculture\'?', options: ['Very small farms', 'Using technology to optimize crop management', 'Exact measurement of rainfall', 'Hand-picking crops'], correctIndex: 1,
    explanation: 'Precision agriculture uses GPS, sensors, drones, and data analytics to optimize crop management, reducing waste and environmental impact.', difficulty: 'easy' },
  { id: 'q180', question: 'How much of the world\'s ice is in Greenland?', options: ['About 2%', 'About 5%', 'About 8%', 'About 10%'], correctIndex: 3,
    explanation: 'Greenland holds about 10% of the world\'s total ice, and its ice sheet contains enough water to raise global sea levels by about 7.4 meters.', difficulty: 'hard' },
  { id: 'q181', question: 'What is \'closed-loop recycling\'?', options: ['Recycling in enclosed buildings', 'Recycling material back into the same product', 'Circular conveyor belt recycling', 'Automated sorting systems'], correctIndex: 1,
    explanation: 'Closed-loop recycling means recycling a product back into the same type of product, like recycling an aluminum can into a new aluminum can.', difficulty: 'medium' },
  { id: 'q182', question: 'Which animal helps control mosquito populations naturally?', options: ['Frogs', 'Bats', 'Dragonflies', 'All of these'], correctIndex: 3,
    explanation: 'Frogs, bats, and dragonflies all prey on mosquitoes. A single bat can eat up to 1,000 mosquitoes per hour.', difficulty: 'easy' },
  { id: 'q183', question: 'What is \'peak oil\'?', options: ['Highest oil price', 'Point of maximum global oil production rate', 'Oil found on mountaintops', 'Best quality oil'], correctIndex: 1,
    explanation: 'Peak oil is the theoretical point when global oil production reaches its maximum rate, after which production declines.', difficulty: 'medium' },
  { id: 'q184', question: 'How much of global fishing stocks are overexploited?', options: ['About 10%', 'About 20%', 'About 34%', 'About 50%'], correctIndex: 2,
    explanation: 'About 34% of global fish stocks are overfished (harvested beyond biological sustainability), with another 60% fished at maximum sustainable levels.', difficulty: 'hard' },
  { id: 'q185', question: 'What is \'symbiosis\'?', options: ['Competition between species', 'Close long-term interaction between species', 'Species migration', 'Animal communication'], correctIndex: 1,
    explanation: 'Symbiosis is a close, long-term biological interaction between two different species, which can be mutualistic, parasitic, or commensal.', difficulty: 'easy' },
  { id: 'q186', question: 'Which country has banned single-use plastics most comprehensively?', options: ['USA', 'Rwanda', 'Japan', 'Australia'], correctIndex: 1,
    explanation: 'Rwanda banned single-use plastic bags in 2008 and is often cited as having one of the world\'s most comprehensive plastic bans.', difficulty: 'hard' },
  { id: 'q187', question: 'What is \'rainwater harvesting\'?', options: ['Cloud seeding', 'Collecting and storing rainwater for later use', 'Measuring rainfall', 'Preventing flooding'], correctIndex: 1,
    explanation: 'Rainwater harvesting involves collecting rainwater from roofs and other surfaces for storage and later use in irrigation or household tasks.', difficulty: 'easy' },
  { id: 'q188', question: 'How fast is the Arctic sea ice declining?', options: ['About 1% per decade', 'About 5% per decade', 'About 13% per decade', 'About 25% per decade'], correctIndex: 2,
    explanation: 'Arctic sea ice is declining at approximately 13% per decade relative to the 1981-2010 average, with summer ice decreasing even faster.', difficulty: 'hard' },
  { id: 'q189', question: 'What is \'environmental literacy\'?', options: ['Reading about nature', 'Understanding environmental issues and taking action', 'Labeling eco products', 'Nature writing skills'], correctIndex: 1,
    explanation: 'Environmental literacy is the ability to understand environmental issues and make informed, responsible decisions about the natural world.', difficulty: 'easy' },
  { id: 'q190', question: 'Which natural disaster is most influenced by climate change?', options: ['Earthquakes', 'Hurricanes/cyclones', 'Tsunamis', 'Volcanic eruptions'], correctIndex: 1,
    explanation: 'Hurricanes and cyclones are most intensified by climate change, as warmer ocean water provides more energy for these storms.', difficulty: 'easy' },
  { id: 'q191', question: 'What is \'ecological niche\'?', options: ['A small habitat', 'The role a species plays in its ecosystem', 'An endangered area', 'A decorative habitat feature'], correctIndex: 1,
    explanation: 'An ecological niche describes the role, position, and function of a species within its ecosystem, including its habitat, diet, and interactions.', difficulty: 'easy' },
  { id: 'q192', question: 'How many gigatons of ice does Greenland lose per year?', options: ['About 50', 'About 150', 'About 280', 'About 500'], correctIndex: 2,
    explanation: 'Greenland is losing approximately 280 billion tonnes of ice per year, contributing significantly to sea level rise.', difficulty: 'hard' },
  { id: 'q193', question: 'What is \'phytoremediation\'?', options: ['Plant photography', 'Using plants to clean up contaminated environments', 'Plant-based medicine', 'Greenhouse gardening'], correctIndex: 1,
    explanation: 'Phytoremediation uses living plants to remove, degrade, or contain contaminants in soil, water, and air.', difficulty: 'hard' },
  { id: 'q194', question: 'Which country has the most solar panels per capita?', options: ['China', 'USA', 'Australia', 'Germany'], correctIndex: 2,
    explanation: 'Australia has the highest solar panel adoption per capita, with about 30% of homes having rooftop solar installations.', difficulty: 'hard' },
  { id: 'q195', question: 'What is \'albedo\'?', options: ['A bird species', 'The reflectivity of a surface', 'A weather pattern', 'A soil type'], correctIndex: 1,
    explanation: 'Albedo is the measure of how much light a surface reflects. Ice has high albedo (reflects sunlight), while dark surfaces have low albedo (absorb heat).', difficulty: 'medium' },
  { id: 'q196', question: 'How many species of fungi are estimated to exist?', options: ['About 50,000', 'About 150,000', 'About 500,000', 'About 2-4 million'], correctIndex: 3,
    explanation: 'Scientists estimate 2-4 million fungal species exist on Earth, but only about 150,000 have been formally described.', difficulty: 'hard' },
  { id: 'q197', question: 'What is \'carbon neutrality\'?', options: ['Having no carbon in products', 'Achieving net zero CO\u2082 emissions', 'Using carbon-free materials', 'Carbon tax exemption'], correctIndex: 1,
    explanation: 'Carbon neutrality means achieving net zero CO₂ emissions by balancing carbon released with an equivalent amount offset or sequestered.', difficulty: 'easy' },
  { id: 'q198', question: 'Which plant grows fastest in the world?', options: ['Sunflower', 'Bamboo', 'Kudzu', 'Eucalyptus'], correctIndex: 1,
    explanation: 'Bamboo is the fastest-growing plant, with some species growing up to 91 cm (36 inches) per day under optimal conditions.', difficulty: 'easy' },
  { id: 'q199', question: 'What is \'marine protected area\' (MPA)?', options: ['A dock for navy ships', 'A zone with restricted human activity to conserve marine life', 'A whale watching area', 'An underwater research lab'], correctIndex: 1,
    explanation: 'Marine protected areas are designated zones where human activities are regulated to protect marine ecosystems and biodiversity.', difficulty: 'easy' },
  { id: 'q200', question: 'How much water does agriculture use globally?', options: ['About 30%', 'About 50%', 'About 70%', 'About 90%'], correctIndex: 2,
    explanation: 'Agriculture accounts for approximately 70% of global freshwater withdrawals, making it the largest consumer of water resources.', difficulty: 'medium' },
];

// ─── DAILY CHALLENGES ─────────────────────────────────────
interface ChallengeTemplate {
  title: string; description: (target: number) => string; emoji: string;
  stat: string; minTarget: number; maxTarget: number;
  reward: (target: number) => { leaves: number; energy: number; research: number };
}

const CHALLENGE_POOL: ChallengeTemplate[] = [
  // Building challenges
  { title: 'City Planner', description: (t) => `Place ${t} structures today`, emoji: '🏗️', stat: 'sessionBuildingsPlaced', minTarget: 3, maxTarget: 8,
    reward: (t) => ({ leaves: t * 60, energy: t * 20, research: t * 5 }) },
  { title: 'Urban Architect', description: (t) => `Construct ${t} new buildings`, emoji: '🏙️', stat: 'sessionBuildingsPlaced', minTarget: 4, maxTarget: 10,
    reward: (t) => ({ leaves: t * 50, energy: t * 25, research: t * 8 }) },
  { title: 'Green Builder', description: (t) => `Place ${t} eco-friendly structures`, emoji: '🏡', stat: 'sessionBuildingsPlaced', minTarget: 2, maxTarget: 6,
    reward: (t) => ({ leaves: t * 70, energy: t * 15, research: t * 10 }) },
  { title: 'Infrastructure Expert', description: (t) => `Build ${t} new structures for your city`, emoji: '🔨', stat: 'sessionBuildingsPlaced', minTarget: 5, maxTarget: 12,
    reward: (t) => ({ leaves: t * 45, energy: t * 30, research: t * 5 }) },
  { title: 'Settlement Founder', description: (t) => `Establish ${t} structures in your world`, emoji: '🏘️', stat: 'sessionBuildingsPlaced', minTarget: 3, maxTarget: 7,
    reward: (t) => ({ leaves: t * 55, energy: t * 18, research: t * 12 }) },
  { title: 'Expansion Director', description: (t) => `Expand with ${t} new buildings`, emoji: '📐', stat: 'sessionBuildingsPlaced', minTarget: 4, maxTarget: 9,
    reward: (t) => ({ leaves: t * 65, energy: t * 22, research: t * 6 }) },
  // Tree challenges
  { title: 'Tree Hugger', description: (t) => `Plant ${t} trees today`, emoji: '🌲', stat: 'sessionTreesPlaced', minTarget: 2, maxTarget: 5,
    reward: (t) => ({ leaves: t * 80, energy: t * 15, research: t * 10 }) },
  { title: 'Forest Guardian', description: (t) => `Grow ${t} new trees`, emoji: '🌳', stat: 'sessionTreesPlaced', minTarget: 3, maxTarget: 7,
    reward: (t) => ({ leaves: t * 70, energy: t * 10, research: t * 15 }) },
  { title: 'Reforestation Hero', description: (t) => `Plant ${t} trees to restore the forest`, emoji: '🌱', stat: 'sessionTreesPlaced', minTarget: 2, maxTarget: 6,
    reward: (t) => ({ leaves: t * 90, energy: t * 12, research: t * 8 }) },
  { title: 'Nature Restorer', description: (t) => `Add ${t} trees to your ecosystem`, emoji: '🍃', stat: 'sessionTreesPlaced', minTarget: 3, maxTarget: 5,
    reward: (t) => ({ leaves: t * 85, energy: t * 20, research: t * 5 }) },
  { title: 'Carbon Offset Champion', description: (t) => `Plant ${t} carbon-absorbing trees`, emoji: '🌿', stat: 'sessionTreesPlaced', minTarget: 2, maxTarget: 8,
    reward: (t) => ({ leaves: t * 75, energy: t * 18, research: t * 12 }) },
  // Upgrade challenges
  { title: 'Researcher', description: (t) => `Buy ${t} upgrades today`, emoji: '🔬', stat: 'sessionUpgradesBought', minTarget: 1, maxTarget: 3,
    reward: (t) => ({ leaves: t * 100, energy: t * 80, research: t * 40 }) },
  { title: 'Tech Innovator', description: (t) => `Purchase ${t} research upgrades`, emoji: '💡', stat: 'sessionUpgradesBought', minTarget: 1, maxTarget: 4,
    reward: (t) => ({ leaves: t * 90, energy: t * 70, research: t * 50 }) },
  { title: 'Science Pioneer', description: (t) => `Unlock ${t} new technologies`, emoji: '⚗️', stat: 'sessionUpgradesBought', minTarget: 2, maxTarget: 3,
    reward: (t) => ({ leaves: t * 120, energy: t * 60, research: t * 45 }) },
  { title: 'Lab Director', description: (t) => `Invest in ${t} research upgrades`, emoji: '🧪', stat: 'sessionUpgradesBought', minTarget: 1, maxTarget: 3,
    reward: (t) => ({ leaves: t * 110, energy: t * 90, research: t * 35 }) },
  { title: 'R&D Manager', description: (t) => `Fund ${t} technological advances`, emoji: '📊', stat: 'sessionUpgradesBought', minTarget: 1, maxTarget: 2,
    reward: (t) => ({ leaves: t * 150, energy: t * 100, research: t * 55 }) },
  // Quiz challenges
  { title: 'Ecology Expert', description: (t) => `Answer ${t} quiz questions correctly`, emoji: '🧠', stat: 'sessionQuizCorrect', minTarget: 1, maxTarget: 3,
    reward: (t) => ({ leaves: t * 120, energy: t * 40, research: t * 30 }) },
  { title: 'Knowledge Seeker', description: (t) => `Get ${t} correct quiz answers`, emoji: '📚', stat: 'sessionQuizCorrect', minTarget: 2, maxTarget: 4,
    reward: (t) => ({ leaves: t * 100, energy: t * 35, research: t * 25 }) },
  { title: 'Quiz Master', description: (t) => `Correctly answer ${t} ecology questions`, emoji: '🎓', stat: 'sessionQuizCorrect', minTarget: 1, maxTarget: 3,
    reward: (t) => ({ leaves: t * 130, energy: t * 45, research: t * 35 }) },
  { title: 'Eco Scholar', description: (t) => `Prove your knowledge with ${t} correct answers`, emoji: '🏅', stat: 'sessionQuizCorrect', minTarget: 2, maxTarget: 3,
    reward: (t) => ({ leaves: t * 110, energy: t * 50, research: t * 40 }) },
  // Minigame challenges
  { title: 'Mini-Game Enthusiast', description: (t) => `Complete ${t} mini-games`, emoji: '🎮', stat: 'sessionMinigamesPlayed', minTarget: 1, maxTarget: 3,
    reward: (t) => ({ leaves: t * 100, energy: t * 50, research: t * 20 }) },
  { title: 'Arcade Champion', description: (t) => `Play and complete ${t} mini-games`, emoji: '🕹️', stat: 'sessionMinigamesPlayed', minTarget: 2, maxTarget: 3,
    reward: (t) => ({ leaves: t * 120, energy: t * 60, research: t * 25 }) },
  { title: 'Game Master', description: (t) => `Finish ${t} mini-games for extra rewards`, emoji: '🏆', stat: 'sessionMinigamesPlayed', minTarget: 1, maxTarget: 2,
    reward: (t) => ({ leaves: t * 150, energy: t * 70, research: t * 30 }) },
  { title: 'Active Player', description: (t) => `Complete ${t} mini-game sessions`, emoji: '⭐', stat: 'sessionMinigamesPlayed', minTarget: 2, maxTarget: 3,
    reward: (t) => ({ leaves: t * 90, energy: t * 55, research: t * 28 }) },
];

// Seeded random number generator for deterministic daily challenges
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function getDailyChallenges(date: string): DailyChallenge[] {
  const parts = date.split('-');
  const seed = parseInt(parts[0]) * 10000 + parseInt(parts[1]) * 100 + parseInt(parts[2]);
  const rng = seededRandom(seed);

  // Group challenges by stat type to ensure variety
  const statGroups: Record<string, number[]> = {};
  CHALLENGE_POOL.forEach((c, i) => {
    if (!statGroups[c.stat]) statGroups[c.stat] = [];
    statGroups[c.stat].push(i);
  });

  const statTypes = Object.keys(statGroups);
  const selected: DailyChallenge[] = [];
  const usedStats = new Set<string>();

  // Pick 3 challenges from different stat categories
  for (let i = 0; i < 3; i++) {
    // Pick a stat type we haven't used yet
    const availableStats = statTypes.filter(s => !usedStats.has(s));
    const statIdx = Math.floor(rng() * availableStats.length);
    const stat = availableStats[statIdx];
    usedStats.add(stat);

    // Pick a challenge template from this group
    const group = statGroups[stat];
    const templateIdx = Math.floor(rng() * group.length);
    const template = CHALLENGE_POOL[group[templateIdx]];

    // Determine target based on seed
    const range = template.maxTarget - template.minTarget;
    const target = template.minTarget + Math.floor(rng() * (range + 1));

    selected.push({
      id: `daily-${date}-${i + 1}`,
      title: template.title,
      description: template.description(target),
      emoji: template.emoji,
      target,
      stat: template.stat,
      reward: template.reward(target),
    });
  }

  return selected;
}
