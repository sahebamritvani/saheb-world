import { Language } from '../types';

let cachedRoseImg: HTMLImageElement | null = null;
let cachedBandagiImg: HTMLImageElement | null = null;

function preloadEmblemImages(): void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  if (!cachedRoseImg) {
    const rImg = new Image();
    rImg.crossOrigin = 'anonymous';
    rImg.onload = () => {
      if (rImg.naturalWidth > 0) cachedRoseImg = rImg;
    };
    rImg.src = '/images/satyanaam_rose_3d.jpg';
  }
  if (!cachedBandagiImg) {
    const bImg = new Image();
    bImg.crossOrigin = 'anonymous';
    bImg.onload = () => {
      if (bImg.naturalWidth > 0) cachedBandagiImg = bImg;
    };
    bImg.src = '/images/bandagi_lotus_3d.jpg';
  }
}

preloadEmblemImages();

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

function drawCircularClippedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  radius: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const minSide = Math.min(iw, ih);
  const sx = (iw - minSide) / 2;
  const sy = (ih - minSide) / 2;
  ctx.drawImage(img, sx, sy, minSide, minSide, -radius, -radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawGoldenRoseFiligreeOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  side: 'left' | 'right' = 'left'
): void {
  preloadEmblemImages();
  ctx.save();
  ctx.translate(cx, cy);
  if (side === 'right') {
    ctx.scale(-scale, scale);
  } else {
    ctx.scale(scale, scale);
  }

  if (cachedRoseImg && cachedRoseImg.complete && cachedRoseImg.naturalWidth > 0) {
    drawCircularClippedImage(ctx, cachedRoseImg, 22);
    ctx.restore();
    return;
  }

  ctx.translate(-44, -26);
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(72, 26);
  ctx.bezierCurveTo(72, 37, 56, 39, 44, 31);
  ctx.bezierCurveTo(33, 24, 16, 24, 12, 33);
  ctx.stroke();

  ctx.fillStyle = '#E11D48';
  ctx.beginPath();
  ctx.arc(72, 15, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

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

  const scale = options?.iconScale ?? 1.05;
  const iconWidth = 48 * scale;
  const gap = 14 * scale;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font =
    options?.font ||
    'bold 34px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';

  let textW = ctx.measureText(cleanText).width;
  if (options?.maxWidth && textW + (iconWidth + gap) * 2 > options.maxWidth) {
    const ratio = (options.maxWidth - (iconWidth + gap) * 2) / Math.max(1, textW);
    textW = Math.max(60, textW * ratio);
  }

  if (options?.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = options?.fillStyle || '#D97706';
  ctx.fillText(cleanText, centerX, y, textW);
  ctx.restore();

  const leftIconX = centerX - textW / 2 - gap - iconWidth / 2;
  const rightIconX = centerX + textW / 2 + gap + iconWidth / 2;
  drawGoldenRoseFiligreeOnCanvas(ctx, leftIconX, y, scale, 'left');
  drawGoldenRoseFiligreeOnCanvas(ctx, rightIconX, y, scale, 'right');
}

export function drawBandagiLotusHandsOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  preloadEmblemImages();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (cachedBandagiImg && cachedBandagiImg.complete && cachedBandagiImg.naturalWidth > 0) {
    drawCircularClippedImage(ctx, cachedBandagiImg, 23);
    ctx.restore();
    return;
  }

  ctx.translate(-24, -24);
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.arc(24, 34, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(24, 22, 9, 0, Math.PI * 2);
  ctx.fill();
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

  const scale = options?.iconScale ?? 1.05;
  const iconSize = 48 * scale;
  const gap = 12 * scale;
  const align = options?.align ?? 'center';

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font =
    options?.font ||
    'bold 26px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';

  let textW = ctx.measureText(cleanText).width;
  if (options?.maxWidth && textW + iconSize + gap > options.maxWidth) {
    textW = Math.max(40, options.maxWidth - iconSize - gap);
  }

  if (options?.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = options?.fillStyle || '#FFFFFF';

  let textDrawX = anchorX;
  let iconCenterX = anchorX;

  if (align === 'right') {
    iconCenterX = anchorX - iconSize / 2;
    textDrawX = anchorX - iconSize - gap;
    ctx.textAlign = 'right';
  } else {
    const totalW = textW + gap + iconSize;
    const startX = anchorX - totalW / 2;
    ctx.textAlign = 'left';
    textDrawX = startX;
    iconCenterX = startX + textW + gap + iconSize / 2;
  }

  ctx.fillText(cleanText, textDrawX, y, textW);
  ctx.restore();

  drawBandagiLotusHandsOnCanvas(ctx, iconCenterX, y, scale);
}
