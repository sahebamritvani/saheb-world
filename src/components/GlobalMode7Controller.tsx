import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AppView, Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import {
  scrollActiveReaderToVaniStart,
  suppressAutoScrollEndDetection,
  suppressUpwardScrollDetection,
  useAutoScroll,
} from '../hooks/useAutoScroll';
import { BreathPhase, FloatingAutoScrollBar } from './FloatingAutoScrollBar';

interface GlobalMode7ControllerProps {
  language: Language;
  currentView: AppView;
  isFullscreen?: boolean;
}

function isHeaderElementVisible(el: HTMLElement | null): el is HTMLElement {
  if (!el) return false;
  try {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  } catch {
    return false;
  }
}

function measureTopBarOffset(isFullscreen: boolean): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 42;

  const visibleBottoms: number[] = [];
  const candidateIds = [
    'nitnem-zen-topbar',
    'swadhyay-zen-topbar',
    'master-screen-header-stack',
    'sacred-home-header-stack',
    'fullscreen-top-return-bar',
    'universal-sacred-sticky-top-bar',
  ];

  for (const id of candidateIds) {
    const el = document.getElementById(id);
    if (isHeaderElementVisible(el)) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.bottom < window.innerHeight * 0.6) {
        visibleBottoms.push(Math.round(r.bottom));
      }
    }
  }

  if (visibleBottoms.length > 0) {
    const lowestBottom = Math.max(...visibleBottoms);
    return Math.max(isFullscreen ? 12 : 44, Math.min(260, lowestBottom + 8));
  }

  return isFullscreen ? 62 : 48;
}

