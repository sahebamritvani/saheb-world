import { useEffect, useRef } from 'react';

interface AutoScrollOptions {
  containerRef?: React.RefObject<HTMLDivElement | null> | null;
  isActive: boolean;
  speedMultiplier: number;
  runKey?: number;
  isPageFlipMode?: boolean;
  isContentLoading?: () => boolean;
  onPageFlipNext?: () => void;
  onUserScrollUp?: () => void;
  onComplete?: () => void;
}

let suppressUpwardPauseUntil = 0;
let suppressEndDetectionUntil = 0;

export function suppressUpwardScrollDetection(ms = 650) {
  if (typeof performance !== 'undefined') {
    suppressUpwardPauseUntil = Math.max(suppressUpwardPauseUntil, performance.now() + ms);
  }
}

export function suppressAutoScrollEndDetection(ms = 850) {
  if (typeof performance !== 'undefined') {
    suppressEndDetectionUntil = Math.max(suppressEndDetectionUntil, performance.now() + ms);
  }
}

function isElementActuallyScrollable(el: HTMLElement | null): el is HTMLElement {
  if (!el) return false;
  if (el.scrollHeight <= el.clientHeight + 12) return false;
  try {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return (
      style.overflowY === 'auto' ||
      style.overflowY === 'scroll' ||
      style.overflowY === 'overlay' ||
      el.scrollTop > 0
    );
  } catch {
    return el.scrollHeight > el.clientHeight + 12;
  }
}

/**
 * Resolves the currently active scrollable container across desktop, mobile (#root),
 * Nitnem Gutka Reader (#nitnem-smooth-scroll-container / #nitnem-gutka-reader-root),
 * and full-screen Zen Mode overlays.
 */
export function resolveActiveScrollContainer(
  preferredEl?: HTMLElement | null
): HTMLElement | Window | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  if (isElementActuallyScrollable(preferredEl || null)) {
    return preferredEl as HTMLElement;
  }

  const nitnemSmooth = document.getElementById('nitnem-smooth-scroll-container');
  if (isElementActuallyScrollable(nitnemSmooth)) {
    return nitnemSmooth;
  }

  const nitnemRoot = document.getElementById('nitnem-gutka-reader-root');
  if (isElementActuallyScrollable(nitnemRoot)) {
    return nitnemRoot;
  }

  const fixedOverlays = Array.from(
    document.querySelectorAll<HTMLElement>('.fixed.inset-0:not(.saheb-modal-backdrop)')
  );
  for (let i = fixedOverlays.length - 1; i >= 0; i -= 1) {
    const overlay = fixedOverlays[i];
    if (isElementActuallyScrollable(overlay)) {
      return overlay;
    }
  }

  const rootEl = document.getElementById('root');
  if (isElementActuallyScrollable(rootEl)) {
    return rootEl;
  }

  return window;
}

/**
 * Resets scroll to top (0) across every reader container cleanly without triggering
 * manual-upward-scroll pause during chapter auto-advance.
 */
export function scrollActiveReaderToTop(
  preferredEl?: HTMLElement | null,
  behavior: ScrollBehavior = 'instant'
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  suppressUpwardScrollDetection(750);

  const resetEl = (el: HTMLElement | null | undefined) => {
    if (!el) return;
    try {
      el.scrollTo({ top: 0, behavior });
    } catch {
      el.scrollTop = 0;
    }
    if (behavior === 'instant') {
      el.scrollTop = 0;
    }
  };

  try {
    window.scrollTo({ top: 0, behavior });
  } catch {
    window.scrollTo(0, 0);
  }
  resetEl(document.documentElement);
  resetEl(document.body);
  resetEl(document.getElementById('root'));
  resetEl(document.getElementById('nitnem-smooth-scroll-container'));
  resetEl(document.getElementById('nitnem-gutka-reader-root'));
  resetEl(preferredEl);

  const fixedOverlays = document.querySelectorAll<HTMLElement>('.fixed.inset-0:not(.saheb-modal-backdrop)');
  fixedOverlays.forEach((overlay) => resetEl(overlay));
}

