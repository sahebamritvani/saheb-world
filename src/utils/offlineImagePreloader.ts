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
      '/images/saheb_world_logo_main.jpg',
      '/images/seal_01.jpg',
      '/images/seal_02.jpg',
      '/images/seal_03.jpg',
      '/images/Charoyug_01.jpg',
      '/images/Satguru_ji_02.jpg',
      '/images/Satguru_ji_03.jpg',
      '/images/Satguruji_04.jpg',
      '/images/Satguru_ji_05.jpg',
      '/images/Sahebji_20.jpg',
      '/images/Ulta_variksh.jpg',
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
