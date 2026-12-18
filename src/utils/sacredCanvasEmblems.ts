import { Language } from '../types';

export function stripSacredEmojis(raw: string): string {
  return (raw || '')
    .replace(/[🌹🌸🌺🪷🙏✨]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getCleanSatyanaamText(language: Language = 'hi'): string {
  if (language === 'pb') return '॥ ਸਤਯਨਾਮ ॥';
  if (language === 'en') return '॥ Satyanaam ॥';
  return '॥ सत्यनाम ॥';
}

export function getCleanSahebBandagiText(language: Language = 'hi'): string {
  if (language === 'pb') return '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।';
  if (language === 'en') return '।। Saheb Bandagi Saheb ।।';
  return '।। साहेब बंदगी साहेब ।।';
}

export function drawGoldenRoseFiligreeOnCanvas(): void {}
export function drawBandagiLotusHandsOnCanvas(): void {}

export function drawSatyanaamBannerOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  rawTextOrOpts?: any,
  maybeOptions?: any
): void {
  let cleanText = '॥ सत्यनाम ॥';
  let options: any = {};

  if (typeof rawTextOrOpts === 'string') {
    cleanText = stripSacredEmojis(rawTextOrOpts) || '॥ सत्यनाम ॥';
    options = maybeOptions || {};
  } else if (rawTextOrOpts && typeof rawTextOrOpts === 'object') {
    const opts = rawTextOrOpts;
    const lang = opts.language || 'hi';
    cleanText = getCleanSatyanaamText(lang);
    options = {
      fillStyle: opts.color,
      font: opts.fontSize
        ? 'bold ' + opts.fontSize + 'px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif'
        : undefined,
      ...opts,
    };
  } else {
    options = maybeOptions || {};
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font =
    options?.font ||
    'bold 34px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';

  let textW = ctx.measureText(cleanText).width;
  if (options?.maxWidth && textW > options.maxWidth) {
    textW = Math.max(60, options.maxWidth);
  }

  if (options?.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = options?.fillStyle || '#D97706';
  ctx.fillText(cleanText, centerX, y, textW);
  ctx.restore();
}

export function drawSahebBandagiFooterOnCanvas(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  y: number,
  rawTextOrOpts?: any,
  maybeOptions?: any
): void {
  let cleanText = '।। साहेब बंदगी साहेब ।।';
  let options: any = {};

  if (typeof rawTextOrOpts === 'string') {
    cleanText = stripSacredEmojis(rawTextOrOpts) || '।। साहेब बंदगी साहेब ।।';
    options = maybeOptions || {};
  } else if (rawTextOrOpts && typeof rawTextOrOpts === 'object') {
    const opts = rawTextOrOpts;
    const lang = opts.language || 'hi';
    cleanText = getCleanSahebBandagiText(lang);
    options = {
      fillStyle: opts.color,
      font: opts.fontSize
        ? 'bold ' + opts.fontSize + 'px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif'
        : undefined,
      ...opts,
    };
  } else {
    options = maybeOptions || {};
  }

  const align = options?.align ?? 'center';

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font =
    options?.font ||
    'bold 26px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';

  let textW = ctx.measureText(cleanText).width;
  if (options?.maxWidth && textW > options.maxWidth) {
    textW = Math.max(40, options.maxWidth);
  }

  if (options?.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = options?.fillStyle || '#FFFFFF';
  ctx.textAlign = align === 'right' ? 'right' : 'center';
  ctx.fillText(cleanText, anchorX, y, textW);
  ctx.restore();
}
