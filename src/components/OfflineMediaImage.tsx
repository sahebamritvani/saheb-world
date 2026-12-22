import React from 'react';
import { useOfflineMediaUrl } from '../services/offlineMediaStore';

export interface OfflineMediaImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  fallbackSrc?: string;
}

/**
 * Drop-in offline-safe <img> replacement that resolves `offline-media://`, `offline-blob://`,
 * and bundled `/images/...` paths seamlessly with zero network access.
 */
export const OfflineMediaImage: React.FC<OfflineMediaImageProps> = ({
  src,
  fallbackSrc = '/assets/aistudio/Charoyug_05_13924185.jpg',
  alt = '',
  onError,
  ...rest
}) => {
  const isAsyncOfflineUri = Boolean(src && /^offline-(?:media|blob):\/\//i.test(src.trim()));
  const resolvedSrc = useOfflineMediaUrl(src, fallbackSrc);

  // While IndexedDB is resolving an offline-media:// or offline-blob:// upload,
  // avoid flashing fallbackSrc or firing premature onError events that hide newly uploaded slides.
  if (isAsyncOfflineUri && !resolvedSrc) {
    return (
      <div
        aria-label={alt}
        className={`${rest.className || ''} bg-amber-950/20 animate-pulse`}
      />
    );
  }

  return (
    <img
      {...rest}
      src={resolvedSrc || fallbackSrc}
      alt={alt}
      onError={(e) => {
        const imgEl = e.currentTarget;
        const fallbackAbs = fallbackSrc ? new URL(fallbackSrc, window.location.origin).href : '';
        if (fallbackSrc && imgEl.src !== fallbackAbs && !imgEl.dataset.fallbackApplied) {
          imgEl.dataset.fallbackApplied = '1';
          imgEl.src = fallbackSrc;
          return;
        }
        if (onError) onError(e);
      }}
    />
  );
};
