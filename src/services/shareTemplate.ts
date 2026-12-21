import { Language } from '../types';
import { formatCoupletIntoTwoLines, formatCoupletString } from '../utils/textSanitizer';
import {
  drawSatyanaamBannerOnCanvas,
  drawSahebBandagiFooterOnCanvas,
  drawGoldenRoseFiligreeOnCanvas,
  preloadSacredCanvasEmblems,
} from '../utils/sacredCanvasEmblems';

/**
 * Standardized Sacred Share Template across the entire Saheb World App
 */
export const SACRED_SHARE_TEMPLATE = {
  header: {
    hi: '॥ सत्यनाम ॥',
    pb: '॥ ਸਤਯਨਾਮ ॥',
    en: '॥ Satyanaam ॥',
  },
  attribution: {
    hi: '— सतगुरु कबीर साहेब',
    pb: '— ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ',
    en: '— Satguru Kabir Saheb',
  },
  footer: {
    hi: '॥ सत्यनाम ॥ — Saheb World (सतगुरु कबीर स्वाध्याय)\n॥ साहेब बंदगी साहेब ॥',
    pb: '॥ ਸਤਯਨਾਮ ॥ — Saheb World (ਸਤਗੁਰੂ ਕਬੀਰ ਸਵਾਧਿਆਇ)\n॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
    en: '॥ Satyanaam ॥ — Saheb World (Satguru Kabir Swadhyay)\n॥ Saheb Bandagi Saheb ॥',
  },
} as const;

export interface StandardShareOptions {
  text: string;
  language: Language;
  attribution?: string;
  customCourtesy?: string;
  source?: string;
  meaning?: string;
  lifeMessage?: string;
  sakhiNumber?: number | string;
}

/**
 * Builds the exact standardized share text for WhatsApp, native share, or clipboard.
 */
export function buildStandardShareText(options: StandardShareOptions): string {
  const {
    text,
    language,
    attribution,
    customCourtesy,
    source,
    meaning,
    lifeMessage,
    sakhiNumber,
  } = options;

  const header = SACRED_SHARE_TEMPLATE.header[language] || SACRED_SHARE_TEMPLATE.header.hi;
  const standardAttribution =
    attribution || SACRED_SHARE_TEMPLATE.attribution[language] || SACRED_SHARE_TEMPLATE.attribution.hi;

  const formattedDoha = formatCoupletString(text, language);

  let footerText: string;
  if (customCourtesy && customCourtesy.trim()) {
    const cleaned = customCourtesy
      .replace(/^(?:सौजन्य[ः:]|ਸੌਜੰਨਿਆ:|ਸੌਜਨਯ:|Courtesy:)\s*/i, '')
      .replace(/\s*\(Saheb World\)$/i, '')
      .trim();
    if (language === 'pb') {
      footerText = `ਸੌਜਨਯ: ${cleaned}\n॥ ਸਤਯਨਾਮ ॥ — Saheb World (ਸਤਗੁਰੂ ਕਬੀਰ ਸਵਾਧਿਆਇ)\n॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥`;
    } else if (language === 'en') {
      footerText = `Courtesy: ${cleaned}\n॥ Satyanaam ॥ — Saheb World (Satguru Kabir Swadhyay)\n॥ Saheb Bandagi Saheb ॥`;
    } else {
      footerText = `सौजन्य: ${cleaned}\n॥ सत्यनाम ॥ — Saheb World (सतगुरु कबीर स्वाध्याय)\n॥ साहेब बंदगी साहेब ॥`;
    }
  } else {
    footerText = SACRED_SHARE_TEMPLATE.footer[language] || SACRED_SHARE_TEMPLATE.footer.hi;
  }

  const sections: string[] = [header, ''];

  if (sakhiNumber) {
    const numLabel =
      language === 'pb'
        ? `ਸਾਖੀ #${sakhiNumber}`
        : language === 'en'
        ? `Sakhi #${sakhiNumber}`
        : `साखी #${sakhiNumber}`;
    sections.push(`[${numLabel}]`);
  }

  sections.push(formattedDoha);
  sections.push(standardAttribution);

  if (source && source.trim()) {
    const srcPrefix =
      language === 'pb' ? '📖 ਸਰੋਤ' : language === 'en' ? '📖 Source' : '📖 स्रोत';
    sections.push('');
    sections.push(`${srcPrefix}: ${source.trim()}`);
  }

  if (meaning && meaning.trim()) {
    const meaningPrefix =
      language === 'pb'
        ? '🕊️ ਭਾਵਾਰਥ'
        : language === 'en'
        ? '🕊️ Spiritual Meaning'
        : '🕊️ भावार्थ';
    sections.push('');
    sections.push(`${meaningPrefix}:\n${meaning.trim()}`);
  }

  if (lifeMessage && lifeMessage.trim()) {
    const lifeMsgPrefix =
      language === 'pb'
        ? '🌟 ਜੀਵਨ ਸੰਦੇਸ਼'
        : language === 'en'
        ? '🌟 Life Message'
        : '🌟 जीवन संदेश';
    sections.push('');
    sections.push(`${lifeMsgPrefix}:\n${lifeMessage.trim()}`);
  }

  sections.push('');
  sections.push(footerText);

  return sections.join('\n');
}

