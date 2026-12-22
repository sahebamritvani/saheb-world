const SWAROOP_BAKED_SATYANAAM_RE =
  /satguruji_04|sahebji_04|sahebji_26|sahebji_21|sahebji_22|sahebji_33|sahebji_abed2609|charo_yug_sahebji|charoyug/i;

/**
 * Returns true if the given image asset already has "॥ सत्यनाम ॥" baked into its artwork
 * so card/wallpaper renderers omit any duplicate top Satyanaam header.
 */
export function doesImageHaveBakedSatyanaam(imgSrc?: string | null): boolean {
  if (!imgSrc) return false;
  return SWAROOP_BAKED_SATYANAAM_RE.test(imgSrc);
}

/**
 * Ornate double-line golden corner border with curved filigree scrollwork,
 * lotus flourishes, and corner jewels. Scales harmoniously across 1:1, 4:5, 9:16, and 16:9.
 */
export function drawOrnateDoubleGoldFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  borderColor: string = 'rgba(251, 191, 36, 0.78)',
  cornerColor: string = '#FDE047'
): void {
  const minDim = Math.min(width, height);
  const padOuter = Math.round(minDim * 0.032);
  const gap = Math.max(10, Math.round(minDim * 0.012));
  const padInner = padOuter + gap;
  const scrollLen = Math.max(40, Math.round(minDim * 0.056));

  ctx.save();
  // Outer refined gold frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(3, minDim * 0.0042);
  ctx.strokeRect(padOuter, padOuter, width - padOuter * 2, height - padOuter * 2);

  // Inner delicate gold frame
  ctx.lineWidth = Math.max(1.4, minDim * 0.0018);
  ctx.globalAlpha = 0.78;
  ctx.strokeRect(padInner, padInner, width - padInner * 2, height - padInner * 2);
  ctx.globalAlpha = 1;

  // Tiny center diamond accents on top & bottom edges
  const midX = width / 2;
  const drawEdgeDiamond = (cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = cornerColor;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  };
  drawEdgeDiamond(midX, padOuter, Math.max(3.5, minDim * 0.0045));
  drawEdgeDiamond(midX, height - padOuter, Math.max(3.5, minDim * 0.0045));

  // Ornate scrollwork in all four corners
  const corners = [
    { cx: padInner, cy: padInner, sx: 1, sy: 1 },
    { cx: width - padInner, cy: padInner, sx: -1, sy: 1 },
    { cx: padInner, cy: height - padInner, sx: 1, sy: -1 },
    { cx: width - padInner, cy: height - padInner, sx: -1, sy: -1 },
  ];

  ctx.strokeStyle = cornerColor;
  ctx.fillStyle = cornerColor;
  ctx.lineWidth = Math.max(1.8, minDim * 0.0024);
  ctx.lineCap = 'round';

  for (const c of corners) {
    ctx.save();
    ctx.translate(c.cx, c.cy);
    ctx.scale(c.sx, c.sy);

    // Outer sweeping filigree arc
    ctx.beginPath();
    ctx.moveTo(0, scrollLen);
    ctx.bezierCurveTo(scrollLen * 0.06, scrollLen * 0.34, scrollLen * 0.34, scrollLen * 0.06, scrollLen, 0);
    ctx.stroke();

    // Inner curl flourish
    ctx.beginPath();
    ctx.moveTo(scrollLen * 0.14, scrollLen * 0.14);
    ctx.bezierCurveTo(scrollLen * 0.42, scrollLen * 0.14, scrollLen * 0.52, scrollLen * 0.34, scrollLen * 0.4, scrollLen * 0.46);
    ctx.bezierCurveTo(scrollLen * 0.28, scrollLen * 0.56, scrollLen * 0.18, scrollLen * 0.44, scrollLen * 0.28, scrollLen * 0.34);
    ctx.stroke();

    // Side lotus bud finials
    ctx.beginPath();
    ctx.arc(scrollLen * 0.12, scrollLen * 0.12, Math.max(3, minDim * 0.0038), 0, Math.PI * 2);
    ctx.fill();

    // Outer corner jewel
    ctx.beginPath();
    ctx.arc(-gap * 0.99, -gap * 0.99, Math.max(3.5, minDim * 0.0046), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

export interface BlendedSwaroopOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  canvasBgColor?: string;
  haloColor?: string;
  archStrokeColor?: string;
  orientation?: 'top' | 'left';
}

/**
 * Seamlessly blends a Sacred Swaroop portrait onto the card's dark/warm velvet canvas
 * using a soft arched vignette + feathered alpha mask, warm radial halo, and delicate
 * golden arched filigree — completely eliminating the harsh "pasted-on rectangular sticker" look.
 */
export function drawBlendedSacredSwaroop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  opts: BlendedSwaroopOptions
): void {
  const {
    x,
    y,
    w,
    h,
    haloColor = 'rgba(251, 191, 36, 0.32)',
    archStrokeColor = 'rgba(253, 224, 71, 0.48)',
    orientation = 'left',
  } = opts;

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let dw = w;
  let dh = h;
  if (imgRatio > boxRatio) {
    dw = w;
    dh = w / imgRatio;
  } else {
    dh = h;
    dw = h * imgRatio;
  }
  const dx = Math.round(x + (w - dw) / 2);
  const dy = Math.round(y + (h - dh) / 2);
  const iw = Math.max(2, Math.round(dw));
  const ih = Math.max(2, Math.round(dh));
  const cx = dx + iw / 2;
  const cy = dy + ih / 2;

  // 1. Soft radiant golden halo behind the Swaroop zone
  ctx.save();
  const haloR = Math.max(iw, ih) * 0.78;
  const halo = ctx.createRadialGradient(cx, cy, Math.min(iw, ih) * 0.08, cx, cy, haloR);
  halo.addColorStop(0, haloColor);
  halo.addColorStop(0.45, 'rgba(217, 119, 6, 0.14)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Render portrait onto an offscreen canvas with soft feathered arch/vignette alpha mask
  const off = document.createElement('canvas');
  off.width = iw;
  off.height = ih;
  const octx = off.getContext('2d');

  if (octx) {
    // Slightly inset source crop (1.8%) to trim any thin outer parchment line baked into the asset
    const sx = Math.round(img.naturalWidth * 0.018);
    const sy = Math.round(img.naturalHeight * 0.012);
    const sw = Math.max(1, img.naturalWidth - sx * 2);
    const sh = Math.max(1, img.naturalHeight - Math.round(img.naturalHeight * 0.032));

    octx.drawImage(img, sx, sy, sw, sh, 0, 0, iw, ih);

    // Subtle warm-toned tint harmonize along outer edges using destination-in feathered mask
    octx.globalCompositeOperation = 'destination-in';

    // Horizontal edge feathering (so left/right dissolve smoothly into velvet canvas)
    const hMask = octx.createLinearGradient(0, 0, iw, 0);
    hMask.addColorStop(0, 'rgba(0,0,0,0)');
    hMask.addColorStop(0.11, 'rgba(0,0,0,0.88)');
    hMask.addColorStop(0.18, 'rgba(0,0,0,1)');
    hMask.addColorStop(0.82, 'rgba(0,0,0,1)');
    hMask.addColorStop(0.89, 'rgba(0,0,0,0.88)');
    hMask.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = hMask;
    octx.fillRect(0, 0, iw, ih);

    // Vertical edge feathering (preserves top header clearly while gently blending into lower canvas)
    const vMask = octx.createLinearGradient(0, 0, 0, ih);
    vMask.addColorStop(0, 'rgba(0,0,0,0)');
    vMask.addColorStop(0.08, 'rgba(0,0,0,0.92)');
    vMask.addColorStop(0.14, 'rgba(0,0,0,1)');
    vMask.addColorStop(0.82, 'rgba(0,0,0,1)');
    vMask.addColorStop(0.92, 'rgba(0,0,0,0.68)');
    vMask.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = vMask;
    octx.fillRect(0, 0, iw, ih);

    // Soft radial dome feathering to remove all sharp rectangular corners
    const cornerMask = octx.createRadialGradient(
      iw * 0.5,
      ih * 0.48,
      Math.min(iw, ih) * 0.34,
      iw * 0.5,
      ih * 0.5,
      Math.max(iw, ih) * 0.68
    );
    cornerMask.addColorStop(0, 'rgba(0,0,0,1)');
    cornerMask.addColorStop(0.76, 'rgba(0,0,0,0.92)');
    cornerMask.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = cornerMask;
    octx.fillRect(0, 0, iw, ih);

    octx.globalCompositeOperation = 'source-over';

    // Composite seamlessly onto main canvas
    ctx.save();
    ctx.drawImage(off, dx, dy, iw, ih);
    ctx.restore();
  } else {
    ctx.drawImage(img, dx, dy, iw, ih);
  }

  // 3. Delicate warm vignette around the arched frame to bind Swaroop into dark canvas
  ctx.save();
  const bindVignette = ctx.createRadialGradient(
    cx,
    cy,
    Math.min(iw, ih) * 0.32,
    cx,
    cy,
    Math.max(iw, ih) * 0.66
  );
  bindVignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  bindVignette.addColorStop(0.78, 'rgba(24, 10, 6, 0.14)');
  bindVignette.addColorStop(1, 'rgba(15, 6, 4, 0.44)');
  ctx.fillStyle = bindVignette;
  ctx.fillRect(dx - 8, dy - 8, iw + 16, ih + 16);
  ctx.restore();

  // 4. Refined golden inner halo arch (graceful curved dome, NEVER a harsh rectangle)
  ctx.save();
  const archInset = Math.max(4, Math.min(iw, ih) * 0.028);
  const ax = dx + archInset;
  const ay = dy + archInset;
  const aw = iw - archInset * 2;
  const ah = ih - archInset * 2;
  const archRadius = Math.min(aw * 0.46, ah * 0.24);

  ctx.strokeStyle = archStrokeColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah * 0.88);
  ctx.lineTo(ax, ay + archRadius);
  ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay);
  ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + archRadius);
  ctx.lineTo(ax + aw, ay + ah * 0.88);
  ctx.stroke();

  // Subtle decorative golden divider separating Swaroop zone from adjacent text zone
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.26)';
  ctx.lineWidth = 1.2;
  if (orientation === 'top') {
    const lineY = dy + ih + 8;
    const lineGrad = ctx.createLinearGradient(cx - iw * 0.42, lineY, cx + iw * 0.42, lineY);
    lineGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
    lineGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.55)');
    lineGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.beginPath();
    ctx.moveTo(cx - iw * 0.42, lineY);
    ctx.lineTo(cx + iw * 0.42, lineY);
    ctx.stroke();
  } else {
    const lineX = dx + iw + 10;
    const lineGrad = ctx.createLinearGradient(lineX, dy + ih * 0.14, lineX, dy + ih * 0.86);
    lineGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
    lineGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.42)');
    lineGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.beginPath();
    ctx.moveTo(lineX, dy + ih * 0.14);
    ctx.lineTo(lineX, dy + ih * 0.86);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Compact Lotus Mandala medallion placed cleanly in the upper header zone
 * (never centered behind Sakhi/Vani text).
 */
