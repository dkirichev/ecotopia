'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '@/game/store';
import { QUIZ_QUESTIONS, QUIZ_INTERVAL_MIN, QUIZ_INTERVAL_MAX } from '@/game/data';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage, useGameTranslations } from '@/lib/i18n';

interface Props {
  blocked?: boolean;
}

export default function QuizPopup({ blocked = false }: Props) {
  const { lastQuizTime, quizStreak, answerQuiz, level, showTutorial } = useGameStore();
  const { t } = useLanguage();
  const { tQuiz } = useGameTranslations();
  const [showQuiz, setShowQuiz] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [queued, setQueued] = useState(false);
  const nextIntervalRef = useRef(QUIZ_INTERVAL_MIN + Math.random() * (QUIZ_INTERVAL_MAX - QUIZ_INTERVAL_MIN));

  const question = QUIZ_QUESTIONS[questionIndex];
  const questionTranslation = tQuiz(question.id);
  const displayQuestion = questionTranslation?.question ?? question.question;
  const displayOptions = questionTranslation?.options ?? question.options;
  const displayExplanation = questionTranslation?.explanation ?? question.explanation;

  // Check if it's time for a quiz
  useEffect(() => {
    if (showTutorial || level < 3) return;
    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastQuizTime >= nextIntervalRef.current && !showQuiz) {
        if (blocked) {
          setQueued(true);
        } else {
          setQuestionIndex(Math.floor(Math.random() * QUIZ_QUESTIONS.length));
          setSelected(null);
          setShowResult(false);
          setTimeLeft(15);
          setShowQuiz(true);
          nextIntervalRef.current = QUIZ_INTERVAL_MIN + Math.random() * (QUIZ_INTERVAL_MAX - QUIZ_INTERVAL_MIN);
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [lastQuizTime, showQuiz, showTutorial, level, blocked]);

  // Show queued quiz when unblocked
  useEffect(() => {
    if (queued && !blocked && !showQuiz) {
      setQueued(false);
      setQuestionIndex(Math.floor(Math.random() * QUIZ_QUESTIONS.length));
      setSelected(null);
      setShowResult(false);
      setTimeLeft(15);
      setShowQuiz(true);
      nextIntervalRef.current = QUIZ_INTERVAL_MIN + Math.random() * (QUIZ_INTERVAL_MAX - QUIZ_INTERVAL_MIN);
    }
  }, [queued, blocked, showQuiz]);

  // Timer countdown
  useEffect(() => {
    if (!showQuiz || showResult) return;
    if (timeLeft <= 0) {
      handleAnswer(-1); // time ran out = wrong
      return;
    }
    const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [showQuiz, timeLeft, showResult]);

  const handleAnswer = useCallback((index: number) => {
    if (showResult) return;
    setSelected(index);
    setShowResult(true);
    const correct = index === question.correctIndex;
    answerQuiz(correct);

    // Auto close after delay
    setTimeout(() => setShowQuiz(false), 3000);
  }, [showResult, question, answerQuiz]);

  const handleSkip = () => {
    answerQuiz(false);
    setShowQuiz(false);
  };

  return (
    <AnimatePresence>
      {showQuiz && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && !showResult && handleSkip()}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            className="bg-gradient-to-br from-gray-900 via-emerald-950 to-gray-900 border border-emerald-700/50 rounded-2xl p-4 sm:p-6 max-w-lg w-full shadow-2xl shadow-emerald-900/30"
          >
            {/* Header */}
            <div className="flex justify-between items-start sm:items-center mb-4 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl sm:text-2xl shrink-0">🧠</span>
                <div className="min-w-0">
                  <h3 className="text-emerald-200 font-bold text-base sm:text-lg">{t('quiz.title')}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] text-emerald-500">
                      {question.difficulty === 'easy' ? '🟢' : question.difficulty === 'medium' ? '🟡' : '🔴'} {t('quiz.' + question.difficulty)}
                    </span>
                    {quizStreak > 0 && (
                      <span className="text-[10px] text-yellow-400">🔥 {t('quiz.streak')} {quizStreak}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!showResult && (
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs sm:text-sm font-bold ${
                    timeLeft <= 5 ? 'bg-red-900/50 text-red-300 animate-pulse' : 'bg-gray-800/50 text-emerald-300'
                  }`}>
                    ⏱️ {timeLeft}s
                  </div>
                )}
                {!showResult && (
                  <button onClick={handleSkip} className="text-gray-500 hover:text-gray-300 text-sm py-1 px-2 active:scale-95">
                    {t('quiz.skip')}
                  </button>
                )}
              </div>
            </div>

            {/* Question */}
            <p className="text-white text-sm sm:text-base mb-4 leading-relaxed">{displayQuestion}</p>

            {/* Options */}
            <div className="space-y-2 mb-4">
              {displayOptions.map((option, i) => {
                let style = 'bg-gray-800/50 border-gray-700/50 text-gray-200 hover:bg-gray-700/50 hover:border-emerald-600/50';
                if (showResult) {
                  if (i === question.correctIndex) {
                    style = 'bg-emerald-800/50 border-emerald-500 text-emerald-100 ring-2 ring-emerald-400/30';
                  } else if (i === selected && i !== question.correctIndex) {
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
                    className={`w-full text-left px-3 sm:px-4 py-3.5 sm:py-3 rounded-xl border transition-all flex items-center gap-2 sm:gap-3 active:scale-[0.98] ${style}`}
                    disabled={showResult}
                  >
                    <span className="w-6 h-6 rounded-full bg-gray-700/50 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm">{option}</span>
                    {showResult && i === question.correctIndex && <span className="ml-auto">✅</span>}
                    {showResult && i === selected && i !== question.correctIndex && <span className="ml-auto">❌</span>}
                  </motion.button>
                );
              })}
            </div>

            {/* Result & Explanation */}
            <AnimatePresence>
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`rounded-xl p-3 text-sm ${
                    selected === question.correctIndex
                      ? 'bg-emerald-900/30 border border-emerald-700/30 text-emerald-200'
                      : 'bg-red-900/30 border border-red-700/30 text-red-200'
                  }`}
                >
                  <p className="font-medium mb-1">
                    {selected === question.correctIndex ? t('quiz.correct') : t('quiz.incorrect')}
                    {selected === question.correctIndex && (
                      <span className="ml-2 text-yellow-400">+Rewards!</span>
                    )}
                  </p>
                  <p className="text-xs opacity-80">{displayExplanation}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Rewards preview */}
            {!showResult && (
              <div className="text-center text-[10px] text-emerald-600 mt-2">
                {t('quiz.rewardPreview', { bonus: (1 + quizStreak * 0.2).toFixed(1) })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
