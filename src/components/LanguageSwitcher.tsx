'use client';

import { useState, useRef, useEffect } from 'react';
import { useLanguage, type Language } from '@/lib/i18n';

const LANGUAGES: { code: Language; flag: string; label: string }[] = [
  { code: 'bg', flag: '🇧🇬', label: 'Български' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
];

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <div ref={ref} className="relative z-50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 text-lg backdrop-blur-sm transition hover:bg-white/20"
        aria-label="Switch language"
      >
        <span className="text-xl leading-none">{current.flag}</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-40 overflow-hidden rounded-lg border border-white/20 bg-gray-900 shadow-xl">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLanguage(l.code);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-white/10 ${
                l.code === language ? 'bg-white/15 font-semibold text-white' : 'text-gray-300'
              }`}
            >
              <span className="text-lg leading-none">{l.flag}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
