import { Sakhi, Language } from '../types';
import { buildThemeOneLineBlessing } from './swadhyayElevenSteps';
import { formatCoupletIntoTwoLines } from '../utils/textSanitizer';
import { drawSatyanaamBannerOnCanvas, drawSahebBandagiFooterOnCanvas, preloadSacredCanvasEmblems } from '../utils/sacredCanvasEmblems';

export type CertificateAspectRatio = '9:16' | '16:9';

export interface GeneratedCertificate {
  dataUrl: string;
  blob: Blob;
  fileNamePdf: string;
  fileNamePng: string;
}

export interface CertificateRenderOptions {
  userName?: string;
  themeBlessing?: string;
  aspectRatio?: CertificateAspectRatio;
}

const HONORIFIC_PREFIXES = [
  'श्री/सुश्री',
  'ਸ਼੍ਰੀ/ਸੁਸ਼੍ਰੀ',
  'ਸ੍ਰੀ/ਸ੍ਰੀਮਤੀ',
  'shri/smt',
  'sri/smt',
  'श्रीमती',
  'सुश्री',
  'श्रीमान',
  'श्री',
  'साध्वी',
  'साधक',
  'साधु',
  'संत',
  'सन्त',
  'आचार्य',
  'महंत',
  'स्वामी',
  'भक्त',
  'गुरु',
  'भाई',
  'बहन',
  'माता',
  'डॉ',
  'पं',
  'प्रो',
  'ਸ੍ਰੀਮਤੀ',
  'ਸ਼੍ਰੀਮਤੀ',
  'ਸੁਸ੍ਰੀ',
  'ਸੁਸ਼੍ਰੀ',
  'ਸ੍ਰੀਮਾਨ',
  'ਸ੍ਰੀ',
  'ਸ਼੍ਰੀ',
  'ਸਾਧਵੀ',
  'ਸਾਧਕ',
  'ਸਾਧੂ',
  'ਸੰਤ',
  'ਭਗਤ',
  'ਭਾਈ',
  'ਬੀਬੀ',
  'ਮਾਤਾ',
  'ਸਰਦਾਰ',
  'ਡਾ',
  'shrimati',
  'sushri',
  'shree',
  'shri',
  'sri',
  'mrs',
  'ms',
  'mr',
  'miss',
  'smt',
  'sant',
  'sadhu',
  'sadhak',
  'sadhvi',
  'seeker',
  'devotee',
  'bhai',
  'sardar',
  'bibi',
  'mata',
  'swami',
  'acharya',
  'mahant',
  'dr',
  'prof',
];

/**
 * Preserves the user-entered seeker name completely untouched as typed.
 * Falls back to a respectful default only when empty.
 */
export function formatCertificateSeekerName(rawName: string | undefined, language: Language): string {
  const trimmed = (rawName || '').trim();
  if (!trimmed) {
    return language === 'pb'
      ? 'ਸ਼ਰਧਾਲੂ ਸਾਧਕ ਜੀ'
      : language === 'en'
      ? 'Devout Seeker Ji'
      : 'श्रद्धालु साधक जी';
  }
  return trimmed;
}

/**
 * Localizes Granth name strictly into the active language.
 */
