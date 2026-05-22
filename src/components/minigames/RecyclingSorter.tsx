'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUIZ_QUESTIONS } from '@/game/data';
import type { QuizQuestion } from '@/game/types';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

interface FallingItem {
  id: string;
  emoji: string;
  labelKey: string;
  bin: BinType;
  x: number;
  y: number;
  speed: number;
}

type BinType = 'glass' | 'paper' | 'plastic' | 'organic';

const ITEMS: { emoji: string; labelKey: string; bin: BinType }[] = [
  { emoji: '🍶', labelKey: 'mg.recycling.item.glassBottle', bin: 'glass' },
  { emoji: '📰', labelKey: 'mg.recycling.item.newspaper', bin: 'paper' },
  { emoji: '🥤', labelKey: 'mg.recycling.item.plasticBottle', bin: 'plastic' },
  { emoji: '🍌', labelKey: 'mg.recycling.item.banana', bin: 'organic' },
  { emoji: '🔋', labelKey: 'mg.recycling.item.battery', bin: 'glass' },
];

const BINS: { type: BinType; emoji: string; color: string; labelKey: string }[] = [
  { type: 'glass', emoji: '🟢', color: 'from-green-700 to-green-900', labelKey: 'mg.recycling.binLabel.glass' },
  { type: 'paper', emoji: '🔵', color: 'from-blue-700 to-blue-900', labelKey: 'mg.recycling.binLabel.paper' },
  { type: 'plastic', emoji: '🟡', color: 'from-yellow-700 to-yellow-900', labelKey: 'mg.recycling.binLabel.plastic' },
  { type: 'organic', emoji: '🟤', color: 'from-amber-800 to-amber-950', labelKey: 'mg.recycling.binLabel.organic' },
];

const GAME_DURATION = 30;
const QUIZ_TRIGGER_CORRECT = 5;
const QUIZ_QUESTION_COUNT = 5;
const QUIZ_REVEAL_MS = 900;
const QUIZ_BONUS_PER_CORRECT = { leaves: 2, energy: 1, research: 1 } as const;
const TRASH_QUIZ_KEYWORDS = [
  'trash', 'waste', 'recycl', 'plastic', 'paper', 'glass', 'metal',
  'compost', 'landfill', 'garbage', 'litter', 'organic', 'battery',
  'can', 'bottle', 'bag', 'microplastic', 'packaging',
];

interface RewardTotals {
  leaves: number;
  energy: number;
  research: number;
}

const TRASH_QUIZ_POOL = QUIZ_QUESTIONS.filter((question) => {
  const haystack = `${question.question} ${question.explanation} ${question.options.join(' ')}`.toLowerCase();
  return TRASH_QUIZ_KEYWORDS.some(keyword => haystack.includes(keyword));
});

function getRandomQuestions(pool: QuizQuestion[], count: number): QuizQuestion[] {
  const source = [...(pool.length >= count ? pool : QUIZ_QUESTIONS)];
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [source[i], source[j]] = [source[j], source[i]];
  }
  return source.slice(0, count);
}

interface Props {
  onEnd: (score: number, rewards?: RewardTotals) => void;
}

