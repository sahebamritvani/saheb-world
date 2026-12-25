import { Language } from '../types';
import {
  buildGoldenRoseFiligreeSvg,
  buildBandagiHandsRoseSvg,
} from './sacredSvgArtwork';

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

function isBrightHexColor(hex?: string): boolean {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.trim();
  const match = clean.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return false;
  let full = match[1];
  if (full.length === 3) {
    full = full.split('').map((c) => c + c).join('');
  }
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45;
}

// ============================================================================
// Offscreen Pre-Rendered 3D SVG -> Canvas Emblem Cache
// ============================================================================

const RASTER_SIZE = 192;

interface EmblemCache {
  roseLeft: HTMLCanvasElement | null;
  roseRight: HTMLCanvasElement | null;
  bandagiLeft: HTMLCanvasElement | null;
  bandagiRight: HTMLCanvasElement | null;
  promise: Promise<void> | null;
}

const emblemCache: EmblemCache = {
  roseLeft: null,
  roseRight: null,
  bandagiLeft: null,
  bandagiRight: null,
  promise: null,
};

function rasterizeSvgToOffscreenCanvas(svgMarkup: string): Promise<HTMLCanvasElement | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const off = document.createElement('canvas');
          off.width = RASTER_SIZE;
          off.height = RASTER_SIZE;
          const octx = off.getContext('2d');
          if (octx) {
            octx.clearRect(0, 0, RASTER_SIZE, RASTER_SIZE);
            octx.drawImage(img, 0, 0, RASTER_SIZE, RASTER_SIZE);
            resolve(off);
            return;
          }
        } catch {}
        resolve(null);
      };
      img.onerror = () => resolve(null);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    } catch {
      resolve(null);
    }
  });
}

export function preloadSacredCanvasEmblems(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (
    emblemCache.roseLeft &&
    emblemCache.roseRight &&
    emblemCache.bandagiLeft &&
    emblemCache.bandagiRight
  ) {
    return Promise.resolve();
  }
  if (emblemCache.promise) return emblemCache.promise;

  emblemCache.promise = Promise.all([
    rasterizeSvgToOffscreenCanvas(
      buildGoldenRoseFiligreeSvg({ idPrefix: 'cvs-rl', flip: false, width: RASTER_SIZE, height: RASTER_SIZE })
    ),
    rasterizeSvgToOffscreenCanvas(
      buildGoldenRoseFiligreeSvg({ idPrefix: 'cvs-rr', flip: true, width: RASTER_SIZE, height: RASTER_SIZE })
    ),
    rasterizeSvgToOffscreenCanvas(
      buildBandagiHandsRoseSvg({ idPrefix: 'cvs-bl', flip: false, width: RASTER_SIZE, height: RASTER_SIZE })
    ),
    rasterizeSvgToOffscreenCanvas(
      buildBandagiHandsRoseSvg({ idPrefix: 'cvs-br', flip: true, width: RASTER_SIZE, height: RASTER_SIZE })
    ),
  ]).then(([rl, rr, bl, br]) => {
    emblemCache.roseLeft = rl;
    emblemCache.roseRight = rr;
    emblemCache.bandagiLeft = bl;
    emblemCache.bandagiRight = br;
  });

  return emblemCache.promise;
}

if (typeof window !== 'undefined') {
  preloadSacredCanvasEmblems().catch(() => {});
}

// ============================================================================
// Canvas Procedural Fallbacks (in case first synchronous draw precedes SVG decode)
// ============================================================================

function drawFallbackRoseOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  flip: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  const r = size * 0.34;

  // Soft gold halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.45);
  halo.addColorStop(0, 'rgba(255, 248, 220, 0.65)');
  halo.addColorStop(1, 'rgba(201, 150, 43, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Royal gold lotus line-art
  ctx.strokeStyle = '#c9962b';
  ctx.lineWidth = Math.max(1.2, size * 0.042);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.9);
  ctx.quadraticCurveTo(-r * 0.36, -r * 0.05, 0, r * 0.45);
  ctx.quadraticCurveTo(r * 0.36, -r * 0.05, 0, -r * 0.9);
  ctx.stroke();

  // Left & right petals
  ctx.beginPath();
  ctx.moveTo(0, r * 0.45);
  ctx.quadraticCurveTo(-r * 0.72, r * 0.1, -r * 0.58, -r * 0.45);
  ctx.quadraticCurveTo(-r * 0.25, -r * 0.1, 0, r * 0.45);
  ctx.moveTo(0, r * 0.45);
  ctx.quadraticCurveTo(r * 0.72, r * 0.1, r * 0.58, -r * 0.45);
  ctx.quadraticCurveTo(r * 0.25, -r * 0.1, 0, r * 0.45);
  ctx.stroke();

  // Delicate base arc
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, r * 0.72);
  ctx.quadraticCurveTo(0, r * 0.92, r * 0.7, r * 0.72);
  ctx.stroke();
  ctx.restore();
}

function drawFallbackBandagiHands(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  flip: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  const r = size * 0.4;

  // Soft radiant halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.25);
  halo.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
  halo.addColorStop(0.55, 'rgba(245, 213, 122, 0.35)');
  halo.addColorStop(1, 'rgba(201, 150, 43, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Radiant four-point golden light star (✦)
  const starGrad = ctx.createLinearGradient(-r, -r, r, r);
  starGrad.addColorStop(0, '#fff3b0');
  starGrad.addColorStop(0.5, '#d4a02c');
  starGrad.addColorStop(1, '#8b6508');
  ctx.fillStyle = starGrad;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.95);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r * 0.95, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r * 0.95);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r * 0.95, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r * 0.95);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, r * 0.14), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGoldenRoseFiligreeOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  opts?: { size?: number; flip?: boolean }
): void {
  const size = opts?.size || 40;
  const flip = Boolean(opts?.flip);
  const cached = flip ? emblemCache.roseRight : emblemCache.roseLeft;
  if (cached) {
    ctx.drawImage(cached, centerX - size / 2, centerY - size / 2, size, size);
  } else {
    preloadSacredCanvasEmblems().catch(() => {});
    drawFallbackRoseOrnament(ctx, centerX, centerY, size, flip);
  }
}

export function drawBandagiLotusHandsOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  opts?: { size?: number; flip?: boolean }
): void {
  const size = opts?.size || 40;
  const flip = Boolean(opts?.flip);
  const cached = flip ? emblemCache.bandagiRight : emblemCache.bandagiLeft;
  if (cached) {
    ctx.drawImage(cached, centerX - size / 2, centerY - size / 2, size, size);
  } else {
    preloadSacredCanvasEmblems().catch(() => {});
    drawFallbackBandagiHands(ctx, centerX, centerY, size, flip);
  }
}

