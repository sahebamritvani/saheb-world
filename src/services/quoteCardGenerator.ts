import { Sakhi, Language, SACRED_BRANDING } from '../types';
import { formatCoupletIntoTwoLines, formatCoupletString } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE } from './shareTemplate';
import { drawSatyanaamBannerOnCanvas, drawSahebBandagiFooterOnCanvas } from '../utils/sacredCanvasEmblems';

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
}

export const CARD_THEMES: Record<string, CardThemeItem> = {
  // 🏛️ श्रेणी १: पावन धाम एवं तीर्थ स्थल (Sacred Kabir Dhams & Sthals)
  lahartara_pond: {
    id: 'lahartara_pond',
    label: 'श्वेत कमल व सत्यलोक मेहराब',
    bg: '#061824',
    text: '#E0F2FE',
    secondary: '#7DD3FC',
    accent: '#38BDF8',
  },
  maghar_dham: {
    id: 'maghar_dham',
    label: 'मगहर निर्वाण स्थली',
    bg: '#180E08',
    text: '#FEF3C7',
    secondary: '#FCD34D',
    accent: '#F59E0B',
  },
  kabir_chaura_kashi: {
    id: 'kabir_chaura_kashi',
    label: 'कबीर चौरा मठ मूलगादी',
    bg: '#1C1008',
    text: '#FEF08A',
    secondary: '#FDE047',
    accent: '#FBBF24',
  },
  saheb_app_icon: {
    id: 'saheb_app_icon',
    label: 'Saheb World स्वर्ण प्रतीक',
    bg: '#2D0A0A',
    text: '#FEF3C7',
    secondary: '#FDE68A',
    accent: '#FACC15',
  },
  satlok_divya_dham: {
    id: 'satlok_divya_dham',
    label: 'सत्यलोक दिव्य धाम',
    bg: '#3B2308',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#F59E0B',
  },
  damakheda_bandhavgarh: {
    id: 'damakheda_bandhavgarh',
    label: 'पावन पर्वत कबीर आश्रम',
    bg: '#071A12',
    text: '#DCFCE7',
    secondary: '#86EFAC',
    accent: '#10B981',
  },
  neeru_teela_entrance: {
    id: 'neeru_teela_entrance',
    label: 'कबीर आश्रम — प्रभात दर्शन',
    bg: '#1A0D08',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#F59E0B',
  },
  kabirchaura_charan_paduka: {
    id: 'kabirchaura_charan_paduka',
    label: 'आदि मूलगादी — कबीर मंदिर',
    bg: '#1C1205',
    text: '#FFFDF7',
    secondary: '#FEF08A',
    accent: '#FBBF24',
  },
  maghar_sunset_samadhi: {
    id: 'maghar_sunset_samadhi',
    label: 'मगहर धाम — स्वर्णिम प्रांगण',
    bg: '#240A02',
    text: '#FFFDF7',
    secondary: '#FED7AA',
    accent: '#F97316',
  },
  kabirchaura_campus_shikhara: {
    id: 'kabirchaura_campus_shikhara',
    label: 'कबीर चौरा मठ — वट प्रांगण',
    bg: '#03141F',
    text: '#FFFDF7',
    secondary: '#BAE6FD',
    accent: '#38BDF8',
  },
  kabir_mandir_satsang_garbhagriha: {
    id: 'kabir_mandir_satsang_garbhagriha',
    label: 'श्री कबीर मंदिर — सत्संग गर्भगृह',
    bg: '#1C1508',
    text: '#FFFDF7',
    secondary: '#FEF08A',
    accent: '#FACC15',
  },
  kabir_samadhi_shrine_floral: {
    id: 'kabir_samadhi_shrine_floral',
    label: 'श्री सतगुरु कबीर पावन समाधि स्थल',
    bg: '#1F1008',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#F59E0B',
  },
  kabir_inner_sanctum_door: {
    id: 'kabir_inner_sanctum_door',
    label: 'मूल समाधि स्थल — अंतःकक्ष',
    bg: '#021B12',
    text: '#FFFDF7',
    secondary: '#BBF7D0',
    accent: '#34D399',
  },
  tapovan_golden_sunrise_banyan: {
    id: 'tapovan_golden_sunrise_banyan',
    label: 'तपोवन प्रभात — स्वर्णिम वन प्रपात',
    bg: '#241103',
    text: '#FFFDF7',
    secondary: '#FEF08A',
    accent: '#FACC15',
  },
  divine_banyan_portal_light: {
    id: 'divine_banyan_portal_light',
    label: 'दिव्य वट वृक्ष — प्रकाश द्वार',
    bg: '#051A0E',
    text: '#FFFDF7',
    secondary: '#BBF7D0',
    accent: '#34D399',
  },
  sacred_hillside_nature_grove: {
    id: 'sacred_hillside_nature_grove',
    label: 'पवित्र गिरिकंदरा व जलप्रपात',
    bg: '#041724',
    text: '#FFFDF7',
    secondary: '#BAE6FD',
    accent: '#38BDF8',
  },

  // 🌸 श्रेणी २: पुष्प उद्यान एवं कमल (Flowers & Sacred Gardens)
  white_lotus_sanctuary: {
    id: 'white_lotus_sanctuary',
    label: 'श्वेत कमल सरोवर',
    bg: '#041A14',
    text: '#ECFDF5',
    secondary: '#6EE7B7',
    accent: '#34D399',
  },
  parijat_rose_garden: {
    id: 'parijat_rose_garden',
    label: 'पारिजात व गुलाब उद्यान',
    bg: '#220808',
    text: '#FFF1F2',
    secondary: '#FDA4AF',
    accent: '#E11D48',
  },

  // 🌿 श्रेणी ३: शांत प्रकृति (Serene Nature)
  brahma_muhurta_dawn: {
    id: 'brahma_muhurta_dawn',
    label: 'ब्रह्म मुहूर्त वन प्रपात',
    bg: '#1A0F03',
    text: '#FEF3C7',
    secondary: '#FDE68A',
    accent: '#FAD074',
  },
  moonlit_serenity: {
    id: 'moonlit_serenity',
    label: 'हरित पर्वत झरना',
    bg: '#020817',
    text: '#F0F9FF',
    secondary: '#BAE6FD',
    accent: '#7DD3FC',
  },

  // 💠 श्रेणी ४: दिव्य ज्यामितीय पैटर्न (Sacred Geometric Patterns)
  ashtakamal_mandala: {
    id: 'ashtakamal_mandala',
    label: 'सत्यलोक स्वर्ण प्रतीक',
    bg: '#1C0A0A',
    text: '#FEF9C3',
    secondary: '#FDE047',
    accent: '#FACC15',
  },
  royal_arch_lattice: {
    id: 'royal_arch_lattice',
    label: 'स्वर्ण जाल व सत्यलोक महल',
    bg: '#200B06',
    text: '#FEF3C7',
    secondary: '#FCD34D',
    accent: '#F59E0B',
  },
  satyanaam_celestial_palace: {
    id: 'satyanaam_celestial_palace',
    label: 'सत्यनाम — स्वर्णिम सत्यलोक महल',
    bg: '#2B1A06',
    text: '#FFFBEB',
    secondary: '#FDE68A',
    accent: '#FACC15',
  },
  satyanaam_rainbow_temples: {
    id: 'satyanaam_rainbow_temples',
    label: 'सत्यनाम — इंद्रधनुषी श्वेत धाम',
    bg: '#0C1E2E',
    text: '#F0F9FF',
    secondary: '#BAE6FD',
    accent: '#38BDF8',
  },
  satyanaam_cosmic_mandir: {
    id: 'satyanaam_cosmic_mandir',
    label: 'सत्यनाम — दिव्य प्रकाश मंदिर',
    bg: '#2D1804',
    text: '#FFFBEB',
    secondary: '#FEF08A',
    accent: '#F59E0B',
  },
  rose_arch_garden: {
    id: 'rose_arch_garden',
    label: 'गुलाब पुष्प मेहराब उद्यान',
    bg: '#2A0812',
    text: '#FFF1F2',
    secondary: '#FDA4AF',
    accent: '#FB7185',
  },
  golden_kamal_sarovar_dawn: {
    id: 'golden_kamal_sarovar_dawn',
    label: 'स्वर्ण प्रभात कमल सरोवर',
    bg: '#062216',
    text: '#FEF9C3',
    secondary: '#FDE047',
    accent: '#FACC15',
  },
  reflection_lotus_lake: {
    id: 'reflection_lotus_lake',
    label: 'पावन प्रतिबिंब श्वेत कमल झील',
    bg: '#052E16',
    text: '#ECFDF5',
    secondary: '#86EFAC',
    accent: '#34D399',
  },
  radiant_white_lotus_bloom: {
    id: 'radiant_white_lotus_bloom',
    label: 'प्रफुल्लित श्वेत कमल दर्शन',
    bg: '#022C22',
    text: '#ECFDF5',
    secondary: '#A7F3D0',
    accent: '#34D399',
  },
  misty_emerald_waterfall_lake: {
    id: 'misty_emerald_waterfall_lake',
    label: 'नील-हरित वादी झरना व सरोवर',
    bg: '#042F2E',
    text: '#F0FDFA',
    secondary: '#99F6E4',
    accent: '#2DD4BF',
  },
  sacred_framed_white_lotus: {
    id: 'sacred_framed_white_lotus',
    label: 'स्वर्ण फ्रेम — दिव्य श्वेत कमल',
    bg: '#422006',
    text: '#FFFDF7',
    secondary: '#FDE68A',
    accent: '#FACC15',
  },

  // 1. शाही भोजपत्र क्रीम (Royal Bhojpatra Cream & Gold)
  royal_bhojpatra: {
    id: 'royal_bhojpatra',
    label: 'शाही भोजपत्र क्रीम',
    bg: '#FAF3E0',
    text: '#2E1C0C',
    secondary: '#78350F',
    accent: '#B45309',
  },
  bandhavgarh_forest: {
    id: 'bandhavgarh_forest',
    label: 'पर्वत कबीर आश्रम दर्शन',
    bg: '#071A12',
    text: '#DCFCE7',
    secondary: '#86EFAC',
    accent: '#10B981',
  },
  jagannath_puri_math: {
    id: 'jagannath_puri_math',
    label: 'जगन्नाथ पुरी कबीर मठ',
    bg: '#0B192C',
    text: '#FEF9C3',
    secondary: '#FDE047',
    accent: '#EAB308',
  },
  damakheda_darshan: {
    id: 'damakheda_darshan',
    label: 'पावन समाधि एवं अंतःकक्ष',
    bg: '#220804',
    text: '#FFEDD5',
    secondary: '#FDBA74',
    accent: '#F97316',
  },

  // Backward-compatible aliases
  royal: { id: 'royal', label: 'शाही पीताम्बरी', bg: '#FFFDF9', text: '#2E1C0C', secondary: '#78350F', accent: '#B45309' },
  scenic_tree: { id: 'scenic_tree', label: 'बरगद घाट', bg: '#1A120B', text: '#FEF08A', secondary: '#FDE047', accent: '#F59E0B' },
  scenic_maghar: { id: 'scenic_maghar', label: 'मगहर तीर्थ धाम', bg: '#120D08', text: '#FEF3C7', secondary: '#FCD34D', accent: '#F59E0B' },
  saffron: { id: 'saffron', label: 'केसरिया भक्ति', bg: '#FDF2E9', text: '#2E1A0C', secondary: '#9A3412', accent: '#EA580C' },
  emerald: { id: 'emerald', label: 'हरित शांति', bg: '#E8F8F5', text: '#142C24', secondary: '#065F46', accent: '#059669' },
  oled: { id: 'oled', label: 'परम शांत (डार्क)', bg: '#121212', text: '#E5E7EB', secondary: '#9CA3AF', accent: '#D97706' },
  nature_mountain: { id: 'nature_mountain', label: 'उषःकाल पर्वत', bg: '#2D1B06', text: '#FAD074', secondary: '#F59E0B', accent: '#F59E0B' },
  nature_forest: { id: 'nature_forest', label: 'सघन वन', bg: '#061A12', text: '#6EE7B7', secondary: '#34D399', accent: '#10B981' },
  nature_sunset: { id: 'nature_sunset', label: 'संध्या लालिमा', bg: '#2A0820', text: '#FFD166', secondary: '#FB7185', accent: '#F43F5E' },
  nature_river: { id: 'nature_river', label: 'अमृत सरिता', bg: '#031B2E', text: '#67E8F9', secondary: '#38BDF8', accent: '#06B6D4' },
  nature_autumn: { id: 'nature_autumn', label: 'स्वर्ण ऋतु', bg: '#2C1A04', text: '#FFE082', secondary: '#FBBF24', accent: '#F59E0B' },
};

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
}): Promise<GeneratedCardResult> {
  const { sakhi, language, ratio = '1:1', design = 'royal_bhojpatra', customText, showBranding = true } = options;

  let width = 1080;
  let height = 1080; // Default 1:1

  if (ratio === '9:16' || ratio === 'story') {
    width = 1080;
    height = 1920; // Exact WhatsApp Status / Story vertical format
  } else if (ratio === '16:9') {
    width = 1920;
    height = 1080;
  } else if (ratio === 'portrait') {
    width = 1080;
    height = 1350;
  } else {
    width = 1080;
    height = 1080;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const themeItem = CARD_THEMES[design] || CARD_THEMES.royal_bhojpatra || Object.values(CARD_THEMES)[0];

  // 1. Draw background (Image asset if available, else solid color + gradient)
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

        // Rich dark scrim overlay for high text contrast
        ctx.fillStyle = 'rgba(12, 8, 5, 0.58)';
        ctx.fillRect(0, 0, width, height);
      }
    } catch {}
  }

  if (!imageRendered) {
    ctx.fillStyle = themeItem.bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Gradient Overlay for subtle depth
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (design === 'royal_bhojpatra') {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.40)');
      grad.addColorStop(1, 'rgba(245, 230, 195, 0.25)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Subtle circular Saheb World 3D emblem watermark (opacity: 0.08) + radial glow
  if (showBranding) {
    const sunGrad = ctx.createRadialGradient(width / 2, height * 0.45, 20, width / 2, height * 0.45, 320);
    sunGrad.addColorStop(0, 'rgba(217, 119, 6, 0.12)');
    sunGrad.addColorStop(0.6, 'rgba(217, 119, 6, 0.04)');
    sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.45, 320, 0, Math.PI * 2);
    ctx.fill();

    try {
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      logoImg.src = '/Saheb_World_icon.jpg';
      await new Promise<void>((resolve) => {
        logoImg.onload = () => resolve();
        logoImg.onerror = () => resolve();
      });
      if (logoImg.complete && logoImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.08;
        const logoSize = Math.min(width, height) * 0.36;
        const lx = (width - logoSize) / 2;
        const ly = height * 0.44 - logoSize / 2;
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.44, logoSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logoImg, lx, ly, logoSize, logoSize);
        ctx.restore();
      }
    } catch {}
  }

  // 4. Decorative Border
  ctx.strokeStyle = themeItem.accent || '#D97706';
  ctx.lineWidth = ratio === '9:16' ? 14 : 12;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // 5. Header: Satyanaam with Royal 3D Golden Filigree & Rose
  const headerY = ratio === '9:16' ? 120 : 100;
  drawSatyanaamBannerOnCanvas(ctx, width / 2, headerY, {
    language,
    color: themeItem.accent || '#D97706',
    fontSize: ratio === '9:16' ? 36 : 32,
    showFiligree: true,
  });

  ctx.font = 'bold 24px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
  ctx.fillStyle = imageRendered ? '#FEF3C7' : themeItem.text;
  ctx.fillText(
    language === 'pb'
      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਾਖੀ'
      : language === 'en'
      ? 'Satguru Kabir Saheb Sacred Sakhi'
      : 'सतगुरु कबीर साहेब पावन साखी',
    width / 2,
    headerY + 42
  );

  // Ornamental Divider: ✦ ─── ❖ ─── ✦
  ctx.fillStyle = themeItem.accent || '#D97706';
  ctx.font = '20px serif';
  ctx.fillText('✦ ─── ❖ ─── ✦', width / 2, headerY + 76);

  // 6. Main Verse Text (Strictly 2 lines ending with double danda ॥ with horizontal auto-fit & colophon removal)
  const cleanVerseSource = (customText || sakhi.text[language] || sakhi.text.hi)
    .replace(/॥\s*(?:ਸਲੋਕ|सलोक|Salok)\s*(?:ਭਗਤ|भगत|Bhagat)\s*(?:ਕਬੀਰ|कबीर|Kabir)\s*(?:ਜੀਉ|जीउ|Jio)\s*(?:ਕੇ|के|Ke)\s*(?:ਸਮਾਪਤ|समाप्त|Samaapat)\s*॥/gi, '')
    .replace(/\(ਸਮਾਪਤ\)|\(समाप्त\)/gi, '')
    .trim();
  const [l1, l2] = formatCoupletIntoTwoLines(cleanVerseSource, language);
  const rawLines = [l1, l2].filter(Boolean);

  const maxVerseWidth = width - 140;
  let verseFontSize = ratio === '9:16' ? 46 : 40;

  // Auto-fit check
  ctx.font = `bold italic ${verseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
  for (const line of rawLines) {
    while (ctx.measureText(line).width > maxVerseWidth && verseFontSize > 24) {
      verseFontSize -= 1;
      ctx.font = `bold italic ${verseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
    }
  }

  ctx.fillStyle = imageRendered ? '#FFFFFF' : themeItem.text;
  if (imageRendered) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 10;
  }
    ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const verseLineHeight = verseFontSize * 1.5;
  let currentY = ratio === '9:16' ? height * 0.31 : height * 0.32;

  rawLines.forEach((line) => {
    ctx.fillText(line.trim(), width / 2, currentY, maxVerseWidth);
    currentY += verseLineHeight;
  });
  
 }

  // 7. Attribution Line right below Doha: "— सतगुरु कबीर साहेब" with crisp high contrast and no heavy blurry shadow
  const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
  ctx.font = 'bold 26px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
  const isLightBg = !imageRendered && (design === 'royal_bhojpatra' || themeItem.bg.startsWith('#FA') || themeItem.bg.startsWith('#FF') || themeItem.bg.startsWith('#FE'));
  ctx.fillStyle = isLightBg ? '#7F1D1D' : (themeItem.accent || '#FDE047');
  ctx.fillText(attributionText, width / 2, currentY + 12);
  currentY += 46;

  // 8. Auto-Height Dynamic Bhavarth Box (100% visible, never spills or clips)
  const bhavarth = sakhi.bhavarth[language] || sakhi.bhavarth.hi;
  if (bhavarth) {
    const boxW = width - 140;
    const boxX = 70;
    const footerLimit = height * 0.82;
    const maxAllowedBoxH = Math.max(140, footerLimit - currentY - 24);
    const titlePadding = 52;
    const bottomPadding = 24;

    const words = bhavarth.split(/\s+/).filter(Boolean);
    let bFontSize = ratio === '9:16' ? 26 : 22;
    let bLines: string[] = [];
    let bLineHeight = bFontSize * 1.55;

    // Dynamic auto-fit loop so all words fit without any clipping
    while (bFontSize >= 14) {
      ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
      bLines = [];
      let curLine = '';
      for (let n = 0; n < words.length; n++) {
        const testLine = curLine ? `${curLine} ${words[n]}` : words[n];
        if (ctx.measureText(testLine).width > boxW - 50) {
          if (curLine) bLines.push(curLine);
          curLine = words[n];
        } else {
          curLine = testLine;
        }
      }
      if (curLine) bLines.push(curLine);

      bLineHeight = bFontSize * 1.55;
      const neededH = titlePadding + (bLines.length * bLineHeight) + bottomPadding;
      if (neededH <= maxAllowedBoxH || bFontSize <= 14) {
        break;
      }
      bFontSize -= 1;
    }

    const dynamicBoxH = Math.min(maxAllowedBoxH, titlePadding + bLines.length * bLineHeight + bottomPadding);
    const boxY = Math.min(footerLimit - dynamicBoxH, Math.max(currentY + 20, ratio === '9:16' ? height * 0.48 : height * 0.52));

    // Draw Golden/Translucent Box
    ctx.fillStyle = imageRendered
      ? 'rgba(12, 10, 8, 0.82)'
      : design === 'royal_bhojpatra'
      ? 'rgba(255, 253, 247, 0.92)'
      : 'rgba(12, 10, 8, 0.78)';
    ctx.strokeStyle = themeItem.accent || '#D97706';
    ctx.lineWidth = 2;

    if (typeof (ctx as any).roundRect === 'function') {
      ctx.beginPath();
      (ctx as any).roundRect(boxX, boxY, boxW, dynamicBoxH, 16);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(boxX, boxY, boxW, dynamicBoxH);
      ctx.strokeRect(boxX, boxY, boxW, dynamicBoxH);
    }

    // Localized Bhavarth Header
    const bhavarthLabel =
      language === 'pb' ? 'ਭਾਵਾਰਥ:' : language === 'en' ? 'Essence:' : 'भावार्थ:';
    ctx.fillStyle = themeItem.accent || '#D97706';
    ctx.font = 'bold 22px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
    ctx.fillText(`।। ${bhavarthLabel} ।।`, width / 2, boxY + 36);

    // Render wrapped lines safely inside box without dropping any line
    ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
    ctx.fillStyle = imageRendered ? '#FEF08A' : themeItem.text;
    let bY = boxY + titlePadding + 14;

    bLines.forEach((bl) => {
      ctx.fillText(bl.trim(), width / 2, bY);
      bY += bLineHeight;
    });
  }

  // 9. Clean Unified Localized Footer with generous bottom padding so footer lines NEVER touch or overlap lower border:
  if (showBranding) {
    const footerL1 =
      language === 'pb'
        ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ (Saheb World)'
        : language === 'en'
        ? 'Courtesy: Saheb World'
        : 'सौजन्य: साहेब वर्ल्ड (Saheb World)';

    ctx.fillStyle = themeItem.accent || '#D97706';
    ctx.font = 'bold 22px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
    ctx.fillText(footerL1, width / 2, height - (ratio === '9:16' ? 115 : 95));
  }

  drawSahebBandagiFooterOnCanvas(ctx, width / 2, height - (ratio === '9:16' ? 64 : 52), {
    language,
    color: imageRendered ? '#FFFFFF' : themeItem.text,
    fontSize: ratio === '9:16' ? 28 : 24,
    showLotusHands: true,
  });

  return new Promise<GeneratedCardResult>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas toBlob failed'));
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      const fileName = `SahebWorld_Sakhi_${sakhi.number || 'Card'}_${Date.now()}.png`;
      resolve({
        blob,
        objectUrl,
        fileName,
        width,
        height,
      });
    }, 'image/png');
  });
}
