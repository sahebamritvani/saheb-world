import React from 'react';
import { Pause, Play, Minus, Plus, X, Wind } from 'lucide-react';
import { Language } from '../types';
import { AUTO_SCROLL_SPEED_PRESETS, useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

export type BreathPhase = 'inhale' | 'hold' | 'exhale' | 'hold-out';

interface FloatingAutoScrollBarProps {
  isActive: boolean;
  isPaused?: boolean;
  speed: number;
  language: Language;
  isBreathingActive?: boolean;
  breathPhase?: BreathPhase;
  nextChapterCountdown?: number | null;
  topOffsetPx?: number;
  onTogglePlayPause: () => void;
  onChangeSpeed: (nextSpeed: number) => void;
  onToggleBreathing?: () => void;
  onClose: () => void;
}

export const FloatingAutoScrollBar: React.FC<FloatingAutoScrollBarProps> = ({
  isActive,
  isPaused = false,
  speed,
  language,
  isBreathingActive = false,
  breathPhase = 'inhale',
  nextChapterCountdown = null,
  topOffsetPx = 44,
  onTogglePlayPause,
  onChangeSpeed,
  onToggleBreathing,
  onClose,
}) => {
  const { theme, isDarkMode } = useAppTheme();

  if (!isActive) return null;

  const currentIdx = (AUTO_SCROLL_SPEED_PRESETS as readonly number[]).reduce(
    (bestIdx: number, val: number, idx: number) =>
      Math.abs(val - speed) < Math.abs(AUTO_SCROLL_SPEED_PRESETS[bestIdx] - speed) ? idx : bestIdx,
    2
  );

  const canSlowDown = currentIdx > 0;
  const canSpeedUp = currentIdx < AUTO_SCROLL_SPEED_PRESETS.length - 1;

  const handleStep = (delta: -1 | 1) => {
    sacredHaptics.lightTap();
    const nextIdx = Math.min(AUTO_SCROLL_SPEED_PRESETS.length - 1, Math.max(0, currentIdx + delta));
    onChangeSpeed(AUTO_SCROLL_SPEED_PRESETS[nextIdx]);
  };

  const breathLabels: Record<BreathPhase, string> =
    language === 'pb'
      ? {
          inhale: 'ਸੁਆਸ ਭਰੋ • 4s',
          hold: 'ਰੋਕੋ • 4s',
          exhale: 'ਛੱਡੋ • 4s',
          'hold-out': 'ਸ਼ਾਂਤ • 4s',
        }
      : language === 'en'
      ? {
          inhale: 'Inhale • 4s',
          hold: 'Hold • 4s',
          exhale: 'Exhale • 4s',
          'hold-out': 'Calm • 4s',
        }
      : {
          inhale: 'श्वास भरें • 4s',
          hold: 'रोकें • 4s',
          exhale: 'छोड़ें • 4s',
          'hold-out': 'शांत • 4s',
        };

  const nextChapterText =
    nextChapterCountdown !== null
      ? language === 'pb'
        ? `ਅਗਲਾ ਅਧਿਆਇ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ... (${nextChapterCountdown}s)`
        : language === 'en'
        ? `Opening next chapter... (${nextChapterCountdown}s)`
        : `अगला अध्याय खुल रहा है... (${nextChapterCountdown}s)`
      : null;

  return (
    <div
      id="global-mode7-topbar"
      role="region"
      aria-label={
        language === 'pb'
          ? 'ਮੋਡ ੭ ਸਵੈ-ਸਕ੍ਰੋਲ ਤੇ ਸੁਆਸ ਕੰਟਰੋਲ'
          : language === 'en'
          ? 'Mode 7 Auto-Scroll & Breath Controller'
          : 'मोड ७ स्वतः स्क्रॉल व श्वास नियंत्रक'
      }
      style={{ top: `${topOffsetPx}px` }}
      className="fixed left-1/2 -translate-x-1/2 z-[160] flex flex-col items-center gap-1 max-w-[calc(100vw-16px)] pointer-events-none print:hidden"
    >
      <div
        style={{
          backgroundColor: isDarkMode ? 'rgba(28, 20, 15, 0.96)' : 'rgba(253, 248, 238, 0.96)',
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="pointer-events-auto rounded-2xl border-2 shadow-xl backdrop-blur-md px-2 sm:px-2.5 py-1 flex items-center gap-1 sm:gap-1.5"
      >
        {/* Play / Pause Toggle */}
        <button
          type="button"
          id="mode7-play-pause-btn"
          onClick={() => {
            sacredHaptics.lightTap();
            onTogglePlayPause();
          }}
          style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shadow-2xs hover:opacity-95 active:scale-95 transition cursor-pointer shrink-0"
          title={
            isPaused
              ? language === 'pb'
                ? 'ਚਲਾਓ'
                : language === 'en'
                ? 'Resume'
                : 'चलाएं'
              : language === 'pb'
              ? 'ਰੋਕੋ'
              : language === 'en'
              ? 'Pause'
              : 'रोकें'
          }
          aria-label={isPaused ? 'Resume Auto-Scroll' : 'Pause Auto-Scroll'}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>

        {/* Speed Stepper: - [0.2x..5x] + */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            id="mode7-speed-down-btn"
            disabled={!canSlowDown}
            onClick={() => handleStep(-1)}
            style={{ borderColor: theme.cardBorder, backgroundColor: theme.bgSecondary }}
            className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center text-xs font-bold disabled:opacity-35 hover:opacity-90 active:scale-95 transition cursor-pointer shrink-0"
            title={language === 'pb' ? 'ਹੌਲੀ ਕਰੋ' : language === 'en' ? 'Slower' : 'धीमा करें'}
            aria-label="Decrease auto-scroll speed"
          >
            <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>

          <span
            id="mode7-speed-badge"
            style={{ color: theme.sacredMaroon }}
            className="px-1.5 py-0.5 text-[11px] sm:text-xs font-mono font-black tabular-nums min-w-[36px] text-center select-none"
          >
            {speed}x
          </span>

          <button
            type="button"
            id="mode7-speed-up-btn"
            disabled={!canSpeedUp}
            onClick={() => handleStep(1)}
            style={{ borderColor: theme.cardBorder, backgroundColor: theme.bgSecondary }}
            className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg border flex items-center justify-center text-xs font-bold disabled:opacity-35 hover:opacity-90 active:scale-95 transition cursor-pointer shrink-0"
            title={language === 'pb' ? 'ਤੇਜ਼ ਕਰੋ' : language === 'en' ? 'Faster' : 'तेज़ करें'}
            aria-label="Increase auto-scroll speed"
          >
            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>

        {/* Breathing Guide Toggle / Indicator */}
        {onToggleBreathing && (
          <button
            type="button"
            id="mode7-breathing-toggle-btn"
            onClick={() => {
              sacredHaptics.lightTap();
              onToggleBreathing();
            }}
            style={{
              backgroundColor: isBreathingActive ? '#0F766E' : theme.bgSecondary,
              borderColor: isBreathingActive ? '#14B8A6' : theme.cardBorder,
              color: isBreathingActive ? '#FFFFFF' : theme.sacredMaroon,
            }}
            className="h-7 sm:h-8 px-2 rounded-xl border text-[11px] sm:text-xs font-serif font-bold flex items-center gap-1 transition cursor-pointer shrink-0 whitespace-nowrap active:scale-95"
            title={
              language === 'pb'
                ? 'ਸੁਆਸ ਚੱਕਰ ਗਾਈਡ ਚਾਲੂ/ਬੰਦ ਕਰੋ'
                : language === 'en'
                ? 'Toggle Breathing Guide'
                : 'श्वास चक्र गाइड चालू/बंद करें'
            }
            aria-pressed={isBreathingActive}
          >
            <span aria-hidden="true">🌬️</span>
            <span>{language === 'pb' ? 'ਸੁਆਸ' : language === 'en' ? 'Breath' : 'श्वास'}</span>
          </button>
        )}

        {/* Close Mode #7 & Return to Mode #1 */}
        <button
          type="button"
          id="mode7-close-btn"
          onClick={() => {
            sacredHaptics.lightTap();
            onClose();
          }}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-red-500/12 hover:bg-red-500/22 text-red-700 dark:text-red-300 flex items-center justify-center transition cursor-pointer shrink-0"
          title={
            language === 'pb'
              ? 'ਮੋਡ ੭ ਬੰਦ ਕਰੋ (ਨਿਰੰਤਰ ਮੋਡ ਵਿੱਚ ਜਾਓ)'
              : language === 'en'
              ? 'Stop Mode 7 & Return to Continuous Scroll'
              : 'मोड ७ बंद करें (निरंतर स्क्रॉल मोड में लौटें)'
          }
          aria-label="Close Mode 7 Auto-Scroll"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Non-intrusive Compact Breathing Guide & 3s Next-Chapter Countdown Strip */}
      {(isBreathingActive || nextChapterText) && (
        <div className="pointer-events-none flex flex-wrap items-center justify-center gap-1.5">
          {isBreathingActive && (
            <div
              id="mode7-breathing-phase-pill"
              className="rounded-full bg-teal-900/90 text-teal-50 border border-teal-400/50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-serif font-bold shadow-md backdrop-blur-md flex items-center gap-1.5"
            >
              <Wind className="w-3 h-3 text-teal-300 animate-pulse shrink-0" />
              <span>{breathLabels[breathPhase]}</span>
            </div>
          )}

          {nextChapterText && (
            <div
              id="mode7-next-chapter-indicator"
              className="rounded-full bg-[#6B1D1D]/95 text-amber-100 border border-amber-400/60 px-3 py-0.5 text-[10px] sm:text-[11px] font-serif font-bold shadow-md backdrop-blur-md flex items-center gap-1.5 animate-pulse"
            >
              <span>📖</span>
              <span>{nextChapterText}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
