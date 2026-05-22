'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TutorialStep {
  target: string | null;
  content: React.ReactNode;
}

const TOTAL_STEPS = 7;

function SpinningEarth() {
  return (
    <motion.span
      className="inline-block text-5xl"
      animate={{ rotate: 360 }}
      transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
    >
      🌍
    </motion.span>
  );
}

function FallingEmoji({ emoji, delay, x }: { emoji: string; delay: number; x: number }) {
  return (
    <motion.span
      className="pointer-events-none absolute text-2xl"
      initial={{ y: -30, x, opacity: 1 }}
      animate={{ y: 260, opacity: 0 }}
      transition={{ duration: 2.5, delay, ease: 'easeIn', repeat: Infinity, repeatDelay: 1 }}
    >
      {emoji}
    </motion.span>
  );
}

function AnimatedCursor({ rect }: { rect: SpotlightRect | null }) {
  if (!rect) return null;

  const targetX = rect.left + rect.width / 2;
  const targetY = rect.top + rect.height / 2;

  return (
    <motion.span
      className="pointer-events-none fixed z-[103] text-2xl drop-shadow-lg"
      style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
      initial={{ x: targetX - 60, y: targetY + 60, opacity: 0, scale: 1 }}
      animate={{
        x: targetX - 12,
        y: targetY - 12,
        opacity: 1,
        scale: [1, 1, 0.75, 1],
      }}
      transition={{
        x: { duration: 0.8, ease: 'easeInOut' },
        y: { duration: 0.8, ease: 'easeInOut' },
        opacity: { duration: 0.3 },
        scale: { duration: 1.4, times: [0, 0.6, 0.75, 1] },
      }}
    >
      👆
    </motion.span>
  );
}

function ResourceExplain({ emoji, label }: { emoji: string; label: string }) {
  return (
    <motion.span
      className="inline-flex items-center gap-1 rounded-full bg-emerald-800/50 px-2 py-0.5 text-[11px]"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
    >
      <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
        {emoji}
      </motion.span>
      {label}
    </motion.span>
  );
}

function PulsingBar({ color, delay, width }: { color: string; delay: number; width: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-emerald-950 overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: '10%' }}
        animate={{ width }}
        transition={{ duration: 1.2, delay, ease: 'easeOut' }}
      />
    </div>
  );
}

function StepContent({ step, onAdvance }: { step: number; onAdvance: () => void }) {
  const { t } = useLanguage();

  if (step === 0) {
    return (
      <div className="flex flex-col items-center text-center">
        <SpinningEarth />
        <motion.h2
          className="mt-4 text-xl font-extrabold text-emerald-100"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 12 }}
        >
          {t('tutorial.step0.title')}
        </motion.h2>
        <motion.p
          className="mt-2 text-sm text-emerald-300"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {t('tutorial.step0.p1')}
        </motion.p>
        <motion.button
          onClick={onAdvance}
          className="mt-6 rounded-lg bg-emerald-600 px-6 py-2 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-emerald-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {t('tutorial.next')}
        </motion.button>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div>
        <p className="mb-3 text-sm leading-relaxed text-emerald-100">
          {t('tutorial.step1.p1')}
        </p>
        <div className="flex flex-wrap gap-2">
          <ResourceExplain emoji="🌿" label={t('tutorial.step1.leaves')} />
          <ResourceExplain emoji="⚡" label={t('tutorial.step1.energy')} />
          <ResourceExplain emoji="🔬" label={t('tutorial.step1.research')} />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div>
        <p className="mb-3 text-sm leading-relaxed text-emerald-100">
          {t('tutorial.step2.p1')}
        </p>
        <motion.div
          className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-800/30 px-3 py-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <motion.span
            className="text-lg"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8, type: 'spring' }}
          >
            🌳
          </motion.span>
          <span className="text-[11px] text-emerald-300">{t('tutorial.step2.p2')}</span>
        </motion.div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div>
        <p className="mb-2 text-sm leading-relaxed text-emerald-100">
          {t('tutorial.step2.p2')}
        </p>
        <motion.div
          className="mt-2 rounded-lg border border-emerald-600/40 bg-emerald-800/20 p-2"
          animate={{ boxShadow: ['0 0 0px rgba(52,211,153,0)', '0 0 12px rgba(52,211,153,0.3)', '0 0 0px rgba(52,211,153,0)'] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-[11px] text-emerald-300">{t('tutorial.step2.p3')}</span>
        </motion.div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div>
        <p className="mb-3 text-sm leading-relaxed text-emerald-100">
          {t('tutorial.step3.p1')}
        </p>
        <div className="mt-2 space-y-1.5">
          <PulsingBar color="bg-green-500" delay={0.2} width="75%" />
          <PulsingBar color="bg-yellow-500" delay={0.4} width="55%" />
          <PulsingBar color="bg-blue-400" delay={0.6} width="85%" />
        </div>
      </div>
    );
  }

  if (step === 5) {
    return (
      <div>
        <p className="text-sm leading-relaxed text-emerald-100">
          {t('tutorial.step5.p1')}
        </p>
        <motion.div
          className="mt-3 flex justify-center gap-3 text-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {['🌊', '❄️', '🌴', '🌋'].map((e, i) => (
            <motion.span
              key={e}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
            >
              {e}
            </motion.span>
          ))}
        </motion.div>
      </div>
    );
  }

  // Step 6 — completion
  return (
    <div className="relative flex flex-col items-center overflow-hidden text-center py-2">
      <div className="absolute inset-0 pointer-events-none">
        {['🌿', '🌊', '❄️', '🌴', '🌿', '🌊', '❄️', '🌴'].map((e, i) => (
          <FallingEmoji key={i} emoji={e} delay={i * 0.35} x={20 + (i * 40) % 280} />
        ))}
      </div>
      <motion.h2
        className="text-xl font-extrabold text-emerald-100"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 12 }}
      >
        {t('tutorial.completion.title')}
      </motion.h2>
      <motion.button
        onClick={onAdvance}
        className="relative z-10 mt-6 rounded-lg bg-emerald-600 px-6 py-2 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-emerald-500"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {t('tutorial.finish')}
      </motion.button>
    </div>
  );
}