export const GlobalMode7Controller: React.FC<GlobalMode7ControllerProps> = ({
  language,
  currentView,
  isFullscreen = false,
}) => {
  const {
    activeReadingMode,
    isAutoScrolling,
    autoScrollSpeed,
    setAutoScrollSpeed,
    isBreathingActive,
    toggleBreathingActive,
    toggleMode7PlayPause,
    pauseMode7AutoScroll,
    stopMode7AutoScroll,
    chapterNavigatorRef,
    chapterNavigatorVersion,
    readingFramework,
  } = useAppTheme();

  const isMode7Active = activeReadingMode === 'autoplay';

  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale');
  const [nextChapterCountdown, setNextChapterCountdown] = useState<number | null>(null);
  const [scrollRunKey, setScrollRunKey] = useState<number>(0);
  const [topOffsetPx, setTopOffsetPx] = useState<number>(() => measureTopBarOffset(isFullscreen));

  const countdownTimerRef = useRef<number | null>(null);
  const transitionTimersRef = useRef<number[]>([]);
  const isTransitioningRef = useRef<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((id) => window.clearTimeout(id));
    transitionTimersRef.current = [];
    isTransitioningRef.current = false;
    setIsTransitioning(false);
  }, []);

  const clearCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setNextChapterCountdown(null);
  }, []);

  // Re-arm auto-scroll whenever Play resumes
  useEffect(() => {
    if (isMode7Active && isAutoScrolling) {
      setScrollRunKey((k) => k + 1);
    } else {
      clearCountdownTimer();
      clearTransitionTimers();
    }
  }, [isMode7Active, isAutoScrolling, clearCountdownTimer, clearTransitionTimers]);

  // Breathing 4-phase rhythm timer (only active while Breathing Guide is ON)
  useEffect(() => {
    if (!isMode7Active || !isBreathingActive) {
      setBreathPhase('inhale');
      return;
    }
    const id = window.setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        if (prev === 'exhale') return 'hold-out';
        return 'inhale';
      });
    }, 4000);
    return () => window.clearInterval(id);
  }, [isMode7Active, isBreathingActive]);

  // Pin slim floating bar right below the visible sticky header on all screens
  useEffect(() => {
    if (!isMode7Active || typeof window === 'undefined') return;

    const updateOffset = () => {
      const next = measureTopBarOffset(isFullscreen);
      setTopOffsetPx((prev) => (Math.abs(next - prev) >= 4 ? next : prev));
    };

    updateOffset();
    const rafId = window.requestAnimationFrame(updateOffset);
    const t1 = window.setTimeout(updateOffset, 150);

    window.addEventListener('resize', updateOffset, { passive: true });
    window.addEventListener('sahebworld:fullscreen-change', updateOffset);
    document.addEventListener('fullscreenchange', updateOffset);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateOffset);
      const headerCandidates = [
        document.getElementById('nitnem-fullscreen-topbar'),
        document.getElementById('master-screen-header-stack'),
        document.getElementById('sacred-home-header-stack'),
        document.getElementById('fullscreen-top-return-bar'),
        document.getElementById('universal-sacred-sticky-top-bar'),
        document.getElementById('nitnem-zen-topbar'),
        document.getElementById('swadhyay-zen-topbar'),
      ];
      headerCandidates.forEach((el) => {
        if (el) ro?.observe(el);
      });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.removeEventListener('resize', updateOffset);
      window.removeEventListener('sahebworld:fullscreen-change', updateOffset);
      document.removeEventListener('fullscreenchange', updateOffset);
      ro?.disconnect();
    };
  }, [isMode7Active, isFullscreen, currentView, chapterNavigatorVersion, isBreathingActive, nextChapterCountdown]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearCountdownTimer();
      clearTransitionTimers();
    };
  }, [clearCountdownTimer, clearTransitionTimers]);

  const handleUserScrollUp = useCallback(() => {
    clearCountdownTimer();
    clearTransitionTimers();
    pauseMode7AutoScroll();
  }, [clearCountdownTimer, clearTransitionTimers, pauseMode7AutoScroll]);

  const handleCompleteScroll = useCallback(() => {
    if (isTransitioningRef.current) return;
    const nav = chapterNavigatorRef.current;
    if (nav && nav.hasNextChapter()) {
      clearCountdownTimer();
      clearTransitionTimers();
      isTransitioningRef.current = true;
      setIsTransitioning(true);
      suppressUpwardScrollDetection(1500);
      suppressAutoScrollEndDetection(1400);

      nav.goToNextChapter();

      // Single calm settle after React commits the new chapter DOM, then pause briefly
      // at the first line of the new Vani before resuming smooth rAF scrolling.
      const tAlign = window.setTimeout(() => {
        suppressUpwardScrollDetection(1200);
        suppressAutoScrollEndDetection(1100);
        const preferred = chapterNavigatorRef.current?.preferredContainerRef?.current || null;
        scrollActiveReaderToVaniStart(preferred, 'instant');
      }, 90);

      const tResume = window.setTimeout(() => {
        isTransitioningRef.current = false;
        setIsTransitioning(false);
        setScrollRunKey((k) => k + 1);
      }, 480);

      transitionTimersRef.current = [tAlign, tResume];
    } else {
      clearCountdownTimer();
      clearTransitionTimers();
      pauseMode7AutoScroll();
    }
  }, [chapterNavigatorRef, clearCountdownTimer, clearTransitionTimers, pauseMode7AutoScroll]);

  const navHandle = chapterNavigatorRef.current;
  const isPageFlipMode =
    readingFramework === 'flip' || Boolean(navHandle?.isPageFlipActive?.());
  const isScrollYielded = Boolean(navHandle?.isScrollYielded?.());

  useAutoScroll({
    containerRef: navHandle?.preferredContainerRef || null,
    isActive:
      isMode7Active &&
      isAutoScrolling &&
      !isTransitioning &&
      nextChapterCountdown === null &&
      !isScrollYielded,
    speedMultiplier: autoScrollSpeed,
    runKey: scrollRunKey,
    isPageFlipMode,
    isContentLoading: () => Boolean(chapterNavigatorRef.current?.isContentLoading?.()),
    onPageFlipNext: () => {
      chapterNavigatorRef.current?.onPageFlipNext?.();
    },
    onUserScrollUp: handleUserScrollUp,
    onComplete: handleCompleteScroll,
  });

  if (!isMode7Active) return null;

  return (
 <FloatingAutoScrollBar
      isActive={isMode7Active}
      isPaused={!isAutoScrolling && nextChapterCountdown === null}
      speed={autoScrollSpeed}
      language={language}
      isBreathingActive={isBreathingActive}
      breathPhase={breathPhase}
      nextChapterCountdown={nextChapterCountdown}
      topOffsetPx={topOffsetPx}
      onTogglePlayPause={() => {
        if (nextChapterCountdown !== null) {
          clearCountdownTimer();
          pauseMode7AutoScroll();
          return;
        }
        toggleMode7PlayPause();
        setScrollRunKey((k) => k + 1);
      }}
      onChangeSpeed={(spd) => setAutoScrollSpeed(spd)}
      onToggleBreathing={toggleBreathingActive}
      onClose={() => {
        clearCountdownTimer();
        stopMode7AutoScroll(true);
      }}
    />
  );
};