/**
 * Positions the viewport right at the start of the active Vani text
 * (below the sticky header & floating auto-scroll bar) so next-chapter transitions
 * never jump back to the blank top banner.
 */
export function scrollActiveReaderToVaniStart(
  preferredEl?: HTMLElement | null,
  behavior: ScrollBehavior = 'instant'
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  suppressUpwardScrollDetection(950);
  suppressAutoScrollEndDetection(850);

  const startEl = document.querySelector<HTMLElement>('[data-vani-content-start="true"]');
  if (!startEl) {
    scrollActiveReaderToTop(preferredEl, behavior);
    return;
  }

  const headerStack = document.getElementById('master-screen-header-stack');
  const fsBar = document.getElementById('fullscreen-top-return-bar');
  const autoScrollBar = document.getElementById('global-mode7-topbar');
  const headerBottom = headerStack ? headerStack.getBoundingClientRect().bottom : 0;
  const fsBottom = fsBar ? fsBar.getBoundingClientRect().bottom : 0;
  const autoBottom = autoScrollBar ? autoScrollBar.getBoundingClientRect().bottom : 0;
  const stickyClearance = Math.max(headerBottom, fsBottom, autoBottom, 56) + 8;

  const target = resolveActiveScrollContainer(preferredEl);
  if (target && target !== window) {
    const el = target as HTMLElement;
    const containerRect = el.getBoundingClientRect();
    const startRect = startEl.getBoundingClientRect();
    const desiredTop = Math.max(0, el.scrollTop + (startRect.top - Math.max(containerRect.top, stickyClearance)));
    try {
      el.scrollTo({ top: desiredTop, behavior });
    } catch {
      el.scrollTop = desiredTop;
    }
    if (behavior === 'instant') {
      el.scrollTop = desiredTop;
    }
    return;
  }

  const currentY = window.scrollY || window.pageYOffset || document.documentElement?.scrollTop || 0;
  const startTop = startEl.getBoundingClientRect().top;
  const desiredY = Math.max(0, currentY + startTop - stickyClearance);
  try {
    window.scrollTo({ top: desiredY, behavior });
  } catch {
    window.scrollTo(0, desiredY);
  }
}

/**
 * Robust Cross-Platform Auto Scroll Hook for Saheb World
 *
 * Works seamlessly across:
 * 1. Specific container refs (Zen Mode, Nitnem Gutka reader)
 * 2. Mobile viewports where #root has `height: 100dvh` and `overflow-y: auto`
 * 3. Desktop / large viewports where window and documentElement scroll
 * 4. Automatic pause on manual upward scroll (wheel, touch swipe down, ArrowUp/PageUp, scrollbar drag)
 */
