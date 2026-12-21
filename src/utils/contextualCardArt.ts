import { Language } from '../types';
import { drawGoldenRoseFiligreeOnCanvas } from './sacredCanvasEmblems';

export type ContextualSceneId =
  | 'ocean-waves'
  | 'spiritual-flame'
  | 'blooming-lotus'
  | 'cosmic-sky'
  | 'serene-lake-tree'
  | 'temple-mandala';

export type ContextualSceneSelection = 'auto' | ContextualSceneId;

export type CardBorderStyle =
  | 'royal-double-gold'
  | 'ornate-lotus-corner'
  | 'sacred-arch'
  | 'minimal-classic'
  | 'no-border';

export type CardStickerIconId =
  | 'golden-rose'
  | 'sacred-lotus'
  | 'eternal-diya'
  | 'celestial-chakra'
  | 'none';

export interface ContextualSceneMeta {
  id: ContextualSceneId;
  name: Record<Language, string>;
  borderColor: string;
  innerBorderColor: string;
  accentColor: string;
  textColor: string;
  mutedColor: string;
}

export const CONTEXTUAL_SCENES: Record<ContextualSceneId, ContextualSceneMeta> = {
  'ocean-waves': {
    id: 'ocean-waves',
    name: {
      hi: 'सागर तरंग व मुक्ता बूँदें',
      pb: 'ਸਾਗਰ ਲਹਿਰਾਂ ਤੇ ਮੋਤੀ ਬੂੰਦਾਂ',
      en: 'Serene Ocean Waves & Pearls',
    },
    borderColor: '#FDE68A',
    innerBorderColor: 'rgba(253, 230, 138, 0.42)',
    accentColor: '#FDE047',
    textColor: '#F8FAFC',
    mutedColor: '#E0F2FE',
  },
  'spiritual-flame': {
    id: 'spiritual-flame',
    name: {
      hi: 'अखंड ज्योति व स्वर्ण रश्मि',
      pb: 'ਅਖੰਡ ਜੋਤ ਤੇ ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ',
      en: 'Radiant Flame & Golden Rays',
    },
    borderColor: '#FBBF24',
    innerBorderColor: 'rgba(251, 191, 36, 0.45)',
    accentColor: '#FDE047',
    textColor: '#FFFBEB',
    mutedColor: '#FEF3C7',
  },
  'blooming-lotus': {
    id: 'blooming-lotus',
    name: {
      hi: 'प्रफुल्लित कमल व पावन दल',
      pb: 'ਖਿੜਿਆ ਕਮਲ ਤੇ ਪਾਵਨ ਦਲ',
      en: 'Blooming Lotus & Sacred Petals',
    },
    borderColor: '#FDE68A',
    innerBorderColor: 'rgba(253, 230, 138, 0.4)',
    accentColor: '#FDE047',
    textColor: '#FFFDF7',
    mutedColor: '#FCE7F3',
  },
  'cosmic-sky': {
    id: 'cosmic-sky',
    name: {
      hi: 'नक्षत्र गगन व स्वर्ण अरुणोदय',
      pb: 'ਨਛੱਤਰ ਗਗਨ ਤੇ ਸੁਨਹਿਰੀ ਸਵੇਰ',
      en: 'Starry Cosmic Sky & Sunrise',
    },
    borderColor: '#FDE047',
    innerBorderColor: 'rgba(253, 224, 71, 0.4)',
    accentColor: '#FDE047',
    textColor: '#F8FAFC',
    mutedColor: '#FEF08A',
  },
  'serene-lake-tree': {
    id: 'serene-lake-tree',
    name: {
      hi: 'मानसरोवर एवं पावन तरुवर',
      pb: 'ਮਾਨਸਰੋਵਰ ਤੇ ਪਾਵਨ ਰੁੱਖ',
      en: 'Serene Lake & Sacred Tree',
    },
    borderColor: '#FDE68A',
    innerBorderColor: 'rgba(253, 230, 138, 0.42)',
    accentColor: '#FDE047',
    textColor: '#FFFDF7',
    mutedColor: '#D1FAE5',
  },
  'temple-mandala': {
    id: 'temple-mandala',
    name: {
      hi: 'दिव्य मंदिर मेहराब व कमल मंडल',
      pb: 'ਦਿਵਯ ਮੰਦਿਰ ਮਹਿਰਾਬ ਤੇ ਕਮਲ ਮੰਡਲ',
      en: 'Divine Temple Arches & Mandala',
    },
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.44)',
    accentColor: '#FDE047',
    textColor: '#FFFDF7',
    mutedColor: '#FDE68A',
  },
};

