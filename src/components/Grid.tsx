'use client';

import { useGameStore } from '@/game/store';
import {
  BUILDINGS,
  GRID_EXPANSIONS,
  TERRAIN_LABELS,
  getBuildingUpgradeCost,
} from '@/game/data';
import type { TerrainType, BuildingId, WorldId } from '@/game/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

// Shared drag state (set by BuildingPanel, read by Grid during dragOver)
let _draggedBuildingId: string | null = null;
export function setGlobalDragBuildingId(id: string | null) {
  _draggedBuildingId = id;
}

// ─── CSS terrain classes (defined in globals.css) ─────────
const TERRAIN_CSS_CLASS: Record<TerrainType, string> = {
  grass: 'terrain-grass',
  water: 'terrain-water',
  desert: 'terrain-desert',
  mountain: 'terrain-mountain',
  forest: 'terrain-forest',
  ice: 'terrain-ice',
  volcanic: 'terrain-volcanic',
  jungle: 'terrain-jungle',
  coral: 'terrain-coral',
  tundra: 'terrain-tundra',
};

// World-specific visual themes
const WORLD_THEME: Record<WorldId, {
  ambientGlow: string;
  containerGradient: string;
  borderColor: string;
  legendColor: string;
}> = {
  grasslands: {
    ambientGlow: 'from-emerald-500/10 via-green-500/10 to-teal-500/10',
    containerGradient: 'from-emerald-950/60 to-green-950/60',
    borderColor: 'border-emerald-700/30',
    legendColor: 'text-emerald-500/50',
  },
  ocean: {
    ambientGlow: 'from-blue-500/10 via-cyan-500/10 to-indigo-500/10',
    containerGradient: 'from-blue-950/60 to-cyan-950/60',
    borderColor: 'border-blue-700/30',
    legendColor: 'text-cyan-400/50',
  },
  arctic: {
    ambientGlow: 'from-cyan-400/10 via-sky-300/10 to-blue-400/10',
    containerGradient: 'from-sky-950/60 to-cyan-950/60',
    borderColor: 'border-cyan-600/30',
    legendColor: 'text-sky-400/50',
  },
  jungle: {
    ambientGlow: 'from-green-600/10 via-emerald-500/10 to-lime-500/10',
    containerGradient: 'from-green-950/60 to-emerald-950/60',
    borderColor: 'border-green-600/30',
    legendColor: 'text-lime-400/50',
  },
  volcanic: {
    ambientGlow: 'from-red-600/10 via-orange-500/10 to-amber-500/10',
    containerGradient: 'from-red-950/60 to-orange-950/60',
    borderColor: 'border-red-700/30',
    legendColor: 'text-orange-400/50',
  },
};