// ============================================================================
// Unboxed Banner & Footer Canvas Renderers (ZERO pill-box borders or backgrounds)
// ============================================================================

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

  const cleanText =
    typeof rawTextOrOpts === 'string' && rawTextOrOpts.trim()
      ? stripSacredEmojis(rawTextOrOpts)
      : getCleanSatyanaamText(lang);
  const requestedFontSize = Number(opts.fontSize) || 26;
  const iconScale = Number(opts.iconScale) || 1;
  const textColor = isBrightHexColor(opts.color) ? opts.color : '#8b6508';
  const maxWidth = Number(opts.maxWidth) > 0 ? Number(opts.maxWidth) : 0;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontSize = requestedFontSize;
  let iconSize = Math.round(fontSize * 1.48 * iconScale);
  let gap = Math.round(fontSize * 0.42);
  ctx.font = `bold ${fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  let textW = ctx.measureText(cleanText).width;

  if (maxWidth > 0) {
    const totalW = textW + 2 * (gap + iconSize);
    if (totalW > maxWidth && totalW > 0) {
      const scale = Math.max(0.45, (maxWidth - 4) / totalW);
      fontSize = Math.max(11, Math.floor(requestedFontSize * scale));
      iconSize = Math.max(14, Math.round(fontSize * 1.48 * iconScale));
      gap = Math.max(4, Math.round(fontSize * 0.42));
      ctx.font = `bold ${fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
      textW = ctx.measureText(cleanText).width;
    }
  }

  const maxTextW = maxWidth > 0 ? Math.max(40, maxWidth - 2 * (gap + iconSize)) : undefined;
  const effectiveTextW = maxTextW ? Math.min(textW, maxTextW) : textW;
  const leftIconX = centerX - effectiveTextW / 2 - gap - iconSize / 2;
  const rightIconX = centerX + effectiveTextW / 2 + gap + iconSize / 2;

  // Symmetrical 3D Golden Rose & Filigree Ornaments (left & right)
  drawGoldenRoseFiligreeOnCanvas(ctx, leftIconX, y, { size: iconSize, flip: false });
  drawGoldenRoseFiligreeOnCanvas(ctx, rightIconX, y, { size: iconSize, flip: true });

  // Unboxed Royal Golden-Brown Calligraphy
  if (opts.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = textColor;
  if (maxTextW) {
    ctx.fillText(cleanText, centerX, y, maxTextW);
  } else {
    ctx.fillText(cleanText, centerX, y);
  }
  ctx.restore();
}

export function drawSahebBandagiFooterOnCanvas(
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

  const cleanText =
    typeof rawTextOrOpts === 'string' && rawTextOrOpts.trim()
      ? stripSacredEmojis(rawTextOrOpts)
      : getCleanSahebBandagiText(lang);
  const requestedFontSize = Number(opts.fontSize) || 24;
  const iconScale = Number(opts.iconScale) || 1;
  const textColor = isBrightHexColor(opts.color) ? opts.color : '#8b6508';
  const maxWidth = Number(opts.maxWidth) > 0 ? Number(opts.maxWidth) : 0;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontSize = requestedFontSize;
  let iconSize = Math.round(fontSize * 1.48 * iconScale);
  let gap = Math.round(fontSize * 0.42);
  ctx.font = `bold ${fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  let textW = ctx.measureText(cleanText).width;

  if (maxWidth > 0) {
    const totalW = textW + 2 * (gap + iconSize);
    if (totalW > maxWidth && totalW > 0) {
      const scale = Math.max(0.45, (maxWidth - 4) / totalW);
      fontSize = Math.max(11, Math.floor(requestedFontSize * scale));
      iconSize = Math.max(14, Math.round(fontSize * 1.48 * iconScale));
      gap = Math.max(4, Math.round(fontSize * 0.42));
      ctx.font = `bold ${fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
      textW = ctx.measureText(cleanText).width;
    }
  }

  const maxTextW = maxWidth > 0 ? Math.max(40, maxWidth - 2 * (gap + iconSize)) : undefined;
  const effectiveTextW = maxTextW ? Math.min(textW, maxTextW) : textW;
  const leftIconX = centerX - effectiveTextW / 2 - gap - iconSize / 2;
  const rightIconX = centerX + effectiveTextW / 2 + gap + iconSize / 2;

  // Symmetrical 3D Bandagi Hands with Crimson Roses & Sunburst Halo (left & right)
  drawBandagiLotusHandsOnCanvas(ctx, leftIconX, y, { size: iconSize, flip: false });
  drawBandagiLotusHandsOnCanvas(ctx, rightIconX, y, { size: iconSize, flip: true });

  // Unboxed Royal Golden-Brown Calligraphy
  if (opts.shadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = textColor;
  if (maxTextW) {
    ctx.fillText(cleanText, centerX, y, maxTextW);
  } else {
    ctx.fillText(cleanText, centerX, y);
  }
  ctx.restore();
}

export const drawSahebBandagiTextOnCanvas = drawSahebBandagiFooterOnCanvas;
