'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/game/store';
import { useGameTranslations, useLanguage } from '@/lib/i18n';

export default function ActiveEvents() {
  const { t } = useLanguage();
  const { tEvent } = useGameTranslations();
  const activeEvents = useGameStore((s) => s.activeEvents);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (activeEvents.length === 0) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeEvents.length]);

  if (activeEvents.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {activeEvents.map((ae) => {
        const remaining = Math.max(0, Math.ceil((ae.endTime - now) / 1000));
        return (
          <div
            key={`${ae.event.id}-${ae.startTime}`}
            className="flex items-center gap-2 rounded-lg border border-emerald-700/50 bg-emerald-900/40 px-3 py-2"
          >
            <span className="text-lg">{ae.event.emoji}</span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-emerald-200">
                {tEvent(ae.event.id, 'name') ?? ae.event.name}
              </p>
              <p className="text-[10px] text-emerald-400">{t('event.timeLeft', { seconds: remaining })}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
