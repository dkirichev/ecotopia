'use client';

import { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '@/game/store';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';

type AuthTab = 'login' | 'signup';

function FloatingParticle({ delay, x, size, emoji }: { delay: number; x: number; size: number; emoji: string }) {
  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{ left: `${x}%`, fontSize: `${size}px` }}
      initial={{ y: '110vh', opacity: 0, rotate: 0 }}
      animate={{ y: '-10vh', opacity: [0, 0.6, 0.6, 0], rotate: 360 }}
      transition={{ duration: 12 + Math.random() * 8, delay, repeat: Infinity, ease: 'linear' }}
    >
      {emoji}
    </motion.div>
  );
}

const particles = [
  { emoji: '🌿', x: 8, size: 20, delay: 0 },
  { emoji: '🌱', x: 22, size: 16, delay: 2 },
  { emoji: '🍃', x: 35, size: 18, delay: 4 },
  { emoji: '🌎', x: 50, size: 22, delay: 1 },
  { emoji: '🦋', x: 65, size: 16, delay: 3 },
  { emoji: '🌸', x: 78, size: 14, delay: 5 },
  { emoji: '☀️', x: 90, size: 20, delay: 2.5 },
  { emoji: '💧', x: 15, size: 14, delay: 6 },
  { emoji: '🌲', x: 42, size: 18, delay: 7 },
  { emoji: '🐝', x: 72, size: 14, delay: 3.5 },
  { emoji: '🌻', x: 55, size: 16, delay: 8 },
  { emoji: '🍀', x: 88, size: 14, delay: 1.5 },
];