export default function RecyclingSorter({ onEnd }: Props) {
  const { t } = useLanguage();
  const { tQuiz } = useGameTranslations();
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [flash, setFlash] = useState<string | null>(null);
  const [sparkles, setSparkles] = useState<{ id: string; x: number; y: number }[]>([]);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [correctSinceQuiz, setCorrectSinceQuiz] = useState(0);
  const [quizActive, setQuizActive] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizShowResult, setQuizShowResult] = useState(false);
  const [bonusRewards, setBonusRewards] = useState<RewardTotals>({ leaves: 0, energy: 0, research: 0 });
  const [gameActive, setGameActive] = useState(true);
  const frameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const itemIdRef = useRef(0);
  const sparkleIdRef = useRef(0);
  const quizAdvanceTimerRef = useRef<number | null>(null);
  const gameStartRef = useRef<number>(0);
  const pauseStartedAtRef = useRef<number | null>(null);
  const currentQuizQuestion = quizQuestions[quizIndex] ?? null;
  const currentQuizTranslation = currentQuizQuestion ? tQuiz(currentQuizQuestion.id) : null;
  const quizOptions = currentQuizTranslation?.options ?? currentQuizQuestion?.options ?? [];
  const quizQuestionText = currentQuizTranslation?.question ?? currentQuizQuestion?.question ?? '';

  const finalRewards = useMemo<RewardTotals>(() => ({
    leaves: score * 5 + bonusRewards.leaves,
    energy: score * 2 + bonusRewards.energy,
    research: bonusRewards.research,
  }), [score, bonusRewards]);
  const bins = useMemo(() => BINS.map(bin => ({ ...bin, label: t(bin.labelKey) })), [t]);

  const spawnItem = useCallback((elapsed: number) => {
    const template = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    // Speed ramps with elapsed time: starts ~20, reaches ~60 by end
    const timeFactor = elapsed / GAME_DURATION;
    const baseSpeed = 18 + timeFactor * 40;
    const newItem: FallingItem = {
      id: `item-${itemIdRef.current++}`,
      ...template,
      x: 10 + Math.random() * 70,
      y: -10,
      speed: baseSpeed + Math.random() * 15,
    };
    setItems(prev => [...prev, newItem]);
  }, []);

  // Game loop
  useEffect(() => {
    if (!gameActive || quizActive) return;
    if (gameStartRef.current === 0) gameStartRef.current = Date.now();
    lastTimeRef.current = Date.now();

    const gameLoop = () => {
      const now = Date.now();
      const dt = Math.max(0, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      const elapsed = (now - gameStartRef.current) / 1000;
      const timeFactor = Math.min(elapsed / GAME_DURATION, 1);

      spawnTimerRef.current += dt;
      // Spawn interval: starts at 1.8s, shrinks to 0.35s by end of game
      const spawnInterval = Math.max(0.35, 1.8 - timeFactor * 1.45);
      if (spawnTimerRef.current >= spawnInterval) {
        spawnTimerRef.current = 0;
        spawnItem(elapsed);
        // After 60% of time, sometimes spawn 2 items at once
        if (timeFactor > 0.6 && Math.random() < timeFactor * 0.5) {
          spawnItem(elapsed);
        }
      }

      setItems(prev => {
        const updated = prev
          .map(item => ({ ...item, y: item.y + item.speed * dt }))
          .filter(item => item.y < 110);
        return updated;
      });

      frameRef.current = requestAnimationFrame(gameLoop);
    };

    frameRef.current = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(frameRef.current);
  }, [gameActive, quizActive, spawnItem]);

  useEffect(() => {
    if (quizActive) {
      pauseStartedAtRef.current = Date.now();
      return;
    }
    if (pauseStartedAtRef.current === null) return;
    const pausedFor = Date.now() - pauseStartedAtRef.current;
    gameStartRef.current += pausedFor;
    pauseStartedAtRef.current = null;
  }, [quizActive]);

  // Timer
  useEffect(() => {
    if (!gameActive || quizActive) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameActive(false);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameActive, quizActive]);

  // End game
  useEffect(() => {
    if (!gameActive && timeLeft === 0) {
      const timer = setTimeout(() => onEnd(score, finalRewards), 800);
      return () => clearTimeout(timer);
    }
  }, [gameActive, timeLeft, score, finalRewards, onEnd]);

  useEffect(() => {
    return () => {
      if (quizAdvanceTimerRef.current !== null) {
        window.clearTimeout(quizAdvanceTimerRef.current);
      }
    };
  }, []);

  const startQuizBreak = useCallback(() => {
    setQuizQuestions(getRandomQuestions(TRASH_QUIZ_POOL, QUIZ_QUESTION_COUNT));
    setQuizIndex(0);
    setQuizCorrect(0);
    setQuizSelected(null);
    setQuizShowResult(false);
    setQuizActive(true);
    setCorrectSinceQuiz(0);
  }, []);

  const finishQuizBreak = useCallback(() => {
    setQuizActive(false);
    setQuizQuestions([]);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizShowResult(false);
  }, []);

  const handleQuizAnswer = useCallback((optionIndex: number) => {
    if (!quizActive || quizShowResult || !currentQuizQuestion) return;

    setQuizSelected(optionIndex);
    setQuizShowResult(true);
    const correct = optionIndex === currentQuizQuestion.correctIndex;
    if (correct) {
      setQuizCorrect(prev => prev + 1);
      setBonusRewards(prev => ({
        leaves: prev.leaves + QUIZ_BONUS_PER_CORRECT.leaves,
        energy: prev.energy + QUIZ_BONUS_PER_CORRECT.energy,
        research: prev.research + QUIZ_BONUS_PER_CORRECT.research,
      }));
    }

    if (quizAdvanceTimerRef.current !== null) {
      window.clearTimeout(quizAdvanceTimerRef.current);
    }

    quizAdvanceTimerRef.current = window.setTimeout(() => {
      const isLast = quizIndex >= QUIZ_QUESTION_COUNT - 1;
      if (isLast) {
        finishQuizBreak();
        return;
      }
      setQuizIndex(prev => prev + 1);
      setQuizSelected(null);
      setQuizShowResult(false);
    }, QUIZ_REVEAL_MS);
  }, [quizActive, quizShowResult, currentQuizQuestion, quizIndex, finishQuizBreak]);

  const handleItemClick = (itemId: string) => {
    if (quizActive || !gameActive) return;
    setSelectedItem(itemId);
  };

  const handleBinClick = (binType: BinType) => {
    if (!selectedItem || !gameActive || quizActive) return;
    const item = items.find(i => i.id === selectedItem);
    if (!item) { setSelectedItem(null); return; }

    if (item.bin === binType) {
      setScore(prev => prev + 1);
      const sid = `sp-${sparkleIdRef.current++}`;
      setSparkles(prev => [...prev, { id: sid, x: item.x, y: item.y }]);
      setTimeout(() => setSparkles(prev => prev.filter(s => s.id !== sid)), 600);
      const nextCorrectCount = correctSinceQuiz + 1;
      if (nextCorrectCount >= QUIZ_TRIGGER_CORRECT) {
        startQuizBreak();
      } else {
        setCorrectSinceQuiz(nextCorrectCount);
      }
    } else {
      setScore(prev => Math.max(0, prev - 1));
      setFlash('red');
      setTimeout(() => setFlash(null), 300);
    }

    setItems(prev => prev.filter(i => i.id !== selectedItem));
    setSelectedItem(null);
  };

  return (
    <div className={`relative w-full h-full flex flex-col overflow-hidden rounded-2xl transition-colors ${flash === 'red' ? 'bg-red-900/30' : 'bg-gradient-to-b from-emerald-950 to-gray-950'}`}>
      {/* HUD */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-black/40 backdrop-blur-sm z-10 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="text-sm sm:text-lg font-bold text-emerald-300 truncate">{t('mg.recycling.title')}</div>
          {correctSinceQuiz > 0 && (
            <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 whitespace-nowrap">
              🎯 {t('mg.recycling.nextQuiz')}: {correctSinceQuiz}/{QUIZ_TRIGGER_CORRECT}
            </span>
          )}
        </div>
        <div className="text-base sm:text-xl font-bold text-white whitespace-nowrap">{t('mg.recycling.score')}: {score}</div>
        <div className="text-right">
          <div className="text-sm text-amber-300 whitespace-nowrap">⏱ {timeLeft}s</div>
          <div className="text-[10px] text-indigo-300 whitespace-nowrap">
            {t('mg.recycling.quizBonus')}: +{bonusRewards.leaves}🌿 +{bonusRewards.energy}⚡ +{bonusRewards.research}🔬
          </div>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1 bg-gray-800">
        <motion.div
          className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600"
          initial={{ width: '100%' }}
          animate={{ width: `${(timeLeft / GAME_DURATION) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Play area */}
      <div className="flex-1 relative min-h-0">
        <AnimatePresence>
          {items.map(item => (
            <motion.button
              key={item.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: selectedItem === item.id ? 1.3 : 1,
                opacity: 1,
                top: `${item.y}%`,
                left: `${item.x}%`,
              }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ top: { duration: 0 }, left: { duration: 0 }, scale: { duration: 0.15 } }}
              className={`absolute text-3xl cursor-pointer hover:scale-125 transition-transform z-10 ${selectedItem === item.id ? 'ring-2 ring-yellow-400 rounded-full bg-yellow-400/20' : ''}`}
              style={{ transform: 'translate(-50%, -50%)' }}
              onClick={() => handleItemClick(item.id)}
              title={t(item.labelKey)}
            >
              {item.emoji}
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Sparkles */}
        <AnimatePresence>
          {sparkles.map(s => (
            <motion.div
              key={s.id}
              initial={{ opacity: 1, scale: 0.5 }}
              animate={{ opacity: 0, scale: 2, y: -30 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute text-2xl pointer-events-none z-20"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              ✨
            </motion.div>
          ))}
        </AnimatePresence>

        {selectedItem && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs text-yellow-300 bg-black/60 px-3 py-1 rounded-full z-20">
            {t('mg.recycling.clickBin')} ↓
          </div>
        )}
      </div>

      {/* Bins */}
      <div className="flex gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 sm:py-3 bg-black/50 backdrop-blur-sm">
        {bins.map(bin => (
          <motion.button
            key={bin.type}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleBinClick(bin.type)}
            disabled={quizActive || !gameActive}
            className={`flex-1 py-2.5 sm:py-3 rounded-xl bg-gradient-to-b ${bin.color} text-center border border-white/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${selectedItem ? 'ring-2 ring-yellow-400/50 animate-pulse' : ''}`}
          >
            <div className="text-lg sm:text-xl">{bin.emoji}</div>
            <div className="text-[9px] sm:text-[10px] text-white/70 mt-0.5">{bin.label}</div>
          </motion.button>
        ))}
      </div>

      {/* Quiz break overlay */}
      <AnimatePresence>
        {quizActive && currentQuizQuestion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/85 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              className="w-full max-w-xl rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-indigo-950/80 to-slate-950 p-4 sm:p-5 shadow-xl shadow-indigo-900/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-indigo-200">{t('mg.recycling.quizBreakTitle')}</h3>
                  <p className="text-xs sm:text-sm text-indigo-300/80">{t('mg.recycling.quizBreakSubtitle')}</p>
                </div>
                <span className="text-[10px] sm:text-xs px-2 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 whitespace-nowrap">
                  {t('mg.recycling.timerPaused')}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-gray-300">
                <span>{t('mg.recycling.quizProgress', { current: quizIndex + 1, total: QUIZ_QUESTION_COUNT })}</span>
                <span>{t('mg.recycling.quizCorrect')}: {quizCorrect}/{QUIZ_QUESTION_COUNT}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-gray-800 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                  animate={{ width: `${((quizIndex + 1) / QUIZ_QUESTION_COUNT) * 100}%` }}
                  transition={{ duration: 0.25 }}
                />
              </div>

              <div className="mt-4 text-sm sm:text-base font-semibold text-white leading-relaxed">
                {quizQuestionText}
              </div>

              <div className="mt-3 space-y-2">
                {quizOptions.map((option, idx) => {
                  let style = 'bg-slate-800/50 border-slate-700/70 text-slate-100 hover:border-indigo-400/50 hover:bg-slate-700/60';
                  if (quizShowResult) {
                    if (idx === currentQuizQuestion.correctIndex) {
                      style = 'bg-emerald-800/40 border-emerald-500 text-emerald-100';
                    } else if (idx === quizSelected) {
                      style = 'bg-red-900/50 border-red-500 text-red-100';
                    } else {
                      style = 'bg-slate-900/30 border-slate-800 text-slate-500';
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      whileHover={!quizShowResult ? { scale: 1.01 } : {}}
                      whileTap={!quizShowResult ? { scale: 0.98 } : {}}
                      onClick={() => handleQuizAnswer(idx)}
                      disabled={quizShowResult}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-all disabled:cursor-default ${style}`}
                    >
                      <span className="font-bold mr-2 text-indigo-300">{String.fromCharCode(65 + idx)}.</span>
                      {option}
                    </motion.button>
                  );
                })}
              </div>

              {quizShowResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-3 rounded-xl border px-3 py-2 text-xs sm:text-sm ${
                    quizSelected === currentQuizQuestion.correctIndex
                      ? 'bg-emerald-900/30 border-emerald-700/40 text-emerald-200'
                      : 'bg-red-900/30 border-red-700/40 text-red-200'
                  }`}
                >
                  <div className="font-semibold">
                    {quizSelected === currentQuizQuestion.correctIndex ? `✅ ${t('mg.recycling.quizCorrect')}` : `❌ ${t('mg.recycling.quizWrong')}`}
                  </div>
                  <div className="mt-1">{currentQuizQuestion.explanation}</div>
                </motion.div>
              )}

              <div className="mt-3 text-[11px] sm:text-xs text-indigo-300/80">
                {t('mg.recycling.quizResume')}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over overlay */}
      {!gameActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/70 flex items-center justify-center z-30"
        >
          <div className="text-3xl font-bold text-emerald-300">{t('mg.recycling.timesUp')}</div>
        </motion.div>
      )}
    </div>
  );
}
