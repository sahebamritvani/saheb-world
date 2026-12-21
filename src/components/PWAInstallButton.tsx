import React from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

interface PWAInstallButtonProps {
  language?: Language;
  className?: string;
  onFallbackOpenModal?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language = 'hi',
  className = '',
  onFallbackOpenModal,
}) => {
  const { isInstallable, install } = usePWAInstall();

  const label =
    language === 'pb'
      ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ'
      : language === 'en'
      ? 'Install App'
      : 'ऐप इंस्टॉल करें';

  const handleClick = async () => {
    if (onFallbackOpenModal) {
      onFallbackOpenModal();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sahebworld:open-install-modal'));
    }

    if (isInstallable) {
      await install();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`min-h-[44px] px-3.5 py-2 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-serif font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
        className ||
        'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
      }`}
    >
      <img
        src="/pwa-maskable-512x512.png"
        onError={(e) => {
          e.currentTarget.src = '/images/saheb_world_logo_main.webp';
        }}
        alt=""
        aria-hidden="true"
        className="w-5 h-5 rounded-md object-contain shrink-0 bg-[#FAF4E6]"
      />
      <span>{label}</span>
    </button>
  );
};
