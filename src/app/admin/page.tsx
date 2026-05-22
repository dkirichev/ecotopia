'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/lib/i18n';

interface UserResources {
  leaves: number;
  energy: number;
  research: number;
  ecoScore: number;
}

interface UserListItem {
  id: string;
  username: string;
  bio: string;
  ecoScore: number;
  level: number;
  createdAt: string;
  updatedAt: string;
  resources: UserResources | null;
  currentWorld: string;
  prestigeLevel: number;
  gridSize: number;
}

interface UserDetail {
  id: string;
  username: string;
  bio: string;
  ecoScore: number;
  level: number;
  gameState: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

interface ConfirmAction {
  title: string;
  message: string;
  action: () => Promise<void>;
  variant: 'danger' | 'warning' | 'info';
}

const WORLD_NAMES: Record<string, string> = {
  grasslands: '🌿 Grasslands',
  ocean: '🌊 Ocean',
  arctic: '❄️ Arctic',
  jungle: '🌴 Jungle',
  volcanic: '🌋 Volcanic',
};

const WORLD_UNLOCK_LEVELS: Record<string, number> = {
  grasslands: 1,
  ocean: 12,
  arctic: 22,
  jungle: 35,
  volcanic: 50,
};

function ConfirmModal({ action, onClose }: { action: ConfirmAction; onClose: () => void }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    await action.action();
    setLoading(false);
    onClose();
  };