export default function Grid() {
  const worlds = useGameStore((s) => s.worlds);
  const currentWorld = useGameStore((s) => s.currentWorld);
  const selectedBuilding = useGameStore((s) => s.selectedBuilding);
  const selectedTile = useGameStore((s) => s.selectedTile);
  const level = useGameStore((s) => s.level);
  const resources = useGameStore((s) => s.resources);
  const buildingCounts = useGameStore((s) => s.buildingCounts);
  const placeBuilding = useGameStore((s) => s.placeBuilding);
  const selectBuilding = useGameStore((s) => s.selectBuilding);
  const selectTile = useGameStore((s) => s.selectTile);
  const clearSelectedTile = useGameStore((s) => s.clearSelectedTile);
  const removeBuilding = useGameStore((s) => s.removeBuilding);
  const replaceBuilding = useGameStore((s) => s.replaceBuilding);
  const upgradeBuilding = useGameStore((s) => s.upgradeBuilding);
  const expandGrid = useGameStore((s) => s.expandGrid);
  const addFloatingText = useGameStore((s) => s.addFloatingText);
  const gridSize = useGameStore((s) => s.gridSize);
  const { t } = useLanguage();
  const { tBuilding, tTerrain } = useGameTranslations();

  const grid = worlds[currentWorld];
  const [hoveredTile, setHoveredTile] = useState<{ row: number; col: number } | null>(null);
  const [dragOverTile, setDragOverTile] = useState<{ row: number; col: number } | null>(null);
  const [draggedBuildingId, setDraggedBuildingId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<{ row: number; col: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside the grid and popup
  useEffect(() => {
    if (!selectedTile) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        gridRef.current && !gridRef.current.contains(e.target as Node) &&
        popupRef.current && !popupRef.current.contains(e.target as Node)
      ) {
        clearSelectedTile();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedTile, clearSelectedTile]);

  const canPlaceAt = useCallback(
    (row: number, col: number, overrideBuildingId?: string) => {
      const bid = (overrideBuildingId ?? selectedBuilding) as BuildingId | null;
      if (!bid) return false;
      const tile = grid[row][col];
      if (tile.building) return false;
      const bld = BUILDINGS[bid];
      if (!bld) return false;
      if (bld.unlockLevel > level) return false;
      if (bld.worldExclusive && bld.worldExclusive !== currentWorld) return false;
      return bld.allowedTerrain.includes(tile.terrain);
    },
    [selectedBuilding, grid, level, currentWorld],
  );

  const handleTileClick = useCallback(
    (row: number, col: number, e: React.MouseEvent) => {
      const tile = grid[row][col];
      if (selectedBuilding) {
        if (canPlaceAt(row, col)) {
          placeBuilding(row, col);
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          addFloatingText(
            `+${BUILDINGS[selectedBuilding].emoji}`,
            rect.left + rect.width / 2,
            rect.top,
            '#4ade80',
          );
        }
      } else if (tile.building) {
        selectTile(row, col);
      } else {
        clearSelectedTile();
      }
    },
    [selectedBuilding, grid, canPlaceAt, placeBuilding, selectTile, clearSelectedTile, addFloatingText],
  );

  // ─── Drag-and-drop handlers ────────────────────────────
  // Track drag entering the grid container to immediately set draggedBuildingId
  const handleGridDragEnter = useCallback(
    (e: React.DragEvent) => {
      if (e.dataTransfer.types.includes('application/x-building-id')) {
        const bid = _draggedBuildingId;
        if (bid && bid !== draggedBuildingId) setDraggedBuildingId(bid);
      }
    },
    [draggedBuildingId],
  );

  const handleGridDragLeave = useCallback(
    (e: React.DragEvent) => {
      // Only clear if leaving the grid container itself (not moving between tiles)
      if (gridRef.current && !gridRef.current.contains(e.relatedTarget as Node)) {
        setDraggedBuildingId(null);
        setDragOverTile(null);
      }
    },
    [],
  );

  const handleGridDrop = useCallback(() => {
    setDraggedBuildingId(null);
    setDragOverTile(null);
  }, []);

  const handleDragOver = useCallback(
    (row: number, col: number, e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.types.includes('application/x-building-id')) {
        const bid = _draggedBuildingId;
        if (bid) {
          e.dataTransfer.dropEffect = canPlaceAt(row, col, bid) ? 'copy' : 'none';
          if (bid !== draggedBuildingId) setDraggedBuildingId(bid);
        }
      }
      setDragOverTile({ row, col });
    },
    [canPlaceAt, draggedBuildingId],
  );

  const handleDragLeave = useCallback(() => {
    setDragOverTile(null);
  }, []);

  const handleDrop = useCallback(
    (row: number, col: number, e: React.DragEvent) => {
      e.preventDefault();
      setDragOverTile(null);
      setDraggedBuildingId(null);
      const bid = e.dataTransfer.getData('application/x-building-id');
      if (!bid) return;
      if (canPlaceAt(row, col, bid)) {
        // Capture rect before async
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        selectBuilding(bid as BuildingId);
        setTimeout(() => {
          placeBuilding(row, col);
          addFloatingText(
            `+${BUILDINGS[bid as BuildingId].emoji}`,
            rect.left + rect.width / 2,
            rect.top,
            '#4ade80',
          );
        }, 0);
      }
    },
    [canPlaceAt, selectBuilding, placeBuilding, addFloatingText],
  );

  // Collect unique terrain types visible on current grid for legend
  const visibleTerrains = useMemo(() => {
    const set = new Set<TerrainType>();
    for (const row of grid) for (const tile of row) set.add(tile.terrain);
    return Array.from(set);
  }, [grid]);

  // Selected tile data for popup
  const selectedTileData = useMemo(() => {
    if (!selectedTile) return null;
    const tile = grid[selectedTile.row]?.[selectedTile.col];
    if (!tile?.building) return null;
    const bld = BUILDINGS[tile.building.buildingId];
    const upgradeCost =
      tile.building.level < 5 ? getBuildingUpgradeCost(bld, tile.building.level) : null;
    const refund = {
      leaves: Math.floor(bld.baseCost.leaves * 0.3),
      energy: Math.floor(bld.baseCost.energy * 0.3),
      research: Math.floor(bld.baseCost.research * 0.3),
    };
    const canAffordUpgrade = upgradeCost
      ? resources.leaves >= upgradeCost.leaves &&
        resources.energy >= upgradeCost.energy &&
        resources.research >= upgradeCost.research
      : false;
    return { tile, bld, upgradeCost, refund, canAffordUpgrade };
  }, [selectedTile, grid, resources]);

  // Compute replace info when a building is selected and tile is selected
  const replaceInfo = useMemo(() => {
    if (!selectedTileData || !selectedBuilding) return null;
    const newBld = BUILDINGS[selectedBuilding];
    if (!newBld) return null;
    const { refund } = selectedTileData;
    const newCost = newBld.baseCost;
    const canAffordReplace =
      resources.leaves + refund.leaves >= newCost.leaves &&
      resources.energy + refund.energy >= newCost.energy &&
      resources.research + refund.research >= newCost.research;
    const terrainOk = newBld.allowedTerrain.includes(selectedTileData.tile.terrain);
    const levelOk = newBld.unlockLevel <= level;
    const worldOk = !newBld.worldExclusive || newBld.worldExclusive === currentWorld;
    return { newBld, refund, newCost, canAffordReplace, canReplace: canAffordReplace && terrainOk && levelOk && worldOk };
  }, [selectedTileData, selectedBuilding, resources, level, currentWorld]);

  // Next grid expansion
  const nextExpansion = useMemo(() => {
    return GRID_EXPANSIONS.find(e => e.size > gridSize) ?? null;
  }, [gridSize]);

  const canAffordExpansion = useMemo(() => {
    if (!nextExpansion) return false;
    return level >= nextExpansion.level &&
      resources.leaves >= nextExpansion.cost.leaves &&
      resources.energy >= nextExpansion.cost.energy &&
      resources.research >= nextExpansion.cost.research;
  }, [nextExpansion, level, resources]);

  const theme = WORLD_THEME[currentWorld];

  return (
    <div className="relative" data-tutorial-id="game-grid">
      {/* Ambient glow — world-specific */}
      <div className={`absolute -inset-4 bg-gradient-to-r ${theme.ambientGlow} rounded-2xl blur-xl pointer-events-none`} />

      <div className={`relative bg-gradient-to-br ${theme.containerGradient} rounded-xl ${theme.borderColor} border p-3 backdrop-blur-sm shadow-2xl`}>
        {/* Grid */}
        <div
          ref={gridRef}
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
          onDragEnter={handleGridDragEnter}
          onDragLeave={handleGridDragLeave}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleGridDrop}
        >
          {grid.map((row, rowIdx) =>
            row.map((tile, colIdx) => {
              const isHovered = hoveredTile?.row === rowIdx && hoveredTile?.col === colIdx;
              const isDragOver = dragOverTile?.row === rowIdx && dragOverTile?.col === colIdx;
              const isSelected =
                selectedTile?.row === rowIdx && selectedTile?.col === colIdx;
              const canPlace = canPlaceAt(rowIdx, colIdx);
              const canDrop = draggedBuildingId ? canPlaceAt(rowIdx, colIdx, draggedBuildingId) : false;
              const hasBuilding = !!tile.building;
              const terrainClass = TERRAIN_CSS_CLASS[tile.terrain];

              return (
                <motion.div
                  key={`${rowIdx}-${colIdx}`}
                  className={`
                    relative aspect-square rounded-lg cursor-pointer overflow-hidden
                    transition-shadow duration-150
                    ${terrainClass}
                    ${hasBuilding ? 'shadow-md' : ''}
                    ${isSelected ? 'ring-2 ring-amber-400 animate-pulse shadow-lg shadow-amber-400/30' : ''}
                    ${!isSelected && isHovered && canPlace && selectedBuilding ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/30' : ''}
                    ${!isSelected && isHovered && selectedBuilding && !canPlace && !hasBuilding ? 'ring-2 ring-red-400/60' : ''}
                    ${!isSelected && isHovered && draggedBuildingId && canDrop && !selectedBuilding ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/30' : ''}
                    ${!isSelected && isHovered && draggedBuildingId && !canDrop && !hasBuilding && !selectedBuilding ? 'ring-2 ring-red-400/60' : ''}
                    ${selectedBuilding && !canPlace && !hasBuilding && !isHovered ? 'opacity-40' : ''}
                    ${!selectedBuilding && draggedBuildingId && !canDrop && !hasBuilding ? 'opacity-40' : ''}
                    ${isDragOver && canDrop && !hasBuilding ? 'drop-target-valid ring-2 ring-emerald-400' : ''}
                    ${isDragOver && !canDrop && !hasBuilding ? 'drop-target-invalid ring-2 ring-red-400/60' : ''}
                  `}
                  style={{
                    minWidth: '32px',
                    minHeight: '32px',
                  }}
                  onClick={(e) => handleTileClick(rowIdx, colIdx, e)}
                  onMouseEnter={() => setHoveredTile({ row: rowIdx, col: colIdx })}
                  onMouseLeave={() => setHoveredTile(null)}
                  onDragOver={(e) => handleDragOver(rowIdx, colIdx, e)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(rowIdx, colIdx, e)}
                  whileHover={{ scale: 1.08, zIndex: 10 }}
                  whileTap={{ scale: 0.93 }}
                >
                  {/* Drag-over placement preview ghost */}
                  {!hasBuilding && isDragOver && canDrop && draggedBuildingId && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 0.55, scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center z-10"
                    >
                      <span className="text-2xl sm:text-3xl select-none">
                        {BUILDINGS[draggedBuildingId as BuildingId]?.emoji}
                      </span>
                    </motion.div>
                  )}

                  {/* Building emoji + level stars */}
                  <AnimatePresence>
                    {hasBuilding && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: 'spring', damping: 14, stiffness: 280 }}
                        className="absolute inset-0 flex flex-col items-center justify-center"
                      >
                        <span className="text-lg sm:text-2xl md:text-3xl drop-shadow-lg select-none">
                          {BUILDINGS[tile.building!.buildingId].emoji}
                        </span>
                        {tile.building!.level > 1 && (
                          <span className="text-[8px] leading-none text-amber-600 drop-shadow select-none">
                            {'★'.repeat(tile.building!.level - 1)}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Placement preview ghost */}
                  {!hasBuilding && canPlace && isHovered && selectedBuilding && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 0.55, scale: 1 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <span className="text-2xl sm:text-3xl select-none">
                        {BUILDINGS[selectedBuilding].emoji}
                      </span>
                    </motion.div>
                  )}

                  {/* Green highlight for valid placement */}
                  {isHovered && !hasBuilding && canPlace && selectedBuilding && (
                    <div className="absolute inset-0 bg-emerald-400/25 rounded-lg pointer-events-none" />
                  )}

                  {/* Red overlay for invalid placement */}
                  {isHovered && selectedBuilding && !canPlace && !hasBuilding && (
                    <div className="absolute inset-0 bg-red-500/25 rounded-lg flex items-center justify-center pointer-events-none">
                      <span className="text-red-600 text-xs font-bold">✕</span>
                    </div>
                  )}
                </motion.div>
              );
            }),
          )}
        </div>

        {/* Terrain legend (dynamic per world) */}
        <div className="mt-2 flex flex-wrap gap-2 justify-center">
          {visibleTerrains.map((terrain) => (
            <div key={terrain} className="flex items-center gap-1">
              <div
                className={`relative w-3 h-3 rounded-sm border border-white/10 overflow-hidden ${TERRAIN_CSS_CLASS[terrain]}`}
              />
              <span className={`text-[9px] ${theme.legendColor}`}>
                {tTerrain(terrain) ?? TERRAIN_LABELS[terrain]}
              </span>
            </div>
          ))}
        </div>

        {/* Expand Grid button */}
        {nextExpansion && (
          <div className="mt-2 flex justify-center">
            <button
              onClick={expandGrid}
              disabled={!canAffordExpansion}
              title={`Requires Level ${nextExpansion.level} · 🍃${nextExpansion.cost.leaves} ⚡${nextExpansion.cost.energy} 🔬${nextExpansion.cost.research}`}
              className={`text-xs font-semibold rounded-lg px-3 py-1.5 transition-all ${
                canAffordExpansion
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-700/40'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              📐 {t('grid.expandTo', { label: nextExpansion.label })}
              <span className="block text-[10px] font-normal opacity-80">
                Lv.{nextExpansion.level} · 🍃{nextExpansion.cost.leaves} ⚡{nextExpansion.cost.energy} 🔬{nextExpansion.cost.research}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* ─── Tile Info Popup ────────────────────────────────── */}
      <AnimatePresence>
        {selectedTile && selectedTileData && (
          <motion.div
            key="tile-info-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={clearSelectedTile}
          >
            <motion.div
              ref={popupRef}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-sm bg-gray-900/98 backdrop-blur-xl border border-emerald-700/40 rounded-2xl shadow-2xl shadow-black/60 p-5"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={clearSelectedTile}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-gray-800 hover:bg-red-900/60 text-gray-400 hover:text-white transition-all text-sm leading-none border border-gray-700 hover:border-red-600/50 active:scale-90"
                aria-label="Close"
              >
                ✕
              </button>

              {/* Header with Building Name & Level */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gray-800/80 border border-emerald-800/30 flex items-center justify-center">
                  <span className="text-3xl">{selectedTileData.bld.emoji}</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-emerald-300">
                    {tBuilding(selectedTileData.bld.id, 'name') ?? selectedTileData.bld.name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {t('grid.level', { level: selectedTileData.tile.building!.level })}
                    {selectedTileData.tile.building!.level >= 5 && (
                      <span className="ml-1.5 text-amber-400 font-semibold">{t('grid.maxLevel')}</span>
                    )}
                    {selectedTileData.tile.building!.level > 1 && selectedTileData.tile.building!.level < 5 && (
                      <span className="ml-1 text-amber-400">
                        {'★'.repeat(selectedTileData.tile.building!.level - 1)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Production rates */}
              <div className="bg-gray-800/60 rounded-lg p-3 mb-4 space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
                  {t('grid.productionPerTick')}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs">
                  {selectedTileData.bld.production.leaves > 0 && (
                    <span className="text-green-400">
                      🍃 +{(selectedTileData.bld.production.leaves * (1 + (selectedTileData.tile.building!.level - 1) * 0.8)).toFixed(1)}
                    </span>
                  )}
                  {selectedTileData.bld.production.energy > 0 && (
                    <span className="text-yellow-400">
                      ⚡ +{(selectedTileData.bld.production.energy * (1 + (selectedTileData.tile.building!.level - 1) * 0.8)).toFixed(1)}
                    </span>
                  )}
                  {selectedTileData.bld.production.research > 0 && (
                    <span className="text-blue-400">
                      🔬 +{(selectedTileData.bld.production.research * (1 + (selectedTileData.tile.building!.level - 1) * 0.8)).toFixed(1)}
                    </span>
                  )}
                  {selectedTileData.bld.upkeep > 0 && (
                    <span className="text-red-400">
                      ⚡ -{selectedTileData.bld.upkeep.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions — Upgrade is primary and large, Remove is secondary and separated */}
              <div className="space-y-2">
                {/* Upgrade Button — large and prominent */}
                {selectedTileData.upgradeCost && (
                  <button
                    onClick={() => upgradeBuilding(selectedTile.row, selectedTile.col)}
                    disabled={!selectedTileData.canAffordUpgrade}
                    className={`w-full text-sm font-semibold rounded-xl px-4 py-3 transition-all active:scale-[0.98] ${
                      selectedTileData.canAffordUpgrade
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-700/40'
                        : 'bg-gray-700/80 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    <span className="flex items-center justify-center gap-2">
                      {t('grid.upgradeToLevel', { level: selectedTileData.tile.building!.level + 1 })}
                    </span>
                    <span className="block text-xs font-normal opacity-80 mt-1">
                      {selectedTileData.upgradeCost.leaves > 0 && `🍃 ${selectedTileData.upgradeCost.leaves}`}
                      {selectedTileData.upgradeCost.energy > 0 && `  ⚡ ${selectedTileData.upgradeCost.energy}`}
                      {selectedTileData.upgradeCost.research > 0 && `  🔬 ${selectedTileData.upgradeCost.research}`}
                    </span>
                  </button>
                )}

                {/* Max level badge when fully upgraded */}
                {!selectedTileData.upgradeCost && (
                  <div className="w-full text-center text-sm font-semibold rounded-xl px-4 py-3 bg-amber-900/30 border border-amber-700/30 text-amber-300">
                    {t('grid.fullyUpgraded')}
                  </div>
                )}

                {/* Replace Button */}
                {replaceInfo && (
                  <button
                    onClick={() => replaceBuilding(selectedTile.row, selectedTile.col)}
                    disabled={!replaceInfo.canReplace}
                    className={`w-full text-xs font-semibold rounded-xl px-4 py-2.5 transition-all active:scale-[0.98] ${
                      replaceInfo.canReplace
                        ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-700/40'
                        : 'bg-gray-700/80 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {t('grid.replaceWith', { emoji: replaceInfo.newBld.emoji, name: tBuilding(selectedBuilding!, 'name') ?? replaceInfo.newBld.name })}
                  </button>
                )}

                {/* Separator */}
                <div className="border-t border-gray-800 pt-2 mt-1">
                  <button
                    onClick={() => setConfirmRemove({ row: selectedTile.row, col: selectedTile.col })}
                    className="w-full text-xs font-medium rounded-lg px-3 py-2 bg-gray-800/60 hover:bg-red-900/40 text-gray-500 hover:text-red-300 border border-gray-700/50 hover:border-red-700/50 transition-all"
                  >
                    {t('grid.removeStructure')}
                    <span className="text-[10px] opacity-60 ml-1">
                      ({t('grid.refund30')}{selectedTileData.refund.leaves > 0 ? ` · 🍃${selectedTileData.refund.leaves}` : ''}{selectedTileData.refund.energy > 0 ? ` ⚡${selectedTileData.refund.energy}` : ''})
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Remove Confirmation Modal */}
        {confirmRemove && (
          <motion.div
            key="confirm-remove"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setConfirmRemove(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs bg-gray-900 border border-red-800/50 rounded-2xl shadow-2xl p-5 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-3xl mb-3">🗑️</div>
              <h3 className="text-base font-bold text-white mb-1">{t('grid.removeConfirmTitle')}</h3>
              <p className="text-xs text-gray-400 mb-4">
                {t('grid.removeConfirmDesc')}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmRemove(null)}
                  className="flex-1 text-sm font-semibold rounded-xl px-3 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 transition-all active:scale-95"
                >
                  {t('grid.cancel')}
                </button>
                <button
                  onClick={() => {
                    removeBuilding(confirmRemove.row, confirmRemove.col);
                    setConfirmRemove(null);
                    clearSelectedTile();
                  }}
                  className="flex-1 text-sm font-semibold rounded-xl px-3 py-2.5 bg-red-600 hover:bg-red-500 text-white transition-all active:scale-95"
                >
                  {t('grid.remove')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
