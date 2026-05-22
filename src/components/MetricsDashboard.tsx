'use client';

import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import InfoTooltip from './InfoTooltip';

function getBarColor(value: number, inverted: boolean): string {
  const effective = inverted ? 100 - value : value;
  if (effective >= 70) return 'bg-green-500';
  if (effective >= 40) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getTextColor(value: number, inverted: boolean): string {
  const effective = inverted ? 100 - value : value;
  if (effective >= 70) return 'text-green-400';
  if (effective >= 40) return 'text-yellow-400';
  return 'text-red-400';
}

export default function MetricsDashboard() {
  const metrics = useGameStore((s) => s.metrics);
  const { t } = useLanguage();

  const METRIC_CONFIG = [
    { key: 'co2Level' as const, label: t('metrics.co2Level'), emoji: '💨', inverted: true },
    { key: 'biodiversity' as const, label: t('metrics.biodiversity'), emoji: '🦋', inverted: false },
    { key: 'airQuality' as const, label: t('metrics.airQuality'), emoji: '🌬️', inverted: false },
    { key: 'waterPurity' as const, label: t('metrics.waterPurity'), emoji: '💧', inverted: false },
    { key: 'happiness' as const, label: t('metrics.happiness'), emoji: '😊', inverted: false },
  ];

  return (
    <div
      data-tutorial-id="metrics-dashboard"
      className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4"
    >
      <h3 className="mb-3 text-sm font-semibold text-emerald-300 flex items-center">
        🌍 {t('metrics.title')}
        <InfoTooltip title={t('metrics.title')} emoji="🌍">
          {t('metrics.tooltip')}
        </InfoTooltip>
      </h3>
      <div className="space-y-2.5">
        {METRIC_CONFIG.map(({ key, label, emoji, inverted }) => {
          const value = metrics[key];
          const displayValue = Math.round(value);
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-emerald-200">
                  {emoji} {label}
                </span>
                <span className={getTextColor(value, inverted)}>
                  {displayValue}%
                  {inverted && (
                    <span className="ml-1 text-[10px] text-emerald-500">
                      {t('metrics.lowerIsBetter')}
                    </span>
                  )}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${getBarColor(value, inverted)}`}
                  style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
