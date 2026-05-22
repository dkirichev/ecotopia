'use client';

import { useState } from 'react';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import InfoTooltip from './InfoTooltip';

export default function PrestigePanel() {
  const level = useGameStore((s) => s.level);
  const prestigeLevel = useGameStore((s) => s.prestigeLevel);
  const prestigeMultiplier = useGameStore((s) => s.prestigeMultiplier);
  const prestige = useGameStore((s) => s.prestige);

  const [confirmPrestige, setConfirmPrestige] = useState(false);
  const { t } = useLanguage();

  const canPrestige = level >= 15;
  const nextMultiplier = 1 + (prestigeLevel + 1) * 0.3;

  return (
    <div className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-emerald-300 flex items-center">
        🔄 {t('prestige.title')}
        <InfoTooltip title={t('prestige.title')} emoji="🔄">
          {t('prestige.tooltip')}
        </InfoTooltip>
      </h3>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-emerald-950/40 p-3 text-center">
            <p className="text-[10px] text-emerald-500">{t('prestige.currentLevel')}</p>
            <p className="text-lg font-bold text-emerald-200">
              {prestigeLevel}
            </p>
          </div>
          <div className="rounded-lg bg-emerald-950/40 p-3 text-center">
            <p className="text-[10px] text-emerald-500">{t('prestige.multiplier')}</p>
            <p className="text-lg font-bold text-emerald-200">
              x{prestigeMultiplier.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/30 p-3 text-xs text-emerald-300">
          <p className="mb-2 font-semibold">{t('prestige.whatHappens')}</p>
          <ul className="space-y-1 text-emerald-400">
            <li>
              <span className="text-emerald-300">{t('prestige.keep')}</span> {t('prestige.keepAchievements')}
            </li>
            <li>
              <span className="text-red-400">{t('prestige.reset')}</span> {t('prestige.resetBuildings')}
            </li>
            <li>
              <span className="text-emerald-300">{t('prestige.gain')}</span> {t('prestige.gainMultiplier')} → x{nextMultiplier.toFixed(2)}
            </li>
          </ul>
        </div>

        {!canPrestige ? (
          <div className="rounded-md bg-emerald-950/40 px-3 py-2 text-center text-xs text-emerald-500">
            🔒 {t('prestige.requireLevel', { level: 15 })}
          </div>
        ) : !confirmPrestige ? (
          <button
            onClick={() => setConfirmPrestige(true)}
            className="w-full rounded-md bg-purple-700 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-purple-600"
          >
            {t('prestige.button')}
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-center text-xs text-yellow-400">
              {t('prestige.confirmMessage')}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  prestige();
                  setConfirmPrestige(false);
                }}
                className="flex-1 rounded-md bg-purple-700 px-3 py-2 text-xs text-white hover:bg-purple-600"
              >
                {t('prestige.confirm')}
              </button>
              <button
                onClick={() => setConfirmPrestige(false)}
                className="flex-1 rounded-md bg-emerald-800 px-3 py-2 text-xs text-emerald-200 hover:bg-emerald-700"
              >
                {t('prestige.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
