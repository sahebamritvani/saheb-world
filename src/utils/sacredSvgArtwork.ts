/**
 * Shared Royal Gold Lotus Line-Art & Radiant Light Star SVG Artwork Generators
 * Used consistently across React components (SacredIcons.tsx),
 * inline DOM badges, and HTML5 Canvas exporters (sacredCanvasEmblems.ts).
 * Pure Kabirpanthi sandalwood-gold aesthetic — zero roses, zero folded hands, zero other religious symbols.
 */

export function sanitizeSvgIdPrefix(prefix: string): string {
  return (prefix || 'sb').replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Generates a serene royal gold lotus line-art emblem with subtle halo & petal arcs.
 */
export function buildRoyalGoldLotusSvg(options?: {
  idPrefix?: string;
  flip?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
}): string {
  const p = sanitizeSvgIdPrefix(options?.idPrefix || 'gl');
  const flipTransform = options?.flip ? ' transform="translate(64,0) scale(-1,1)"' : '';
  const wAttr = options?.width !== undefined ? ` width="${options.width}"` : '';
  const hAttr = options?.height !== undefined ? ` height="${options.height}"` : '';
  const clsAttr = options?.className ? ` class="${options.className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${wAttr}${hAttr}${clsAttr} aria-hidden="true" style="overflow:visible;display:inline-block;vertical-align:middle;">
 <defs>
 <radialGradient id="${p}-glow" cx="50%" cy="48%" r="48%">
 <stop offset="0%" stop-color="#fff8dc" stop-opacity="0.72"/>
 <stop offset="52%" stop-color="#e5b84b" stop-opacity="0.22"/>
 <stop offset="100%" stop-color="#b8860b" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="${p}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
 <stop offset="0%" stop-color="#f7e29a"/>
 <stop offset="48%" stop-color="#c9962b"/>
 <stop offset="100%" stop-color="#8b6508"/>
 </linearGradient>
 </defs>
 <g${flipTransform}>
 <circle cx="32" cy="32" r="26" fill="url(#${p}-glow)"/>
 <!-- Center Lotus Petal -->
 <path d="M 32 12 C 25.5 22, 25.5 34, 32 42 C 38.5 34, 38.5 22, 32 12 Z" fill="rgba(247,226,154,0.18)" stroke="url(#${p}-gold)" stroke-width="2.1" stroke-linejoin="round"/>
 <!-- Inner Side Petals -->
 <path d="M 32 42 C 21 36, 17 26, 20 18 C 25 22, 29 31, 32 42 Z" fill="rgba(247,226,154,0.12)" stroke="url(#${p}-gold)" stroke-width="1.9" stroke-linejoin="round"/>
 <path d="M 32 42 C 43 36, 47 26, 44 18 C 39 22, 35 31, 32 42 Z" fill="rgba(247,226,154,0.12)" stroke="url(#${p}-gold)" stroke-width="1.9" stroke-linejoin="round"/>
 <!-- Outer Sweeping Petals -->
 <path d="M 32 43 C 18 42, 10 34, 10 26 C 17 27, 25 34, 32 43 Z" fill="none" stroke="url(#${p}-gold)" stroke-width="1.7" stroke-linejoin="round"/>
 <path d="M 32 43 C 46 42, 54 34, 54 26 C 47 27, 39 34, 32 43 Z" fill="none" stroke="url(#${p}-gold)" stroke-width="1.7" stroke-linejoin="round"/>
 <!-- Delicate Base Flourish -->
 <path d="M 16 49 C 22 52.5, 42 52.5, 48 49" fill="none" stroke="url(#${p}-gold)" stroke-width="1.8" stroke-linecap="round"/>
 <circle cx="32" cy="49.5" r="1.7" fill="#c9962b"/>
 <circle cx="14" cy="48.5" r="1.1" fill="#d4af37" opacity="0.8"/>
 <circle cx="50" cy="48.5" r="1.1" fill="#d4af37" opacity="0.8"/>
 </g>
</svg>`;
}

/**
 * Generates a radiant golden light-star (✦) emblem with fine celestial rays
 * symbolizing pure Satyanaam light (Jyoti Swarup).
 */
export function buildRadiantLightStarSvg(options?: {
  idPrefix?: string;
  flip?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
}): string {
  const p = sanitizeSvgIdPrefix(options?.idPrefix || 'rs');
  const flipTransform = options?.flip ? ' transform="translate(64,0) scale(-1,1)"' : '';
  const wAttr = options?.width !== undefined ? ` width="${options.width}"` : '';
  const hAttr = options?.height !== undefined ? ` height="${options.height}"` : '';
  const clsAttr = options?.className ? ` class="${options.className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${wAttr}${hAttr}${clsAttr} aria-hidden="true" style="overflow:visible;display:inline-block;vertical-align:middle;">
 <defs>
 <radialGradient id="${p}-halo" cx="50%" cy="50%" r="50%">
 <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.9"/>
 <stop offset="44%" stop-color="#f5d57a" stop-opacity="0.34"/>
 <stop offset="100%" stop-color="#b8860b" stop-opacity="0"/>
 </radialGradient>
 <linearGradient id="${p}-star" x1="0%" y1="0%" x2="100%" y2="100%">
 <stop offset="0%" stop-color="#fff3b0"/>
 <stop offset="50%" stop-color="#d4a02c"/>
 <stop offset="100%" stop-color="#8b6508"/>
 </linearGradient>
 </defs>
 <g${flipTransform}>
 <circle cx="32" cy="32" r="26" fill="url(#${p}-halo)"/>
 <!-- Subtle Orbit Ring -->
 <circle cx="32" cy="32" r="18" fill="none" stroke="#c9962b" stroke-width="1" stroke-dasharray="2 3" opacity="0.55"/>
 <!-- Fine Diagonal Light Rays -->
 <line x1="20" y1="20" x2="44" y2="44" stroke="#d4a02c" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>
 <line x1="44" y1="20" x2="20" y2="44" stroke="#d4a02c" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>
 <!-- Primary Radiant Four-Point Star (✦) -->
 <path d="M 32 10 C 33.6 22.5, 41.5 30.4, 54 32 C 41.5 33.6, 33.6 41.5, 32 54 C 30.4 41.5, 22.5 33.6, 10 32 C 22.5 30.4, 30.4 22.5, 32 10 Z" fill="url(#${p}-star)" stroke="#8b6508" stroke-width="0.9" stroke-linejoin="round"/>
 <circle cx="32" cy="32" r="3.2" fill="#fffbeb" opacity="0.9"/>
 </g>
</svg>`;
}

// Backwards-compatible aliases kept for existing import paths (now render pure gold lotus / radiant light star).
export const buildGoldenRoseFiligreeSvg = buildRoyalGoldLotusSvg;
export const buildBandagiHandsRoseSvg = buildRadiantLightStarSvg;
