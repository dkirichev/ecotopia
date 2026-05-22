'use client';

import { useLanguage } from '@/lib/i18n';

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-300">
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-16">
        <a href="/" className="inline-flex items-center gap-1 text-emerald-500 hover:text-emerald-400 text-sm mb-8 transition-colors">
          {t('privacy.backToGame')}
        </a>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{t('privacy.title')}</h1>
        <p className="text-sm text-gray-500 mb-8">{t('privacy.effectiveDate')}</p>

        <div className="space-y-6 text-sm leading-relaxed">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <section key={n}>
              <h2 className="text-lg font-semibold text-emerald-300 mb-2">{t(`privacy.section${n}.title`)}</h2>
              <p>{t(`privacy.section${n}.text`)}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
