/**
 * Shared 3D Luxury Metallic-Gold & Crimson-Rose SVG Artwork Generators
 * Used consistently across React components (SacredIcons.tsx),
 * inline DOM replacement (App.tsx), and HTML5 Canvas exporters (sacredCanvasEmblems.ts).
 */

export function sanitizeSvgIdPrefix(prefix: string): string {
  return (prefix || 'sb').replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Generates a realistic 3D sculpted metallic-gold filigree scroll ornament
 * blooming into a crimson-and-rose layered rosebud with golden-rimmed green leaves
 * and a warm ambient light glow.
 */
export function buildGoldenRoseFiligreeSvg(options?: {
  idPrefix?: string;
  flip?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
}): string {
  const p = sanitizeSvgIdPrefix(options?.idPrefix || 'gr');
  const flipTransform = options?.flip ? ' transform="translate(64,0) scale(-1,1)"' : '';
  const wAttr = options?.width !== undefined ? ` width="${options.width}"` : '';
  const hAttr = options?.height !== undefined ? ` height="${options.height}"` : '';
  const clsAttr = options?.className ? ` class="${options.className}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${wAttr}${hAttr}${clsAttr} aria-hidden="true" style="overflow:visible;display:inline-block;vertical-align:middle;">
  <defs>
    <radialGradient id="${p}-glow" cx="50%" cy="44%" r="48%">
      <stop offset="0%" stop-color="#fff3b0" stop-opacity="0.85"/>
      <stop offset="45%" stop-color="#f7d774" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#d4af37" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff3b0"/>
      <stop offset="32%" stop-color="#f7d774"/>
      <stop offset="68%" stop-color="#d4af37"/>
      <stop offset="100%" stop-color="#8b6508"/>
    </linearGradient>
    <linearGradient id="${p}-gold-hi" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8b6508"/>
      <stop offset="50%" stop-color="#fff3b0"/>
      <stop offset="100%" stop-color="#d4af37"/>
    </linearGradient>
    <linearGradient id="${p}-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="50%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
    <radialGradient id="${p}-rose-outer" cx="42%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#fda4af"/>
      <stop offset="35%" stop-color="#e11d48"/>
      <stop offset="78%" stop-color="#be123c"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
    <radialGradient id="${p}-rose-mid" cx="45%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#fecdd3"/>
      <stop offset="30%" stop-color="#f43f5e"/>
      <stop offset="72%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#9f1239"/>
    </radialGradient>
    <radialGradient id="${p}-rose-core" cx="42%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#fff1f2"/>
      <stop offset="28%" stop-color="#fb7185"/>
      <stop offset="68%" stop-color="#be123c"/>
      <stop offset="100%" stop-color="#4c0519"/>
    </radialGradient>
    <filter id="${p}-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1.4" stdDeviation="1.3" flood-color="#4a2c00" flood-opacity="0.48"/>
    </filter>
  </defs>
  <g${flipTransform} filter="url(#${p}-shadow)">
    <!-- Warm Ambient Glow -->
    <circle cx="34" cy="28" r="26" fill="url(#${p}-glow)"/>

    <!-- 3D Sculpted Metallic-Gold Filigree Scroll Ornament -->
    <path d="M 8 46 C 14 54, 28 56, 39 48 C 48 42, 54 44, 57 38 C 59 34, 55 31, 52 34 C 50 36, 52 39, 54 38" fill="none" stroke="url(#${p}-gold)" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M 9 45 C 15 52.5, 28 54.5, 38.5 47 C 47 41, 53 43, 56 37.5" fill="none" stroke="#fff3b0" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
    <path d="M 30 43 C 23 50, 13 51, 10 45 C 8 41, 12 37, 15.5 39.5 C 17.5 41, 16 44, 13.5 43" fill="none" stroke="url(#${p}-gold-hi)" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 27 49 C 24 55, 18 58, 13 55 C 10.5 53.5, 12 50, 14.5 51.5" fill="none" stroke="url(#${p}-gold)" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M 41 47 C 46 53, 53 54, 57 49 C 59 46.5, 56.5 44, 54.5 45.8" fill="none" stroke="url(#${p}-gold)" stroke-width="1.8" stroke-linecap="round"/>

    <!-- Filigree Gold Bead Accents -->
    <circle cx="13" cy="52" r="1.7" fill="url(#${p}-gold)" stroke="#8b6508" stroke-width="0.4"/>
    <circle cx="55" cy="48" r="1.5" fill="url(#${p}-gold)" stroke="#8b6508" stroke-width="0.4"/>
    <circle cx="33.5" cy="51.5" r="2.1" fill="url(#${p}-gold)" stroke="#8b6508" stroke-width="0.5"/>

    <!-- Stem -->
    <path d="M 34 39 C 34 45, 31 49, 26 51" fill="none" stroke="url(#${p}-gold)" stroke-width="2.6" stroke-linecap="round"/>

    <!-- Golden-Rimmed Emerald Leaves -->
    <g>
      <path d="M 33 41 C 22 42, 14 35, 14 27 C 21 26, 29 32, 33 41 Z" fill="url(#${p}-leaf)" stroke="url(#${p}-gold)" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M 31 39 C 25 36, 20 33, 16 29" fill="none" stroke="#fff3b0" stroke-width="0.7" stroke-linecap="round" opacity="0.8"/>
      <path d="M 35 41 C 45 43, 53 36, 54 27 C 47 26, 39 32, 35 41 Z" fill="url(#${p}-leaf)" stroke="url(#${p}-gold)" stroke-width="1.25" stroke-linejoin="round"/>
      <path d="M 37 39 C 43 36, 48 33, 52 29" fill="none" stroke="#fff3b0" stroke-width="0.7" stroke-linecap="round" opacity="0.8"/>
    </g>

    <!-- Gold Calyx Sepals -->
    <path d="M 27 36 L 34 42 L 41 36 L 37 38 L 34 40 L 31 38 Z" fill="url(#${p}-gold)" stroke="#8b6508" stroke-width="0.5"/>

    <!-- Realistic 3D Layered Crimson & Rosebud -->
    <!-- Back Outer Petals -->
    <path d="M 34 11 C 24 11, 18 19, 20 29 C 21 35, 27 39, 34 39 C 41 39, 47 35, 48 29 C 50 19, 44 11, 34 11 Z" fill="url(#${p}-rose-outer)" stroke="#9f1239" stroke-width="0.6"/>
    <!-- Left Sweeping 3D Petal -->
    <path d="M 33 14 C 21 15, 17 26, 23 35 C 26 38, 31 39, 34 38 C 30 33, 29 22, 33 14 Z" fill="url(#${p}-rose-mid)" stroke="#fda4af" stroke-width="0.65"/>
    <!-- Right Sweeping 3D Petal -->
    <path d="M 35 14 C 47 15, 51 26, 45 35 C 42 38, 37 39, 34 38 C 38 33, 39 22, 35 14 Z" fill="url(#${p}-rose-mid)" stroke="#fda4af" stroke-width="0.65"/>
    <!-- Front Cupped Center Petal -->
    <path d="M 26 24 C 24 33, 29 38.5, 34 38.5 C 39 38.5, 44 33, 42 24 C 39 28, 29 28, 26 24 Z" fill="url(#${p}-rose-outer)" stroke="#fecdd3" stroke-width="0.7"/>
    <!-- Inner Bud Spiral Heart -->
    <ellipse cx="34" cy="21" rx="7.2" ry="7.8" fill="url(#${p}-rose-core)" stroke="#fda4af" stroke-width="0.6"/>
    <path d="M 29.5 21 C 29.5 16.5, 38.5 16.5, 38.5 21 C 38.5 24.5, 31.5 25, 31.5 21.5 C 31.5 19, 36.2 19, 36.2 21.2" fill="none" stroke="#fff1f2" stroke-width="1.05" stroke-linecap="round" opacity="0.9"/>
    <!-- Specular Rose Petal Highlight -->
    <path d="M 21.5 24 C 22 20, 24.5 17, 27.5 15.8" fill="none" stroke="#fff3b0" stroke-width="0.85" stroke-linecap="round" opacity="0.75"/>
    <circle cx="33.5" cy="18.2" r="1.1" fill="#fff3b0" opacity="0.85"/>
  </g>
</svg>`;
}

/**
 * Generates a realistic 3D shaded Anjali Mudra (folded hands) in warm luminous ivory-gold tones
 * with embossed metallic-gold wrist cuffs, framed by realistic blooming crimson-and-pink 3D roses
 * and backed by a soft radiant golden sunburst halo with fine light rays.
 */
export function buildBandagiHandsRoseSvg(options?: {
  idPrefix?: string;
  flip?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
}): string {
  const p = sanitizeSvgIdPrefix(options?.idPrefix || 'bh');
  const flipTransform = options?.flip ? ' transform="translate(64,0) scale(-1,1)"' : '';
  const wAttr = options?.width !== undefined ? ` width="${options.width}"` : '';
  const hAttr = options?.height !== undefined ? ` height="${options.height}"` : '';
  const clsAttr = options?.className ? ` class="${options.className}"` : '';

  const rayLines = Array.from({ length: 12 }, (_, idx) => {
    const angleDeg = idx * 30 - 90;
    const rad = (angleDeg * Math.PI) / 180;
    const x1 = (32 + Math.cos(rad) * 11).toFixed(1);
    const y1 = (27 + Math.sin(rad) * 11).toFixed(1);
    const len = idx % 2 === 0 ? 27 : 22;
    const x2 = (32 + Math.cos(rad) * len).toFixed(1);
    const y2 = (27 + Math.sin(rad) * len).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f7d774" stroke-width="${idx % 2 === 0 ? '1.15' : '0.75'}" stroke-linecap="round" opacity="${idx % 2 === 0 ? '0.82' : '0.52'}"/>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"${wAttr}${hAttr}${clsAttr} aria-hidden="true" style="overflow:visible;display:inline-block;vertical-align:middle;">
  <defs>
    <radialGradient id="${p}-halo" cx="50%" cy="42%" r="50%">
      <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.95"/>
      <stop offset="40%" stop-color="#fde68a" stop-opacity="0.58"/>
      <stop offset="74%" stop-color="#d4af37" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#d4af37" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${p}-palm-l" x1="0%" y1="0%" x2="100%" y2="85%">
      <stop offset="0%" stop-color="#fffdf9"/>
      <stop offset="45%" stop-color="#fce9c5"/>
      <stop offset="82%" stop-color="#dfaf5c"/>
      <stop offset="100%" stop-color="#9e6d1c"/>
    </linearGradient>
    <linearGradient id="${p}-palm-r" x1="100%" y1="0%" x2="0%" y2="85%">
      <stop offset="0%" stop-color="#fff8e7"/>
      <stop offset="48%" stop-color="#f5d598"/>
      <stop offset="84%" stop-color="#ca9239"/>
      <stop offset="100%" stop-color="#8b5a10"/>
    </linearGradient>
    <linearGradient id="${p}-cuff" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff3b0"/>
      <stop offset="35%" stop-color="#f7d774"/>
      <stop offset="70%" stop-color="#d4af37"/>
      <stop offset="100%" stop-color="#8b6508"/>
    </linearGradient>
    <linearGradient id="${p}-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="55%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
    <radialGradient id="${p}-rose" cx="40%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#fecdd3"/>
      <stop offset="32%" stop-color="#f43f5e"/>
      <stop offset="70%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </radialGradient>
    <filter id="${p}-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1.4" stdDeviation="1.3" flood-color="#4a2c00" flood-opacity="0.48"/>
    </filter>
  </defs>
  <g${flipTransform} filter="url(#${p}-shadow)">
    <!-- Radiant Golden Sunburst Halo & Fine Light Rays -->
    <circle cx="32" cy="27" r="28" fill="url(#${p}-halo)"/>
    ${rayLines}
    <circle cx="32" cy="27" r="16.5" fill="none" stroke="#fff3b0" stroke-width="0.65" stroke-dasharray="2 2.5" opacity="0.7"/>

    <!-- Framing Golden-Rimmed Rose Leaves -->
    <path d="M 22 47 C 13 46, 7 39, 9 32 C 15 32, 21 38, 22 47 Z" fill="url(#${p}-leaf)" stroke="url(#${p}-cuff)" stroke-width="1"/>
    <path d="M 42 47 C 51 46, 57 39, 55 32 C 49 32, 43 38, 42 47 Z" fill="url(#${p}-leaf)" stroke="url(#${p}-cuff)" stroke-width="1"/>

    <!-- 3D Shaded Anjali Mudra Folded Hands (Left & Right Ivory-Gold Palms) -->
    <!-- Left Hand -->
    <path d="M 32 10.5 C 29.8 10.5, 28.4 13, 27.6 17.5 L 24 34 C 23.2 38, 24 42.5, 26.5 45 L 32 45 Z" fill="url(#${p}-palm-l)" stroke="#9e6d1c" stroke-width="0.85" stroke-linejoin="round"/>
    <!-- Right Hand -->
    <path d="M 32 10.5 C 34.2 10.5, 35.6 13, 36.4 17.5 L 40 34 C 40.8 38, 40 42.5, 37.5 45 L 32 45 Z" fill="url(#${p}-palm-r)" stroke="#8b5a10" stroke-width="0.85" stroke-linejoin="round"/>
    <!-- Outer Thumb Silhouettes & Finger Shading -->
    <path d="M 28.5 18 C 25.5 23, 22.8 29, 23 34 C 23.2 36.5, 25.2 37.5, 26.8 35.5" fill="url(#${p}-palm-l)" stroke="#b8862d" stroke-width="0.7"/>
    <path d="M 35.5 18 C 38.5 23, 41.2 29, 41 34 C 40.8 36.5, 38.8 37.5, 37.2 35.5" fill="url(#${p}-palm-r)" stroke="#a67c00" stroke-width="0.7"/>
    <!-- Center Prayer Seam Highlight & Finger Crease Lines -->
    <line x1="32" y1="11.2" x2="32" y2="44.5" stroke="#7c4d08" stroke-width="0.9"/>
    <path d="M 29.8 14.5 L 29.2 24 M 34.2 14.5 L 34.8 24" fill="none" stroke="#b8862d" stroke-width="0.55" opacity="0.65"/>
    <path d="M 29.5 17 C 28.5 23, 27.5 31, 27.5 37" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>

    <!-- Embossed Metallic-Gold Wrist Cuffs -->
    <rect x="24.5" y="44" width="15" height="6.2" rx="2.2" fill="url(#${p}-cuff)" stroke="#7c4d08" stroke-width="0.8"/>
    <line x1="25.5" y1="45.6" x2="38.5" y2="45.6" stroke="#fff3b0" stroke-width="0.8" opacity="0.9"/>
    <circle cx="28" cy="47.2" r="0.9" fill="#fff3b0"/>
    <circle cx="32" cy="47.2" r="1.1" fill="#fff3b0"/>
    <circle cx="36" cy="47.2" r="0.9" fill="#fff3b0"/>

    <!-- Realistic Blooming Crimson & Pink 3D Roses Flanking the Wrists -->
    <!-- Left Crimson Rose -->
    <g transform="translate(17.5, 47.5)">
      <circle cx="0" cy="0" r="6.8" fill="url(#${p}-rose)" stroke="#9f1239" stroke-width="0.6"/>
      <path d="M -5 1 C -5 -3.5, 4 -4.5, 5 0 C 5 4, -2 5.2, -3.8 1.5" fill="none" stroke="#fecdd3" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M -2.2 -0.5 C -2 -2.6, 2.5 -2.6, 2.5 0 C 2.5 2, -1 2.2, -1 0.5" fill="none" stroke="#fff1f2" stroke-width="0.85" stroke-linecap="round"/>
    </g>
    <!-- Right Crimson Rose -->
    <g transform="translate(46.5, 47.5)">
      <circle cx="0" cy="0" r="6.8" fill="url(#${p}-rose)" stroke="#9f1239" stroke-width="0.6"/>
      <path d="M 5 1 C 5 -3.5, -4 -4.5, -5 0 C -5 4, 2 5.2, 3.8 1.5" fill="none" stroke="#fecdd3" stroke-width="0.9" stroke-linecap="round"/>
      <path d="M 2.2 -0.5 C 2 -2.6, -2.5 -2.6, -2.5 0 C -2.5 2, 1 2.2, 1 0.5" fill="none" stroke="#fff1f2" stroke-width="0.85" stroke-linecap="round"/>
    </g>
    <!-- Central Lower Crimson Accent Rosebud -->
    <g transform="translate(32, 53.5)">
      <circle cx="0" cy="0" r="5.6" fill="url(#${p}-rose)" stroke="#d4af37" stroke-width="0.8"/>
      <path d="M -3 0.2 C -3 -2.5, 3 -2.5, 3 0.2 C 3 2.6, -1.2 2.8, -1.2 0.6" fill="none" stroke="#fff1f2" stroke-width="0.85" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;
}
