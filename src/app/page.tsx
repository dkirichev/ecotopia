'use client';

import dynamic from 'next/dynamic';
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/game/store';
import { useLanguage } from '@/lib/i18n';

const AuthGate = dynamic(() => import('@/components/AuthGate'), { ssr: false });
const ResourceBar = dynamic(() => import('@/components/ResourceBar'), { ssr: false });
const Grid = dynamic(() => import('@/components/Grid'), { ssr: false });
const BuildingPanel = dynamic(() => import('@/components/BuildingPanel'), { ssr: false });
const MetricsDashboard = dynamic(() => import('@/components/MetricsDashboard'), { ssr: false });
const UpgradesPanel = dynamic(() => import('@/components/UpgradesPanel'), { ssr: false });
const AchievementsPanel = dynamic(() => import('@/components/AchievementsPanel'), { ssr: false });
const StatsPanel = dynamic(() => import('@/components/StatsPanel'), { ssr: false });
const LeaderboardPanel = dynamic(() => import('@/components/LeaderboardPanel'), { ssr: false });
const PrestigePanel = dynamic(() => import('@/components/PrestigePanel'), { ssr: false });
const ActiveEvents = dynamic(() => import('@/components/ActiveEvents'), { ssr: false });
const Notifications = dynamic(() => import('@/components/Notifications'), { ssr: false });
const Tutorial = dynamic(() => import('@/components/Tutorial'), { ssr: false });
const GameLoop = dynamic(() => import('@/components/GameLoop'), { ssr: false });
const ProductionSummary = dynamic(() => import('@/components/ProductionSummary'), { ssr: false });
const WorldSelector = dynamic(() => import('@/components/WorldSelector'), { ssr: false });
const WorldSelectionScreen = dynamic(() => import('@/components/WorldSelectionScreen'), { ssr: false });
const QuizPopup = dynamic(() => import('@/components/QuizPopup'), { ssr: false });
const DailyChallenges = dynamic(() => import('@/components/DailyChallenges'), { ssr: false });
const MiniGames = dynamic(() => import('@/components/MiniGames'), { ssr: false });
const ProfileSettings = dynamic(() => import('@/components/ProfileSettings'), { ssr: false });

type Tab = 'build' | 'upgrades' | 'achievements' | 'stats' | 'leaderboard';

const ADMIN_USERNAME = 'admin';

