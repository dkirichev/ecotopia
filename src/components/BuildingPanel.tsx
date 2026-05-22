'use client';

import { useMemo, useState } from 'react';
import { useGameStore } from '@/game/store';
import { BUILDINGS, BUILDING_ORDER, getBuildingCost } from '@/game/data';
import { BuildingId, BuildingDef } from '@/game/types';
import { motion, AnimatePresence } from 'framer-motion';
import { setGlobalDragBuildingId } from './Grid';
import InfoTooltip from './InfoTooltip';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toFixed(0);
}

function CostItem({ emoji, value, enough }: { emoji: string; value: number; enough: boolean }) {
  return (
    <span className={`text-[10px] font-medium ${enough ? 'text-emerald-400/80' : 'text-red-400'}`}>
      {emoji}{formatNum(value)}
    </span>
  );
}

function ProductionItem({ value, emoji, color }: { value: number; emoji: string; color: string }) {
  if (value === 0) return null;
  return (
    <span className={`text-[10px] ${color}`}>
      {value > 0 ? '+' : ''}{value}{emoji}/s
    </span>
  );
}

function BuildingCard({
  building,
  cost,
  canAfford,
  isSelected,
  resources,
  onToggle,
  isDragging,
  onDragStart,
  onDragEnd,
}: {
  building: BuildingDef;
  cost: { leaves: number; energy: number; research: number };
  canAfford: boolean;
  isSelected: boolean;
  resources: { leaves: number; energy: number; research: number };
  onToggle: () => void;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}) {
  const { tBuilding: tBld } = useGameTranslations();
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      data-building-id={building.id}
    >
      <motion.button
        onClick={onToggle}
        className={`w-full text-left p-2 rounded-lg border transition-all duration-200 ${
          isDragging
            ? 'building-card-dragging border-emerald-400/50 bg-emerald-900/30'
            : isSelected
            ? 'border-emerald-400 bg-emerald-900/50 shadow-lg shadow-emerald-500/20'
            : canAfford
            ? 'border-emerald-700/30 bg-emerald-900/20 hover:bg-emerald-900/40 hover:border-emerald-600/50 cursor-grab'
            : 'border-red-900/30 bg-red-950/20 opacity-70 cursor-grab'
        }`}
        whileHover={isDragging ? {} : { scale: 1.02 }}
        whileTap={isDragging ? {} : { scale: 0.98 }}
      >
      <div className="flex items-start gap-2">
        <span className="text-xl leading-none mt-0.5">{building.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-emerald-400/90'}`}>
              {tBld(building.id, 'name') ?? building.name}
            </span>
            {building.adjacencyBonus && (
              <span className="text-[9px] text-purple-400" title={building.adjacencyBonus.description}>✦</span>
            )}
          </div>
          <p className="text-[10px] text-emerald-500/60 mt-0.5 line-clamp-1">{tBld(building.id, 'description') ?? building.description}</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex gap-1.5">
              {cost.leaves > 0 && <CostItem emoji="🌿" value={cost.leaves} enough={resources.leaves >= cost.leaves} />}
              {cost.energy > 0 && <CostItem emoji="⚡" value={cost.energy} enough={resources.energy >= cost.energy} />}
              {cost.research > 0 && <CostItem emoji="🔬" value={cost.research} enough={resources.research >= cost.research} />}
            </div>
            <span className="text-emerald-800/60 text-[10px]">│</span>
            <div className="flex gap-1.5">
              <ProductionItem value={building.production.leaves} emoji="🌿" color="text-green-400" />
              <ProductionItem value={building.production.energy} emoji="⚡" color={building.production.energy >= 0 ? 'text-yellow-400' : 'text-red-400'} />
              <ProductionItem value={building.production.research} emoji="🔬" color="text-blue-400" />
            </div>
          </div>
        </div>
      </div>
    </motion.button>
    </div>
  );
}

