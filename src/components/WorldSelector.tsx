'use client';

import { useGameStore } from '@/game/store';
import { WORLDS, WORLD_ORDER } from '@/game/data';
import { motion } from 'framer-motion';
import { useGameTranslations } from '@/lib/i18n';

export default function WorldSelector() {
  const { tWorld } = useGameTranslations();
  const { currentWorld, level, unlockedWorlds, switchWorld, openWorldSelection } = useGameStore();
  const currentWorldData = WORLDS[currentWorld];

  return (
    <div data-tutorial-id="world-selector" className="flex gap-1 items-center bg-gray-900/60 backdrop-blur-sm rounded-xl p-1 sm:p-1.5 border border-emerald-900/30">
      <span className="hidden sm:inline text-xs text-emerald-300 font-medium px-1.5">
        {currentWorldData.emoji} {tWorld(currentWorld, 'name') ?? currentWorldData.name}
      </span>
      <div className="hidden sm:block h-4 w-px bg-gray-700/60" />
      {WORLD_ORDER.map((worldId) => {
        const world = WORLDS[worldId];
        const unlocked = level >= world.unlockLevel || unlockedWorlds.includes(worldId);
        const active = currentWorld === worldId;

        return (
          <motion.button
            key={worldId}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => unlocked ? switchWorld(worldId) : openWorldSelection()}
            className={`relative w-9 h-9 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-sm transition-all ${
              active
                ? 'bg-emerald-700/60 ring-1 ring-emerald-500/50 shadow-lg shadow-emerald-900/30'
                : unlocked
                  ? 'bg-gray-800/40 hover:bg-gray-700/50 cursor-pointer'
                  : 'bg-gray-900/30 hover:bg-gray-800/40 cursor-pointer opacity-60'
            }`}
            title={unlocked ? `${tWorld(worldId, 'name') ?? world.name} — ${tWorld(worldId, 'description') ?? world.description}` : `🔒 ${tWorld(worldId, 'name') ?? world.name} — Unlocks at Lv.${world.unlockLevel}`}
          >
            {unlocked ? world.emoji : '🔒'}
            {active && (
              <motion.div
                layoutId="world-indicator"
                className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-3 h-0.5 bg-emerald-400 rounded-full"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
