import React, { useEffect, useState } from 'react';
import {
  Settings,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Pin,
  Bookmark,
  BookmarkCheck,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Share2,
  Minus,
  Plus,
} from 'lucide-react';
import { useAppTheme } from '../theme/ThemeContext';

export const GLOBAL_BHAVARTH_STORAGE_KEY = 'sahebworld_global_bhavarth_visible';
export const GLOBAL_BHAVARTH_EVENT = 'sahebworld:global-bhavarth-change';

const FONT_SIZE_ORDER: Array<'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'elderly'> = [
  'small',
  'normal',
  'medium',
  'large',
  'xlarge',
  'elderly',
];

export function getInitialGlobalBhavarthVisible(): boolean {
  try {
    const saved = localStorage.getItem(GLOBAL_BHAVARTH_STORAGE_KEY);
    if (saved === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function setGlobalBhavarthVisible(next: boolean): void {
  try {
    localStorage.setItem(GLOBAL_BHAVARTH_STORAGE_KEY, String(next));
  } catch {
    // ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GLOBAL_BHAVARTH_EVENT, { detail: next }));
  }
}

export function useGlobalBhavarthVisible(defaultVal = true): [boolean, (next: boolean) => void] {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(GLOBAL_BHAVARTH_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
      return defaultVal;
    } catch {
      return defaultVal;
    }
  });

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setVisible(detail);
      }
    };
    window.addEventListener(GLOBAL_BHAVARTH_EVENT, handler);
    return () => window.removeEventListener(GLOBAL_BHAVARTH_EVENT, handler);
  }, []);

  const update = (next: boolean) => {
    setVisible(next);
    setGlobalBhavarthVisible(next);
  };

  return [visible, update];
}

