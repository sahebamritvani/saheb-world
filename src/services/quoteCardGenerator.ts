import { Sakhi, Language, SACRED_BRANDING } from '../types';
import { formatCoupletIntoTwoLines } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE } from './shareTemplate';
import { drawSatyanaamBannerOnCanvas, drawSahebBandagiFooterOnCanvas, preloadSacredCanvasEmblems } from '../utils/sacredCanvasEmblems';
import { drawProceduralWallpaper } from './sacredWallpaperCanvasArt';
export interface GeneratedCardResult {
blob: Blob;
objectUrl: string;
dataUrl?: string;
fileName: string;
width?: number;
height?: number;
}
export interface CardThemeItem {
id: string;
label: string;
bg: string;
text: string;
secondary?: string;
accent?: string;
imageSrc?: string;
}
export const CARD_THEMES: Record<string, CardThemeItem> = {
royal_bhojpatra: {
id: 'royal_bhojpatra',
label: 'शाही भोजपत्र (Royal Parchment)',
bg: '#FAF3E0',
text: '#2E1C0C',
secondary: '#78350F',
accent: '#B45309',
},
maghar_dham: {
id: 'maghar_dham',
label: 'शाही मरून व स्वर्ण (Imperial Maroon)',
bg: '#380910',
text: '#FFFBEB',
secondary: '#FDE68A',
accent: '#FACC15',
},
white_lotus_sanctuary: {
id: 'white_lotus_sanctuary',
label: 'शांत श्वेत कमल सरोवर (White Lotus)',
bg: '#072E2D',
text: '#ECFDF5',
secondary: '#A7F3D0',
accent: '#FDE047',
},
satlok_divya_dham: {
id: 'satlok_divya_dham',
label: 'सत्यलोक स्वर्ण प्रभात (Golden Dawn)',
bg: '#FEF3C7',
text: '#3B1A06',
secondary: '#92400E',
accent: '#B45309',
},
kabir_chaura_kashi: {
id: 'kabir_chaura_kashi',
label: 'पावन बलुआ पत्थर व कबीर धाम',
bg: '#2C1409',
text: '#FFFBEB',
secondary: '#FDE68A',
accent: '#F59E0B',
},
lahartara_pond: {
id: 'lahartara_pond',
label: 'लहरतारा पावन सरोवर',
bg: '#072E2D',
text: '#ECFDF5',
secondary: '#A7F3D0',
accent: '#FDE047',
},
saheb_app_icon: {
id: 'saheb_app_icon',
label: 'Saheb World स्वर्ण प्रतीक',
bg: '#380910',
text: '#FFFBEB',
secondary: '#FDE68A',
accent: '#FACC15',
},
royal: { id: 'royal', label: 'शाही पीताम्बरी', bg: '#FAF3E0', text: '#2E1C0C', secondary: '#78350F', accent: '#B45309' },
saffron: { id: 'saffron', label: 'केसरिया भक्ति', bg: '#FEF3C7', text: '#3B1A06', secondary: '#92400E', accent: '#B45309' },
emerald: { id: 'emerald', label: 'हरित शांति', bg: '#072E2D', text: '#ECFDF5', secondary: '#A7F3D0', accent: '#FDE047' },
oled: { id: 'oled', label: 'परम शांत (डार्क)', bg: '#380910', text: '#FFFBEB', secondary: '#FDE68A', accent: '#FACC15' },
};
export function triggerBlobDownload(objectUrl: string, fileName: string): void {
const link = document.createElement('a');
link.href = objectUrl;
link.download = fileName;
document.body.appendChild(link);
link.click();
document.body.removeChild(link);
}
export async function downloadOrShareImage(
result: GeneratedCardResult,
title: string,
text: string
): Promise<'shared' | 'downloaded'> {
if (navigator.share && navigator.canShare) {
try {
const file = new File([result.blob], result.fileName, { type: 'image/png' });
if (navigator.canShare({ files: [file] })) {
await navigator.share({
title,
text,
files: [file],
});
return 'shared';
}
} catch (e: any) {
if (e?.name === 'AbortError') return 'shared';
}
}
triggerBlobDownload(result.objectUrl, result.fileName);
return 'downloaded';
}
export async function generateQuoteCardCanvas(options: {
sakhi: Sakhi;
language: Language;
ratio?: 'square' | 'portrait' | 'story' | '1:1' | '9:16' | '16:9' | string;
design?: string;
customText?: string;
showBranding?: boolean;
}): Promise<{ blob: Blob; objectUrl: string; fileName: string; width: number; height: number }> {
const { sakhi, language, ratio = '1:1', design = 'royal_bhojpatra', customText, showBranding = true } = options;
await preloadSacredCanvasEmblems();
let width = 1080;
let height = 1080;
if (ratio === '9:16' || ratio === 'story') {
width = 1080;
height = 1920;
} else if (ratio === '16:9') {
width = 1920;
height = 1080;
} else if (ratio === 'portrait') {
width = 1080;
height = 1350;
}
const canvas = document.createElement('canvas');
canvas.width = width;
canvas.height = height;
const ctx = canvas.getContext('2d');
if (!ctx) {
throw new Error('Canvas 2D context not available');
}
ctx.direction = 'ltr';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const themeItem = CARD_THEMES[design] || CARD_THEMES.royal_bhojpatra || Object.values(CARD_THEMES) [0];
let imageRendered = false;
if (themeItem.imageSrc) {
try {
const img = new Image();
img.crossOrigin = 'anonymous';
await new Promise<void>((resolve) => {
img.onload = () => resolve();
img.onerror = () => resolve();
img.src = themeItem.imageSrc!;
});
if (img.complete && img.naturalWidth > 0) {
imageRendered = true;
const imgRatio = img.naturalWidth / img.naturalHeight;
const canvasRatio = width / height;
let dw = width;
let dh = height;
let dx = 0;
let dy = 0;
if (imgRatio > canvasRatio) {
dh = height;
dw = height * imgRatio;
dx = (width - dw) / 2;
} else {
dw = width;
dh = width / imgRatio;
dy = (height - dh) / 2;
}
ctx.drawImage(img, dx, dy, dw, dh);
ctx.fillStyle = 'rgba(12, 8, 5, 0.56)';
ctx.fillRect(0, 0, width, height);
}
} catch {}
}
if (!imageRendered) {
drawProceduralWallpaper(ctx, design, width, height);
}
const isLightBg =
!imageRendered &&
(design === 'royal_bhojpatra' ||
design === 'satlok_divya_dham' ||
design === 'royal' ||
design === 'saffron' ||
themeItem.bg.startsWith('#FA') ||
themeItem.bg.startsWith('#FF') ||
themeItem.bg.startsWith('#FE'));
const headerY = ratio === '9:16' ? 125 : 105;
drawSatyanaamBannerOnCanvas(ctx, width / 2, headerY, {
language,
color: themeItem.accent || '#D97706',
fontSize: ratio === '9:16' ? 38 : 34,
showFiligree: true,
maxWidth: width - 120,
});
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = 'bold 24px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
ctx.fillStyle = imageRendered ? '#FEF3C7' : themeItem.text;
ctx.fillText(
language === 'pb'
? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਾਖੀ'
: language === 'en'
? 'Satguru Kabir Saheb Sacred Sakhi'
: 'सतगुरु कबीर साहेब पावन साखी',
width / 2,
headerY + 46,
width - 160
);
ctx.fillStyle = themeItem.accent || '#D97706';
ctx.font = '20px serif';
ctx.fillText('✦ ─── ❖ ─── ✦', width / 2, headerY + 80, width - 160);
const cleanVerseSource = (customText || sakhi.text[language] || sakhi.text.hi)
.replace(/॥\s*(?:ਸਲੋਕ|सलोक|Salok)\s*(?:ਭਗਤ|भगत|Bhagat)\s*(?:ਕਬੀਰ|कबीर|Kabir)\s*(?:ਜੀਉ|जीउ|Jio)\s*(?:ਕੇ|के|Ke)\s*(?:ਸਮਾਪਤ|समाप्त|Samaapat)\s*॥/gi, '')
.replace(/ਸਮਾਪਤ|समाप्त/gi, '')
.trim();
const rawCoupletLines = cleanVerseSource.split('\n').map((l) => l.trim()).filter(Boolean);
const [l1, l2] = formatCoupletIntoTwoLines(cleanVerseSource, language);
const seedLines = rawCoupletLines.length > 2 ? rawCoupletLines : [l1, l2].filter(Boolean);
const maxVerseWidth = width - 160;
let verseFontSize = ratio === '9:16' ? 46 : 40;
const wrapParagraph = (txt: string, maxW: number): string[] => {
  if (ctx.measureText(txt).width <= maxW) return [txt];
  const words = txt.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      out.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) out.push(cur);
  return out;
};
ctx.font = 'bold italic ' + verseFontSize + 'px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
for (const line of seedLines) {
  while (ctx.measureText(line).width > maxVerseWidth && verseFontSize > 24) {
    verseFontSize -= 1;
    ctx.font = 'bold italic ' + verseFontSize + 'px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
  }
}
const rawLines = seedLines.flatMap((line) => wrapParagraph(line, maxVerseWidth)).slice(0, ratio === '9:16' ? 6 : 4);
ctx.fillStyle = imageRendered ? '#FFFFFF' : themeItem.text;
if (imageRendered) {
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 10;
}
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const verseLineHeight = verseFontSize * 1.48;
let currentY = ratio === '9:16' ? height * 0.30 : height * 0.31;
rawLines.forEach((line) => {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line.trim(), width / 2, currentY, maxVerseWidth);
  currentY += verseLineHeight;
});
ctx.shadowBlur = 0;
const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = 'bold 26px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
ctx.fillStyle = isLightBg ? '#7F1D1D' : (themeItem.accent || '#FDE047');
ctx.fillText(attributionText, width / 2, currentY + 14, maxVerseWidth);
currentY += 48;
const bhavarth = sakhi.bhavarth[language] || sakhi.bhavarth.hi;
if (bhavarth) {
  const boxW = width - 150;
  const boxX = 75;
  const footerLimit = height * 0.82;
  const maxAllowedBoxH = Math.max(140, footerLimit - currentY - 24);
  const titlePadding = 52;
  const bottomPadding = 24;
  const words = bhavarth.split(/\s+/).filter(Boolean);
  let bFontSize = ratio === '9:16' ? 26 : 22;
  let bLines: string[] = [];
  let bLineHeight = bFontSize * 1.55;
  while (bFontSize >= 14) {
    ctx.font = 'italic ' + bFontSize + 'px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
    bLines = [];
    let curLine = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = curLine ? curLine + ' ' + words[n] : words[n];
      if (ctx.measureText(testLine).width > boxW - 56) {
        if (curLine) bLines.push(curLine);
        curLine = words[n];
      } else {
        curLine = testLine;
      }
    }
    if (curLine) bLines.push(curLine);
    bLineHeight = bFontSize * 1.55;
    const neededH = titlePadding + bLines.length * bLineHeight + bottomPadding;
    if (neededH <= maxAllowedBoxH || bFontSize <= 14) {
      break;
    }
    bFontSize -= 1;
  }
  const dynamicBoxH = Math.min(maxAllowedBoxH, titlePadding + bLines.length * bLineHeight + bottomPadding);
  const boxY = Math.min(footerLimit - dynamicBoxH, Math.max(currentY + 20, ratio === '9:16' ? height * 0.48 : height * 0.52));
  ctx.fillStyle = imageRendered
    ? 'rgba(12, 10, 8, 0.82)'
    : isLightBg
    ? 'rgba(255, 253, 247, 0.90)'
    : 'rgba(15, 6, 8, 0.65)';
  ctx.strokeStyle = themeItem.accent || '#D97706';
  ctx.lineWidth = 2;
  if (typeof (ctx as any).roundRect === 'function') {
    ctx.beginPath();
    (ctx as any).roundRect(boxX, boxY, boxW, dynamicBoxH, 16);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillRect(boxX, boxY, boxW, dynamicBoxH);
    ctx.strokeRect(boxX, boxY, boxW, dynamicBoxH);
  }
  const bhavarthLabel =
    language === 'pb' ? 'ਭਾਵਾਰਥ:' : language === 'en' ? 'Essence:' : 'भावार्थ:';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = themeItem.accent || '#D97706';
  ctx.font = 'bold 22px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
  ctx.fillText('।। ' + bhavarthLabel + ' ।।', width / 2, boxY + 36, boxW - 48);
  ctx.font = 'italic ' + bFontSize + 'px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
  ctx.fillStyle = imageRendered ? '#FEF08A' : themeItem.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let bY = boxY + titlePadding + 14;
  bLines.forEach((bl) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bl.trim(), width / 2, bY, boxW - 48);
    bY += bLineHeight;
  });
}
if (showBranding) {
  const footerL1 =
    language === 'pb'
      ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ (Saheb World)'
      : language === 'en'
      ? 'Courtesy: Saheb World'
      : 'सौजन्य: साहेब वर्ल्ड (Saheb World)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = themeItem.accent || '#D97706';
  ctx.font = 'bold 22px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
  ctx.fillText(footerL1, width / 2, height - (ratio === '9:16' ? 115 : 95), width - 160);
}
drawSahebBandagiFooterOnCanvas(ctx, width / 2, height - (ratio === '9:16' ? 64 : 52), {
  language,
  color: imageRendered ? '#FFFFFF' : themeItem.text,
  fontSize: ratio === '9:16' ? 28 : 24,
  showLotusHands: true,
  maxWidth: width - 120,
});
return new Promise((resolve, reject) => {
canvas.toBlob(
(blob) => {
if (!blob) {
reject(new Error('Failed to generate image blob'));
return;
}
const objectUrl = URL.createObjectURL(blob);
const fileName = 'SahebWorld_Sakhi_' + sakhi.number + '_' + language + '.png';
resolve({
blob,
objectUrl,
fileName,
width,
height,
});
},
'image/png',
1.0
);
});
  }
