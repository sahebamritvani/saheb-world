import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string }> = () => null;
export const GoldenRoseFiligreeIcon = UprightRoseFiligreeSvg;
export const BandagiLotusHandsIcon: React.FC<{ className?: string }> = () => null;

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
    <div className={'inline-flex items-center justify-center select-none ' + className}>
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-amber-600 via-amber-500 to-amber-800 dark:from-amber-200 dark:via-amber-400 dark:to-amber-600 bg-clip-text text-transparent ' +
          (compact ? 'text-sm sm:text-base' : 'text-lg sm:text-xl md:text-2xl')
        }
      >
        {displayText}
      </span>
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
    <div className={'inline-flex items-center justify-center select-none ' + className}>
      <span
        className={
          'font-serif font-extrabold tracking-wide bg-gradient-to-b from-amber-700 via-amber-600 to-amber-900 dark:from-amber-200 dark:via-amber-400 dark:to-amber-600 bg-clip-text text-transparent ' +
          (compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg')
        }
      >
        {displayText}
      </span>
    </div>
  );
};
