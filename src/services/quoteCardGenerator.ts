import { Sakhi, Language } from '../types';
import { formatCoupletIntoTwoLines } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE } from './shareTemplate';
import {
  drawSatyanaamBannerOnCanvas,
  drawSahebBandagiFooterOnCanvas,
  preloadSacredCanvasEmblems,
} from '../utils/sacredCanvasEmblems';
import { drawProceduralWallpaper } from './sacredWallpaperCanvasArt';

export interface GeneratedCardResult {
  blob: Blob;
  objectUrl: string;
  dataUrl?: string;
  fileName: string;
  width?: number;
  height?: number;
}

export interface CardThemeItem {
  id: string;
  label: string;
  bg: string;
  text: string;
  secondary?: string;
  accent?: string;
  imageSrc?: string;
  isLight?: boolean;
}

export const CARD_THEMES: Record<string, CardThemeItem> = {
  // === Royal Textured Themes (Procedural Mandala + Filigree Art) ===
  royal_bhojpatra: {
    id: 'royal_bhojpatra',
    label: 'शाही भोजपत्र (Royal Parchment)',
    bg: '#FAF3E0',
    text: '#2E1C0C',
    secondary: '#78350F',
    accent: '#B45309',
    isLight: true,
  },
  maghar_dham: {
    id: 'maghar_dham',
    label: 'शाही मरून व स्वर्ण (Imperial Maroon)',
    bg: '#380910',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#FACC15',
  },
  white_lotus_sanctuary: {
    id: 'white_lotus_sanctuary',
    label: 'शांत श्वेत कमल सरोवर (White Lotus)',
    bg: '#072E2D',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
  },
  satlok_divya_dham: {
    id: 'satlok_divya_dham',
    label: 'सत्यलोक स्वर्ण प्रभात (Golden Dawn)',
    bg: '#FEF3C7',
    text: '#3B1A06',
    secondary: '#92400E',
    accent: '#B45309',
    isLight: true,
  },
  kabir_chaura_kashi: {
    id: 'kabir_chaura_kashi',
    label: 'कबीर चौरा धाम, काशी (Kashi)',
    bg: '#2C1409',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#F59E0B',
  },
  lahartara_pond: {
    id: 'lahartara_pond',
    label: 'लहरतारा पावन सरोवर',
    bg: '#072E2D',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
  },
  saheb_app_icon: {
    id: 'saheb_app_icon',
    label: 'Saheb World स्वर्ण प्रतीक',
    bg: '#380910',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/saheb_world_logo_main.jpg',
  },

  // === Scenic & Sacred Bundled Photo Themes ===
  bandhavgarh_forest: {
    id: 'bandhavgarh_forest',
    label: 'बांधवगढ़ पावन स्थल',
    bg: '#071A12',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
    imageSrc: '/images/Ulta_variksh.jpg',
  },
  jagannath_puri_math: {
    id: 'jagannath_puri_math',
    label: 'जगन्नाथ पुरी कबीर मठ',
    bg: '#0B192C',
    text: '#FEF9C3',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/Charoyug_01.jpg',
  },
  damakheda_darshan: {
    id: 'damakheda_darshan',
    label: 'दामाखेड़ा दर्शन स्थल',
    bg: '#220804',
    text: '#FFEDD5',
    secondary: '#FDE68A',
    accent: '#F59E0B',
    imageSrc: '/images/Sahebji_20.jpg',
  },
  neeru_teela_entrance: {
    id: 'neeru_teela_entrance',
    label: 'कबीर का घर — नीरू टीला',
    bg: '#1A0D08',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/Satguru_ji_02.jpg',
  },
  kabirchaura_charan_paduka: {
    id: 'kabirchaura_charan_paduka',
    label: 'आदि मूलगादी — चरण पादुका',
    bg: '#1C1205',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FBBF24',
    imageSrc: '/images/Satguru_ji_03.jpg',
  },
  maghar_sunset_samadhi: {
    id: 'maghar_sunset_samadhi',
    label: 'मगहर धाम — स्वर्णिम संध्या',
    bg: '#240A02',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#F97316',
    imageSrc: '/images/Satguruji_04.jpg',
  },
  kabirchaura_campus_shikhara: {
    id: 'kabirchaura_campus_shikhara',
    label: 'कबीर चौरा मठ — मूलगादी',
    bg: '#03141F',
    text: '#FFFDF7',
    secondary: '#BAE6FD',
    accent: '#FACC15',
    imageSrc: '/images/Satguru_ji_05.jpg',
  },
  kabir_mandir_satsang_garbhagriha: {
    id: 'kabir_mandir_satsang_garbhagriha',
    label: 'श्री कबीर मंदिर — गर्भगृह',
    bg: '#1C1508',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/charo_yug_sahebji_01.jpg',
  },
  kabir_samadhi_shrine_floral: {
    id: 'kabir_samadhi_shrine_floral',
    label: 'पावन समाधि स्थल',
    bg: '#1F1008',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#F59E0B',
    imageSrc: '/images/satyanaam_rose_3d.jpg',
  },
  kabir_inner_sanctum_door: {
    id: 'kabir_inner_sanctum_door',
    label: 'मूल समाधि — अंतःकक्ष',
    bg: '#021B12',
    text: '#FFFDF7',
    secondary: '#A7F3D0',
    accent: '#FDE047',
    imageSrc: '/images/Sahebji_20.jpg',
  },
  tapovan_golden_sunrise_banyan: {
    id: 'tapovan_golden_sunrise_banyan',
    label: 'तपोवन प्रभात — महावट',
    bg: '#241103',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/Ulta_variksh.jpg',
  },
  divine_banyan_portal_light: {
    id: 'divine_banyan_portal_light',
    label: 'दिव्य वट वृक्ष — प्रकाश द्वार',
    bg: '#051A0E',
    text: '#FFFDF7',
    secondary: '#A7F3D0',
    accent: '#FDE047',
    imageSrc: '/images/Satguru_ji_02.jpg',
  },
  sacred_hillside_nature_grove: {
    id: 'sacred_hillside_nature_grove',
    label: 'पवित्र गिरिकंदरा व उपवन',
    bg: '#041724',
    text: '#FFFDF7',
    secondary: '#BAE6FD',
    accent: '#FDE047',
    imageSrc: '/images/Satguru_ji_03.jpg',
  },
  satyanaam_celestial_palace: {
    id: 'satyanaam_celestial_palace',
    label: 'सत्यनाम — स्वर्णिम सत्यलोक महल',
    bg: '#2B1A06',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/Charoyug_01.jpg',
  },
  satyanaam_rainbow_temples: {
    id: 'satyanaam_rainbow_temples',
    label: 'सत्यनाम — इंद्रधनुषी श्वेत धाम',
    bg: '#0C1E2E',
    text: '#F0F9FF',
    secondary: '#BAE6FD',
    accent: '#FDE047',
    imageSrc: '/images/charo_yug_sahebji_01.jpg',
  },
  satyanaam_cosmic_mandir: {
    id: 'satyanaam_cosmic_mandir',
    label: 'सत्यनाम — दिव्य प्रकाश मंदिर',
    bg: '#2D1804',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#F59E0B',
    imageSrc: '/images/Satguruji_04.jpg',
  },
  rose_arch_garden: {
    id: 'rose_arch_garden',
    label: 'गुलाब पुष्प मेहराब उद्यान',
    bg: '#2A0812',
    text: '#FFF1F2',
    secondary: '#FDA4AF',
    accent: '#FDE047',
    imageSrc: '/images/satyanaam_rose_3d.jpg',
  },
  golden_kamal_sarovar_dawn: {
    id: 'golden_kamal_sarovar_dawn',
    label: 'स्वर्ण प्रभात कमल सरोवर',
    bg: '#062216',
    text: '#FEF9C3',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/Satguru_ji_05.jpg',
  },
  reflection_lotus_lake: {
    id: 'reflection_lotus_lake',
    label: 'पावन प्रतिबिंब श्वेत कमल झील',
    bg: '#052E16',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
  },
  radiant_white_lotus_bloom: {
    id: 'radiant_white_lotus_bloom',
    label: 'प्रफुल्लित श्वेत कमल दर्शन',
    bg: '#022C22',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
  },
  misty_emerald_waterfall_lake: {
    id: 'misty_emerald_waterfall_lake',
    label: 'नील-हरित वादी झरना व सरोवर',
    bg: '#042F2E',
    text: '#F0FDFA',
    secondary: '#99F6E4',
    accent: '#FDE047',
  },
  sacred_framed_white_lotus: {
    id: 'sacred_framed_white_lotus',
    label: 'स्वर्ण फ्रेम — दिव्य श्वेत कमल',
    bg: '#1F1406',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FACC15',
    imageSrc: '/images/saheb_world_logo_main.jpg',
  },

  // === Legacy Aliases ===
  royal: {
    id: 'royal',
    label: 'शाही पीताम्बरी',
    bg: '#FAF3E0',
    text: '#2E1C0C',
    secondary: '#78350F',
    accent: '#B45309',
    isLight: true,
  },
  saffron: {
    id: 'saffron',
    label: 'केसरिया भक्ति',
    bg: '#FEF3C7',
    text: '#3B1A06',
    secondary: '#92400E',
    accent: '#B45309',
    isLight: true,
  },
  emerald: {
    id: 'emerald',
    label: 'हरित शांति',
    bg: '#072E2D',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#FDE047',
  },
  oled: {
    id: 'oled',
    label: 'परम शांत (डार्क)',
    bg: '#380910',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#FACC15',
  },
};

function drawCardOrnamentalFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  borderColor: string,
  cornerColor: string
): void {
  const padOuter = Math.round(Math.min(width, height) * 0.032);
  const padInner = padOuter + 12;
  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(padOuter, padOuter, width - padOuter * 2, height - padOuter * 2);

  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.8;
  ctx.strokeRect(padInner, padInner, width - padInner * 2, height - padInner * 2);
  ctx.globalAlpha = 1;

  const corners = [
    { cx: padInner, cy: padInner, sx: 1, sy: 1 },
    { cx: width - padInner, cy: padInner, sx: -1, sy: 1 },
    { cx: padInner, cy: height - padInner, sx: 1, sy: -1 },
    { cx: width - padInner, cy: height - padInner, sx: -1, sy: -1 },
  ];
  ctx.strokeStyle = cornerColor;
  ctx.fillStyle = cornerColor;
  ctx.lineWidth = 2.2;
  for (const c of corners) {
    ctx.save();
    ctx.translate(c.cx, c.cy);
    ctx.scale(c.sx, c.sy);
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.bezierCurveTo(2, 18, 18, 2, 48, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.bezierCurveTo(24, 8, 30, 17, 25, 25);
    ctx.bezierCurveTo(20, 31, 12, 29, 12, 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 6, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function triggerBlobDownload(objectUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadOrShareImage(
  result: GeneratedCardResult,
  title: string,
  text: string
): Promise<'shared' | 'downloaded'> {
  if (navigator.share && navigator.canShare) {
    try {
      const file = new File([result.blob], result.fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title,
          text,
          files: [file],
        });
        return 'shared';
      }
    } catch (e: any) {
      if (e?.name === 'AbortError') return 'shared';
    }
  }
  triggerBlobDownload(result.objectUrl, result.fileName);
  return 'downloaded';
}

export async function generateQuoteCardCanvas(options: {
  sakhi: Sakhi;
  language: Language;
  ratio?: 'square' | 'portrait' | 'story' | '1:1' | '9:16' | '16:9' | string;
  design?: string;
  customText?: string;
  showBranding?: boolean;
}): Promise<{ blob: Blob; objectUrl: string; fileName: string; width: number; height: number }> {
  const { sakhi, language, ratio = '1:1', design = 'royal_bhojpatra', customText, showBranding = true } = options;
  await preloadSacredCanvasEmblems();

  const isStory = ratio === '9:16' || ratio === 'story';
  const isWide = ratio === '16:9';
  const isPortrait = ratio === 'portrait';

  let width = 1080;
  let height = 1080;
  if (isStory) {
    width = 1080;
    height = 1920;
  } else if (isWide) {
    width = 1920;
    height = 1080;
  } else if (isPortrait) {
    width = 1080;
    height = 1350;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const themeItem = CARD_THEMES[design] || CARD_THEMES.royal_bhojpatra;
  let imageRendered = false;

  if (themeItem.imageSrc) {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = themeItem.imageSrc!;
      });
      if (img.complete && img.naturalWidth > 0) {
        imageRendered = true;
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (imgRatio > canvasRatio) {
          dh = height;
          dw = height * imgRatio;
          dx = (width - dw) / 2;
        } else {
          dw = width;
          dh = width / imgRatio;
          dy = (height - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);

        // Rich multi-stop dark scrim so sacred artwork breathes while text stays razor sharp
        const scrim = ctx.createLinearGradient(0, 0, 0, height);
        scrim.addColorStop(0, 'rgba(14, 7, 4, 0.72)');
        scrim.addColorStop(0.28, 'rgba(14, 7, 4, 0.48)');
        scrim.addColorStop(0.55, 'rgba(12, 6, 4, 0.56)');
        scrim.addColorStop(0.84, 'rgba(10, 5, 3, 0.74)');
        scrim.addColorStop(1, 'rgba(8, 4, 2, 0.88)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, width, height);

        const vignette = ctx.createRadialGradient(
          width / 2,
          height * 0.46,
          width * 0.14,
          width / 2,
          height * 0.46,
          Math.max(width, height) * 0.72
        );
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(8, 4, 2, 0.44)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);

        // Ornate golden double filigree frame matching royal procedural themes
        drawCardOrnamentalFrame(
          ctx,
          width,
          height,
          'rgba(251, 191, 36, 0.68)',
          themeItem.accent || '#FDE047'
        );
      }
    } catch {
      imageRendered = false;
    }
  }

  if (!imageRendered) {
    drawProceduralWallpaper(ctx, design, width, height);
  }

  const isLightBg =
    !imageRendered &&
    (Boolean(themeItem.isLight) ||
      design === 'royal_bhojpatra' ||
      design === 'satlok_divya_dham' ||
      design === 'royal' ||
      design === 'saffron');

  const accentColor = imageRendered
    ? themeItem.accent || '#FDE047'
    : themeItem.accent || (isLightBg ? '#B45309' : '#FACC15');
  const primaryTextColor = imageRendered ? '#FFFFFF' : themeItem.text;
  const sidePadding = isWide ? 180 : 88;
  const maxVerseWidth = width - sidePadding * 2;

  // === 1. Header Zone ===
  const headerY = isStory ? 160 : isPortrait ? 130 : isWide ? 102 : 108;
  drawSatyanaamBannerOnCanvas(ctx, width / 2, headerY, {
    language,
    color: accentColor,
    fontSize: isStory ? 44 : isPortrait ? 38 : 34,
    showFiligree: true,
    maxWidth: width - 140,
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${isStory ? 28 : 24}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
  ctx.fillStyle = imageRendered ? '#FEF3C7' : primaryTextColor;
  ctx.fillText(
    language === 'pb'
      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਾਖੀ'
      : language === 'en'
      ? 'Satguru Kabir Saheb Sacred Sakhi'
      : 'सतगुरु कबीर साहेब पावन साखी',
    width / 2,
    headerY + (isStory ? 60 : 48),
    maxVerseWidth
  );

  ctx.fillStyle = accentColor;
  ctx.font = `${isStory ? 24 : 20}px serif`;
  const headerDividerY = headerY + (isStory ? 104 : 84);
  ctx.fillText('✦ ─── ❖ ─── ✦', width / 2, headerDividerY, maxVerseWidth);

  const headerBottomY = headerDividerY + (isStory ? 34 : 24);

  // === 2. Footer Reserved Zone ===
  const footerSalutationY = height - (isStory ? 96 : isPortrait ? 72 : 58);
  const footerCourtesyY = height - (isStory ? 164 : isPortrait ? 128 : 104);
  const footerDividerY = height - (isStory ? 210 : isPortrait ? 168 : 138);
  const footerTopY = showBranding ? footerDividerY - 18 : footerSalutationY - 54;

  // === 3. Measure Verse Block ===
  const cleanVerseSource = (customText || sakhi.text[language] || sakhi.text.hi)
    .replace(
      /॥\s*(?:ਸਲੋਕ|सलोक|Salok)\s*(?:ਭਗਤ|भगत|Bhagat)\s*(?:ਕਬੀਰ|कबीर|Kabir)\s*(?:ਜੀਉ|जीउ|Jio)\s*(?:ਕੇ|के|Ke)\s*(?:ਸਮਾਪਤ|समाप्त|Samaapat)\s*॥/gi,
      ''
    )
    .replace(/ਸਮਾਪਤ|समाप्त/gi, '')
    .trim();
  const rawCoupletLines = cleanVerseSource
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const [l1, l2] = formatCoupletIntoTwoLines(cleanVerseSource, language);
  const seedLines = rawCoupletLines.length > 2 ? rawCoupletLines : [l1, l2].filter(Boolean);

  const wrapParagraph = (txt: string, maxW: number): string[] => {
    if (ctx.measureText(txt).width <= maxW) return [txt];
    const words = txt.split(/\s+/).filter(Boolean);
    const out: string[] = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        out.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) out.push(cur);
    return out;
  };

  let verseFontSize = isStory ? 54 : isPortrait ? 46 : isWide ? 44 : 42;
  ctx.font = `bold italic ${verseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  for (const line of seedLines) {
    while (ctx.measureText(line).width > maxVerseWidth && verseFontSize > 26) {
      verseFontSize -= 1;
      ctx.font = `bold italic ${verseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
    }
  }
  const rawLines = seedLines
    .flatMap((line) => wrapParagraph(line, maxVerseWidth))
    .slice(0, isStory ? 8 : 5);
  const verseLineHeight = verseFontSize * (isStory ? 1.62 : 1.5);
  const coupletTextH = rawLines.length * verseLineHeight;

  const badgeFontSize = isStory ? 24 : 20;
  const badgeH = isStory ? 54 : 38;
  const attributionGapTop = isStory ? 34 : 20;
  const attributionH = isStory ? 44 : 34;

  // === 4. Measure Bhavarth Box ===
  const bhavarth = (sakhi.bhavarth?.[language] || sakhi.bhavarth?.hi || '').trim();
  const boxX = isWide ? 180 : 76;
  const boxW = width - boxX * 2;
  const bhavarthAvailableH = Math.max(
    180,
    footerTopY - headerBottomY - (badgeH + coupletTextH + attributionGapTop + attributionH + (isStory ? 170 : 90))
  );
  const maxBoxH = Math.min(isStory ? 620 : isPortrait ? 420 : isWide ? 280 : 320, bhavarthAvailableH);
  const boxTitlePadTop = isStory ? 66 : 52;
  const boxPadBottom = isStory ? 40 : 28;

  let bFontSize = isStory ? 31 : isPortrait ? 26 : 22;
  let bLines: string[] = [];
  let bLineHeight = bFontSize * 1.6;
  let bhavarthBoxH = 0;

  if (bhavarth) {
    const words = bhavarth.split(/\s+/).filter(Boolean);
    while (bFontSize >= 15) {
      ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
      bLines = [];
      let curLine = '';
      for (let n = 0; n < words.length; n++) {
        const testLine = curLine ? `${curLine} ${words[n]}` : words[n];
        if (ctx.measureText(testLine).width > boxW - 76) {
          if (curLine) bLines.push(curLine);
          curLine = words[n];
        } else {
          curLine = testLine;
        }
      }
      if (curLine) bLines.push(curLine);
      bLineHeight = bFontSize * (isStory ? 1.62 : 1.54);
      const neededH = boxTitlePadTop + bLines.length * bLineHeight + boxPadBottom;
      if (neededH <= maxBoxH || bFontSize <= 15) {
        bhavarthBoxH = Math.min(maxBoxH, Math.max(isStory ? 220 : 140, neededH));
        break;
      }
      bFontSize -= 1;
    }
  }

  // === 5. Distribute Vertical Spacing Evenly (Eliminates 9:16 Lower-Half Gap) ===
  const safeBandH = Math.max(200, footerTopY - headerBottomY);
  const midDividerH = bhavarth ? (isStory ? 44 : 24) : 0;
  const plaquePadY = isStory ? 46 : 24;
  const coupletCardH = plaquePadY + badgeH + coupletTextH + attributionGapTop + attributionH + plaquePadY;
  const contentTotalH = coupletCardH + (bhavarth ? midDividerH + bhavarthBoxH : 0);

  // Evenly distribute remaining space: top margin, gap between couplet & Bhavarth, bottom margin
  const remaining = Math.max(0, safeBandH - contentTotalH);
  const outerGap = bhavarth ? Math.round(remaining * 0.34) : Math.round(remaining * 0.5);
  const innerGap = bhavarth ? Math.round(remaining * 0.32) : 0;

  const coupletCardTopY = headerBottomY + outerGap;

  // Soft translucent royal plaque framing the couplet on tall 9:16 cards or photo themes
  if (isStory || imageRendered) {
    const plaqueX = boxX;
    const plaqueW = boxW;
    ctx.save();
    ctx.fillStyle = imageRendered
      ? 'rgba(12, 7, 5, 0.58)'
      : isLightBg
      ? 'rgba(255, 253, 245, 0.62)'
      : 'rgba(15, 6, 8, 0.42)';
    ctx.strokeStyle = isLightBg ? 'rgba(180, 83, 9, 0.38)' : 'rgba(251, 191, 36, 0.42)';
    ctx.lineWidth = 2;
    if (typeof (ctx as any).roundRect === 'function') {
      ctx.beginPath();
      (ctx as any).roundRect(plaqueX, coupletCardTopY, plaqueW, coupletCardH, 24);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(plaqueX, coupletCardTopY, plaqueW, coupletCardH);
      ctx.strokeRect(plaqueX, coupletCardTopY, plaqueW, coupletCardH);
    }
    ctx.restore();
  }

  // Sakhi number badge
  const sakhiBadgeY = coupletCardTopY + plaquePadY + badgeH * 0.42;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${badgeFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
  ctx.fillStyle = isLightBg ? '#92400E' : accentColor;
  const sakhiBadgeText =
    language === 'pb'
      ? `॥ ਪਾਵਨ ਸਾਖੀ #${sakhi.number} ॥`
      : language === 'en'
      ? `॥ Sacred Sakhi #${sakhi.number} ॥`
      : `॥ पावन साखी #${sakhi.number} ॥`;
  ctx.fillText(sakhiBadgeText, width / 2, sakhiBadgeY, boxW - 60);

  // Main Couplet lines (explicit center + maxWidth)
  let currentY = coupletCardTopY + plaquePadY + badgeH + verseLineHeight * 0.5;
  ctx.fillStyle = primaryTextColor;
  if (imageRendered) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
    ctx.shadowBlur = 12;
  }
  ctx.font = `bold italic ${verseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of rawLines) {
    ctx.fillText(line.trim(), width / 2, currentY, maxVerseWidth - 12);
    currentY += verseLineHeight;
  }
  ctx.shadowBlur = 0;

  // Attribution directly beneath couplet
  const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
  const attributionY =
    coupletCardTopY + plaquePadY + badgeH + coupletTextH + attributionGapTop + attributionH * 0.4;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${isStory ? 28 : 24}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  ctx.fillStyle = isLightBg ? '#7F1D1D' : accentColor;
  ctx.fillText(attributionText, width / 2, attributionY, maxVerseWidth);

  // === 6. Bhavarth Box ===
  if (bhavarth && bLines.length > 0) {
    const midY = coupletCardTopY + coupletCardH + innerGap * 0.5 + midDividerH * 0.35;
    if (isStory) {
      ctx.save();
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.8;
      ctx.font = '22px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❖   ✦   ❖', width / 2, midY, boxW);
      ctx.restore();
    }

    const boxY = Math.min(
      footerTopY - bhavarthBoxH,
      coupletCardTopY + coupletCardH + innerGap + midDividerH
    );

    ctx.save();
    ctx.fillStyle = imageRendered
      ? 'rgba(12, 8, 6, 0.80)'
      : isLightBg
      ? 'rgba(255, 253, 247, 0.90)'
      : 'rgba(15, 6, 8, 0.64)';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.4;
    if (typeof (ctx as any).roundRect === 'function') {
      ctx.beginPath();
      (ctx as any).roundRect(boxX, boxY, boxW, bhavarthBoxH, 20);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(boxX, boxY, boxW, bhavarthBoxH);
      ctx.strokeRect(boxX, boxY, boxW, bhavarthBoxH);
    }
    ctx.restore();

    const bhavarthLabel =
      language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Essence' : 'भावार्थ';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accentColor;
    ctx.font = `bold ${isStory ? 26 : 22}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
    ctx.fillText(`।। ${bhavarthLabel} ।।`, width / 2, boxY + (isStory ? 40 : 32), boxW - 56);

    // Vertically center the Bhavarth lines inside the box body area
    const bodyTop = boxY + boxTitlePadTop;
    const bodyH = bhavarthBoxH - boxTitlePadTop - boxPadBottom;
    const totalLinesH = bLines.length * bLineHeight;
    let bY = bodyTop + Math.max(0, (bodyH - totalLinesH) / 2) + bLineHeight * 0.45;

    ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
    ctx.fillStyle = imageRendered ? '#FEF08A' : primaryTextColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const bl of bLines) {
      ctx.fillText(bl.trim(), width / 2, bY, boxW - 64);
      bY += bLineHeight;
    }
  }

  // === 7. Footer Zone (Untouched <SahebBandagiFooter /> canvas emblem) ===
  if (showBranding) {
    ctx.save();
    ctx.strokeStyle = isLightBg ? 'rgba(180, 83, 9, 0.35)' : 'rgba(251, 191, 36, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(width * 0.22, footerDividerY);
    ctx.lineTo(width * 0.78, footerDividerY);
    ctx.stroke();
    ctx.restore();

    const footerL1 =
      language === 'pb'
        ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ (Saheb World)'
        : language === 'en'
        ? 'Courtesy: Saheb World'
        : 'सौजन्य: साहेब वर्ल्ड (Saheb World)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLightBg ? '#78350F' : accentColor;
    ctx.font = `bold ${isStory ? 26 : 22}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
    ctx.fillText(footerL1, width / 2, footerCourtesyY, width - 160);
  }

  drawSahebBandagiFooterOnCanvas(ctx, width / 2, footerSalutationY, {
    language,
    color: imageRendered ? '#FFFFFF' : primaryTextColor,
    fontSize: isStory ? 32 : 26,
    showLotusHands: true,
    maxWidth: width - 120,
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate image blob'));
          return;
        }
        const objectUrl = URL.createObjectURL(blob);
        const fileName = `SahebWorld_Sakhi_${sakhi.number}_${language}.png`;
        resolve({
          blob,
          objectUrl,
          fileName,
          width,
          height,
        });
      },
      'image/png',
      1.0
    );
  });
}
