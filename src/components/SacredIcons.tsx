import React, { useId } from 'react';
import { Language } from '../types';
import { getCleanSatyanaamText, getCleanSahebBandagiText } from '../utils/sacredCanvasEmblems';

export type SacredEmblemSize = 'xs' | 'sm' | 'md' | 'lg';

interface FiligreeIconProps {
  side?: 'left' | 'right';
  size?: number;
  className?: string;
}

/**
 * 3D Golden-Metallic Artistic Filigree Tendril with Blooming Crimson-Pink Rose
 */
export const GoldenRoseFiligreeIcon: React.FC<FiligreeIconProps> = ({
  side = 'left',
  size = 34,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `sahebGoldGrad-${uid}`;
  const leafGradId = `sahebLeafGrad-${uid}`;
  const roseOuterId = `sahebRoseOuter-${uid}`;
  const roseInnerId = `sahebRoseInner-${uid}`;
  const glowId = `sahebRoseGlow-${uid}`;

  const width = Math.round(size * 1.45);
  const height = Math.round(size * 0.9);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`inline-block shrink-0 drop-shadow-[0_1px_2px_rgba(120,53,15,0.35)] ${
        side === 'right' ? '-scale-x-100' : ''
      } ${className}`}
    >
      <defs>
        <linearGradient id={goldGradId} x1="6" y1="8" x2="58" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="28%" stopColor="#FDE047" />
          <stop offset="65%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={leafGradId} x1="22" y1="9" x2="42" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <radialGradient id={glowId} cx="47" cy="19" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={roseOuterId} cx="44" cy="16" r="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="52%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <radialGradient id={roseInnerId} cx="46" cy="18" r="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF1F2" />
          <stop offset="55%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#BE123C" />
        </radialGradient>
      </defs>

      {/* Soft golden aura behind rose */}
      <circle cx="47" cy="19" r="15" fill={`url(#${glowId})`} />

      {/* Primary golden vine scroll */}
      <path
        d="M58 21 C50 21, 45 13.5, 37 15.5 C31 17, 29 25, 22 26 C14 27, 8 22, 10 15 C11.5 10.5, 17 11.5, 16.5 16"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Secondary golden lower scroll */}
      <path
        d="M55 21 C49 27.5, 41 31.5, 33 28.8 C27 26.8, 23 32.5, 17 31.8 C12.5 31.2, 11 27.5, 14 25.5"
        stroke={`url(#${goldGradId})`}
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Emerald-gold trimmed leaves */}
      <path
        d="M37 15 C32 8.5, 24.5 7.5, 21.5 12 C26.5 14.5, 31.5 15.5, 37 15 Z"
        fill={`url(#${leafGradId})`}
        stroke="#FDE047"
        strokeWidth="0.85"
      />
      <path
        d="M43 25 C40.5 31.5, 34 34.5, 29.5 31.2 C34 28, 37.5 26, 43 25 Z"
        fill={`url(#${leafGradId})`}
        stroke="#FDE047"
        strokeWidth="0.85"
      />

      {/* Golden bead accents */}
      <circle cx="59.5" cy="21" r="2.1" fill={`url(#${goldGradId})`} />
      <circle cx="7.5" cy="21" r="1.7" fill={`url(#${goldGradId})`} />

      {/* Blooming crimson-pink rose */}
      <g transform="translate(47, 19)">
        <circle cx="-4.2" cy="-3.2" r="6.6" fill={`url(#${roseOuterId})`} stroke="#FECDD3" strokeWidth="0.45" />
        <circle cx="4.5" cy="-2.5" r="6.2" fill={`url(#${roseOuterId})`} stroke="#FECDD3" strokeWidth="0.45" />
        <circle cx="-1.2" cy="4.2" r="6.3" fill={`url(#${roseOuterId})`} stroke="#FECDD3" strokeWidth="0.45" />
        <circle cx="4.0" cy="3.5" r="5.6" fill={`url(#${roseOuterId})`} stroke="#FECDD3" strokeWidth="0.45" />
        <circle cx="0" cy="0.4" r="5.2" fill={`url(#${roseInnerId})`} />
        <circle cx="0.2" cy="0.2" r="1.4" fill="#FEF08A" />
      </g>
    </svg>
  );
};

interface BandagiLotusHandsProps {
  size?: number;
  className?: string;
}

/**
 * 3D Golden Halo + Pink Lotus Petals + Golden Anjali Mudra Folded Hands Icon
 */
