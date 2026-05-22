'use client';

import { useGameStore } from '@/game/store';
import { UPGRADES } from '@/game/data';
import { useLanguage, useGameTranslations } from '@/lib/i18n';
import InfoTooltip from './InfoTooltip';

export default function UpgradesPanel() {
  const resources = useGameStore((s) => s.resources);
  const level = useGameStore((s) => s.level);
  const purchasedUpgrades = useGameStore((s) => s.purchasedUpgrades);
  const purchaseUpgrade = useGameStore((s) => s.purchaseUpgrade);
  const { t } = useLanguage();
  const { tUpgrade } = useGameTranslations();

  return (
    <div
      data-tutorial-id="upgrades-panel"
      className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4"
    >
      <h3 className="mb-3 text-sm font-semibold text-emerald-300 flex items-center">
        🔬 {t('upgrades.title')}
        <InfoTooltip title={t('upgrades.title')} emoji="🔬">
          {t('upgrades.tooltip')}
        </InfoTooltip>
      </h3>
      <div className="space-y-2">
        {UPGRADES.map((upgrade) => {
          const purchased = purchasedUpgrades.find(
            (p) => p.upgradeId === upgrade.id
          );
          const currentLevel = purchased?.level ?? 0;
          const maxed = currentLevel >= upgrade.maxLevel;
          const locked = level < upgrade.unlockLevel;

          const costMul = Math.pow(2.2, currentLevel);
          const cost = {
            leaves: Math.floor(upgrade.cost.leaves * costMul),
            energy: Math.floor(upgrade.cost.energy * costMul),
            research: Math.floor(upgrade.cost.research * costMul),
          };

          const canAfford =
            !maxed &&
            !locked &&
            resources.leaves >= cost.leaves &&
            resources.energy >= cost.energy &&
            resources.research >= cost.research;

          const disabled = maxed || locked || !canAfford;

          return (
            <div
              key={upgrade.id}
              className={`rounded-lg border p-3 transition-colors ${
                disabled
                  ? 'border-emerald-800/40 bg-emerald-950/30 opacity-60'
                  : 'border-emerald-600/50 bg-emerald-900/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{upgrade.emoji}</span>
                    <span className="text-xs font-semibold text-emerald-200">
                      {tUpgrade(upgrade.id, 'name') ?? upgrade.name}
                    </span>
                    <span className="text-[10px] text-emerald-500">
                      {t('upgrades.level', { level: currentLevel, max: upgrade.maxLevel })}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-emerald-400">
                    {tUpgrade(upgrade.id, 'description') ?? upgrade.description}
                  </p>
                  {locked && (
                    <p className="mt-1 text-[10px] text-yellow-500">
                      {t('upgrades.locked', { level: upgrade.unlockLevel })}
                    </p>
                  )}
                  {!locked && !maxed && (
                    <p className="mt-1 text-[10px] text-emerald-500">
                      Cost: {cost.leaves}🌿 {cost.energy}⚡ {cost.research}🔬
                    </p>
                  )}
                </div>
                <button
                  disabled={disabled}
                  onClick={() => purchaseUpgrade(upgrade.id)}
                  className={`shrink-0 rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors ${
                    maxed
                      ? 'bg-emerald-800/40 text-emerald-600'
                      : disabled
                        ? 'cursor-not-allowed bg-emerald-800/30 text-emerald-600'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  {maxed ? t('upgrades.maxLabel') : t('upgrades.buy')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
