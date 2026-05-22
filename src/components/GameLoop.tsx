'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { TICK_INTERVAL } from '@/game/data';

export default function GameLoop() {
  const tick = useGameStore((s) => s.tick);

  useEffect(() => {
    const id = setInterval(tick, TICK_INTERVAL);
    return () => clearInterval(id);
  }, [tick]);

  return null;
}
