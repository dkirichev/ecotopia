'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/lib/i18n';

interface PollutionItem {
  id: string;
  emoji: string;
  label: string;
  x: number;
  y: number;
  spawnedAt: number;
  lifetime: number;
}

const POLLUTION_TYPES = [
  { emoji: '🛢️', label: 'Oil spill' },
  { emoji: '🗑️', label: 'Trash' },
  { emoji: '🧴', label: 'Chemicals' },
  { emoji: '🛍️', label: 'Plastic bag' },
];

const GAME_DURATION = 45;
const ITEM_LIFETIME_BASE = 4500;

interface Props {
  onEnd: (score: number) => void;
}

export default function PollutionCleanup({ onEnd }: Props) {
  const { t } = useLanguage();
  const [pollutionItems, setPollutionItems] = useState<PollutionItem[]>([]);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [sparkles, setSparkles] = useState<{ id: string; x: number; y: number }[]>([]);
  const [gameActive, setGameActive] = useState(true);
  const itemIdRef = useRef(0);
  const sparkleIdRef = useRef(0);
  const gameStartRef = useRef<number>(Date.now());

  const spawnPollution = useCallback((elapsed: number) => {
    const template = POLLUTION_TYPES[Math.floor(Math.random() * POLLUTION_TYPES.length)];
    // Lifetime shrinks from 4500ms to 1800ms as time advances
    const timeFactor = Math.min(elapsed / GAME_DURATION, 1);
    const lifetime = Math.max(1800, ITEM_LIFETIME_BASE - timeFactor * 2700);
    const item: PollutionItem = {
      id: `pol-${itemIdRef.current++}`,
      ...template,
      x: 8 + Math.random() * 80,
      y: 15 + Math.random() * 65,
      spawnedAt: Date.now(),
      lifetime,
    };
    setPollutionItems(prev => [...prev, item]);
  }, []);

  // Single spawning loop with time-based acceleration
  useEffect(() => {
    if (!gameActive) return;
    let timeout: NodeJS.Timeout;
    const scheduleSpawn = () => {
      const elapsed = (Date.now() - gameStartRef.current) / 1000;
      const timeFactor = Math.min(elapsed / GAME_DURATION, 1);
      // Spawn rate: starts at 1400ms, drops to 350ms by end
      const rate = Math.max(350, 1400 - timeFactor * 1050);
      timeout = setTimeout(() => {
        const elapsedNow = (Date.now() - gameStartRef.current) / 1000;
        spawnPollution(elapsedNow);
        // After 50% of time, chance to spawn 2 items; after 75%, chance for 3
        const tf = Math.min(elapsedNow / GAME_DURATION, 1);
        if (tf > 0.5 && Math.random() < tf * 0.4) {
          spawnPollution(elapsedNow);
        }
        if (tf > 0.75 && Math.random() < (tf - 0.5) * 0.5) {
          spawnPollution(elapsedNow);
        }
        scheduleSpawn();
      }, rate);
    };
    scheduleSpawn();
    return () => clearTimeout(timeout);
  }, [gameActive, spawnPollution]);

  // Expiry checker
  useEffect(() => {
    if (!gameActive) return;
    const checker = setInterval(() => {
      const now = Date.now();
      setPollutionItems(prev => {
        const expired = prev.filter(item => now - item.spawnedAt > item.lifetime);
        if (expired.length > 0) {
          setHealth(h => {
            const newH = Math.max(0, h - expired.length * 10);
            if (newH <= 0) setGameActive(false);
            return newH;
          });
        }
        return prev.filter(item => now - item.spawnedAt <= item.lifetime);
      });
    }, 200);
    return () => clearInterval(checker);
  }, [gameActive]);

  // Timer
  useEffect(() => {
    if (!gameActive) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameActive]);

  // End game
  useEffect(() => {
    if (!gameActive) {
      const timer = setTimeout(() => onEnd(score), 800);
      return () => clearTimeout(timer);
    }
  }, [gameActive, score, onEnd]);

  const handleCleanup = (itemId: string) => {
    const item = pollutionItems.find(i => i.id === itemId);
    if (!item) return;

    setScore(prev => prev + 1);
    setPollutionItems(prev => prev.filter(i => i.id !== itemId));

    const sid = `sparkle-${sparkleIdRef.current++}`;
    setSparkles(prev => [...prev, { id: sid, x: item.x, y: item.y }]);
    setTimeout(() => setSparkles(prev => prev.filter(s => s.id !== sid)), 700);
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden rounded-2xl">
      {/* HUD */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-black/40 backdrop-blur-sm z-10 gap-2">
        <div className="text-sm sm:text-lg font-bold text-blue-300 truncate">{t('mg.pollution.title')}</div>
        <div className="text-base sm:text-xl font-bold text-white whitespace-nowrap">{t('mg.pollution.cleaned')}: {score}</div>
        <div className="text-sm text-amber-300 whitespace-nowrap">⏱ {timeLeft}s</div>
      </div>

      {/* Timer bar */}
      <div className="h-1.5 sm:h-1 bg-gray-800">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-400 to-cyan-500"
          animate={{ width: `${(timeLeft / GAME_DURATION) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Health bar */}
      <div className="px-3 sm:px-4 py-1 bg-black/30">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-red-300">❤️</span>
          <div className="flex-1 h-2.5 sm:h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${health > 50 ? 'bg-green-500' : health > 25 ? 'bg-yellow-500' : 'bg-red-500'}`}
              animate={{ width: `${health}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <span className="text-white/70">{health}%</span>
        </div>
      </div>

      {/* Ocean scene */}
      <div className="flex-1 relative min-h-0 bg-gradient-to-b from-blue-900 via-blue-800 to-cyan-900">
        {/* Waves decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-blue-600 to-transparent" />
          <div className="absolute top-0 w-full h-16 bg-gradient-to-b from-blue-950 to-transparent" />
        </div>

        {/* Pollution items */}
        <AnimatePresence>
          {pollutionItems.map(item => (
            <motion.button
              key={item.id}
              initial={{ scale: 0, opacity: 0, rotate: -180 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.8 }}
              className="absolute text-3xl cursor-pointer z-10"
              style={{ left: `${item.x}%`, top: `${item.y}%`, transform: 'translate(-50%, -50%)' }}
              onClick={() => handleCleanup(item.id)}
              title={`Clean ${item.label}`}
            >
              {item.emoji}
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Sparkle effects */}
        <AnimatePresence>
          {sparkles.map(s => (
            <motion.div
              key={s.id}
              initial={{ opacity: 1, scale: 0.5 }}
              animate={{ opacity: 0, scale: 2.5, y: -40 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="absolute pointer-events-none z-20 text-2xl"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              ✨
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Game Over overlay */}
      {!gameActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/70 flex items-center justify-center z-30"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-300">
              {health <= 0 ? t('mg.pollution.gameOver') : t('mg.pollution.survived')}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
