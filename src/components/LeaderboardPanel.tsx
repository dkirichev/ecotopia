'use client';

import { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import { motion, AnimatePresence } from 'framer-motion';
import InfoTooltip from './InfoTooltip';

interface LeaderboardEntry {
  playerName: string;
  ecoScore: number;
  level: number;
}

interface UserProfile {
  username: string;
  bio: string;
  ecoScore: number;
  level: number;
  createdAt: string;
}

function ProfileModal({
  username,
  onClose,
}: {
  username: string;
  onClose: () => void;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/users/${encodeURIComponent(username)}`);
        if (!res.ok) throw new Error('Failed to fetch profile');
        const data = await res.json();
        if (!cancelled) {
          setProfile(data.user ?? data);
          setError(null);
        }
      } catch {
        if (!cancelled) setError('Could not load profile');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [username]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="mx-4 w-full max-w-sm rounded-xl border border-emerald-700/50 bg-emerald-950 p-6 shadow-xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 24, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <p className="py-8 text-center text-sm text-emerald-500">
            {t('leaderboard.loading')}
          </p>
        ) : error || !profile ? (
          <p className="py-8 text-center text-sm text-red-400">
            {error ?? 'Profile not found'}
          </p>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700 text-2xl font-bold text-white">
              {profile.username.charAt(0).toUpperCase()}
            </div>
            <h4 className="text-lg font-semibold text-emerald-200">
              {profile.username}
            </h4>
            {profile.bio && (
              <p className="text-xs text-emerald-400">{profile.bio}</p>
            )}
            <div className="mt-2 grid w-full grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-emerald-900/60 px-3 py-2">
                <p className="text-emerald-500">{t('leaderboard.ecoScore')}</p>
                <p className="text-lg font-bold text-emerald-200">
                  {Math.floor(profile.ecoScore).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-emerald-900/60 px-3 py-2">
                <p className="text-emerald-500">{t('leaderboard.level')}</p>
                <p className="text-lg font-bold text-emerald-200">
                  {profile.level}
                </p>
              </div>
            </div>
            <p className="mt-1 text-[10px] text-emerald-600">
              {t('leaderboard.memberSince')}{' '}
              {new Date(profile.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        )}
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-md bg-emerald-800/60 px-3 py-2 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-700/60"
        >
          Close
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function LeaderboardPanel() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const { t } = useLanguage();

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/leaderboard');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setEntries(data);
      setError(null);
    } catch {
      setError('Could not load leaderboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 60_000);
    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  return (
    <div className="rounded-xl border border-emerald-700/50 bg-emerald-900/40 p-4">
      <h3 className="mb-3 flex items-center text-sm font-semibold text-emerald-300">
        {t('leaderboard.title')}
        <InfoTooltip title={t('leaderboard.title')} emoji="🏅">
          Your score is automatically saved and updated on the leaderboard.
        </InfoTooltip>
      </h3>

      {loading ? (
        <p className="py-4 text-center text-xs text-emerald-500">{t('leaderboard.loading')}</p>
      ) : error ? (
        <div className="py-4 text-center">
          <p className="text-xs text-red-400">{error}</p>
          <button
            onClick={fetchLeaderboard}
            className="mt-2 text-xs text-emerald-400 hover:text-emerald-300"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-emerald-800/40">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-emerald-950/60 text-emerald-400">
                <th className="px-3 py-2 text-left">{t('leaderboard.rank')}</th>
                <th className="px-3 py-2 text-left">{t('leaderboard.player')}</th>
                <th className="px-3 py-2 text-right">{t('leaderboard.ecoScore')}</th>
                <th className="px-3 py-2 text-right">{t('leaderboard.level')}</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-4 text-center text-emerald-500"
                  >
                    {t('leaderboard.noEntries')}
                  </td>
                </tr>
              ) : (
                entries.map((entry, i) => (
                  <tr
                    key={`${entry.playerName}-${i}`}
                    className="border-t border-emerald-800/30 text-emerald-200"
                  >
                    <td className="px-3 py-1.5">
                      {i === 0
                        ? '🥇'
                        : i === 1
                          ? '🥈'
                          : i === 2
                            ? '🥉'
                            : i + 1}
                    </td>
                    <td className="px-3 py-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedPlayer(entry.playerName)}
                        className="cursor-pointer text-emerald-300 underline-offset-2 hover:text-emerald-100 hover:underline"
                      >
                        {entry.playerName}
                      </button>
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      {Math.floor(entry.ecoScore).toLocaleString()}
                    </td>
                    <td className="px-3 py-1.5 text-right">{entry.level}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {selectedPlayer && (
          <ProfileModal
            username={selectedPlayer}
            onClose={() => setSelectedPlayer(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
