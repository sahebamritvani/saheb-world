/**
 * 🎨 Sacred Offline HTML5 Canvas Art Engine for 'Saheb World'
 * 100% Offline, high-resolution procedural drawing of Satguru Kabir Saheb Dhams,
 * Sacred Gardens, Serene Nature, and Ashtakamal Sacred Geometry.
 */

export function drawReadabilityVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  overlayOpacity: number
): void {
  // 1. Vertical linear vignette (darkened top & bottom for pinned headers/footers)
  const vignette = ctx.createLinearGradient(0, 0, 0, height);
  const alphaTop = Math.min(overlayOpacity * 1.1, 0.72);
  const alphaMid = Math.min(overlayOpacity * 0.45, 0.50);
  const alphaBottom = Math.min(overlayOpacity + 0.32, 0.95);

  vignette.addColorStop(0, `rgba(10, 6, 4, ${alphaTop})`);
  vignette.addColorStop(0.18, `rgba(10, 6, 4, ${alphaMid})`);
  vignette.addColorStop(0.50, `rgba(10, 6, 4, ${alphaMid * 0.75})`);
  vignette.addColorStop(0.80, `rgba(10, 6, 4, ${alphaMid * 1.4})`);
  vignette.addColorStop(1, `rgba(10, 6, 4, ${alphaBottom})`);

  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft center radial vignette to lift text contrast
  const radial = ctx.createRadialGradient(
    width / 2,
    height * 0.46,
    width * 0.15,
    width / 2,
    height * 0.46,
    width * 0.75
  );
  radial.addColorStop(0, 'rgba(0, 0, 0, 0.12)');
  radial.addColorStop(0.65, 'rgba(0, 0, 0, 0.35)');
  radial.addColorStop(1, 'rgba(0, 0, 0, 0.65)');

  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);
}

// 🏛️ 1. काशी लहरतारा सरोवर (Lahartara Sacred Pond, Kashi)
export function drawLahartaraPondArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Dawn sky to tranquil sacred water
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#01121C');
  bg.addColorStop(0.28, '#042838');
  bg.addColorStop(0.48, '#0A4C5D');
  bg.addColorStop(0.72, '#083B47');
  bg.addColorStop(1, '#031E24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Dawn horizon glow & sun
  const sunX = width * 0.68;
  const sunY = height * 0.38;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, width * 0.65);
  sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  sunGrad.addColorStop(0.25, 'rgba(245, 158, 11, 0.30)');
  sunGrad.addColorStop(0.6, 'rgba(56, 189, 248, 0.15)');
  sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, width * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Sun disc
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFBEB';
  ctx.shadowColor = '#FDE047';
  ctx.shadowBlur = 30;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Distant Kashi ghat pavilions & stone steps silhouette (horizon ~ 44%)
  const ghatY = height * 0.44;
  ctx.fillStyle = '#031E2A';
  ctx.beginPath();
  ctx.moveTo(0, ghatY);
  // Stepped ghat platforms and pavilions
  ctx.lineTo(width * 0.15, ghatY);
  ctx.lineTo(width * 0.15, ghatY - 25);
  ctx.lineTo(width * 0.22, ghatY - 25);
  ctx.lineTo(width * 0.22, ghatY);
  ctx.lineTo(width * 0.32, ghatY);
  // Central dome chhatri silhouette
  ctx.lineTo(width * 0.32, ghatY - 45);
  ctx.arc(width * 0.35, ghatY - 45, 20, Math.PI, 0, false);
  ctx.lineTo(width * 0.38, ghatY);
  ctx.lineTo(width * 0.60, ghatY);
  ctx.lineTo(width * 0.60, ghatY - 18);
  ctx.lineTo(width * 0.70, ghatY - 18);
  ctx.lineTo(width * 0.70, ghatY);
  ctx.lineTo(width, ghatY);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Water body overlay
  const waterGrad = ctx.createLinearGradient(0, ghatY, 0, height);
  waterGrad.addColorStop(0, 'rgba(6, 44, 56, 0.88)');
  waterGrad.addColorStop(0.5, 'rgba(8, 60, 72, 0.92)');
  waterGrad.addColorStop(1, 'rgba(2, 24, 32, 0.96)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, ghatY, width, height - ghatY);

  // Shimmering golden sun path on water
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 3;
  for (let y = ghatY + 20; y < height * 0.82; y += 18) {
    const waveW = ((y - ghatY) / (height - ghatY)) * 260 + 40;
    const offset = Math.sin(y * 0.05) * 15;
    ctx.beginPath();
    ctx.moveTo(sunX - waveW / 2 + offset, y);
    ctx.lineTo(sunX + waveW / 2 + offset, y);
    ctx.stroke();
  }

  // Foreground Ghat Steps (bottom right & left)
  ctx.fillStyle = '#021822';
  for (let s = 0; s < 4; s++) {
    const stepH = 26;
    const curY = height - (4 - s) * stepH;
    ctx.fillRect(0, curY, width * (0.35 - s * 0.06), stepH);
  }

  // Floating Emerald Lotus Pads
  const drawLilyPad = (x: number, y: number, r: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.25, Math.PI * 1.95, false);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#063A29';
    ctx.fill();
    ctx.strokeStyle = '#0E6246';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Radiating leaf veins
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 1.5;
    for (let a = 0.5; a < Math.PI * 1.8; a += 0.4) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (r * 0.88), Math.sin(a) * (r * 0.88));
      ctx.stroke();
    }
    ctx.restore();
  };

  drawLilyPad(width * 0.22, height * 0.86, 75);
  drawLilyPad(width * 0.42, height * 0.89, 58);
  drawLilyPad(width * 0.78, height * 0.84, 82);
  drawLilyPad(width * 0.88, height * 0.78, 50);

  // Sacred Blooming White Lotus (Lahartara Lotus Bloom)
  const drawWhiteLotus = (cx: number, cy: number, size: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Glowing aura
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, size * 1.6);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
    glow.addColorStop(0.4, 'rgba(254, 240, 138, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Petals outer layer (blush pink tips)
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      const angle = (Math.PI * 2 * i) / petals;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.35, -size * 0.85, 0, -size);
      ctx.quadraticCurveTo(-size * 0.35, -size * 0.85, 0, 0);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 241, 242, 0.95)' : 'rgba(254, 226, 226, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Inner petals pure white
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + 0.35;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.25, -size * 0.55, 0, -size * 0.72);
      ctx.quadraticCurveTo(-size * 0.25, -size * 0.55, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    // Golden pollen center
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };

  drawWhiteLotus(width * 0.26, height * 0.85, 48);
  drawWhiteLotus(width * 0.82, height * 0.82, 42);
}

