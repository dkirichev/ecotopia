'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';

export default function AuthPanel({ onProfileClick }: { onProfileClick?: () => void }) {
  const { userId, username, logout: storeLogout } = useGameStore();
  const { t } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Validate session on mount — if cookie was cleared, force logout
  useEffect(() => {
    if (!userId) return;
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          storeLogout();
        }
      })
      .catch(() => {
        storeLogout();
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save game every 30 seconds
  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(() => {
      saveGame();
    }, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  const saveGame = useCallback(async () => {
    if (!userId) return;
    setSaving(true);
    try {
      const state = useGameStore.getState();
      const gamePayload = {
        worlds: state.worlds,
        currentWorld: state.currentWorld,
        resources: state.resources,
        metrics: state.metrics,
        level: state.level,
        xp: state.xp,
        xpToNextLevel: state.xpToNextLevel,
        totalBuildingsPlaced: state.totalBuildingsPlaced,
        buildingCounts: state.buildingCounts,
        unlockedAchievements: state.unlockedAchievements,
        purchasedUpgrades: state.purchasedUpgrades,
        prestigeLevel: state.prestigeLevel,
        prestigeMultiplier: state.prestigeMultiplier,
        quizStreak: state.quizStreak,
        totalQuizCorrect: state.totalQuizCorrect,
        totalQuizAnswered: state.totalQuizAnswered,
        totalLeavesEarned: state.totalLeavesEarned,
        totalEnergyEarned: state.totalEnergyEarned,
        totalResearchEarned: state.totalResearchEarned,
        unlockedWorlds: state.unlockedWorlds,
        gridSize: state.gridSize,
      };

      await fetch('/api/auth/save-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameState: gamePayload,
          ecoScore: state.resources.ecoScore,
          level: state.level,
        }),
      });

      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: state.username || 'Anonymous',
          ecoScore: Math.floor(state.resources.ecoScore),
          level: state.level,
          biodiversity: state.metrics.biodiversity,
          co2Level: state.metrics.co2Level,
          airQuality: state.metrics.airQuality,
          waterPurity: state.metrics.waterPurity,
          happiness: state.metrics.happiness,
          totalBuildings: state.totalBuildingsPlaced,
          prestigeLevel: state.prestigeLevel,
        }),
      });
    } catch (e) {
      console.error('Auto-save failed:', e);
    }
    setSaving(false);
  }, [userId]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await fetch('/api/auth/me', { method: 'DELETE' });
    storeLogout();
  };

  if (userId && username) {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-1.5 bg-gray-800/50 rounded-lg px-2.5 py-1.5 border border-emerald-900/30 hover:border-emerald-600/40 hover:bg-gray-700/50 transition-all cursor-pointer"
          title="Account menu"
        >
          <div className="w-5 h-5 rounded-full bg-emerald-700 flex items-center justify-center text-[10px] font-bold text-white">
            {username[0].toUpperCase()}
          </div>
          <span className="text-xs text-emerald-300 font-medium">{username}</span>
          {saving && <span className="text-[9px] text-yellow-500 animate-pulse ml-1">saving...</span>}
          <span className="text-[10px] text-gray-500 ml-0.5">{dropdownOpen ? '▲' : '▼'}</span>
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-1 w-44 bg-gray-900 border border-emerald-800/40 rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
            <button
              onClick={() => { setDropdownOpen(false); onProfileClick?.(); }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-emerald-300 hover:bg-emerald-900/40 transition-colors text-left"
            >
              <span>⚙️</span> <span>{t('authPanel.profileSettings')}</span>
            </button>
            {username === 'admin' && (
              <>
                <div className="h-px bg-emerald-900/30" />
                <button
                  onClick={() => { setDropdownOpen(false); window.location.href = '/admin'; }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-amber-400 hover:bg-amber-900/20 transition-colors text-left"
                >
                  <span>🛡️</span> <span>{t('authPanel.adminPanel')}</span>
                </button>
              </>
            )}
            <div className="h-px bg-emerald-900/30" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-400 hover:bg-red-900/20 transition-colors text-left"
            >
              <span>↪</span> <span>{t('authPanel.logout')}</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
