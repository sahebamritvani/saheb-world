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
  ctx.translate(-44, -26);

  const goldGrad = ctx.createLinearGradient(4, 24, 84, 46);
  goldGrad.addColorStop(0, '#FFFBEB');
  goldGrad.addColorStop(0.35, '#FDE68A');
  goldGrad.addColorStop(0.7, '#D97706');
  goldGrad.addColorStop(1, '#FFFBEB');

  ctx.shadowColor = 'rgba(69, 26, 3, 0.45)';
  ctx.shadowBlur = 3.5 * scale;
  ctx.shadowOffsetY = 1.5 * scale;

  ctx.strokeStyle = goldGrad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(72, 26);
  ctx.bezierCurveTo(72, 37, 56, 39, 44, 31);
  ctx.bezierCurveTo(33, 24, 16, 24, 12, 33);
  ctx.bezierCurveTo(10, 38, 16, 42, 20, 38);
  ctx.bezierCurveTo(22, 36, 20, 33, 17, 34);
  ctx.stroke();

  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(66, 32);
  ctx.bezierCurveTo(61, 42, 46, 44, 38, 38);
  ctx.bezierCurveTo(31, 33, 24, 36, 26, 41);
  ctx.bezierCurveTo(27, 43, 30, 42, 29, 40);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(72, 28);
  ctx.bezierCurveTo(76, 33, 82, 32, 82, 28);
  ctx.bezierCurveTo(82, 25, 78, 25, 78, 27);
  ctx.stroke();

  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(8.5, 32, 1.8, 0, Math.PI * 2);
  ctx.arc(84.5, 28, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#15803D';
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(72, 25);
  ctx.quadraticCurveTo(63, 23, 61, 18);
  ctx.quadraticCurveTo(67, 20, 72, 25);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(72, 25);
  ctx.quadraticCurveTo(80, 23, 82, 18);
  ctx.quadraticCurveTo(76, 20, 72, 25);
  ctx.fill();
  ctx.stroke();

  const roseGrad = ctx.createRadialGradient(70, 14, 1.5, 72, 16, 12);
  roseGrad.addColorStop(0, '#FF758F');
  roseGrad.addColorStop(0.48, '#E11D48');
  roseGrad.addColorStop(1, '#881337');

  ctx.fillStyle = roseGrad;
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 1.25;

  ctx.beginPath();
  ctx.moveTo(72, 24);
  ctx.bezierCurveTo(62, 23, 61, 11, 65, 6);
  ctx.quadraticCurveTo(68.5, 9.5, 72, 5);
  ctx.quadraticCurveTo(75.5, 9.5, 79, 6);
  ctx.bezierCurveTo(83, 11, 82, 23, 72, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(65, 12);
  ctx.quadraticCurveTo(72, 17.5, 79, 11.5);
  ctx.moveTo(67.5, 8.5);
  ctx.quadraticCurveTo(72, 13, 76.5, 8.5);
  ctx.stroke();

  ctx.restore();
}
