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
    // Rich dark velvet canvas behind all text — zero rays or flame behind middle text zone
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#1B0B1E');
    bg.addColorStop(0.45, '#2E0E1C');
    bg.addColorStop(0.82, '#3D1014');
    bg.addColorStop(1, '#1A0507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle soft radiant aura strictly at the bottom medallion zone (below text)
    const cx = size * 0.5;
    const fy = size * 0.895;
    const aura = ctx.createRadialGradient(cx, fy - size * 0.02, size * 0.008, cx, fy, size * 0.16);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    aura.addColorStop(0.45, 'rgba(245, 158, 11, 0.14)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, fy, size * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Small sacred Diya & Flame emblem nested cleanly in lower medallion zone
    ctx.save();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.beginPath();
    ctx.moveTo(cx, fy - size * 0.068);
    ctx.bezierCurveTo(cx + size * 0.028, fy - size * 0.025, cx + size * 0.02, fy + size * 0.006, cx, fy + size * 0.006);
    ctx.bezierCurveTo(cx - size * 0.02, fy + size * 0.006, cx - size * 0.028, fy - size * 0.025, cx, fy - size * 0.068);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 251, 235, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, fy - size * 0.024, size * 0.008, size * 0.018, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(217, 119, 6, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx, fy + size * 0.012, size * 0.042, size * 0.012, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  } else if (sceneId === 'blooming-lotus') {
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#2B061D');
    bg.addColorStop(0.5, '#4A0D2B');
    bg.addColorStop(1, '#1F0515');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Gentle pure ambient glow near top-edge & bottom-edge only (pure dark velvet center)
    const lowerGlow = ctx.createRadialGradient(size * 0.5, size * 0.90, size * 0.01, size * 0.5, size * 0.90, size * 0.24);
    lowerGlow.addColorStop(0, 'rgba(253, 230, 138, 0.20)');
    lowerGlow.addColorStop(0.55, 'rgba(244, 114, 182, 0.10)');
    lowerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lowerGlow;
    ctx.fillRect(0, size * 0.68, size, size * 0.32);

    // Compact lotus emblem placed cleanly in lower margin zone (zero text overlap)
    const lx = size * 0.5;
    const ly = size * 0.915;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.20)';
    ctx.lineWidth = Math.max(1.2, size * 0.0018);
    ctx.beginPath();
    ctx.ellipse(lx, ly + size * 0.012, size * 0.11, size * 0.014, 0, 0, Math.PI * 2);
    ctx.stroke();

    const petalAngles = [-0.82, -0.46, -0.18, 0, 0.18, 0.46, 0.82];
    for (const ang of petalAngles) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = ang === 0 ? 'rgba(253, 230, 138, 0.36)' : 'rgba(251, 207, 232, 0.24)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-size * 0.022, -size * 0.042, 0, -size * 0.072);
      ctx.quadraticCurveTo(size * 0.022, -size * 0.042, 0, 0);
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

    // Golden sunrise horizon glow strictly at lower band
    const horizon = ctx.createRadialGradient(size * 0.5, size * 0.92, size * 0.02, size * 0.5, size * 0.92, size * 0.45);
    horizon.addColorStop(0, 'rgba(253, 224, 71, 0.32)');
    horizon.addColorStop(0.45, 'rgba(245, 158, 11, 0.14)');
    horizon.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, size * 0.58, size, size * 0.42);

    // Clean deterministic starfield along upper sky margin only
    for (let i = 0; i < 36; i++) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const sy = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1;
      if (sy > 0.24) continue;
      const radius = size * (0.0016 + (i % 3) * 0.001);
      ctx.fillStyle = `rgba(254, 249, 195, ${0.35 + (i % 4) * 0.14})`;
      ctx.beginPath();
      ctx.arc(sx * size, sy * size, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sceneId === 'serene-lake-tree') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#092B2B');
    bg.addColorStop(0.48, '#0D3F3F');
    bg.addColorStop(0.76, '#0E3B39');
    bg.addColorStop(1, '#042524');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Calm lake water bands strictly in bottom band
    const lakeGrad = ctx.createLinearGradient(0, size * 0.80, 0, size);
    lakeGrad.addColorStop(0, 'rgba(13, 148, 136, 0.24)');
    lakeGrad.addColorStop(1, 'rgba(4, 47, 46, 0.70)');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, size * 0.80, size, size * 0.20);

    ctx.strokeStyle = 'rgba(253, 230, 138, 0.16)';
    ctx.lineWidth = Math.max(1.5, size * 0.002);
    for (let r = 0; r < 3; r++) {
      const y = size * (0.86 + r * 0.036);
      ctx.beginPath();
      ctx.moveTo(size * (0.28 + r * 0.05), y);
      ctx.lineTo(size * (0.72 - r * 0.05), y);
      ctx.stroke();
    }
  } else {
    // Default: divine temple arch framing + upper crown Lotus Mandala medallion (ZERO symbol behind text!)
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#240707');
    bg.addColorStop(0.5, '#4A1212');
    bg.addColorStop(1, '#260808');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Compact Lotus Mandala strictly in the UPPER HEADER MEDALLION ZONE (never behind center text!)
    const mcx = size * 0.5;
    const mcy = size * 0.145;
    const mGlow = ctx.createRadialGradient(mcx, mcy, size * 0.008, mcx, mcy, size * 0.14);
    mGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
    mGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(mcx, mcy, size * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(mcx, mcy);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.24)';
    ctx.lineWidth = Math.max(1.2, size * 0.0016);
    for (const r of [0.032, 0.052, 0.072]) {
      ctx.beginPath();
      ctx.arc(0, 0, size * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      ctx.rotate((Math.PI * 2) / petals);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.032);
      ctx.quadraticCurveTo(size * 0.014, -size * 0.052, 0, -size * 0.072);
      ctx.quadraticCurveTo(-size * 0.014, -size * 0.052, 0, -size * 0.032);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle temple arch silhouette along outer frame edges only
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.14)';
    ctx.lineWidth = Math.max(1.6, size * 0.0022);
    ctx.beginPath();
    ctx.moveTo(size * 0.11, size * 0.89);
    ctx.lineTo(size * 0.11, size * 0.30);
    ctx.quadraticCurveTo(size * 0.11, size * 0.12, size * 0.5, size * 0.08);
    ctx.quadraticCurveTo(size * 0.89, size * 0.12, size * 0.89, size * 0.30);
    ctx.lineTo(size * 0.89, size * 0.89);
    ctx.stroke();
  }

  // Deep velvety vignette keeping the entire central text zone crystal clear & unobstructed
  const vignette = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.18, size * 0.5, size * 0.5, size * 0.74);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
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
    ctx.lineWidth = 6;
    ctx.strokeRect(38, 38, size - 76, size - 76);
    ctx.strokeStyle = innerBorderColor;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(58, 58, size - 116, size - 116);

    const corners: Array<[number, number, number]> = [
      [58, 58, Math.PI * 0.25],
      [size - 58, 58, Math.PI * 0.75],
      [size - 58, size - 58, -Math.PI * 0.75],
      [58, size - 58, -Math.PI * 0.25],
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

  // Default: royal-double-gold — ornate double-line golden corner filigree border
  const padOuter = Math.round(size * 0.032);
  const gap = Math.max(12, Math.round(size * 0.013));
  const padInner = padOuter + gap;
  const scrollLen = Math.max(44, Math.round(size * 0.06));

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(4, size * 0.0046);
  ctx.strokeRect(padOuter, padOuter, size - padOuter * 2, size - padOuter * 2);

  ctx.strokeStyle = innerBorderColor;
  ctx.lineWidth = Math.max(1.8, size * 0.002);
  ctx.strokeRect(padInner, padInner, size - padInner * 2, size - padInner * 2);

  const corners = [
    { cx: padInner, cy: padInner, sx: 1, sy: 1 },
    { cx: size - padInner, cy: padInner, sx: -1, sy: 1 },
    { cx: padInner, cy: size - padInner, sx: 1, sy: -1 },
    { cx: size - padInner, cy: size - padInner, sx: -1, sy: -1 },
  ];
  ctx.strokeStyle = borderColor;
  ctx.fillStyle = borderColor;
  ctx.lineWidth = Math.max(2, size * 0.0025);
  ctx.lineCap = 'round';
  for (const c of corners) {
    ctx.save();
    ctx.translate(c.cx, c.cy);
    ctx.scale(c.sx, c.sy);
    ctx.beginPath();
    ctx.moveTo(0, scrollLen);
    ctx.bezierCurveTo(scrollLen * 0.06, scrollLen * 0.34, scrollLen * 0.34, scrollLen * 0.06, scrollLen, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(scrollLen * 0.14, scrollLen * 0.14);
    ctx.bezierCurveTo(scrollLen * 0.42, scrollLen * 0.14, scrollLen * 0.52, scrollLen * 0.34, scrollLen * 0.4, scrollLen * 0.46);
    ctx.bezierCurveTo(scrollLen * 0.28, scrollLen * 0.56, scrollLen * 0.18, scrollLen * 0.44, scrollLen * 0.28, scrollLen * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(scrollLen * 0.12, scrollLen * 0.12, Math.max(3.5, size * 0.004), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-gap * 0.99, -gap * 0.99, Math.max(4, size * 0.0048), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
