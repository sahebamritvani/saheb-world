import React, { useState } from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <span
        className={
          'inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-amber-400/80 shadow-md bg-amber-950/20 shrink-0 pointer-events-none select-none ' +
          (flip ? '-scale-x-100 ' : '') +
          className
        }
      >
        <img
          src="/images/satyanaam_rose_3d.jpg"
          alt=""
          aria-hidden="true"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 88 52"
      fill="none"
      className={'w-14 h-9 sm:w-20 sm:h-11 shrink-0 pointer-events-none select-none ' + (flip ? '-scale-x-100 ' : '') + className}
      aria-hidden="true"
    >
      <path d="M72 26 C72 37, 56 39, 44 31 C33 24, 16 24, 12 33" stroke="#FDE047" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M72 24 C62 23, 61 11, 65 6 Q68.5 9.5 72 5 Q75.5 9.5 79 6 C83 11, 82 23, 72 24 Z" fill="#E11D48" stroke="#FFFBEB" strokeWidth="1.25" />
    </svg>
  );
};

export const GoldenRoseFiligreeIcon = UprightRoseFiligreeSvg;

export const BandagiLotusHandsIcon: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <span
        className={
          'inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-amber-400/85 shadow-md bg-amber-50 shrink-0 pointer-events-none select-none ' +
          className
        }
      >
        <img
          src="/images/bandagi_lotus_3d.jpg"
          alt=""
          aria-hidden="true"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={'w-9 h-9 sm:w-11 sm:h-11 shrink-0 pointer-events-none select-none ' + className}
      aria-hidden="true"
    >
      <circle cx="24" cy="19" r="16" fill="#FDE047" opacity="0.35" />
      <path d="M6 34 C8.5 26, 16 25.5, 20 34 C16 39.5, 9.5 38.5, 6 34 Z" fill="#FB7185" />
      <path d="M42 34 C39.5 26, 32 25.5, 28 34 C32 39.5, 38.5 38.5, 42 34 Z" fill="#FB7185" />
      <path d="M23.5 9.5 L17.6 21.8 L20.5 34.4 L23.5 35.4 Z" fill="#FDE68A" />
      <path d="M24.5 9.5 L30.4 21.8 L27.5 34.4 L24.5 35.4 Z" fill="#D97706" />
    </svg>
  );
};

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
    <div className={'inline-flex items-center justify-center gap-2 sm:gap-3 select-none ' + className}>
      <UprightRoseFiligreeSvg className={compact ? '!w-7 !h-7 sm:!w-8 sm:!h-8' : ''} />
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#D97706] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(69,26,3,0.75)] ' +
          (compact ? 'text-sm sm:text-base' : 'text-lg sm:text-xl md:text-2xl')
        }
      >
        {displayText}
      </span>
      <UprightRoseFiligreeSvg flip className={compact ? '!w-7 !h-7 sm:!w-8 sm:!h-8' : ''} />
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
    <div className={'inline-flex items-center justify-center gap-2 select-none ' + className}>
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-amber-700 via-amber-600 to-amber-900 dark:from-amber-200 dark:via-amber-400 dark:to-amber-600 bg-clip-text text-transparent ' +
          (compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg')
        }
      >
        {displayText}
      </span>
      <BandagiLotusHandsIcon className={compact ? '!w-8 !h-8 sm:!w-9 sm:!h-9' : ''} />
    </div>
  );
};