function AdminGate() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="mb-6">
          <motion.div
            className="text-6xl mb-4"
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            🛡️
          </motion.div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">{t('adminGate.welcome')}</h1>
          <p className="text-sm text-gray-400">{t('adminGate.whatToDo')}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
          <a
            href="/admin"
            className="flex-1 bg-gradient-to-br from-red-900/60 to-orange-900/60 hover:from-red-800/70 hover:to-orange-800/70 border border-red-700/40 hover:border-red-600/60 rounded-2xl p-6 text-center transition-all active:scale-95 group"
          >
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">⚙️</div>
            <h2 className="text-lg font-bold text-white mb-1">{t('adminGate.adminPanel')}</h2>
            <p className="text-xs text-gray-400">{t('adminGate.manageDesc')}</p>
          </a>

          <a
            href="/?play=true"
            className="flex-1 bg-gradient-to-br from-emerald-900/60 to-teal-900/60 hover:from-emerald-800/70 hover:to-teal-800/70 border border-emerald-700/40 hover:border-emerald-600/60 rounded-2xl p-6 text-center transition-all active:scale-95 group"
          >
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">🎮</div>
            <h2 className="text-lg font-bold text-white mb-1">{t('adminGate.getIntoGame')}</h2>
            <p className="text-xs text-gray-400">{t('adminGate.playDesc')}</p>
          </a>
        </div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const { t } = useLanguage();
  const [rightTab, setRightTab] = useState<Tab>('build');
  const [showMiniGames, setShowMiniGames] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const userId = useGameStore(s => s.userId);
  const username = useGameStore(s => s.username);
  const openWorldSelection = useGameStore(s => s.openWorldSelection);
  const startTutorial = useGameStore(s => s.startTutorial);
  const selectedTile = useGameStore(s => s.selectedTile);
  const showWorldSelection = useGameStore(s => s.showWorldSelection);

  // Quiz popup should be blocked (queued) when modals are open
  const quizBlocked = showMiniGames || showProfile || !!selectedTile || showWorldSelection;

  // Track whether we need to show world selection after auth
  const [pendingWorldSelection, setPendingWorldSelection] = useState(false);
  // Admin can bypass the gate by clicking "Get into Game"
  const [forcePlay, setForcePlay] = useState(false);

  // Check URL param for admin play bypass
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('play') === 'true') {
        setForcePlay(true);
        // Clean up URL
        window.history.replaceState({}, '', '/');
      }
    }
  }, []);

  const handleAuthenticated = useCallback((isNewUser: boolean) => {
    if (isNewUser) {
      // New signup: show world selection, then tutorial
      const store = useGameStore.getState();
      store.openWorldSelection();
      setPendingWorldSelection(true);
    }
    // Existing login: go straight to game
  }, []);

  const handleWorldSelected = useCallback(() => {
    if (pendingWorldSelection) {
      setPendingWorldSelection(false);
      startTutorial();
    }
  }, [pendingWorldSelection, startTutorial]);

  // Show AuthGate when not logged in
  if (!userId) {
    return <AuthGate onAuthenticated={handleAuthenticated} />;
  }

  // Show admin gate (choice screen) when admin logs in
  if (username === ADMIN_USERNAME && !forcePlay) {
    return <AdminGate />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-800 via-emerald-800 to-gray-800 text-white overflow-x-hidden">
      {/* Animated background particles — hidden on mobile for performance */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden hidden sm:block">
        <div className="particle particle-1" />
        <div className="particle particle-2" />
        <div className="particle particle-3" />
        <div className="particle particle-4" />
        <div className="particle particle-5" />
        <div className="particle particle-6" />
      </div>

      <GameLoop />
      <Notifications />
      <Tutorial />
      <QuizPopup blocked={quizBlocked} />
      <WorldSelectionScreen onWorldSelected={handleWorldSelected} />

      {/* Top Resource Bar */}
      <ResourceBar onProfileClick={() => setShowProfile(true)} />

      {/* World Selector + Active Events — below fixed resource bar */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 pt-[48px] sm:pt-[72px] mt-1 sm:mt-2 flex flex-col sm:flex-row gap-1.5 sm:gap-2 items-start sm:items-center">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <WorldSelector />
          <button
            onClick={() => openWorldSelection()}
            className="flex items-center gap-1 bg-gray-900/60 hover:bg-gray-800/70 backdrop-blur-sm rounded-xl px-2.5 sm:px-3 py-2 border border-emerald-900/30 hover:border-emerald-700/40 text-xs text-emerald-400 font-medium transition-all active:scale-95"
            title="Open world selection"
          >
            🌍 <span className="hidden sm:inline">{t('page.worldsButton')}</span>
          </button>
          <motion.button
            onClick={() => setShowMiniGames(true)}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="flex items-center gap-1 sm:gap-1.5 bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800/70 hover:to-indigo-800/70 backdrop-blur-sm rounded-xl px-2.5 sm:px-4 py-2 border border-purple-600/40 hover:border-purple-500/60 text-xs text-purple-200 font-bold transition-all shadow-lg shadow-purple-900/30 active:scale-95"
            title="Play mini-games for rewards"
          >
            🎮 <span className="hidden sm:inline">{t('page.minigamesButton')}</span>
          </motion.button>
        </div>
        <div className="flex-1 w-full sm:w-auto"><ActiveEvents /></div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2 sm:py-4">
        <div className="flex flex-col lg:flex-row gap-2 sm:gap-4">
          {/* Left Sidebar - Metrics (desktop: also has daily challenges + prestige) */}
          <div className="lg:w-64 flex-shrink-0 space-y-2 sm:space-y-3">
            <MetricsDashboard />
            <div className="hidden lg:block space-y-3">
              <DailyChallenges />
              <PrestigePanel />
            </div>
          </div>

          {/* Center - Grid */}
          <div className="flex-1 flex flex-col items-center">
            <div className="w-full max-w-md space-y-2 sm:space-y-3">
              <Grid />
              <ProductionSummary />
            </div>
          </div>

          {/* Right Sidebar - Tabs */}
          <div className="lg:w-80 flex-shrink-0">
            {/* Tab selector */}
            <div className="flex gap-0.5 sm:gap-1 mb-2 sm:mb-3 bg-gray-900/50 backdrop-blur-sm rounded-xl p-1 border border-emerald-900/20">
              {[
                { id: 'build' as Tab, label: '🏗️', title: t('page.tabs.build') },
                { id: 'upgrades' as Tab, label: '🔬', title: t('page.tabs.research') },
                { id: 'achievements' as Tab, label: '🏆', title: t('page.tabs.trophies') },
                { id: 'stats' as Tab, label: '📊', title: t('page.tabs.stats') },
                { id: 'leaderboard' as Tab, label: '🏅', title: t('page.tabs.ranks') },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRightTab(tab.id)}
                  className={`flex-1 min-w-0 py-2.5 sm:py-2 rounded-lg text-xs font-medium transition-all active:scale-95 truncate ${
                    rightTab === tab.id
                      ? 'bg-emerald-800/50 text-emerald-200 shadow-md shadow-emerald-900/20'
                      : 'text-emerald-600/50 hover:text-emerald-400 hover:bg-gray-800/30'
                  }`}
                  title={tab.title}
                >
                  {tab.label}
                  <span className="hidden sm:inline"> {tab.title}</span>
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="max-h-[50vh] lg:max-h-[calc(100vh-280px)] overflow-y-auto scrollbar-thin">
              {rightTab === 'build' && <BuildingPanel />}
              {rightTab === 'upgrades' && <UpgradesPanel />}
              {rightTab === 'achievements' && <AchievementsPanel />}
              {rightTab === 'stats' && <StatsPanel />}
              {rightTab === 'leaderboard' && <LeaderboardPanel />}
            </div>
          </div>
        </div>

        {/* Mobile-only: Daily Challenges + Prestige below tabs */}
        <div className="lg:hidden space-y-2 mt-2">
          <DailyChallenges />
          <PrestigePanel />
        </div>
      </div>

      {/* Mini-Games Overlay */}
      <AnimatePresence>
        {showMiniGames && <MiniGames onClose={() => setShowMiniGames(false)} />}
      </AnimatePresence>

      {/* Profile Settings Overlay */}
      <AnimatePresence>
        {showProfile && <ProfileSettings onClose={() => setShowProfile(false)} />}
      </AnimatePresence>

      {/* Footer */}
      <footer className="text-center py-3 sm:py-4 text-[10px] sm:text-xs text-emerald-800/40 space-y-1">
        <div>🌍 EcoTopia</div>
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <a href="/terms" className="hover:text-emerald-600/60 transition-colors underline-offset-2 hover:underline">{t('page.termsOfService')}</a>
          <span>·</span>
          <a href="/privacy" className="hover:text-emerald-600/60 transition-colors underline-offset-2 hover:underline">{t('page.privacyPolicy')}</a>
        </div>
      </footer>
    </div>
  );
}
