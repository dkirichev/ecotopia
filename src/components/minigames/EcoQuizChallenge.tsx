'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUIZ_QUESTIONS } from '@/game/data';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

const GAME_DURATION = 60;
const BASE_TIME_PER_QUESTION = 12;
const MIN_TIME_PER_QUESTION = 5;

interface Props {
  onEnd: (score: number) => void;
}

export default function EcoQuizChallenge({ onEnd }: Props) {
  const { t } = useLanguage();
  const { tQuiz } = useGameTranslations();
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameTimeLeft, setGameTimeLeft] = useState(GAME_DURATION);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(BASE_TIME_PER_QUESTION);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [gameActive, setGameActive] = useState(true);
  const [flash, setFlash] = useState<'green' | 'red' | null>(null);
  const usedQuestionsRef = useRef<Set<number>>(new Set());

  // Pick random questions without repeats
  const shuffledQuestions = useMemo(() => {
    const indices = Array.from({ length: QUIZ_QUESTIONS.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, []);

  const currentQuestion = QUIZ_QUESTIONS[shuffledQuestions[questionIdx % shuffledQuestions.length]];
  const qt = tQuiz(currentQuestion.id);

  // Time per question decreases as score increases
  const getTimeForQuestion = useCallback((currentScore: number) => {
    return Math.max(MIN_TIME_PER_QUESTION, BASE_TIME_PER_QUESTION - Math.floor(currentScore / 3));
  }, []);

  // Game timer
  useEffect(() => {
    if (!gameActive) return;
    const timer = setInterval(() => {
      setGameTimeLeft(prev => {
        if (prev <= 1) {
          setGameActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameActive]);

  // Per-question timer
  useEffect(() => {
    if (!gameActive || showResult) return;
    if (questionTimeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setQuestionTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [gameActive, questionTimeLeft, showResult]); // eslint-disable-line react-hooks/exhaustive-deps

  // End game
  useEffect(() => {
    if (!gameActive) {
      const timer = setTimeout(() => onEnd(score), 800);
      return () => clearTimeout(timer);
    }
  }, [gameActive, score, onEnd]);

  const handleAnswer = useCallback((index: number) => {
    if (showResult || !gameActive) return;
    setSelected(index);
    setShowResult(true);
    setTotalAnswered(prev => prev + 1);

    const correct = index === currentQuestion.correctIndex;

    if (correct) {
      // Streak multiplier: 1x base, +0.5x per streak item
      const streakMultiplier = 1 + streak * 0.5;
      const difficultyBonus = currentQuestion.difficulty === 'hard' ? 3 : currentQuestion.difficulty === 'medium' ? 2 : 1;
      const points = Math.floor(difficultyBonus * streakMultiplier);
      setScore(prev => prev + points);
      setStreak(prev => {
        const newStreak = prev + 1;
        setBestStreak(bs => Math.max(bs, newStreak));
        return newStreak;
      });
      setTotalCorrect(prev => prev + 1);
      // Bonus time for correct answers: +2s to game clock
      setGameTimeLeft(prev => Math.min(prev + 2, GAME_DURATION));
      setFlash('green');
    } else {
      setStreak(0);
      // Penalty: lose 2s from game clock
      setGameTimeLeft(prev => Math.max(0, prev - 2));
      setFlash('red');
    }

    setTimeout(() => setFlash(null), 400);

    // Advance to next question after delay
    setTimeout(() => {
      if (!gameActive) return;
      setShowResult(false);
      setSelected(null);
      setQuestionIdx(prev => prev + 1);
      setQuestionTimeLeft(getTimeForQuestion(score + (correct ? 1 : 0)));
    }, 1500);
  }, [showResult, gameActive, currentQuestion, streak, score, getTimeForQuestion]);

  const difficultyColor = currentQuestion.difficulty === 'hard' ? 'text-red-400' : currentQuestion.difficulty === 'medium' ? 'text-yellow-400' : 'text-green-400';
  const difficultyEmoji = currentQuestion.difficulty === 'hard' ? '🔴' : currentQuestion.difficulty === 'medium' ? '🟡' : '🟢';

  return (
    <div className={`relative w-full h-full flex flex-col overflow-hidden rounded-2xl transition-colors duration-200 ${
      flash === 'green' ? 'bg-gradient-to-b from-emerald-900 to-gray-950' :
      flash === 'red' ? 'bg-gradient-to-b from-red-900/50 to-gray-950' :
      'bg-gradient-to-b from-indigo-950 to-gray-950'
    }`}>
      {/* HUD */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-black/40 backdrop-blur-sm z-10 gap-2">
        <div className="text-sm sm:text-lg font-bold text-indigo-300 truncate">{t('mg.quiz.title')}</div>
        <div className="flex items-center gap-2">
          {streak > 0 && (
            <span className="text-xs text-yellow-400 font-bold animate-pulse">🔥{streak}</span>
          )}
          <span className="text-base sm:text-xl font-bold text-white">{t('minigames.pts', { score })}</span>
        </div>
        <div className="text-sm text-amber-300 whitespace-nowrap">⏱ {gameTimeLeft}s</div>
      </div>

      {/* Game timer bar */}
      <div className="h-1 bg-gray-800">
        <motion.div
          className="h-full bg-gradient-to-r from-indigo-400 to-purple-500"
          animate={{ width: `${(gameTimeLeft / GAME_DURATION) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Question area */}
      <div className="flex-1 flex flex-col p-3 sm:p-4 min-h-0 overflow-y-auto">
        {/* Question timer */}
        <div className="mb-2">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span className={difficultyColor}>{difficultyEmoji} {currentQuestion.difficulty}</span>
            <span className={questionTimeLeft <= 3 ? 'text-red-400 animate-pulse font-bold' : ''}>
              {t('event.timeLeft', { seconds: questionTimeLeft })}
            </span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${questionTimeLeft <= 3 ? 'bg-red-500' : 'bg-indigo-500'}`}
              animate={{ width: `${(questionTimeLeft / getTimeForQuestion(score)) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={questionIdx}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-white text-sm sm:text-base mb-3 leading-relaxed font-medium">
              {qt?.question ?? currentQuestion.question}
            </p>

            {/* Options */}
            <div className="space-y-2">
              {(qt?.options ?? currentQuestion.options).map((option, i) => {
                let style = 'bg-gray-800/50 border-gray-700/50 text-gray-200 hover:bg-gray-700/50 hover:border-indigo-600/50';
                if (showResult) {
                  if (i === currentQuestion.correctIndex) {
                    style = 'bg-emerald-800/50 border-emerald-500 text-emerald-100 ring-2 ring-emerald-400/30';
                  } else if (i === selected && i !== currentQuestion.correctIndex) {
                    style = 'bg-red-900/50 border-red-500 text-red-200';
                  } else {
                    style = 'bg-gray-800/30 border-gray-700/30 text-gray-500';
                  }
                }

                return (
                  <motion.button
                    key={i}
                    whileHover={!showResult ? { scale: 1.02 } : {}}
                    whileTap={!showResult ? { scale: 0.98 } : {}}
                    onClick={() => !showResult && handleAnswer(i)}
                    className={`w-full text-left px-3 py-3 rounded-xl border transition-all flex items-center gap-2 active:scale-[0.98] ${style}`}
                    disabled={showResult}
                  >
                    <span className="w-6 h-6 rounded-full bg-gray-700/50 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm">{option}</span>
                    {showResult && i === currentQuestion.correctIndex && <span className="ml-auto">✅</span>}
                    {showResult && i === selected && i !== currentQuestion.correctIndex && <span className="ml-auto">❌</span>}
                  </motion.button>
                );
              })}
            </div>

            {/* Result explanation */}
            {showResult && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`mt-3 rounded-xl p-2.5 text-xs ${
                  selected === currentQuestion.correctIndex
                    ? 'bg-emerald-900/30 border border-emerald-700/30 text-emerald-200'
                    : 'bg-red-900/30 border border-red-700/30 text-red-200'
                }`}
              >
                {currentQuestion.explanation}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Stats bar at bottom */}
        <div className="mt-auto pt-2 flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-800/50">
          <span>{t('mg.quiz.qNumber', { n: totalAnswered + 1 })}</span>
          <span>{totalCorrect}/{totalAnswered} {t('mg.quiz.correct').toLowerCase()} · {t('mg.quiz.bestStreak')}: 🔥{bestStreak}</span>
        </div>
      </div>

      {/* Game Over overlay */}
      {!gameActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/70 flex items-center justify-center z-30"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-indigo-300">⏱ {t('mg.quiz.timesUp')}</div>
            <div className="text-sm text-gray-400 mt-2">
              {totalCorrect}/{totalAnswered} {t('mg.quiz.correct').toLowerCase()} · {t('mg.quiz.bestStreak')}: 🔥{bestStreak}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
