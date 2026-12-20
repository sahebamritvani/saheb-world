import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Share2,
  MessageCircle,
  Check,
  Sparkles,
  User,
  Palette,
  Quote,
  RotateCcw,
} from 'lucide-react';
import { AppView, Language, SACRED_BRANDING } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

import { formatCoupletString, formatCoupletIntoTwoLines } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE, buildStandardShareText } from '../services/shareTemplate';
import { SatyanaamBanner, SahebBandagiFooter, GoldenRoseFiligreeIcon } from './SacredIcons';
import {
  drawSatyanaamBannerOnCanvas,
  drawSahebBandagiFooterOnCanvas,
  drawGoldenRoseFiligreeOnCanvas,
  preloadSacredCanvasEmblems,
} from '../utils/sacredCanvasEmblems';

interface KabirVaniCardMakerProps {
  language: Language;
  onSelectLanguage?: (lang: Language) => void;
  onNavigateView: (view: AppView) => void;
  onClose: () => void;
}

type CardThemeId = 'saffron-sunset' | 'pure-white-gold' | 'royal-maroon' | 'serene-lotus';

interface CardThemeConfig {
  id: CardThemeId;
  name: Record<Language, string>;
  bgGradient: [string, string, string];
  previewBgClass: string;
  borderColor: string;
  innerBorderColor: string;
  textColor: string;
  accentColor: string;
  mutedColor: string;
  badgeBg: string;
}

const CARD_THEMES: CardThemeConfig[] = [
  {
    id: 'saffron-sunset',
    name: {
      hi: 'केसरिया संध्या (Saffron Sunset)',
      pb: 'ਕੇਸਰੀ ਸੰਧਿਆ (Saffron Sunset)',
      en: 'Saffron Sunset',
    },
    bgGradient: ['#7C2D12', '#C2410C', '#D97706'],
    previewBgClass: 'bg-gradient-to-br from-[#7C2D12] via-[#C2410C] to-[#D97706]',
    borderColor: '#FDE68A',
    innerBorderColor: 'rgba(253, 230, 138, 0.45)',
    textColor: '#FFFBEB',
    accentColor: '#FDE047',
    mutedColor: '#FEF3C7',
    badgeBg: 'rgba(67, 20, 7, 0.42)',
  },
  {
    id: 'pure-white-gold',
    name: {
      hi: 'श्वेत एवं स्वर्ण (Pure White & Gold)',
      pb: 'ਸ਼ੁੱਧ ਚਿੱਟਾ ਤੇ ਸੁਨਹਿਰੀ (White & Gold)',
      en: 'Pure White & Gold',
    },
    bgGradient: ['#FFFFFF', '#FDF8EE', '#FEF3C7'],
    previewBgClass: 'bg-gradient-to-br from-[#FFFFFF] via-[#FDF8EE] to-[#FEF3C7]',
    borderColor: '#D97706',
    innerBorderColor: 'rgba(217, 119, 6, 0.35)',
    textColor: '#451A03',
    accentColor: '#6B1D1D',
    mutedColor: '#78350F',
    badgeBg: 'rgba(217, 119, 6, 0.12)',
  },
  {
    id: 'royal-maroon',
    name: {
      hi: 'शाही महरून (Royal Maroon)',
      pb: 'ਸ਼ਾਹੀ ਮਹਿਰੂਨ (Royal Maroon)',
      en: 'Royal Maroon',
    },
    bgGradient: ['#3B0A0A', '#6B1D1D', '#4C0D0D'],
    previewBgClass: 'bg-gradient-to-br from-[#3B0A0A] via-[#6B1D1D] to-[#4C0D0D]',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.4)',
    textColor: '#FFFDF7',
    accentColor: '#FBBF24',
    mutedColor: '#FDE68A',
    badgeBg: 'rgba(0, 0, 0, 0.32)',
  },
  {
    id: 'serene-lotus',
    name: {
      hi: 'शान्त कमल (Serene Lotus)',
      pb: 'ਸ਼ਾਂਤ ਕਮਲ (Serene Lotus)',
      en: 'Serene Lotus',
    },
    bgGradient: ['#FFF1F2', '#FDF2F8', '#FEF3C7'],
    previewBgClass: 'bg-gradient-to-br from-[#FFF1F2] via-[#FDF2F8] to-[#FEF3C7]',
    borderColor: '#9D174D',
    innerBorderColor: 'rgba(157, 23, 77, 0.28)',
    textColor: '#500724',
    accentColor: '#9D174D',
    mutedColor: '#831843',
    badgeBg: 'rgba(157, 23, 77, 0.08)',
  },
];

export interface SacredCardPhotoBg {
  id: string;
  name: Record<Language, string>;
  sub: Record<Language, string>;
  imgSrc: string;
  accentColor: string;
  borderColor: string;
  innerBorderColor: string;
  textColor: string;
  previewBg: string;
}