/**
 * Renders the standardized sacred Doha card on an HTML5 canvas.
 * Guaranteed:
 * - Warm cream background (#FFFDF7 / #FDF8EE)
 * - Dual gold and maroon borders (#D97706 / #6B1D1D) with corner ornaments
 * - Top Header: "🌹 ।। सत्यनाम ।। 🌹"
 * - Center Doha: Bold maroon (#6B1D1D), 2 distinct lines ending with double vertical bar (॥)
 * - Attribution Line: "— सतगुरु कबीर साहेब"
 * - Clean Unified Footer: "सौजन्यः साहेब वर्ल्ड साधक परिवार (Saheb World)\n।। साहेब बंदगी साहेब ।। 🙏"
 * - Zero duplicate branding!
 */
export async function renderStandardDohaCanvas(
  canvas: HTMLCanvasElement,
  options: {
    verseText: string;
    language: Language;
    sourceText?: string;
    meaningText?: string;
    customCourtesy?: string;
    width?: number;
    height?: number;
  }
): Promise<void> {
  const {
    verseText,
    language,
    sourceText,
    meaningText,
    customCourtesy,
    width = 1080,
    height = 1080,
  } = options;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  try {
    await preloadSacredCanvasEmblems();
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {}

  const serifFont = '"Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
  const sansFont = '"Noto Sans Devanagari", "Noto Sans Gurmukhi", system-ui, sans-serif';

  // 1. Warm Antique Cream / Parchment Background (#FFFDF7 to #FAF3E6)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#FFFDF7');
  bgGrad.addColorStop(0.5, '#FDF8EE');
  bgGrad.addColorStop(1, '#FAF3E6');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle radial divine golden glow
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    30,
    width / 2,
    height * 0.45,
    width * 0.55
  );
  glow.addColorStop(0, 'rgba(217, 119, 6, 0.12)');
  glow.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 2. Dual Ornate Borders: Outer Gold (#D97706), Inner Maroon (#6B1D1D)
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 12;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  ctx.strokeStyle = '#6B1D1D';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(54, 54, width - 108, height - 108);

  // Corner Ornaments
  ctx.fillStyle = '#D97706';
  ctx.font = 'bold 30px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❖', 86, 86);
  ctx.fillText('❖', width - 86, 86);
  ctx.fillText('❖', 86, height - 86);
  ctx.fillText('❖', width - 86, height - 86);

  // 3. Subtle Portrait Watermark in Center (~8% opacity)
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/images/saheb_world_logo_main.webp';
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.09;
      const imgSize = 420;
      const drawX = (width - imgSize) / 2;
      const drawY = (height - imgSize) / 2 - 20;
      ctx.beginPath();
      ctx.arc(width / 2, drawY + imgSize / 2, imgSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, drawX, drawY, imgSize, imgSize);
      ctx.restore();
    }
  } catch {}

  // 4. Top Header: 3D Golden Rose & Filigree Ornament flanking ॥ सत्यनाम ॥
  drawSatyanaamBannerOnCanvas(ctx, width / 2, 130, {
    language,
    color: '#8b6508',
    fontSize: 40,
  });

  // Decorative divider below header
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 160, 174);
  ctx.lineTo(width / 2 - 26, 174);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width / 2 + 26, 174);
  ctx.lineTo(width / 2 + 160, 174);
  ctx.stroke();

  drawGoldenRoseFiligreeOnCanvas(ctx, width / 2, 174, { size: 34 });

  // Sub-header / Source (if present)
  let contentTopY = 220;
  if (sourceText && sourceText.trim()) {
    ctx.font = `italic 600 24px ${sansFont}`;
    ctx.fillStyle = '#78350F';
    ctx.textBaseline = 'top';
    ctx.fillText(`॥ ${sourceText.trim()} ॥`, width / 2, 204);
    contentTopY = 250;
  }

  // 5. Center Doha: Strictly TWO distinct lines with ending "॥"
  const [line1, line2] = formatCoupletIntoTwoLines(verseText, language);
  const dohaLines = [line1, line2].filter(Boolean);

  // Calculate dynamic typography and vertical centering
  const maxDohaWidth = width - 160;
  let dohaFontSize = 46;
  ctx.font = `bold ${dohaFontSize}px ${serifFont}`;

  while (
    dohaFontSize > 32 &&
    dohaLines.some((l) => ctx.measureText(l).width > maxDohaWidth)
  ) {
    dohaFontSize -= 2;
    ctx.font = `bold ${dohaFontSize}px ${serifFont}`;
  }

  const lineHeight = dohaFontSize * 1.55;
  const dohaBlockH = dohaLines.length * lineHeight;
  const attributionH = 44;
  const meaningBlockH = meaningText && meaningText.trim() ? 160 : 0;
  const footerBlockH = 150;
  const availableH = height - contentTopY - footerBlockH;

  let dohaStartY = contentTopY + Math.max(20, (availableH - dohaBlockH - attributionH - meaningBlockH) * 0.42);

  ctx.fillStyle = '#6B1D1D'; // Bold sacred maroon
  ctx.font = `bold ${dohaFontSize}px ${serifFont}`;
  ctx.textBaseline = 'top';

  for (const line of dohaLines) {
    ctx.fillText(line, width / 2, dohaStartY);
    dohaStartY += lineHeight;
  }

  // 6. Attribution Line right below Doha: "— सतगुरु कबीर साहेब"
  const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
  ctx.fillStyle = '#B45309'; // Warm golden-amber
  ctx.font = `bold 28px ${serifFont}`;
  ctx.fillText(attributionText, width / 2, dohaStartY + 14);
  dohaStartY += attributionH + 18;

  // 7. Meaning (Bhavarth) if provided and space permits
  if (meaningText && meaningText.trim()) {
    ctx.fillStyle = 'rgba(217, 119, 6, 0.08)';
    const boxW = width - 200;
    const boxX = 100;
    const boxY = dohaStartY + 10;
    const boxH = Math.min(180, height - footerBlockH - boxY - 30);

    if (boxH >= 110) {
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(boxX, boxY, boxW, boxH, 18);
      } else {
        ctx.rect(boxX, boxY, boxW, boxH);
      }
      ctx.fill();

      ctx.strokeStyle = 'rgba(217, 119, 6, 0.32)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = `600 22px ${sansFont}`;
      ctx.fillStyle = '#292524';
      ctx.textBaseline = 'top';

      const words = meaningText.trim().split(/\s+/);
      let curLine = '';
      let textY = boxY + 22;
      let linesCount = 0;
      const maxLines = boxH > 140 ? 3 : 2;

      for (const w of words) {
        const test = curLine ? `${curLine} ${w}` : w;
        if (ctx.measureText(test).width > boxW - 50) {
          ctx.fillText(curLine, width / 2, textY);
          curLine = w;
          textY += 34;
          linesCount++;
          if (linesCount >= maxLines) {
            curLine = '';
            break;
          }
        } else {
          curLine = test;
        }
      }
      if (curLine && linesCount < maxLines) {
        ctx.fillText(curLine, width / 2, textY);
      }
    }
  }

  // 8. Clean Unified Footer:
  // "सौजन्यः साहेब वर्ल्ड साधक परिवार (Saheb World)"
  // "।। साहेब बंदगी साहेब ।। 🙏"
  // (Zero duplicate branding!)
  const footerLine1 =
    customCourtesy && customCourtesy.trim()
      ? language === 'pb'
        ? `ਸੌਜੰਨਿਆ: ${customCourtesy.trim()} (Saheb World)`
        : language === 'en'
        ? `Courtesy: ${customCourtesy.trim()} (Saheb World)`
        : `सौजन्यः ${customCourtesy.trim()} (Saheb World)`
      : SACRED_SHARE_TEMPLATE.footer[language].split('\n')[0];

  const footerLine2 = SACRED_SHARE_TEMPLATE.footer[language].split('\n')[1];

  const footerTopY = height - 146;

  // Horizontal divider
  ctx.strokeStyle = 'rgba(107, 29, 29, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, footerTopY);
  ctx.lineTo(width - 180, footerTopY);
  ctx.stroke();

  // Courtesy line
  ctx.fillStyle = '#78350F';
  ctx.font = `bold 24px ${sansFont}`;
  ctx.textBaseline = 'top';
  ctx.fillText(footerLine1, width / 2, footerTopY + 16);

  // Sacred closing salutation with 3D Bandagi Hands & Crimson Roses
  drawSahebBandagiFooterOnCanvas(ctx, width / 2, footerTopY + 72, {
    language,
    color: '#8b6508',
    fontSize: 32,
  });
}
