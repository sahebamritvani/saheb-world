import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = '',
}) => (
  <svg
    viewBox="0 0 88 52"
    fill="none"
    className={'w-14 h-9 sm:w-20 sm:h-11 shrink-0 pointer-events-none select-none ' + (flip ? '-scale-x-100 ' : '') + className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sahebPearlGoldFiligree" x1="4" y1="24" x2="84" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="35%" stopColor="#FDE68A" />
        <stop offset="70%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#FFFBEB" />
      </linearGradient>
      <radialGradient id="sahebRoyalRedRose" cx="42%" cy="28%" r="68%">
        <stop offset="0%" stopColor="#FF758F" />
        <stop offset="48%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
    </defs>

    {/* Sweeping outer S-scroll filigree matching reference image */}
    <path
      d="M72 26 C72 37, 56 39, 44 31 C33 24, 16 24, 12 33 C10 38, 16 42, 20 38 C22 36, 20 33, 17 34"
      stroke="url(#sahebPearlGoldFiligree)"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    {/* Secondary lower curled tendril */}
    <path
      d="M66 32 C61 42, 46 44, 38 38 C31 33, 24 36, 26 41 C27 43, 30 42, 29 40"
      stroke="url(#sahebPearlGoldFiligree)"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    {/* Small inward curl on inner side */}
    <path
      d="M72 28 C76 33, 82 32, 82 28 C82 25, 78 25, 78 27"
      stroke="url(#sahebPearlGoldFiligree)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Luminous pearl tips */}
    <circle cx="8.5" cy="32" r="1.8" fill="#FFFBEB" />
    <circle cx="84.5" cy="28" r="1.5" fill="#FFFBEB" />

    {/* Emerald green leaves with golden-pearl outline */}
    <path d="M72 25 Q63 23 61 18 Q67 20 72 25 Z" fill="#15803D" stroke="#FDE68A" strokeWidth="0.9" />
    <path d="M72 25 Q80 23 82 18 Q76 20 72 25 Z" fill="#15803D" stroke="#FDE68A" strokeWidth="0.9" />

    {/* Upright Crimson-Red Sculpted Rosebud with Luminous Rim */}
    <path
      d="M72 24 C62 23, 61 11, 65 6 Q68.5 9.5 72 5 Q75.5 9.5 79 6 C83 11, 82 23, 72 24 Z"
      fill="url(#sahebRoyalRedRose)"
      stroke="#FFFBEB"
      strokeWidth="1.25"
    />
    {/* Delicate inner petal curves */}
    <path
      d="M65 12 Q72 17.5 79 11.5 M67.5 8.5 Q72 13 76.5 8.5"
      stroke="#FFFBEB"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.92"
    />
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
      <UprightRoseFiligreeSvg className={compact ? '!w-10 !h-6 sm:!w-12 sm:!h-7' : ''} />
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#D97706] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(69,26,3,0.75)] ' +
          (compact ? 'text-sm sm:text-base' : 'text-lg sm:text-xl md:text-2xl')
        }
      >
        {displayText}
      </span>
      <UprightRoseFiligreeSvg flip className={compact ? '!w-10 !h-6 sm:!w-12 sm:!h-7' : ''} />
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
