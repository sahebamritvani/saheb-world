function drawRoyalFiligreeFrame(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
borderColor: string,
cornerColor: string
): void {
const padOuter = Math.round(Math.min(width, height) * 0.032);
const padInner = padOuter + 10;
ctx.save();
ctx.strokeStyle = borderColor;
ctx.lineWidth = 3;
ctx.strokeRect(padOuter, padOuter, width - padOuter * 2, height - padOuter * 2);
ctx.lineWidth = 1.2;
ctx.strokeRect(padInner, padInner, width - padInner * 2, height - padInner * 2);
const corners = Array.of(
{ cx: padInner, cy: padInner, sx: 1, sy: 1 },
{ cx: width - padInner, cy: padInner, sx: -1, sy: 1 },
{ cx: padInner, cy: height - padInner, sx: 1, sy: -1 },
{ cx: width - padInner, cy: height - padInner, sx: -1, sy: -1 }
);
ctx.strokeStyle = cornerColor;
ctx.fillStyle = cornerColor;
ctx.lineWidth = 2;
for (const c of corners) {
ctx.save();
ctx.translate(c.cx, c.cy);
ctx.scale(c.sx, c.sy);
ctx.beginPath();
ctx.moveTo(0, 44);
ctx.bezierCurveTo(2, 18, 18, 2, 44, 0);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(8, 8);
ctx.bezierCurveTo(22, 8, 28, 16, 24, 24);
ctx.bezierCurveTo(20, 30, 12, 28, 12, 22);
ctx.stroke();
ctx.beginPath();
ctx.arc(6, 6, 3.2, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
ctx.restore();
}
function drawSubtleMandalaWatermark(
ctx: CanvasRenderingContext2D,
cx: number,
cy: number,
maxR: number,
strokeColor: string
): void {
ctx.save();
ctx.translate(cx, cy);
ctx.strokeStyle = strokeColor;
ctx.lineWidth = 1.2;
for (let r = maxR * 0.35; r <= maxR; r += maxR * 0.22) {
ctx.beginPath();
ctx.arc(0, 0, r, 0, Math.PI * 2);
ctx.stroke();
}
const petals = 16;
for (let i = 0; i < petals; i++) {
const angle = (Math.PI * 2 * i) / petals;
ctx.save();
ctx.rotate(angle);
ctx.beginPath();
ctx.moveTo(0, -maxR * 0.35);
ctx.quadraticCurveTo(maxR * 0.14, -maxR * 0.68, 0, -maxR);
ctx.quadraticCurveTo(-maxR * 0.14, -maxR * 0.68, 0, -maxR * 0.35);
ctx.stroke();
ctx.restore();
}
ctx.restore();
}
export function drawReadabilityVignette(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
overlayOpacity: number
): void {
const alpha = Math.min(overlayOpacity * 0.45, 0.38);
const radial = ctx.createRadialGradient(
width / 2,
height * 0.48,
width * 0.22,
width / 2,
height * 0.48,
width * 0.85
);
radial.addColorStop(0, 'rgba(0, 0, 0, 0)');
radial.addColorStop(0.7, 'rgba(15, 8, 4, ' + (alpha * 0.5) + ')');
radial.addColorStop(1, 'rgba(15, 8, 4, ' + alpha + ')');
ctx.fillStyle = radial;
ctx.fillRect(0, 0, width, height);
}
export function drawRoyalBhojpatraArt(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
showBorder: boolean = true
): void {
const bg = ctx.createRadialGradient(
width / 2,
height * 0.45,
width * 0.1,
width / 2,
height * 0.45,
Math.max(width, height) * 0.78
);
bg.addColorStop(0, '#FFFDF7');
bg.addColorStop(0.55, '#F8EED8');
bg.addColorStop(1, '#E5CFA8');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, width, height);
drawSubtleMandalaWatermark(ctx, width / 2, height * 0.48, Math.min(width, height) * 0.34, 'rgba(180, 83, 9, 0.08)');
if (showBorder) {
drawRoyalFiligreeFrame(ctx, width, height, 'rgba(180, 83, 9, 0.55)', '#B45309');
}
}
export function drawImperialMaroonArt(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
showBorder: boolean = true
): void {
const bg = ctx.createRadialGradient(
width / 2,
height * 0.45,
width * 0.08,
width / 2,
height * 0.45,
Math.max(width, height) * 0.8
);
bg.addColorStop(0, '#5B111C');
bg.addColorStop(0.55, '#380910');
bg.addColorStop(1, '#1A0307');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, width, height);
drawSubtleMandalaWatermark(ctx, width / 2, height * 0.48, Math.min(width, height) * 0.36, 'rgba(253, 224, 71, 0.07)');
if (showBorder) {
drawRoyalFiligreeFrame(ctx, width, height, 'rgba(251, 191, 36, 0.65)', '#FDE047');
}
}
export function drawSatlokDivyaDhamArt(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
showBorder: boolean = true
): void {
const bg = ctx.createLinearGradient(0, 0, 0, height);
bg.addColorStop(0, '#FFFBEB');
bg.addColorStop(0.45, '#FEF3C7');
bg.addColorStop(0.82, '#FDE68A');
bg.addColorStop(1, '#F59E0B');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, width, height);
const halo = ctx.createRadialGradient(width / 2, height * 0.28, 10, width / 2, height * 0.28, width * 0.65);
halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
halo.addColorStop(0.5, 'rgba(253, 224, 71, 0.45)');
halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
ctx.fillStyle = halo;
ctx.fillRect(0, 0, width, height);
drawSubtleMandalaWatermark(ctx, width / 2, height * 0.48, Math.min(width, height) * 0.34, 'rgba(180, 83, 9, 0.09)');
if (showBorder) {
drawRoyalFiligreeFrame(ctx, width, height, 'rgba(180, 83, 9, 0.6)', '#B45309');
}
}
export function drawWhiteLotusSanctuaryArt(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
showBorder: boolean = true
): void {
const bg = ctx.createRadialGradient(
width / 2,
height * 0.42,
width * 0.1,
width / 2,
height * 0.42,
Math.max(width, height) * 0.82
);
bg.addColorStop(0, '#0F4C4A');
bg.addColorStop(0.55, '#072E2D');
bg.addColorStop(1, '#031717');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, width, height);
const lx = width / 2;
const ly = height * 0.82;
const lotusGlow = ctx.createRadialGradient(lx, ly, 8, lx, ly, width * 0.38);
lotusGlow.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
lotusGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.14)');
lotusGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = lotusGlow;
ctx.beginPath();
ctx.arc(lx, ly, width * 0.38, 0, Math.PI * 2);
ctx.fill();
drawSubtleMandalaWatermark(ctx, width / 2, height * 0.46, Math.min(width, height) * 0.34, 'rgba(253, 224, 71, 0.07)');
if (showBorder) {
drawRoyalFiligreeFrame(ctx, width, height, 'rgba(251, 191, 36, 0.58)', '#FDE047');
}
}
export function drawKabirChauraKashiArt(
ctx: CanvasRenderingContext2D,
width: number,
height: number,
showBorder: boolean = true
): void {
const bg = ctx.createLinearGradient(0, 0, 0, height);
bg.addColorStop(0, '#2C1409');
bg.addColorStop(0.45, '#4A2210');
bg.addColorStop(1, '#1C0B04');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, width, height);
const warmGlow = ctx.createRadialGradient(width / 2, height * 0.45, 20, width / 2, height * 0.45, width * 0.65);
warmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
warmGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = warmGlow;
ctx.fillRect(0, 0, width, height);
drawSubtleMandalaWatermark(ctx, width / 2, height * 0.48, Math.min(width, height) * 0.35, 'rgba(253, 224, 71, 0.08)');
if (showBorder) {
drawRoyalFiligreeFrame(ctx, width, height, 'rgba(245, 158, 11, 0.62)', '#FBBF24');
}
}
export const drawLahartaraPondArt = drawWhiteLotusSanctuaryArt;
export const drawMagharDhamArt = drawImperialMaroonArt;
export const drawBandhavgarhSadhanaArt = drawWhiteLotusSanctuaryArt;
export function drawProceduralWallpaper(
ctx: CanvasRenderingContext2D,
preset: string,
width: number,
height: number,
showBorder: boolean = true
): void {
const key = (preset || '').toLowerCase();
if (key.includes('bhojpatra') || key.includes('parchment') || key.includes('light')) {
drawRoyalBhojpatraArt(ctx, width, height, showBorder);
} else if (key.includes('satlok') || key.includes('dawn') || key.includes('sunrise') || key.includes('golden')) {
drawSatlokDivyaDhamArt(ctx, width, height, showBorder);
} else if (key.includes('lotus') || key.includes('lahartara') || key.includes('emerald') || key.includes('nature') || key.includes('forest')) {
drawWhiteLotusSanctuaryArt(ctx, width, height, showBorder);
} else if (key.includes('kashi') || key.includes('chaura') || key.includes('sandstone') || key.includes('samadhi')) {
drawKabirChauraKashiArt(ctx, width, height, showBorder);
} else {
drawImperialMaroonArt(ctx, width, height, showBorder);
}
}
