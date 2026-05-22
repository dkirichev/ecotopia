'use client';

import { useGameStore } from '@/game/store';
import { WORLDS, WORLD_ORDER, BUILDINGS, TERRAIN_BG_COLORS } from '@/game/data';
import { WorldId, TerrainType } from '@/game/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

// World card theme configs
const WORLD_THEMES: Record<WorldId, {
  gradient: string;
  border: string;
  glow: string;
  textColor: string;
  accentBg: string;
  lockOverlay: string;
}> = {
  grasslands: {
    gradient: 'from-emerald-900/80 via-green-900/60 to-emerald-950/80',
    border: 'border-emerald-600/40',
    glow: 'shadow-emerald-500/20',
    textColor: 'text-emerald-300',
    accentBg: 'bg-emerald-700/30',
    lockOverlay: '',
  },
  ocean: {
    gradient: 'from-blue-900/80 via-cyan-900/60 to-blue-950/80',
    border: 'border-blue-600/30',
    glow: 'shadow-blue-500/20',
    textColor: 'text-blue-300',
    accentBg: 'bg-blue-700/30',
    lockOverlay: 'bg-blue-950/40',
  },
  arctic: {
    gradient: 'from-cyan-900/80 via-sky-900/60 to-cyan-950/80',
    border: 'border-cyan-600/30',
    glow: 'shadow-cyan-500/20',
    textColor: 'text-cyan-300',
    accentBg: 'bg-cyan-700/30',
    lockOverlay: 'bg-cyan-950/40',
  },
  jungle: {
    gradient: 'from-green-900/80 via-emerald-900/60 to-green-950/80',
    border: 'border-green-600/30',
    glow: 'shadow-green-500/20',
    textColor: 'text-green-300',
    accentBg: 'bg-green-700/30',
    lockOverlay: 'bg-green-950/40',
  },
  volcanic: {
    gradient: 'from-red-950/90 via-orange-950/70 to-red-950/90',
    border: 'border-red-800/40',
    glow: 'shadow-red-600/30',
    textColor: 'text-orange-400',
    accentBg: 'bg-red-800/30',
    lockOverlay: 'bg-red-950/60',
  },
};

function TerrainPreview({ worldId, locked }: { worldId: WorldId; locked: boolean }) {
  const world = WORLDS[worldId];
  const terrainGrid = useMemo(() => {
    const grid: TerrainType[][] = [];
    const totalWeight = world.terrainWeights.reduce((s, tw) => s + tw.weight, 0);
    for (let r = 0; r < 4; r++) {
      const row: TerrainType[] = [];
      for (let c = 0; c < 6; c++) {
        let rand = Math.random() * totalWeight;
        let chosen: TerrainType = world.terrainWeights[0].type;
        for (const tw of world.terrainWeights) {
          rand -= tw.weight;
          if (rand <= 0) { chosen = tw.type; break; }
        }
        row.push(chosen);
      }
      grid.push(row);
    }
    return grid;
  }, [worldId]);

  return (
    <div className={`grid grid-cols-6 gap-px rounded-lg overflow-hidden ${locked ? 'opacity-30 blur-[2px]' : ''}`}>
      {terrainGrid.flat().map((t, i) => (
        <div
          key={i}
          className="w-5 h-4 rounded-[2px]"
          style={{ backgroundColor: TERRAIN_BG_COLORS[t] }}
        />
      ))}
    </div>
  );
}

function WorldExclusiveBuildings({ worldId }: { worldId: WorldId }) {
  const { tBuilding } = useGameTranslations();
  const exclusiveBuildings = useMemo(() =>
    Object.values(BUILDINGS).filter(b => b.worldExclusive === worldId).slice(0, 4),
    [worldId]
  );

  return (
    <div className="flex gap-1.5 flex-wrap">
      {exclusiveBuildings.map(b => (
        <span
          key={b.id}
          className="inline-flex items-center gap-0.5 bg-white/5 rounded-md px-1.5 py-0.5 text-[10px] text-gray-400"
          title={tBuilding(b.id, 'name') ?? b.name}
        >
          <span className="text-xs">{b.emoji}</span>
          {tBuilding(b.id, 'name') ?? b.name}
        </span>
      ))}
    </div>
  );
}

function VolcanicParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full"
          style={{
            left: `${10 + Math.random() * 80}%`,
            bottom: '0%',
            backgroundColor: i % 2 === 0 ? '#f97316' : '#ef4444',
          }}
          animate={{
            y: [0, -60 - Math.random() * 40],
            opacity: [0.8, 0],
            scale: [1, 0.3],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: i * 0.4,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
      {/* Smoke wisps */}
      {Array.from({ length: 3 }).map((_, i) => (
        <motion.div
          key={`smoke-${i}`}
          className="absolute w-8 h-8 rounded-full bg-gray-500/10 blur-md"
          style={{
            left: `${20 + i * 25}%`,
            bottom: '10%',
          }}
          animate={{
            y: [0, -80],
            opacity: [0.3, 0],
            scale: [0.5, 1.5],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: i * 1.5,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}

function WorldCard({
  worldId,
  index,
  playerLevel,
  unlockedWorlds,
  onSelect,
}: {
  worldId: WorldId;
  index: number;
  playerLevel: number;
  unlockedWorlds: string[];
  onSelect: (id: WorldId) => void;
}) {
  const world = WORLDS[worldId];
  const theme = WORLD_THEMES[worldId];
  const { t } = useLanguage();
  const { tWorld } = useGameTranslations();
  const unlocked = playerLevel >= world.unlockLevel || unlockedWorlds.includes(worldId);
  const isVolcanic = worldId === 'volcanic';
  const isMystery = isVolcanic && !unlocked;

  const sneakPeekDescriptions: Record<WorldId, string> = {
    grasslands: world.description,
    ocean: 'Dive beneath the waves to rebuild coral reefs, clean ocean pollution, and harness tidal power.',
    arctic: 'Brave the frozen frontier — study ice cores, protect penguins, and fight glacial melt.',
    jungle: 'Explore the dense canopy, discover medicinal plants, and protect endangered wildlife.',
    volcanic: 'A mysterious world awaits...',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.15 + index * 0.1, duration: 0.5, ease: 'easeOut' }}
      whileHover={unlocked ? { scale: 1.02, y: -4 } : { scale: 1.01 }}
      className={`relative group rounded-2xl border backdrop-blur-sm overflow-hidden transition-shadow duration-300
        bg-gradient-to-br ${theme.gradient} ${theme.border}
        ${unlocked ? `cursor-pointer shadow-xl hover:shadow-2xl ${theme.glow}` : 'cursor-default shadow-lg'}
      `}
      onClick={() => unlocked && onSelect(worldId)}
    >
      {/* Lock overlay for locked worlds */}
      {!unlocked && theme.lockOverlay && (
        <div className={`absolute inset-0 ${theme.lockOverlay} z-10 rounded-2xl`} />
      )}

      {/* Volcanic particles */}
      {isMystery && <VolcanicParticles />}

      <div className="relative z-20 p-3 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">
              {isMystery ? '❓' : unlocked ? world.emoji : '🔒'}
            </span>
            <div>
              <h3 className={`text-lg font-bold ${theme.textColor}`}>
                {isMystery ? '???' : tWorld(worldId, 'name') ?? world.name}
              </h3>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">
                {unlocked
                  ? t('world.unlocked')
                  : t('world.unlocksAt', { level: String(world.unlockLevel) })
                }
              </p>
            </div>
          </div>
          {unlocked && (
            <motion.div
              className="bg-emerald-500/20 border border-emerald-500/40 rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('world.play')}
            </motion.div>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-gray-400 mb-3 leading-relaxed">
          {isMystery
            ? 'A mysterious world shrouded in fire and shadow awaits the most dedicated eco-restorers…'
            : tWorld(worldId, 'description') ?? sneakPeekDescriptions[worldId]}
        </p>

        {/* Terrain preview */}
        <div className="mb-3">
          <TerrainPreview worldId={worldId} locked={!unlocked} />
        </div>

        {/* World-exclusive buildings sneak peek (for locked-but-revealed worlds) */}
        {!isMystery && (
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 font-medium">
              {unlocked ? t('world.exclusiveStructures') : t('world.sneakPeek')}
            </p>
            <WorldExclusiveBuildings worldId={worldId} />
          </div>
        )}

        {/* Mystery teaser for volcanic */}
        {isMystery && (
          <div className="flex items-center gap-2 mt-2">
            <motion.span
              className="text-orange-500/80 text-lg"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🔥
            </motion.span>
            <span className="text-[11px] text-orange-400/60 italic">
              Extreme terrain with untapped potential…
            </span>
            <motion.span
              className="text-orange-500/80 text-lg"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              🔥
            </motion.span>
          </div>
        )}

        {/* Locked badge */}
        {!unlocked && !isMystery && (
          <div className={`mt-3 ${theme.accentBg} rounded-lg px-3 py-2 text-center`}>
            <span className="text-[11px] text-gray-400">
              {t('world.unlocksAt', { level: String(world.unlockLevel) })}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function WorldSelectionScreen({ onWorldSelected }: { onWorldSelected?: () => void }) {
  const { t } = useLanguage();
  const { level, unlockedWorlds, switchWorld, closeWorldSelection, showWorldSelection } = useGameStore();

  const handleSelect = (worldId: WorldId) => {
    switchWorld(worldId);
    closeWorldSelection();
    onWorldSelected?.();
  };

  return (
    <AnimatePresence>
      {showWorldSelection && (
        <motion.div
          className="fixed inset-0 z-[90] bg-gray-950/95 backdrop-blur-md flex flex-col overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Close button */}
          <motion.button
            className="absolute top-4 right-4 z-50 text-gray-500 hover:text-white text-2xl w-10 h-10 rounded-full bg-gray-800/50 hover:bg-gray-700/50 flex items-center justify-center transition-colors"
            onClick={() => closeWorldSelection()}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            ×
          </motion.button>

          {/* Header */}
          <motion.div
            className="text-center pt-10 pb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-2xl sm:text-4xl font-black mb-2">
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                {t('world.chooseTitle')}
              </span>
            </h2>
            <p className="text-sm text-gray-500">
              {t('world.chooseSubtitle')} · {t('world.yourLevel')} <span className="text-emerald-400 font-bold">{level}</span>
            </p>
          </motion.div>

          {/* World grid */}
          <div className="flex-1 max-w-5xl mx-auto w-full px-2 sm:px-4 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {WORLD_ORDER.map((worldId, i) => (
                <WorldCard
                  key={worldId}
                  worldId={worldId}
                  index={i}
                  playerLevel={level}
                  unlockedWorlds={unlockedWorlds}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