// 🏛️ 2. मगहर निर्वाण स्थली (Maghar Nirvana Sthal)
export function drawMagharDhamArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Morning serene sky bathed in golden sunlight
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#1C0D05');
  sky.addColorStop(0.32, '#481E09');
  sky.addColorStop(0.55, '#853C12');
  sky.addColorStop(0.78, '#B4571A');
  sky.addColorStop(1, '#1A0E07');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Diagonal soft sun rays breaking through sky
  ctx.save();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(width * 0.8 + i * 40, 0);
    ctx.lineTo(width * 0.8 + (i + 1) * 60, 0);
    ctx.lineTo(width * 0.2 + (i + 1) * 120, height);
    ctx.lineTo(width * 0.2 + i * 100, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Horizon base line
  const groundY = height * 0.52;

  // Distant sacred trees silhouette
  ctx.fillStyle = '#1D0E07';
  for (let x = 0; x < width; x += 40) {
    const treeH = 30 + Math.sin(x * 0.1) * 15;
    ctx.beginPath();
    ctx.arc(x + 20, groundY - treeH / 2, treeH / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Marble Samadhi Sthal Architecture (Classical white dome & sanctum)
  const domeCenterX = width * 0.5;
  const domeRadius = 75;
  const domeY = groundY - 60;

  // Ambient marble glow
  const marbleGlow = ctx.createRadialGradient(
    domeCenterX,
    domeY,
    10,
    domeCenterX,
    domeY,
    width * 0.45
  );
  marbleGlow.addColorStop(0, 'rgba(255, 251, 235, 0.40)');
  marbleGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.15)');
  marbleGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = marbleGlow;
  ctx.beginPath();
  ctx.arc(domeCenterX, domeY, width * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Main Marble Dome Structure
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.arc(domeCenterX, domeY, domeRadius, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Golden Kalash & Pinnacle atop dome
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(domeCenterX - 8, domeY - domeRadius);
  ctx.lineTo(domeCenterX + 8, domeY - domeRadius);
  ctx.lineTo(domeCenterX + 4, domeY - domeRadius - 35);
  ctx.lineTo(domeCenterX, domeY - domeRadius - 48);
  ctx.lineTo(domeCenterX - 4, domeY - domeRadius - 35);
  ctx.closePath();
  ctx.fill();

  // White Satyanaam Flag atop dome pinnacle (पावन श्वेत सत्यनाम ध्वज)
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(domeCenterX, domeY - domeRadius - 48);
  ctx.lineTo(domeCenterX + 35, domeY - domeRadius - 62);
  ctx.lineTo(domeCenterX, domeY - domeRadius - 76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red/Gold sacred symbol on white flag
  ctx.fillStyle = '#991B1B';
  ctx.font = 'bold 12px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('॥', domeCenterX + 16, domeY - domeRadius - 62);
  ctx.restore();

  // Dome facade base with arched pavilion
  const facadeW = 240;
  const facadeH = 65;
  ctx.fillStyle = '#FDF6E2';
  ctx.fillRect(domeCenterX - facadeW / 2, domeY, facadeW, facadeH);
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  ctx.strokeRect(domeCenterX - facadeW / 2, domeY, facadeW, facadeH);

  // Triple Arches
  for (let a = -1; a <= 1; a++) {
    const archX = domeCenterX + a * 65;
    ctx.fillStyle = '#261208';
    ctx.beginPath();
    ctx.arc(archX, domeY + 35, 18, Math.PI, 0, false);
    ctx.lineTo(archX + 18, domeY + facadeH);
    ctx.lineTo(archX - 18, domeY + facadeH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Side minarets / chhatris
  const drawChhatri = (cx: number) => {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(cx - 15, domeY - 20, 30, 85);
    ctx.beginPath();
    ctx.arc(cx, domeY - 20, 20, Math.PI, 0, false);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Kalash
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx, domeY - 45, 6, 0, Math.PI * 2);
    ctx.fill();
  };
  drawChhatri(domeCenterX - facadeW / 2 - 25);
  drawChhatri(domeCenterX + facadeW / 2 + 25);

  // Courtyard terrace
  ctx.fillStyle = '#180B05';
  ctx.fillRect(0, groundY + 5, width, height - groundY);
}

// 🏛️ 3. कबीर चौरा मठ मूलगादी (Kabir Chaura Math, Kashi)
export function drawKabirChauraKashiArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Warm heritage sandstone courtyard ambiance
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#160904');
  bg.addColorStop(0.35, '#39170A');
  bg.addColorStop(0.65, '#682912');
  bg.addColorStop(1, '#1A0B05');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Heritage Sandstone Architectural Archway (Framing upper view)
  const archW = width * 0.88;
  const archX = (width - archW) / 2;
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(archX, height * 0.35);
  ctx.lineTo(archX, height * 0.12);
  // Cusped Indian Mehrab Arch
  ctx.bezierCurveTo(archX, height * 0.04, width / 2 - 80, height * 0.04, width / 2, height * 0.02);
  ctx.bezierCurveTo(width / 2 + 80, height * 0.04, archX + archW, height * 0.04, archX + archW, height * 0.12);
  ctx.lineTo(archX + archW, height * 0.35);
  ctx.stroke();

  // Traditional flagstone courtyard lines converging in perspective
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.2)';
  ctx.lineWidth = 2;
  const vanishX = width / 2;
  const vanishY = height * 0.52;
  for (let lx = -width * 0.5; lx <= width * 1.5; lx += 110) {
    ctx.beginPath();
    ctx.moveTo(vanishX, vanishY);
    ctx.lineTo(lx, height);
    ctx.stroke();
  }

  // 5 Glowing Traditional Terracotta Diyas (Oil Lamps)
  const drawDiya = (dx: number, dy: number, scale: number) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(scale, scale);

    // Warm radial light pool
    const lightPool = ctx.createRadialGradient(0, -10, 5, 0, -10, 110);
    lightPool.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    lightPool.addColorStop(0.3, 'rgba(245, 158, 11, 0.40)');
    lightPool.addColorStop(0.7, 'rgba(217, 119, 6, 0.15)');
    lightPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lightPool;
    ctx.beginPath();
    ctx.arc(0, -10, 110, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta Clay Diya Bowl
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(0, 0, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Golden Diya Flame
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.quadraticCurveTo(-10, -22, 0, -34);
    ctx.quadraticCurveTo(10, -22, 7, -4);
    ctx.closePath();
    const flameGrad = ctx.createLinearGradient(0, -4, 0, -34);
    flameGrad.addColorStop(0, '#F59E0B');
    flameGrad.addColorStop(0.5, '#FEF08A');
    flameGrad.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = flameGrad;
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  };

  drawDiya(width * 0.15, height * 0.86, 1.1);
  drawDiya(width * 0.35, height * 0.90, 0.95);
  drawDiya(width * 0.65, height * 0.90, 0.95);
  drawDiya(width * 0.85, height * 0.86, 1.1);
  drawDiya(width * 0.50, height * 0.83, 1.25);
}

// 🏛️ 4A. बांधवगढ़ पावन साधना स्थली (Bandhavgarh Sacred Hills & Banyan Grove)
export function drawBandhavgarhSadhanaArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Misty emerald-gold forest dawn sky
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#041A12');
  sky.addColorStop(0.28, '#0A3323');
  sky.addColorStop(0.52, '#14532D');
  sky.addColorStop(0.75, '#0F3D24');
  sky.addColorStop(1, '#04150E');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Warm golden morning sun glow filtering behind Bandhavgarh hills
  const glowX = width * 0.72;
  const glowY = height * 0.36;
  const sunGlow = ctx.createRadialGradient(glowX, glowY, 15, glowX, glowY, width * 0.65);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.50)');
  sunGlow.addColorStop(0.32, 'rgba(245, 158, 11, 0.22)');
  sunGlow.addColorStop(0.7, 'rgba(16, 185, 129, 0.12)');
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(glowX, glowY, width * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal sunlight rays through forest mist
  ctx.save();
  ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(glowX - 40 + i * 35, 0);
    ctx.lineTo(glowX + 20 + i * 45, 0);
    ctx.lineTo(width * 0.15 + i * 110, height);
    ctx.lineTo(width * 0.05 + i * 95, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Layered lush green Bandhavgarh hills
  ctx.fillStyle = '#0D3B26';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.44);
  ctx.bezierCurveTo(width * 0.25, height * 0.36, width * 0.52, height * 0.45, width * 0.78, height * 0.37);
  ctx.bezierCurveTo(width * 0.90, height * 0.34, width * 0.96, height * 0.39, width, height * 0.42);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#08291A';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.52);
  ctx.bezierCurveTo(width * 0.28, height * 0.46, width * 0.58, height * 0.55, width, height * 0.48);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Rolling misty forest glade base
  const gladeGrad = ctx.createLinearGradient(0, height * 0.58, 0, height);
  gladeGrad.addColorStop(0, '#072417');
  gladeGrad.addColorStop(0.5, '#051B11');
  gladeGrad.addColorStop(1, '#03110A');
  ctx.fillStyle = gladeGrad;
  ctx.fillRect(0, height * 0.58, width, height * 0.42);

  // Ancient Sacred Banyan Tree (वट वृक्ष) framing side & canopy
  const treeX = width * 0.24;
  const baseGroundY = height * 0.78;
  const canopyY = height * 0.56;

  // Gnarled Banyan trunk and primary branches
  ctx.fillStyle = '#24140B';
  ctx.beginPath();
  ctx.moveTo(treeX - 38, baseGroundY);
  ctx.quadraticCurveTo(treeX - 24, (baseGroundY + canopyY) / 2, treeX - 18, canopyY);
  ctx.lineTo(treeX + 20, canopyY);
  ctx.quadraticCurveTo(treeX + 28, (baseGroundY + canopyY) / 2, treeX + 46, baseGroundY);
  ctx.closePath();
  ctx.fill();

  // Spreading banyan limbs
  ctx.strokeStyle = '#24140B';
  ctx.lineCap = 'round';
  const limbs = [
    [treeX, canopyY + 15, treeX - width * 0.16, canopyY - 35, 16],
    [treeX, canopyY + 10, treeX + width * 0.22, canopyY - 40, 18],
    [treeX + 8, canopyY + 25, treeX + width * 0.15, canopyY + 5, 11],
  ];
  limbs.forEach(([x1, y1, x2, y2, lw]) => {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, y1 - 24, x2, y2);
    ctx.stroke();
  });

  // Hanging aerial prop roots (वट जटाएँ)
  ctx.strokeStyle = 'rgba(68, 42, 24, 0.85)';
  ctx.lineWidth = 3.5;
  const aerialXs = [treeX - 95, treeX - 58, treeX + 48, treeX + 92, treeX + 135];
  aerialXs.forEach((ax, idx) => {
    ctx.beginPath();
    ctx.moveTo(ax, canopyY - 10 + (idx % 2) * 12);
    ctx.quadraticCurveTo(ax + (idx % 2 === 0 ? 6 : -6), (canopyY + baseGroundY) / 2, ax, baseGroundY - 6);
    ctx.stroke();
  });

  // Lush layered banyan foliage clusters
  const foliageClusters = [
    [treeX - 105, canopyY - 30, 62, '#064E3B'],
    [treeX - 35, canopyY - 58, 76, '#065F46'],
    [treeX + 45, canopyY - 52, 74, '#047857'],
    [treeX + 128, canopyY - 32, 65, '#065F46'],
    [treeX + 185, canopyY - 12, 48, '#064E3B'],
    [treeX, canopyY - 22, 64, '#065F46'],
  ] as const;
  foliageClusters.forEach(([fx, fy, fr, col]) => {
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // Subtle golden leaf highlights & fireflies in forest glade
  ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
  for (let i = 0; i < 24; i++) {
    const px = (Math.sin(i * 41) * 0.5 + 0.5) * width;
    const py = height * 0.45 + (Math.cos(i * 63) * 0.5 + 0.5) * (height * 0.45);
    ctx.beginPath();
    ctx.arc(px, py, i % 3 === 0 ? 2.8 : 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 🏛️ 4B. सत्यलोक दिव्य धाम (Satlok Golden-Cream Celestial Light Pavilion)
export function drawSatlokDivyaDhamArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Golden-cream celestial sky
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#2B1704');
  bg.addColorStop(0.28, '#5C310A');
  bg.addColorStop(0.55, '#92400E');
  bg.addColorStop(0.76, '#B45309');
  bg.addColorStop(1, '#261304');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const centerX = width * 0.5;
  const pavilionY = height * 0.50;

  // Radiant Satlok celestial aura behind pavilion
  const aura = ctx.createRadialGradient(centerX, pavilionY - 40, 20, centerX, pavilionY - 40, width * 0.68);
  aura.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
  aura.addColorStop(0.25, 'rgba(253, 230, 138, 0.48)');
  aura.addColorStop(0.58, 'rgba(245, 158, 11, 0.22)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(centerX, pavilionY - 40, width * 0.68, 0, Math.PI * 2);
  ctx.fill();

  // Celestial radiating light beams
  ctx.save();
  ctx.fillStyle = 'rgba(255, 251, 235, 0.10)';
  for (let b = 0; b < 12; b++) {
    const angle = (Math.PI * 2 * b) / 12;
    ctx.beginPath();
    ctx.moveTo(centerX, pavilionY - 50);
    ctx.lineTo(centerX + Math.cos(angle) * width, pavilionY - 50 + Math.sin(angle) * height);
    ctx.lineTo(centerX + Math.cos(angle + 0.09) * width, pavilionY - 50 + Math.sin(angle + 0.09) * height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Golden-cream celestial light pavilion (Main luminous dome + side chhatris)
  const domeR = 78;
  const domeTopY = pavilionY - 55;

  // Main ivory-cream dome with golden rim
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(centerX, domeTopY, domeR, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Golden lotus finial on main dome
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(centerX - 10, domeTopY - domeR);
  ctx.lineTo(centerX + 10, domeTopY - domeR);
  ctx.lineTo(centerX, domeTopY - domeR - 46);
  ctx.closePath();
  ctx.fill();

  // Side luminous chhatri pavilions
  [-132, 132].forEach((dx) => {
    const sx = centerX + dx;
    ctx.fillStyle = '#FEF7E0';
    ctx.beginPath();
    ctx.arc(sx, domeTopY + 18, 36, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillRect(sx - 24, domeTopY + 18, 48, 42);
    ctx.strokeRect(sx - 24, domeTopY + 18, 48, 42);
  });

  // Main pavilion colonnade terrace
  const colW = 240;
  const colH = 60;
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(centerX - colW / 2, domeTopY, colW, colH);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(centerX - colW / 2, domeTopY, colW, colH);

  // Five glowing celestial arches inside pavilion
  for (let a = -2; a <= 2; a++) {
    const ax = centerX + a * 44;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(ax, domeTopY + 26, 12, Math.PI, 0, false);
    ctx.lineTo(ax + 12, domeTopY + colH);
    ctx.lineTo(ax - 12, domeTopY + colH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Luminous marble stepped terrace & reflective celestial waters below
  const waterY = domeTopY + colH;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
  waterGrad.addColorStop(0, '#5C310A');
  waterGrad.addColorStop(0.5, '#3D1F06');
  waterGrad.addColorStop(1, '#1F0F03');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterY, width, height - waterY);

  // Shimmering golden light reflections on water
  ctx.strokeStyle = 'rgba(254, 243, 199, 0.42)';
  ctx.lineWidth = 3;
  for (let ry = waterY + 22; ry < height * 0.88; ry += 18) {
    const rw = ((ry - waterY) / (height - waterY)) * 280 + 80;
    ctx.beginPath();
    ctx.moveTo(centerX - rw / 2, ry);
    ctx.lineTo(centerX + rw / 2, ry);
    ctx.stroke();
  }
}

// 🌸 5. श्वेत कमल सरोवर (White Lotus Sanctuary - Crisp Pure White Blooming Lotuses)
export function drawWhiteLotusSanctuaryArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Serene turquoise-emerald pond water
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#04221C');
  bg.addColorStop(0.32, '#073B30');
  bg.addColorStop(0.68, '#0D5C4B');
  bg.addColorStop(1, '#031D17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft sunlit shimmer in upper water
  const topGlow = ctx.createRadialGradient(width * 0.5, height * 0.25, 20, width * 0.5, height * 0.25, width * 0.65);
  topGlow.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
  topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  // Water ripples around lotus clusters
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.24)';
  ctx.lineWidth = 2;
  [
    [width * 0.26, height * 0.80],
    [width * 0.76, height * 0.78],
    [width * 0.50, height * 0.86],
  ].forEach(([rx, ry]) => {
    for (let r = 65; r <= 185; r += 40) {
      ctx.beginPath();
      ctx.ellipse(rx, ry + 10, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Floating Emerald Lily Pads
  const drawLilyPad = (lx: number, ly: number, lr: number, rot: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(1, 0.68);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.arc(0, 0, lr, 0.28, Math.PI * 1.92, false);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#064E3B';
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
    ctx.lineWidth = 1.6;
    for (let a = 0.5; a < Math.PI * 1.85; a += 0.38) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * lr * 0.88, Math.sin(a) * lr * 0.88);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawLilyPad(width * 0.16, height * 0.82, 95, 0.4);
  drawLilyPad(width * 0.38, height * 0.86, 78, -0.5);
  drawLilyPad(width * 0.64, height * 0.85, 82, 0.8);
  drawLilyPad(width * 0.85, height * 0.80, 98, 2.2);
  drawLilyPad(width * 0.12, height * 0.16, 62, 1.1);
  drawLilyPad(width * 0.88, height * 0.16, 64, -1.2);

  // Sculpted Pure White Blooming Lotus Helper
  const drawPureWhiteLotus = (bx: number, by: number, bSize: number) => {
    ctx.save();
    ctx.translate(bx, by);

    const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, bSize * 1.9);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    halo.addColorStop(0.4, 'rgba(167, 243, 208, 0.28)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, bSize * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Outer broad white lotus petals
    for (let p = 0; p < 12; p++) {
      const a = (Math.PI * 2 * p) / 12;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(bSize * 0.42, -bSize * 0.72, 0, -bSize);
      ctx.quadraticCurveTo(-bSize * 0.42, -bSize * 0.72, 0, 0);
      ctx.fillStyle = p % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // Mid-layer upright crisp white petals
    for (let p = 0; p < 10; p++) {
      const a = (Math.PI * 2 * p) / 10 + 0.18;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(bSize * 0.30, -bSize * 0.58, 0, -bSize * 0.82);
      ctx.quadraticCurveTo(-bSize * 0.30, -bSize * 0.58, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Inner bright pure white crown petals
    for (let p = 0; p < 8; p++) {
      const a = (Math.PI * 2 * p) / 8 + 0.35;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(bSize * 0.22, -bSize * 0.40, 0, -bSize * 0.56);
      ctx.quadraticCurveTo(-bSize * 0.22, -bSize * 0.40, 0, 0);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.restore();
    }

    // Golden stamen seed pod center
    ctx.beginPath();
    ctx.arc(0, 0, bSize * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  };

  drawPureWhiteLotus(width * 0.24, height * 0.79, 64);
  drawPureWhiteLotus(width * 0.78, height * 0.78, 60);
  drawPureWhiteLotus(width * 0.50, height * 0.85, 50);
  drawPureWhiteLotus(width * 0.14, height * 0.15, 38);
  drawPureWhiteLotus(width * 0.86, height * 0.15, 38);
}

// 🌸 6. पारिजात व गुलाब उद्यान (Parijat & Rose Garden - Crisp Starry Parijat & Velvet Roses)
export function drawParijatRoseGardenArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Deep botanical garden wine-emerald gradient
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#1B070D');
  bg.addColorStop(0.38, '#3B0D19');
  bg.addColorStop(0.72, '#4A101E');
  bg.addColorStop(1, '#19060B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Quiet center clearing for text readability
  const clearing = ctx.createRadialGradient(
    width / 2,
    height * 0.46,
    width * 0.18,
    width / 2,
    height * 0.46,
    width * 0.75
  );
  clearing.addColorStop(0, 'rgba(12, 4, 8, 0.45)');
  clearing.addColorStop(1, 'rgba(12, 4, 8, 0.82)');
  ctx.fillStyle = clearing;
  ctx.fillRect(0, 0, width, height);

  // Leaf cluster helper
  const drawLeafCluster = (lx: number, ly: number, scale: number) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(scale, scale);
    [-0.7, 0, 0.7].forEach((rot) => {
      ctx.save();
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(16, -24, 0, -44);
      ctx.quadraticCurveTo(-16, -24, 0, 0);
      ctx.fillStyle = '#065F46';
      ctx.fill();
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  };

  // Sculpted Velvet Rose helper
  const drawRose = (rx: number, ry: number, size: number) => {
    ctx.save();
    ctx.translate(rx, ry);
    // Outer soft pink petals
    for (let p = 0; p < 7; p++) {
      const a = (Math.PI * 2 * p) / 7;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.45, Math.sin(a) * size * 0.45, size * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      ctx.strokeStyle = '#FDA4AF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    // Mid crimson spiral
    for (let p = 0; p < 5; p++) {
      const a = (Math.PI * 2 * p) / 5 + 0.4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.25, Math.sin(a) * size * 0.25, size * 0.40, 0, Math.PI * 2);
      ctx.fillStyle = '#BE123C';
      ctx.fill();
      ctx.strokeStyle = '#FECDD3';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // Deep rose heart
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = '#9F1239';
    ctx.fill();
    ctx.restore();
  };

  // Starry White Orange-Stemmed Parijat (हरसिंगार) helper
  const drawParijat = (px: number, py: number, size: number, angle: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);

    // Distinct orange-vermilion Parijat stem tube
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, size * 0.9);
    ctx.stroke();

    // 6 starry pointed white petals
    for (let p = 0; p < 6; p++) {
      const a = (Math.PI * 2 * p) / 6;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(size * 0.30, -size * 0.55, 0, -size * 0.95);
      ctx.quadraticCurveTo(-size * 0.30, -size * 0.55, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Bright orange Parijat center eye
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#EA580C';
    ctx.fill();
    ctx.strokeStyle = '#FDBA74';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  };

  // Top-left & Top-right corner garlands
  drawLeafCluster(70, 75, 1.3);
  drawRose(65, 65, 34);
  drawParijat(128, 62, 26, 0.35);
  drawParijat(72, 124, 24, -0.35);

  drawLeafCluster(width - 70, 75, 1.3);
  drawRose(width - 65, 65, 34);
  drawParijat(width - 128, 62, 26, -0.35);
  drawParijat(width - 72, 124, 24, 0.35);

  // Lower garden border alternating Velvet Roses & White Parijat blossoms
  const bottomCount = 9;
  for (let b = 0; b < bottomCount; b++) {
    const bx = 75 + ((width - 150) / (bottomCount - 1)) * b;
    const by = height - 70 + Math.sin(b * 1.4) * 18;
    drawLeafCluster(bx, by + 18, 1.0);
    if (b % 2 === 0) {
      drawRose(bx, by, 30);
    } else {
      drawParijat(bx, by, 26, b * 0.45);
    }
  }
}

// 🌿 7. ब्रह्म मुहूर्त सूर्योदय (Brahma Muhurta Dawn)
export function drawBrahmaMuhurtaDawnArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Cosmic twilight to golden sunrise
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#100726');
  sky.addColorStop(0.25, '#2D1148');
  sky.addColorStop(0.50, '#6B254A');
  sky.addColorStop(0.70, '#B45309');
  sky.addColorStop(0.85, '#F59E0B');
  sky.addColorStop(1, '#1A0C06');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Radiant rising sun disc
  const sunX = width * 0.5;
  const sunY = height * 0.44;

  const sunAura = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, width * 0.75);
  sunAura.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  sunAura.addColorStop(0.3, 'rgba(245, 158, 11, 0.45)');
  sunAura.addColorStop(0.7, 'rgba(217, 119, 6, 0.15)');
  sunAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunAura;
  ctx.beginPath();
  ctx.arc(sunX, sunY, width * 0.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF7';
  ctx.shadowColor = '#FDE047';
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Volumetric Sunbeams
  ctx.save();
  ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
  for (let beam = 0; beam < 8; beam++) {
    const angle = (Math.PI / 8) * beam + 0.1;
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + Math.cos(angle) * width, sunY - Math.sin(angle) * height);
    ctx.lineTo(sunX + Math.cos(angle + 0.12) * width, sunY - Math.sin(angle + 0.12) * height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Layered mountain silhouettes
  // Ridge 1 (Distant violet mist)
  ctx.fillStyle = '#31183E';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.50);
  ctx.bezierCurveTo(width * 0.3, height * 0.42, width * 0.6, height * 0.52, width, height * 0.46);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Ridge 2 (Midground blue-umber)
  ctx.fillStyle = '#1D2A3B';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.58);
  ctx.bezierCurveTo(width * 0.4, height * 0.50, width * 0.7, height * 0.62, width, height * 0.55);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // River in valley reflecting the golden sunrise
  const riverY = height * 0.64;
  ctx.fillStyle = '#0F1D2B';
  ctx.fillRect(0, riverY, width, height - riverY);

  // Golden river ripples
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.4)';
  ctx.lineWidth = 3;
  for (let ry = riverY + 20; ry < height * 0.88; ry += 16) {
    const rWidth = ((ry - riverY) / (height - riverY)) * 280 + 50;
    ctx.beginPath();
    ctx.moveTo(width / 2 - rWidth / 2, ry);
    ctx.lineTo(width / 2 + rWidth / 2, ry);
    ctx.stroke();
  }
}

// 🌿 8. चंद्रमा व शांत निर्झर (Moonlit Serenity)
export function drawMoonlitSerenityArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Midnight sapphire sky
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#010614');
  sky.addColorStop(0.35, '#05132B');
  sky.addColorStop(0.65, '#0C2248');
  sky.addColorStop(0.85, '#08172E');
  sky.addColorStop(1, '#020914');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Twinkling stars
  ctx.fillStyle = '#F8FAFC';
  for (let s = 0; s < 45; s++) {
    const sx = (Math.sin(s * 89) * 0.5 + 0.5) * width;
    const sy = (Math.cos(s * 47) * 0.5 + 0.5) * (height * 0.6);
    const sRadius = (s % 3 === 0 ? 2.5 : 1.5);
    ctx.globalAlpha = 0.4 + (s % 5) * 0.12;
    ctx.beginPath();
    ctx.arc(sx, sy, sRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // Luminous Full Moon (Upper Right)
  const moonX = width * 0.74;
  const moonY = height * 0.22;
  const moonRadius = 46;

  // Double Moon Halos
  const halo = ctx.createRadialGradient(moonX, moonY, moonRadius, moonX, moonY, moonRadius * 4.5);
  halo.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
  halo.addColorStop(0.5, 'rgba(186, 230, 253, 0.15)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius * 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Moon disc
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.shadowColor = '#BAE6FD';
  ctx.shadowBlur = 25;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Subtle lunar maria texture
  ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.beginPath();
  ctx.arc(moonX - 12, moonY - 8, 14, 0, Math.PI * 2);
  ctx.arc(moonX + 8, moonY + 12, 18, 0, Math.PI * 2);
  ctx.fill();

  // Lake in lower half
  const lakeY = height * 0.62;
  const lakeGrad = ctx.createLinearGradient(0, lakeY, 0, height);
  lakeGrad.addColorStop(0, '#041021');
  lakeGrad.addColorStop(1, '#010610');
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, lakeY, width, height - lakeY);

  // Silvery moonlight reflection trail on water
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.4)';
  ctx.lineWidth = 2.5;
  for (let my = lakeY + 15; my < height * 0.88; my += 14) {
    const trailW = ((my - lakeY) / (height - lakeY)) * 180 + 30;
    const waveShift = Math.sin(my * 0.08) * 12;
    ctx.beginPath();
    ctx.moveTo(moonX - trailW / 2 + waveShift, my);
    ctx.lineTo(moonX + trailW / 2 + waveShift, my);
    ctx.stroke();
  }

  // Graceful tree branch silhouette on upper left
  ctx.fillStyle = '#020612';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width * 0.25, height * 0.05, width * 0.35, height * 0.18, width * 0.28, height * 0.28);
  ctx.bezierCurveTo(width * 0.20, height * 0.22, width * 0.10, height * 0.15, 0, height * 0.20);
  ctx.closePath();
  ctx.fill();
}

// 💠 9. सत्यलोक अष्टकमल मंडल (Eight-Petal Lotus Mandala)
export function drawAshtakamalMandalaArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Imperial deep maroon & aged gold parchment
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#1A0606');
  bg.addColorStop(0.35, '#2D0A0A');
  bg.addColorStop(0.65, '#421010');
  bg.addColorStop(1, '#1E0707');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height * 0.46;

  // Concentric Sacred Rings
  const rings = [width * 0.18, width * 0.28, width * 0.38, width * 0.46];
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  rings.forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 8 Sacred Lotus Petals (Ashtakamal Dal)
  const petalR = width * 0.38;
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(petalR * 0.35, -petalR * 0.65, 0, -petalR);
    ctx.quadraticCurveTo(-petalR * 0.35, -petalR * 0.65, 0, 0);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
    ctx.fill();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Central petal spine
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -petalR);
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  // 16 Outer geometric flares
  for (let i = 0; i < 16; i++) {
    const angle = (Math.PI * 2 * i) / 16;
    const x1 = cx + Math.cos(angle) * (width * 0.42);
    const y1 = cy + Math.sin(angle) * (width * 0.42);
    const x2 = cx + Math.cos(angle) * (width * 0.47);
    const y2 = cy + Math.sin(angle) * (width * 0.47);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Corner Yantra flourishes
  const drawCornerChakra = (qx: number, qy: number) => {
    ctx.save();
    ctx.translate(qx, qy);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);
    ctx.stroke();
    for (let c = 0; c < 8; c++) {
      const a = (Math.PI * 2 * c) / 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 45, Math.sin(a) * 45);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawCornerChakra(45, 45);
  drawCornerChakra(width - 45, 45);
  drawCornerChakra(45, height - 45);
  drawCornerChakra(width - 45, height - 45);
}

// 💠 10. स्वर्ण जाल व पारंपरिक मेहराब (Royal Arch & Geometric Lattice)
export function drawRoyalArchLatticeArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  // Heritage warm walnut wood and sandalwood
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#180B05');
  bg.addColorStop(0.35, '#35160A');
  bg.addColorStop(0.65, '#522210');
  bg.addColorStop(1, '#1A0C06');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer ornate golden frame
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 6;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Traditional Mehrab Arch Outline
  const archW = width - 110;
  const archLeft = 55;
  const archTop = height * 0.08;
  const archSpringY = height * 0.32;

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(archLeft, height - 55);
  ctx.lineTo(archLeft, archSpringY);
  // Pointed Cusped Arch
  ctx.bezierCurveTo(archLeft, archTop + 50, width / 2 - 60, archTop + 20, width / 2, archTop);
  ctx.bezierCurveTo(width / 2 + 60, archTop + 20, archLeft + archW, archTop + 50, archLeft + archW, archSpringY);
  ctx.lineTo(archLeft + archW, height - 55);
  ctx.stroke();

  // Geometric Jaali (Lattice) Diamond Grid in the arch spandrels (corners)
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 1.5;

  // Left spandrel lattice
  for (let gx = 45; gx < width * 0.35; gx += 22) {
    ctx.beginPath();
    ctx.moveTo(gx, 45);
    ctx.lineTo(gx + 40, height * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 40, 45);
    ctx.lineTo(gx, height * 0.25);
    ctx.stroke();
  }

  // Right spandrel lattice
  for (let gx = width * 0.65; gx < width - 45; gx += 22) {
    ctx.beginPath();
    ctx.moveTo(gx, 45);
    ctx.lineTo(gx + 40, height * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 40, 45);
    ctx.lineTo(gx, height * 0.25);
    ctx.stroke();
  }
  ctx.restore();

  // Arch spearhead finial
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.moveTo(width / 2, archTop - 25);
  ctx.lineTo(width / 2 + 8, archTop - 8);
  ctx.lineTo(width / 2, archTop);
  ctx.lineTo(width / 2 - 8, archTop - 8);
  ctx.closePath();
  ctx.fill();
}

// 💠 11. शाही भोजपत्र क्रीम (Royal Bhojpatra Gold-Cream Parchment)
export function drawRoyalBhojpatraArt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#5A3814');
  bg.addColorStop(0.32, '#8A5A23');
  bg.addColorStop(0.68, '#734818');
  bg.addColorStop(1, '#462A0D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, height * 0.45, 30, width / 2, height * 0.45, width * 0.65);
  glow.addColorStop(0, 'rgba(254, 243, 199, 0.30)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle parchment scrollwork lines
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);
}

// Master Dispatcher for 100% Offline Canvas Art
export function drawProceduralWallpaper(
  presetId: string,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accentColor: string
): void {
  switch (presetId) {
    case 'lahartara_pond':
      drawLahartaraPondArt(ctx, width, height, accentColor);
      break;
    case 'maghar_dham':
    case 'maghar_authentic':
      drawMagharDhamArt(ctx, width, height, accentColor);
      break;
    case 'kabir_chaura_kashi':
      drawKabirChauraKashiArt(ctx, width, height, accentColor);
      break;
    case 'bandhavgarh_forest':
    case 'damakheda_bandhavgarh':
      drawBandhavgarhSadhanaArt(ctx, width, height, accentColor);
      break;
    case 'satlok_divya_dham':
    case 'damakheda_darshan':
    case 'jagannath_puri_math':
      drawSatlokDivyaDhamArt(ctx, width, height, accentColor);
      break;
    case 'white_lotus_sanctuary':
    case 'light_lotus':
    case 'golden_lotus_aura':
      drawWhiteLotusSanctuaryArt(ctx, width, height, accentColor);
      break;
    case 'parijat_rose_garden':
    case 'light_floral_geometric':
    case 'parijat_rain':
      drawParijatRoseGardenArt(ctx, width, height, accentColor);
      break;
    case 'brahma_muhurta_dawn':
    case 'dawn_mountain':
    case 'banyan_ghat':
    case 'golden_autumn':
    case 'golden_sunrays':
      drawBrahmaMuhurtaDawnArt(ctx, width, height, accentColor);
      break;
    case 'moonlit_serenity':
    case 'sacred_river':
    case 'sunset_sky':
    case 'emerald_forest':
    case 'emerald_lake':
      drawMoonlitSerenityArt(ctx, width, height, accentColor);
      break;
    case 'royal_bhojpatra':
      drawRoyalBhojpatraArt(ctx, width, height, accentColor);
      break;
    case 'ashtakamal_mandala':
    case 'saheb_app_icon':
    case 'saheb_icon_emblem':
    case 'satyanaam_light_mandala':
      drawAshtakamalMandalaArt(ctx, width, height, accentColor);
      break;
    case 'royal_arch_lattice':
      drawRoyalArchLatticeArt(ctx, width, height, accentColor);
      break;
    default:
      drawLahartaraPondArt(ctx, width, height, accentColor);
      break;
  }
}
