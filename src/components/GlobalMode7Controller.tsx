import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AppView, Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import {
  scrollActiveReaderToTop,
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

  const zenBar = document.getElementById('nitnem-zen-topbar') || document.getElementById('swadhyay-zen-topbar');
  if (isHeaderElementVisible(zenBar)) {
    const r = zenBar.getBoundingClientRect();
    return Math.max(8, Math.min(200, Math.round(r.bottom) + 6));
  }

  const nitnemFullscreenBar = document.getElementById('nitnem-fullscreen-topbar');
  if (isHeaderElementVisible(nitnemFullscreenBar)) {
    const r = nitnemFullscreenBar.getBoundingClientRect();
    return Math.max(8, Math.min(240, Math.round(r.bottom) + 6));
  }

  const masterHeader = document.getElementById('master-screen-header-stack');
  if (isHeaderElementVisible(masterHeader)) {
    const r = masterHeader.getBoundingClientRect();
    return Math.max(isFullscreen ? 12 : 44, Math.min(240, Math.round(r.bottom) + 10));
  }

  const fullscreenBar = document.getElementById('fullscreen-top-return-bar');
  if (isHeaderElementVisible(fullscreenBar)) {
    const r = fullscreenBar.getBoundingClientRect();
    return Math.max(12, Math.min(200, Math.round(r.bottom) + 10));
  }

  const homeHeader = document.getElementById('sacred-home-header-stack');
  if (isHeaderElementVisible(homeHeader)) {
    const r = homeHeader.getBoundingClientRect();
    return Math.max(44, Math.min(240, Math.round(r.bottom) + 10));
  }

  const stickyTopBar = document.getElementById('universal-sacred-sticky-top-bar');
  if (isHeaderElementVisible(stickyTopBar)) {
    const r = stickyTopBar.getBoundingClientRect();
    return Math.max(44, Math.min(180, Math.round(r.bottom) + 10));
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
    }
  }, [isMode7Active, isAutoScrolling, clearCountdownTimer]);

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
      setTopOffsetPx(measureTopBarOffset(isFullscreen));
    };

    updateOffset();
    const rafId = window.requestAnimationFrame(updateOffset);
    const t1 = window.setTimeout(updateOffset, 120);
    const t2 = window.setTimeout(updateOffset, 320);

    window.addEventListener('resize', updateOffset, { passive: true });
    window.addEventListener('scroll', updateOffset, { passive: true, capture: true });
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
      window.clearTimeout(t2);
      window.removeEventListener('resize', updateOffset);
      window.removeEventListener('scroll', updateOffset, true);
      window.removeEventListener('sahebworld:fullscreen-change', updateOffset);
      document.removeEventListener('fullscreenchange', updateOffset);
      ro?.disconnect();
    };
  }, [isMode7Active, isFullscreen, currentView, chapterNavigatorVersion, isBreathingActive, nextChapterCountdown]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearCountdownTimer();
    };
  }, [clearCountdownTimer]);

  const handleUserScrollUp = useCallback(() => {
    clearCountdownTimer();
    pauseMode7AutoScroll();
  }, [clearCountdownTimer, pauseMode7AutoScroll]);

  const handleCompleteScroll = useCallback(() => {
    const nav = chapterNavigatorRef.current;
    if (nav && nav.hasNextChapter()) {
      clearCountdownTimer();
      setNextChapterCountdown(3);

      let remaining = 3;
      countdownTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          setNextChapterCountdown(remaining);
          return;
        }
        clearCountdownTimer();
        suppressUpwardScrollDetection(800);
        scrollActiveReaderToTop(nav.preferredContainerRef?.current || null);
        nav.goToNextChapter();
        window.setTimeout(() => {
          suppressUpwardScrollDetection(750);
          scrollActiveReaderToTop(nav.preferredContainerRef?.current || null);
        }, 90);
        window.setTimeout(() => {
          suppressUpwardScrollDetection(650);
          scrollActiveReaderToTop(nav.preferredContainerRef?.current || null);
        }, 280);
        setScrollRunKey((k) => k + 1);
      }, 1000);
    } else {
      clearCountdownTimer();
      pauseMode7AutoScroll();
    }
  }, [chapterNavigatorRef, clearCountdownTimer, pauseMode7AutoScroll]);

  const navHandle = chapterNavigatorRef.current;
  const isPageFlipMode =
    readingFramework === 'flip' || Boolean(navHandle?.isPageFlipActive?.());
  const isScrollYielded = Boolean(navHandle?.isScrollYielded?.());

  useAutoScroll({
    containerRef: navHandle?.preferredContainerRef || null,
    isActive:
      isMode7Active &&
      isAutoScrolling &&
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
