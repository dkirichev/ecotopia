'use client';

import { useMemo } from 'react';
import { useGameStore } from '@/game/store';
import { getDailyChallenges } from '@/game/data';
import { motion } from 'framer-motion';
import InfoTooltip from './InfoTooltip';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

export default function DailyChallenges() {
  const {
    dailyChallengeDate, dailyChallengesCompleted, completeDailyChallenge,
    sessionBuildingsPlaced, sessionTreesPlaced, sessionUpgradesBought,
    sessionQuizCorrect, sessionMinigamesPlayed,
  } = useGameStore();
  const { t } = useLanguage();
  const { tChallenge } = useGameTranslations();

  const today = new Date().toISOString().slice(0, 10);
  const challenges = useMemo(() => getDailyChallenges(today), [today]);

  const getProgress = (stat: string): number => {
    switch (stat) {
      case 'sessionBuildingsPlaced': return sessionBuildingsPlaced;
      case 'sessionTreesPlaced': return sessionTreesPlaced;
      case 'sessionUpgradesBought': return sessionUpgradesBought;
      case 'sessionQuizCorrect': return sessionQuizCorrect;
      case 'sessionMinigamesPlayed': return sessionMinigamesPlayed;
      default: return 0;
    }
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-emerald-900/30 p-3">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🎯</span>
        <h3 className="text-emerald-200 font-bold text-sm flex items-center">{t('challenges.title')}
          <InfoTooltip title="Daily Challenges" emoji="🎯">
            Complete daily objectives to earn bonus resources! Challenges reset every day. Build structures, plant trees, buy upgrades — each day brings different goals. Complete all 3 for maximum rewards!
          </InfoTooltip>
        </h3>
        <span className="text-[9px] text-gray-500 ml-auto">{today}</span>
      </div>

      <div className="space-y-2">
        {challenges.map((challenge) => {
          const progress = getProgress(challenge.stat);
          const completed = dailyChallengesCompleted.includes(challenge.id);
          const canClaim = progress >= challenge.target && !completed;
          const pct = Math.min(100, (progress / challenge.target) * 100);
          const templateTitle = challenge.title.replace(String(challenge.target), '{t}');
          const translatedTitle = (tChallenge(templateTitle, 'title') ?? challenge.title).replace('{t}', String(challenge.target));
          const translatedDesc = (tChallenge(templateTitle, 'description') ?? challenge.description).replace('{t}', String(challenge.target));

          return (
            <motion.div
              key={challenge.id}
              layout
              className={`rounded-lg p-2.5 border transition-all ${
                completed
                  ? 'bg-emerald-900/20 border-emerald-700/30'
                  : canClaim
                    ? 'bg-yellow-900/20 border-yellow-600/40 ring-1 ring-yellow-500/20'
                    : 'bg-gray-800/30 border-gray-700/20'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">{challenge.emoji}</span>
                <span className={`text-xs font-medium ${completed ? 'text-emerald-400' : 'text-gray-200'}`}>
                  {translatedTitle}
                </span>
                {completed && <span className="text-xs text-emerald-400 ml-auto">✅ {t('challenges.done')}</span>}
              </div>

              <p className="text-[10px] text-gray-400 mb-1.5">{translatedDesc}</p>

              {/* Progress bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${completed ? 'bg-emerald-500' : canClaim ? 'bg-yellow-500' : 'bg-emerald-600'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <span className="text-[9px] text-gray-400 w-12 text-right">
                  {Math.min(progress, challenge.target)}/{challenge.target}
                </span>
              </div>

              {/* Reward & Claim */}
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[9px] text-gray-500">
                  {t('challenges.reward')} {challenge.reward.leaves > 0 && `${challenge.reward.leaves}🌿 `}
                  {challenge.reward.energy > 0 && `${challenge.reward.energy}⚡ `}
                  {challenge.reward.research > 0 && `${challenge.reward.research}🔬`}
                </span>
                {canClaim && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => completeDailyChallenge(challenge.id, challenge.reward)}
                    className="px-2 py-0.5 bg-yellow-600/80 hover:bg-yellow-500/80 text-white text-[10px] font-bold rounded-md"
                  >
                    {t('challenges.claim')}
                  </motion.button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
