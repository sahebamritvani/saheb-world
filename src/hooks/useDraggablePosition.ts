import { useState, useRef, useCallback, useEffect } from 'react';

export interface DraggableCoords {
  x: number;
  y: number;
}

interface UseDraggablePositionOptions {
  storageKey: string;
  dragThreshold?: number;
  margin?: number;
  topOffset?: number;
  bottomOffset?: number;
}

/**
 * Reusable pointer/touch drag hook for floating widgets.
 * - Persists { x, y } in localStorage so widgets remain where placed.
 * - Clamps coordinates inside the viewport on drag and on window resize.
 * - Distinguishes taps/long-presses from drags using a pixel threshold.
 */
export function useDraggablePosition({
  storageKey,
  dragThreshold = 6,
  margin = 8,
  topOffset = 40,
  bottomOffset = 40,
}: UseDraggablePositionOptions) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState<DraggableCoords | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number' && isFinite(parsed.x) && isFinite(parsed.y)) {
        return { x: parsed.x, y: parsed.y };
      }
    } catch {}
    return null;
  });
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    width: number;
    height: number;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    width: 44,
    height: 44,
  });
  const suppressClickRef = useRef(false);

  const clampCoords = useCallback(
    (x: number, y: number, width: number, height: number): DraggableCoords => {
      if (typeof window === 'undefined') return { x, y };
      const maxX = Math.max(margin, window.innerWidth - width - margin);
      const maxY = Math.max(topOffset, window.innerHeight - height - bottomOffset);
      return {
        x: Math.round(Math.max(margin, Math.min(maxX, x))),
        y: Math.round(Math.max(topOffset, Math.min(maxY, y))),
      };
    },
    [margin, topOffset, bottomOffset]
  );

  // Keep persisted coordinates inside viewport on resize or orientation change
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setPosition((prev) => {
        if (!prev) return null;
        const rect = elementRef.current?.getBoundingClientRect();
        const width = rect?.width || 44;
        const height = rect?.height || 44;
        const next = clampCoords(prev.x, prev.y, width, height);
        if (next.x === prev.x && next.y === prev.y) return prev;
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {}
        return next;
      });
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [clampCoords, storageKey]);

  const beginDrag = useCallback(
    (clientX: number, clientY: number, pointerId: number, currentTarget?: HTMLElement | null) => {
      const host = elementRef.current || currentTarget;
      const rect = host?.getBoundingClientRect();
      dragStateRef.current = {
        active: true,
        moved: false,
        pointerId,
        startX: clientX,
        startY: clientY,
        originX: rect ? rect.left : position?.x ?? 12,
        originY: rect ? rect.top : position?.y ?? 100,
        width: rect?.width || 44,
        height: rect?.height || 44,
      };
      suppressClickRef.current = false;
    },
    [position]
  );

  const moveDrag = useCallback(
    (clientX: number, clientY: number, onFirstDrag?: () => void): boolean => {
      const st = dragStateRef.current;
      if (!st.active) return false;
      const dx = clientX - st.startX;
      const dy = clientY - st.startY;
      if (!st.moved) {
        if (Math.hypot(dx, dy) < dragThreshold) {
          return false;
        }
        st.moved = true;
        suppressClickRef.current = true;
        setIsDragging(true);
        if (onFirstDrag) onFirstDrag();
      }
      const next = clampCoords(st.originX + dx, st.originY + dy, st.width, st.height);
      setPosition(next);
      return true;
    },
    [clampCoords, dragThreshold]
  );

  const endDrag = useCallback((): boolean => {
    const st = dragStateRef.current;
    if (!st.active) return false;
    const didMove = st.moved;
    st.active = false;
    st.moved = false;
    st.pointerId = null;
    if (didMove) {
      setIsDragging(false);
      setPosition((prev) => {
        if (prev) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(prev));
          } catch {}
        }
        return prev;
      });
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);
    }
    return didMove;
  }, [storageKey]);

  const consumeSuppressedClick = useCallback((): boolean => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return true;
    }
    return false;
  }, []);

  const hasMoved = useCallback(() => dragStateRef.current.moved, []);

  return {
    elementRef,
    position,
    isDragging,
    beginDrag,
    moveDrag,
    endDrag,
    consumeSuppressedClick,
    hasMoved,
  };
}
