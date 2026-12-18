/**
 * Pre-warms browser caches with essential Saheb World media and certificate seals.
 * Ensures 100% offline functionality in PWA and Android APK.
 */
export async function prewarmSahebWorldMediaCache(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    await caches.delete('saheb-world-media-v1');
    const cache = await caches.open('saheb-world-media-v2');
    const imageUrls = Array.of(
      '/images/saheb_world_logo_main.jpg',
      '/images/charo_yug_sahebji_01.jpg',
      '/images/seal_01.jpg',
      '/images/seal_02.jpg',
      '/images/seal_03.jpg'
    );
    for (const url of imageUrls) {
      try {
        const match = await cache.match(url);
        if (!match) {
          const res = await fetch(url);
          if (res && res.ok) {
            await cache.put(url, res);
          }
        }
      } catch {}
    }
  } catch {}
}
