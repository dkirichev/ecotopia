'use client';

import { useMemo } from 'react';
import { useGameStore } from '@/game/store';
import { BUILDINGS, GRID_SIZE } from '@/game/data';
import { useLanguage } from '@/lib/i18n';
import type { WorldId } from '@/game/types';

export default function ProductionSummary() {
  const { t } = useLanguage();
  const worlds = useGameStore((s) => s.worlds);
  const purchasedUpgrades = useGameStore((s) => s.purchasedUpgrades);
  const prestigeMultiplier = useGameStore((s) => s.prestigeMultiplier);
  const activeEvents = useGameStore((s) => s.activeEvents);

  const totals = useMemo(() => {
    let leaves = 0;
    let energy = 0;
    let research = 0;
    let upkeep = 0;

    const upkeepLevel = purchasedUpgrades.find(
      (p) => p.upgradeId === 'upkeep_reduction'
    );
    const upkeepReduction = 1 - (upkeepLevel?.level ?? 0) * 0.2;

    const upgradeMap: Record<string, string> = {
      tree_nursery: 'efficient_trees',
      solar_farm: 'solar_panels',
      wind_turbine: 'wind_tech',
      recycling_center: 'recycling_tech',
      water_purifier: 'water_tech',
      wildlife_reserve: 'biodiversity_research',
    };

    const globalLvl =
      purchasedUpgrades.find((p) => p.upgradeId === 'global_efficiency')
        ?.level ?? 0;

    for (const worldId of Object.keys(worlds) as WorldId[]) {
      const grid = worlds[worldId];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const tile = grid[r][c];
          if (!tile.building) continue;
          const bld = BUILDINGS[tile.building.buildingId];
          if (!bld) continue;

          let m = prestigeMultiplier;
          m *= 1 + (tile.building.level - 1) * 0.8;

          const specific = upgradeMap[tile.building.buildingId];
          if (specific) {
            const lvl =
              purchasedUpgrades.find((p) => p.upgradeId === specific)?.level ??
              0;
            m *= 1 + lvl * 0.4;
          }
          m *= 1 + globalLvl * 0.2;

          for (const ae of activeEvents) {
            if (ae.event.effects.productionMultiplier)
              m *= ae.event.effects.productionMultiplier;
          }

          leaves += bld.production.leaves * m;
          energy += bld.production.energy * m;
          research += bld.production.research * m;
          upkeep += bld.upkeep * upkeepReduction;
        }
      }
    }

    return { leaves, energy: energy - upkeep, research };
  }, [worlds, purchasedUpgrades, prestigeMultiplier, activeEvents]);

  const items = [
    { label: '🌿', value: totals.leaves },
    { label: '⚡', value: totals.energy },
    { label: '🔬', value: totals.research },
  ];

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 flex-wrap rounded-lg border border-emerald-800/40 bg-emerald-950/30 px-3 sm:px-4 py-2">
      <span className="text-[10px] text-emerald-500">{t('production.title')}</span>
      {items.map((item) => (
        <span key={item.label} className="text-xs text-emerald-300">
          {item.label}{' '}
          <span
            className={`font-medium ${item.value >= 0 ? 'text-emerald-200' : 'text-red-400'}`}
          >
            {item.value >= 0 ? '+' : ''}
            {item.value.toFixed(1)}
          </span>
          <span className="text-emerald-500">/s</span>
        </span>
      ))}
    </div>
  );
}