export interface UnifiedReadingTopBarProps {
  language?: 'hi' | 'pb' | 'en';
  showBhavarth?: boolean;
  onToggleBhavarth?: () => void;
  onOpenSettings?: () => void;
  isPinned?: boolean;
  onTogglePin?: () => void;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  isCopied?: boolean;
  onCopy?: () => void;
  onShare?: () => void;
  onFontSizeChange?: (next: 'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'elderly') => void;
  stickyTopClass?: string;
  className?: string;
  id?: string;
  extraControls?: React.ReactNode;
}

export const UnifiedReadingTopBar: React.FC<UnifiedReadingTopBarProps> = ({
  language = 'hi',
  showBhavarth,
  onToggleBhavarth,
  onOpenSettings,
  isPinned = false,
  onTogglePin,
  isBookmarked = false,
  onToggleBookmark,
  isAudioPlaying = false,
  onToggleAudio,
  isCopied = false,
  onCopy,
  onShare,
  onFontSizeChange,
  stickyTopClass = 'sticky top-0 z-30',
  className = '',
  id,
  extraControls,
}) => {
  const { isDarkMode, toggleDarkMode, fontSize, setFontSize } = useAppTheme();
  const [globalBhavarth, setGlobalBhavarth] = useGlobalBhavarthVisible(true);

  const effectiveBhavarth = typeof showBhavarth === 'boolean' ? showBhavarth : globalBhavarth;

  const handleToggleBhavarth = () => {
    const next = !effectiveBhavarth;
    setGlobalBhavarth(next);
    if (onToggleBhavarth) {
      onToggleBhavarth();
    }
  };

  const handleOpenSettings = () => {
    if (onOpenSettings) {
      onOpenSettings();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
    }
  };

  const normalizedFont = fontSize === 'xl' ? 'xlarge' : fontSize;
  const currentFontIdx = Math.max(0, FONT_SIZE_ORDER.indexOf(normalizedFont));

  const handleDecreaseFont = () => {
    const next = FONT_SIZE_ORDER[Math.max(0, currentFontIdx - 1)];
    setFontSize(next);
    onFontSizeChange?.(next);
  };

  const handleIncreaseFont = () => {
    const next = FONT_SIZE_ORDER[Math.min(FONT_SIZE_ORDER.length - 1, currentFontIdx + 1)];
    setFontSize(next);
    onFontSizeChange?.(next);
  };

  const labels = {
    settings: language === 'pb' ? 'ਸੈਟਿੰਗ' : language === 'en' ? 'Settings' : 'सेटिंग',
    bhavarth: language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ',
    night: language === 'pb' ? 'ਰਾਤ' : language === 'en' ? 'Night' : 'रात्रि',
    day: language === 'pb' ? 'ਦਿਨ' : language === 'en' ? 'Light' : 'दिवस',
    pin: language === 'pb' ? 'ਪਿੰਨ' : language === 'en' ? 'Pin' : 'पिन',
    pinned: language === 'pb' ? 'ਪਿੰਨਡ' : language === 'en' ? 'Pinned' : 'पिन किया',
    bookmark: language === 'pb' ? 'ਬੁੱਕਮਾਰਕ' : language === 'en' ? 'Save' : 'बुकमार्क',
    saved: language === 'pb' ? 'ਸੁਰੱਖਿਅਤ' : language === 'en' ? 'Saved' : 'सहेजा',
    audio: language === 'pb' ? 'ਸੁਣੋ' : language === 'en' ? 'Listen' : 'सुनें',
    stop: language === 'pb' ? 'ਰੋਕੋ' : language === 'en' ? 'Stop' : 'रोकें',
    copy: language === 'pb' ? 'ਕਾਪੀ' : language === 'en' ? 'Copy' : 'कॉपी',
    copied: language === 'pb' ? 'ਕਾਪੀਡ' : language === 'en' ? 'Copied' : 'कॉपी हुआ',
    share: language === 'pb' ? 'ਸ਼ੇਅਰ' : language === 'en' ? 'Share' : 'शेयर',
  };

  const baseBtnClass =
    'inline-flex items-center justify-center gap-1 shrink-0 whitespace-nowrap rounded-lg px-2.5 h-9 text-xs font-bold border transition-all active:scale-95 cursor-pointer select-none';
  const neutralBtnClass = isDarkMode
    ? 'bg-slate-800/85 text-amber-100 border-amber-500/30 hover:bg-slate-700/90'
    : 'bg-[#FFFDF5] text-[#5C1A1B] border-amber-500/35 hover:bg-amber-50';
  const activeBtnClass = isDarkMode
    ? 'bg-amber-500/25 text-amber-200 border-amber-400/70'
    : 'bg-amber-500/20 text-[#6B1220] border-amber-600/60';

  return (
    <div
      id={id}
      data-unified-reading-topbar="true"
      className={`${stickyTopClass} w-full ${
        isDarkMode
          ? 'bg-slate-900/95 border-amber-500/25'
          : 'bg-[#FDFBF5]/95 border-amber-500/30'
      } backdrop-blur-md border rounded-xl shadow-sm px-2 py-1.5 ${className}`}
    >
      <div
        className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar scrollbar-hide touch-pan-x"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
        role="toolbar"
        aria-label={language === 'pb' ? 'ਪਾਠ ਕੰਟਰੋਲ ਪੱਟੀ' : language === 'en' ? 'Reading Controls' : 'पठन नियंत्रण पट्टी'}
      >
        {/* 1. User Settings */}
        <button
          type="button"
          onClick={handleOpenSettings}
          title={labels.settings}
          aria-label={labels.settings}
          className={`${baseBtnClass} ${neutralBtnClass}`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>{labels.settings}</span>
        </button>

        {/* 2. Bhavarth Toggle */}
        <button
          type="button"
          onClick={handleToggleBhavarth}
          title={labels.bhavarth}
          aria-label={labels.bhavarth}
          aria-pressed={effectiveBhavarth}
          className={`${baseBtnClass} ${effectiveBhavarth ? activeBtnClass : neutralBtnClass}`}
        >
          {effectiveBhavarth ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{labels.bhavarth}</span>
        </button>

        {/* 3. Font Size A- / A+ */}
        <div
          className={`inline-flex items-center shrink-0 rounded-lg border overflow-hidden h-9 ${
            isDarkMode ? 'border-amber-500/30 bg-slate-800/85' : 'border-amber-500/35 bg-[#FFFDF5]'
          }`}
        >
          <button
            type="button"
            onClick={handleDecreaseFont}
            disabled={currentFontIdx <= 0}
            title="A-"
            aria-label="Decrease font size"
            className={`inline-flex items-center justify-center gap-0.5 px-2 h-full text-xs font-extrabold transition-colors disabled:opacity-35 cursor-pointer ${
              isDarkMode ? 'text-amber-100 hover:bg-slate-700' : 'text-[#5C1A1B] hover:bg-amber-50'
            }`}
          >
            <span>A</span>
            <Minus className="w-2.5 h-2.5" />
          </button>
          <div className={`w-px h-4 ${isDarkMode ? 'bg-amber-500/25' : 'bg-amber-500/30'}`} />
          <button
            type="button"
            onClick={handleIncreaseFont}
            disabled={currentFontIdx >= FONT_SIZE_ORDER.length - 1}
            title="A+"
            aria-label="Increase font size"
            className={`inline-flex items-center justify-center gap-0.5 px-2 h-full text-xs font-extrabold transition-colors disabled:opacity-35 cursor-pointer ${
              isDarkMode ? 'text-amber-100 hover:bg-slate-700' : 'text-[#5C1A1B] hover:bg-amber-50'
            }`}
          >
            <span>A</span>
            <Plus className="w-2.5 h-2.5" />
          </button>
        </div>

        {/* 4. Theme / Night Toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          title={isDarkMode ? labels.day : labels.night}
          aria-label={isDarkMode ? labels.day : labels.night}
          className={`${baseBtnClass} ${isDarkMode ? activeBtnClass : neutralBtnClass}`}
        >
          {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{isDarkMode ? labels.day : labels.night}</span>
        </button>

        {/* 5. Pin */}
        {onTogglePin && (
          <button
            type="button"
            onClick={onTogglePin}
            title={isPinned ? labels.pinned : labels.pin}
            aria-label={isPinned ? labels.pinned : labels.pin}
            aria-pressed={isPinned}
            className={`${baseBtnClass} ${isPinned ? activeBtnClass : neutralBtnClass}`}
          >
            <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
            <span>{isPinned ? labels.pinned : labels.pin}</span>
          </button>
        )}

        {/* 6. Bookmark */}
        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            title={isBookmarked ? labels.saved : labels.bookmark}
            aria-label={isBookmarked ? labels.saved : labels.bookmark}
            aria-pressed={isBookmarked}
            className={`${baseBtnClass} ${isBookmarked ? activeBtnClass : neutralBtnClass}`}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>{isBookmarked ? labels.saved : labels.bookmark}</span>
          </button>
        )}

        {/* 7. Audio / TTS Speaker */}
        {onToggleAudio && (
          <button
            type="button"
            onClick={onToggleAudio}
            title={isAudioPlaying ? labels.stop : labels.audio}
            aria-label={isAudioPlaying ? labels.stop : labels.audio}
            aria-pressed={isAudioPlaying}
            className={`${baseBtnClass} ${
              isAudioPlaying
                ? 'bg-emerald-600 text-white border-emerald-500'
                : neutralBtnClass
            }`}
          >
            {isAudioPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isAudioPlaying ? labels.stop : labels.audio}</span>
          </button>
        )}

        {/* 8. Copy */}
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            title={isCopied ? labels.copied : labels.copy}
            aria-label={isCopied ? labels.copied : labels.copy}
            className={`${baseBtnClass} ${
              isCopied ? 'bg-emerald-600 text-white border-emerald-500' : neutralBtnClass
            }`}
          >
            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? labels.copied : labels.copy}</span>
          </button>
        )}

        {/* 9. Share */}
        {onShare && (
          <button
            type="button"
            onClick={onShare}
            title={labels.share}
            aria-label={labels.share}
            className={`${baseBtnClass} ${neutralBtnClass}`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{labels.share}</span>
          </button>
        )}

        {extraControls}
      </div>
    </div>
  );
};