export function localizeGranthaName(grantha: string | undefined, language: Language): string {
  const raw = (grantha || '').trim();
  const key = raw.toLowerCase();

  const map: Record<string, { hi: string; pb: string; en: string }> = {
    'kabir sagar': { hi: 'कबीर सागर', pb: 'ਕਬੀਰ ਸਾਗਰ', en: 'Kabir Sagar' },
    'sakhi sangrah': { hi: 'साखी संग्रह', pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ', en: 'Sakhi Sangrah' },
    'bijak': { hi: 'कबीर बीजक', pb: 'ਕਬੀਰ ਬੀਜਕ', en: 'Kabir Bijak' },
    'kabir bijak': { hi: 'कबीर बीजक', pb: 'ਕਬੀਰ ਬੀਜਕ', en: 'Kabir Bijak' },
    'beejak': { hi: 'कबीर बीजक', pb: 'ਕਬੀਰ ਬੀਜਕ', en: 'Kabir Bijak' },
    'anurag sagar': { hi: 'अनुराग सागर', pb: 'ਅਨੁਰਾਗ ਸਾਗਰ', en: 'Anurag Sagar' },
    'padavali': { hi: 'कबीर पदावली', pb: 'ਕਬੀਰ ਪਦਾਵਲੀ', en: 'Kabir Padavali' },
    'prabhat-sandhya': { hi: 'प्रभात-संध्या पाठ', pb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਪਾਠ', en: 'Prabhat-Sandhya Path' },
    'granthavali': { hi: 'कबीर ग्रंथावली', pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ', en: 'Kabir Granthavali' },
    'kabir granthavali': { hi: 'कबीर ग्रंथावली', pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ', en: 'Kabir Granthavali' },
    'shabdawali': { hi: 'कबीर शब्दावली', pb: 'ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ', en: 'Kabir Shabdawali' },
  };

  if (map[key]) {
    return map[key][language] || map[key].hi;
  }

  return raw || (language === 'pb' ? 'ਕਬੀਰ ਸਾਗਰ' : language === 'en' ? 'Kabir Sagar' : 'कबीर सागर');
}

/**
 * Formats the Granth & Category label cleanly.
 */
export function formatCertificateSourceLabel(sakhi: Sakhi, language: Language): string {
  const grantha = localizeGranthaName(sakhi.grantha, language);
  let category = (sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '').trim();

  if (language === 'en' && /No Wisdom Nor Salvation Without Guru\s*\(Guru Bina Ang\)/i.test(category)) {
    category = 'Sakhi Sangrah (Guru Bina Ang)';
  }

  if (language !== 'en') {
    category = category
      .replace(/\(\s*(?:Kabir Sagar|Bijak|Beejak|Sakhi Sangrah|Granthavali|Anurag Sagar)\s*\)/gi, '')
      .trim();
  }

  if (grantha && category && category.toLowerCase().includes(grantha.toLowerCase())) {
    return category;
  }

  if (grantha && category && grantha.toLowerCase() !== category.toLowerCase()) {
    return `${grantha} (${category})`;
  }
  return grantha || category;
}

/**
 * Cleans duplicate invocation/salutation and normalizes punctuation for the certificate verse box.
 */
export function formatCertificateSakhiDoha(rawVerse: string | undefined, language: Language): string {
  const input = (rawVerse || '').trim();
  if (!input) return '';

  const isInvocationLine = (line: string) => {
    const stripped = line
      .replace(/[🌹🌺✨🙏।॥|/\\\-–—•·\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return (
      stripped === 'सत्यनाम' ||
      stripped === 'सतनाम' ||
      stripped === 'ਸਤਯਨਾਮ' ||
      stripped === 'ਸਤਨਾਮ' ||
      stripped === 'ਸਤਿਨਾਮ' ||
      stripped === 'satyanaam' ||
      stripped === 'satyanam' ||
      stripped === 'satnaam' ||
      stripped === 'satnam'
    );
  };

  const isClosingSalutationLine = (line: string) => {
    const stripped = line
      .replace(/[🌹🌺✨🙏।॥|/\\\-–—•·\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return (
      stripped === 'साहेब बंदगी साहेब' ||
      stripped === 'साहेब बंदगी' ||
      stripped === 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ' ||
      stripped === 'ਸਾਹਿਬ ਬੰਦਗੀ ਸਾਹਿਬ' ||
      stripped === 'ਸਾਹੇਬ ਬੰਦਗੀ' ||
      stripped === 'ਸਾਹਿਬ ਬੰਦਗੀ' ||
      stripped === 'saheb bandagi saheb' ||
      stripped === 'saheb bandgi saheb' ||
      stripped === 'saheb bandagi' ||
      stripped === 'saheb bandgi'
    );
  };

  let lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !isInvocationLine(l) && !isClosingSalutationLine(l));

  lines = lines
    .map((line) =>
      line
        .replace(/^[🌹\s।॥|/]*(?:सत्यनाम|सतनाम|ਸਤਯਨਾਮ|ਸਤਨਾਮ|ਸਤਿਨਾਮ|Satyanaam|Satyanam|Satnaam)[🌹\s।॥|/]*/i, '')
        .replace(
          /[।\s।॥|/]*(?:साहेब\s*बंदगी(?:\s*साहेब)?|ਸਾਹੇਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹੇਬ)?|ਸਾਹਿਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹਿਬ)?|Saheb\s*Banda?gi(?:\s*Saheb)?)[🙏\s।॥|/\.]*$/gi,
          ''
        )
        .replace(/🙏+/g, '')
        .trim()
    )
    .filter(Boolean);

  if (lines.length === 1) {
    lines = formatCoupletIntoTwoLines(lines[0]).filter(Boolean);
  }

  if (language === 'en') {
    return lines
      .map((line) =>
        line
          .replace(/\s*\/\/+\s*$/g, '')
          .replace(/\s*\|\s*$/g, '')
          .replace(/\s+/g, ' ')
          .trim()
      )
      .filter(Boolean)
      .join('\n');
  }

  const normalized = lines
    .map((line) =>
      line
        .replace(/\s*\/\/+\s*/g, ' ॥ ')
        .replace(/([^\s])॥/g, '$1 ॥')
        .replace(/([^\s])।।/g, '$1 ॥')
        .replace(/।।/g, '॥')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean);

  if (normalized.length > 0) {
    const lastIdx = normalized.length - 1;
    let last = normalized[lastIdx];
    if (/।\s*$/.test(last) && !/॥\s*$/.test(last)) {
      last = last.replace(/।\s*$/, ' ॥').trim();
    } else if (!/[।॥?!.]$/.test(last)) {
      last = `${last} ॥`;
    }
    normalized[lastIdx] = last;
  }

  return normalized.join('\n');
}

export function getCertificateTitle(language: Language): string {
  return language === 'pb'
    ? 'ਪਾਵਨ ਸਵਾਧਿਆਇ ਅਸੀਸ ਪੱਤਰ'
    : language === 'en'
    ? 'Sacred Swadhyay Blessing Certificate'
    : 'पावन स्वाध्याय आशीर्वाद पत्र';
}

export function getCertificateSubtitle(language: Language): string {
  return language === 'pb'
    ? 'ਸ਼੍ਰੀ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਵਾਧਿਆਇ ਪੀਠ — ਸਾਹੇਬ ਵਰਲਡ'
    : language === 'en'
    ? 'Shri Bandichhod Satguru Kabir Saheb Swadhyay Peeth — Saheb World'
    : 'श्री बंदीछोड़ सतगुरु कबीर साहेब स्वाध्याय पीठ — साहेब वर्ल्ड';
}

export const SACRED_BLESSING_DOHA: Record<Language, string> = {
  hi: 'पूरन भये मनोरथा, सतगुरु दई लखाय ।\nकहैं कबीर सो हंस जन, अमरलोक में जाय ॥',
  pb: 'ਪੂਰਨ ਭਏ ਮਨੋਰਥਾ, ਸਤਗੁਰੂ ਦਈ ਲਖਾਇ ।\nਕਹੈਂ ਕਬੀਰ ਸੋ ਹੰਸ ਜਨ, ਅਮਰਲੋਕ ਮੇਂ ਜਾਇ ॥',
  en: 'Pooran bhaye manoratha, Satguru dayi lakhaye |\nKahein Kabir so hans jan, Amarlok mein jaye ||',
};

export const CERTIFICATE_TEXTS = {
  satyanaam: {
    hi: '॥ सत्यनाम ॥',
    pb: '॥ ਸਤਯਨਾਮ ॥',
    en: '॥ Satyanaam ॥',
  },
  preamble: {
    hi: 'सप्रेम प्रमाणित किया जाता है कि परम श्रद्धालु हंस जन:',
    pb: 'ਸਪ੍ਰੇਮ ਪ੍ਰਮਾਣਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਪਰਮ ਸ਼ਰਧਾਲੂ ਹੰਸ ਜਨ:',
    en: 'It is lovingly certified that devout seeker:',
  },
  defaultSeeker: {
    hi: 'श्रद्धालु साधक जी',
    pb: 'ਸ਼ਰਧਾਲੂ ਸਾਧਕ ਜੀ',
    en: 'Devout Seeker Ji',
  },
  completion: {
    hi: 'ने सतगुरु कबीर साहेब के पावन ११-चरणीय स्वाध्याय एवं अंतःकरण सत्संग को पूर्ण श्रद्धा, एकाग्रता एवं सत्य-संकल्प के साथ संपन्न किया है।',
    pb: 'ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ੧੧-ਚਰਣੀ ਸਵਾਧਿਆਇ ਅਤੇ ਅੰਤਹਕਰਣ ਸਤਿਸੰਗ ਨੂੰ ਪੂਰਨ ਸ਼ਰਧਾ, ਇਕਾਗਰਤਾ ਤੇ ਸਤਿ-ਸੰਕਲਪ ਨਾਲ ਸੰਪੰਨ ਕੀਤਾ ਹੈ।',
    en: "has successfully completed Satguru Kabir Saheb's sacred 11-step Swadhyay and inner contemplation with pure devotion, focus, and divine commitment.",
  },
  blessingHeading: {
    hi: '✦ पावन आशीर्वाद ✦',
    pb: '✦ ਪਾਵਨ ਅਸੀਸ ✦',
    en: '✦ Sacred Blessing ✦',
  },
  sakhiSutraHeading: {
    hi: '✦ साखी सूत्र ✦',
    pb: '✦ ਸਾਖੀ ਸੂਤਰ ✦',
    en: '✦ Sakhi Sutra ✦',
  },
  verseBoxHeading: {
    hi: '✦ पावन आशीर्वाद ✦',
    pb: '✦ ਪਾਵਨ ਅਸੀਸ ✦',
    en: '✦ Sacred Blessing ✦',
  },
  closingSalutation: {
    hi: '।। साहेब बंदगी साहेब ।।',
    pb: '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।',
    en: '।। Saheb Bandagi Saheb ।।',
  },
  sealTop: {
    hi: 'सत्यनाम',
    pb: 'ਸਤਯਨਾਮ',
    en: 'Satyanaam',
  },
  sealBottom: {
    hi: 'साहेब वर्ल्ड',
    pb: 'ਸਾਹੇਬ ਵਰਲਡ',
    en: 'Saheb World',
  },
  sealCombined: {
    hi: 'सत्यनाम • साहेब वर्ल्ड',
    pb: 'ਸਤਯਨਾਮ • ਸਾਹੇਬ ਵਰਲਡ',
    en: 'Satyanaam • Saheb World',
  },
};

export function getCertificateFooterBrand(language: Language): string {
  return language === 'pb'
    ? 'ਸਾਹੇਬ ਵਰਲਡ • ਪਾਵਨ ਸਵਾਧਿਆਇ ਮੰਚ'
    : language === 'en'
    ? 'Saheb World • Sacred Swadhyay Sanctuary'
    : 'साहेब वर्ल्ड • पावन स्वाध्याय मंच';
}

const SWAROOP_IMAGE_PATHS = [
  '/images/saheb_world_logo_main.jpg',
  '/Saheb_World_icon.jpg',
  '/icon.png',
];

export async function loadLocalLogoAsBase64(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  for (const path of SWAROOP_IMAGE_PATHS) {
    try {
      const response = await fetch(path, { cache: 'force-cache' });
      if (!response.ok) continue;
      const blob = await response.blob();
      const base64 = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
      if (base64) return base64;
    } catch {
      // Try next local fallback path
    }
  }
  return null;
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timeout = setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      clearTimeout(timeout);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timeout);
      resolve(null);
    };
    img.src = src;
  });
}

export const CERTIFICATE_SEAL_URLS: Record<Language, string> = {
  pb: '/images/seal_01.jpg',
  hi: '/images/seal_02.jpg',
  en: '/images/seal_03.jpg',
};

const sealImageCache = new Map<Language, HTMLImageElement>();

export async function loadSwaroopImage(): Promise<HTMLImageElement | null> {
  const base64 = await loadLocalLogoAsBase64();
  if (base64) {
    const img = await loadImageSafe(base64);
    if (img) return img;
  }
  for (const path of SWAROOP_IMAGE_PATHS) {
    const img = await loadImageSafe(path);
    if (img) return img;
  }
  return null;
}

export async function loadOfficialSealImage(language: Language): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined') return null;
  const cached = sealImageCache.get(language);
  if (cached && cached.width > 0 && cached.height > 0) {
    return cached;
  }
  const sealUrl = CERTIFICATE_SEAL_URLS[language] || CERTIFICATE_SEAL_URLS.hi;
  try {
    const response = await fetch(sealUrl, { mode: 'cors', cache: 'force-cache' });
    if (response.ok) {
      const blob = await response.blob();
      const base64 = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
      if (base64) {
        const img = await loadImageSafe(base64);
        if (img && img.width > 0) {
          sealImageCache.set(language, img);
          return img;
        }
      }
    }
  } catch {
    // Fallback to crossOrigin image element load
  }

  const directImg = await loadImageSafe(sealUrl);
  if (directImg && directImg.width > 0) {
    sealImageCache.set(language, directImg);
    return directImg;
  }
  return null;
}

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawHorizontalOrnamentDivider(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  halfSpan: number
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.48)';
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  ctx.moveTo(centerX - halfSpan, y);
  ctx.lineTo(centerX - 30, y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX + 30, y);
  ctx.lineTo(centerX + halfSpan, y);
  ctx.stroke();

  // Left & Right tiny dots
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(centerX - halfSpan, y, 3.5, 0, Math.PI * 2);
  ctx.arc(centerX + halfSpan, y, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 24px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❖', centerX, y + 1);
  ctx.restore();
}