function drawUpperLotusMedallion(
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
  for (const frac of [0.42, 0.72, 1]) {
    ctx.beginPath();
    ctx.arc(0, 0, maxR * frac, 0, Math.PI * 2);
    ctx.stroke();
  }
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const angle = (Math.PI * 2 * i) / petals;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -maxR * 0.36);
    ctx.quadraticCurveTo(maxR * 0.18, -maxR * 0.68, 0, -maxR);
    ctx.quadraticCurveTo(-maxR * 0.18, -maxR * 0.68, 0, -maxR * 0.36);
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
  radial.addColorStop(0.7, 'rgba(15, 8, 4, ' + alpha * 0.5 + ')');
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

  // Subtle medallion cleanly in upper zone (leaves center pure & unobstructed)
  drawUpperLotusMedallion(
    ctx,
    width / 2,
    Math.min(width, height) * 0.13,
    Math.min(width, height) * 0.068,
    'rgba(180, 83, 9, 0.14)'
  );
  if (showBorder) {
    drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(180, 83, 9, 0.62)', '#B45309');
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

  drawUpperLotusMedallion(
    ctx,
    width / 2,
    Math.min(width, height) * 0.13,
    Math.min(width, height) * 0.072,
    'rgba(253, 224, 71, 0.12)'
  );
  if (showBorder) {
    drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(251, 191, 36, 0.72)', '#FDE047');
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

  const halo = ctx.createRadialGradient(
    width / 2,
    height * 0.18,
    10,
    width / 2,
    height * 0.18,
    width * 0.55
  );
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  halo.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
  halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  drawUpperLotusMedallion(
    ctx,
    width / 2,
    Math.min(width, height) * 0.13,
    Math.min(width, height) * 0.068,
    'rgba(180, 83, 9, 0.13)'
  );
  if (showBorder) {
    drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(180, 83, 9, 0.65)', '#B45309');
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
    height * 0.45,
    width * 0.1,
    width / 2,
    height * 0.45,
    Math.max(width, height) * 0.82
  );
  bg.addColorStop(0, '#0F4C4A');
  bg.addColorStop(0.55, '#072E2D');
  bg.addColorStop(1, '#031717');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Clean subtle lotus medallion strictly in lower footer edge glow (zero text overlap)
  const lx = width / 2;
  const ly = height * 0.93;
  const lotusGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, Math.min(width, height) * 0.22);
  lotusGlow.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  lotusGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.10)');
  lotusGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lotusGlow;
  ctx.beginPath();
  ctx.arc(lx, ly, Math.min(width, height) * 0.22, 0, Math.PI * 2);
  ctx.fill();

  drawUpperLotusMedallion(
    ctx,
    width / 2,
    Math.min(width, height) * 0.13,
    Math.min(width, height) * 0.068,
    'rgba(253, 224, 71, 0.11)'
  );
  if (showBorder) {
    drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(251, 191, 36, 0.68)', '#FDE047');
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

  const warmGlow = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    20,
    width / 2,
    height * 0.45,
    width * 0.65
  );
  warmGlow.addColorStop(0, 'rgba(251, 191, 36, 0.16)');
  warmGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = warmGlow;
  ctx.fillRect(0, 0, width, height);

  drawUpperLotusMedallion(
    ctx,
    width / 2,
    Math.min(width, height) * 0.13,
    Math.min(width, height) * 0.072,
    'rgba(253, 224, 71, 0.12)'
  );
  if (showBorder) {
    drawOrnateDoubleGoldFrame(ctx, width, height, 'rgba(245, 158, 11, 0.7)', '#FBBF24');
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