export default function AuthGate({ onAuthenticated }: { onAuthenticated: (isNewUser: boolean) => void }) {
  const { t } = useLanguage();
  const { userId, setUser } = useGameStore();
  const [tab, setTab] = useState<AuthTab>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  // Check for existing session on mount — server DB is the source of truth
  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) {
          setUser(data.user.id, data.user.username, data.user.gameState ?? null);
          onAuthenticated(false);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username.length < 3 || username.length > 20) {
      setError(t('auth.validation.usernameLength'));
      return;
    }
    if (password.length < 4) {
      setError(t('auth.validation.passwordLength'));
      return;
    }
    if (tab === 'signup') {
      if (password !== confirmPassword) {
        setError(t('auth.validation.passwordMatch'));
        return;
      }
      if (!agreedToTerms) {
        setError(t('auth.validation.agreeToTerms'));
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      setUser(data.userId, data.username, data.gameState ?? null);
      onAuthenticated(tab === 'signup');
    } catch {
      setError(t('auth.networkError'));
    }
    setLoading(false);
  }, [tab, username, password, confirmPassword, agreedToTerms, setUser, onAuthenticated]);

  if (checkingSession) {
    return (
      <div className="fixed inset-0 z-[100] bg-gray-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="text-5xl"
        >
          🌍
        </motion.div>
      </div>
    );
  }

  if (userId) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-gradient-to-br from-gray-950 via-emerald-950/90 to-gray-950 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
    >
      {/* Language Switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSwitcher />
      </div>

      {/* Background particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p, i) => (
          <FloatingParticle key={i} {...p} />
        ))}
      </div>

      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[800px] h-[80vw] max-h-[800px] bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/4 left-1/4 w-[50vw] max-w-[400px] h-[50vw] max-h-[400px] bg-teal-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[60vw] max-w-[500px] h-[60vw] max-h-[500px] bg-green-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-md mx-4"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        {/* Title */}
        <motion.div
          className="text-center mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-2">
            <span className="bg-gradient-to-r from-emerald-300 via-green-200 to-teal-300 bg-clip-text text-transparent">
              Eco
            </span>
            <span className="bg-gradient-to-r from-teal-300 via-emerald-200 to-lime-300 bg-clip-text text-transparent">
              Topia
            </span>
          </h1>
          <motion.p
            className="text-emerald-400/80 text-sm font-medium tracking-wide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {t('auth.tagline2')}
          </motion.p>
        </motion.div>

        {/* Auth card */}
        <motion.div
          className="bg-gray-900/70 backdrop-blur-xl border border-emerald-800/30 rounded-2xl shadow-2xl shadow-emerald-900/20 overflow-hidden"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          {/* Tabs */}
          <div className="flex border-b border-emerald-900/30">
            {(['login', 'signup'] as AuthTab[]).map((tabKey) => (
              <button
                key={tabKey}
                onClick={() => { setTab(tabKey); setError(''); setConfirmPassword(''); setAgreedToTerms(false); }}
                className={`flex-1 py-3.5 text-sm font-semibold transition-all relative ${
                  tab === tabKey
                    ? 'text-emerald-300'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tabKey === 'login' ? '🔑 ' + t('auth.signIn') : '🌱 ' + t('auth.signUp')}
                {tab === tabKey && (
                  <motion.div
                    layoutId="auth-tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ x: tab === 'login' ? -20 : 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: tab === 'login' ? 20 : -20, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-[11px] text-emerald-500/80 uppercase tracking-wider mb-1.5 font-medium">
                    {t('auth.username')}
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all"
                    placeholder={t('auth.usernamePlaceholder')}
                    minLength={3}
                    maxLength={20}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-emerald-500/80 uppercase tracking-wider mb-1.5 font-medium">
                    {t('auth.password')}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all"
                    placeholder={t('auth.passwordPlaceholder')}
                    minLength={4}
                    required
                  />
                </div>

                {/* Confirm password — signup only */}
                {tab === 'signup' && (
                  <div>
                    <label className="block text-[11px] text-emerald-500/80 uppercase tracking-wider mb-1.5 font-medium">
                      {t('auth.confirmPassword')}
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full bg-gray-800/60 border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 transition-all ${
                        confirmPassword && confirmPassword !== password
                          ? 'border-red-600/60 focus:border-red-500 focus:ring-red-500/30'
                          : 'border-gray-700/50 focus:border-emerald-600 focus:ring-emerald-600/30'
                      }`}
                      placeholder={t('auth.confirmPasswordPlaceholder')}
                      minLength={4}
                      required
                    />
                    {confirmPassword && confirmPassword !== password && (
                      <p className="text-[10px] text-red-400 mt-1">{t('auth.validation.passwordMatch')}</p>
                    )}
                  </div>
                )}

                {/* Terms agreement — signup only */}
                {tab === 'signup' && (
                  <label className="flex items-start gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-gray-600 bg-gray-800 text-emerald-500 focus:ring-emerald-600/30 focus:ring-offset-0 cursor-pointer"
                      required
                    />
                    <span className="text-[11px] text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                      {t('auth.iAgreeTo')}{' '}
                      <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-emerald-500 hover:text-emerald-400 underline underline-offset-2">
                        {t('page.termsOfService')}
                      </a>{' '}
                      {t('auth.and')}{' '}
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-500 hover:text-emerald-400 underline underline-offset-2">
                        {t('page.privacyPolicy')}
                      </a>
                    </span>
                  </label>
                )}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="text-xs text-red-400 bg-red-900/20 border border-red-800/30 rounded-lg px-3 py-2"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-gray-700 disabled:to-gray-700 text-white font-semibold py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-900/30 hover:shadow-emerald-800/50 active:scale-[0.98]"
            >
              {loading ? (
                <motion.span
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  {tab === 'login' ? t('auth.signingIn') : t('auth.creatingAccount')}
                </motion.span>
              ) : (
                tab === 'login' ? t('auth.signInPlay') : t('auth.signUpPlay')
              )}
            </button>
          </form>
        </motion.div>

        {/* Bottom tagline */}
        <motion.p
          className="text-center text-[11px] text-emerald-800/60 mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {t('auth.bottomTagline')}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
