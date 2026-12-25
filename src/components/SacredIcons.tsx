import React, { useId } from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  buildGoldenRoseFiligreeSvg,
  buildBandagiHandsRoseSvg,
} from '../utils/sacredSvgArtwork';

function resolveIconSizePx(size?: number | string, compact?: boolean): number {
  if (typeof size === 'number' && Number.isFinite(size)) return size;
  if (typeof size === 'string') {
    const parsed = parseFloat(size);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    if (size === 'xs') return 20;
    if (size === 'sm') return 24;
    if (size === 'lg') return 36;
    if (size === 'md') return 28;
  }
  return compact ? 20 : 28;
}

function isBrightHexColor(hex?: string): boolean {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.trim();
  const match = clean.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return false;
  let full = match[1];
  if (full.length === 3) {
    full = full.split('').map((c) => c + c).join('');
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45;
}

export const UprightRoseFiligreeSvg: React.FC<{
  flip?: boolean;
  className?: string;
  size?: number | string;
}> = ({ flip = false, className = '', size = 24 }) => {
  const uid = useId();
  const px = resolveIconSizePx(size);
  const svgHtml = buildGoldenRoseFiligreeSvg({
    idPrefix: `rose-${uid}`,
    flip,
    width: px,
    height: px,
  });

  return (
 <span
      data-saheb-badge="icon-lotus"
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: px, height: px }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export const GoldenRoseFiligreeIcon = UprightRoseFiligreeSvg;
export const RoyalGoldLotusIcon = UprightRoseFiligreeSvg;

export const BandagiHandsRoseIcon: React.FC<{
  flip?: boolean;
  className?: string;
  size?: number | string;
}> = ({ flip = false, className = '', size = 24 }) => {
  const uid = useId();
  const px = resolveIconSizePx(size);
  const svgHtml = buildBandagiHandsRoseSvg({
    idPrefix: `star-${uid}`,
    flip,
    width: px,
    height: px,
  });

  return (
 <span
      data-saheb-badge="icon-star"
      aria-hidden="true"
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: px, height: px }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

export const BandagiLotusHandsIcon = BandagiHandsRoseIcon;
export const RadiantLightStarIcon = BandagiHandsRoseIcon;

export const SatyanaamBanner: React.FC<{
  language?: Language;
  text?: string;
  compact?: boolean;
  className?: string;
  size?: string | number;
  color?: string;
}> = ({ language, text, compact = false, className = '', size, color }) => {
  const { language: contextLang } = useLanguage();
  const activeLang: Language = language || contextLang || 'hi';

  const displayText =
    text ||
    (activeLang === 'pb'
      ? '॥ ਸਤਯਨਾਮ ॥'
      : activeLang === 'en'
      ? '॥ Satyanaam ॥'
      : '॥ सत्यनाम ॥');

  const isXs = compact || size === 'xs';
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const textSizeClass = isXs
    ? 'text-xs sm:text-sm'
    : isSm
    ? 'text-sm sm:text-base'
    : isLg
    ? 'text-lg sm:text-2xl'
    : 'text-base sm:text-lg';

  const customBrightColor = isBrightHexColor(color) ? color : undefined;

  return (
    <div
      data-saheb-badge="satyanaam"
      className={`inline-flex items-center justify-center select-none max-w-full ${className}`}
    >
      <span
        data-saheb-badge="satyanaam"
        className={`inline-flex items-center justify-center gap-2 sm:gap-3 font-serif font-bold tracking-wide whitespace-nowrap ${
          customBrightColor ? '' : 'text-[#8b6508] dark:text-[#f6d365]'
        } ${textSizeClass}`}
        style={customBrightColor ? { color: customBrightColor } : undefined}
      >
        <span
          aria-hidden="true"
          className="h-[1.5px] w-5 sm:w-8 rounded-full bg-gradient-to-r from-transparent via-amber-500/75 to-amber-600/90 dark:via-amber-400/70 dark:to-amber-300/90"
        />
        <span className="leading-[1.7] py-0.5 drop-shadow-[0_1px_1px_rgba(255,243,176,0.45)]">
          {displayText}
        </span>
        <span
          aria-hidden="true"
          className="h-[1.5px] w-5 sm:w-8 rounded-full bg-gradient-to-l from-transparent via-amber-500/75 to-amber-600/90 dark:via-amber-400/70 dark:to-amber-300/90"
        />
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
}> = ({ language, text, compact = false, className = '', size, color }) => {
  const { language: contextLang } = useLanguage();
  const activeLang: Language = language || contextLang || 'hi';

  const displayText =
    text ||
    (activeLang === 'pb'
      ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥'
      : activeLang === 'en'
      ? '॥ Saheb Bandagi Saheb ॥'
      : '॥ साहेब बंदगी साहेब ॥');

  const isXs = compact || size === 'xs';
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const textSizeClass = isXs
    ? 'text-[11px] sm:text-xs'
    : isSm
    ? 'text-xs sm:text-sm'
    : isLg
    ? 'text-base sm:text-lg'
    : 'text-sm sm:text-base';

  const customBrightColor = isBrightHexColor(color) ? color : undefined;

  return (
    <div
      data-saheb-badge="bandagi"
      className={`inline-flex items-center justify-center select-none max-w-full ${className}`}
    >
      <span
        data-saheb-badge="bandagi"
        className={`inline-flex items-center justify-center gap-2 sm:gap-3 font-serif font-bold tracking-wide whitespace-nowrap ${
          customBrightColor ? '' : 'text-[#8b6508] dark:text-[#f6d365]'
        } ${textSizeClass}`}
        style={customBrightColor ? { color: customBrightColor } : undefined}
      >
        <span
          aria-hidden="true"
          className="h-[1.5px] w-4 sm:w-7 rounded-full bg-gradient-to-r from-transparent via-amber-500/75 to-amber-600/90 dark:via-amber-400/70 dark:to-amber-300/90"
        />
        <span className="leading-[1.7] py-0.5 drop-shadow-[0_1px_1px_rgba(255,243,176,0.45)]">
          {displayText}
        </span>
        <span
          aria-hidden="true"
          className="h-[1.5px] w-4 sm:w-7 rounded-full bg-gradient-to-l from-transparent via-amber-500/75 to-amber-600/90 dark:via-amber-400/70 dark:to-amber-300/90"
        />
      </span>
    </div>
  );
};
