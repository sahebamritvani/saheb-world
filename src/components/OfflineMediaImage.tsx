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
  fallbackSrc = '/images/Charoyug_01.jpg',
  alt = '',
  onError,
  ...rest
}) => {
  const resolvedSrc = useOfflineMediaUrl(src, fallbackSrc);

  return (
    <img
      {...rest}
      src={resolvedSrc || fallbackSrc}
      alt={alt}
      onError={(e) => {
        if (onError) onError(e);
        if (fallbackSrc && e.currentTarget.src !== new URL(fallbackSrc, window.location.origin).href) {
          e.currentTarget.src = fallbackSrc;
        }
      }}
    />
  );
};