/**
 * Draws refined Traditional Golden Ornamental Corner Flourishes inside all four corners
 * (replaces rose emojis with royal filigree curves and gilded petals).
 */
export function drawGoldenCornerFlourishes(
  ctx: CanvasRenderingContext2D,
  innerLeft: number,
  innerTop: number,
  innerRight: number,
  innerBottom: number,
  scale = 1.35
) {
  const corners = [
    { x: innerLeft + 10, y: innerTop + 10, sx: 1, sy: 1 },
    { x: innerRight - 10, y: innerTop + 10, sx: -1, sy: 1 },
    { x: innerLeft + 10, y: innerBottom - 10, sx: 1, sy: -1 },
    { x: innerRight - 10, y: innerBottom - 10, sx: -1, sy: -1 },
  ];

  for (const c of corners) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.sx * scale, c.sy * scale);

    // Outer gilded L-curve
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 72);
    ctx.bezierCurveTo(4, 38, 10, 18, 24, 12);
    ctx.bezierCurveTo(38, 6, 56, 4, 72, 4);
    ctx.stroke();

    // Inner amber filigree curve
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(11, 66);
    ctx.bezierCurveTo(12, 42, 16, 26, 28, 19);
    ctx.bezierCurveTo(40, 12, 54, 11, 66, 11);
    ctx.stroke();

    // Paisley spiral scroll
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.bezierCurveTo(28, 16, 38, 22, 35, 32);
    ctx.bezierCurveTo(32, 39, 23, 39, 21, 32);
    ctx.bezierCurveTo(20, 27, 25, 24, 29, 26);
    ctx.stroke();

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.bezierCurveTo(16, 28, 22, 38, 32, 35);
    ctx.stroke();

    // Delicate petal arcs on arms
    ctx.beginPath();
    ctx.moveTo(44, 12);
    ctx.quadraticCurveTo(51, 20, 58, 12);
    ctx.moveTo(12, 44);
    ctx.quadraticCurveTo(20, 51, 12, 58);
    ctx.stroke();

    // Corner diamond jewel
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#6B1D1D';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(15, 9);
    ctx.lineTo(20, 15);
    ctx.lineTo(15, 21);
    ctx.lineTo(10, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Accent beads
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.arc(70, 11, 2.3, 0, Math.PI * 2);
    ctx.arc(11, 70, 2.3, 0, Math.PI * 2);
    ctx.arc(29, 27, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/**
 * Draws the official language-specific local golden seal inside a circular clipped badge,
 * falling back to the vector golden emblem only if the seal image failed to load.
 */
export function drawSacredGoldenSeal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  language: Language,
  serifFont: string,
  sealImg?: HTMLImageElement | null
) {
  ctx.save();

  if (sealImg && sealImg.width > 0 && sealImg.height > 0) {
    const aura = ctx.createRadialGradient(centerX, centerY, radius * 0.4, centerX, centerY, radius + 12);
    aura.addColorStop(0, 'rgba(217, 119, 6, 0.22)');
    aura.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 2, 0, Math.PI * 2);
    ctx.clip();

    const iw = sealImg.width;
    const ih = sealImg.height;
    const coverScale = Math.max((radius * 2) / iw, (radius * 2) / ih) * 1.03;
    const drawW = iw * coverScale;
    const drawH = ih * coverScale;
    ctx.drawImage(sealImg, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 1, 0, Math.PI * 2);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Subtle soft glow behind seal (fallback vector seal)
  const aura = ctx.createRadialGradient(centerX, centerY, radius * 0.4, centerX, centerY, radius + 16);
  aura.addColorStop(0, 'rgba(217, 119, 6, 0.25)');
  aura.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 16, 0, Math.PI * 2);
  ctx.fill();

  // 24 scalloped golden rays around outer perimeter
  const spikes = 24;
  ctx.fillStyle = '#D97706';
  for (let i = 0; i < spikes; i++) {
    const angle = (i * Math.PI * 2) / spikes;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -radius - 7);
    ctx.lineTo(5, -radius + 5);
    ctx.lineTo(-5, -radius + 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Outer golden disc
  const goldGrad = ctx.createRadialGradient(
    centerX - radius * 0.25,
    centerY - radius * 0.25,
    radius * 0.1,
    centerX,
    centerY,
    radius
  );
  goldGrad.addColorStop(0, '#FFFBEB');
  goldGrad.addColorStop(0.45, '#FDE68A');
  goldGrad.addColorStop(0.85, '#D97706');
  goldGrad.addColorStop(1, '#92400E');

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#92400E';
  ctx.stroke();

  // Inner ivory-gold crest medallion
  const innerR = radius * 0.82;
  const innerGrad = ctx.createRadialGradient(centerX, centerY - 6, 4, centerX, centerY, innerR);
  innerGrad.addColorStop(0, '#FFFDF7');
  innerGrad.addColorStop(1, '#FEF3C7');
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerR, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#6B1D1D';
  ctx.stroke();

  // Dashed inner gold ring
  ctx.save();
  ctx.setLineDash([4, 3.5]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerR * 0.87, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#D97706';
  ctx.stroke();
  ctx.restore();

  // Top star crest
  ctx.fillStyle = '#B45309';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(radius * 0.19)}px serif`;
  ctx.fillText('✦', centerX, centerY - radius * 0.48);

  // Seal top sacred word (सत्यनाम)
  ctx.fillStyle = '#6B1D1D';
  ctx.font = `bold ${Math.round(radius * 0.21)}px ${serifFont}`;
  ctx.fillText(CERTIFICATE_TEXTS.sealTop[language], centerX, centerY - radius * 0.16, innerR * 1.45);

  // Center golden separator dot
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.arc(centerX, centerY + radius * 0.06, Math.max(2, radius * 0.032), 0, Math.PI * 2);
  ctx.fill();

  // Seal bottom brand (साहेब वर्ल्ड)
  ctx.fillStyle = '#78350F';
  ctx.font = `bold ${Math.round(radius * 0.18)}px ${serifFont}`;
  ctx.fillText(CERTIFICATE_TEXTS.sealBottom[language], centerX, centerY + radius * 0.31, innerR * 1.48);

  ctx.restore();
}

export function drawSwaroopMedallion(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  swaroopImg: HTMLImageElement | null,
  serifFont: string,
  language: Language = 'hi'
) {
  ctx.save();

  const halo = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * 0.65,
    centerX,
    centerY,
    radius + 32
  );
  halo.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
  halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius + 32, 0, Math.PI * 2);
  ctx.fill();

  if (swaroopImg && swaroopImg.width > 0 && swaroopImg.height > 0) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 4, 0, Math.PI * 2);
    ctx.clip();

    const sw = swaroopImg.width;
    const sh = swaroopImg.height;
    ctx.drawImage(
      swaroopImg,
      0,
      0,
      sw,
      sh,
      centerX - radius,
      centerY - radius,
      radius * 2,
      radius * 2
    );
    ctx.restore();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#B45309';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 6, 0, Math.PI * 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#FCD34D';
    ctx.stroke();
  } else {
    const emblemGrad = ctx.createLinearGradient(
      centerX - radius,
      centerY - radius,
      centerX + radius,
      centerY + radius
    );
    emblemGrad.addColorStop(0, '#F59E0B');
    emblemGrad.addColorStop(1, '#B45309');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = emblemGrad;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#FCD34D';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(radius * 0.44)}px ${serifFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.sealTop[language], centerX, centerY);
  }

  ctx.restore();
}

export async function generateCertificateCanvas(
  sakhi: Sakhi,
  language: Language,
  options: CertificateRenderOptions = {}
): Promise<GeneratedCertificate> {
  if (typeof document === 'undefined') {
    throw new Error('Document is unavailable');
  }

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {}

  const [swaroopImg, sealImg] = await Promise.all([
    loadSwaroopImage(),
    loadOfficialSealImage(language),
    preloadSacredCanvasEmblems(),
  ]);
  const aspectRatio: CertificateAspectRatio = options.aspectRatio === '16:9' ? '16:9' : '9:16';
  const isLandscape = aspectRatio === '16:9';

  const width = isLandscape ? 1920 : 1080;
  const height = isLandscape ? 1080 : 1920;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const serifFont =
    '"Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
  const sansFont =
    '"Noto Sans Devanagari", "Noto Sans Gurmukhi", system-ui, sans-serif';

  // 1. Royal Ivory-Cream Parchment Background (#FFFDF7)
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, width, height);

  // Soft warm ambient glow
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    40,
    width / 2,
    height * 0.45,
    Math.max(width, height) * 0.55
  );
  glow.addColorStop(0, 'rgba(217, 119, 6, 0.08)');
  glow.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. Double Maroon (#6B1D1D) & Gold (#D97706) Border Frame
  const outerInset = isLandscape ? 32 : 36;
  const innerInset = isLandscape ? 48 : 54;

  ctx.strokeStyle = '#6B1D1D';
  ctx.lineWidth = isLandscape ? 10 : 11;
  drawRoundedRect(ctx, outerInset, outerInset, width - outerInset * 2, height - outerInset * 2, 24);
  ctx.stroke();

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, innerInset, innerInset, width - innerInset * 2, height - innerInset * 2, 16);
  ctx.stroke();

  // 3. Traditional Golden Ornamental Corner Flourishes (no emojis)
  drawGoldenCornerFlourishes(
    ctx,
    innerInset,
    innerInset,
    width - innerInset,
    height - innerInset,
    isLandscape ? 1.15 : 1.32
  );

  // Prepare dynamic text data
  const rawEnteredName = options.userName?.trim();
  const seekerDisplayName = rawEnteredName
    ? formatCertificateSeekerName(rawEnteredName, language)
    : CERTIFICATE_TEXTS.defaultSeeker[language];

  const localizedSource = formatCertificateSourceLabel(sakhi, language);
  const primaryDoha = SACRED_BLESSING_DOHA[language] || SACRED_BLESSING_DOHA.hi;
  const dohaLines = primaryDoha.split('\n').map((l) => l.trim()).filter(Boolean);

  const rawBlessing =
    (options.themeBlessing && options.themeBlessing.trim()) ||
    buildThemeOneLineBlessing(sakhi, language);
  const cleanBlessing = rawBlessing.replace(/^["“]|["”]$/g, '').trim();

  const activeSakhiDoha = formatCertificateSakhiDoha(
    sakhi.text[language] || sakhi.text.hi || '',
    language
  );
  const activeSakhiLines = activeSakhiDoha
    ? activeSakhiDoha.split('\n').map((l) => l.trim()).filter(Boolean)
    : [];
  const showDistinctSakhi =
    activeSakhiLines.length > 0 && activeSakhiLines.join('') !== dohaLines.join('');

  const formattedDate = new Intl.DateTimeFormat(
    language === 'pb' ? 'pa-IN' : language === 'en' ? 'en-US' : 'hi-IN',
    { day: 'numeric', month: 'long', year: 'numeric' }
  ).format(new Date());

  const dateLabel =
    language === 'pb'
      ? `ਤਿਥੀ : ${formattedDate}`
      : language === 'en'
      ? `Date: ${formattedDate}`
      : `दिनांक: ${formattedDate}`;

  if (isLandscape) {
    // =========================================================================
    // 16:9 WIDE LANDSCAPE ROYAL LAYOUT (1920 x 1080) — ZERO OVERLAP, ZERO GAPS
    // =========================================================================
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Top Center Sacred Invocation BEFORE emblem
    drawSatyanaamBannerOnCanvas(ctx, width / 2, 78, {
      language,
      color: '#B45309',
      fontSize: 27,
      showFiligree: true,
      maxWidth: width - 260,
    });

    const medallionRadius = 40;
    drawSwaroopMedallion(ctx, width / 2, 148, medallionRadius, swaroopImg, serifFont, language);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#6B1D1D';
    ctx.font = `bold 44px ${serifFont}`;
    ctx.fillText(getCertificateTitle(language), width / 2, 200);

    ctx.fillStyle = '#92400E';
    ctx.font = `italic 600 21px ${serifFont}`;
    ctx.fillText(getCertificateSubtitle(language), width / 2, 252);

    drawHorizontalOrnamentDivider(ctx, width / 2, 288, 420);

    // Seeker Recognition Section
    ctx.fillStyle = '#4A3018';
    ctx.font = `600 22px ${serifFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.preamble[language], width / 2, 310);

    // Auto-scale seeker name font if very long
    let nameFontSize = 48;
    ctx.font = `bold ${nameFontSize}px ${serifFont}`;
    while (ctx.measureText(seekerDisplayName).width > width - 320 && nameFontSize > 30) {
      nameFontSize -= 2;
      ctx.font = `bold ${nameFontSize}px ${serifFont}`;
    }
    ctx.fillStyle = '#6B1D1D';
    ctx.fillText(seekerDisplayName, width / 2, 342);

    ctx.fillStyle = '#38200B';
    ctx.font = `500 22px ${serifFont}`;
    const compLines = wrapTextLines(ctx, CERTIFICATE_TEXTS.completion[language], width - 360);
    let compY = 402;
    for (const line of compLines) {
      ctx.fillText(line, width / 2, compY);
      compY += 30;
    }

    if (localizedSource) {
      ctx.fillStyle = '#78350F';
      ctx.font = `bold 19px ${sansFont}`;
      ctx.fillText(localizedSource, width / 2, compY + 4);
      compY += 30;
    } else {
      compY += 6;
    }

    // Two Clearly Separated Golden Cards (1: पावन आशीर्वाद, 2: साखी सूत्र)
    const footerDividerY = 866;
    const totalSpanX = 110;
    const totalSpanW = width - totalSpanX * 2;
    const gapBetweenCards = 28;
    const cardW = (totalSpanW - gapBetweenCards) / 2;
    const cardsY = Math.max(compY + 10, 496);
    const cardsH = Math.max(240, footerDividerY - 22 - cardsY);

    // Card 1: ✦ पावन आशीर्वाद ✦ (Fixed Universal Blessing Doha)
    const card1X = totalSpanX;
    ctx.fillStyle = '#FEF9EE';
    drawRoundedRect(ctx, card1X, cardsY, cardW, cardsH, 20);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, card1X, cardsY, cardW, cardsH, 20);
    ctx.stroke();

    let dohaSize16 = 29;
    let dohaLineH16 = 44;
    ctx.font = `bold ${dohaSize16}px ${serifFont}`;
    let wrappedDoha16 = wrapTextLines(ctx, primaryDoha, cardW - 64);
    while (34 + 14 + wrappedDoha16.length * dohaLineH16 > cardsH - 32 && dohaSize16 > 20) {
      dohaSize16 -= 2;
      dohaLineH16 -= 3;
      ctx.font = `bold ${dohaSize16}px ${serifFont}`;
      wrappedDoha16 = wrapTextLines(ctx, primaryDoha, cardW - 64);
    }
    const card1InnerH = 34 + 14 + wrappedDoha16.length * dohaLineH16;
    let c1Y = cardsY + Math.max(20, (cardsH - card1InnerH) / 2);

    ctx.fillStyle = '#92400E';
    ctx.font = `bold 20px ${sansFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.blessingHeading[language], card1X + cardW / 2, c1Y, cardW - 48);
    c1Y += 44;

    ctx.fillStyle = '#6B1D1D';
    ctx.font = `bold ${dohaSize16}px ${serifFont}`;
    for (const line of wrappedDoha16) {
      ctx.fillText(line, card1X + cardW / 2, c1Y, cardW - 48);
      c1Y += dohaLineH16;
    }

    // Card 2: ✦ साखी सूत्र ✦ (Sakhi Verse + Dynamic Satguru Ki Kripa Blessing)
    const card2X = card1X + cardW + gapBetweenCards;
    ctx.fillStyle = '#FEF9EE';
    drawRoundedRect(ctx, card2X, cardsY, cardW, cardsH, 20);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, card2X, cardsY, cardW, cardsH, 20);
    ctx.stroke();

    let sakhiSize16 = 24;
    let sakhiLineH16 = 34;
    let blessingSize16 = 20;
    let blessingLineH16 = 28;

    ctx.font = `600 ${sakhiSize16}px ${serifFont}`;
    let wrappedSakhi16 = activeSakhiDoha
      ? wrapTextLines(ctx, activeSakhiDoha, cardW - 64).slice(0, 4)
      : [];

    ctx.font = `italic 600 ${blessingSize16}px ${serifFont}`;
    let wrappedBlessing16 = cleanBlessing
      ? wrapTextLines(ctx, `“${cleanBlessing}”`, cardW - 64).slice(0, 3)
      : [];

    const calcCard2InnerH = () => {
      let h = 34 + 12;
      if (wrappedSakhi16.length > 0) h += wrappedSakhi16.length * sakhiLineH16 + 14;
      if (wrappedBlessing16.length > 0) h += wrappedBlessing16.length * blessingLineH16;
      return h;
    };
    while (calcCard2InnerH() > cardsH - 32 && sakhiSize16 > 18) {
      sakhiSize16 -= 2;
      sakhiLineH16 = Math.max(24, sakhiLineH16 - 3);
      blessingSize16 = Math.max(16, blessingSize16 - 1);
      blessingLineH16 = Math.max(22, blessingLineH16 - 2);
      ctx.font = `600 ${sakhiSize16}px ${serifFont}`;
      wrappedSakhi16 = activeSakhiDoha
        ? wrapTextLines(ctx, activeSakhiDoha, cardW - 64).slice(0, 4)
        : [];
      ctx.font = `italic 600 ${blessingSize16}px ${serifFont}`;
      wrappedBlessing16 = cleanBlessing
        ? wrapTextLines(ctx, `“${cleanBlessing}”`, cardW - 64).slice(0, 3)
        : [];
    }

    const card2InnerH = calcCard2InnerH();
    let c2Y = cardsY + Math.max(18, (cardsH - card2InnerH) / 2);

    ctx.fillStyle = '#92400E';
    ctx.font = `bold 20px ${sansFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.sakhiSutraHeading[language], card2X + cardW / 2, c2Y, cardW - 48);
    c2Y += 38;

    if (wrappedSakhi16.length > 0) {
      ctx.fillStyle = '#6B1D1D';
      ctx.font = `bold ${sakhiSize16}px ${serifFont}`;
      for (const sLine of wrappedSakhi16) {
        ctx.fillText(sLine, card2X + cardW / 2, c2Y, cardW - 48);
        c2Y += sakhiLineH16;
      }
      c2Y += 10;
    }

    if (wrappedBlessing16.length > 0) {
      ctx.fillStyle = '#5C2410';
      ctx.font = `italic 600 ${blessingSize16}px ${serifFont}`;
      for (const bLine of wrappedBlessing16) {
        ctx.fillText(bLine, card2X + cardW / 2, c2Y, cardW - 48);
        c2Y += blessingLineH16;
      }
    }

    // Footer Divider + Balanced 3-Column Row with Center Sacred Golden Seal
    ctx.strokeStyle = 'rgba(107, 29, 29, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, footerDividerY);
    ctx.lineTo(width - 120, footerDividerY);
    ctx.stroke();

    const footerCenterY = 944;
    const sealR16 = 56;
    drawSacredGoldenSeal(ctx, width / 2, footerCenterY, sealR16, language, serifFont, sealImg);

    const maxSideW16 = width / 2 - (sealR16 + 28) - 120;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#78350F';
    ctx.font = `600 24px ${sansFont}`;
    ctx.fillText(dateLabel, 120, footerCenterY, maxSideW16);

    drawSahebBandagiFooterOnCanvas(ctx, width - 120 - maxSideW16 / 2, footerCenterY, {
      language,
      color: '#6B1D1D',
      fontSize: 22,
      showLotusHands: true,
      maxWidth: maxSideW16,
    });
  } else {
    // =========================================================================
    // 9:16 PORTRAIT ROYAL LAYOUT (1080 x 1920) — VERTICALLY BALANCED, NO OVERLAP
    // =========================================================================
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Top Center Sacred Invocation BEFORE emblem
    drawSatyanaamBannerOnCanvas(ctx, width / 2, 92, {
      language,
      color: '#B45309',
      fontSize: 32,
      showFiligree: true,
      maxWidth: width - 260,
    });

    const medallionRadius = 66;
    drawSwaroopMedallion(ctx, width / 2, 198, medallionRadius, swaroopImg, serifFont, language);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#6B1D1D';
    ctx.font = `bold 46px ${serifFont}`;
    const titleLines = wrapTextLines(ctx, getCertificateTitle(language), width - 190);
    let titleY = 286;
    for (const tLine of titleLines) {
      ctx.fillText(tLine, width / 2, titleY);
      titleY += 56;
    }

    ctx.fillStyle = '#92400E';
    ctx.font = `italic 600 24px ${serifFont}`;
    const subLines = wrapTextLines(ctx, getCertificateSubtitle(language), width - 180);
    let subY = titleY + 4;
    for (const sLine of subLines) {
      ctx.fillText(sLine, width / 2, subY);
      subY += 32;
    }

    const dividerY = subY + 22;
    drawHorizontalOrnamentDivider(ctx, width / 2, dividerY, 310);

    // Seeker Recognition Section
    const preambleY = dividerY + 32;
    ctx.fillStyle = '#4A3018';
    ctx.font = `600 28px ${serifFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.preamble[language], width / 2, preambleY);

    let nameFontSize = 52;
    ctx.font = `bold ${nameFontSize}px ${serifFont}`;
    while (ctx.measureText(seekerDisplayName).width > width - 190 && nameFontSize > 32) {
      nameFontSize -= 2;
      ctx.font = `bold ${nameFontSize}px ${serifFont}`;
    }
    const nameY = preambleY + 50;
    ctx.fillStyle = '#6B1D1D';
    ctx.fillText(seekerDisplayName, width / 2, nameY);

    ctx.fillStyle = '#38200B';
    ctx.font = `500 27px ${serifFont}`;
    const completionLines = wrapTextLines(ctx, CERTIFICATE_TEXTS.completion[language], width - 190);
    let compY = nameY + 72;
    for (const line of completionLines) {
      ctx.fillText(line, width / 2, compY);
      compY += 42;
    }

    if (localizedSource) {
      ctx.fillStyle = '#78350F';
      ctx.font = `bold 22px ${sansFont}`;
      const srcLines = wrapTextLines(ctx, localizedSource, width - 200);
      compY += 8;
      for (const sLine of srcLines) {
        ctx.fillText(sLine, width / 2, compY);
        compY += 30;
      }
    }

    // Two Separated Golden Cards Stacked Cleanly Between Body and Footer
    const footerDividerY = height - 285; // y = 1635
    const boxX = 88;
    const boxW = width - 176;
    const sectionTopY = compY + 24;
    const totalCardsH = Math.max(460, footerDividerY - 34 - sectionTopY);
    const cardGap = 22;

    // Box 1: ✦ पावन आशीर्वाद ✦ (Fixed Universal Doha)
    const dohaFontSize = 33;
    const dohaLineH = 48;
    ctx.font = `bold ${dohaFontSize}px ${serifFont}`;
    const wrappedDohaLines = wrapTextLines(ctx, primaryDoha, boxW - 88);
    const box1IdealH = 38 + 18 + wrappedDohaLines.length * dohaLineH + 44;
    const box1H = Math.min(Math.round(totalCardsH * 0.36), Math.max(185, box1IdealH));
    const box1Y = sectionTopY;

    ctx.fillStyle = '#FEF9EE';
    drawRoundedRect(ctx, boxX, box1Y, boxW, box1H, 22);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, boxX, box1Y, boxW, box1H, 22);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, boxX + 9, box1Y + 9, boxW - 18, box1H - 18, 16);
    ctx.stroke();

    const box1InnerH = 34 + 14 + wrappedDohaLines.length * dohaLineH;
    let b1Y = box1Y + Math.max(20, (box1H - box1InnerH) / 2);

    ctx.fillStyle = '#92400E';
    ctx.font = `bold 22px ${sansFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.blessingHeading[language], width / 2, b1Y);
    b1Y += 44;

    ctx.fillStyle = '#6B1D1D';
    ctx.font = `bold ${dohaFontSize}px ${serifFont}`;
    for (const line of wrappedDohaLines) {
      ctx.fillText(line, width / 2, b1Y);
      b1Y += dohaLineH;
    }

    // Box 2: ✦ साखी सूत्र ✦ (Sakhi-specific couplet + Satguru Ki Kripa blessing)
    const box2Y = box1Y + box1H + cardGap;
    const box2H = Math.max(220, footerDividerY - 34 - box2Y);

    ctx.fillStyle = '#FEF9EE';
    drawRoundedRect(ctx, boxX, box2Y, boxW, box2H, 22);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, boxX, box2Y, boxW, box2H, 22);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, boxX + 9, box2Y + 9, boxW - 18, box2H - 18, 16);
    ctx.stroke();

    let sakhiFontSize = 29;
    let sakhiLineH = 42;
    let blessingFontSize = 23;
    let blessingLineH = 34;

    const sakhiTextForBox = activeSakhiDoha || primaryDoha;
    ctx.font = `bold ${sakhiFontSize}px ${serifFont}`;
    let wrappedSakhiLines = showDistinctSakhi
      ? wrapTextLines(ctx, sakhiTextForBox, boxW - 88)
      : [];

    ctx.font = `italic 600 ${blessingFontSize}px ${serifFont}`;
    let wrappedBlessingLines = cleanBlessing
      ? wrapTextLines(ctx, `“${cleanBlessing}”`, boxW - 88)
      : [];

    // Shrink gracefully if a very long Sakhi would overflow Box 2
    const calcBox2InnerH = () => {
      let h = 40; // heading + gap
      if (wrappedSakhiLines.length > 0) {
        h += (wrappedSakhiLines.length - 1) * sakhiLineH + sakhiFontSize;
      }
      if (wrappedSakhiLines.length > 0 && wrappedBlessingLines.length > 0) {
        h += 24;
      }
      if (wrappedBlessingLines.length > 0) {
        h += (wrappedBlessingLines.length - 1) * blessingLineH + blessingFontSize;
      }
      return h;
    };
    while (calcBox2InnerH() > box2H - 36 && sakhiFontSize > 21) {
      sakhiFontSize -= 2;
      sakhiLineH -= 3;
      blessingFontSize = Math.max(18, blessingFontSize - 1);
      blessingLineH = Math.max(26, blessingLineH - 2);
      ctx.font = `bold ${sakhiFontSize}px ${serifFont}`;
      wrappedSakhiLines = showDistinctSakhi
        ? wrapTextLines(ctx, sakhiTextForBox, boxW - 88)
        : [];
      ctx.font = `italic 600 ${blessingFontSize}px ${serifFont}`;
      wrappedBlessingLines = cleanBlessing
        ? wrapTextLines(ctx, `“${cleanBlessing}”`, boxW - 88)
        : [];
    }

    const totalBox2InnerH = calcBox2InnerH();
    let b2Y = box2Y + Math.max(18, (box2H - totalBox2InnerH) / 2);

    ctx.fillStyle = '#92400E';
    ctx.font = `bold 22px ${sansFont}`;
    ctx.fillText(CERTIFICATE_TEXTS.sakhiSutraHeading[language], width / 2, b2Y);
    b2Y += 40;

    if (wrappedSakhiLines.length > 0) {
      ctx.fillStyle = '#6B1D1D';
      ctx.font = `bold ${sakhiFontSize}px ${serifFont}`;
      for (let i = 0; i < wrappedSakhiLines.length; i++) {
        ctx.fillText(wrappedSakhiLines[i], width / 2, b2Y);
        b2Y += i < wrappedSakhiLines.length - 1 ? sakhiLineH : sakhiFontSize;
      }
      if (wrappedBlessingLines.length > 0) {
        b2Y += 12;
        drawHorizontalOrnamentDivider(ctx, width / 2, b2Y, 120);
        b2Y += 12;
      }
    }

    if (wrappedBlessingLines.length > 0) {
      ctx.fillStyle = '#5C2410';
      ctx.font = `italic 600 ${blessingFontSize}px ${serifFont}`;
      for (const bLine of wrappedBlessingLines) {
        ctx.fillText(bLine, width / 2, b2Y);
        b2Y += blessingLineH;
      }
    }

    // --- Balanced 3-Column Footer with Sacred Golden Emblem / Seal ---
    ctx.strokeStyle = 'rgba(107, 29, 29, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, footerDividerY);
    ctx.lineTo(width - 92, footerDividerY);
    ctx.stroke();

    const footerRowY = height - 160; // y = 1760
    const sealR9 = 74;

    // Center Sacred Golden Seal
    drawSacredGoldenSeal(ctx, width / 2, footerRowY, sealR9, language, serifFont, sealImg);

    const maxSideColW = width / 2 - (sealR9 + 24) - 92; // ~354px clear space per side

    // Left Date
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#78350F';
    ctx.font = `600 20px ${sansFont}`;
    const dateParts = wrapTextLines(ctx, dateLabel, maxSideColW);
    if (dateParts.length === 1) {
      ctx.fillText(dateParts[0], 92, footerRowY, maxSideColW);
    } else {
      ctx.fillText(dateParts[0], 92, footerRowY - 13, maxSideColW);
      ctx.fillText(dateParts.slice(1).join(' '), 92, footerRowY + 13, maxSideColW);
    }

    // Right Closing Salutation with Royal Lotus Hands (clamped to side column width)
    drawSahebBandagiFooterOnCanvas(ctx, width - 92 - maxSideColW / 2, footerRowY, {
      language,
      color: '#6B1D1D',
      fontSize: 19,
      showLotusHands: true,
      maxWidth: maxSideColW,
    });
  }

  const dataUrl = canvas.toDataURL('image/png');
  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create certificate PNG blob'));
      },
      'image/png',
      1.0
    );
  });

  const ratioSuffix = isLandscape ? '16x9' : '9x16';
  return {
    dataUrl,
    blob,
    fileNamePdf: `Saheb_World_Sakhi_${sakhi.number}_Certificate_${ratioSuffix}.pdf`,
    fileNamePng: `Saheb_World_Sakhi_${sakhi.number}_Certificate_${ratioSuffix}.png`,
  };
}

