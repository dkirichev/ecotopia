'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import RecyclingSorter from '@/components/minigames/RecyclingSorter';
import PollutionCleanup from '@/components/minigames/PollutionCleanup';
import EcoQuizChallenge from '@/components/minigames/EcoQuizChallenge';

type GameId = 'recycling' | 'pollution' | 'quiz';
type Screen = 'select' | 'playing' | 'results';
type RewardBundle = { leaves: number; energy: number; research: number };

interface GameResult {
  gameId: GameId;
  score: number;
  leaves: RewardBundle['leaves'];
  energy: RewardBundle['energy'];
  research: RewardBundle['research'];
}

const COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes

interface Props {
  onClose: () => void;
}

export default function MiniGames({ onClose }: Props) {
  const { t } = useLanguage();
  const grantReward = useGameStore(s => s.grantReward);
  const cooldowns = useGameStore(s => s.miniGameCooldowns) as Record<GameId, number>;
  const setCooldown = useGameStore(s => s.setMiniGameCooldown);
  const [screen, setScreen] = useState<Screen>('select');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);

  const GAME_INFO: Record<GameId, {
    name: string;
    emoji: string;
    description: string;
    time: string;
    color: string;
    borderColor: string;
    rewardFormula: (score: number) => RewardBundle;
    rewardDesc: string;
  }> = {
    recycling: {
      name: t('minigames.recycling.name'),
      emoji: '♻️',
      description: t('minigames.recycling.desc'),
      time: t('minigames.recycling.time'),
      color: 'from-emerald-900/60 to-emerald-950/80',
      borderColor: 'border-emerald-700/40 hover:border-emerald-500/60',
      rewardFormula: (score) => ({ leaves: score * 5, energy: score * 2, research: 0 }),
      rewardDesc: t('minigames.recycling.rewardDesc'),
    },
    pollution: {
      name: t('minigames.pollution.name'),
      emoji: '🌊',
      description: t('minigames.pollution.desc'),
      time: t('minigames.pollution.time'),
      color: 'from-blue-900/60 to-blue-950/80',
      borderColor: 'border-blue-700/40 hover:border-blue-500/60',
      rewardFormula: (score) => ({ leaves: score * 4, energy: 0, research: score * 3 }),
      rewardDesc: t('minigames.pollution.rewardDesc'),
    },
    quiz: {
      name: t('minigames.quiz.name'),
      emoji: '🧠',
      description: t('minigames.quiz.desc'),
      time: t('minigames.quiz.time'),
      color: 'from-indigo-900/60 to-purple-950/80',
      borderColor: 'border-indigo-700/40 hover:border-indigo-500/60',
      rewardFormula: (score) => ({ leaves: score * 8, energy: score * 3, research: score * 5 }),
      rewardDesc: t('minigames.quiz.rewardDesc'),
    },
  };

  const getCooldownRemaining = (gameId: GameId): number => {
    const lastPlayed = cooldowns[gameId];
    if (!lastPlayed) return 0;
    const remaining = COOLDOWN_MS - (Date.now() - lastPlayed);
    return remaining > 0 ? remaining : 0;
  };

  const formatCooldown = (ms: number): string => {
    const s = Math.ceil(ms / 1000);
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const startGame = (gameId: GameId) => {
    if (getCooldownRemaining(gameId) > 0) return;
    setActiveGame(gameId);
    setScreen('playing');
  };

  const handleGameEnd = useCallback((gameId: GameId, score: number, rewardOverride?: RewardBundle) => {
    const info = GAME_INFO[gameId];
    const rewards = rewardOverride ?? info.rewardFormula(score);
    grantReward(rewards.leaves, rewards.energy, rewards.research);
    setResult({ gameId, score, ...rewards });
    setScreen('results');
    setCooldown(gameId, Date.now());
  }, [setCooldown, grantReward]);

  // Force re-render for cooldown timers
  const [, setTick] = useState(0);

  // Cooldown timer ticker
  useEffect(() => {
    const hasAnyCooldown = Object.values(cooldowns).some(v => {
      if (!v) return false;
      return Date.now() - v < COOLDOWN_MS;
    });
    if (!hasAnyCooldown) return;
    const interval = setInterval(() => setTick(n => n + 1), 1000);
    return () => clearInterval(interval);
  }, [cooldowns]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget && screen === 'select') onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 20 }}
        className="w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] flex flex-col bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-gray-900 to-gray-950 border-b border-gray-800">
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            🎮 <span>{t('minigames.title')}</span>
          </h2>
          <button
            onClick={screen === 'playing' ? undefined : onClose}
            className={`w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-all text-lg ${screen === 'playing' ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer active:scale-90'}`}
            disabled={screen === 'playing'}
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <AnimatePresence mode="wait">
            {/* GAME SELECTION SCREEN */}
            {screen === 'select' && (
              <motion.div
                key="select"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="p-4 space-y-3"
              >
                <p className="text-gray-400 text-sm text-center mb-4">
                  {t('minigames.subtitle')}
                </p>

                {(Object.keys(GAME_INFO) as GameId[]).map(gameId => {
                  const info = GAME_INFO[gameId];
                  const cooldownMs = getCooldownRemaining(gameId);
                  const onCooldown = cooldownMs > 0;

                  return (
                    <motion.div
                      key={gameId}
                      whileHover={onCooldown ? {} : { scale: 1.02 }}
                      className={`p-4 rounded-xl bg-gradient-to-r ${info.color} border ${info.borderColor} transition-all ${onCooldown ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="text-4xl">{info.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-white">{info.name}</h3>
                          <p className="text-sm text-gray-300 mt-1">{info.description}</p>
                          <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                            <span>⏱ {info.time}</span>
                            <span>💰 {info.rewardDesc}</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          {onCooldown ? (
                            <div className="text-center">
                              <div className="text-xs text-gray-500">{t('minigames.cooldownLabel')}</div>
                              <div className="text-sm font-mono text-amber-400">{formatCooldown(cooldownMs)}</div>
                            </div>
                          ) : (
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => startGame(gameId)}
                              className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold text-sm hover:from-emerald-500 hover:to-emerald-600 transition-all shadow-lg shadow-emerald-900/30"
                            >
                              {t('minigames.play')} ▶
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

            {/* PLAYING SCREEN */}
            {screen === 'playing' && activeGame && (
              <motion.div
                key="playing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-[60vh] sm:h-[70vh]"
              >
                {activeGame === 'recycling' && (
                  <RecyclingSorter onEnd={(score, rewards) => handleGameEnd('recycling', score, rewards)} />
                )}
                {activeGame === 'pollution' && (
                  <PollutionCleanup onEnd={(score) => handleGameEnd('pollution', score)} />
                )}
                {activeGame === 'quiz' && (
                  <EcoQuizChallenge onEnd={(score) => handleGameEnd('quiz', score)} />
                )}
              </motion.div>
            )}

            {/* RESULTS SCREEN */}
            {screen === 'results' && result && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-6 flex flex-col items-center text-center space-y-6"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="text-6xl"
                >
                  🏆
                </motion.div>

                <div>
                  <h3 className="text-2xl font-bold text-white">{t('minigames.gameComplete')}</h3>
                  <p className="text-gray-400 mt-1">{GAME_INFO[result.gameId].name}</p>
                </div>

                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-5xl font-bold text-emerald-300"
                >
                  {t('minigames.pts', { score: result.score })}
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="grid grid-cols-3 gap-4 w-full max-w-sm"
                >
                  {result.leaves > 0 && (
                    <div className="bg-emerald-900/30 rounded-xl p-3 border border-emerald-800/30">
                      <div className="text-2xl">🌿</div>
                      <div className="text-lg font-bold text-emerald-300">+{result.leaves}</div>
                      <div className="text-[10px] text-emerald-500">{t('resource.leaves')}</div>
                    </div>
                  )}
                  {result.energy > 0 && (
                    <div className="bg-amber-900/30 rounded-xl p-3 border border-amber-800/30">
                      <div className="text-2xl">⚡</div>
                      <div className="text-lg font-bold text-amber-300">+{result.energy}</div>
                      <div className="text-[10px] text-amber-500">{t('resource.energy')}</div>
                    </div>
                  )}
                  {result.research > 0 && (
                    <div className="bg-blue-900/30 rounded-xl p-3 border border-blue-800/30">
                      <div className="text-2xl">🔬</div>
                      <div className="text-lg font-bold text-blue-300">+{result.research}</div>
                      <div className="text-[10px] text-blue-500">{t('resource.research')}</div>
                    </div>
                  )}
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="flex flex-col items-center gap-3 w-full"
                >
                  <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900/30 border border-emerald-700/30 text-emerald-300 text-sm font-medium">
                    {t('minigames.rewardsAdded')}
                  </div>

                  <button
                    onClick={() => { setScreen('select'); setActiveGame(null); setResult(null); }}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gray-800/70 hover:bg-gray-700/80 border border-gray-600/40 hover:border-gray-500/60 rounded-xl text-sm text-gray-300 hover:text-white transition-all active:scale-95 backdrop-blur-sm"
                  >
                    ← {t('minigames.backToGames')}
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
