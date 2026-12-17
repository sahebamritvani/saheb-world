import { Language } from '../types';

export function stripSacredEmojis(raw: string): string {
  return (raw || '')
    .replace(/[🌹🌸🌺🪷🙏✨]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getCleanSatyanaamText(language: Language = 'hi'): string {
  if (language === 'pb') return '॥ ਸਤਯਨਾਮ ॥';
  if (language === 'en') return '|| Satyanaam ||';
  return '॥ सत्यनाम ॥';
}

export function getCleanSahebBandagiText(language: Language = 'hi'): string {
  if (language === 'pb') return '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।';
  if (language === 'en') return '|| Saheb Bandagi Saheb ||';
  return '।। साहेब बंदगी साहेब ।।';
}

/**
 * Draws a 3D Golden-Metallic Filigree Tendril + Blooming Crimson-Pink Rose directly onto Canvas 2D.
 */
export function drawGoldenRoseFiligreeOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  side: 'left' | 'right' = 'left'
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (side === 'right') {
    ctx.scale(-scale, scale);
  } else {
    ctx.scale(scale, scale);
  }

  // Shift origin so drawing stays centered nicely on (0,0) in 64x40 design space
  ctx.translate(-32, -20);

  const goldGrad = ctx.createLinearGradient(6, 8, 58, 32);
  goldGrad.addColorStop(0, '#FFF4B8');
  goldGrad.addColorStop(0.35, '#F59E0B');
  goldGrad.addColorStop(0.7, '#B45309');
  goldGrad.addColorStop(1, '#FDE047');

  ctx.shadowColor = 'rgba(69, 26, 3, 0.35)';
  ctx.shadowBlur = 3 * scale;
  ctx.shadowOffsetY = 1 * scale;

  // Artistic filigree scrolls
  ctx.strokeStyle = goldGrad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(58, 21);
  ctx.bezierCurveTo(50, 21, 45, 14, 37, 16);
  ctx.bezierCurveTo(31, 17.5, 29, 25, 22, 26);
  ctx.bezierCurveTo(14, 27, 8, 22, 10, 15);
  ctx.bezierCurveTo(11.5, 10.5, 17, 11.5, 16.5, 16);
  ctx.stroke();

  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(55, 21);
  ctx.bezierCurveTo(49, 27, 41, 31, 33, 28.5);
  ctx.bezierCurveTo(27, 26.5, 23, 32, 17, 31.5);
  ctx.bezierCurveTo(12.5, 31, 11, 27.5, 14, 25.5);
  ctx.stroke();

  // Golden leaves
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(36, 15);
  ctx.bezierCurveTo(32, 9, 25, 8, 22, 12);
  ctx.bezierCurveTo(27, 14, 31, 15, 36, 15);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(42, 25);
  ctx.bezierCurveTo(40, 31, 34, 34, 30, 31);
  ctx.bezierCurveTo(34, 28, 37, 26, 42, 25);
  ctx.fill();

  // Tiny pearl accents
  ctx.beginPath();
  ctx.arc(59.5, 21, 2.2, 0, Math.PI * 2);
  ctx.arc(7, 21, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Crimson-Pink Blooming Rose at (47, 19)
  ctx.translate(47, 19);
  const roseOuter = ctx.createRadialGradient(-2, -2, 1, 0, 0, 10);
  roseOuter.addColorStop(0, '#FF8FB1');
  roseOuter.addColorStop(0.5, '#E11D48');
  roseOuter.addColorStop(1, '#881337');

  ctx.fillStyle = roseOuter;
  const petals: [number, number, number][] = [
    [-4, -3, 6.6],
    [4.5, -2.5, 6.2],
    [-1, 4, 6.3],
    [4, 3.5, 5.6],
  ];
  petals.forEach(([px, py, pr]) => {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  });

  const roseInner = ctx.createRadialGradient(-1, -1, 0.5, 0, 0, 6);
  roseInner.addColorStop(0, '#FFE4EC');
  roseInner.addColorStop(0.55, '#FB7185');
  roseInner.addColorStop(1, '#BE123C');
  ctx.fillStyle = roseInner;
  ctx.beginPath();
  ctx.arc(0, 0.5, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Golden rose center
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(0.2, 0.2, 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the royal <SatyanaamBanner /> lockup (Text + Left & Right 3D Golden Filigree & Rose) on Canvas 2D.
 */
export function drawSatyanaamBannerOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  rawTextOrOpts?: string | {
    language?: Language;
    color?: string;
    fontSize?: number;
    showFiligree?: boolean;
    font?: string;
    fillStyle?: string | CanvasGradient;
    iconScale?: number;
    maxWidth?: number;
    shadow?: boolean;
  },
  maybeOptions?: {
    font?: string;
    fillStyle?: string | CanvasGradient;
    iconScale?: number;
    maxWidth?: number;
    shadow?: boolean;
  }
): void {
  let cleanText = '॥ सत्यनाम ॥';
  let options: any = {};

  if (typeof rawTextOrOpts === 'string') {
    cleanText = stripSacredEmojis(rawTextOrOpts) || '॥ सत्यनाम ॥';
    options = maybeOptions || {};
  } else if (rawTextOrOpts && typeof rawTextOrOpts === 'object') {
    const opts = rawTextOrOpts as any;
    const lang = opts.language || 'hi';
    cleanText = getCleanSatyanaamText(lang);
    options = {
      fillStyle: opts.color,
      font: opts.fontSize ? `bold ${opts.fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif` : undefined,
      ...opts,
    };
  } else {
    options = maybeOptions || {};
  }

  const scale = options?.iconScale ?? 0.92;
  const iconWidth = 54 * scale;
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

/**
 * Draws the Golden Halo + Pink Lotus Petals + Golden Anjali Mudra Folded Hands icon on Canvas 2D.
 */
export function drawBandagiLotusHandsOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-24, -24);

  // Golden Halo
  const halo = ctx.createRadialGradient(24, 20, 2, 24, 20, 20);
  halo.addColorStop(0, 'rgba(255, 247, 194, 0.95)');
  halo.addColorStop(0.5, 'rgba(251, 191, 36, 0.45)');
  halo.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(24, 20, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2.2, 2.2]);
  ctx.beginPath();
  ctx.arc(24, 20, 14.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pink Lotus Petals Base
  const lotusGrad = ctx.createLinearGradient(24, 26, 24, 42);
  lotusGrad.addColorStop(0, '#FFE4EC');
  lotusGrad.addColorStop(0.55, '#F43F5E');
  lotusGrad.addColorStop(1, '#9F1239');

  ctx.fillStyle = lotusGrad;
  ctx.strokeStyle = '#FECDD3';
  ctx.lineWidth = 0.7;

  // Left outer lotus petal
  ctx.beginPath();
  ctx.moveTo(8, 34);
  ctx.bezierCurveTo(10, 27, 16, 26, 20, 34);
  ctx.bezierCurveTo(16, 39, 10, 38, 8, 34);
  ctx.fill();
  ctx.stroke();

  // Right outer lotus petal
  ctx.beginPath();
  ctx.moveTo(40, 34);
  ctx.bezierCurveTo(38, 27, 32, 26, 28, 34);
  ctx.bezierCurveTo(32, 39, 38, 38, 40, 34);
  ctx.fill();
  ctx.stroke();

  // Center lotus petal
  ctx.beginPath();
  ctx.moveTo(19, 37);
  ctx.bezierCurveTo(21, 29, 27, 29, 29, 37);
  ctx.bezierCurveTo(26, 42, 22, 42, 19, 37);
  ctx.fill();
  ctx.stroke();

  // Golden Metallic Folded Hands (Anjali Mudra)
  const handGrad = ctx.createLinearGradient(16, 9, 32, 35);
  handGrad.addColorStop(0, '#FFFBEB');
  handGrad.addColorStop(0.3, '#FCD34D');
  handGrad.addColorStop(0.7, '#D97706');
  handGrad.addColorStop(1, '#92400E');

  ctx.fillStyle = handGrad;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 0.9;

  // Left palm
  ctx.beginPath();
  ctx.moveTo(23.5, 9.5);
  ctx.bezierCurveTo(21.2, 10.2, 19.6, 15.5, 17.6, 21.8);
  ctx.bezierCurveTo(16.3, 25.8, 17.2, 31.2, 20.5, 34.4);
  ctx.lineTo(23.5, 35.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right palm
  ctx.beginPath();
  ctx.moveTo(24.5, 9.5);
  ctx.bezierCurveTo(26.8, 10.2, 28.4, 15.5, 30.4, 21.8);
  ctx.bezierCurveTo(31.7, 25.8, 30.8, 31.2, 27.5, 34.4);
  ctx.lineTo(24.5, 35.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center luminous highlight
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(24, 10);
  ctx.lineTo(24, 35.2);
  ctx.stroke();

  // Cuff
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 0.6;
  ctx.fillRect(19.5, 34.2, 9, 2.4);
  ctx.strokeRect(19.5, 34.2, 9, 2.4);

  ctx.restore();
}

/**
 * Draws the royal <SahebBandagiFooter /> lockup (Text + Golden Halo/Lotus Anjali Mudra Icon) on Canvas 2D.
 */
export function drawSahebBandagiFooterOnCanvas(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  y: number,
  rawTextOrOpts?: string | {
    language?: Language;
    color?: string;
    fontSize?: number;
    showLotusHands?: boolean;
    font?: string;
    fillStyle?: string | CanvasGradient;
    align?: 'center' | 'right';
    iconScale?: number;
    maxWidth?: number;
    shadow?: boolean;
  },
  maybeOptions?: {
    font?: string;
    fillStyle?: string | CanvasGradient;
    align?: 'center' | 'right';
    iconScale?: number;
    maxWidth?: number;
    shadow?: boolean;
  }
): void {
  let cleanText = '।। साहेब बंदगी साहेब ।।';
  let options: any = {};

  if (typeof rawTextOrOpts === 'string') {
    cleanText = stripSacredEmojis(rawTextOrOpts) || '।। साहेब बंदगी साहेब ।।';
    options = maybeOptions || {};
  } else if (rawTextOrOpts && typeof rawTextOrOpts === 'object') {
    const opts = rawTextOrOpts as any;
    const lang = opts.language || 'hi';
    cleanText = getCleanSahebBandagiText(lang);
    options = {
      fillStyle: opts.color,
      font: opts.fontSize ? `bold ${opts.fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif` : undefined,
      ...opts,
    };
  } else {
    options = maybeOptions || {};
  }

  const scale = options?.iconScale ?? 0.78;
  const iconSize = 40 * scale;
  const gap = 10 * scale;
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