function triggerAnchorDownload(href: string, fileName: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadCertificatePdf(
  sakhi: Sakhi,
  language: Language,
  options: CertificateRenderOptions = {}
): Promise<{ format: 'pdf' | 'png'; fileName: string; generated: GeneratedCertificate }> {
  const generated = await generateCertificateCanvas(sakhi, language, options);
  const isLandscape = options.aspectRatio === '16:9';

  try {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    pdf.addImage(generated.dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

    try {
      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      triggerAnchorDownload(blobUrl, generated.fileNamePdf);
      setTimeout(() => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {}
      }, 10000);
      return { format: 'pdf', fileName: generated.fileNamePdf, generated };
    } catch {
      pdf.save(generated.fileNamePdf);
      return { format: 'pdf', fileName: generated.fileNamePdf, generated };
    }
  } catch {
    const pngUrl = URL.createObjectURL(generated.blob);
    triggerAnchorDownload(pngUrl, generated.fileNamePng);
    setTimeout(() => {
      try {
        URL.revokeObjectURL(pngUrl);
      } catch {}
    }, 10000);
    return { format: 'png', fileName: generated.fileNamePng, generated };
  }
}

export async function printCertificateSafely(
  sakhi: Sakhi,
  language: Language,
  options: CertificateRenderOptions = {}
): Promise<'printed' | 'fallback'> {
  const generated = await generateCertificateCanvas(sakhi, language, options);
  const isLandscape = options.aspectRatio === '16:9';

  return new Promise((resolve) => {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.setAttribute('aria-hidden', 'true');

      const htmlDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${generated.fileNamePdf}</title>
  <style>
    @page { size: A4 ${isLandscape ? 'landscape' : 'portrait'}; margin: 6mm; }
    html, body { margin: 0; padding: 0; background: #ffffff; text-align: center; }
    img { max-width: 100%; max-height: 98vh; width: auto; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>
  <img id="cert-img" src="${generated.dataUrl}" alt="Swadhyay Certificate" />
</body>
</html>`;

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        setTimeout(() => {
          try {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          } catch {}
        }, 1500);
      };

      iframe.onload = () => {
        try {
          const win = iframe.contentWindow;
          if (!win) {
            cleanup();
            resolve('fallback');
            return;
          }
          win.focus();
          win.print();
          cleanup();
          resolve('printed');
        } catch {
          cleanup();
          try {
            window.print();
            resolve('printed');
          } catch {
            resolve('fallback');
          }
        }
      };

      iframe.srcdoc = htmlDoc;
      document.body.appendChild(iframe);

      setTimeout(() => {
        if (!cleaned) {
          cleanup();
          resolve('fallback');
        }
      }, 4000);
    } catch {
      try {
        window.print();
        resolve('printed');
      } catch {
        resolve('fallback');
      }
    }
  });
}
