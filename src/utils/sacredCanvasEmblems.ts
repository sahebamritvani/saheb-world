import { Language } from '../types';

export function stripSacredEmojis(raw: string): string {
  return (raw || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getCleanSatyanaamText(language: Language = 'hi'): string {
  if (language === 'pb') return '॥ ਸਤਯਨਾਮ ॥';
  if (language === 'en') return '॥ Satyanaam ॥';
  return '॥ सत्यनाम ॥';
}

export function getCleanSahebBandagiText(language: Language = 'hi'): string {
  if (language === 'pb') return '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥';
  if (language === 'en') return '॥ Saheb Bandagi Saheb ॥';
  return '॥ साहेब बंदगी साहेब ॥';
}

export function drawGoldenRoseFiligreeOnCanvas(): void {}
export function drawBandagiLotusHandsOnCanvas(): void {}

function drawPillBadgeOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  badgeText: string,
  fontSize: number
): void {
  ctx.save();
  ctx.font = `bold ${fontSize}px "Noto Serif Devanagari", "Noto Sans Gurmukhi", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(badgeText);
  const padX = fontSize * 0.9;
  const boxW = metrics.width + padX * 2;
  const boxH = fontSize * 1.9;
  const x = centerX - boxW / 2;
  const top = y - boxH / 2;
  const r = boxH / 2;

  // यूनिवर्सल राउंडेड पिल शेप (100% TypeScript और Android APK कंपैटिबल)
  ctx.beginPath();
  ctx.moveTo(x + r, top);
  ctx.lineTo(x + boxW - r, top);
  ctx.quadraticCurveTo(x + boxW, top, x + boxW, top + r);
  ctx.lineTo(x + boxW, top + boxH - r);
  ctx.quadraticCurveTo(x + boxW, top + boxH, x + boxW - r, top + boxH);
  ctx.lineTo(x + r, top + boxH);
  ctx.quadraticCurveTo(x, top + boxH, x, top + boxH - r);
  ctx.lineTo(x, top + r);
  ctx.quadraticCurveTo(x, top, x + r, top);
  ctx.closePath();

  ctx.fillStyle = '#fdfbf4';
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, fontSize * 0.08);
  ctx.strokeStyle = '#d4af37';
  ctx.stroke();

  // बैज का टेक्स्ट
  ctx.fillStyle = '#8b6508';
  ctx.fillText(badgeText, centerX, y);
  ctx.restore();
}

export function drawSatyanaamBannerOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  rawTextOrOpts?: any,
  maybeOptions?: any
): void {
  let lang: Language = 'hi';
  let opts: any = {};

  if (typeof rawTextOrOpts === 'object' && rawTextOrOpts !== null) {
    opts = rawTextOrOpts;
    lang = opts.language || 'hi';
  } else {
    opts = maybeOptions || {};
    lang = opts.language || 'hi';
  }

  const cleanText = getCleanSatyanaamText(lang);
  const fontSize = opts.fontSize || 22;
  drawPillBadgeOnCanvas(ctx, centerX, y, `🌹 ${cleanText} 🌹`, fontSize);
}

export function drawSahebBandagiTextOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  rawTextOrOpts?: any,
  maybeOptions?: any
): void {
  let lang: Language = 'hi';
  let opts: any = {};

  if (typeof rawTextOrOpts === 'object' && rawTextOrOpts !== null) {
    opts = rawTextOrOpts;
    lang = opts.language || 'hi';
  } else {
    opts = maybeOptions || {};
    lang = opts.language || 'hi';
  }

  const cleanText = getCleanSahebBandagiText(lang);
  const fontSize = opts.fontSize || 20;
  drawPillBadgeOnCanvas(ctx, centerX, y, `🙏 ${cleanText} 🪷`, fontSize);
}

