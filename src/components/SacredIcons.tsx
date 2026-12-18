import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = '',
}) => (
  <svg
    viewBox="0 0 64 48"
    fill="none"
    className={'w-11 h-8 sm:w-14 sm:h-10 shrink-0 pointer-events-none select-none ' + (flip ? '-scale-x-100 ' : '') + className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sahebGoldFiligree" x1="6" y1="14" x2="58" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="35%" stopColor="#FDE047" />
        <stop offset="75%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#FFFBEB" />
      </linearGradient>
      <radialGradient id="sahebCrimsonRose" cx="40%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FF8FA3" />
        <stop offset="45%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
    </defs>
    <path
      d="M48 26 C48 36, 36 38, 28 30 C21 23, 10 25, 9 33 C8.5 38, 14 40, 16.5 36"
      stroke="url(#sahebGoldFiligree)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M45 31 C42 41, 31 43, 25 37 C20 32, 15 35, 16 39"
      stroke="url(#sahebGoldFiligree)"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <circle cx="6.5" cy="32" r="1.8" fill="#FFFBEB" />
    <circle cx="53" cy="31" r="1.8" fill="#FFFBEB" />
    <path d="M48 25 Q40 23 39 19 Q44 21 48 25 Z" fill="#059669" stroke="#FDE047" strokeWidth="0.8" />
    <path d="M48 25 Q56 23 57 19 Q52 21 48 25 Z" fill="#059669" stroke="#FDE047" strokeWidth="0.8" />
    <path
      d="M48 24 C39 23, 38 12, 42 7 Q45 10 48 6 Q51 10 54 7 C58 12, 57 23, 48 24 Z"
      fill="url(#sahebCrimsonRose)"
      stroke="#FFFBEB"
      strokeWidth="1.1"
    />
    <path d="M42 12 Q48 17 54 11 M44 9 Q48 13 52 9" stroke="#FDE68A" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

export const GoldenRoseFiligreeIcon = UprightRoseFiligreeSvg;

export const BandagiLotusHandsIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    className={'w-9 h-9 sm:w-11 sm:h-11 shrink-0 pointer-events-none select-none ' + className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="sahebBandagiHalo" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.98" />
        <stop offset="50%" stopColor="#FDE047" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sahebLotusGrad" x1="24" y1="26" x2="24" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF1F2" />
        <stop offset="50%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#9F1239" />
      </linearGradient>
      <linearGradient id="sahebHandsGrad" x1="16" y1="9" x2="32" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="35%" stopColor="#FDE68A" />
        <stop offset="70%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="19" r="20" fill="url(#sahebBandagiHalo)" />
    <circle cx="24" cy="19" r="14" stroke="#D97706" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.7" />
    <path d="M6 34 C8.5 26, 16 25.5, 20 34 C16 39.5, 9.5 38.5, 6 34 Z" fill="url(#sahebLotusGrad)" stroke="#FFFBEB" strokeWidth="0.8" />
    <path d="M42 34 C39.5 26, 32 25.5, 28 34 C32 39.5, 38.5 38.5, 42 34 Z" fill="url(#sahebLotusGrad)" stroke="#FFFBEB" strokeWidth="0.8" />
    <path d="M18.5 37 C20.5 28.5, 27.5 28.5, 29.5 37 C26.5 42.5, 21.5 42.5, 18.5 37 Z" fill="url(#sahebLotusGrad)" stroke="#FFFBEB" strokeWidth="0.8" />
    <path d="M23.5 9.5 C21.2 10.2, 19.6 15.5, 17.6 21.8 C16.3 25.8, 17.2 31.2, 20.5 34.4 L23.5 35.4 Z" fill="url(#sahebHandsGrad)" stroke="#78350F" strokeWidth="0.9" />
    <path d="M24.5 9.5 C26.8 10.2, 28.4 15.5, 30.4 21.8 C31.7 25.8, 30.8 31.2, 27.5 34.4 L24.5 35.4 Z" fill="url(#sahebHandsGrad)" stroke="#78350F" strokeWidth="0.9" />
    <line x1="24" y1="10" x2="24" y2="35.2" stroke="#FFFBEB" strokeWidth="1" />
    <rect x="19.2" y="34.1" width="9.6" height="2.7" rx="0.8" fill="#FDE047" stroke="#78350F" strokeWidth="0.7" />
  </svg>
);

export const SatyanaamBanner: React.FC<{
  language?: Language;
  text?: string;
  compact?: boolean;
  className?: string;
}> = ({ language, compact = false, className = '' }) => {
  const { language: contextLang } = useLanguage();
  const activeLang: Language = language || contextLang || 'hi';

  const displayText =
    activeLang === 'pb'
      ? '॥ ਸਤਯਨਾਮ ॥'
      : activeLang === 'en'
      ? '॥ Satyanaam ॥'
      : '॥ सत्यनाम ॥';

  return (
    <div className={'inline-flex items-center justify-center gap-1.5 sm:gap-2.5 select-none ' + className}>
      <UprightRoseFiligreeSvg className={compact ? '!w-8 !h-6 sm:!w-10 sm:!h-7' : ''} />
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-amber-600 via-amber-500 to-amber-800 dark:from-amber-200 dark:via-amber-400 dark:to-amber-600 bg-clip-text text-transparent ' +
          (compact ? 'text-sm sm:text-base' : 'text-lg sm:text-xl md:text-2xl')
        }
      >
        {displayText}
      </span>
      <UprightRoseFiligreeSvg flip className={compact ? '!w-8 !h-6 sm:!w-10 sm:!h-7' : ''} />
    </div>
  );
};

export const SahebBandagiFooter: React.FC<{
  language?: Language;
  text?: string;
  compact?: boolean;
  className?: string;
}> = ({ language, compact = false, className = '' }) => {
  const { language: contextLang } = useLanguage();
  const activeLang: Language = language || contextLang || 'hi';

  const displayText =
    activeLang === 'pb'
      ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।'
      : activeLang === 'en'
      ? '।। Saheb Bandagi Saheb ।।'
      : '।। साहेब बंदगी साहेब ।।';

  return (
    <div className={'inline-flex items-center justify-center gap-1.5 sm:gap-2 select-none ' + className}>
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-amber-700 via-amber-600 to-amber-900 dark:from-amber-200 dark:via-amber-400 dark:to-amber-600 bg-clip-text text-transparent ' +
          (compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg')
        }
      >
        {displayText}
      </span>
      <BandagiLotusHandsIcon className={compact ? '!w-7 !h-7 sm:!w-8 sm:!h-8' : ''} />
    </div>
  );
};
