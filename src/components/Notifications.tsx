'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';

const AUTO_DISMISS_MS = 4000;
const MAX_VISIBLE = 5;

export default function Notifications() {
  const notifications = useGameStore((s) => s.notifications);
  const dismissNotification = useGameStore((s) => s.dismissNotification);

  const visible = notifications.slice(-MAX_VISIBLE);

  const autoDismiss = useCallback(() => {
    const now = Date.now();
    for (const n of notifications) {
      if (now - n.createdAt > AUTO_DISMISS_MS) {
        dismissNotification(n.id);
      }
    }
  }, [notifications, dismissNotification]);

  useEffect(() => {
    const id = setInterval(autoDismiss, 500);
    return () => clearInterval(id);
  }, [autoDismiss]);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {visible.map((n) => (
          <motion.div
            key={n.id}
            layout
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="pointer-events-auto flex max-w-xs items-start gap-2 rounded-lg border border-emerald-700/50 bg-emerald-900/90 px-4 py-3 shadow-lg backdrop-blur-sm"
          >
            <span className="text-lg">{n.emoji}</span>
            <p className="flex-1 text-xs leading-snug text-emerald-100">
              {n.message}
            </p>
            <button
              onClick={() => dismissNotification(n.id)}
              className="ml-1 text-emerald-500 hover:text-emerald-300"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