function LockedCard({ building }: { building: BuildingDef }) {
  const { t } = useLanguage();
  const { tBuilding: tBld } = useGameTranslations();
  return (
    <div className="w-full text-left p-2 rounded-lg border border-gray-700/30 bg-gray-900/30 opacity-40 cursor-not-allowed">
      <div className="flex items-center gap-2">
        <span className="text-lg leading-none">🔒</span>
        <span className="text-xs font-medium text-gray-500">{tBld(building.id, 'name') ?? building.name}</span>
        <span className="ml-auto text-[10px] text-gray-600">{t('building.unlockLevel', { level: building.unlockLevel })}</span>
      </div>
    </div>
  );
}

export default function BuildingPanel() {
  const selectedBuilding = useGameStore((s) => s.selectedBuilding);
  const selectBuilding = useGameStore((s) => s.selectBuilding);
  const resources = useGameStore((s) => s.resources);
  const level = useGameStore((s) => s.level);
  const currentWorld = useGameStore((s) => s.currentWorld);
  const buildingCounts = useGameStore((s) => s.buildingCounts);
  const [draggingId, setDraggingId] = useState<BuildingId | null>(null);
  const { t } = useLanguage();
  const { tBuilding } = useGameTranslations();

  const { available, locked } = useMemo(() => {
    const avail: BuildingId[] = [];
    const lock: BuildingId[] = [];

    for (const id of BUILDING_ORDER) {
      const b = BUILDINGS[id];
      if (b.unlockLevel > level) {
        lock.push(id);
      } else if (!b.worldExclusive || b.worldExclusive === currentWorld) {
        avail.push(id);
      }
    }
    return { available: avail, locked: lock };
  }, [level, currentWorld]);

  return (
    <div
      data-tutorial-id="building-panel"
      className="bg-gradient-to-b from-emerald-950/80 to-green-950/80 rounded-xl border border-emerald-800/30 p-3 backdrop-blur-sm"
    >
      <h3 className="text-emerald-300 font-bold text-sm mb-2 flex items-center gap-2">
        <span>🏗️</span> {t('building.structures')}
        <InfoTooltip title={t('building.structures')} emoji="🏗️">
          {t('building.structuresTooltip')}
        </InfoTooltip>
      </h3>

      <AnimatePresence>
        {selectedBuilding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-2 px-2 py-1.5 rounded-md bg-emerald-800/30 border border-emerald-600/30 text-center text-[11px] text-emerald-300 font-medium"
          >
            👆 {t('building.tapToPlace')} <span className="font-bold">{tBuilding(selectedBuilding, 'name') ?? BUILDINGS[selectedBuilding].name}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-1 max-h-[50vh] lg:max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
        {available.map((id) => {
          const building = BUILDINGS[id];
          const count = buildingCounts[id] ?? 0;
          const cost = getBuildingCost(building, count);
          const canAfford =
            resources.leaves >= cost.leaves &&
            resources.energy >= cost.energy &&
            resources.research >= cost.research;
          const isSelected = selectedBuilding === id;

          return (
            <BuildingCard
              key={id}
              building={building}
              cost={cost}
              canAfford={canAfford}
              isSelected={isSelected}
              resources={resources}
              onToggle={() => selectBuilding(isSelected ? null : id)}
              isDragging={draggingId === id}
              onDragStart={(e: React.DragEvent) => {
                e.dataTransfer.setData('application/x-building-id', id);
                e.dataTransfer.effectAllowed = 'copy';
                const dragEl = document.createElement('div');
                dragEl.textContent = building.emoji;
                dragEl.style.cssText =
                  'font-size:32px;position:absolute;top:-1000px;left:-1000px;pointer-events:none;';
                document.body.appendChild(dragEl);
                e.dataTransfer.setDragImage(dragEl, 16, 16);
                setTimeout(() => document.body.removeChild(dragEl), 0);
                setDraggingId(id);
                setGlobalDragBuildingId(id);
              }}
              onDragEnd={() => {
                setDraggingId(null);
                setGlobalDragBuildingId(null);
              }}
            />
          );
        })}

        {locked.length > 0 && (
          <>
            <div className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider pt-2 pb-0.5 px-1">
              🔒 Locked
            </div>
            {locked.map((id) => (
              <LockedCard key={id} building={BUILDINGS[id]} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