export const BandagiLotusHandsIcon: React.FC<BandagiLotusHandsProps> = ({
  size = 24,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const haloId = `sahebBandagiHalo-${uid}`;
  const lotusId = `sahebBandagiLotus-${uid}`;
  const handId = `sahebBandagiHand-${uid}`;
  const cuffId = `sahebBandagiCuff-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`inline-block shrink-0 drop-shadow-[0_1px_2px_rgba(120,53,15,0.32)] ${className}`}
    >
      <defs>
        <radialGradient id={haloId} cx="24" cy="19" r="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.98" />
          <stop offset="48%" stopColor="#FDE047" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={lotusId} x1="24" y1="26" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF1F2" />
          <stop offset="52%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id={handId} x1="16" y1="9" x2="32" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="32%" stopColor="#FDE68A" />
          <stop offset="68%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={cuffId} x1="19" y1="34" x2="29" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
      </defs>

      {/* Golden Sunburst Halo */}
      <circle cx="24" cy="19" r="20" fill={`url(#${haloId})`} />
      <circle
        cx="24"
        cy="19"
        r="14.5"
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="0.9"
        strokeDasharray="2.2 2.2"
      />

      {/* Lotus Petals Base */}
      <path
        d="M7 34 C9 26.5, 16 25.5, 20 34 C16 39.5, 10 38.5, 7 34 Z"
        fill={`url(#${lotusId})`}
        stroke="#FECDD3"
        strokeWidth="0.75"
      />
      <path
        d="M41 34 C39 26.5, 32 25.5, 28 34 C32 39.5, 38 38.5, 41 34 Z"
        fill={`url(#${lotusId})`}
        stroke="#FECDD3"
        strokeWidth="0.75"
      />
      <path
        d="M18.5 37 C20.5 28.5, 27.5 28.5, 29.5 37 C26.5 42.5, 21.5 42.5, 18.5 37 Z"
        fill={`url(#${lotusId})`}
        stroke="#FECDD3"
        strokeWidth="0.75"
      />

      {/* Golden Folded Palms (Anjali Mudra) */}
      <path
        d="M23.5 9.5 C21.2 10.2, 19.6 15.5, 17.6 21.8 C16.3 25.8, 17.2 31.2, 20.5 34.4 L23.5 35.4 Z"
        fill={`url(#${handId})`}
        stroke="#78350F"
        strokeWidth="0.9"
      />
      <path
        d="M24.5 9.5 C26.8 10.2, 28.4 15.5, 30.4 21.8 C31.7 25.8, 30.8 31.2, 27.5 34.4 L24.5 35.4 Z"
        fill={`url(#${handId})`}
        stroke="#78350F"
        strokeWidth="0.9"
      />
      <line x1="24" y1="10" x2="24" y2="35.2" stroke="#FFFBEB" strokeWidth="0.95" />
      <rect
        x="19.2"
        y="34.1"
        width="9.6"
        height="2.6"
        rx="0.8"
        fill={`url(#${cuffId})`}
        stroke="#78350F"
        strokeWidth="0.65"
      />
    </svg>
  );
};

interface SacredBannerProps {
  language?: Language;
  size?: SacredEmblemSize;
  color?: string;
  className?: string;
}

const BANNER_SIZES: Record<SacredEmblemSize, { text: string; icon: number; gap: string }> = {
  xs: { text: 'text-[11px] sm:text-xs', icon: 16, gap: 'gap-1' },
  sm: { text: 'text-xs sm:text-sm', icon: 20, gap: 'gap-1.5' },
  md: { text: 'text-sm sm:text-base', icon: 24, gap: 'gap-2' },
  lg: { text: 'text-lg sm:text-2xl', icon: 30, gap: 'gap-2.5' },
};

export const SatyanaamBanner: React.FC<SacredBannerProps> = ({
  language = 'hi',
  size = 'sm',
  color,
  className = '',
}) => {
  const cfg = BANNER_SIZES[size] || BANNER_SIZES.sm;
  const label = getCleanSatyanaamText(language);

  return (
    <span
      className={`inline-flex items-center justify-center ${cfg.gap} font-serif font-black tracking-wide leading-none select-none ${className}`}
    >
      <GoldenRoseFiligreeIcon side="left" size={cfg.icon} />
      <span
        style={color ? { color } : undefined}
        className={`${cfg.text} whitespace-nowrap`}
      >
        {label}
      </span>
      <GoldenRoseFiligreeIcon side="right" size={cfg.icon} />
    </span>
  );
};

const FOOTER_SIZES: Record<SacredEmblemSize, { text: string; icon: number; gap: string }> = {
  xs: { text: 'text-[11px]', icon: 16, gap: 'gap-1' },
  sm: { text: 'text-xs sm:text-sm', icon: 20, gap: 'gap-1.5' },
  md: { text: 'text-sm sm:text-base', icon: 24, gap: 'gap-2' },
  lg: { text: 'text-base sm:text-lg', icon: 28, gap: 'gap-2.5' },
};

export const SahebBandagiFooter: React.FC<SacredBannerProps> = ({
  language = 'hi',
  size = 'sm',
  color,
  className = '',
}) => {
  const cfg = FOOTER_SIZES[size] || FOOTER_SIZES.sm;
  const label = getCleanSahebBandagiText(language);

  return (
    <span
      className={`inline-flex items-center justify-center ${cfg.gap} font-serif font-black tracking-wide leading-none select-none ${className}`}
    >
      <span
        style={color ? { color } : undefined}
        className={`${cfg.text} whitespace-nowrap`}
      >
        {label}
      </span>
      <BandagiLotusHandsIcon size={cfg.icon} />
    </span>
  );
};