export function useAutoScroll({
  containerRef,
  isActive,
  speedMultiplier,
  runKey = 0,
  isPageFlipMode = false,
  isContentLoading,
  onPageFlipNext,
  onUserScrollUp,
  onComplete,
}: AutoScrollOptions) {
  const timerRef = useRef<number | null>(null);
  const accumulatedPxRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);
  const lastProgrammaticAtRef = useRef<number>(0);
  const lastScrollTopMapRef = useRef<WeakMap<EventTarget, number>>(new WeakMap());

  const onPageFlipNextRef = useRef(onPageFlipNext);
  const onUserScrollUpRef = useRef(onUserScrollUp);
  const onCompleteRef = useRef(onComplete);
  const isContentLoadingRef = useRef(isContentLoading);

  useEffect(() => {
    onPageFlipNextRef.current = onPageFlipNext;
  }, [onPageFlipNext]);

  useEffect(() => {
    onUserScrollUpRef.current = onUserScrollUp;
  }, [onUserScrollUp]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    isContentLoadingRef.current = isContentLoading;
  }, [isContentLoading]);

  // Reset previous scroll position baseline whenever a new chapter/run starts
  useEffect(() => {
    lastScrollTopMapRef.current = new WeakMap();
    completedRef.current = false;
    accumulatedPxRef.current = 0;
  }, [runKey]);

  // Manual upward scroll detection -> pause Mode #7 immediately
  useEffect(() => {
    if (!isActive || isPageFlipMode || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    let touchStartY: number | null = null;
    let triggered = false;

    const triggerUserScrollUp = () => {
      if (triggered) return;
      if (performance.now() < suppressUpwardPauseUntil) return;
      triggered = true;
      onUserScrollUpRef.current?.();
    };

    const isInsideExcludedControl = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest('.saheb-modal-backdrop') ||
        target.closest('#global-mode7-topbar')
      );
    };

    const handleWheel = (e: WheelEvent) => {
      if (isInsideExcludedControl(e.target)) return;
      if (e.deltaY < -4) {
        triggerUserScrollUp();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (isInsideExcludedControl(e.target)) {
        touchStartY = null;
        return;
      }
      if (e.touches && e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      } else {
        touchStartY = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY === null || !e.touches || e.touches.length !== 1) return;
      const deltaY = e.touches[0].clientY - touchStartY;
      // Swiping finger downward scrolls page upward toward earlier text
      if (deltaY > 18) {
        triggerUserScrollUp();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') {
        triggerUserScrollUp();
      }
    };

    const getTargetScrollTop = (target: EventTarget | null): number | null => {
      if (!target) return null;
      if (target === window || target === document || target === document.documentElement || target === document.body) {
        return (
          window.scrollY ||
          window.pageYOffset ||
          document.documentElement?.scrollTop ||
          document.body?.scrollTop ||
          0
        );
      }
      if (target instanceof HTMLElement) {
        if (target.closest('.saheb-modal-backdrop')) return null;
        return target.scrollTop;
      }
      return null;
    };

    const handleScroll = (e: Event) => {
      const target = e.target === document ? window : e.target;
      if (!target) return;
      const currentTop = getTargetScrollTop(target);
      if (currentTop === null) return;
      const prevTop = lastScrollTopMapRef.current.get(target);
      lastScrollTopMapRef.current.set(target, currentTop);

      if (
        prevTop !== undefined &&
        currentTop < prevTop - 8 &&
        performance.now() - lastProgrammaticAtRef.current > 45
      ) {
        triggerUserScrollUp();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true, capture: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true, capture: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });

    return () => {
      window.removeEventListener('wheel', handleWheel, true);
      window.removeEventListener('touchstart', handleTouchStart, true);
      window.removeEventListener('touchmove', handleTouchMove, true);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, [isActive, isPageFlipMode]);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    accumulatedPxRef.current = 0;
    completedRef.current = false;

    if (!isActive) return;

    if (isPageFlipMode) {
      const baseIntervalMs = 6000;
      const flipIntervalMs = Math.max(1000, Math.round(baseIntervalMs / Math.max(0.1, speedMultiplier || 1.0)));

      timerRef.current = window.setInterval(() => {
        onPageFlipNextRef.current?.();
      }, flipIntervalMs);
    } else {
      const stepIntervalMs = 20; // 50 updates per second
      const basePxPerStep = 0.75; // ~37.5 px/second at 1.0x
      const effectiveMultiplier = Math.max(0.1, Math.min(speedMultiplier || 1.0, 10.0));
      const deltaPx = basePxPerStep * effectiveMultiplier;
      const runStartedAt = Date.now();
      const shortChapterHoldMs = Math.max(1500, Math.round(3200 / Math.max(0.4, Math.min(effectiveMultiplier, 4))));

      timerRef.current = window.setInterval(() => {
        if (completedRef.current) return;
        if (isContentLoadingRef.current?.()) return;

        const nowPerf = typeof performance !== 'undefined' ? performance.now() : 0;
        const canCheckEnd = nowPerf >= suppressEndDetectionUntil;
        const hasWaitedShortHold = Date.now() - runStartedAt >= shortChapterHoldMs;

        accumulatedPxRef.current += deltaPx;
        const shouldScrollThisTick = accumulatedPxRef.current >= 1;
        let pxToScroll = 0;
        if (shouldScrollThisTick) {
          pxToScroll = Math.floor(accumulatedPxRef.current);
          accumulatedPxRef.current -= pxToScroll;
        }

        const stopAndComplete = () => {
          if (completedRef.current) return;
          completedRef.current = true;
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          onCompleteRef.current?.();
        };

        const isVaniVerseEndInReadingZone = (
          containerBottomPx: number,
          currentScrollTop: number
        ): boolean => {
          if (!canCheckEnd) return false;
          const vaniEndEl = document.querySelector<HTMLElement>('[data-vani-verse-end="true"]');
          if (!vaniEndEl) return false;
          const rect = vaniEndEl.getBoundingClientRect();
          if (rect.height <= 0 || rect.bottom <= 0) return false;
          const viewportH = window.innerHeight || 720;
          const comfortableCutoff = Math.min(containerBottomPx - 16, viewportH * 0.72);
          const endReached = rect.bottom <= comfortableCutoff && rect.top < comfortableCutoff - 24;
          if (!endReached) return false;
          // Ensure we either actively scrolled down or gave a brief readable pause on short Vanis
          return currentScrollTop > 12 || hasWaitedShortHold;
        };

        const target = resolveActiveScrollContainer(containerRef?.current || null);
        if (!target) return;

        if (target !== window) {
          const el = target as HTMLElement;
          const currentScrollBottom = el.clientHeight + el.scrollTop;
          const totalScrollHeight = el.scrollHeight;
          const hasScrollable = totalScrollHeight > el.clientHeight + 20;
          const containerRect = el.getBoundingClientRect();

          if (
            canCheckEnd &&
            (isVaniVerseEndInReadingZone(containerRect.bottom, el.scrollTop) ||
              (hasScrollable && currentScrollBottom >= totalScrollHeight - 36 && (el.scrollTop > 12 || hasWaitedShortHold)) ||
              (!hasScrollable && hasWaitedShortHold))
          ) {
            stopAndComplete();
          } else if (shouldScrollThisTick && hasScrollable) {
            lastProgrammaticAtRef.current = nowPerf;
            el.scrollTop += pxToScroll;
            lastScrollTopMapRef.current.set(el, el.scrollTop);
          }
          return;
        }

        const rootEl = document.getElementById('root');
        const docEl = document.documentElement;
        const bodyEl = document.body;

        const scrollTop =
          window.scrollY ||
          window.pageYOffset ||
          docEl?.scrollTop ||
          bodyEl?.scrollTop ||
          0;
        const clientHeight = window.innerHeight || docEl?.clientHeight || 0;
        const scrollHeight = Math.max(
          docEl?.scrollHeight || 0,
          bodyEl?.scrollHeight || 0,
          rootEl?.scrollHeight || 0
        );

        const hasScrollableContent = scrollHeight > clientHeight + 25;

        if (
          canCheckEnd &&
          (isVaniVerseEndInReadingZone(clientHeight, scrollTop) ||
            (hasScrollableContent && scrollTop + clientHeight >= scrollHeight - 36 && (scrollTop > 12 || hasWaitedShortHold)) ||
            (!hasScrollableContent && hasWaitedShortHold))
        ) {
          stopAndComplete();
        } else if (shouldScrollThisTick && hasScrollableContent) {
          lastProgrammaticAtRef.current = nowPerf;
          window.scrollBy(0, pxToScroll);
          if (docEl && docEl.scrollTop !== undefined) docEl.scrollTop += pxToScroll;
          if (bodyEl && bodyEl.scrollTop !== undefined) bodyEl.scrollTop += pxToScroll;
          const newTop =
            window.scrollY ||
            window.pageYOffset ||
            docEl?.scrollTop ||
            bodyEl?.scrollTop ||
            0;
          lastScrollTopMapRef.current.set(window, newTop);
        }
      }, stepIntervalMs);
    }

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      accumulatedPxRef.current = 0;
    };
  }, [isActive, speedMultiplier, runKey, isPageFlipMode, containerRef]);
}