export const BORDER_STYLES: Array<{
  id: CardBorderStyle;
  name: Record<Language, string>;
}> = [
  {
    id: 'royal-double-gold',
    name: {
      hi: 'शाही दोहरा स्वर्ण फ्रेम',
      pb: 'ਸ਼ਾਹੀ ਦੋਹਰਾ ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ',
      en: 'Royal Double Gold Frame',
    },
  },
  {
    id: 'ornate-lotus-corner',
    name: {
      hi: 'अलंकारिक कमल कोना बॉर्डर',
      pb: 'ਸਜਾਵਟੀ ਕਮਲ ਕੋਨਾ ਬਾਰਡਰ',
      en: 'Ornate Lotus Corner Border',
    },
  },
  {
    id: 'sacred-arch',
    name: {
      hi: 'पावन मंदिर मेहराब फ्रेम',
      pb: 'ਪਾਵਨ ਮੰਦਿਰ ਮਹਿਰਾਬ ਫ੍ਰੇਮ',
      en: 'Sacred Arch Frame',
    },
  },
  {
    id: 'minimal-classic',
    name: {
      hi: 'सरल पारंपरिक बॉर्डर',
      pb: 'ਸਾਦਾ ਪਰੰਪਰਾਗਤ ਬਾਰਡਰ',
      en: 'Minimalist Classic Border',
    },
  },
  {
    id: 'no-border',
    name: {
      hi: 'बॉर्डर रहित (पूर्ण दृश्य)',
      pb: 'ਬਾਰਡਰ ਰਹਿਤ (ਪੂਰਾ ਦ੍ਰਿਸ਼)',
      en: 'No Border',
    },
  },
];

export const STICKER_ICONS: Array<{
  id: CardStickerIconId;
  name: Record<Language, string>;
}> = [
  {
    id: 'golden-rose',
    name: {
      hi: 'स्वर्ण गुलाब',
      pb: 'ਸੁਨਹਿਰੀ ਗੁਲਾਬ',
      en: 'Golden Rose',
    },
  },
  {
    id: 'sacred-lotus',
    name: {
      hi: 'पावन कमल',
      pb: 'ਪਾਵਨ ਕਮਲ',
      en: 'Sacred Lotus',
    },
  },
  {
    id: 'eternal-diya',
    name: {
      hi: 'अखंड दीप',
      pb: 'ਅਖੰਡ ਦੀਵਾ',
      en: 'Eternal Diya',
    },
  },
  {
    id: 'celestial-chakra',
    name: {
      hi: 'सूर्य मंडल',
      pb: 'ਸੂਰਜ ਮੰਡਲ',
      en: 'Radiant Mandala',
    },
  },
  {
    id: 'none',
    name: {
      hi: 'कोई नहीं',
      pb: 'ਕੋਈ ਨਹੀਂ',
      en: 'None',
    },
  },
];

export function detectContextualScene(text: string): ContextualSceneId {
  const src = (text || '').toLowerCase();
  if (/समुंद|सागर|जल|बूँद|बूंद|नीर|नदी|सरिता|समंद|लहर|ਦਰਿਆ|ਪਾਣੀ|ਸਮੁੰਦਰ|ਬੂੰਦ|ocean|sea\b|water|drop|river|wave/.test(src)) {
    return 'ocean-waves';
  }
  if (/दीपक|दीया|ज्योति|ज्योत|प्रकाश|बाती|तेल|रोशनी|उजियारा|ਦੀਵਾ|ਜੋਤ|ਪ੍ਰਕਾਸ਼|lamp|light|flame|diya|radiance|glow/.test(src)) {
    return 'spiritual-flame';
  }
  if (/कमल|पुष्प|फूल|बाग|बगीचा|गुलाब|पंखुड़ी|ਕਮਲ|ਫੁੱਲ|ਗੁਲਾਬ|lotus|flower|garden|rose|petal|bloom/.test(src)) {
    return 'blooming-lotus';
  }
  if (/गगन|आकाश|अम्बर|चाँद|चन्द्र|सूरज|सूर्य|तारा|नक्षत्र|ਗਗਨ|ਅੰਬਰ|ਚੰਦ|ਸੂਰਜ|ਤਾਰਾ|sky|moon|sun\b|star|cosmic|sunrise/.test(src)) {
    return 'cosmic-sky';
  }
  if (/हंस|पक्षी|तरवर|वृक्ष|डाल|फल|सरोवर|मानसरोवर|ਝੀਲ|ਪੰਛੀ|ਰੁੱਖ|ਹੰਸ|swan|bird|tree|branch|lake|forest/.test(src)) {
    return 'serene-lake-tree';
  }
  return 'temple-mandala';
}

