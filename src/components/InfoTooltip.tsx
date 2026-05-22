'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/lib/i18n';

interface InfoTooltipProps {
  title: string;
  emoji: string;
  children: React.ReactNode;
}

export default function InfoTooltip({ title, emoji, children }: InfoTooltipProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-gray-600 text-[9px] font-bold text-gray-400 transition-colors hover:border-emerald-400 hover:text-emerald-400 ml-1.5 shrink-0"
        aria-label={`Info about ${title}`}
      >
        ?
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: 'spring', damping: 24, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="mx-4 w-full max-w-sm rounded-xl border border-emerald-700/50 bg-emerald-950/95 p-5 shadow-2xl backdrop-blur-md"
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="text-2xl">{emoji}</span>
                <h4 className="text-sm font-bold text-emerald-200">{title}</h4>
              </div>
              <div className="text-xs leading-relaxed text-emerald-300/90">
                {children}
              </div>
              <button
                onClick={() => setOpen(false)}
                className="mt-4 w-full rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-600"
              >
                {t('tooltip.gotIt')}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