  const borderColor = action.variant === 'danger' ? 'border-red-600/50' : action.variant === 'warning' ? 'border-amber-600/50' : 'border-blue-600/50';
  const btnColor = action.variant === 'danger' ? 'bg-red-600 hover:bg-red-500' : action.variant === 'warning' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={`w-full max-w-md bg-gray-900 border ${borderColor} rounded-2xl p-6 shadow-2xl`}
      >
        <h3 className="text-lg font-bold text-white mb-2">⚠️ {action.title}</h3>
        <p className="text-sm text-gray-300 mb-6 leading-relaxed">{action.message}</p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition-all active:scale-95"
          >
            {t('admin.cancel')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 py-2.5 rounded-xl ${btnColor} text-white text-sm font-semibold transition-all active:scale-95 disabled:opacity-50`}
          >
            {loading ? t('admin.processing') : t('admin.confirm')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditUserModal({ user, onClose, onSaved }: { user: UserDetail; onClose: () => void; onSaved: () => void }) {
  const { t } = useLanguage();
  const gs = user.gameState ?? {};
  const resources = (gs.resources as UserResources) ?? { leaves: 0, energy: 0, research: 0, ecoScore: 0 };
  const currentWorld = (gs.currentWorld as string) ?? 'grasslands';

  const [form, setForm] = useState({
    username: user.username,
    password: '',
    bio: user.bio,
    level: user.level,
    leaves: resources.leaves,
    energy: resources.energy,
    research: resources.research,
    ecoScore: resources.ecoScore,
    currentWorld,
    gridSize: (gs.gridSize as number) ?? 6,
    prestigeLevel: (gs.prestigeLevel as number) ?? 0,
  });
  const [worldAccess, setWorldAccess] = useState<Record<string, boolean>>(() => {
    const access: Record<string, boolean> = {};
    const explicitUnlocks = (Array.isArray(gs.unlockedWorlds) ? gs.unlockedWorlds : []) as string[];
    for (const wId of Object.keys(WORLD_NAMES)) {
      access[wId] = wId === 'grasslands' || user.level >= WORLD_UNLOCK_LEVELS[wId] || explicitUnlocks.includes(wId);
    }
    return access;
  });
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);

  const handleSave = () => {
    setConfirm({
      title: t('admin.saveTitle'),
      message: t('admin.saveMessage', { username: user.username }),
      variant: 'warning',
      action: async () => {
        setError('');
        try {
          // Build unlockedWorlds from checkboxes
          const unlockedWorldsList = Object.entries(worldAccess)
            .filter(([, has]) => has)
            .map(([wId]) => wId);

          const gameStateUpdate: Record<string, unknown> = {
            level: Number(form.level),
            resources: { leaves: Number(form.leaves), energy: Number(form.energy), research: Number(form.research), ecoScore: Number(form.ecoScore) },
            currentWorld: form.currentWorld,
            gridSize: Number(form.gridSize),
            prestigeLevel: Number(form.prestigeLevel),
            prestigeMultiplier: 1 + Number(form.prestigeLevel) * 0.5,
            unlockedWorlds: unlockedWorldsList,
          };

          const res = await fetch(`/api/admin/users/${user.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: form.username !== user.username ? form.username : undefined,
              password: form.password || undefined,
              bio: form.bio,
              level: Number(form.level),
              ecoScore: Number(form.ecoScore),
              gameState: gameStateUpdate,
            }),
          });
          const data = await res.json();
          if (!res.ok) { setError(data.error || t('admin.failedToSave')); return; }
          onSaved();
          onClose();
        } catch {
          setError(t('admin.networkError'));
        }
      },
    });
  };

  const inputCls = 'w-full bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all';
  const labelCls = 'block text-[10px] text-gray-400 uppercase tracking-wider mb-1 font-medium';

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-950 border border-emerald-800/40 rounded-2xl shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gray-950/95 backdrop-blur-md border-b border-gray-800 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-lg font-bold text-white">{t('admin.editUser', { username: user.username })}</h2>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-90">✕</button>
          </div>

          <div className="p-6 space-y-6">
            {/* Profile Section */}
            <div>
              <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">{t('admin.profile')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>{t('admin.username')}</label>
                  <input value={form.username} onChange={(e) => setForm(p => ({ ...p, username: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>{t('admin.bio')}</label>
                  <input value={form.bio} onChange={(e) => setForm(p => ({ ...p, bio: e.target.value }))} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>{t('admin.newPassword')} <span className="text-gray-600">{t('admin.leaveBlank')}</span></label>
                  <input type="password" value={form.password} onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))} className={inputCls} placeholder="••••••••" minLength={4} />
                </div>
              </div>
            </div>

            {/* Level & Prestige */}
            <div>
              <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">{t('admin.levelPrestige')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>{t('admin.level')}</label>
                  <input type="number" min={1} max={99} value={form.level} onChange={(e) => setForm(p => ({ ...p, level: Number(e.target.value) }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>{t('admin.prestigeLevel')}</label>
                  <input type="number" min={0} max={50} value={form.prestigeLevel} onChange={(e) => setForm(p => ({ ...p, prestigeLevel: Number(e.target.value) }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>{t('admin.gridSize')}</label>
                  <select value={form.gridSize} onChange={(e) => setForm(p => ({ ...p, gridSize: Number(e.target.value) }))} className={inputCls}>
                    <option value={6}>6×6</option>
                    <option value={8}>8×8</option>
                    <option value={10}>10×10</option>
                    <option value={12}>12×12</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">{t('admin.resources')}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelCls}>🌿 Leaves</label>
                  <input type="number" min={0} value={form.leaves} onChange={(e) => setForm(p => ({ ...p, leaves: Number(e.target.value) }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>⚡ Energy</label>
                  <input type="number" min={0} value={form.energy} onChange={(e) => setForm(p => ({ ...p, energy: Number(e.target.value) }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>🔬 Research</label>
                  <input type="number" min={0} value={form.research} onChange={(e) => setForm(p => ({ ...p, research: Number(e.target.value) }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>🌍 Eco Score</label>
                  <input type="number" min={0} value={form.ecoScore} onChange={(e) => setForm(p => ({ ...p, ecoScore: Number(e.target.value) }))} className={inputCls} />
                </div>
              </div>
            </div>

            {/* World Access */}
            <div>
              <h3 className="text-sm font-semibold text-blue-400 mb-3 flex items-center gap-2">{t('admin.worldAccess')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(WORLD_NAMES).map(([wId, name]) => (
                  <label key={wId} className="flex items-center gap-3 bg-gray-900/50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-gray-800/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={worldAccess[wId] ?? false}
                      onChange={(e) => setWorldAccess(p => ({ ...p, [wId]: e.target.checked }))}
                      disabled={wId === 'grasslands'}
                      className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-emerald-500 focus:ring-emerald-600/30 cursor-pointer disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-200">{name}</span>
                    <span className="text-[10px] text-gray-500 ml-auto">Lv.{WORLD_UNLOCK_LEVELS[wId]}</span>
                  </label>
                ))}
              </div>
              <div className="mt-3">
                <label className={labelCls}>{t('admin.activeWorld')}</label>
                <select value={form.currentWorld} onChange={(e) => setForm(p => ({ ...p, currentWorld: e.target.value }))} className={inputCls}>
                  {Object.entries(WORLD_NAMES)
                    .filter(([wId]) => worldAccess[wId])
                    .map(([wId, name]) => (
                      <option key={wId} value={wId}>{name}</option>
                    ))}
                </select>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-900/20 border border-red-800/30 rounded-lg px-3 py-2">{error}</p>
            )}

            {/* Save Button */}
            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium transition-all active:scale-95">
                {t('admin.cancel')}
              </button>
              <button onClick={handleSave} className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all active:scale-95 shadow-lg shadow-emerald-900/30">
                {t('admin.saveChanges')}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {confirm && <ConfirmModal action={confirm} onClose={() => setConfirm(null)} />}
      </AnimatePresence>
    </>
  );
}

export default function AdminPanel() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [editUser, setEditUser] = useState<UserDetail | null>(null);
  const [sortBy, setSortBy] = useState<'createdAt' | 'level' | 'ecoScore' | 'username'>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) {
        if (res.status === 403 || res.status === 401) {
          window.location.href = '/';
          return;
        }
        throw new Error('Failed to fetch');
      }
      const data = await res.json();
      setUsers(data.users);
      setError('');
    } catch {
      setError(t('admin.failedToLoad'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleDelete = (user: UserListItem) => {
    setConfirm({
      title: t('admin.deleteTitle'),
      message: t('admin.deleteMessage', { username: user.username }),
      variant: 'danger',
      action: async () => {
        const res = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
        if (res.ok) {
          setUsers(prev => prev.filter(u => u.id !== user.id));
        }
      },
    });
  };

  const handleEdit = async (userId: string) => {
    const res = await fetch(`/api/admin/users/${userId}`);
    if (res.ok) {
      const data = await res.json();
      setEditUser(data.user);
    }
  };

  const handleQuickGift = (user: UserListItem, resource: string, amount: number) => {
    setConfirm({
      title: t('admin.giftTitle'),
      message: t('admin.giftMessage', { amount: amount.toLocaleString(), resource, username: user.username }),
      variant: 'info',
      action: async () => {
        const current = user.resources ?? { leaves: 0, energy: 0, research: 0, ecoScore: 0 };
        const key = resource === '🌿 Leaves' ? 'leaves' : resource === '⚡ Energy' ? 'energy' : resource === '🔬 Research' ? 'research' : 'ecoScore';
        const updatedResources = { ...current, [key]: (current[key as keyof UserResources] ?? 0) + amount };
        const res = await fetch(`/api/admin/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gameState: { resources: updatedResources } }),
        });
        if (res.ok) fetchUsers();
      },
    });
  };

  const handleLevelUp = (user: UserListItem, amount: number) => {
    const newLevel = Math.min(99, user.level + amount);
    setConfirm({
      title: t('admin.levelUpTitle'),
      message: t('admin.levelUpMessage', { username: user.username, from: user.level, to: newLevel }),
      variant: 'info',
      action: async () => {
        const res = await fetch(`/api/admin/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ level: newLevel, gameState: { level: newLevel } }),
        });
        if (res.ok) fetchUsers();
      },
    });
  };

  // Filter + sort
  const filteredUsers = users
    .filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'username') return a.username.localeCompare(b.username) * dir;
      if (sortBy === 'level') return (a.level - b.level) * dir;
      if (sortBy === 'ecoScore') return (a.ecoScore - b.ecoScore) * dir;
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
    });

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir('desc');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="text-5xl">⚙️</motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur-md border-b border-red-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center text-lg shadow-lg shadow-red-900/30">
              🛡️
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white truncate">{t('admin.title')}</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">{t('admin.registeredUsers', { count: users.length })}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="px-4 py-2 rounded-xl bg-emerald-800/40 hover:bg-emerald-700/50 border border-emerald-700/30 text-emerald-300 text-sm font-medium transition-all active:scale-95"
            >
              {t('admin.backToGame')}
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/20 border border-red-800/30 text-red-400 text-sm">{error}</div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
            <input
              type="text"
              placeholder={t('admin.searchUsers')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900/60 border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700/30 transition-all"
            />
          </div>
          <div className="flex gap-2">
            {(['createdAt', 'level', 'ecoScore', 'username'] as const).map((field) => {
              const labels: Record<string, string> = { createdAt: t('admin.sortDate'), level: t('admin.sortLevel'), ecoScore: t('admin.sortScore'), username: t('admin.sortName') };
              return (
                <button
                  key={field}
                  onClick={() => toggleSort(field)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all active:scale-95 ${
                    sortBy === field ? 'bg-emerald-800/50 text-emerald-300 border border-emerald-700/40' : 'bg-gray-900/50 text-gray-500 border border-gray-800 hover:text-gray-300'
                  }`}
                >
                  {labels[field]} {sortBy === field && (sortDir === 'asc' ? '↑' : '↓')}
                </button>
              );
            })}
          </div>
        </div>

        {/* User Cards */}
        <div className="space-y-3">
          <AnimatePresence>
            {filteredUsers.map((user) => (
              <motion.div
                key={user.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-gray-900/50 border border-gray-800/60 rounded-xl p-4 sm:p-5 hover:border-gray-700/60 transition-colors"
              >
                {/* User Info Row */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-700 to-teal-800 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{user.username}</p>
                      <p className="text-[10px] text-gray-500">
                        {t('admin.joined')} {new Date(user.createdAt).toLocaleDateString()} · {t('admin.updated')} {new Date(user.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Stats Badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-900/30 border border-amber-800/30 text-amber-300 text-xs font-medium">
                      ⭐ Lv.{user.level}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-900/30 border border-emerald-800/30 text-emerald-300 text-xs font-medium">
                      🌍 {Math.round(user.ecoScore)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-900/30 border border-blue-800/30 text-blue-300 text-xs font-medium">
                      {WORLD_NAMES[user.currentWorld] ?? user.currentWorld}
                    </span>
                    {user.prestigeLevel > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-900/30 border border-purple-800/30 text-purple-300 text-xs font-medium">
                        🔄 P{user.prestigeLevel}
                      </span>
                    )}
                  </div>
                </div>

                {/* Resources */}
                {user.resources && (
                  <div className="flex flex-wrap gap-3 mb-3 text-xs text-gray-400">
                    <span>🌿 {Math.round(user.resources.leaves).toLocaleString()}</span>
                    <span>⚡ {Math.round(user.resources.energy).toLocaleString()}</span>
                    <span>🔬 {Math.round(user.resources.research).toLocaleString()}</span>
                    <span className="text-gray-600">{t('admin.grid')} {user.gridSize}×{user.gridSize}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleEdit(user.id)}
                    className="px-3 py-2 rounded-lg bg-emerald-900/40 hover:bg-emerald-800/50 border border-emerald-800/30 text-emerald-300 text-xs font-medium transition-all active:scale-95"
                  >
                    {t('admin.edit')}
                  </button>
                  <button
                    onClick={() => handleLevelUp(user, 5)}
                    className="px-3 py-2 rounded-lg bg-amber-900/40 hover:bg-amber-800/50 border border-amber-800/30 text-amber-300 text-xs font-medium transition-all active:scale-95"
                  >
                    {t('admin.levelUp')}
                  </button>
                  <button
                    onClick={() => handleQuickGift(user, '🌿 Leaves', 10000)}
                    className="px-3 py-2 rounded-lg bg-green-900/40 hover:bg-green-800/50 border border-green-800/30 text-green-300 text-xs font-medium transition-all active:scale-95"
                  >
                    {t('admin.giftLeaves')}
                  </button>
                  <button
                    onClick={() => handleQuickGift(user, '⚡ Energy', 10000)}
                    className="px-3 py-2 rounded-lg bg-yellow-900/40 hover:bg-yellow-800/50 border border-yellow-800/30 text-yellow-300 text-xs font-medium transition-all active:scale-95"
                  >
                    {t('admin.giftEnergy')}
                  </button>
                  <button
                    onClick={() => handleQuickGift(user, '🔬 Research', 5000)}
                    className="px-3 py-2 rounded-lg bg-blue-900/40 hover:bg-blue-800/50 border border-blue-800/30 text-blue-300 text-xs font-medium transition-all active:scale-95"
                  >
                    {t('admin.giftResearch')}
                  </button>
                  <button
                    onClick={() => handleDelete(user)}
                    className="px-3 py-2 rounded-lg bg-red-900/40 hover:bg-red-800/50 border border-red-800/30 text-red-400 text-xs font-medium transition-all active:scale-95 ml-auto"
                  >
                    {t('admin.deleteBtn')}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredUsers.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-600">
              <p className="text-4xl mb-2">🔍</p>
              <p className="text-sm">{searchQuery ? t('admin.noUsersSearch') : t('admin.noUsers')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {confirm && <ConfirmModal action={confirm} onClose={() => setConfirm(null)} />}
      </AnimatePresence>
      <AnimatePresence>
        {editUser && <EditUserModal user={editUser} onClose={() => setEditUser(null)} onSaved={fetchUsers} />}
      </AnimatePresence>
    </div>
  );
}
