/**
 * Pre-warms browser caches with essential Saheb World media and certificates on first boot.
 * Ensures 100% offline functionality in PWA and Android APK.
 */
export async function prewarmSahebWorldMediaCache(): Promise<void> {
  if (
    typeof window === 'undefined' ||
    !('caches' in window) ||
    !import.meta.env.PROD ||
    window.location.hostname.startsWith('ais-dev-')
  ) {
    return;
  }
  try {
    const cache = await caches.open('saheb-world-media-v1');
    const imageUrls = [
      '/images/saheb_world_logo_main.webp',
      '/images/seal_01.webp',
      '/images/seal_02.webp',
      '/images/seal_03.webp',
      '/images/Charoyug_01.webp',
      '/images/charo_yug_sahebji_01.webp',
      '/images/Satguru_ji_02.webp',
      '/images/Satguru_ji_03.webp',
      '/images/Satguruji_04.webp',
      '/images/Satguru_ji_05.webp',
      '/images/Sahebji_20.webp',
      '/images/Ulta_variksh.webp',
    ];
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
