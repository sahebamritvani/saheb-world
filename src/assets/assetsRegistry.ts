/**
 * Consolidated Application Assets Registry
 * Single authoritative source for all branding logos, sacred portraits, and PWA icons.
 */

export const APP_ASSETS = {
  // Brand & Application Icons
  masterLauncher: '/images/saheb_world_logo_main.webp',
  appIcon: '/images/saheb_world_logo_main.webp',
  logo: '/images/saheb_world_logo_main.webp',
  icon: '/images/saheb_world_logo_main.webp',
  touchIcon: '/images/saheb_world_logo_main.webp',

  // PWA Web App Icons
  pwa192: '/pwa-192x192.webp',
  pwa512: '/pwa-512x512.webp',
  pwaMaskable192: '/pwa-maskable-192x192.webp',
  pwaMaskable: '/pwa-maskable-512x512.webp',
  appleTouchIcon: '/apple-touch-icon.webp',
  manifest: '/manifest.webmanifest',

  // Sacred Temple & Darshan Portraits (Neutral)
  portraits: {
    authenticDarshan2026: '',
    kabirSahebDivyaSwaroop: '',
    authenticKabirSwaroop: '',
  },

  // Fallback / Preset URLs
  defaultPortrait: '',
} as const;

export default APP_ASSETS;
