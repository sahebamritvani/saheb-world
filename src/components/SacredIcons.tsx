import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string; size?: number | string }> = () => null;
export const GoldenRoseFiligreeIcon = UprightRoseFiligreeSvg;
export const BandagiLotusHandsIcon: React.FC<{ className?: string; size?: number | string }> = () => null;

export const SatyanaamBanner: React.FC<{
  language?: Language;
  text?: string;
  compact?: boolean;
  className?: string;
  size?: string | number;
  color?: string;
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
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#fffef9] to-[#f6edd2] border-2 border-[#c69c2b] ring-1 ring-inset ring-[#e8cb73] text-[#7a5200] font-bold shadow-sm whitespace-nowrap ${
          compact ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm sm:text-base'
        }`}
      >
        <span>🌹</span>
        <span>{displayText}</span>
        <span>🌹</span>
      </span>
    </div>
  );
};

export const SahebBandagiFooter: React.FC<{
  language?: Language;
  text?: string;
  compact?: boolean;
  className?: string;
  size?: string | number;
  color?: string;
}> = ({ language, compact = false, className = '' }) => {
  const { language: contextLang } = useLanguage();
  const activeLang: Language = language || contextLang || 'hi';

  const displayText =
    activeLang === 'pb'
      ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥'
      : activeLang === 'en'
      ? '॥ Saheb Bandagi Saheb ॥'
      : '॥ साहेब बंदगी साहेब ॥';

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#fffef9] to-[#f6edd2] border-2 border-[#c69c2b] ring-1 ring-inset ring-[#e8cb73] text-[#7a5200] font-bold shadow-sm whitespace-nowrap ${
          compact ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm sm:text-base'
        }`}
      >
        <span>🙏</span>
        <span>{displayText}</span>
        <span>🪷</span>
      </span>
    </div>
  );
};
