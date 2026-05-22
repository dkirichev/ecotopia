'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';
import { motion } from 'framer-motion';

interface ProfileSettingsProps {
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-gray-900/60 border border-emerald-900/30 rounded-xl p-5 space-y-4">
      <h3 className="text-emerald-300 font-semibold text-sm tracking-wide uppercase">{title}</h3>
      {children}
    </div>
  );
}

function Message({ text, type }: { text: string; type: 'success' | 'error' }) {
  return (
    <p className={`text-xs mt-2 ${type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
      {text}
    </p>
  );
}

export default function ProfileSettings({ onClose }: ProfileSettingsProps) {
  const { t } = useLanguage();
  const username = useGameStore((s) => s.username);
  const logout = useGameStore((s) => s.logout);
  const resetGame = useGameStore((s) => s.resetGame);

  // Bio state
  const [bio, setBio] = useState('');
  const [bioLoaded, setBioLoaded] = useState(false);
  const [bioMsg, setBioMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [bioSaving, setBioSaving] = useState(false);

  // Username change state
  const [newUsername, setNewUsername] = useState('');
  const [usernamePwd, setUsernamePwd] = useState('');
  const [usernameMsg, setUsernameMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [usernameSaving, setUsernameSaving] = useState(false);

  // Password change state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [pwdSaving, setPwdSaving] = useState(false);

  // Danger zone state
  const [dangerExpanded, setDangerExpanded] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetConfirmText, setResetConfirmText] = useState('');

  // Load profile on mount
  useEffect(() => {
    if (!bioLoaded) {
      fetch('/api/auth/profile')
        .then((r) => r.json())
        .then((data) => {
          if (data.user?.bio !== undefined) setBio(data.user.bio);
          setBioLoaded(true);
        })
        .catch(() => setBioLoaded(true));
    }
  }, [bioLoaded]);

  const saveBio = async () => {
    setBioSaving(true);
    setBioMsg(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBioMsg({ text: data.error || 'Failed to save bio', type: 'error' });
      } else {
        setBioMsg({ text: 'Bio saved!', type: 'success' });
      }
    } catch {
      setBioMsg({ text: 'Network error', type: 'error' });
    } finally {
      setBioSaving(false);
    }
  };

  const saveUsername = async () => {
    setUsernameSaving(true);
    setUsernameMsg(null);
    if (newUsername.length < 3 || newUsername.length > 20) {
      setUsernameMsg({ text: 'Username must be 3-20 characters', type: 'error' });
      setUsernameSaving(false);
      return;
    }
    if (!usernamePwd) {
      setUsernameMsg({ text: 'Current password is required', type: 'error' });
      setUsernameSaving(false);
      return;
    }
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newUsername, currentPassword: usernamePwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUsernameMsg({ text: data.error || 'Failed to change username', type: 'error' });
      } else {
        setUsernameMsg({ text: 'Username changed! Please log in again.', type: 'success' });
        setNewUsername('');
        setUsernamePwd('');
        setTimeout(() => {
          logout();
          onClose();
        }, 1500);
      }
    } catch {
      setUsernameMsg({ text: 'Network error', type: 'error' });
    } finally {
      setUsernameSaving(false);
    }
  };

  const savePassword = async () => {
    setPwdSaving(true);
    setPwdMsg(null);
    if (newPwd.length < 4) {
      setPwdMsg({ text: 'Password must be at least 4 characters', type: 'error' });
      setPwdSaving(false);
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMsg({ text: 'Passwords do not match', type: 'error' });
      setPwdSaving(false);
      return;
    }
    if (!currentPwd) {
      setPwdMsg({ text: 'Current password is required', type: 'error' });
      setPwdSaving(false);
      return;
    }
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newPwd, currentPassword: currentPwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdMsg({ text: data.error || 'Failed to change password', type: 'error' });
      } else {
        setPwdMsg({ text: 'Password updated successfully!', type: 'success' });
        setCurrentPwd('');
        setNewPwd('');
        setConfirmPwd('');
      }
    } catch {
      setPwdMsg({ text: 'Network error', type: 'error' });
    } finally {
      setPwdSaving(false);
    }
  };

  const handleReset = () => {
    if (resetStep === 0) {
      setResetStep(1);
    } else if (resetStep === 1) {
      setResetStep(2);
    } else if (resetStep === 2 && resetConfirmText === 'RESET') {
      resetGame();
      onClose();
    }
  };

  const inputClass =
    'w-full bg-gray-800/80 border border-emerald-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600/60 focus:ring-1 focus:ring-emerald-600/30 transition-colors';

  const btnClass =
    'bg-emerald-700/60 hover:bg-emerald-600/70 text-emerald-100 text-xs font-medium px-4 py-2 rounded-lg border border-emerald-600/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', duration: 0.4 }}
        className="relative w-full max-w-lg max-h-[95vh] sm:max-h-[90vh] overflow-y-auto bg-gray-950 border border-emerald-900/40 rounded-2xl shadow-2xl shadow-emerald-900/20 scrollbar-thin"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gray-950/95 backdrop-blur-sm border-b border-emerald-900/30 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-emerald-200">{t('profile.title')}</h2>
            <p className="text-xs text-emerald-700 mt-0.5">Signed in as <span className="text-emerald-400 font-medium">{username}</span></p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white text-xl transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800/60"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Bio Section */}
          <Section title={t('profile.bio')}>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 200))}
              placeholder={t('profile.bioPlaceholder')}
              rows={3}
              className={inputClass + ' resize-none'}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{bio.length}/200</span>
              <button onClick={saveBio} disabled={bioSaving} className={btnClass}>
                {bioSaving ? t('profile.saving') : t('profile.saveBio')}
              </button>
            </div>
            {bioMsg && <Message text={bioMsg.text} type={bioMsg.type} />}
          </Section>

          {/* Change Username Section */}
          <Section title={t('profile.changeUsername')}>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder={t('profile.newUsername')}
              maxLength={20}
              className={inputClass}
            />
            <input
              type="password"
              value={usernamePwd}
              onChange={(e) => setUsernamePwd(e.target.value)}
              placeholder={t('profile.currentPassword')}
              className={inputClass}
            />
            <div className="flex justify-end">
              <button onClick={saveUsername} disabled={usernameSaving || !newUsername} className={btnClass}>
                {usernameSaving ? t('profile.saving') : t('profile.changeUsername')}
              </button>
            </div>
            {usernameMsg && <Message text={usernameMsg.text} type={usernameMsg.type} />}
          </Section>

          {/* Change Password Section */}
          <Section title={t('profile.changePassword')}>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              placeholder={t('profile.currentPassword')}
              className={inputClass}
            />
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder={t('profile.newPassword')}
              className={inputClass}
            />
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder={t('profile.confirmNewPassword')}
              className={inputClass}
            />
            <div className="flex justify-end">
              <button onClick={savePassword} disabled={pwdSaving || !currentPwd || !newPwd} className={btnClass}>
                {pwdSaving ? t('profile.saving') : t('profile.changePassword')}
              </button>
            </div>
            {pwdMsg && <Message text={pwdMsg.text} type={pwdMsg.type} />}
          </Section>

          {/* Danger Zone */}
          <div className="border border-red-900/30 rounded-xl overflow-hidden">
            <button
              onClick={() => setDangerExpanded(!dangerExpanded)}
              className="w-full flex items-center justify-between px-5 py-3 text-sm text-red-400 hover:bg-red-950/20 transition-colors"
            >
              <span className="font-semibold uppercase tracking-wide text-xs">{t('profile.dangerZone')}</span>
              <span className="text-xs text-red-600">{dangerExpanded ? '▲' : '▼'}</span>
            </button>
            {dangerExpanded && (
              <div className="px-5 pb-5 pt-2 space-y-3 border-t border-red-900/20">
                <p className="text-xs text-gray-400">
                  {t('profile.resetDescription')}
                </p>
                {resetStep === 0 && (
                  <button
                    onClick={handleReset}
                    className="bg-red-900/40 hover:bg-red-800/50 text-red-300 text-xs font-medium px-4 py-2 rounded-lg border border-red-800/40 transition-all"
                  >
                    {t('profile.resetProgress')}
                  </button>
                )}
                {resetStep === 1 && (
                  <div className="space-y-2">
                    <p className="text-xs text-red-400 font-medium">Are you sure? This will erase all your progress.</p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleReset}
                        className="bg-red-800/50 hover:bg-red-700/60 text-red-200 text-xs font-medium px-4 py-2 rounded-lg border border-red-700/40 transition-all"
                      >
                        Yes, I&apos;m sure
                      </button>
                      <button
                        onClick={() => setResetStep(0)}
                        className="bg-gray-800/50 hover:bg-gray-700/60 text-gray-300 text-xs font-medium px-4 py-2 rounded-lg border border-gray-700/40 transition-all"
                      >
                        {t('profile.cancel')}
                      </button>
                    </div>
                  </div>
                )}
                {resetStep === 2 && (
                  <div className="space-y-2">
                    <p className="text-xs text-red-400 font-medium">
                      {t('profile.confirmResetMessage')}
                    </p>
                    <input
                      type="text"
                      value={resetConfirmText}
                      onChange={(e) => setResetConfirmText(e.target.value)}
                      placeholder='Type "RESET"'
                      className="w-full bg-gray-800/80 border border-red-900/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-600/60 transition-colors"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleReset}
                        disabled={resetConfirmText !== 'RESET'}
                        className="bg-red-800/50 hover:bg-red-700/60 text-red-200 text-xs font-medium px-4 py-2 rounded-lg border border-red-700/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {t('profile.resetButton')}
                      </button>
                      <button
                        onClick={() => { setResetStep(0); setResetConfirmText(''); }}
                        className="bg-gray-800/50 hover:bg-gray-700/60 text-gray-300 text-xs font-medium px-4 py-2 rounded-lg border border-gray-700/40 transition-all"
                      >
                        {t('profile.cancel')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
