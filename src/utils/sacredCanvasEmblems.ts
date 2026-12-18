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
ctx.translate(-32, -24);
const goldGrad = ctx.createLinearGradient(6, 14, 58, 42);
goldGrad.addColorStop(0, '#FFFBEB');
goldGrad.addColorStop(0.35, '#FDE047');
goldGrad.addColorStop(0.75, '#D97706');
goldGrad.addColorStop(1, '#FFFBEB');
ctx.shadowColor = 'rgba(69, 26, 3, 0.45)';
ctx.shadowBlur = 3.5 * scale;
ctx.shadowOffsetY = 1.5 * scale;
ctx.strokeStyle = goldGrad;
ctx.lineCap = 'round';
ctx.lineWidth = 2.4;
ctx.beginPath();
ctx.moveTo(48, 26);
ctx.bezierCurveTo(48, 36, 36, 38, 28, 30);
ctx.bezierCurveTo(21, 23, 10, 25, 9, 33);
ctx.bezierCurveTo(8.5, 38, 14, 40, 16.5, 36);
ctx.stroke();
ctx.lineWidth = 1.75;
ctx.beginPath();
ctx.moveTo(45, 31);
ctx.bezierCurveTo(42, 41, 31, 43, 25, 37);
ctx.bezierCurveTo(20, 32, 15, 35, 16, 39);
ctx.stroke();
ctx.fillStyle = '#FFFBEB';
ctx.beginPath();
ctx.arc(6.5, 32, 1.8, 0, Math.PI * 2);
ctx.arc(53, 31, 1.8, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#059669';
ctx.strokeStyle = '#FDE047';
ctx.lineWidth = 0.8;
ctx.beginPath();
ctx.moveTo(48, 25);
ctx.quadraticCurveTo(40, 23, 39, 19);
ctx.quadraticCurveTo(44, 21, 48, 25);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(48, 25);
ctx.quadraticCurveTo(56, 23, 57, 19);
ctx.quadraticCurveTo(52, 21, 48, 25);
ctx.fill();
ctx.stroke();
const roseGrad = ctx.createRadialGradient(46, 12, 1.5, 48, 16, 12);
roseGrad.addColorStop(0, '#FF8FA3');
roseGrad.addColorStop(0.45, '#E11D48');
roseGrad.addColorStop(1, '#881337');
ctx.fillStyle = roseGrad;
ctx.strokeStyle = '#FFFBEB';
ctx.lineWidth = 1.1;
ctx.beginPath();
ctx.moveTo(48, 24);
ctx.bezierCurveTo(39, 23, 38, 12, 42, 7);
ctx.quadraticCurveTo(45, 10, 48, 6);
ctx.quadraticCurveTo(51, 10, 54, 7);
ctx.bezierCurveTo(58, 12, 57, 23, 48, 24);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.strokeStyle = '#FDE68A';
ctx.lineWidth = 0.9;
ctx.beginPath();
ctx.moveTo(42, 12);
ctx.quadraticCurveTo(48, 17, 54, 11);
ctx.moveTo(44, 9);
ctx.quadraticCurveTo(48, 13, 52, 9);
ctx.stroke();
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
const scale = options?.iconScale ?? 1.15;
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
const halo = ctx.createRadialGradient(24, 19, 2, 24, 19, 21);
halo.addColorStop(0, 'rgba(255, 251, 235, 0.98)');
halo.addColorStop(0.45, 'rgba(253, 224, 71, 0.58)');
halo.addColorStop(1, 'rgba(217, 119, 6, 0)');
ctx.fillStyle = halo;
ctx.beginPath();
ctx.arc(24, 19, 21, 0, Math.PI * 2);
ctx.fill();
ctx.save();
ctx.strokeStyle = 'rgba(217, 119, 6, 0.65)';
ctx.lineWidth = 0.85;
for (let i = 0; i < 16; i++) {
const angle = (i * Math.PI * 2) / 16;
ctx.beginPath();
ctx.moveTo(24 + Math.cos(angle) * 10, 19 + Math.sin(angle) * 10);
ctx.lineTo(24 + Math.cos(angle) * 19, 19 + Math.sin(angle) * 19);
ctx.stroke();
}
ctx.restore();
const lotusGrad = ctx.createLinearGradient(24, 26, 24, 42);
lotusGrad.addColorStop(0, '#FFF1F2');
lotusGrad.addColorStop(0.5, '#FB7185');
lotusGrad.addColorStop(1, '#9F1239');
ctx.fillStyle = lotusGrad;
ctx.strokeStyle = '#FFFBEB';
ctx.lineWidth = 0.85;
ctx.beginPath();
ctx.moveTo(6, 34);
ctx.bezierCurveTo(8.5, 26, 16, 25.5, 20, 34);
ctx.bezierCurveTo(16, 39.5, 9.5, 38.5, 6, 34);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(42, 34);
ctx.bezierCurveTo(39.5, 26, 32, 25.5, 28, 34);
ctx.bezierCurveTo(32, 39.5, 38.5, 38.5, 42, 34);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(18.5, 37);
ctx.bezierCurveTo(20.5, 28.5, 27.5, 28.5, 29.5, 37);
ctx.bezierCurveTo(26.5, 42.5, 21.5, 42.5, 18.5, 37);
ctx.fill();
ctx.stroke();
ctx.shadowColor = 'rgba(120, 53, 15, 0.38)';
ctx.shadowBlur = 2.8 * scale;
ctx.shadowOffsetY = 1.2 * scale;
const handGrad = ctx.createLinearGradient(16, 9, 32, 35);
handGrad.addColorStop(0, '#FFFBEB');
handGrad.addColorStop(0.32, '#FDE68A');
handGrad.addColorStop(0.68, '#D97706');
handGrad.addColorStop(1, '#92400E');
ctx.fillStyle = handGrad;
ctx.strokeStyle = '#78350F';
ctx.lineWidth = 0.95;
ctx.beginPath();
ctx.moveTo(23.5, 9.5);
ctx.bezierCurveTo(21.2, 10.2, 19.6, 15.5, 17.6, 21.8);
ctx.bezierCurveTo(16.3, 25.8, 17.2, 31.2, 20.5, 34.4);
ctx.lineTo(23.5, 35.4);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(24.5, 9.5);
ctx.bezierCurveTo(26.8, 10.2, 28.4, 15.5, 30.4, 21.8);
ctx.bezierCurveTo(31.7, 25.8, 30.8, 31.2, 27.5, 34.4);
ctx.lineTo(24.5, 35.4);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.strokeStyle = '#FFFBEB';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(24, 10);
ctx.lineTo(24, 35.2);
ctx.stroke();
const cuffGrad = ctx.createLinearGradient(19, 34, 29, 37);
cuffGrad.addColorStop(0, '#FEF08A');
cuffGrad.addColorStop(0.5, '#D97706');
cuffGrad.addColorStop(1, '#78350F');
ctx.fillStyle = cuffGrad;
ctx.strokeStyle = '#78350F';
ctx.lineWidth = 0.7;
ctx.fillRect(19.2, 34.1, 9.6, 2.7);
ctx.strokeRect(19.2, 34.1, 9.6, 2.7);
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
const iconSize = 42 * scale;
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