export const SACRED_CARD_PHOTO_BACKGROUNDS: SacredCardPhotoBg[] = [
  {
    id: 'card-neeru-teela',
    name: {
      hi: 'Saheb World स्वर्ण प्रतीक',
      pb: 'Saheb World ਸੁਨਹਿਰੀ ਪ੍ਰਤੀਕ',
      en: 'Saheb World Golden Medallion',
    },
    sub: {
      hi: '।। सत्यनाम ।। श्वेत कमल सरोवर स्वर्ण पदक',
      pb: '।। ਸਤਯਨਾਮ ।। ਸ਼ਵੇਤ ਕਮਲ ਸੁਨਹਿਰੀ ਪ੍ਰਤੀਕ',
      en: 'Golden Medallion on White Lotus Waters',
    },
    imgSrc: '/images/saheb_world_logo_main.jpg',
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #2D0A0A 0%, #8C3E1E 100%)',
  },
  {
    id: 'card-charan-paduka',
    name: {
      hi: 'सत्यलोक दिव्य धाम',
      pb: 'ਸਤਿਲੋਕ ਦਿਵਯ ਧਾਮ',
      en: 'Satyalok Divya Dham',
    },
    sub: {
      hi: 'स्वर्णिम प्रकाश महल व अनंत सोपान',
      pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਕਾਸ਼ ਮਹਿਲ ਤੇ ਦਿਵਯ ਆਭਾ',
      en: 'Celestial Golden Palace & Radiant Steps',
    },
    imgSrc: '/images/Charoyug_01.jpg',
    accentColor: '#FDE047',
    borderColor: '#FBBF24',
    innerBorderColor: 'rgba(251, 191, 36, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #2B1704 0%, #B87C21 100%)',
  },
  {
    id: 'card-maghar-sunset',
    name: {
      hi: 'मगहर निर्वाण स्थली',
      pb: 'ਮਗਹਰ ਨਿਰਵਾਣ ਅਸਥਲੀ',
      en: 'Maghar Nirvana Dham',
    },
    sub: {
      hi: 'प्रभात पावन समाधि प्रांगण व स्वर्ण बॉर्डर',
      pb: 'ਪ੍ਰਭਾਤ ਪਾਵਨ ਸਮਾਧੀ ਤੇ ਸੁਨਹਿਰੀ ਬਾਰਡਰ',
      en: 'Morning Samadhi Sanctuary & Golden Lattice',
    },
    imgSrc: '/images/Satguruji_04.jpg',
    accentColor: '#FDE047',
    borderColor: '#F97316',
    innerBorderColor: 'rgba(249, 115, 22, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #240A02 0%, #D95A1E 100%)',
  },
  {
    id: 'card-kabirchaura-campus',
    name: {
      hi: 'कबीर चौरा मठ — श्वेत मंदिर',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮਠ — ਸ਼ਵੇਤ ਮੰਦਿਰ',
      en: 'Kabir Chaura Marble Shrine',
    },
    sub: {
      hi: 'विशाल वट छाया व सुनहरा प्रभात प्रांगण',
      pb: 'ਪਾਵਨ ਬਰਗਦ ਛਾਂ ਤੇ ਸੁਨਹਿਰੀ ਪ੍ਰਾਂਗਣ',
      en: 'Sunlit Banyan Courtyard & White Dome',
    },
    imgSrc: '/images/Satguru_ji_02.jpg',
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1C1008 0%, #7C2D12 100%)',
  },
  {
    id: 'card-kabir-mandir-garbhagriha',
    name: {
      hi: 'पर्वत कबीर आश्रम दर्शन',
      pb: 'ਪਰਬਤ ਕਬੀਰ ਆਸ਼ਰਮ ਦਰਸ਼ਨ',
      en: 'Misty Mountain Kabir Ashram',
    },
    sub: {
      hi: 'धुंध-छादित पर्वत व स्वर्ण मेहराबदार आश्रम',
      pb: 'ਪਰਬਤ ਵਾਦੀ ਤੇ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ ਆਸ਼ਰਮ',
      en: 'Mountain Valley Kabir Ashram at Dawn',
    },
    imgSrc: '/images/Satguru_ji_03.jpg',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1C1508 0%, #A6802C 100%)',
  },
  {
    id: 'card-kabir-samadhi-floral',
    name: {
      hi: 'पावन समाधि एवं अंतःकक्ष',
      pb: 'ਪਾਵਨ ਸਮਾਧੀ ਤੇ ਅੰਦਰੂਨੀ ਦਰਸ਼ਨ',
      en: 'Sacred Samadhi & Inner Sanctum',
    },
    sub: {
      hi: 'सतगुरु दर्शन, पुष्प अर्पण व अखंड दीप',
      pb: 'ਸਤਗੁਰੂ ਦਰਸ਼ਨ, ਪੁਸ਼ਪ ਅਰਪਨ ਤੇ ਅਖੰਡ ਦੀਪ',
      en: 'Satguru Portrait, Flowers & Eternal Diya',
    },
    imgSrc: '/images/Sahebji_20.jpg',
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1F1008 0%, #9E4F28 100%)',
  },
  {
    id: 'card-inner-sanctum-door',
    name: {
      hi: 'श्वेत कमल व सत्यलोक मेहराब',
      pb: 'ਸ਼ਵੇਤ ਕਮਲ ਤੇ ਸਤਿਲੋਕ ਮਹਿਰਾਬ',
      en: 'White Lotus & Satyalok Arches',
    },
    sub: {
      hi: 'शांत जल पर खिले श्वेत कमल व संगमरमर द्वार',
      pb: 'ਸ਼ਾਂਤ ਜਲ ਤੇ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ',
      en: 'Tranquil Floating Lotuses & White Arches',
    },
    imgSrc: '/images/Satguru_ji_05.jpg',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #021B12 0%, #107A57 100%)',
  },
  {
    id: 'card-tapovan-sunrise',
    name: {
      hi: 'तपोवन स्वर्णिम वन प्रपात',
      pb: 'ਤਪੋਵਨ ਸੁਨਹਿਰੀ ਜੰਗਲ ਝਰਨਾ',
      en: 'Sunlit Forest Cascade & Pool',
    },
    sub: {
      hi: 'स्वर्ण किरणें, श्वेत पुष्प व निर्मल जलप्रपात',
      pb: 'ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ, ਫੁੱਲ ਤੇ ਨਿਰਮਲ ਝਰਨਾ',
      en: 'Golden Forest Rays & Emerald Waterfall',
    },
    imgSrc: '/images/Ulta_variksh.jpg',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #241103 0%, #E08226 100%)',
  },
  {
    id: 'card-divine-banyan-portal',
    name: {
      hi: 'पारिजात व गुलाब मंदिर उद्यान',
      pb: 'ਪਾਰਿਜਾਤ ਤੇ ਗੁਲਾਬ ਮੰਦਿਰ ਬਗ਼ੀਚਾ',
      en: 'Parijat & Rose Temple Garden',
    },
    sub: {
      hi: 'सुगंधित पारिजात व गुलाबी गुलाब प्रभात दर्शन',
      pb: 'ਤਾਜ਼ੇ ਪਾਰਿਜਾਤ ਤੇ ਗੁਲਾਬੀ ਗੁਲਾਬ ਫੁੱਲ',
      en: 'Dewy White Parijat & Soft Pink Roses',
    },
    imgSrc: '/images/satyanaam_rose_3d.jpg',
    accentColor: '#FDA4AF',
    borderColor: '#FB7185',
    innerBorderColor: 'rgba(251, 113, 133, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #220808 0%, #881337 100%)',
  },
  {
    id: 'card-sacred-hillside',
    name: {
      hi: 'हरित पर्वत झरना',
      pb: 'ਹਰਾ ਪਰਬਤ ਝਰਨਾ',
      en: 'Emerald Mountain Waterfall',
    },
    sub: {
      hi: 'हरियाली, पर्वत शृंखला व स्वच्छ निर्झर धारा',
      pb: 'ਹਰੀਆਂ ਪਹਾੜੀਆਂ ਤੇ ਨਿਰਮਲ ਝਰਨਾ ਧਾਰਾ',
      en: 'Lush Green Hills & Flowing Cascade',
    },
    imgSrc: '/images/charo_yug_sahebji_01.jpg',
    accentColor: '#7DD3FC',
    borderColor: '#38BDF8',
    innerBorderColor: 'rgba(56, 189, 248, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #041724 0%, #156B9E 100%)',
  },
  {
    id: 'card-satyanaam-palace',
    name: {
      hi: 'सत्यनाम — स्वर्णिम सत्यलोक महल',
      pb: 'ਸਤਯਨਾਮ — ਸੁਨਹਿਰੀ ਸਤਿਲੋਕ ਮਹਿਲ',
      en: 'Satyanaam — Golden Satyalok Palace',
    },
    sub: {
      hi: 'स्वर्ण सूर्य आभा, निर्झर व कमल सोपान',
      pb: 'ਸੁਨਹਿਰੀ ਸੂਰਜ ਮੰਡਲ, ਝਰਨੇ ਤੇ ਕਮਲ ਮਾਰਗ',
      en: 'Golden Sun Halo & Celestial Palace',
    },
    imgSrc: '/images/Charoyug_01.jpg',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #2B1A06 0%, #9A6418 100%)',
  },
  {
    id: 'card-satyanaam-rainbow',
    name: {
      hi: 'सत्यनाम — इंद्रधनुषी श्वेत धाम',
      pb: 'ਸਤਯਨਾਮ — ਸਤਰੰਗੀ ਸ਼ਵੇਤ ਧਾਮ',
      en: 'Satyanaam — Celestial Rainbow Dham',
    },
    sub: {
      hi: 'श्वेत मंदिर शिखर, इंद्रधनुषी आभा व कमल सरोवर',
      pb: 'ਸ਼ਵੇਤ ਮੰਦਿਰ, ਸਤਰੰਗੀ ਕਿਰਨਾਂ ਤੇ ਕਮਲ ਝਰਨੇ',
      en: 'White Marble Sanctuaries & Rainbow Skies',
    },
    imgSrc: '/images/charo_yug_sahebji_01.jpg',
    accentColor: '#7DD3FC',
    borderColor: '#38BDF8',
    innerBorderColor: 'rgba(56, 189, 248, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #0C1E2E 0%, #0284C7 100%)',
  },
  {
    id: 'card-satyanaam-cosmic',
    name: {
      hi: 'सत्यनाम — दिव्य प्रकाश मंदिर',
      pb: 'ਸਤਯਨਾਮ — ਦਿਵਯ ਪ੍ਰਕਾਸ਼ ਮੰਦਿਰ',
      en: 'Satyanaam — Cosmic Golden Mandir',
    },
    sub: {
      hi: 'अनंत दिव्य प्रकाश, स्वर्ण मंदिर व कमल सरिता',
      pb: 'ਬ੍ਰਹਮੰਡੀ ਪ੍ਰਕਾਸ਼, ਸੁਨਹਿਰੀ ਕਲਸ਼ ਤੇ ਧਿਆਨ ਮਾਰਗ',
      en: 'Radiant Cosmic Temple & Golden Lotus River',
    },
    imgSrc: '/images/Satguruji_04.jpg',
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #2D1804 0%, #B45309 100%)',
  },
  {
    id: 'card-rose-arch-garden',
    name: {
      hi: 'गुलाब पुष्प मेहराब उद्यान',
      pb: 'ਗੁਲਾਬ ਪੁਸ਼ਪ ਮਹਿਰਾਬ ਬਗ਼ੀਚਾ',
      en: 'Sunlit Rose Archway Garden',
    },
    sub: {
      hi: 'सतरंगी गुलाब कुंज, पावन पथ व सुनहरी किरणें',
      pb: 'ਰੰਗ-ਬਿਰੰਗੇ ਗੁਲਾਬ ਤੇ ਸਵੇਰ ਦੀ ਧੁੱਪ',
      en: 'Blooming Rose Trellis Path & Morning Light',
    },
    imgSrc: '/images/satyanaam_rose_3d.jpg',
    accentColor: '#FDA4AF',
    borderColor: '#FB7185',
    innerBorderColor: 'rgba(251, 113, 133, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #2A0812 0%, #881337 100%)',
  },
  {
    id: 'card-framed-white-lotus',
    name: {
      hi: 'स्वर्ण फ्रेम — दिव्य श्वेत कमल',
      pb: 'ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ — ਦਿਵਯ ਸ਼ਵੇਤ ਕਮਲ',
      en: 'Golden Framed Luminous Lotus',
    },
    sub: {
      hi: 'पारंपरिक स्वर्ण बॉर्डर व दैदीप्यमान श्वेत कमल',
      pb: 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ ਤੇ ਨਿਰਮਲ ਜਲ ਤੇ ਦਿਵਯ ਕਮਲ',
      en: 'Delicate Golden Border & Glowing White Lotus',
    },
    imgSrc: '/images/saheb_world_logo_main.jpg',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #422006 0%, #CA8A04 100%)',
  },
  {
    id: 'card-golden-kamal-dawn',
    name: {
      hi: 'स्वर्ण प्रभात कमल सरोवर',
      pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਕਮਲ ਸਰੋਵਰ',
      en: 'Golden Sunlight Lotus Pond',
    },
    sub: {
      hi: 'प्रभात स्वर्ण किरणों में खिले पावन श्वेत कमल',
      pb: 'ਸਵੇਰ ਦੀ ਸੁਨਹਿਰੀ ਧੁੱਪ ਵਿੱਚ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ',
      en: 'Morning Sunbeams over White Lotus Pond',
    },
    imgSrc: '/images/Satguru_ji_05.jpg',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #062216 0%, #14532D 100%)',
  },
  {
    id: 'card-reflection-lotus-lake',
    name: {
      hi: 'पावन प्रतिबिंब श्वेत कमल झील',
      pb: 'ਪਾਵਨ ਪ੍ਰਤਿਬਿੰਬ ਸ਼ਵੇਤ ਕਮਲ ਝੀਲ',
      en: 'Mirror Reflection Lotus Lake',
    },
    sub: {
      hi: 'निर्मल सरोवर जल पर श्वेत कमल प्रतिबिंब',
      pb: 'ਸ਼ਾਂਤ ਜਲ ਪ੍ਰਤਿਬਿੰਬ ਤੇ ਹਰੀਆਂ ਟਾਹਣੀਆਂ',
      en: 'White Lotuses Reflected in Still Pond Water',
    },
    imgSrc: '/images/Satguru_ji_02.jpg',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #052E16 0%, #15803D 100%)',
  },
  {
    id: 'card-radiant-white-lotus',
    name: {
      hi: 'प्रफुल्लित श्वेत कमल दर्शन',
      pb: 'ਖਿੜਿਆ ਹੋਇਆ ਸ਼ਵੇਤ ਕਮਲ ਦਰਸ਼ਨ',
      en: 'Radiant Blooming White Lotus',
    },
    sub: {
      hi: 'हरित पत्तों पर दैदीप्यमान शुद्ध श्वेत कमल',
      pb: 'ਸ਼ੁੱਧ ਸ਼ਵੇਤ ਕਮਲ ਦਲ ਤੇ ਹਰਿਆਲੀ',
      en: 'Pure Luminous White Lotus on Emerald Leaves',
    },
    imgSrc: '/images/Satguru_ji_03.jpg',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #022C22 0%, #059669 100%)',
  },
  {
    id: 'card-misty-emerald-waterfall',
    name: {
      hi: 'नील-हरित वादी झरना व सरोवर',
      pb: 'ਨੀਲ-ਹਰੀ ਵਾਦੀ ਝਰਨਾ ਤੇ ਸਰੋਵਰ',
      en: 'Misty Emerald Waterfall & Lake',
    },
    sub: {
      hi: 'धुंध से ढकी हरित वादियाँ, प्रपात व शांत जल',
      pb: 'ਧੁੰਦ ਵਾਲੀਆਂ ਪਹਾੜੀਆਂ, ਝਰਨਾ ਤੇ ਸ਼ਾਂਤ ਝੀਲ',
      en: 'Misty Green Valley Cascade & Tranquil Lake',
    },
    imgSrc: '/images/Ulta_variksh.jpg',
    accentColor: '#5EEAD4',
    borderColor: '#14B8A6',
    innerBorderColor: 'rgba(20, 184, 166, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #042F2E 0%, #0F766E 100%)',
  },
];