const STEPS: TutorialStep[] = [
  { target: null, content: null },
  { target: 'resource-bar', content: null },
  { target: 'game-grid', content: null },
  { target: 'building-panel', content: null },
  { target: 'metrics-dashboard', content: null },
  { target: 'world-selector', content: null },
  { target: null, content: null },
];

export default function Tutorial() {
  const { t } = useLanguage();
  const showTutorial = useGameStore((s) => s.showTutorial);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const advanceTutorial = useGameStore((s) => s.advanceTutorial);
  const dismissTutorial = useGameStore((s) => s.dismissTutorial);

  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const step = STEPS[tutorialStep] ?? STEPS[STEPS.length - 1];

  const finishTutorial = useCallback(() => {
    dismissTutorial();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dismissTutorial]);

  const handleAdvance = useCallback(() => {
    advanceTutorial();
  }, [advanceTutorial]);

  const updateRect = useCallback(() => {
    if (!step.target) {
      setRect(null);
      return;
    }
    const el = document.querySelector(`[data-tutorial-id="${step.target}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      setRect({
        top: r.top - 6,
        left: r.left - 6,
        width: r.width + 12,
        height: r.height + 12,
      });
    } else {
      setRect(null);
    }
  }, [step.target]);

  // Auto-scroll to target element when step changes
  useEffect(() => {
    if (!showTutorial || !step.target) return;

    const el = document.querySelector(`[data-tutorial-id="${step.target}"]`);
    if (!el) return;

    // Wait a tick for layout to settle
    const timer = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const viewH = window.innerHeight;
      // If element is not fully visible, scroll to it
      if (r.top < 0 || r.bottom > viewH) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Update rect after scroll finishes
        setTimeout(updateRect, 500);
      } else {
        updateRect();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [showTutorial, tutorialStep, step.target, updateRect]);

  useEffect(() => {
    if (!showTutorial) return;
    updateRect();
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect);
    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [showTutorial, tutorialStep, updateRect]);

  // Scroll back to top when tutorial ends (last step dismissed)
  useEffect(() => {
    if (!showTutorial && tutorialStep >= TOTAL_STEPS) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [showTutorial, tutorialStep]);

  const tooltipStyle = useMemo<React.CSSProperties>(() => {
    if (!rect) {
      return { position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    }

    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 640;
    const tooltipW = isMobile ? Math.min(vw - pad * 2, 360) : 420;
    const tooltipH = 240;

    let top = rect.top + rect.height + pad;
    let left: number;

    if (isMobile) {
      // Center horizontally on mobile
      left = Math.max(pad, (vw - tooltipW) / 2);
    } else {
      left = Math.max(pad, Math.min(rect.left, vw - tooltipW - pad));
    }

    // If it goes below viewport, show above instead
    if (top + tooltipH > vh - pad) {
      top = Math.max(pad, rect.top - tooltipH - pad);
    }

    // Final clamp — never go off screen
    top = Math.max(pad, Math.min(top, vh - tooltipH - pad));

    return { position: 'fixed', top, left, maxWidth: tooltipW };
  }, [rect]);

  if (!showTutorial || tutorialStep >= TOTAL_STEPS) return null;

  const isFullscreen = !step.target;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`tutorial-overlay-${tutorialStep}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-[100]"
      >
        {/* Dark overlay with spotlight cutout */}
        <svg className="absolute inset-0 h-full w-full pointer-events-none">
          <defs>
            <mask id="spotlight-mask">
              <rect width="100%" height="100%" fill="white" />
              {rect && (
                <rect
                  x={rect.left}
                  y={rect.top}
                  width={rect.width}
                  height={rect.height}
                  rx={12}
                  fill="black"
                />
              )}
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0,0,0,0.78)"
            mask="url(#spotlight-mask)"
          />
        </svg>

        {/* Click-through blocker */}
        <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

        {/* Pulsing spotlight border */}
        {rect && (
          <motion.div
            className="pointer-events-none absolute rounded-xl border-2 border-emerald-400/70"
            style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
            animate={{
              boxShadow: [
                '0 0 8px rgba(52,211,153,0.2)',
                '0 0 24px rgba(52,211,153,0.5)',
                '0 0 8px rgba(52,211,153,0.2)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}

        {/* Animated cursor — hidden on mobile (touch devices don't need it) */}
        <AnimatePresence mode="wait">
          <span className="hidden sm:block">
            <AnimatedCursor key={`cursor-${tutorialStep}`} rect={rect} />
          </span>
        </AnimatePresence>

        {/* Tooltip card */}
        <motion.div
          key={`tooltip-${tutorialStep}`}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={isFullscreen ? undefined : tooltipStyle}
          className={`z-[102] rounded-xl border border-emerald-500/30 bg-emerald-950/80 p-4 sm:p-5 shadow-2xl backdrop-blur-md ${
            isFullscreen
              ? 'fixed inset-0 m-auto w-[90vw] sm:w-[340px] h-fit max-h-[90vh]'
              : 'w-full max-w-md'
          }`}
        >
          {/* Step counter for spotlight steps */}
          {!isFullscreen && (
            <p className="mb-2 text-[10px] font-medium text-emerald-500/80">
              {t('tutorial.stepOf', { current: String(tutorialStep + 1), total: String(TOTAL_STEPS) })}
            </p>
          )}

          {/* Step content */}
          <StepContent step={tutorialStep} onAdvance={tutorialStep === TOTAL_STEPS - 1 ? finishTutorial : handleAdvance} />

          {/* Navigation for spotlight steps */}
          {!isFullscreen && (
            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={finishTutorial}
                className="text-[11px] text-emerald-500/70 transition-colors hover:text-emerald-300 py-1 px-2 active:scale-95"
              >
                {t('tutorial.skip')}
              </button>
              <motion.button
                onClick={handleAdvance}
                className="rounded-md bg-emerald-600 px-5 py-2 sm:py-1.5 text-xs font-semibold text-white shadow-md transition-colors hover:bg-emerald-500 active:scale-95"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {t('tutorial.next')}
              </motion.button>
            </div>
          )}

          {/* Progress dots */}
          <div className="mt-4 flex items-center justify-center gap-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <motion.div
                key={i}
                className={`h-1.5 rounded-full transition-colors ${
                  i === tutorialStep
                    ? 'w-4 bg-emerald-400'
                    : i < tutorialStep
                      ? 'w-1.5 bg-emerald-600'
                      : 'w-1.5 bg-emerald-800'
                }`}
                layout
              />
            ))}
          </div>

          {/* Skip on fullscreen steps */}
          {isFullscreen && (
            <button
              onClick={finishTutorial}
              className="mt-3 block w-full text-center text-[11px] text-emerald-500/60 transition-colors hover:text-emerald-300 py-1 active:scale-95"
            >
              {t('tutorial.skip')}
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
