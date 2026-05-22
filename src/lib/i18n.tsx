'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { en } from './translations/en';
import { bg } from './translations/bg';
import { bgGameData, type GameDataTranslations } from './translations/game-bg';
import { bgQuiz, type QuizTranslation } from './translations/quiz-bg';

// ─── Types ────────────────────────────────────────────────
export type Language = 'bg' | 'en';

const STORAGE_KEY = 'ecotopia-language';
const DEFAULT_LANGUAGE: Language = 'bg';

// ─── UI translations lookup ──────────────────────────────
const UI_TRANSLATIONS: Record<Language, Record<string, string>> = { en, bg };

// ─── Standalone helpers (usable outside React, e.g. Zustand store) ──
export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'bg') return stored;
  } catch { /* SSR / restricted */ }
  return DEFAULT_LANGUAGE;
}

export function setStoredLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
}

/** Translate a UI key outside React (reads language from localStorage). */
export function ts(key: string, params?: Record<string, string | number>): string {
  const lang = getStoredLanguage();
  const dict = UI_TRANSLATIONS[lang];
  let text = dict[key] ?? UI_TRANSLATIONS.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

// ─── Game data translation helpers (standalone) ──────────
export function getTranslatedGameData(lang: Language): GameDataTranslations | null {
  return lang === 'bg' ? bgGameData : null;
}

export function getTranslatedQuiz(lang: Language): Record<string, QuizTranslation> | null {
  return lang === 'bg' ? bgQuiz : null;
}

// ─── React Context ───────────────────────────────────────
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>(DEFAULT_LANGUAGE);

  useEffect(() => {
    const stored = getStoredLanguage();
    setLang(stored);
    document.documentElement.lang = stored;
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLang(lang);
    setStoredLanguage(lang);
    document.documentElement.lang = lang;
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const dict = UI_TRANSLATIONS[language];
      let text = dict[key] ?? UI_TRANSLATIONS.en[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.replaceAll(`{${k}}`, String(v));
        }
      }
      return text;
    },
    [language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

// ─── Game-data React hook ────────────────────────────────
export function useGameTranslations() {
  const { language } = useLanguage();
  const gd = language === 'bg' ? bgGameData : null;
  const qz = language === 'bg' ? bgQuiz : null;

  const tBuilding = useCallback(
    (id: string, field: 'name' | 'description' | 'adjacencyBonus') => {
      return gd?.buildings?.[id]?.[field] ?? null; // null = use English from data.ts
    },
    [gd],
  );

  const tWorld = useCallback(
    (id: string, field: 'name' | 'description') => {
      return gd?.worlds?.[id]?.[field] ?? null;
    },
    [gd],
  );

  const tAchievement = useCallback(
    (id: string, field: 'name' | 'description') => {
      return gd?.achievements?.[id]?.[field] ?? null;
    },
    [gd],
  );

  const tUpgrade = useCallback(
    (id: string, field: 'name' | 'description') => {
      return gd?.upgrades?.[id]?.[field] ?? null;
    },
    [gd],
  );

  const tEvent = useCallback(
    (id: string, field: 'name' | 'description') => {
      return gd?.events?.[id]?.[field] ?? null;
    },
    [gd],
  );

  const tTerrain = useCallback(
    (id: string) => {
      return gd?.terrain?.[id] ?? null;
    },
    [gd],
  );

  const tChallenge = useCallback(
    (id: string, field: 'title' | 'description') => {
      return gd?.challenges?.[id]?.[field] ?? null;
    },
    [gd],
  );

  const tQuiz = useCallback(
    (id: string): QuizTranslation | null => {
      return qz?.[id] ?? null;
    },
    [qz],
  );

  return { tBuilding, tWorld, tAchievement, tUpgrade, tEvent, tTerrain, tChallenge, tQuiz, language };
}