const PRELOADED_QUOTES: Record<Language, string[]> = {
  hi: [
    'ना हम किया ना कर सके, ना करने योग सरीर।\nजो कुछ किया साहेब किया, कहत कबीर कबीर॥',
    'गुरु गोविन्द दोऊ खड़े, काके लागू पाँय।\nबलिहारी गुरु आपने, गोविन्द दियो बताय॥',
    'ऐसी वाणी बोलिए, मन का आपा खोय।\nऔरन को शीतल करे, आपहुं शीतल होय॥',
    'माटी कहे कुम्हार से, तू क्या रूँदे मोहि।\nइक दिन ऐसा आएगा, मैं रूँदूंगी तोहि॥',
  ],
  pb: [
    'ਨਾ ਹਮ ਕੀਆ ਨਾ ਕਰ ਸਕੇ, ਨਾ ਕਰਨੇ ਯੋਗ ਸਰੀਰ।\nਜੋ ਕੁਛ ਕੀਆ ਸਾਹੇਬ ਕੀਆ, ਕਹਤ ਕਬੀਰ ਕਬੀਰ॥',
    'ਗੁਰੂ ਗੋਵਿੰਦ ਦੋਊ ਖੜੇ, ਕਾਕੇ ਲਾਗੂ ਪਾਂਇ।\nਬਲਿਹਾਰੀ ਗੁਰੂ ਆਪਨੇ, ਗੋਵਿੰਦ ਦਿਓ ਬਤਾਇ॥',
    'ਐਸੀ ਬਾਣੀ ਬੋਲੀਏ, ਮਨ ਕਾ ਆਪਾ ਖੋਇ।\nਔਰਨ ਕੋ ਸੀਤਲ ਕਰੇ, ਆਪਹੁਂ ਸੀਤਲ ਹੋਇ॥',
    'ਮਾਟੀ ਕਹੇ ਕੁਮ੍ਹਾਰ ਸੇ, ਤੂ ਕਿਆ ਰੂੰਦੇ ਮੋਹਿ।\nਇਕ ਦਿਨ ਐਸਾ ਆਏਗਾ, ਮੈਂ ਰੂੰਦੂੰਗੀ ਤੋਹਿ॥',
  ],
  en: [
    'Naa ham kiyaa naa kar sake, naa karne yog sareer |\nJo kuchh kiyaa Saheb kiyaa, kahat Kabir Kabir ||',
    'Guru and God both stand before me, to whom should I bow first?\nGlory to the Guru, who showed me the path to God.',
    'Speak such sacred words that dissolve personal pride;\nSoothing the hearts of others while filling yourself with divine peace.',
    'Clay says to the potter, why do you trample me?\nA day shall come, when I shall trample thee.',
  ],
};

