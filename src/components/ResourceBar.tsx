'use client';

import { useGameStore } from '@/game/store';
import { WORLDS } from '@/game/data';
import { useLanguage, useGameTranslations } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';
import AuthPanel from './AuthPanel';

function formatCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value % 1 === 0 ? String(value) : value.toFixed(1);
}

export default function ResourceBar({ onProfileClick }: { onProfileClick?: () => void }) {
  const { resources, level, xp, xpToNextLevel, currentWorld, prestigeLevel, prestigeMultiplier } =
    useGameStore();
  const { t } = useLanguage();
  const { tWorld } = useGameTranslations();

  const RESOURCE_CONFIG = [
    { key: 'leaves' as const, emoji: '🌿', label: t('resource.leaves'), color: 'text-green-300' },
    { key: 'energy' as const, emoji: '⚡', label: t('resource.energy'), color: 'text-yellow-300' },
    { key: 'research' as const, emoji: '🔬', label: t('resource.research'), color: 'text-blue-300' },
    { key: 'ecoScore' as const, emoji: '🌍', label: t('resource.ecoScore'), color: 'text-emerald-300' },
  ];

  const xpPercent = xpToNextLevel > 0 ? Math.min((xp / xpToNextLevel) * 100, 100) : 0;
  const world = WORLDS[currentWorld];

  return (
    <div
      data-tutorial-id="resource-bar"
      className="fixed top-0 inset-x-0 z-50 bg-gray-950/85 backdrop-blur-md border-b border-emerald-500/20 shadow-lg shadow-black/30"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-4">
        {/* Level + prestige */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="relative">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-bold text-xs sm:text-sm shadow shadow-amber-500/40">
              {level}
            </div>
            {prestigeLevel > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] rounded-full bg-purple-500 flex items-center justify-center text-[8px] sm:text-[9px] text-white font-bold px-0.5 ring-2 ring-gray-950/80">
                P{prestigeLevel}
              </span>
            )}
          </div>

          <div className="leading-none hidden sm:block">
            <span className="text-xs text-emerald-300/80 font-medium">
              Lvl {level}
            </span>
            <div className="w-24 h-1.5 mt-0.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-[width] duration-300 ease-out"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-gray-500 tabular-nums">
              {formatCompact(xp)} / {formatCompact(xpToNextLevel)} XP
            </span>
          </div>
        </div>

        <div className="hidden sm:block h-7 w-px bg-gray-700/60" />

        {/* Resources */}
        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
          {RESOURCE_CONFIG.map(({ key, emoji, label, color }) => (
            <div key={key} className="flex items-center gap-1 min-w-0" title={label}>
              <span className="text-sm sm:text-base leading-none shrink-0">{emoji}</span>
              <div className="leading-none min-w-0">
                <span className={`text-xs sm:text-sm font-semibold tabular-nums ${color}`}>
                  {formatCompact(resources[key])}
                </span>
                <span className="hidden lg:block text-[10px] text-gray-500 uppercase tracking-wide">
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* World + prestige multiplier */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {prestigeLevel > 0 && (
            <span className="hidden sm:inline text-xs text-purple-300/80 font-medium tabular-nums">
              🔄 ×{prestigeMultiplier.toFixed(2)}
            </span>
          )}

          <div className="hidden sm:block h-7 w-px bg-gray-700/60" />

          <span className="hidden sm:inline text-xs text-gray-300 font-medium">
            {world.emoji} {tWorld(currentWorld, 'name') ?? world.name}
          </span>

          <div className="hidden sm:block h-7 w-px bg-gray-700/60" />

          <LanguageSwitcher />
          <AuthPanel onProfileClick={onProfileClick} />
        </div>
      </div>
    </div>
  );
}