export function drawContextualSceneOnCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  sceneId: ContextualSceneId
): void {
  ctx.save();
  ctx.clearRect(0, 0, size, size);

  if (sceneId === 'ocean-waves') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#0B1D3A');
    bg.addColorStop(0.45, '#123A63');
    bg.addColorStop(0.75, '#1A5276');
    bg.addColorStop(1, '#08182E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Golden sunset reflection halo above horizon
    const sunHalo = ctx.createRadialGradient(size * 0.5, size * 0.38, size * 0.02, size * 0.5, size * 0.38, size * 0.48);
    sunHalo.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
    sunHalo.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
    sunHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunHalo;
    ctx.fillRect(0, 0, size, size);

    // Soft rhythmic ocean waves across lower half
    const waveColors = [
      'rgba(186, 230, 253, 0.12)',
      'rgba(253, 230, 138, 0.14)',
      'rgba(125, 211, 252, 0.16)',
      'rgba(14, 116, 144, 0.28)',
    ];
    for (let w = 0; w < 4; w++) {
      const baseY = size * (0.68 + w * 0.075);
      ctx.beginPath();
      ctx.moveTo(0, size);
      ctx.lineTo(0, baseY);
      for (let x = 0; x <= size; x += size / 24) {
        const y = baseY + Math.sin((x / size) * Math.PI * 3 + w * 1.4) * (size * 0.022);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(size, size);
      ctx.closePath();
      ctx.fillStyle = waveColors[w];
      ctx.fill();
    }

    // Subtle pearl droplets rising from ocean
    const pearls = [
      [0.2, 0.62, 0.011],
      [0.32, 0.72, 0.016],
      [0.5, 0.56, 0.019],
      [0.68, 0.69, 0.015],
      [0.8, 0.59, 0.012],
      [0.42, 0.82, 0.013],
      [0.61, 0.8, 0.012],
    ];
    for (const [px, py, pr] of pearls) {
      const pg = ctx.createRadialGradient(
        size * px - size * pr * 0.3,
        size * py - size * pr * 0.3,
        1,
        size * px,
        size * py,
        size * pr
      );
      pg.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
      pg.addColorStop(0.55, 'rgba(253, 230, 138, 0.45)');
      pg.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(size * px, size * py, size * pr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sceneId === 'spiritual-flame') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#1B0B1E');
    bg.addColorStop(0.45, '#3E1424');
    bg.addColorStop(0.8, '#6B1D1D');
    bg.addColorStop(1, '#26080A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Radiant golden aura & rays from center
    const cx = size * 0.5;
    const cy = size * 0.46;
    const rays = 24;
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < rays; i++) {
      ctx.rotate((Math.PI * 2) / rays);
      const rayGrad = ctx.createLinearGradient(0, 0, size * 0.55, 0);
      rayGrad.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
      rayGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(size * 0.56, -size * 0.032);
      ctx.lineTo(size * 0.56, size * 0.032);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const aura = ctx.createRadialGradient(cx, cy, size * 0.01, cx, cy, size * 0.48);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
    aura.addColorStop(0.35, 'rgba(245, 158, 11, 0.18)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, size, size);

    // Stylized subtle spiritual flame motif near lower-middle background
    const fy = size * 0.78;
    ctx.save();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath();
    ctx.moveTo(cx, fy - size * 0.14);
    ctx.bezierCurveTo(cx + size * 0.075, fy - size * 0.05, cx + size * 0.055, fy + size * 0.02, cx, fy + size * 0.02);
    ctx.bezierCurveTo(cx - size * 0.055, fy + size * 0.02, cx - size * 0.075, fy - size * 0.05, cx, fy - size * 0.14);
    ctx.fill();
    // Subtle diya bowl
    ctx.fillStyle = 'rgba(217, 119, 6, 0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, fy + size * 0.03, size * 0.085, size * 0.024, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  } else if (sceneId === 'blooming-lotus') {
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#3B0726');
    bg.addColorStop(0.5, '#6B123C');
    bg.addColorStop(1, '#2B091D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const glow = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.04, size * 0.5, size * 0.5, size * 0.52);
    glow.addColorStop(0, 'rgba(253, 230, 138, 0.22)');
    glow.addColorStop(0.5, 'rgba(244, 114, 182, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Serene water ripples at bottom
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.18)';
    ctx.lineWidth = Math.max(1.5, size * 0.0025);
    for (let r = 1; r <= 4; r++) {
      ctx.beginPath();
      ctx.ellipse(size * 0.5, size * 0.84, size * (0.14 + r * 0.08), size * (0.018 + r * 0.008), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Blooming lotus backdrop near bottom center
    const lx = size * 0.5;
    const ly = size * 0.83;
    const petalAngles = [-0.85, -0.5, -0.22, 0, 0.22, 0.5, 0.85];
    for (const ang of petalAngles) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = ang === 0 ? 'rgba(253, 230, 138, 0.26)' : 'rgba(251, 207, 232, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-size * 0.045, -size * 0.09, 0, -size * 0.17);
      ctx.quadraticCurveTo(size * 0.045, -size * 0.09, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  } else if (sceneId === 'cosmic-sky') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#070B24');
    bg.addColorStop(0.5, '#171C4A');
    bg.addColorStop(0.84, '#4C1D4B');
    bg.addColorStop(1, '#7C2D12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Golden sunrise horizon glow
    const horizon = ctx.createRadialGradient(size * 0.5, size * 0.88, size * 0.02, size * 0.5, size * 0.88, size * 0.56);
    horizon.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
    horizon.addColorStop(0.45, 'rgba(245, 158, 11, 0.18)');
    horizon.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, size, size);

    // Clean deterministic starfield
    for (let i = 0; i < 42; i++) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const sy = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1;
      if (sy > 0.72) continue;
      const radius = size * (0.0018 + (i % 3) * 0.0012);
      ctx.fillStyle = `rgba(254, 249, 195, ${0.35 + (i % 4) * 0.14})`;
      ctx.beginPath();
      ctx.arc(sx * size, sy * size, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Celestial golden orbit ring
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.16)';
    ctx.lineWidth = Math.max(1.5, size * 0.002);
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.48, size * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (sceneId === 'serene-lake-tree') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#092B2B');
    bg.addColorStop(0.48, '#0F4C4C');
    bg.addColorStop(0.74, '#134E4A');
    bg.addColorStop(1, '#042F2E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const sunGlow = ctx.createRadialGradient(size * 0.5, size * 0.44, size * 0.02, size * 0.5, size * 0.44, size * 0.48);
    sunGlow.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    sunGlow.addColorStop(0.55, 'rgba(52, 211, 153, 0.12)');
    sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, size, size);

    // Calm lake water bands at bottom
    const lakeGrad = ctx.createLinearGradient(0, size * 0.72, 0, size);
    lakeGrad.addColorStop(0, 'rgba(13, 148, 136, 0.36)');
    lakeGrad.addColorStop(1, 'rgba(4, 47, 46, 0.65)');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, size * 0.72, size, size * 0.28);

    ctx.strokeStyle = 'rgba(253, 230, 138, 0.16)';
    ctx.lineWidth = Math.max(1.5, size * 0.002);
    for (let r = 0; r < 5; r++) {
      const y = size * (0.76 + r * 0.045);
      ctx.beginPath();
      ctx.moveTo(size * (0.2 + r * 0.04), y);
      ctx.lineTo(size * (0.8 - r * 0.04), y);
      ctx.stroke();
    }

    // Subtle sacred tree canopy glow on side edge (pure geometric symmetry, zero stray artifacts)
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.18)';
    ctx.lineWidth = Math.max(2, size * 0.004);
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.72);
    ctx.quadraticCurveTo(size * 0.5, size * 0.62, size * 0.44, size * 0.56);
    ctx.moveTo(size * 0.5, size * 0.66);
    ctx.quadraticCurveTo(size * 0.52, size * 0.61, size * 0.57, size * 0.57);
    ctx.stroke();
  } else {
    // Default: divine temple arches & lotus mandala
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#2B0909');
    bg.addColorStop(0.5, '#591616');
    bg.addColorStop(1, '#310B0B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    const glow = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.03, size * 0.5, size * 0.5, size * 0.52);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    glow.addColorStop(0.5, 'rgba(217, 119, 6, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Subtle Lotus Mandala rings at center
    ctx.save();
    ctx.translate(size * 0.5, size * 0.5);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.16)';
    ctx.lineWidth = Math.max(1.5, size * 0.0022);
    for (const r of [0.16, 0.26, 0.36]) {
      ctx.beginPath();
      ctx.arc(0, 0, size * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      ctx.rotate((Math.PI * 2) / petals);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.14);
      ctx.quadraticCurveTo(size * 0.045, -size * 0.22, 0, -size * 0.31);
      ctx.quadraticCurveTo(-size * 0.045, -size * 0.22, 0, -size * 0.14);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle divine temple arch silhouette lines
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.2)';
    ctx.lineWidth = Math.max(2, size * 0.003);
    ctx.beginPath();
    ctx.moveTo(size * 0.16, size * 0.88);
    ctx.lineTo(size * 0.16, size * 0.35);
    ctx.quadraticCurveTo(size * 0.16, size * 0.18, size * 0.5, size * 0.11);
    ctx.quadraticCurveTo(size * 0.84, size * 0.18, size * 0.84, size * 0.35);
    ctx.lineTo(size * 0.84, size * 0.88);
    ctx.stroke();
  }

  // Gentle vignette so center typography always reads crystal clear
  const vignette = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.22, size * 0.5, size * 0.5, size * 0.72);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0.18)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.52)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size, size);

  ctx.restore();
}

export function drawBorderStyleOnCanvas(
  ctx: CanvasRenderingContext2D,
  size: number,
  borderStyle: CardBorderStyle,
  borderColor: string,
  innerBorderColor: string
): void {
  if (borderStyle === 'no-border') return;

  ctx.save();
  if (borderStyle === 'minimal-classic') {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 46, size - 92, size - 92);
    ctx.restore();
    return;
  }

  if (borderStyle === 'sacred-arch') {
    // Outer soft gold frame + upper temple arch
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(38, 38, size - 76, size - 76);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, size - 68);
    ctx.lineTo(74, 210);
    ctx.quadraticCurveTo(74, 88, size / 2, 62);
    ctx.quadraticCurveTo(size - 74, 88, size - 74, 210);
    ctx.lineTo(size - 74, size - 68);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = innerBorderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, size - 116, size - 116);
    ctx.restore();
    return;
  }

  if (borderStyle === 'ornate-lotus-corner') {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, size - 84, size - 84);
    ctx.strokeStyle = innerBorderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, size - 132, size - 132);

    const corners: Array<[number, number, number]> = [
      [66, 66, Math.PI * 0.25],
      [size - 66, 66, Math.PI * 0.75],
      [size - 66, size - 66, -Math.PI * 0.75],
      [66, size - 66, -Math.PI * 0.25],
    ];
    for (const [cx, cy, angle] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = borderColor;
      for (const pAng of [-0.48, 0, 0.48]) {
        ctx.save();
        ctx.rotate(pAng);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-9, 18, 0, 34);
        ctx.quadraticCurveTo(9, 18, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Default: royal-double-gold
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  ctx.strokeStyle = innerBorderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, size - 132, size - 132);

  const corners = [
    [66, 66],
    [size - 66, 66],
    [66, size - 66],
    [size - 66, size - 66],
  ];
  ctx.fillStyle = borderColor;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawStickerIconOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  stickerId: CardStickerIconId,
  accentColor: string,
  iconSize = 48
): void {
  if (stickerId === 'none') return;
  if (stickerId === 'golden-rose') {
    drawGoldenRoseFiligreeOnCanvas(ctx, cx, cy, { size: iconSize });
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);
  const r = iconSize * 0.48;

  if (stickerId === 'sacred-lotus') {
    const angles = [-0.85, -0.44, 0, 0.44, 0.85];
    for (const ang of angles) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = ang === 0 ? accentColor : 'rgba(253, 230, 138, 0.82)';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.55);
      ctx.quadraticCurveTo(-r * 0.34, -r * 0.1, 0, -r * 0.85);
      ctx.quadraticCurveTo(r * 0.34, -r * 0.1, 0, r * 0.55);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = accentColor;
    ctx.fillRect(-r * 0.6, r * 0.58, r * 1.2, r * 0.1);
  } else if (stickerId === 'eternal-diya') {
    // Flame
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.bezierCurveTo(r * 0.42, -r * 0.3, r * 0.32, r * 0.15, 0, r * 0.18);
    ctx.bezierCurveTo(-r * 0.32, r * 0.15, -r * 0.42, -r * 0.3, 0, -r * 0.9);
    ctx.fill();
    // Inner bright core
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.25, r * 0.12, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Diya bowl
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.32, r * 0.72, r * 0.28, 0, 0, Math.PI);
    ctx.fill();
  } else if (stickerId === 'celestial-chakra') {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 6);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68);
      ctx.lineTo(0, -r * 0.96);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}
