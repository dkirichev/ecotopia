'use client';

import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import InfoTooltip from './InfoTooltip';

export default function StatsPanel() {
  const level = useGameStore((s) => s.level);
  const xp = useGameStore((s) => s.xp);
  const xpToNextLevel = useGameStore((s) => s.xpToNextLevel);
  const totalBuildingsPlaced = useGameStore((s) => s.totalBuildingsPlaced);
  const totalLeavesEarned = useGameStore((s) => s.totalLeavesEarned);
  const totalEnergyEarned = useGameStore((s) => s.totalEnergyEarned);
  const totalResearchEarned = useGameStore((s) => s.totalResearchEarned);
  const prestigeLevel = useGameStore((s) => s.prestigeLevel);
  const prestigeMultiplier = useGameStore((s) => s.prestigeMultiplier);
  const quizStreak = useGameStore((s) => s.quizStreak);
  const totalQuizCorrect = useGameStore((s) => s.totalQuizCorrect);
  const totalQuizAnswered = useGameStore((s) => s.totalQuizAnswered);
  const dailyChallengesCompleted = useGameStore(
    (s) => s.dailyChallengesCompleted
  );
  const { t } = useLanguage();
  const stats = [
    { label: t('stats.level'), value: level, emoji: '📊' },
    {
      label: t('stats.xp'),
      value: `${Math.floor(xp)} / ${xpToNextLevel}`,
      emoji: '✨',
    },
    { label: t('stats.prestigeLevel'), value: prestigeLevel, emoji: '🔄' },
    {
      label: t('stats.prestigeMultiplier'),
      value: `x${prestigeMultiplier.toFixed(2)}`,
      emoji: '⚡',
    },
    { label: t('stats.totalBuildings'), value: totalBuildingsPlaced, emoji: '🏗️' },
    {
      label: t('stats.totalLeaves'),
      value: Math.floor(totalLeavesEarned).toLocaleString(),
      emoji: '🌿',
    },
    {
      label: t('stats.totalEnergy'),
      value: Math.floor(totalEnergyEarned).toLocaleString(),
      emoji: '⚡',
    },
    {
      label: t('stats.totalResearch'),
      value: Math.floor(totalResearchEarned).toLocaleString(),
      emoji: '🔬',
    },
    {
      label: t('stats.quizCorrect'),
      value:
        totalQuizAnswered > 0
          ? `${totalQuizCorrect}/${totalQuizAnswered} (${Math.round((totalQuizCorrect / totalQuizAnswered) * 100)}%)`
          : 'N/A',
      emoji: '🧠',
    },
    { label: t('stats.quizStreak'), value: quizStreak, emoji: '🔥' },
    {
      label: t('stats.dailyChallenges'),
      value: dailyChallengesCompleted.length,
      emoji: '🎯',
    },
  ];

  return (
    <div className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-emerald-300 flex items-center">
        📈 {t('stats.title')}
        <InfoTooltip title={t('stats.title')} emoji="📈">
          {t('stats.tooltip')}
        </InfoTooltip>
      </h3>
      <div className="space-y-1.5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-md bg-emerald-950/30 px-3 py-1.5 text-xs"
          >
            <span className="text-emerald-300">
              {stat.emoji} {stat.label}
            </span>
            <span className="font-medium text-emerald-100">{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
