import { Language } from '../types';
import { applySacredFraming } from './textSanitizer';
import { purifyCommentaryText } from './sahebEvents';
import {
  CardBorderStyle,
  ContextualSceneId,
  drawContextualSceneOnCanvas,
} from './contextualCardArt';
import { drawOrnateDoubleGoldFrame } from '../services/sacredWallpaperCanvasArt';

export type SakhiVisualSceneId =
  | 'forest_deer'
  | 'lotus_dawn'
  | 'diya_sanctum'
  | 'guru_radiance'
  | 'ocean_drop'
  | 'loom_kashi'
  | 'mountain_sunrise';

export interface SakhiVisualPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  glowColor: string;
  accentColor: string;
}

export interface SakhiVisualScene {
  sceneId: SakhiVisualSceneId;
  moodLabel: string;
  palette: SakhiVisualPalette;
  motif?: string;
}

export const DEFAULT_SCENE_PALETTES: Record<SakhiVisualSceneId, SakhiVisualPalette> = {
  forest_deer: {
    skyTop: '#062c22',
    skyMid: '#0f4c3a',
    skyBottom: '#1c1917',
    glowColor: '#f59e0b',
    accentColor: '#fcd34d',
  },
  lotus_dawn: {
    skyTop: '#2b1025',
    skyMid: '#6b2145',
    skyBottom: '#160c14',
    glowColor: '#fbbf24',
    accentColor: '#f9a8d4',
  },
  diya_sanctum: {
    skyTop: '#1a0b07',
    skyMid: '#451a08',
    skyBottom: '#120704',
    glowColor: '#fb923c',
    accentColor: '#fde68a',
  },
  guru_radiance: {
    skyTop: '#330d07',
    skyMid: '#6e1d0f',
    skyBottom: '#1c0704',
    glowColor: '#fbbf24',
    accentColor: '#fef08a',
  },
  ocean_drop: {
    skyTop: '#0c1930',
    skyMid: '#1e3a5f',
    skyBottom: '#081121',
    glowColor: '#38bdf8',
    accentColor: '#fde047',
  },
  loom_kashi: {
    skyTop: '#29150b',
    skyMid: '#5b2b13',
    skyBottom: '#160b06',
    glowColor: '#f59e0b',
    accentColor: '#fed7aa',
  },
  mountain_sunrise: {
    skyTop: '#1e1b4b',
    skyMid: '#7c2d12',
    skyBottom: '#18100d',
    glowColor: '#f59e0b',
    accentColor: '#fde68a',
  },
};

