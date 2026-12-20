import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import { CERTIFICATE_SEAL_URLS } from '../services/certificateGenerator';

export const SEAL_TEXT_BY_LANG: Record<Language, { top: string; bottom: string; combined: string }> = {
  hi: {
    top: 'सत्यनाम',
    bottom: 'साहेब वर्ल्ड',
    combined: 'सत्यनाम • साहेब वर्ल्ड',
  },
  pb: {
    top: 'ਸਤਯਨਾਮ',
    bottom: 'ਸਾਹੇਬ ਵਰਲਡ',
    combined: 'ਸਤਯਨਾਮ • ਸਾਹੇਬ ਵਰਲਡ',
  },
  en: {
    top: 'Satyanaam',
    bottom: 'Saheb World',
    combined: 'Satyanaam • Saheb World',
  },
};

const CornerSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-10 h-10 sm:w-12 sm:h-12 pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    {/* Outer gilded L-filigree curve */}
    <path
      d="M6 72 C6 42, 10 22, 24 14 C36 7, 56 6, 72 6"
      stroke="#B45309"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M11 66 C12 43, 16 28, 28 20 C39 13, 53 11, 66 11"
      stroke="#D97706"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Ornamental paisley / lotus scroll */}
    <path
      d="M16 16 C26 16, 36 22, 34 32 C32 39, 23 39, 21 32 C20 27, 25 24, 29 26"
      stroke="#B45309"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M16 16 C16 26, 22 36, 32 34"
      stroke="#D97706"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Leaf / petal curls along arms */}
    <path
      d="M44 12 C48 18, 54 18, 58 12"
      stroke="#D97706"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M12 44 C18 48, 18 54, 12 58"
      stroke="#D97706"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Golden diamond and bead jewels */}
    <polygon points="15,10 19,15 15,20 11,15" fill="#D97706" stroke="#6B1D1D" strokeWidth="0.8" />
    <circle cx="69" cy="11" r="2.2" fill="#D97706" />
    <circle cx="11" cy="69" r="2.2" fill="#D97706" />
    <circle cx="29" cy="27" r="1.8" fill="#B45309" />
  </svg>
);

export const CertificateCornerFlourishes: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const sizeClass = compact ? '!w-8 !h-8 sm:!w-10 sm:!h-10' : '';
  return (
    <>
      <div className="absolute top-1.5 left-1.5 pointer-events-none select-none" aria-hidden="true">
        <CornerSvg className={sizeClass} />
      </div>
      <div className="absolute top-1.5 right-1.5 pointer-events-none select-none -scale-x-100" aria-hidden="true">
        <CornerSvg className={sizeClass} />
      </div>
      <div className="absolute bottom-1.5 left-1.5 pointer-events-none select-none -scale-y-100" aria-hidden="true">
        <CornerSvg className={sizeClass} />
      </div>
      <div className="absolute bottom-1.5 right-1.5 pointer-events-none select-none -scale-x-100 -scale-y-100" aria-hidden="true">
        <CornerSvg className={sizeClass} />
      </div>
    </>
  );
};

export const SacredGoldenSeal: React.FC<{ language: Language; compact?: boolean }> = ({
  language,
  compact = false,
}) => {
  const seal = SEAL_TEXT_BY_LANG[language] || SEAL_TEXT_BY_LANG.hi;
  const sealUrl = CERTIFICATE_SEAL_URLS[language] || CERTIFICATE_SEAL_URLS.hi;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [language, sealUrl]);

  const sizeClass = compact
    ? 'w-16 h-16 sm:w-[74px] sm:h-[74px]'
    : 'w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28';

  if (!imgError && sealUrl) {
    return (
      <div
        className={`${sizeClass} rounded-full overflow-hidden shadow-md ring-2 ring-amber-400/60 shrink-0 select-none bg-[#FFFDF7]`}
        aria-label={seal.combined}
      >
        <img
          src={sealUrl}
          alt={seal.combined}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-0.5 pointer-events-none select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClass}`}
      aria-label={seal.combined}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full drop-shadow-sm"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="sahebGoldSealGrad" cx="40%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#FDE68A" />
            <stop offset="85%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
          <radialGradient id="sahebSealInnerGrad" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </radialGradient>
        </defs>

        {Array.from({ length: 24 }).map((_, idx) => {
          const angle = (idx * 360) / 24;
          return (
            <polygon
              key={idx}
              points="60,2 63,11 57,11"
              fill="#D97706"
              transform={`rotate(${angle} 60 60)`}
            />
          );
        })}

        <circle cx="60" cy="60" r="50" fill="url(#sahebGoldSealGrad)" stroke="#92400E" strokeWidth="2.2" />
        <circle cx="60" cy="60" r="42" fill="url(#sahebSealInnerGrad)" stroke="#6B1D1D" strokeWidth="1.8" />
        <circle
          cx="60"
          cy="60"
          r="37"
          fill="none"
          stroke="#D97706"
          strokeWidth="1.1"
          strokeDasharray="3 2.5"
        />

        <text
          x="60"
          y="29"
          textAnchor="middle"
          fill="#B45309"
          fontSize="10"
          fontWeight="bold"
        >
          ✦
        </text>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1.5 pt-2 leading-none">
        <span
          className={`font-serif font-black text-[#6B1D1D] tracking-tight ${
            compact ? 'text-[6.5px] sm:text-[7.5px]' : 'text-[8px] sm:text-[10px]'
          }`}
        >
          {seal.top}
        </span>
        <span className="text-[6px] text-[#B45309] leading-none my-0.5">•</span>
        <span
          className={`font-serif font-extrabold text-[#78350F] tracking-tight ${
            compact ? 'text-[5.5px] sm:text-[6.5px]' : 'text-[7px] sm:text-[8.5px]'
          }`}
        >
          {seal.bottom}
        </span>
      </div>
    </div>
  );
};
