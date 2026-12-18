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
ctx.translate(-32, -20);
const glow = ctx.createRadialGradient(47, 19, 2, 47, 19, 16);
glow.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
ctx.fillStyle = glow;
ctx.beginPath();
ctx.arc(47, 19, 16, 0, Math.PI * 2);
ctx.fill();
const goldGrad = ctx.createLinearGradient(6, 8, 58, 32);
goldGrad.addColorStop(0, '#FFFBEB');
goldGrad.addColorStop(0.28, '#FDE047');
goldGrad.addColorStop(0.62, '#D97706');
goldGrad.addColorStop(1, '#78350F');
ctx.shadowColor = 'rgba(69, 26, 3, 0.42)';
ctx.shadowBlur = 3.5 * scale;
ctx.shadowOffsetY = 1.4 * scale;
ctx.strokeStyle = goldGrad;
ctx.lineCap = 'round';
ctx.lineWidth = 2.7;
ctx.beginPath();
ctx.moveTo(58, 21);
ctx.bezierCurveTo(50, 21, 45, 13.5, 37, 15.5);
ctx.bezierCurveTo(31, 17, 29, 25, 22, 26);
ctx.bezierCurveTo(14, 27, 8, 22, 10, 15);
ctx.bezierCurveTo(11.5, 10.5, 17, 11.5, 16.5, 16);
ctx.stroke();
ctx.lineWidth = 1.9;
ctx.beginPath();
ctx.moveTo(55, 21);
ctx.bezierCurveTo(49, 27.5, 41, 31.5, 33, 28.8);
ctx.bezierCurveTo(27, 26.8, 23, 32.5, 17, 31.8);
ctx.bezierCurveTo(12.5, 31.2, 11, 27.5, 14, 25.5);
ctx.stroke();
const leafGrad = ctx.createLinearGradient(22, 9, 42, 33);
leafGrad.addColorStop(0, '#34D399');
leafGrad.addColorStop(0.55, '#059669');
leafGrad.addColorStop(1, '#064E3B');
ctx.fillStyle = leafGrad;
ctx.strokeStyle = '#FDE047';
ctx.lineWidth = 0.85;
ctx.beginPath();
ctx.moveTo(37, 15);
ctx.bezierCurveTo(32, 8.5, 24.5, 7.5, 21.5, 12);
ctx.bezierCurveTo(26.5, 14.5, 31.5, 15.5, 37, 15);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(43, 25);
ctx.bezierCurveTo(40.5, 31.5, 34, 34.5, 29.5, 31.2);
ctx.bezierCurveTo(34, 28, 37.5, 26, 43, 25);
ctx.fill();
ctx.stroke();
ctx.fillStyle = goldGrad;
ctx.beginPath();
ctx.arc(59.5, 21, 2.2, 0, Math.PI * 2);
ctx.arc(7, 21, 1.8, 0, Math.PI * 2);
ctx.fill();
ctx.translate(47, 19);
const roseOuter = ctx.createRadialGradient(-2.5, -2.5, 1, 0, 0, 10.5);
roseOuter.addColorStop(0, '#FDA4AF');
roseOuter.addColorStop(0.5, '#E11D48');
roseOuter.addColorStop(1, '#881337');
ctx.fillStyle = roseOuter;
ctx.strokeStyle = '#FECDD3';
ctx.lineWidth = 0.45;
const petals: [number, number, number][] = [
[-4.2, -3.2, 6.8],
[4.6, -2.6, 6.4],
[-1.2, 4.2, 6.5],
 [4.2, 3.6, 5.8],
];
petals.forEach(([px, py, pr]) => {
ctx.beginPath();
ctx.arc(px, py, pr, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
});
const roseInner = ctx.createRadialGradient(-1.2, -1.2, 0.5, 0, 0, 6.2);
roseInner.addColorStop(0, '#FFF1F2');
roseInner.addColorStop(0.5, '#FB7185');
roseInner.addColorStop(1, '#BE123C');
ctx.fillStyle = roseInner;
ctx.beginPath();
ctx.arc(0, 0.4, 5.4, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#FEF08A';
ctx.beginPath();
ctx.arc(0.2, 0.2, 1.4, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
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
font: opts.fontSize ? bold ${opts.fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif : undefined,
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
halo.addColorStop(0.45, 'rgba(253, 224, 71, 0.55)');
halo.addColorStop(1, 'rgba(217, 119, 6, 0)');
ctx.fillStyle = halo;
ctx.beginPath();
ctx.arc(24, 19, 21, 0, Math.PI * 2);
ctx.fill();
ctx.save();
ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
ctx.lineWidth = 0.75;
for (let i = 0; i < 16; i++) {
const angle = (i * Math.PI * 2) / 16;
ctx.beginPath();
ctx.moveTo(24 + Math.cos(angle) * 10, 19 + Math.sin(angle) * 10);
ctx.lineTo(24 + Math.cos(angle) * 18.5, 19 + Math.sin(angle) * 18.5);
ctx.stroke();
}
ctx.restore();
const lotusGrad = ctx.createLinearGradient(24, 26, 24, 42);
lotusGrad.addColorStop(0, '#FFF1F2');
lotusGrad.addColorStop(0.5, '#FB7185');
lotusGrad.addColorStop(1, '#9F1239');
ctx.fillStyle = lotusGrad;
ctx.strokeStyle = '#FECDD3';
ctx.lineWidth = 0.75;
ctx.beginPath();
ctx.moveTo(7, 34);
ctx.bezierCurveTo(9, 26.5, 16, 25.5, 20, 34);
ctx.bezierCurveTo(16, 39.5, 10, 38.5, 7, 34);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(41, 34);
ctx.bezierCurveTo(39, 26.5, 32, 25.5, 28, 34);
ctx.bezierCurveTo(32, 39.5, 38, 38.5, 41, 34);
ctx.fill();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(18.5, 37);
ctx.bezierCurveTo(20.5, 28.5, 27.5, 28.5, 29.5, 37);
ctx.bezierCurveTo(26.5, 42.5, 21.5, 42.5, 18.5, 37);
ctx.fill();
ctx.stroke();
ctx.shadowColor = 'rgba(120, 53, 15, 0.35)';
ctx.shadowBlur = 2.5 * scale;
ctx.shadowOffsetY = 1 * scale;
const handGrad = ctx.createLinearGradient(16, 9, 32, 35);
handGrad.addColorStop(0, '#FFFBEB');
handGrad.addColorStop(0.32, '#FDE68A');
handGrad.addColorStop(0.68, '#D97706');
handGrad.addColorStop(1, '#92400E');
ctx.fillStyle = handGrad;
ctx.strokeStyle = '#78350F';
ctx.lineWidth = 0.9;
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
ctx.lineWidth = 0.95;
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
ctx.lineWidth = 0.65;
ctx.fillRect(19.2, 34.1, 9.6, 2.6);
ctx.strokeRect(19.2, 34.1, 9.6, 2.6);
ctx.restore();
}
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
font: opts.fontSize ? bold ${opts.fontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif : undefined,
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