const CANVAS_FONT_STACK = '"Noto Sans Devanagari", "Noto Sans Gurmukhi", Georgia, serif';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(245, 158, 11, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Draws lush, ZERO-TEXT spiritual scenic artwork onto canvas based on sceneId & palette.
 */
export function renderSakhiBackgroundArtwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: SakhiVisualScene
) {
  const palette = scene.palette || DEFAULT_SCENE_PALETTES[scene.sceneId] || DEFAULT_SCENE_PALETTES.mountain_sunrise;

  // 1. Deep atmospheric sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.54, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Volumetric celestial glow halo
  const sunX = w * 0.5;
  const sunY = scene.sceneId === 'diya_sanctum' ? h * 0.82 : h * 0.34;
  const halo = ctx.createRadialGradient(sunX, sunY, w * 0.03, sunX, sunY, w * 0.68);
  halo.addColorStop(0, hexToRgba(palette.accentColor, 0.55));
  halo.addColorStop(0.32, hexToRgba(palette.glowColor, 0.28));
  halo.addColorStop(0.7, hexToRgba(palette.glowColor, 0.08));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 3. Soft diagonal volumetric light rays (strictly text-free)
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    const angle = (i * 0.14) - Math.PI / 2;
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.cos(angle - 0.07) * h * 1.1, sunY + Math.sin(angle - 0.07) * h * 1.1);
    ctx.lineTo(sunX + Math.cos(angle + 0.07) * h * 1.1, sunY + Math.sin(angle + 0.07) * h * 1.1);
    ctx.closePath();
    const rayGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, h * 0.72);
    rayGrad.addColorStop(0, hexToRgba(palette.accentColor, 0.14));
    rayGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rayGrad;
    ctx.fill();
  }
  ctx.restore();

  // 4. Scene-specific bespoke visual scenery (silhouette + water/flora)
  if (scene.sceneId === 'forest_deer') {
    // Misty distant hills & towering woodland silhouettes
    ctx.fillStyle = 'rgba(4, 24, 18, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.quadraticCurveTo(w * 0.25, h * 0.56, w * 0.55, h * 0.65);
    ctx.quadraticCurveTo(w * 0.82, h * 0.72, w, h * 0.6);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Tall forest trunks left & right edges
    ctx.fillStyle = 'rgba(3, 18, 13, 0.78)';
    [0.05, 0.12, 0.88, 0.94].forEach((rx, idx) => {
      const tw = (idx % 2 === 0 ? 0.032 : 0.022) * w;
      ctx.fillRect(w * rx - tw / 2, h * 0.12, tw, h * 0.88);
    });

    // Tranquil spotted deer silhouette standing peacefully in clearing
    ctx.save();
    ctx.translate(w * 0.76, h * 0.79);
    const s = w / 1080;
    ctx.scale(s * 0.92, s * 0.92);
    ctx.fillStyle = 'rgba(12, 10, 9, 0.88)';
    // Body
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 26, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Neck + graceful head
    ctx.beginPath();
    ctx.moveTo(-36, -12);
    ctx.quadraticCurveTo(-50, -54, -46, -80);
    ctx.lineTo(-64, -74);
    ctx.quadraticCurveTo(-48, -62, -40, -10);
    ctx.closePath();
    ctx.fill();
    // Delicate antlers
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-45, -80);
    ctx.quadraticCurveTo(-36, -110, -20, -118);
    ctx.moveTo(-37, -96);
    ctx.lineTo(-48, -109);
    ctx.stroke();
    // Four legs
    ctx.fillRect(-38, 16, 6, 56);
    ctx.fillRect(-20, 18, 6, 54);
    ctx.fillRect(24, 16, 6, 56);
    ctx.fillRect(40, 14, 6, 58);
    ctx.restore();
  } else if (scene.sceneId === 'lotus_dawn') {
    // Serene reflecting band & compact lotus silhouettes strictly along lower edge
    const waterGrad = ctx.createLinearGradient(0, h * 0.80, 0, h);
    waterGrad.addColorStop(0, hexToRgba(palette.glowColor, 0.14));
    waterGrad.addColorStop(1, 'rgba(12, 6, 16, 0.94)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, h * 0.80, w, h * 0.20);

    const drawLotus = (cx: number, cy: number, scale: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.fillStyle = hexToRgba(palette.accentColor, alpha);
      for (let a = -2; a <= 2; a++) {
        ctx.save();
        ctx.rotate(a * 0.34);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-14, -26, 0, -46);
        ctx.quadraticCurveTo(14, -26, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    drawLotus(w * 0.20, h * 0.935, (w / 1080) * 0.72, 0.24);
    drawLotus(w * 0.80, h * 0.935, (w / 1080) * 0.72, 0.24);
  } else if (scene.sceneId === 'diya_sanctum') {
    // Glowing golden diya flame cleanly in upper medallion / lower edge zone (never behind text)
    const fx = w * 0.5;
    const fy = h * 0.915;
    const flameGrad = ctx.createRadialGradient(fx, fy - 12, 4, fx, fy, w * 0.12);
    flameGrad.addColorStop(0, 'rgba(255, 250, 220, 0.72)');
    flameGrad.addColorStop(0.45, hexToRgba(palette.glowColor, 0.28));
    flameGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.arc(fx, fy, w * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(fx, fy);
    const sc = (w / 1080) * 0.62;
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.quadraticCurveTo(-18, -18, 0, 0);
    ctx.quadraticCurveTo(18, -18, 0, -54);
    ctx.fill();
    ctx.fillStyle = 'rgba(69, 26, 3, 0.92)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 42, 13, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  } else if (scene.sceneId === 'ocean_drop') {
    // Tranquil ocean horizon & concentric ripples along lower band
    ctx.fillStyle = 'rgba(8, 17, 33, 0.72)';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.strokeStyle = hexToRgba(palette.accentColor, 0.18);
    ctx.lineWidth = 2;
    [0.08, 0.15, 0.24].forEach((r) => {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.88, w * r, h * (r * 0.12), 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (scene.sceneId === 'loom_kashi') {
    // Luminous woven golden threads crisscrossing delicately
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.accentColor, 0.08);
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 16; i++) {
      const y = (h / 16) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let j = 0; j <= 12; j++) {
      const x = (w / 12) * j;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();
  } else if (scene.sceneId === 'guru_radiance') {
    // Compact sacred mandala halo strictly in upper medallion zone (center stays pure velvet)
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.accentColor, 0.22);
    ctx.lineWidth = 1.6;
    [0.048, 0.072, 0.096].forEach((r) => {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.14, w * r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  } else {
    // Mountain sunrise layers
    ctx.fillStyle = 'rgba(24, 16, 13, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w * 0.22, h * 0.58);
    ctx.lineTo(w * 0.48, h * 0.68);
    ctx.lineTo(w * 0.76, h * 0.55);
    ctx.lineTo(w, h * 0.67);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Floating luminous bokeh particles (soft atmospheric glow)
  for (let i = 0; i < 28; i++) {
    const px = ((Math.sin(i * 78.233) + 1) / 2) * w;
    const py = ((Math.cos(i * 45.164) + 1) / 2) * h;
    const rad = (2 + (i % 5) * 2.2) * (w / 1080);
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(palette.accentColor, 0.18 + (i % 4) * 0.06);
    ctx.fill();
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const result: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) result.push(current);
        current = word;
      }
    }
    if (current) result.push(current);
  }
  return result;
}

export interface RenderSakhiCardOptions {
  sakhiText: string;
  commentaryText: string;
  language: Language;
  visualScene: SakhiVisualScene;
  contextualSceneId?: ContextualSceneId;
  customBgImage?: HTMLImageElement | null;
  aspectRatio?: '4:5' | '1:1';
  showBorder?: boolean;
  borderStyle?: CardBorderStyle;
  showSatyanaamHeader?: boolean;
  showSahebBandagiFooter?: boolean;
  showWatermark?: boolean;
  watermarkText?: string;
  pureBackgroundOnly?: boolean;
}

function drawSakhiCardBorder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  borderStyle: CardBorderStyle
) {
  if (borderStyle === 'no-border') return;

  ctx.save();
  if (borderStyle === 'minimal-classic') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, width - 80, height - 80);
    ctx.restore();
    return;
  }

  if (borderStyle === 'sacred-arch') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(68, height - 62);
    ctx.lineTo(68, 200);
    ctx.quadraticCurveTo(68, 82, width / 2, 58);
    ctx.quadraticCurveTo(width - 68, 82, width - 68, 200);
    ctx.lineTo(width - 68, height - 62);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 230, 138, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(52, 52, width - 104, height - 104);
    ctx.restore();
    return;
  }

  if (borderStyle === 'ornate-lotus-corner') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(38, 38, width - 76, height - 76);

    ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(58, 58, width - 116, height - 116);

    const corners: Array<[number, number, number]> = [
      [58, 58, Math.PI * 0.25],
      [width - 58, 58, Math.PI * 0.75],
      [width - 58, height - 58, -Math.PI * 0.75],
      [58, height - 58, -Math.PI * 0.25],
    ];
    ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
    for (const [cx, cy, angle] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      for (const pAng of [-0.48, 0, 0.48]) {
        ctx.save();
        ctx.rotate(pAng);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-8, 16, 0, 30);
        ctx.quadraticCurveTo(8, 16, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Default: royal-double-gold — ornate double-line golden corner filigree frame
  drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(251, 191, 36, 0.78)', '#FDE047');
  ctx.restore();
}

/**
 * Renders the full sacred Sakhi Card onto an HTMLCanvasElement with:
 * - Offline Sakhi-matched contextual artwork OR atmospheric AI scene OR custom image
 * - Single sacred top invocation & closing salutation (zero double-wrapping)
 * - Unaltered Mool Sakhi text
 * - Strictly spelled commentary in active UI language
 * - Toggleable border (multiple sacred styles or completely off)
 * - Toggleable watermark signature
 */
export function renderSakhiCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderSakhiCardOptions
) {
  const width = 1080;
  const height = options.aspectRatio === '1:1' ? 1080 : 1350;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {
    language,
    sakhiText,
    commentaryText,
    visualScene,
    contextualSceneId,
    customBgImage,
    showBorder = true,
    borderStyle = 'royal-double-gold',
    showSatyanaamHeader = true,
    showSahebBandagiFooter = true,
    showWatermark = true,
    watermarkText,
    pureBackgroundOnly = false,
  } = options;

  // 1. Background image, offline contextual Sakhi artwork, or atmospheric canvas art (ZERO text in artwork)
  if (customBgImage && customBgImage.complete && customBgImage.naturalWidth > 0) {
    const imgAspect = customBgImage.naturalWidth / customBgImage.naturalHeight;
    const canvasAspect = width / height;
    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;
    if (imgAspect > canvasAspect) {
      drawW = height * imgAspect;
      offsetX = -(drawW - width) / 2;
    } else {
      drawH = width / imgAspect;
      offsetY = -(drawH - height) / 2;
    }
    ctx.drawImage(customBgImage, offsetX, offsetY, drawW, drawH);
  } else if (contextualSceneId) {
    if (width === height) {
      drawContextualSceneOnCanvas(ctx, width, contextualSceneId);
    } else {
      const sqSize = Math.max(width, height);
      const off = document.createElement('canvas');
      off.width = sqSize;
      off.height = sqSize;
      const offCtx = off.getContext('2d');
      if (offCtx) {
        drawContextualSceneOnCanvas(offCtx, sqSize, contextualSceneId);
        const offsetX = -(sqSize - width) / 2;
        const offsetY = -(sqSize - height) / 2;
        ctx.drawImage(off, offsetX, offsetY, sqSize, sqSize);
      } else {
        renderSakhiBackgroundArtwork(ctx, width, height, visualScene);
      }
    }
  } else {
    renderSakhiBackgroundArtwork(ctx, width, height, visualScene);
  }

  // If exporting pure generated Sakhi background image only, stop cleanly here
  if (pureBackgroundOnly) {
    if (showBorder && borderStyle !== 'no-border') {
      drawSakhiCardBorder(ctx, width, height, borderStyle);
    }
    if (showWatermark) {
      const wmText =
        watermarkText?.trim() ||
        (language === 'pb'
          ? 'ਸਾਹੇਬ ਵਰਲਡ • ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
          : language === 'en'
          ? 'Saheb World • Satguru Kabir Saheb'
          : 'साहेब वर्ल्ड • सतगुरु कबीर साहेब');
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 24px ${CANVAS_FONT_STACK}`;
      ctx.fillStyle = 'rgba(253, 230, 138, 0.78)';
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = 8;
      ctx.fillText(wmText, width / 2, height - (showBorder && borderStyle !== 'no-border' ? 88 : 52));
      ctx.restore();
    }
    return;
  }

  // 2. Gentle warm readable scrim so sacred artwork breathes cleanly while typography stays crisp
  const scrim = ctx.createRadialGradient(width * 0.5, height * 0.5, width * 0.14, width * 0.5, height * 0.5, height * 0.72);
  scrim.addColorStop(0, 'rgba(18, 9, 5, 0.34)');
  scrim.addColorStop(0.65, 'rgba(14, 7, 4, 0.46)');
  scrim.addColorStop(1, 'rgba(9, 4, 2, 0.58)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  // 3. Optional Sacred Border Frame
  const effectiveBorderStyle = showBorder ? borderStyle : 'no-border';
  if (effectiveBorderStyle !== 'no-border') {
    drawSakhiCardBorder(ctx, width, height, effectiveBorderStyle);
  }

  // 4. Prepare anti-double-wrapped framing + strictly spelled commentary (Mool Sakhi stays unaltered)
  const framed = applySacredFraming(sakhiText, language);
  const cleanCommentary = purifyCommentaryText(commentaryText || '', language).trim();
  const maxTextWidth = width - (effectiveBorderStyle === 'no-border' ? 140 : 196);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top Sacred Frame (optional)
  if (showSatyanaamHeader) {
    ctx.font = `700 40px ${CANVAS_FONT_STACK}`;
    ctx.fillStyle = '#FCD34D';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 12;
    ctx.fillText(framed.top, width / 2, effectiveBorderStyle === 'no-border' ? 116 : 132);

    // Ornamental hairline beneath top frame
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.28, effectiveBorderStyle === 'no-border' ? 162 : 178);
    ctx.lineTo(width * 0.72, effectiveBorderStyle === 'no-border' ? 162 : 178);
    ctx.stroke();
  }

  // Bottom Sacred Frame (optional, generous spacing above ornate golden corner border)
  const bottomY = height - (showSahebBandagiFooter ? (showWatermark ? 142 : 108) : 92);
  if (showSahebBandagiFooter) {
    ctx.font = `700 36px ${CANVAS_FONT_STACK}`;
    ctx.fillStyle = '#FCD34D';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 12;
    ctx.fillText(framed.bottom, width / 2, bottomY);
  }

  // Optional Watermark / Brand Signature above closing frame with clean breathing room
  ctx.shadowBlur = 0;
  if (showWatermark) {
    ctx.font = `600 22px ${CANVAS_FONT_STACK}`;
    ctx.fillStyle = 'rgba(253, 230, 138, 0.86)';
    const defaultBrand =
      language === 'pb'
        ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ'
        : language === 'en'
        ? 'Courtesy: Saheb World'
        : 'सौजन्य: साहेब वर्ल्ड';
    const wmY = showSahebBandagiFooter ? bottomY - 52 : height - (effectiveBorderStyle === 'no-border' ? 68 : 96);
    ctx.fillText(watermarkText?.trim() || defaultBrand, width / 2, wmY);
  }

  // Ornamental hairline above bottom frame
  if (showSahebBandagiFooter || showWatermark) {
    const hairlineY = showSahebBandagiFooter ? bottomY - 48 : height - (effectiveBorderStyle === 'no-border' ? 104 : 132);
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.28, hairlineY);
    ctx.lineTo(width * 0.72, hairlineY);
    ctx.stroke();
  }

  // 5. Measure & Auto-Fit Mool Sakhi + Commentary inside vertical safe zone
  const safeTop = showSatyanaamHeader
    ? (effectiveBorderStyle === 'no-border' ? 204 : 228)
    : (effectiveBorderStyle === 'no-border' ? 108 : 134);
  const safeBottom = showSahebBandagiFooter
    ? bottomY - 82
    : showWatermark
    ? height - (effectiveBorderStyle === 'no-border' ? 124 : 154)
    : height - (effectiveBorderStyle === 'no-border' ? 88 : 118);
  const safeHeight = safeBottom - safeTop;

  let sakhiFontSize = framed.body.length > 160 ? 38 : framed.body.length > 100 ? 44 : 50;
  let commFontSize = 30;
  let sakhiLines: string[] = [];
  let commLines: string[] = [];
  let totalBlockHeight = 0;

  for (let attempt = 0; attempt < 8; attempt++) {
    ctx.font = `700 ${sakhiFontSize}px ${CANVAS_FONT_STACK}`;
    sakhiLines = framed.body ? wrapTextLines(ctx, framed.body, maxTextWidth) : [];

    ctx.font = `500 ${commFontSize}px ${CANVAS_FONT_STACK}`;
    commLines = cleanCommentary ? wrapTextLines(ctx, cleanCommentary, maxTextWidth) : [];

    const sakhiStep = sakhiFontSize * 1.52;
    const commStep = commFontSize * 1.48;
    const dividerGap = commLines.length > 0 ? 72 : 0;
    totalBlockHeight = sakhiLines.length * sakhiStep + dividerGap + commLines.length * commStep;

    if (totalBlockHeight <= safeHeight) break;
    sakhiFontSize = Math.max(28, sakhiFontSize - 4);
    commFontSize = Math.max(22, commFontSize - 2);
  }

  const sakhiStep = sakhiFontSize * 1.52;
  const commStep = commFontSize * 1.48;
  let cursorY = safeTop + Math.max(0, (safeHeight - totalBlockHeight) / 2) + sakhiStep * 0.45;

  // Draw Mool Sakhi lines (UNALTERED text)
  ctx.font = `700 ${sakhiFontSize}px ${CANVAS_FONT_STACK}`;
  ctx.fillStyle = '#FFFDF5';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 14;
  for (const line of sakhiLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += sakhiStep;
  }

  // Draw Commentary (if present)
  if (commLines.length > 0) {
    cursorY += 10;
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.4, cursorY);
    ctx.lineTo(width * 0.6, cursorY);
    ctx.stroke();

    cursorY += 32;
    ctx.font = `600 ${Math.max(21, commFontSize - 6)}px ${CANVAS_FONT_STACK}`;
    ctx.fillStyle = '#FBBF24';
    const badgeLabel =
      language === 'pb' ? '✦ ਭਾਵਾਰਥ / ਟਿੱਪਣੀ ✦' : language === 'en' ? '✦ Spiritual Meaning ✦' : '✦ भावार्थ / टिप्पणी ✦';
    ctx.fillText(badgeLabel, width / 2, cursorY);

    cursorY += commStep * 0.92;
    ctx.font = `500 ${commFontSize}px ${CANVAS_FONT_STACK}`;
    ctx.fillStyle = 'rgba(255, 247, 230, 0.94)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 8;
    for (const cline of commLines) {
      ctx.fillText(cline, width / 2, cursorY);
      cursorY += commStep;
    }
  }
  ctx.shadowBlur = 0;
}

/**
 * Exports a rendered canvas card into a compressed data URL strictly <= 680,000 chars
 * so it safely passes Firestore's 750,000-char mediaUrl rule.
 */
export function exportSakhiCardForFirebase(sourceCanvas: HTMLCanvasElement): string {
  const MAX_DATA_URL_LEN = 680_000;
  const scales = [1, 0.85, 0.72];
  const qualities = [0.88, 0.78, 0.68, 0.55];

  for (const scale of scales) {
    const workCanvas = document.createElement('canvas');
    workCanvas.width = Math.round(sourceCanvas.width * scale);
    workCanvas.height = Math.round(sourceCanvas.height * scale);
    const wCtx = workCanvas.getContext('2d');
    if (!wCtx) continue;
    wCtx.drawImage(sourceCanvas, 0, 0, workCanvas.width, workCanvas.height);

    for (const mime of ['image/webp', 'image/jpeg'] as const) {
      for (const q of qualities) {
        const url = workCanvas.toDataURL(mime, q);
        if (url.startsWith('data:image/') && url.length <= MAX_DATA_URL_LEN) {
          return url;
        }
      }
    }
  }

  return sourceCanvas.toDataURL('image/jpeg', 0.5);
}