const STORAGE_KEY = 'sahebworld_card_maker_prefs_v1';

interface CardMakerPrefs {
  senderName: string;
  selectedTheme: CardThemeId;
  bgMode: 'photo' | 'gradient';
  selectedPhotoId: string;
  cardsGeneratedCount: number;
  showBranding: boolean;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const testLine = `${currentLine} ${words[i]}`;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }
  return lines;
}

export const KabirVaniCardMaker: React.FC<KabirVaniCardMakerProps> = ({
  language,
  onSelectLanguage,
  onNavigateView,
  onClose,
}) => {
  const { theme, isDarkMode } = useAppTheme();

  const [prefs, setPrefs] = useState<CardMakerPrefs>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          senderName: typeof parsed.senderName === 'string' ? parsed.senderName : '',
          selectedTheme: parsed.selectedTheme || 'saffron-sunset',
          bgMode: (parsed.bgMode === 'photo' || parsed.bgMode === 'gradient') ? parsed.bgMode : 'photo',
          selectedPhotoId: typeof parsed.selectedPhotoId === 'string' ? parsed.selectedPhotoId : 'card-neeru-teela',
          cardsGeneratedCount: Number(parsed.cardsGeneratedCount) || 0,
          showBranding: typeof parsed.showBranding === 'boolean' ? parsed.showBranding : true,
        };
      }
    } catch {}
    return {
      senderName: '',
      selectedTheme: 'saffron-sunset',
      bgMode: 'photo',
      selectedPhotoId: 'card-neeru-teela',
      cardsGeneratedCount: 0,
      showBranding: true,
    };
  });

  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [quoteText, setQuoteText] = useState<string>(() => PRELOADED_QUOTES[language][0]);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isCustomMode) {
      const presets = PRELOADED_QUOTES[language] || PRELOADED_QUOTES.hi;
      setQuoteText(presets[selectedPresetIdx] || presets[0]);
    }
  }, [language, selectedPresetIdx, isCustomMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }, [prefs]);

  const activeTheme = CARD_THEMES.find((t) => t.id === prefs.selectedTheme) || CARD_THEMES[0];
  const activePhoto = SACRED_CARD_PHOTO_BACKGROUNDS.find((p) => p.id === prefs.selectedPhotoId) || SACRED_CARD_PHOTO_BACKGROUNDS[0];

  const ui = {
    hi: {
      title: 'कबीर वाणी कार्ड मेकर',
      subtitle: 'पावन दोहे, साखी या अपनी शुभकामनाओं के साथ सुंदर आध्यात्मिक कार्ड बनाएं, डाउनलोड करें और शेयर करें।',
      selectQuote: '१. पावन वाणी चुनें या स्वयं लिखें',
      writeOwn: 'अपना संदेश लिखें',
      customPlaceholder: 'अपना दोहा, साखी या पावन शुभकामना यहाँ लिखें...',
      yourName: '२. आपका नाम (कार्ड के नीचे दिखेगा)',
      namePlaceholder: 'उदा. रामदास साहेब / आपका शुभ नाम',
      courtesyPrefix: 'सौजन्य:',
      chooseTheme: '३. आध्यात्मिक थीम चुनें',
      livePreview: 'कार्ड पूर्वावलोकन (Live Preview)',
      downloadBtn: 'कार्ड डाउनलोड करें (PNG)',
      shareBtn: 'शेयर करें',
      whatsappBtn: 'WhatsApp पर भेजें',
      resetBtn: 'रीसेट',
      createdLabel: 'निर्मित कार्ड:',
      downloadedToast: 'पावन वाणी कार्ड सफलतापूर्वक डाउनलोड हो गया!',
      sharedToast: 'कार्ड साझा किया गया!',
      defaultCourtesy: 'सौजन्य: साहेब वर्ल्ड (Saheb World)',
    },
    pb: {
      title: 'ਕਬੀਰ ਬਾਣੀ ਕਾਰਡ ਮੇਕਰ',
      subtitle: 'ਪਾਵਨ ਦੋਹੇ, ਸਾਖੀ ਜਾਂ ਆਪਣੀਆਂ ਸ਼ੁਭਕਾਮਨਾਵਾਂ ਨਾਲ ਸੁੰਦਰ ਅਧਿਆਤਮਕ ਕਾਰਡ ਬਣਾਓ, ਡਾਊਨਲੋਡ ਕਰੋ ਅਤੇ ਸਾਂਝਾ ਕਰੋ।',
      selectQuote: '੧. ਪਾਵਨ ਬਾਣੀ ਚੁਣੋ ਜਾਂ ਖੁਦ ਲਿਖੋ',
      writeOwn: 'ਆਪਣਾ ਸੰਦੇਸ਼ ਲਿਖੋ',
      customPlaceholder: 'ਆਪਣਾ ਦੋਹਾ, ਸਾਖੀ ਜਾਂ ਪਾਵਨ ਸੰਦੇਸ਼ ਇੱਥੇ ਲਿਖੋ...',
      yourName: '੨. ਤੁਹਾਡਾ ਨਾਮ (ਕਾਰਡ ਦੇ ਹੇਠਾਂ ਦਿਖੇਗਾ)',
      namePlaceholder: 'ਜਿਵੇਂ: ਗੁਰਮੁਖ ਸਿੰਘ / ਤੁਹਾਡਾ ਨਾਮ',
      courtesyPrefix: 'ਸੌਜਨਯ:',
      chooseTheme: '੩. ਅਧਿਆਤਮਕ ਥੀਮ ਚੁਣੋ',
      livePreview: 'ਕਾਰਡ ਝਲਕ (Live Preview)',
      downloadBtn: 'ਕਾਰਡ ਡਾਊਨਲੋਡ ਕਰੋ (PNG)',
      shareBtn: 'ਸਾਂਝਾ ਕਰੋ',
      whatsappBtn: 'WhatsApp ਤੇ ਭੇਜੋ',
      resetBtn: 'ਰੀਸੈੱਟ',
      createdLabel: 'ਬਣਾਏ ਗਏ ਕਾਰਡ:',
      downloadedToast: 'ਪਾਵਨ ਬਾਣੀ ਕਾਰਡ ਸਫਲਤਾਪੂਰਵਕ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!',
      sharedToast: 'ਕਾਰਡ ਸਾਂਝਾ ਕੀਤਾ ਗਿਆ!',
      defaultCourtesy: 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ (Saheb World)',
    },
    en: {
      title: 'Kabir Vani Greeting Card Maker',
      subtitle: 'Create, customize, download, and share devotional greeting cards with sacred couplets and your personal courtesy.',
      selectQuote: '1. Choose a Sacred Quote or Write Your Own',
      writeOwn: 'Write Custom Quote',
      customPlaceholder: 'Type your Kabir Doha, Sakhi, or spiritual greeting here...',
      yourName: '2. Your Name (Displayed at bottom of card)',
      namePlaceholder: 'e.g., Ananya Sharma',
      courtesyPrefix: 'Courtesy:',
      chooseTheme: '3. Select Spiritual Background Theme',
      livePreview: 'Live Card Preview',
      downloadBtn: 'Download Card (PNG)',
      shareBtn: 'Share Card',
      whatsappBtn: 'Share on WhatsApp',
      resetBtn: 'Reset',
      createdLabel: 'Cards Created:',
      downloadedToast: 'Sacred greeting card downloaded successfully!',
      sharedToast: 'Card shared!',
      defaultCourtesy: 'Courtesy: Saheb World',
    },
  }[language];

  const courtesyLine = prefs.senderName.trim()
    ? `${ui.courtesyPrefix} ${prefs.senderName.trim()}`
    : prefs.showBranding
    ? ui.defaultCourtesy
    : '';

  const renderCardToCanvas = async (): Promise<{ blob: Blob; dataUrl: string }> => {
    const canvas = canvasRef.current || document.createElement('canvas');
    const size = 1080;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const isPhotoBg = prefs.bgMode === 'photo';
    const currentBorderColor = isPhotoBg ? activePhoto.borderColor : activeTheme.borderColor;
    const currentInnerBorderColor = isPhotoBg ? activePhoto.innerBorderColor : activeTheme.innerBorderColor;
    const currentAccentColor = isPhotoBg ? activePhoto.accentColor : activeTheme.accentColor;
    const currentTextColor = isPhotoBg ? activePhoto.textColor : activeTheme.textColor;
    const currentMutedColor = isPhotoBg ? '#FDE68A' : activeTheme.mutedColor;

    if (isPhotoBg) {
      let photoLoaded = false;
      if (activePhoto.imgSrc) {
        try {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          await new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = activePhoto.imgSrc;
          });

          if (img.complete && img.naturalWidth > 0) {
            photoLoaded = true;
            const imgRatio = img.naturalWidth / img.naturalHeight;
            const canvasRatio = 1;
            let dw = size;
            let dh = size;
            let dx = 0;
            let dy = 0;
            if (imgRatio > canvasRatio) {
              dh = size;
              dw = size * imgRatio;
              dx = (size - dw) / 2;
            } else {
              dw = size;
              dh = size / imgRatio;
              dy = (size - dh) / 2;
            }
            ctx.drawImage(img, dx, dy, dw, dh);

            // Multi-stop sacred dark scrim overlay for luminous depth and crisp legibility
            const scrim = ctx.createLinearGradient(0, 0, 0, size);
            scrim.addColorStop(0, 'rgba(14, 7, 4, 0.72)');
            scrim.addColorStop(0.32, 'rgba(14, 7, 4, 0.46)');
            scrim.addColorStop(0.68, 'rgba(12, 6, 4, 0.56)');
            scrim.addColorStop(1, 'rgba(8, 4, 2, 0.84)');
            ctx.fillStyle = scrim;
            ctx.fillRect(0, 0, size, size);
          }
        } catch {
          photoLoaded = false;
        }
      }

      if (!photoLoaded) {
        const hexMatches = activePhoto.previewBg.match(/#[0-9A-Fa-f]{6}/g);
        const grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, hexMatches?.[0] || '#2D0A0A');
        grad.addColorStop(0.5, activePhoto.borderColor || '#5C1910');
        grad.addColorStop(1, hexMatches?.[1] || '#B45309');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = 'rgba(12, 8, 4, 0.42)';
        ctx.fillRect(0, 0, size, size);
      }
    } else {
      // Gradient background
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, activeTheme.bgGradient[0]);
      grad.addColorStop(0.5, activeTheme.bgGradient[1]);
      grad.addColorStop(1, activeTheme.bgGradient[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Subtle radial glow
      const rad = ctx.createRadialGradient(size / 2, size * 0.45, 40, size / 2, size * 0.45, size * 0.55);
      rad.addColorStop(0, 'rgba(255,255,255,0.12)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, size, size);
    }

    // Outer frame
    ctx.strokeStyle = currentBorderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(42, 42, size - 84, size - 84);

    // Inner hairline frame
    ctx.strokeStyle = currentInnerBorderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, size - 132, size - 132);

    // Corner ornamental lotus arcs
    const corners = [
      [66, 66],
      [size - 66, 66],
      [66, size - 66],
      [size - 66, size - 66],
    ];
    ctx.fillStyle = currentBorderColor;
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Header text: Satyanaam with Royal 3D Golden Filigree & Rose
    await preloadSacredCanvasEmblems();
    drawSatyanaamBannerOnCanvas(ctx, size / 2, 165, {
      language,
      color: currentAccentColor,
      fontSize: 34,
      showFiligree: true,
    });

    // 3D Golden Rose Filigree Divider (replaces plain lotus emoji)
    drawGoldenRoseFiligreeOnCanvas(ctx, size / 2, 238, { size: 46 });

    // Main quote text: strictly formatted into 2 lines ending with ॥, wrapped cleanly inside maxVerseWidth
    const maxVerseWidth = size - 190;
    const [line1, line2] = formatCoupletIntoTwoLines(quoteText.trim() || PRELOADED_QUOTES[language][0], language);
    const seedLines = [line1, line2].filter(Boolean);

    const wrapLine = (txt: string, maxW: number): string[] => {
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

    ctx.fillStyle = currentTextColor;
    if (isPhotoBg) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 12;
    }

    let fontSizePx = 48;
    ctx.font = `bold ${fontSizePx}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
    for (const sl of seedLines) {
      while (ctx.measureText(sl).width > maxVerseWidth && fontSizePx > 28) {
        fontSizePx -= 1;
        ctx.font = `bold ${fontSizePx}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
      }
    }

    const dohaLines = seedLines.flatMap((sl) => wrapLine(sl, maxVerseWidth)).slice(0, 4);
    const lineHeight = fontSizePx * 1.56;
    const totalTextHeight = dohaLines.length * lineHeight;
    let startY = Math.max(335, size / 2 - totalTextHeight / 2 - 14);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const line of dohaLines) {
      ctx.fillText(line.trim(), size / 2, startY, maxVerseWidth);
      startY += lineHeight;
    }
    if (isPhotoBg) {
      ctx.shadowBlur = 0;
    }

    // Attribution Line right below Doha: "— बंदीछोड़ सतगुरु कबीर साहेब"
    const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = currentAccentColor;
    ctx.font = 'bold 28px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif';
    ctx.fillText(attributionText, size / 2, startY + 20, maxVerseWidth);

    if (courtesyLine) {
      // Divider above courtesy
      ctx.strokeStyle = currentInnerBorderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(250, size - 246);
      ctx.lineTo(size - 250, size - 246);
      ctx.stroke();

      // Courtesy / Name at bottom
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = currentAccentColor;
      ctx.font = 'bold 30px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif';
      ctx.fillText(courtesyLine, size / 2, size - 186, size - 180);
    }

    // Clean Unified Closing Salutation with Royal Lotus Hands
    drawSahebBandagiFooterOnCanvas(ctx, size / 2, size - 122, {
      language,
      color: currentMutedColor,
      fontSize: 28,
      showLotusHands: true,
    });

    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to create image blob'));
      }, 'image/png');
    });

    return { blob, dataUrl };
  };

  const incrementCount = () => {
    setPrefs((prev) => ({
      ...prev,
      cardsGeneratedCount: prev.cardsGeneratedCount + 1,
    }));
  };

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleDownloadCard = async () => {
    try {
      setIsGenerating(true);
      sacredHaptics.mediumTap();
      const { dataUrl } = await renderCardToCanvas();
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `saheb-world-card-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      incrementCount();
      showToast(ui.downloadedToast);
    } catch {
      showToast('Could not generate image.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNativeShare = async () => {
    try {
      setIsGenerating(true);
      sacredHaptics.mediumTap();
      const { blob, dataUrl } = await renderCardToCanvas();
      const file = new File([blob], 'saheb-world-kabir-vani.png', { type: 'image/png' });
      const shareText = buildStandardShareText({
        text: quoteText.trim() || PRELOADED_QUOTES[language][0],
        language,
        customCourtesy: prefs.senderName.trim() || undefined,
      });

      if (navigator.share) {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: ui.title,
            text: shareText,
            files: [file],
          });
          incrementCount();
          showToast(ui.sharedToast);
          return;
        }
        await navigator.share({
          title: ui.title,
          text: shareText,
        });
        incrementCount();
        showToast(ui.sharedToast);
        return;
      }

      // Fallback: download image
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `saheb-world-card-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      incrementCount();
      showToast(ui.downloadedToast);
    } catch {
      // User cancelled share
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWhatsAppShare = () => {
    sacredHaptics.lightTap();
    const shareText = buildStandardShareText({
      text: quoteText.trim() || PRELOADED_QUOTES[language][0],
      language,
      customCourtesy: prefs.senderName.trim() || undefined,
    });
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    incrementCount();
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 animate-fadeIn">


      {/* Header */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#231812' : '#FDF8EE',
          borderColor: '#D97706',
        }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1
            style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
            className="text-xl sm:text-3xl font-serif font-black tracking-tight"
          >
            {ui.title}
          </h1>
          <span
            style={{ color: theme.textSecondary }}
            className="text-xs font-serif font-bold tabular-nums"
          >
            {ui.createdLabel} {prefs.cardsGeneratedCount}
          </span>
        </div>
        <p style={{ color: theme.textSecondary }} className="text-xs sm:text-sm font-serif leading-relaxed max-w-3xl">
          {ui.subtitle}
        </p>
      </div>

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Controls Column */}
        <div
          style={{
            backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
            borderColor: theme.cardBorder,
          }}
          className="lg:col-span-6 rounded-3xl border p-5 sm:p-6 shadow-sm space-y-5 flex flex-col justify-between"
        >
          <div className="space-y-5">
            {/* 1. Quote Selection */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                  className="text-sm font-serif font-black flex items-center gap-2"
                >
                  <Quote className="w-4 h-4 text-[#D97706]" />
                  <span>{ui.selectQuote}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setIsCustomMode((prev) => !prev);
                  }}
                  style={
                    isCustomMode
                      ? { backgroundColor: '#6B1D1D', color: '#FFFFFF' }
                      : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                  }
                  className="px-3 py-1.5 rounded-lg border text-xs font-serif font-bold cursor-pointer transition whitespace-nowrap"
                >
                  {ui.writeOwn}
                </button>
              </div>

              <div className="space-y-2">
                {(PRELOADED_QUOTES[language] || PRELOADED_QUOTES.hi).map((q, idx) => {
                  const selected = !isCustomMode && selectedPresetIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setIsCustomMode(false);
                        setSelectedPresetIdx(idx);
                        setQuoteText(q);
                      }}
                      style={{
                        backgroundColor: selected
                          ? isDarkMode
                            ? 'rgba(217, 119, 6, 0.2)'
                            : '#FDF8EE'
                          : theme.bgSecondary,
                        borderColor: selected ? '#D97706' : theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className="w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed transition cursor-pointer flex items-start justify-between gap-2"
                    >
                      <span className="whitespace-pre-line">{q}</span>
                      {selected && <Check className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                value={quoteText}
                onChange={(e) => {
                  setIsCustomMode(true);
                  setQuoteText(e.target.value);
                }}
                placeholder={ui.customPlaceholder}
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: isCustomMode ? '#D97706' : theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="w-full p-3 rounded-xl border text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
              />
            </div>

            {/* 2. Sender Name */}
            <div className="space-y-2">
              <label
                htmlFor="card-maker-sender-name"
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="text-sm font-serif font-black flex items-center gap-2"
              >
                <User className="w-4 h-4 text-[#D97706]" />
                <span>{ui.yourName}</span>
              </label>
              <input
                id="card-maker-sender-name"
                type="text"
                value={prefs.senderName}
                onChange={(e) => setPrefs((prev) => ({ ...prev, senderName: e.target.value }))}
                placeholder={ui.namePlaceholder}
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>

            {/* Branding Toggle */}
            <div
              className="flex items-center justify-between p-3.5 rounded-2xl border"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            >
              <span style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-bold">
                {language === 'pb'
                  ? 'ਐਪ ਦਾ ਨਾਮ ਅਤੇ ਵਾਟਰਮਾਰਕ ਦਿਖਾਓ'
                  : language === 'en'
                  ? 'Show "Saheb World" Branding & Watermark'
                  : 'ऐप का नाम एवं वाटरमार्क दिखाएं'}
              </span>
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setPrefs((prev) => ({ ...prev, showBranding: !prev.showBranding }));
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                  prefs.showBranding ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    prefs.showBranding ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* 3. Background Themes & Sacred Photos */}
            <div className="space-y-2.5">
              <div
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="text-sm font-serif font-black flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#D97706]" />
                  <span>
                    {language === 'pb' ? '੩. ਪਿੱਠਭੂਮੀ ਤੇ ਥੀਮ ਚੁਣੋ' : language === 'en' ? '3. Background & Theme' : '३. आध्यात्मिक पृष्ठभूमि एवं थीम'}
                  </span>
                </div>
              </div>

              {/* Sub-tabs: Photo Backgrounds vs Color Themes */}
              <div className="flex gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-black/30 border border-amber-500/20">
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, bgMode: 'photo' }));
                  }}
                  className={`flex-1 py-2 px-2.5 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                    prefs.bgMode === 'photo' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {language === 'pb'
                    ? `🏛️ ਪਾਵਨ ਤੀਰਥ ਤੇ ਕੁਦਰਤ (${SACRED_CARD_PHOTO_BACKGROUNDS.length})`
                    : language === 'en'
                    ? `🏛️ Sacred Photos (${SACRED_CARD_PHOTO_BACKGROUNDS.length})`
                    : `🏛️ पावन तीर्थ एवं धाम (${SACRED_CARD_PHOTO_BACKGROUNDS.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, bgMode: 'gradient' }));
                  }}
                  className={`flex-1 py-2 px-2.5 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                    prefs.bgMode === 'gradient' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {language === 'pb' ? '🎨 ਰੰਗ ਤੇ ਗ੍ਰੇਡੀਐਂਟ' : language === 'en' ? '🎨 Color Themes' : '🎨 रंग व ग्रेडिएंट'}
                </button>
              </div>

              {prefs.bgMode === 'photo' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  {SACRED_CARD_PHOTO_BACKGROUNDS.map((photo) => {
                    const isSelected = prefs.selectedPhotoId === photo.id;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setPrefs((prev) => ({ ...prev, selectedPhotoId: photo.id, bgMode: 'photo' }));
                        }}
                        style={{
                          borderColor: isSelected ? '#D97706' : theme.cardBorder,
                          backgroundColor: theme.bgSecondary,
                        }}
                        className={`min-h-[54px] p-2 rounded-xl border-2 flex items-center gap-2.5 transition cursor-pointer text-left ${
                          isSelected ? 'ring-2 ring-amber-500/40 shadow-xs' : 'hover:border-amber-500/50'
                        }`}
                      >
                        {photo.imgSrc ? (
                          <img
                            src={photo.imgSrc}
                            alt={photo.name[language] || photo.name.hi}
                            className="w-10 h-10 rounded-lg object-cover border border-amber-500/30 shrink-0"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <span
                            className="w-10 h-10 rounded-lg border border-amber-500/30 shrink-0"
                            style={{ background: photo.previewBg }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p style={{ color: theme.textPrimary }} className="text-xs font-serif font-bold truncate">
                            {photo.name[language] || photo.name.hi}
                          </p>
                          <p style={{ color: theme.textSecondary }} className="text-[10px] font-serif truncate opacity-85">
                            {photo.sub[language] || photo.sub.hi}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CARD_THEMES.map((tItem) => {
                    const isSelected = prefs.selectedTheme === tItem.id;
                    return (
                      <button
                        key={tItem.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setPrefs((prev) => ({ ...prev, selectedTheme: tItem.id, bgMode: 'gradient' }));
                        }}
                        style={{
                          borderColor: isSelected ? '#D97706' : theme.cardBorder,
                          backgroundColor: theme.bgSecondary,
                        }}
                        className={`min-h-[48px] p-2.5 rounded-xl border-2 flex items-center gap-3 transition cursor-pointer text-left ${
                          isSelected ? 'ring-2 ring-amber-500/30 shadow-xs' : 'hover:border-amber-500/50'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg shrink-0 border border-black/15 ${tItem.previewBgClass}`}
                        />
                        <span
                          style={{ color: theme.textPrimary }}
                          className="text-xs font-serif font-bold truncate"
                        >
                          {tItem.name[language] || tItem.name.hi}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t space-y-2.5" style={{ borderColor: theme.cardBorder }}>
            {statusMessage && (
              <div className="p-2.5 rounded-xl bg-emerald-600/15 border border-emerald-600/30 text-emerald-800 dark:text-emerald-200 text-xs font-serif font-bold text-center">
                {statusMessage}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleDownloadCard}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#6B1D1D] hover:bg-[#541515] text-white text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer active:scale-[0.99] disabled:opacity-60"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{ui.downloadBtn}</span>
              </button>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleNativeShare}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer active:scale-[0.99] disabled:opacity-60"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{ui.shareBtn}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-serif font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{ui.whatsappBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCustomMode(false);
                  setSelectedPresetIdx(0);
                  setQuoteText(PRELOADED_QUOTES[language][0]);
                }}
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.resetBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Column */}
        <div
          style={{
            backgroundColor: isDarkMode ? '#1C1612' : '#FDF8EE',
            borderColor: theme.cardBorder,
          }}
          className="lg:col-span-6 rounded-3xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4"
        >
          <div className="flex items-center justify-between">
            <span
              style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
              className="text-sm font-serif font-black flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#D97706]" />
              <span>{ui.livePreview}</span>
            </span>
            <span style={{ color: theme.textSecondary }} className="text-xs font-serif truncate max-w-[200px]">
              {prefs.bgMode === 'photo' ? (activePhoto.name[language] || activePhoto.name.hi) : (activeTheme.name[language] || activeTheme.name.hi)}
            </span>
          </div>

          {/* Card Visual Frame */}
          <div className="flex-1 flex items-center justify-center">
            <div
              className={`w-full max-w-[460px] aspect-square rounded-2xl p-5 sm:p-8 shadow-xl relative flex flex-col justify-between text-center transition-all overflow-hidden ${
                prefs.bgMode === 'photo' ? '' : activeTheme.previewBgClass
              }`}
              style={{
                border: `4px solid ${prefs.bgMode === 'photo' ? activePhoto.borderColor : activeTheme.borderColor}`,
                backgroundImage:
                  prefs.bgMode === 'photo'
                    ? activePhoto.imgSrc
                      ? `url(${activePhoto.imgSrc})`
                      : activePhoto.previewBg
                    : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              {prefs.bgMode === 'photo' && (
                <div className="absolute inset-0 bg-gradient-to-b from-black/72 via-black/48 to-black/78 pointer-events-none" />
              )}

              <div
                className="absolute inset-3 rounded-xl pointer-events-none"
                style={{
                  border: `1.5px solid ${prefs.bgMode === 'photo' ? activePhoto.innerBorderColor : activeTheme.innerBorderColor}`,
                }}
              />

              <div className="relative z-10 space-y-1.5 pt-2 flex flex-col items-center">
                <SatyanaamBanner
                  language={language}
                  size="sm"
                  color={prefs.bgMode === 'photo' ? activePhoto.accentColor : activeTheme.accentColor}
                />
                <div className="flex items-center justify-center py-0.5 select-none" aria-hidden="true">
                  <GoldenRoseFiligreeIcon size={26} />
                </div>
              </div>

              <div className="relative z-10 px-2 my-auto space-y-2">
                {(() => {
                  const [l1, l2] = formatCoupletIntoTwoLines(quoteText.trim() || PRELOADED_QUOTES[language][0], language);
                  return (
                    <>
                      <div className="space-y-1">
                        <p
                          style={{ color: prefs.bgMode === 'photo' ? activePhoto.textColor : activeTheme.textColor }}
                          className="text-sm sm:text-base md:text-lg font-serif font-bold leading-relaxed whitespace-pre-line break-words drop-shadow-md"
                        >
                          {l1}
                        </p>
                        {l2 && (
                          <p
                            style={{ color: prefs.bgMode === 'photo' ? activePhoto.textColor : activeTheme.textColor }}
                            className="text-sm sm:text-base md:text-lg font-serif font-bold leading-relaxed whitespace-pre-line break-words drop-shadow-md"
                          >
                            {l2}
                          </p>
                        )}
                      </div>
                      <p
                        style={{ color: prefs.bgMode === 'photo' ? activePhoto.accentColor : activeTheme.accentColor }}
                        className="text-xs sm:text-sm font-serif font-bold"
                      >
                        {SACRED_SHARE_TEMPLATE.attribution[language]}
                      </p>
                    </>
                  );
                })()}
              </div>

              <div
                className="relative z-10 pt-3 border-t space-y-1 pb-1"
                style={{
                  borderColor: prefs.bgMode === 'photo' ? activePhoto.innerBorderColor : activeTheme.innerBorderColor,
                }}
              >
                <p
                  style={{ color: prefs.bgMode === 'photo' ? activePhoto.accentColor : activeTheme.accentColor }}
                  className="text-xs sm:text-sm font-serif font-black"
                >
                  {courtesyLine}
                </p>
                <div className="flex justify-center pt-0.5">
                  <SahebBandagiFooter
                    language={language}
                    size="sm"
                    color={prefs.bgMode === 'photo' ? '#FDE68A' : activeTheme.mutedColor}
                  />
                </div>
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
