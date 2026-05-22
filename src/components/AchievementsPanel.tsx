'use client';

import { useGameStore } from '@/game/store';
import { ACHIEVEMENTS } from '@/game/data';
import { useLanguage, useGameTranslations } from '@/lib/i18n';
import InfoTooltip from './InfoTooltip';

export default function AchievementsPanel() {
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const { t } = useLanguage();
  const { tAchievement } = useGameTranslations();

  const unlocked = unlockedAchievements.length;
  const total = ACHIEVEMENTS.length;

  return (
    <div className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-emerald-300 flex items-center">
        🏆 {t('achievements.title')} ({t('achievements.count', { unlocked, total })})
        <InfoTooltip title={t('achievements.title')} emoji="🏆">
          Earn trophies by reaching milestones! Some achievements reward you with bonuses. Achievements are permanent — they survive prestige resets. Try to collect them all!
        </InfoTooltip>
      </h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = unlockedAchievements.includes(ach.id);
          return (
            <div
              key={ach.id}
              className={`rounded-lg border p-3 transition-colors ${
                isUnlocked
                  ? 'border-emerald-600/50 bg-emerald-800/40'
                  : 'border-emerald-800/30 bg-emerald-950/30 opacity-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">
                  {isUnlocked ? ach.emoji : '???'}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-xs font-semibold ${isUnlocked ? 'text-emerald-200' : 'text-emerald-500'}`}
                  >
                    {isUnlocked ? (tAchievement(ach.id, 'name') ?? ach.name) : '???'}
                  </p>
                  <p className="text-[11px] text-emerald-400">
                    {tAchievement(ach.id, 'description') ?? ach.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
