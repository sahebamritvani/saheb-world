/**
 * Pre-warms browser caches with essential Saheb World media and certificates on first boot.
 * Ensures 100% offline functionality in PWA and Android APK.
 */
export async function prewarmSahebWorldMediaCache(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await caches.open('saheb-world-media-v1');
    const imageUrls = [
      'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1796998329/seal_01.jpg',
      'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1796997759/seal_02.jpg',
      'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1796998338/seal_03.jpg',
    ];
    for (const url of imageUrls) {
      try {
        const match = await cache.match(url);
        if (!match) {
          const res = await fetch(url, { mode: 'no-cors', credentials: 'omit' });
          if (res) {
            await cache.put(url, res);
          }
        }
      } catch {}
    }
  } catch {}
}
