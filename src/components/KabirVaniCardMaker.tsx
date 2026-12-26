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
  Copy,
  FileText,
  Image as ImageIcon,
  Camera,
  Trash2,
} from 'lucide-react';
import { AppView, Language, Sakhi } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { sakhisDatabase } from '../data/sakhis';
import { getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { getLocalizedGranthaName, formatSakhiShareText } from '../data/translations';

import { formatCoupletIntoTwoLines, ensureSatguruKabirSaheb } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE, buildStandardShareText } from '../services/shareTemplate';
import { SatyanaamBanner, SahebBandagiFooter, GoldenRoseFiligreeIcon } from './SacredIcons';
import { SacredEightFolderGallery } from './SacredEightFolderGallery';
import { getDiscoveredFolderWallpapers, FolderWallpaperItem } from '../utils/folderWallpapers';
import {
  SOLAH_SUKH_BHAVARTH,
  SOLAH_SUKH_FOOTERS,
  SOLAH_SUKH_FULL_TEXT,
  SOLAH_SUKH_HEADERS,
  SOLAH_SUKH_IMAGE_URL,
} from '../data/solahSukhData';
import {
  drawSatyanaamBannerOnCanvas,
  drawSahebBandagiFooterOnCanvas,
  preloadSacredCanvasEmblems,
} from '../utils/sacredCanvasEmblems';
import {
  BORDER_STYLES,
  CONTEXTUAL_SCENES,
  STICKER_ICONS,
  CardBorderStyle,
  CardStickerIconId,
  ContextualSceneSelection,
  detectContextualScene,
  drawBorderStyleOnCanvas,
  drawContextualSceneOnCanvas,
  drawStickerIconOnCanvas,
} from '../utils/contextualCardArt';
import {
  drawBlendedSacredSwaroop,
  drawOrnateDoubleGoldFrame,
  doesImageHaveBakedSatyanaam,
} from '../services/sacredWallpaperCanvasArt';

const cardImgCache = new Map<string, HTMLImageElement>();

async function getCachedCardImage(src: string): Promise<HTMLImageElement | null> {
  const existing = cardImgCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }
  const img = new Image();
  if (!src.startsWith('data:')) {
    img.crossOrigin = 'anonymous';
  }
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
  if (img.complete && img.naturalWidth > 0) {
    if (cardImgCache.size >= 16) {
      const oldest = cardImgCache.keys().next().value;
      if (oldest) cardImgCache.delete(oldest);
    }
    cardImgCache.set(src, img);
    return img;
  }
  return null;
}

interface KabirVaniCardMakerProps {
  language: Language;
  onSelectLanguage?: (lang: Language) => void;
  onNavigateView: (view: AppView) => void;
  onClose: () => void;
}

type CardThemeId = 'sandalwood-solah-sukh' | 'saffron-sunset' | 'pure-white-gold' | 'royal-maroon' | 'serene-lotus';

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
    id: 'sandalwood-solah-sukh',
    name: {
      hi: 'चंदन-पत्र (स्वर्ण कमल)',
      pb: 'ਚੰਦਨ-ਪੱਤਰ (ਸੁਨਹਿਰੀ ਕਮਲ)',
      en: 'Sandalwood Parchment (Lotus)',
    },
    bgGradient: ['#FBF4E2', '#F4E6C6', '#EAD3A4'],
    previewBgClass: 'bg-gradient-to-br from-[#FBF4E2] via-[#F4E6C6] to-[#EAD3A4]',
    borderColor: '#C99B3B',
    innerBorderColor: 'rgba(184, 134, 43, 0.55)',
    textColor: '#3B190B',
    accentColor: '#6B1D1D',
    mutedColor: '#5C2C12',
    badgeBg: 'rgba(201, 155, 59, 0.14)',
  },
  {
    id: 'saffron-sunset',
    name: {
      hi: 'केसरिया संध्या',
      pb: 'ਕੇਸਰੀ ਸੰਧਿਆ',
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
      hi: 'श्वेत एवं स्वर्ण',
      pb: 'ਸ਼ੁੱਧ ਚਿੱਟਾ ਤੇ ਸੁਨਹਿਰੀ',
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
      hi: 'शाही महरून',
      pb: 'ਸ਼ਾਹੀ ਮਹਿਰੂਨ',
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
      hi: 'शान्त कमल',
      pb: 'ਸ਼ਾਂਤ ਕਮਲ',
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
  hasSacredSwaroop?: boolean;
  accentColor: string;
  borderColor: string;
  innerBorderColor: string;
  textColor: string;
  previewBg: string;
}

export const SACRED_CARD_PHOTO_BACKGROUNDS: SacredCardPhotoBg[] = [
  {
    id: 'card-maghar-sunset',
    name: {
      hi: 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb — Sacred Meditation Swaroop',
    },
    sub: {
      hi: 'पावन ध्यान स्वरूप व स्वर्ण फ्रेम',
      pb: 'ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ ਤੇ ਸੁਨਹਿਰੀ ਬਾਰਡਰ',
      en: 'Sacred Meditation Swaroop & Golden Lattice',
    },
    imgSrc: '/images/satguru/Satguruji_04.webp',
    hasSacredSwaroop: true,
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
      hi: 'पावन साहेब स्वरूप व स्वर्ण आभा',
      pb: 'ਪਾਵਨ ਸਾਹੇਬ ਸਰੂਪ ਤੇ ਸੁਨਹਿਰੀ ਆਭਾ',
      en: 'Sacred Saheb Swaroop & Golden Aura',
    },
    imgSrc: '/images/satguru/Sahebji_26.webp',
    hasSacredSwaroop: true,
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1C1008 0%, #7C2D12 100%)',
  },
  {
    id: 'card-kabir-mandir-garbhagriha',
    name: {
      hi: 'चारों युग सतगुरु साहेब',
      pb: 'ਚਾਰੋਂ ਯੁਗ ਸਤਗੁਰੂ ਸਾਹੇਬ',
      en: 'Four Yugas Satguru Saheb',
    },
    sub: {
      hi: 'सतयुग, त्रेता, द्वापर व कलियुग अवतरण',
      pb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਤੇ ਕਲਿਯੁਗ ਅਵਤਰਣ',
      en: 'Satyug, Treta, Dwapar & Kaliyug Darshan',
    },
    imgSrc: '/images/satguru/Charoyug_01.webp',
    hasSacredSwaroop: true,
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1C1508 0%, #A6802C 100%)',
  },
  {
    id: 'card-kabir-samadhi-floral',
    name: {
      hi: 'पुष्प उद्यान व शांत दर्शन',
      pb: 'ਪੁਸ਼ਪ ਉਦਿਆਨ ਤੇ ਸ਼ਾਂਤ ਦਰਸ਼ਨ',
      en: 'Sacred Rose Garden Serenity',
    },
    sub: {
      hi: 'दिव्य पुष्प अर्पण व स्वर्ण आभा',
      pb: 'ਦਿਵਯ ਪੁਸ਼ਪ ਅਰਪਣ ਤੇ ਸੁਨਹਿਰੀ ਆਭਾ',
      en: 'Blooming Rose Sanctuary & Golden Glow',
    },
    imgSrc: '/images/garden/Rose_flower_garden_01.webp',
    accentColor: '#FDE047',
    borderColor: '#F59E0B',
    innerBorderColor: 'rgba(245, 158, 11, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #1F1008 0%, #9E4F28 100%)',
  },
  {
    id: 'card-inner-sanctum-door',
    name: {
      hi: 'पावन निशान साहेब दर्शन',
      pb: 'ਪਾਵਨ ਨਿਸ਼ਾਨ ਸਾਹੇਬ ਦਰਸ਼ਨ',
      en: 'Sacred Nishan Saheb Darshan',
    },
    sub: {
      hi: 'श्वेत सत्यध्वज व पावन आध्यात्मिक आभा',
      pb: 'ਸ਼ਵੇਤ ਸਤਯਧਵਜ ਤੇ ਪਾਵਨ ਆਭਾ',
      en: 'Pure White Flag of Truth & Grace',
    },
    imgSrc: '/images/satguru/Nishan_Saheb_01.webp',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #021B12 0%, #107A57 100%)',
  },
  {
    id: 'card-tapovan-sunrise',
    name: {
      hi: 'तपोवन पावन वट वृक्ष',
      pb: 'ਤਪੋਵਨ ਪਾਵਨ ਵਟ ਬ੍ਰਿਛ',
      en: 'Tapovan Sacred Banyan Tree',
    },
    sub: {
      hi: 'स्वर्ण किरणें व पावन वट छाया',
      pb: 'ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ ਤੇ ਪਾਵਨ ਛਾਂ',
      en: 'Golden Forest Rays & Sacred Shade',
    },
    imgSrc: '/images/nature/Vat_variksh_01.webp',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #241103 0%, #E08226 100%)',
  },
  {
    id: 'card-framed-white-lotus',
    name: {
      hi: 'स्वर्ण प्रभात सूर्योदय',
      pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਸੂਰਜ-ਉਦੇ',
      en: 'Golden Dawn Sunrise',
    },
    sub: {
      hi: 'ब्रह्म मुहूर्त की शांत स्वर्णिम किरणें',
      pb: 'ਬ੍ਰਹਮ ਮੁਹੂਰਤ ਦੀਆਂ ਸ਼ਾਂਤ ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ',
      en: 'Serene Golden Morning Horizon',
    },
    imgSrc: '/images/nature/Sunrise_01.webp',
    accentColor: '#FDE047',
    borderColor: '#FACC15',
    innerBorderColor: 'rgba(250, 204, 21, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #422006 0%, #CA8A04 100%)',
  },
  {
    id: 'card-reflection-lotus-lake',
    name: {
      hi: 'पावन सरिता गोधूलि बेला',
      pb: 'ਪਾਵਨ ਨਦੀ ਸੰਧਿਆ ਵੇਲਾ',
      en: 'Sacred River Twilight',
    },
    sub: {
      hi: 'निर्मल सरोवर जल व शांत संध्या',
      pb: 'ਨਿਰਮਲ ਜਲ ਤੇ ਸ਼ਾਂਤ ਸੰਧਿਆ',
      en: 'Tranquil River Reflections at Dusk',
    },
    imgSrc: '/images/nature/sacred_river_twilight_wallpaper.webp',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #052E16 0%, #15803D 100%)',
  },
  {
    id: 'card-radiant-white-lotus',
    name: {
      hi: 'श्वेत एवं गुलाब पुष्प वाटिका',
      pb: 'ਸ਼ਵੇਤ ਤੇ ਗੁਲਾਬ ਪੁਸ਼ਪ ਵਾਟਿਕਾ',
      en: 'White & Rose Floral Sanctuary',
    },
    sub: {
      hi: 'शुद्ध श्वेत व गुलाब पुष्पों की सुगंध',
      pb: 'ਸ਼ੁੱਧ ਸ਼ਵੇਤ ਤੇ ਗੁਲਾਬ ਫੁੱਲਾਂ ਦੀ ਸੁੰਦਰਤਾ',
      en: 'Pure White & Rose Blossoms in Morning Dew',
    },
    imgSrc: '/images/garden/Rose_and_white_flowers_garden_02.webp',
    accentColor: '#86EFAC',
    borderColor: '#34D399',
    innerBorderColor: 'rgba(52, 211, 153, 0.45)',
    textColor: '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #022C22 0%, #059669 100%)',
  },
];

const PRELOADED_QUOTES: Record<Language, string[]> = {
  hi: [
 'ना हम किया ना कर सके, ना करने योग सरीर।\nजो कुछ किया साहेब किया, कहत कबीर कबीर॥',
 'गुरु गोविन्द दोऊ खड़े, काके लागू पाँय।\nबलिहारी गुरु आपने, गोविन्द दियो बताय॥',
 'ऐसी वाणी बोलिए, मन का आपा खोय।\nऔरन को शीतल करे, आपहुं शीतल होय॥',
 'माटी कहे कुम्हार से, तू क्या रौंदे मोहि।\nइक दिन ऐसा आएगा, मैं रौंदूंगी तोहि॥',
  ],
  pb: [
 'ਨਾ ਹਮ ਕੀਆ ਨਾ ਕਰ ਸਕੇ, ਨਾ ਕਰਨੇ ਯੋਗ ਸਰੀਰ।\nਜੋ ਕੁਛ ਕੀਆ ਸਾਹੇਬ ਕੀਆ, ਕਹਤ ਕਬੀਰ ਕਬੀਰ॥',
 'ਗੁਰੂ ਗੋਵਿੰਦ ਦੋਊ ਖੜੇ, ਕਾਕੇ ਲਾਗੂ ਪਾਂਇ।\nਬਲਿਹਾਰੀ ਗੁਰੂ ਆਪਨੇ, ਗੋਵਿੰਦ ਦਿਓ ਬਤਾਇ॥',
 'ਐਸੀ ਬਾਣੀ ਬੋਲੀਏ, ਮਨ ਕਾ ਆਪਾ ਖੋਇ।\nਔਰਨ ਕੋ ਸੀਤਲ ਕਰੇ, ਆਪਹੁਂ ਸੀਤਲ ਹੋਇ॥',
 'ਮਾਟੀ ਕਹੇ ਕੁਮ੍ਹਾਰ ਸੇ, ਤੂ ਕਿਆ ਰੌਂਦੇ ਮੋਹਿ।\nਇਕ ਦਿਨ ਐਸਾ ਆਏਗਾ, ਮੈਂ ਰੌਂਦੂੰਗੀ ਤੋਹਿ॥',
  ],
  en: [
 'Neither did I do it nor could I; this body has no strength to act.\nWhatever has been done, Saheb alone did it, says Kabir.',
 'Guru and God both stand before me, to whom should I bow first?\nGlory to the Guru, who showed me the path to God.',
 'Speak such sacred words that dissolve personal pride;\nSoothing the hearts of others while filling yourself with divine peace.',
 'Clay says to the potter, why do you trample me?\nA day shall come, when I shall trample thee.',
  ],
};

const STORAGE_KEY = 'sahebworld_card_maker_prefs_v1';

interface CardMakerPrefs {
  senderName: string;
  selectedTheme: CardThemeId;
  bgMode: 'contextual' | 'photo' | 'gradient';
  contextualScene: ContextualSceneSelection;
  borderStyle: CardBorderStyle;
  lastActiveBorderStyle: CardBorderStyle;
  stickerIcon: CardStickerIconId;
  selectedPhotoId: string;
  selectedPhotoSrc?: string;
  cardsGeneratedCount: number;
  showSatyanaamHeader: boolean;
  showSahebBandagiFooter: boolean;
  showBranding: boolean;
  showBhavarth: boolean;
  aspectRatio: '1:1' | '4:5' | '9:16' | '16:9';
}

export const KabirVaniCardMaker: React.FC<KabirVaniCardMakerProps> = ({
  language,
  onNavigateView,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const discoveredFolders = React.useMemo(() => getDiscoveredFolderWallpapers(), []);
  const defaultFolderItem: FolderWallpaperItem | undefined =
    discoveredFolders.find((item) => item.imgSrc.includes('Satguruji_04')) ||
    discoveredFolders.find((item) => item.category === 'satguru') ||
    discoveredFolders[0];
  const photoFileInputRef = useRef<HTMLInputElement | null>(null);

  const [prefs, setPrefs] = useState<CardMakerPrefs>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const safePhotoId =
          typeof parsed.selectedPhotoId === 'string' &&
          SACRED_CARD_PHOTO_BACKGROUNDS.some((p) => p.id === parsed.selectedPhotoId)
            ? parsed.selectedPhotoId
            : 'card-maghar-sunset';
        const storedBorder: CardBorderStyle = parsed.borderStyle || 'royal-double-gold';
        return {
          senderName: typeof parsed.senderName === 'string' ? parsed.senderName : '',
          selectedTheme: parsed.selectedTheme || 'sandalwood-solah-sukh',
          bgMode:
            parsed.bgMode === 'contextual' || parsed.bgMode === 'photo' || parsed.bgMode === 'gradient'
              ? parsed.bgMode
              : 'gradient',
          contextualScene: parsed.contextualScene || 'auto',
          borderStyle: storedBorder,
          lastActiveBorderStyle:
            storedBorder !== 'no-border'
              ? storedBorder
              : parsed.lastActiveBorderStyle || 'royal-double-gold',
          stickerIcon: parsed.stickerIcon || 'none',
          selectedPhotoId: safePhotoId,
          selectedPhotoSrc: typeof parsed.selectedPhotoSrc === 'string' ? parsed.selectedPhotoSrc : defaultFolderItem?.imgSrc,
          cardsGeneratedCount: Number(parsed.cardsGeneratedCount) || 0,
          showSatyanaamHeader: typeof parsed.showSatyanaamHeader === 'boolean' ? parsed.showSatyanaamHeader : true,
          showSahebBandagiFooter: typeof parsed.showSahebBandagiFooter === 'boolean' ? parsed.showSahebBandagiFooter : true,
          showBranding: typeof parsed.showBranding === 'boolean' ? parsed.showBranding : true,
          showBhavarth: typeof parsed.showBhavarth === 'boolean' ? parsed.showBhavarth : true,
          aspectRatio:
            parsed.aspectRatio === '4:5' || parsed.aspectRatio === '9:16' || parsed.aspectRatio === '16:9'
              ? parsed.aspectRatio
              : '4:5',
        };
      }
    } catch {}
    return {
      senderName: '',
      selectedTheme: 'sandalwood-solah-sukh',
      bgMode: 'gradient',
      contextualScene: 'auto',
      borderStyle: 'royal-double-gold',
      lastActiveBorderStyle: 'royal-double-gold',
      stickerIcon: 'none',
      selectedPhotoId: 'card-maghar-sunset',
      selectedPhotoSrc: defaultFolderItem?.imgSrc,
      cardsGeneratedCount: 0,
      showSatyanaamHeader: true,
      showSahebBandagiFooter: true,
      showBranding: true,
      showBhavarth: true,
      aspectRatio: '4:5',
    };
  });

  const [resolvedSakhis] = useState<Sakhi[]>(() => getResolvedSakhisList(sakhisDatabase));
  const [sourceMode, setSourceMode] = useState<'solah-sukh' | 'presets' | 'sakhi' | 'custom'>('solah-sukh');
  const [selectedSakhiId, setSelectedSakhiId] = useState<string>(
    () => getResolvedSakhisList(sakhisDatabase)[0]?.id || 'sakhi-1'
  );
  const [studioTab, setStudioTab] = useState<'card' | 'text'>('card');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [quoteText, setQuoteText] = useState<string>(() => SOLAH_SUKH_FULL_TEXT[language] || SOLAH_SUKH_FULL_TEXT.hi);
  const [bhavarthText, setBhavarthText] = useState<string>(() => SOLAH_SUKH_BHAVARTH[language] || SOLAH_SUKH_BHAVARTH.hi);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [copiedFull, setCopiedFull] = useState<boolean>(false);
  const [copiedVerse, setCopiedVerse] = useState<boolean>(false);
  const [selectedFolderImg, setSelectedFolderImg] = useState<string | undefined>(
    prefs.selectedPhotoSrc || defaultFolderItem?.imgSrc
  );
  const [isUserUploadedCardPhoto, setIsUserUploadedCardPhoto] = useState<boolean>(() =>
    Boolean(prefs.selectedPhotoSrc?.startsWith('data:'))
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewBgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedSakhi =
    resolvedSakhis.find((s) => s.id === selectedSakhiId) || resolvedSakhis[0] || sakhisDatabase[0];

  useEffect(() => {
    if (sourceMode === 'solah-sukh') {
      const lk: Language = language === 'pb' || language === 'en' ? language : 'hi';
      setQuoteText(SOLAH_SUKH_FULL_TEXT[lk]);
      setBhavarthText(SOLAH_SUKH_BHAVARTH[lk]);
    } else if (sourceMode === 'sakhi' && selectedSakhi) {
      setQuoteText(selectedSakhi.text[language] || selectedSakhi.text.hi);
      setBhavarthText(ensureSatguruKabirSaheb(selectedSakhi.bhavarth[language] || selectedSakhi.bhavarth.hi));
    } else if (!isCustomMode && sourceMode === 'presets') {
      const presets = PRELOADED_QUOTES[language] || PRELOADED_QUOTES.hi;
      setQuoteText(presets[selectedPresetIdx] || presets[0]);
      setBhavarthText('');
    }
  }, [language, selectedPresetIdx, isCustomMode, sourceMode, selectedSakhi]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prefs, selectedPhotoSrc: selectedFolderImg }));
    } catch {}
  }, [prefs, selectedFolderImg]);

  const handleCardPhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target?.result as string;
      if (!rawData) return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(img, 0, 0, w, h);
          const resized = off.toDataURL('image/jpeg', 0.88);
          setSelectedFolderImg(resized);
          setIsUserUploadedCardPhoto(true);
          setPrefs((prev) => ({
            ...prev,
            bgMode: 'photo',
            selectedPhotoSrc: resized,
            showSatyanaamHeader: true,
          }));
        }
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  };

  const detectedSceneId = detectContextualScene(
    quoteText || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || ''
  );
  const activeContextualSceneId =
    prefs.contextualScene === 'auto' ? detectedSceneId : prefs.contextualScene;
  const activeContextualMeta =
    CONTEXTUAL_SCENES[activeContextualSceneId] ||
    CONTEXTUAL_SCENES[detectedSceneId] ||
    Object.values(CONTEXTUAL_SCENES)[0];
  const activeTheme = (CARD_THEMES || []).find((t) => t?.id === prefs.selectedTheme) || CARD_THEMES[0];
  const matchedFolderItem = (discoveredFolders || []).find((item) => item?.imgSrc === selectedFolderImg);
  const resolvedPhotoSrc = selectedFolderImg || defaultFolderItem?.imgSrc || '';
  const activePhotoMeta: SacredCardPhotoBg = {
    id: matchedFolderItem?.id || 'custom-photo',
    name: matchedFolderItem?.localizedTitles || {
      hi: 'मेरा चयनित चित्र',
      pb: 'ਮੇਰਾ ਚੁਣਿਆ ਚਿੱਤਰ',
      en: 'Selected Sacred Photo',
    },
    sub: {
      hi: '८ पावन श्रेणियाँ एवं गैलरी संग्रह',
      pb: '੮ ਪਾਵਨ ਸ਼੍ਰੇਣੀਆਂ ਅਤੇ ਗੈਲਰੀ ਸੰਗ੍ਰਹਿ',
      en: '8 Sacred Categories & Gallery',
    },
    imgSrc: resolvedPhotoSrc,
    hasSacredSwaroop: Boolean(matchedFolderItem?.protectSwaroop),
    accentColor: matchedFolderItem?.protectSwaroop ? '#7C1D00' : '#FDE047',
    borderColor: '#C59B27',
    innerBorderColor: 'rgba(197, 155, 39, 0.5)',
    textColor: matchedFolderItem?.protectSwaroop ? '#3A1A0A' : '#FFFDF7',
    previewBg: 'linear-gradient(135deg, #240A02 0%, #92400E 100%)',
  };
  const isStyleFrameSelected = matchedFolderItem?.category === 'styles';
  const activePhoto = activePhotoMeta;

  useEffect(() => {
    if (prefs.bgMode !== 'contextual') return;
    const bgCanvas = previewBgCanvasRef.current;
    if (!bgCanvas) return;
    const ctx = bgCanvas.getContext('2d');
    if (!ctx) return;
    drawContextualSceneOnCanvas(ctx, bgCanvas.width, activeContextualSceneId);
  }, [prefs.bgMode, activeContextualSceneId]);

  const uiMap = {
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
      livePreview: 'कार्ड पूर्वावलोकन',
      downloadBtn: 'कार्ड डाउनलोड करें',
      shareBtn: 'शेयर करें',
      whatsappBtn: 'व्हाट्सएप पर भेजें',
      resetBtn: 'रीसेट',
      createdLabel: 'निर्मित कार्ड:',
      downloadedToast: 'पावन वाणी कार्ड सफलतापूर्वक डाउनलोड हो गया!',
      sharedToast: 'कार्ड साझा किया गया!',
      defaultCourtesy: 'सौजन्य: साहेब वर्ल्ड',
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
      livePreview: 'ਕਾਰਡ ਝਲਕ',
      downloadBtn: 'ਕਾਰਡ ਡਾਊਨਲੋਡ ਕਰੋ',
      shareBtn: 'ਸਾਂਝਾ ਕਰੋ',
      whatsappBtn: 'ਵਟਸਐਪ \'ਤੇ ਭੇਜੋ',
      resetBtn: 'ਰੀਸੈੱਟ',
      createdLabel: 'ਬਣਾਏ ਗਏ ਕਾਰਡ:',
      downloadedToast: 'ਪਾਵਨ ਬਾਣੀ ਕਾਰਡ ਸਫਲਤਾਪੂਰਵਕ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!',
      sharedToast: 'ਕਾਰਡ ਸਾਂਝਾ ਕੀਤਾ ਗਿਆ!',
      defaultCourtesy: 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ',
    },
    en: {
      title: 'Kabir Vani Card Studio',
      subtitle: 'Design, customize, and share devotional greeting cards with Satguru Kabir Saheb’s sacred verses.',
      selectQuote: '1. Select Sacred Verse or Write Custom',
      writeOwn: 'Write Custom Verse',
      customPlaceholder: 'Enter a couplet, Sakhi, or spiritual greeting here...',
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
  };
  const ui = uiMap[language] || uiMap.hi;

  const courtesyLine = prefs.senderName.trim()
    ? `${ui.courtesyPrefix} ${prefs.senderName.trim()}`
    : prefs.showBranding
    ? ui.defaultCourtesy
    : '';

  const renderCardToCanvas = async (): Promise<{ blob: Blob; dataUrl: string }> => {
    const canvas = canvasRef.current || document.createElement('canvas');
    const isStory = prefs.aspectRatio === '9:16';
    const isPortrait = prefs.aspectRatio === '4:5';
    const isWide = prefs.aspectRatio === '16:9';
    const width = isWide ? 1920 : 1080;
    const height = isStory ? 1920 : isPortrait ? 1350 : 1080;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const isContextual = prefs.bgMode === 'contextual';
    const isPhotoBg = prefs.bgMode === 'photo';
    const isProtectedPhoto = isPhotoBg && Boolean(activePhoto.hasSacredSwaroop);
    const currentBorderColor = isContextual
      ? activeContextualMeta.borderColor
      : isPhotoBg
      ? activePhoto.borderColor
      : activeTheme.borderColor;
    const currentInnerBorderColor = isContextual
      ? activeContextualMeta.innerBorderColor
      : isPhotoBg
      ? activePhoto.innerBorderColor
      : activeTheme.innerBorderColor;
    const currentAccentColor = isContextual
      ? activeContextualMeta.accentColor
      : isPhotoBg
      ? activePhoto.accentColor
      : activeTheme.accentColor;
    const currentTextColor = isContextual
      ? activeContextualMeta.textColor
      : isPhotoBg
      ? activePhoto.textColor
      : activeTheme.textColor;
    const currentMutedColor = isContextual
      ? activeContextualMeta.mutedColor
      : isPhotoBg
      ? (isProtectedPhoto ? '#5C3A21' : '#FDE68A')
      : activeTheme.mutedColor;

    let useSplitSwaroop = false;
    let contentLeftX = 0;
    let contentWidth = width;
    let contentTopY = 0;

    if (isContextual) {
      if (width === height) {
        drawContextualSceneOnCanvas(ctx, width, activeContextualSceneId);
      } else {
        const off = document.createElement('canvas');
        off.width = 1080;
        off.height = 1080;
        const offCtx = off.getContext('2d');
        if (offCtx) {
          drawContextualSceneOnCanvas(offCtx, 1080, activeContextualSceneId);
          const scale = Math.max(width / 1080, height / 1080);
          const dw = 1080 * scale;
          const dh = 1080 * scale;
          ctx.drawImage(off, (width - dw) / 2, (height - dh) / 2, dw, dh);
        }
      }
    } else if (isPhotoBg) {
      let photoLoaded = false;
      if (activePhoto.imgSrc) {
        try {
          const img = await getCachedCardImage(activePhoto.imgSrc);

          if (img && img.complete && img.naturalWidth > 0) {
            photoLoaded = true;
            if (isProtectedPhoto) {
              // Silk-sandalwood parchment card: ZERO text overlays sacred Swaroop / Anami / Lok images!
              useSplitSwaroop = true;
              ctx.fillStyle = '#FAF1DC';
              ctx.fillRect(0, 0, width, height);

              const pad = prefs.borderStyle !== 'no-border' ? 54 : 26;
              if (isWide) {
                const splitX = Math.round(width * 0.43);
                drawBlendedSacredSwaroop(ctx, img, {
                  x: pad,
                  y: pad + 12,
                  w: splitX - pad - 16,
                  h: height - pad * 2 - 24,
                  orientation: 'left',
                });
                contentLeftX = splitX;
                contentWidth = width - splitX;
                contentTopY = pad + 14;
              } else {
                const zoneH = Math.round(height * (isStory ? 0.38 : 0.42));
                const zoneW = width - pad * 2;
                const imgRatio = img.naturalWidth / img.naturalHeight;
                const boxRatio = zoneW / zoneH;
                let dw = zoneW;
                let dh = zoneH;
                if (imgRatio > boxRatio) {
                  dw = zoneW;
                  dh = zoneW / imgRatio;
                } else {
                  dh = zoneH;
                  dw = zoneH * imgRatio;
                }
                ctx.fillStyle = '#F5E8C7';
                ctx.fillRect(pad, pad, zoneW, zoneH);
                ctx.drawImage(img, pad + (zoneW - dw) / 2, pad + (zoneH - dh) / 2, dw, dh);

                // Smooth silk-sandalwood fade at lower edge ONLY
                const seamH = Math.max(44, Math.round(zoneH * 0.16));
                const seamTop = pad + zoneH - seamH;
                const fadeGrad = ctx.createLinearGradient(0, seamTop, 0, pad + zoneH);
                fadeGrad.addColorStop(0, 'rgba(250, 241, 220, 0)');
                fadeGrad.addColorStop(0.65, 'rgba(250, 241, 220, 0.82)');
                fadeGrad.addColorStop(1, '#FAF1DC');
                ctx.fillStyle = fadeGrad;
                ctx.fillRect(pad, seamTop, zoneW, seamH + 4);

                contentTopY = pad + zoneH + 14;
              }
            } else {
              const imgRatio = img.naturalWidth / img.naturalHeight;
              const canvasRatio = width / height;
              const dw = imgRatio > canvasRatio ? height * imgRatio : width;
              const dh = imgRatio > canvasRatio ? height : width / imgRatio;
              ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);

              if (isStyleFrameSelected) {
                // Safe central parchment inner box for styles/ frames
                const boxPadX = Math.round(width * 0.13);
                const boxPadY = Math.round(height * 0.15);
                ctx.save();
                ctx.fillStyle = 'rgba(253, 248, 236, 0.88)';
                ctx.strokeStyle = 'rgba(197, 155, 39, 0.65)';
                ctx.lineWidth = 3;
                if (typeof ctx.roundRect === 'function') {
                  ctx.beginPath();
                  ctx.roundRect(boxPadX, boxPadY, width - boxPadX * 2, height - boxPadY * 2, 26);
                  ctx.fill();
                  ctx.stroke();
                } else {
                  ctx.fillRect(boxPadX, boxPadY, width - boxPadX * 2, height - boxPadY * 2);
                  ctx.strokeRect(boxPadX, boxPadY, width - boxPadX * 2, height - boxPadY * 2);
                }
                ctx.restore();
              } else {
                const scrim = ctx.createLinearGradient(0, 0, 0, height);
                scrim.addColorStop(0, 'rgba(14, 7, 4, 0.46)');
                scrim.addColorStop(0.5, 'rgba(14, 7, 4, 0.34)');
                scrim.addColorStop(1, 'rgba(8, 4, 2, 0.56)');
                ctx.fillStyle = scrim;
                ctx.fillRect(0, 0, width, height);
              }
            }
          }
        } catch {
          photoLoaded = false;
        }
      }

      if (!photoLoaded) {
        const hexMatches = activePhoto.previewBg.match(/#[0-9A-Fa-f]{6}/g);
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, hexMatches?.[0] || '#2D0A0A');
        grad.addColorStop(0.5, activePhoto.borderColor || '#5C1910');
        grad.addColorStop(1, hexMatches?.[1] || '#B45309');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(12, 8, 4, 0.42)';
        ctx.fillRect(0, 0, width, height);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, activeTheme.bgGradient[0]);
      grad.addColorStop(0.5, activeTheme.bgGradient[1]);
      grad.addColorStop(1, activeTheme.bgGradient[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const rad = ctx.createRadialGradient(width / 2, height * 0.45, 40, width / 2, height * 0.45, Math.max(width, height) * 0.55);
      rad.addColorStop(0, 'rgba(255,255,255,0.16)');
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

      if (activeTheme.id === 'sandalwood-solah-sukh') {
        ctx.save();
        ctx.translate(width / 2, height * 0.48);
        const lotusScale = Math.min(width, height) / 480;
        ctx.scale(lotusScale, lotusScale);
        ctx.globalAlpha = 0.13;
        ctx.fillStyle = '#C99B3B';
        ctx.beginPath();
        ctx.moveTo(0, -102);
        ctx.bezierCurveTo(-24, -46, -24, 16, 0, 52);
        ctx.bezierCurveTo(24, 16, 24, -46, 0, -102);
        ctx.fill();
        const drawSidePetal = (dir: number, tx: number, ty: number, spread: number) => {
          ctx.beginPath();
          ctx.moveTo(0, 52);
          ctx.bezierCurveTo(dir * spread, 16, dir * (spread + 20), ty - 16, dir * tx, ty);
          ctx.bezierCurveTo(dir * (spread - 10), ty + 24, dir * 18, 28, 0, 52);
          ctx.fill();
        };
        drawSidePetal(-1, 62, -62, 54);
        drawSidePetal(1, 62, -62, 54);
        ctx.globalAlpha = 0.1;
        drawSidePetal(-1, 118, -18, 84);
        drawSidePetal(1, 118, -18, 84);
        ctx.strokeStyle = '#9C6E1F';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-88, 66);
        ctx.quadraticCurveTo(0, 88, 88, 66);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Selected Traditional Border Frame (completely omitted when borderStyle === 'no-border')
    if (prefs.borderStyle !== 'no-border') {
      if (prefs.borderStyle === 'royal-double-gold' || width !== height) {
        drawOrnateDoubleGoldFrame(ctx, width, height, currentBorderColor, currentAccentColor);
      } else {
        drawBorderStyleOnCanvas(ctx, width, prefs.borderStyle, currentBorderColor, currentInnerBorderColor);
      }
    }

    const contentCenterX = useSplitSwaroop ? contentLeftX + contentWidth / 2 : width / 2;
    const maxVerseWidth = contentWidth - (useSplitSwaroop ? 104 : isStyleFrameSelected ? 300 : 180);

    const effectiveAccentColor = isStyleFrameSelected ? '#7C1D00' : currentAccentColor;
    const effectiveTextColor = isStyleFrameSelected ? '#3A1A0A' : currentTextColor;
    const effectiveMutedColor = isStyleFrameSelected ? '#5C3A21' : currentMutedColor;

    // Optional Top ॥ सत्यनाम ॥ Mantra Header
    await preloadSacredCanvasEmblems();
    const headerY = useSplitSwaroop
      ? contentTopY + 28
      : isStyleFrameSelected
      ? Math.round(height * 0.195)
      : prefs.borderStyle !== 'no-border'
      ? (isStory ? 104 : isPortrait ? 92 : 90)
      : (isStory ? 84 : isPortrait ? 72 : 70);

    if (prefs.showSatyanaamHeader) {
      drawSatyanaamBannerOnCanvas(ctx, useSplitSwaroop ? contentCenterX : width / 2, headerY, {
        language,
        color: effectiveAccentColor,
        fontSize: useSplitSwaroop ? 30 : isStory ? 38 : 34,
        showFiligree: true,
        maxWidth: contentWidth - 110,
      });
    }

    if (prefs.stickerIcon !== 'none') {
      const iconY = useSplitSwaroop
        ? contentTopY + (prefs.showSatyanaamHeader ? 68 : 28)
        : headerY + (prefs.showSatyanaamHeader ? 58 : 16);
      drawStickerIconOnCanvas(ctx, contentCenterX, iconY, prefs.stickerIcon, effectiveAccentColor, 36);
    }

    // Reserve footer zone cleanly
    const footerBottomSafeY = isStyleFrameSelected
      ? Math.round(height * 0.805)
      : height - (isStory ? 116 : isPortrait ? 106 : 108);
    const courtesyY = prefs.showSahebBandagiFooter ? footerBottomSafeY - 52 : footerBottomSafeY - 12;
    const footerDividerY = courtesyLine ? courtesyY - 32 : footerBottomSafeY - 36;
    const safeBandTop = useSplitSwaroop
      ? contentTopY + (prefs.showSatyanaamHeader ? 72 : 18) + (prefs.stickerIcon !== 'none' ? 46 : 0)
      : headerY + (prefs.showSatyanaamHeader ? 68 : 10) + (prefs.stickerIcon !== 'none' ? 48 : 0);
    const safeBandBottom = footerDividerY - 20;
    const safeBandH = Math.max(200, safeBandBottom - safeBandTop);

    // Main quote text (preserve all multi-line verses when Solah Sukh / long poem is active)
    const rawQuoteTrimmed =
      (quoteText || '').trim() || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || '';
    const rawLines = rawQuoteTrimmed.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const isMultiLineVani = sourceMode === 'solah-sukh' || rawLines.length > 3;
    const [line1, line2] = isMultiLineVani
      ? ['', '']
      : formatCoupletIntoTwoLines(rawQuoteTrimmed, language);
    const seedLines = isMultiLineVani ? rawLines : [line1, line2].filter(Boolean);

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

    let fontSizePx = isMultiLineVani
      ? (isStory ? 31 : isPortrait ? 27 : 24)
      : (useSplitSwaroop ? 34 : isStory ? 50 : 46);
    ctx.font = `bold ${fontSizePx}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
    for (const sl of seedLines) {
      const minFont = isMultiLineVani ? 16 : 24;
      while (ctx.measureText(sl).width > maxVerseWidth && fontSizePx > minFont) {
        fontSizePx -= 1;
        ctx.font = `bold ${fontSizePx}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
      }
    }

    const dohaLines = seedLines
      .flatMap((sl) => wrapLine(sl, maxVerseWidth))
      .slice(0, isMultiLineVani ? 24 : isStory ? 6 : 4);
    const lineHeight = fontSizePx * (isMultiLineVani ? 1.48 : 1.54);
    const totalVerseH = dohaLines.length * lineHeight + (isMultiLineVani ? 20 : 48);

    // Optional Bhavarth measurement
    const activeBhavarth = prefs.showBhavarth ? bhavarthText.trim() : '';
    let bFontSize = useSplitSwaroop ? 19 : isStory ? 26 : 22;
    let bLines: string[] = [];
    let bLineH = bFontSize * 1.52;
    let bhavarthBoxH = 0;
    const bBoxW = contentWidth - (useSplitSwaroop ? 96 : 168);
    const bBoxX = contentCenterX - bBoxW / 2;

    if (activeBhavarth) {
      const bWords = activeBhavarth.split(/\s+/).filter(Boolean);
      const maxBH = Math.max(120, safeBandH - totalVerseH - 64);
      while (bFontSize >= 13) {
        ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
        bLines = [];
        let cur = '';
        for (const w of bWords) {
          const test = cur ? `${cur} ${w}` : w;
          if (ctx.measureText(test).width > bBoxW - 48 && cur) {
            bLines.push(cur);
            cur = w;
          } else {
            cur = test;
          }
        }
        if (cur) bLines.push(cur);
        bLineH = bFontSize * 1.52;
        const needed = 58 + bLines.length * bLineH;
        if (needed <= maxBH || bFontSize <= 13) {
          bhavarthBoxH = Math.min(maxBH, needed);
          break;
        }
        bFontSize -= 1;
      }
    }

    const midGap = activeBhavarth && bhavarthBoxH > 0 ? Math.min(64, Math.max(22, (safeBandH - totalVerseH - bhavarthBoxH) * 0.34)) : 0;
    const totalGroupH = totalVerseH + midGap + bhavarthBoxH;
    let startY = safeBandTop + Math.max(0, (safeBandH - totalGroupH) / 2) + lineHeight * 0.5;

    ctx.fillStyle = effectiveTextColor;
    if ((isPhotoBg && !isProtectedPhoto && !isStyleFrameSelected) || isContextual) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 12;
    }
    ctx.font = `bold ${fontSizePx}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const line of dohaLines) {
      ctx.fillText(line.trim(), contentCenterX, startY, maxVerseWidth);
      startY += lineHeight;
    }
    ctx.shadowBlur = 0;

    // Attribution Line right below Doha (omit on Solah Sukh full Vani card)
    if (sourceMode !== 'solah-sukh') {
      const attributionText = SACRED_SHARE_TEMPLATE.attribution[language];
      ctx.fillStyle = effectiveAccentColor;
      ctx.font = `bold ${useSplitSwaroop ? 22 : 26}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
      ctx.fillText(attributionText, contentCenterX, startY + 12, maxVerseWidth);
    }

    if (activeBhavarth && bLines.length > 0 && bhavarthBoxH > 0) {
      const boxY = Math.min(safeBandBottom - bhavarthBoxH, startY + 46 + midGap);
      ctx.save();
      ctx.fillStyle =
        isProtectedPhoto || isStyleFrameSelected
          ? 'rgba(255, 251, 240, 0.85)'
          : isPhotoBg || isContextual
          ? 'rgba(12, 8, 6, 0.72)'
          : 'rgba(255, 255, 255, 0.14)';
      ctx.strokeStyle = currentInnerBorderColor;
      ctx.lineWidth = 2;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(bBoxX, boxY, bBoxW, bhavarthBoxH, 18);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(bBoxX, boxY, bBoxW, bhavarthBoxH);
        ctx.strokeRect(bBoxX, boxY, bBoxW, bhavarthBoxH);
      }
      ctx.restore();

      const bLabel = language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Essence' : 'भावार्थ';
      ctx.fillStyle = effectiveAccentColor;
      ctx.font = `bold ${useSplitSwaroop ? 18 : 20}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
      ctx.fillText(`।। ${bLabel} ।।`, contentCenterX, boxY + 26, bBoxW - 36);

      ctx.fillStyle = effectiveMutedColor;
      ctx.font = `italic ${bFontSize}px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif`;
      let bY = boxY + 52;
      for (const bl of bLines) {
        ctx.fillText(bl.trim(), contentCenterX, bY, bBoxW - 44);
        bY += bLineH;
      }
    }

    const footerCenterX = useSplitSwaroop && !isStory && isWide ? contentCenterX : width / 2;
    if (courtesyLine) {
      ctx.strokeStyle = currentInnerBorderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(footerCenterX - Math.min(280, contentWidth * 0.28), footerDividerY);
      ctx.lineTo(footerCenterX + Math.min(280, contentWidth * 0.28), footerDividerY);
      ctx.stroke();

      ctx.fillStyle = effectiveAccentColor;
      ctx.font = `bold ${useSplitSwaroop ? 21 : 25}px Georgia, "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif`;
      ctx.fillText(courtesyLine, footerCenterX, courtesyY, contentWidth - 110);
    }

    if (prefs.showSahebBandagiFooter) {
      drawSahebBandagiFooterOnCanvas(ctx, footerCenterX, footerBottomSafeY, {
        language,
        color: isProtectedPhoto || isStyleFrameSelected ? '#7C1D00' : effectiveMutedColor,
        fontSize: useSplitSwaroop ? 22 : 25,
        showLotusHands: true,
        shadow: !(isProtectedPhoto || isStyleFrameSelected),
        maxWidth: contentWidth - 110,
      });
    }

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
 <div className="flex items-center gap-2">
 <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                onNavigateView('nature-wallpaper');
              }}
              style={{ borderColor: '#D97706', color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
              className="px-3 py-1 rounded-xl border text-xs font-serif font-bold hover:bg-amber-500/10 transition cursor-pointer"
            >
              {language === 'pb'
                ? 'ਉੱਚ ਗੁਣਵੱਤਾ ਵਾਲਪੇਪਰ →'
                : language === 'en'
                ? 'HD Wallpaper Studio →'
                : 'उच्च गुणवत्ता वॉलपेपर →'}
 </button>
 <span
              style={{ color: theme.textSecondary }}
              className="text-xs font-serif font-bold tabular-nums"
            >
              {ui.createdLabel} {prefs.cardsGeneratedCount}
 </span>
 </div>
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
            {/* Studio Mode Tabs: Visual Card Designer vs Text Share/Copy */}
 <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-black/30 border border-amber-500/20">
 <button
                type="button"
                onClick={() => setStudioTab('card')}
                className={`py-2 px-3 rounded-xl text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  studioTab === 'card' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
 <ImageIcon className="w-3.5 h-3.5 shrink-0" />
 <span>
                  {language === 'pb' ? 'ਕਾਰਡ ਡਿਜ਼ਾਈਨ' : language === 'en' ? 'Card Designer' : 'कार्ड डिज़ाइन'}
 </span>
 </button>
 <button
                type="button"
                onClick={() => setStudioTab('text')}
                className={`py-2 px-3 rounded-xl text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  studioTab === 'text' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
 <FileText className="w-3.5 h-3.5 shrink-0" />
 <span>
                  {language === 'pb' ? 'ਪਾਠ ਕਾਪੀ / ਸਾਂਝਾ' : language === 'en' ? 'Text Share / Copy' : 'पाठ कॉपी / साझा'}
 </span>
 </button>
 </div>

            {/* 1. Quote / Sakhi Sangrah Selection */}
 <div className="space-y-2.5">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <label
                  style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                  className="text-sm font-serif font-black flex items-center gap-2"
                >
 <Quote className="w-4 h-4 text-[#D97706]" />
 <span>{ui.selectQuote}</span>
 </label>
 <div className="flex items-center gap-1.5">
 <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSourceMode('presets');
                      setIsCustomMode(false);
                    }}
                    style={
                      sourceMode === 'presets' && !isCustomMode
                        ? { backgroundColor: '#6B1D1D', color: '#FFFFFF' }
                        : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                    }
                    className="px-2.5 py-1 rounded-lg border text-[11px] font-serif font-bold cursor-pointer transition whitespace-nowrap"
                  >
                    {language === 'pb' ? 'ਚੁਣੀਆਂ ਸਾਖੀਆਂ' : language === 'en' ? 'Curated' : 'चुनिंदा'}
 </button>
 <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSourceMode('sakhi');
                      setIsCustomMode(false);
                    }}
                    style={
                      sourceMode === 'sakhi'
                        ? { backgroundColor: '#6B1D1D', color: '#FFFFFF' }
                        : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                    }
                    className="px-2.5 py-1 rounded-lg border text-[11px] font-serif font-bold cursor-pointer transition whitespace-nowrap"
                  >
                    {language === 'pb' ? 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ' : language === 'en' ? 'Sakhi Sangrah' : 'साखी संग्रह'}
 </button>
 <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSourceMode('custom');
                      setIsCustomMode(true);
                    }}
                    style={
                      isCustomMode || sourceMode === 'custom'
                        ? { backgroundColor: '#6B1D1D', color: '#FFFFFF' }
                        : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                    }
                    className="px-2.5 py-1 rounded-lg border text-[11px] font-serif font-bold cursor-pointer transition whitespace-nowrap"
                  >
                    {ui.writeOwn}
 </button>
 <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      const lk: Language = language === 'pb' || language === 'en' ? language : 'hi';
                      setSourceMode('solah-sukh');
                      setIsCustomMode(false);
                      setQuoteText(SOLAH_SUKH_FULL_TEXT[lk]);
                      setBhavarthText(SOLAH_SUKH_BHAVARTH[lk]);
                      setPrefs((prev) => ({
                        ...prev,
                        bgMode: 'gradient',
                        selectedTheme: 'sandalwood-solah-sukh',
                        showBhavarth: true,
                      }));
                    }}
                    style={
                      sourceMode === 'solah-sukh'
                        ? { backgroundColor: '#6B1D1D', color: '#FDE68A', borderColor: '#C99B3B' }
                        : {
                            backgroundColor: isDarkMode ? 'rgba(217,119,6,0.22)' : '#FDF3DC',
                            color: isDarkMode ? '#FDE68A' : '#6B1D1D',
                            borderColor: '#D97706',
                          }
                    }
                    className="px-2.5 py-1 rounded-lg border text-[11px] font-serif font-bold cursor-pointer transition whitespace-nowrap hover:opacity-90"
                  >
                    {language === 'pb' ? '✦ ਸੋਲਹ ਸੁਖ' : language === 'en' ? '✦ Solah Sukh' : '✦ सोलह सुख'}
 </button>
 <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSelectedFolderImg(SOLAH_SUKH_IMAGE_URL);
                      setPrefs((prev) => ({ ...prev, bgMode: 'photo' }));
                    }}
                    style={{
                      backgroundColor: theme.bgSecondary,
                      color: theme.textPrimary,
                      borderColor: theme.cardBorder,
                    }}
                    className="px-2 py-1 rounded-lg border text-[10px] font-serif font-bold cursor-pointer transition whitespace-nowrap hover:opacity-90"
                    title="Solah Sukh Illustration"
                  >
                    {language === 'pb' ? 'ਚਿੱਤਰ' : language === 'en' ? 'Img' : 'चित्र'}
 </button>
 </div>
 </div>

              {sourceMode === 'sakhi' ? (
 <div className="space-y-2">
 <select
                    value={selectedSakhiId}
                    onChange={(e) => setSelectedSakhiId(e.target.value)}
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="w-full p-2.5 rounded-xl border text-xs font-serif"
                  >
                    {resolvedSakhis.map((s) => (
 <option key={s.id} value={s.id}>
                        {language === 'pb' ? 'ਸਾਖੀ' : language === 'en' ? 'Sakhi' : 'साखी'} #{s.number} —{' '}
                        {getLocalizedGranthaName(s.grantha, language)} —{' '}
                        {(s.text[language] || s.text.hi).split('\n')[0].slice(0, 42)}
 </option>
                    ))}
 </select>
 <div
                    className="flex items-center justify-between p-2.5 rounded-xl border"
                    style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                  >
 <span style={{ color: theme.textPrimary }} className="text-xs font-serif font-bold">
                      {language === 'pb'
                        ? 'ਕਾਰਡ ਉੱਤੇ ਭਾਵਾਰਥ ਦਿਖਾਓ'
                        : language === 'en'
                        ? 'Show Bhavarth on Card'
                        : 'कार्ड पर भावार्थ दिखाएं'}
 </span>
 <button
                      type="button"
                      aria-pressed={prefs.showBhavarth}
                      onClick={() => setPrefs((prev) => ({ ...prev, showBhavarth: !prev.showBhavarth }))}
                      className={`w-11 h-5.5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                        prefs.showBhavarth ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                      }`}
                    >
 <div
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          prefs.showBhavarth ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
 </button>
 </div>
 </div>
              ) : sourceMode === 'presets' ? (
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
              ) : null}

 <textarea
                rows={3}
                value={quoteText}
                onChange={(e) => {
                  setIsCustomMode(true);
                  setSourceMode('custom');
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

              {/* Aspect Ratio Selector: 1:1 / 4:5 / 9:16 / 16:9 */}
 <div className="grid grid-cols-4 gap-1.5 pt-1">
                {(['1:1', '4:5', '9:16', '16:9'] as const).map((ratioOpt) => {
                  const selected = prefs.aspectRatio === ratioOpt;
                  const subLabel =
                    ratioOpt === '1:1'
                      ? language === 'pb'
                        ? 'ਪੋਸਟ / ਪ੍ਰੋਫਾਈਲ'
                        : language === 'en'
                        ? 'Post / Profile'
                        : 'पोस्ट / प्रोफ़ाइल'
                      : ratioOpt === '4:5'
                      ? language === 'pb'
                        ? 'ਪੋਰਟਰੇਟ'
                        : language === 'en'
                        ? 'Portrait'
                        : 'पोर्ट्रेट'
                      : ratioOpt === '9:16'
                      ? language === 'pb'
                        ? 'ਸਟੇਟਸ / ਰੀਲ'
                        : language === 'en'
                        ? 'Story / Reel'
                        : 'स्टेटस / रील'
                      : language === 'pb'
                      ? 'ਬੈਨਰ'
                      : language === 'en'
                      ? 'Banner'
                      : 'बैनर';
                  return (
 <button
                      key={ratioOpt}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setPrefs((prev) => ({ ...prev, aspectRatio: ratioOpt }));
                      }}
                      style={{
                        backgroundColor: selected ? '#6B1D1D' : theme.bgSecondary,
                        borderColor: selected ? '#D97706' : theme.cardBorder,
                        color: selected ? '#FFFFFF' : theme.textPrimary,
                      }}
                      className="py-1.5 px-2 rounded-xl border text-center transition cursor-pointer"
                    >
 <span className="text-xs font-bold block">{ratioOpt}</span>
 <span className="text-[10px] opacity-85 block">{subLabel}</span>
 </button>
                  );
                })}
 </div>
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

            {/* 3 Independent Sacred Mantra & Branding Toggles */}
 <div className="space-y-2">
 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-bold">
                  {language === 'pb'
                    ? '॥ ਸਤਯਨਾਮ ॥ (ਸਿਖਰ ਪਾਵਨ ਮੰਤਰ)'
                    : language === 'en'
                    ? '॥ Satyanaam ॥ (Top Sacred Header)'
                    : '॥ सत्यनाम ॥ (शीर्ष पावन मंत्र)'}
 </span>
 <button
                  type="button"
                  aria-pressed={prefs.showSatyanaamHeader}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, showSatyanaamHeader: !prev.showSatyanaamHeader }));
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
                    prefs.showSatyanaamHeader ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                >
 <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      prefs.showSatyanaamHeader ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
 </button>
 </div>

 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-bold">
                  {language === 'pb'
                    ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥ (ਚਰਨ ਵੰਦਨਾ)'
                    : language === 'en'
                    ? '॥ Saheb Bandagi Saheb ॥ (Bottom Salutation)'
                    : '॥ साहेब बंदगी साहेब ॥ (चरण वंदना)'}
 </span>
 <button
                  type="button"
                  aria-pressed={prefs.showSahebBandagiFooter}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, showSahebBandagiFooter: !prev.showSahebBandagiFooter }));
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
                    prefs.showSahebBandagiFooter ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                >
 <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      prefs.showSahebBandagiFooter ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
 </button>
 </div>

 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-bold">
                  {language === 'pb'
                    ? 'ਸਾਹੇਬ ਵਰਲਡ (ਵਾਟਰਮਾਰਕ ਤੇ ਮੋਹਰ)'
                    : language === 'en'
                    ? 'Saheb World (Watermark & Seal)'
                    : 'साहेब वर्ल्ड (वाटरमार्क एवं सील)'}
 </span>
 <button
                  type="button"
                  aria-pressed={prefs.showBranding}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, showBranding: !prev.showBranding }));
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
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
 </div>

            {/* 3. Background Art, Themes & Unified 8 Sacred Folders (132 Images) */}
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

              {/* Sub-tabs: Contextual Art vs Color Themes vs Unified 8 Folders (132 Images) */}
 <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-black/30 border border-amber-500/20">
 <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, bgMode: 'contextual' }));
                  }}
                  className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                    prefs.bgMode === 'contextual' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {language === 'pb' ? '✨ ਪ੍ਰਸੰਗਕ ਕਲਾ' : language === 'en' ? '✨ Contextual Art' : '✨ भावानुरूप कला'}
 </button>
 <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, bgMode: 'gradient' }));
                  }}
                  className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                    prefs.bgMode === 'gradient' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {language === 'pb' ? '🎨 ਰੰਗ ਥੀਮ' : language === 'en' ? '🎨 Color Themes' : '🎨 रंग थीम'}
 </button>
 <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({ ...prev, bgMode: 'photo' }));
                  }}
                  className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                    prefs.bgMode === 'photo' ? 'bg-[#6B1D1D] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {language === 'pb'
                    ? `🏛️ ੮ ਸ਼੍ਰੇਣੀਆਂ (${discoveredFolders.length})`
                    : language === 'en'
                    ? `🏛️ 8 Folders (${discoveredFolders.length})`
                    : `🏛️ ८ श्रेणियाँ (${discoveredFolders.length})`}
 </button>
 </div>

              {prefs.bgMode === 'contextual' ? (
 <div className="space-y-2">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
 <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setPrefs((prev) => ({ ...prev, contextualScene: 'auto' }));
                      }}
                      style={{
                        borderColor: prefs.contextualScene === 'auto' ? '#D97706' : theme.cardBorder,
                        backgroundColor: theme.bgSecondary,
                        color: theme.textPrimary,
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs font-serif font-bold text-left flex items-center justify-between cursor-pointer ${
                        prefs.contextualScene === 'auto' ? 'ring-2 ring-amber-500/30' : ''
                      }`}
                    >
 <span>
                        {language === 'pb'
                          ? 'ਆਟੋ (ਬਾਣੀ ਅਨੁਸਾਰ ਦ੍ਰਿਸ਼)'
                          : language === 'en'
                          ? 'Auto (Match Vani Keywords)'
                          : 'स्वचालित (वाणी के भाव अनुसार दृश्य)'}
 </span>
                      {prefs.contextualScene === 'auto' && <Check className="w-3.5 h-3.5 text-[#D97706]" />}
 </button>

                    {Object.values(CONTEXTUAL_SCENES).map((scene) => {
                      const selected = prefs.contextualScene === scene.id;
                      return (
 <button
                          key={scene.id}
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setPrefs((prev) => ({ ...prev, contextualScene: scene.id }));
                          }}
                          style={{
                            borderColor: selected ? '#D97706' : theme.cardBorder,
                            backgroundColor: theme.bgSecondary,
                            color: theme.textPrimary,
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs font-serif font-bold text-left flex items-center justify-between cursor-pointer ${
                            selected ? 'ring-2 ring-amber-500/30' : ''
                          }`}
                        >
 <span className="truncate">{scene.name[language] || scene.name.hi}</span>
                          {selected && <Check className="w-3.5 h-3.5 text-[#D97706] shrink-0" />}
 </button>
                      );
                    })}
 </div>
 </div>
              ) : prefs.bgMode === 'photo' ? (
 <div className="space-y-3">
                  <input
                    ref={photoFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCardPhotoSelected}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => photoFileInputRef.current?.click()}
                      className="flex-1 py-2.5 px-3 rounded-xl border-2 border-dashed border-amber-500/60 hover:border-amber-500 bg-amber-500/10 text-amber-950 dark:text-amber-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                    >
                      <Camera className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate">
                        {language === 'pb'
                          ? '📸 ਆਪਣੀ ਗੈਲਰੀ ਤੋਂ ਫੋਟੋ ਅਪਲੋਡ ਕਰੋ'
                          : language === 'en'
                          ? '📸 Upload Photo from Gallery'
                          : '📸 अपनी गैलरी से फ़ोटो अपलोड करें'}
                      </span>
                    </button>
                    {isUserUploadedCardPhoto && selectedFolderImg && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsUserUploadedCardPhoto(false);
                          setSelectedFolderImg(defaultFolderItem?.imgSrc);
                          setPrefs((prev) => ({
                            ...prev,
                            selectedPhotoSrc: defaultFolderItem?.imgSrc,
                            showSatyanaamHeader: !doesImageHaveBakedSatyanaam(defaultFolderItem?.imgSrc),
                          }));
                          sacredHaptics.lightTap();
                        }}
                        className="p-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 cursor-pointer"
                        title={language === 'pb' ? 'ਫੋਟੋ ਹਟਾਓ' : language === 'en' ? 'Remove uploaded photo' : 'अपना चित्र हटाएं'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <SacredEightFolderGallery
                    language={language}
                    mode="studio"
                    embedded
                    defaultCategory="satguru"
                    selectedImgSrc={selectedFolderImg}
                    sampleVani={quoteText}
                    sampleBhavarth={bhavarthText}
                    onSelectItem={(item) => {
                      setIsUserUploadedCardPhoto(false);
                      setSelectedFolderImg(item.imgSrc);
                      const autoHideHeader =
                        item.protectSwaroop || item.hasBakedMantra || doesImageHaveBakedSatyanaam(item.imgSrc);
                      setPrefs((prev) => ({
                        ...prev,
                        bgMode: 'photo',
                        selectedPhotoSrc: item.imgSrc,
                        showSatyanaamHeader: !autoHideHeader,
                      }));
                      const localizedTitle = item.localizedTitles?.[language] || item.title;
                      setStatusMessage(
                        language === 'pb'
                          ? `✓ ਚੁਣਿਆ ਗਿਆ: ${localizedTitle}`
                          : language === 'en'
                          ? `✓ Selected: ${localizedTitle}`
                          : `✓ चुना गया: ${localizedTitle}`
                      );
                      setTimeout(() => setStatusMessage(null), 2600);
                    }}
                  />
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

            {/* 4. One-Tap Border On / Off Toggle & Frame Style Selector */}
 <div className="space-y-2.5">
 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }} className="text-xs sm:text-sm font-serif font-black">
                  {language === 'pb'
                    ? `ਬਾਰਡਰ: ${prefs.borderStyle !== 'no-border' ? 'ਚਾਲੂ' : 'ਬੰਦ'}`
                    : language === 'en'
                    ? `Border: ${prefs.borderStyle !== 'no-border' ? 'On' : 'Off'}`
                    : `बॉर्डर: ${prefs.borderStyle !== 'no-border' ? 'चालू' : 'बंद'}`}
 </span>
 <button
                  type="button"
                  aria-pressed={prefs.borderStyle !== 'no-border'}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setPrefs((prev) => ({
                      ...prev,
                      borderStyle:
                        prev.borderStyle === 'no-border'
                          ? prev.lastActiveBorderStyle || 'royal-double-gold'
                          : 'no-border',
                    }));
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                    prefs.borderStyle !== 'no-border' ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                >
 <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      prefs.borderStyle !== 'no-border' ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
 </button>
 </div>
              {prefs.borderStyle !== 'no-border' && (
 <div className="flex flex-wrap gap-1.5">
                  {BORDER_STYLES.filter((b) => b.id !== 'no-border').map((b) => {
                    const selected = prefs.borderStyle === b.id;
                    return (
 <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setPrefs((prev) => ({ ...prev, borderStyle: b.id, lastActiveBorderStyle: b.id }));
                        }}
                        style={{
                          backgroundColor: selected ? '#6B1D1D' : theme.bgSecondary,
                          borderColor: selected ? '#D97706' : theme.cardBorder,
                          color: selected ? '#FFFFFF' : theme.textPrimary,
                        }}
                        className="px-3 py-1.5 rounded-xl border text-xs font-serif font-bold transition cursor-pointer"
                      >
                        {b.name[language] || b.name.hi}
 </button>
                    );
                  })}
 </div>
              )}
 </div>

            {/* 5. Spiritual Sticker Icon Selector (Defaults to None so no stray rose overlaps couplets) */}
 <div className="space-y-2">
 <div style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }} className="text-sm font-serif font-black">
                {language === 'pb'
                  ? '੫. ਆਧਿਆਤਮਿਕ ਪ੍ਰਤੀਕ (ਵਿਕਲਪਿਕ)'
                  : language === 'en'
                  ? '5. Optional Sacred Symbol'
                  : '५. आध्यात्मिक प्रतीक चिन्ह (ऐच्छिक)'}
 </div>
 <div className="flex flex-wrap gap-1.5">
                {STICKER_ICONS.map((st) => {
                  const selected = prefs.stickerIcon === st.id;
                  return (
 <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setPrefs((prev) => ({ ...prev, stickerIcon: st.id }));
                      }}
                      style={{
                        backgroundColor: selected ? '#6B1D1D' : theme.bgSecondary,
                        borderColor: selected ? '#D97706' : theme.cardBorder,
                        color: selected ? '#FFFFFF' : theme.textPrimary,
                      }}
                      className="px-3 py-1.5 rounded-xl border text-xs font-serif font-bold transition cursor-pointer"
                    >
                      {st.name[language] || st.name.hi}
 </button>
                  );
                })}
 </div>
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
                  setQuoteText(PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || '');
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
 <span style={{ color: theme.textSecondary }} className="text-xs font-serif truncate max-w-[220px]">
              {prefs.bgMode === 'contextual'
                ? activeContextualMeta?.name?.[language] || activeContextualMeta?.name?.hi || ''
                : prefs.bgMode === 'photo'
                ? activePhoto?.name?.[language] || activePhoto?.name?.hi || ''
                : activeTheme?.name?.[language] || activeTheme?.name?.hi || ''}
 </span>
 </div>

          {/* Card Visual Frame OR Text Share/Copy Panel */}
          {studioTab === 'text' ? (
 <div className="flex-1 flex flex-col justify-between space-y-4">
 <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                className="p-4 sm:p-5 rounded-2xl border space-y-3 font-serif text-left"
              >
 <div className="flex items-center justify-between border-b border-amber-500/20 pb-2 text-xs font-bold text-amber-800 dark:text-amber-300">
 <span className="font-bold">
   {sourceMode === 'solah-sukh'
     ? SOLAH_SUKH_HEADERS[language] || SOLAH_SUKH_HEADERS.hi
     : SACRED_SHARE_TEMPLATE?.header?.[language] || SACRED_SHARE_TEMPLATE?.header?.hi || ''}
 </span>
                  {sourceMode === 'sakhi' && selectedSakhi && (
 <span>
                      {language === 'pb'
                        ? `ਸਾਖੀ #${selectedSakhi.number}`
                        : language === 'en'
                        ? `Sakhi #${selectedSakhi.number}`
                        : `साखी #${selectedSakhi.number}`}
 </span>
                  )}
 </div>
 <p style={{ color: theme.textPrimary }} className="text-sm sm:text-base font-bold whitespace-pre-line leading-relaxed">
                  {(quoteText || '').trim() || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || ''}
 </p>
 <p style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }} className="text-xs font-bold">
                  {SACRED_SHARE_TEMPLATE?.attribution?.[language] || SACRED_SHARE_TEMPLATE?.attribution?.hi || ''}
 </p>
                {prefs.showBhavarth && bhavarthText.trim() && (
 <div className="pt-2 border-t border-amber-500/15 space-y-1">
 <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      {language === 'pb' ? 'ਭਾਵਾਰਥ:' : language === 'en' ? 'Essence:' : 'भावार्थ:'}
 </span>
 <p style={{ color: theme.textSecondary }} className="text-xs leading-relaxed">
                      {bhavarthText}
 </p>
 </div>
                )}
                {courtesyLine && (
 <p style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }} className="text-xs font-bold pt-2 border-t border-dashed border-amber-500/20">
                    {courtesyLine}
 </p>
                )}
 </div>

 <div className="grid grid-cols-2 gap-2.5">
 <button
                  type="button"
                  onClick={async () => {
                    const txt = formatSakhiShareText(
                      (quoteText || '').trim() || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || '',
                      bhavarthText,
 '',
                      language,
                      sourceMode === 'sakhi' ? selectedSakhi?.number : undefined
                    );
                    try {
                      await navigator.clipboard.writeText(txt);
                      setCopiedFull(true);
                      showToast(language === 'pb' ? 'ਪੂਰਾ ਪਾਠ ਕਾਪੀ ਹੋ ਗਿਆ!' : language === 'en' ? 'Full text copied!' : 'संपूर्ण पाठ कॉपी हो गया!');
                      setTimeout(() => setCopiedFull(false), 2500);
                    } catch {}
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-[#6B1D1D] hover:bg-[#541515] text-white text-xs font-serif font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
 <Copy className="w-3.5 h-3.5 shrink-0" />
 <span>
                    {copiedFull
                      ? language === 'pb' ? 'ਕਾਪੀ ਹੋਇਆ!' : language === 'en' ? 'Copied!' : 'कॉपी हुआ!'
                      : language === 'pb' ? 'ਪੂਰਾ ਪਾਠ ਕਾਪੀ' : language === 'en' ? 'Copy Full Text' : 'संपूर्ण कॉपी'}
 </span>
 </button>
 <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText((quoteText || '').trim() || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || '');
                      setCopiedVerse(true);
                      showToast(language === 'pb' ? 'ਸਾਖੀ ਕਾਪੀ ਹੋ ਗਈ!' : language === 'en' ? 'Verse copied!' : 'साखी कॉपी हो गई!');
                      setTimeout(() => setCopiedVerse(false), 2500);
                    } catch {}
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-xs font-serif font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
 <Copy className="w-3.5 h-3.5 shrink-0" />
 <span>
                    {copiedVerse
                      ? language === 'pb' ? 'ਕਾਪੀ ਹੋਇਆ!' : language === 'en' ? 'Copied!' : 'कॉपी हुआ!'
                      : language === 'pb' ? 'ਕੇਵਲ ਸਾਖੀ ਕਾਪੀ' : language === 'en' ? 'Copy Verse' : 'केवल साखी कॉपी'}
 </span>
 </button>
 </div>
 </div>
          ) : (
 <div className="flex-1 flex items-center justify-center">
              {(() => {
                const isSplitPreview = prefs.bgMode === 'photo' && Boolean(activePhoto.hasSacredSwaroop);
                const isStyleSafePreview = prefs.bgMode === 'photo' && isStyleFrameSelected;
                const pBorderColor =
                  prefs.bgMode === 'contextual'
                    ? activeContextualMeta.borderColor
                    : prefs.bgMode === 'photo'
                    ? activePhoto.borderColor
                    : activeTheme.borderColor;
                const pInnerBorderColor =
                  prefs.bgMode === 'contextual'
                    ? activeContextualMeta.innerBorderColor
                    : prefs.bgMode === 'photo'
                    ? activePhoto.innerBorderColor
                    : activeTheme.innerBorderColor;
                const pAccentColor =
                  prefs.bgMode === 'contextual'
                    ? activeContextualMeta.accentColor
                    : prefs.bgMode === 'photo'
                    ? isStyleSafePreview ? '#7C1D00' : activePhoto.accentColor
                    : activeTheme.accentColor;
                const pTextColor =
                  prefs.bgMode === 'contextual'
                    ? activeContextualMeta.textColor
                    : prefs.bgMode === 'photo'
                    ? isStyleSafePreview ? '#3A1A0A' : activePhoto.textColor
                    : activeTheme.textColor;
                const pMutedColor =
                  prefs.bgMode === 'contextual'
                    ? activeContextualMeta.mutedColor
                    : prefs.bgMode === 'photo'
                    ? (isSplitPreview || isStyleSafePreview ? '#5C3A21' : '#FDE68A')
                    : activeTheme.mutedColor;
                const ratioClass =
                  prefs.aspectRatio === '9:16'
                    ? 'max-w-[320px] aspect-[9/16]'
                    : prefs.aspectRatio === '4:5'
                    ? 'max-w-[390px] aspect-[4/5]'
                    : prefs.aspectRatio === '16:9'
                    ? 'max-w-[560px] aspect-video'
                    : 'max-w-[460px] aspect-square';
                const [l1, l2] = formatCoupletIntoTwoLines(
                  (quoteText || '').trim() || PRELOADED_QUOTES[language]?.[0] || PRELOADED_QUOTES.hi?.[0] || '',
                  language
                );

                return (
 <div
                    className={`w-full ${ratioClass} rounded-2xl shadow-xl relative overflow-hidden transition-all ${
                      prefs.bgMode === 'gradient' ? activeTheme.previewBgClass : ''
                    } ${isSplitPreview ? 'bg-[#FAF1DC]' : ''}`}
                    style={{
                      backgroundImage:
                        prefs.bgMode === 'photo' && !isSplitPreview
                          ? activePhoto.imgSrc
                            ? `url("${activePhoto.imgSrc}"), ${activePhoto.previewBg}`
                            : activePhoto.previewBg
                          : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {prefs.bgMode === 'contextual' && (
 <canvas
                        ref={previewBgCanvasRef}
                        width={540}
                        height={540}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                        aria-hidden="true"
                      />
                    )}

                    {prefs.bgMode === 'photo' && !isSplitPreview && !isStyleSafePreview && (
 <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/32 to-black/52 pointer-events-none" />
                    )}

                    {/* Subtle Watermarked Golden Lotus for Antique Sandalwood-Parchment Template */}
                    {prefs.bgMode === 'gradient' && activeTheme.id === 'sandalwood-solah-sukh' && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 240 160"
                        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[62%] h-auto opacity-[0.14] z-[1]"
                        fill="none"
                      >
                        <path d="M120 18 C102 58 102 96 120 122 C138 96 138 58 120 18 Z" fill="#C99B3B" />
                        <path d="M120 122 C84 96 68 62 78 36 C100 56 112 88 120 122 Z" fill="#C99B3B" opacity="0.88" />
                        <path d="M120 122 C156 96 172 62 162 36 C140 56 128 88 120 122 Z" fill="#C99B3B" opacity="0.88" />
                        <path d="M120 122 C66 110 38 82 36 58 C68 66 96 92 120 122 Z" fill="#B8862B" opacity="0.7" />
                        <path d="M120 122 C174 110 202 82 204 58 C172 66 144 92 120 122 Z" fill="#B8862B" opacity="0.7" />
                        <path d="M62 132 Q120 148 178 132" stroke="#9C6E1F" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    )}

                    {/* Border Style Overlay (Completely hidden when borderStyle === 'no-border') */}
                    {prefs.borderStyle !== 'no-border' && (
 <svg
                        viewBox="0 0 100 100"
                        className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {prefs.borderStyle === 'minimal-classic' && (
 <rect x="4.2" y="4.2" width="91.6" height="91.6" fill="none" stroke={pBorderColor} strokeWidth="0.55" />
                        )}
                        {prefs.borderStyle === 'sacred-arch' && (
 <>
 <rect x="3.4" y="3.4" width="93.2" height="93.2" fill="none" stroke={pBorderColor} strokeWidth="0.85" />
 <path d="M 6.8 93.2 L 6.8 20 Q 6.8 8.5 50 5.8 Q 93.2 8.5 93.2 20 L 93.2 93.2 Z" fill="none" stroke={pBorderColor} strokeWidth="0.55" />
 <rect x="5.3" y="5.3" width="89.4" height="89.4" fill="none" stroke={pInnerBorderColor} strokeWidth="0.3" />
 </>
                        )}
                        {(prefs.borderStyle === 'royal-double-gold' || prefs.borderStyle === 'ornate-lotus-corner') && (
 <>
 <rect x="3.8" y="3.8" width="92.4" height="92.4" fill="none" stroke={pBorderColor} strokeWidth="1" />
 <rect x="6" y="6" width="88" height="88" fill="none" stroke={pInnerBorderColor} strokeWidth="0.35" />
                            {prefs.borderStyle === 'royal-double-gold' ? (
 <>
 <circle cx="3.8" cy="3.8" r="0.9" fill={pAccentColor} />
 <circle cx="96.2" cy="3.8" r="0.9" fill={pAccentColor} />
 <circle cx="3.8" cy="96.2" r="0.9" fill={pAccentColor} />
 <circle cx="96.2" cy="96.2" r="0.9" fill={pAccentColor} />
 <path d="M 6 14 Q 6.5 6.5 14 6 M 86 6 Q 93.5 6.5 94 14 M 94 86 Q 93.5 93.5 86 94 M 14 94 Q 6.5 93.5 6 86" fill="none" stroke={pAccentColor} strokeWidth="0.45" />
 </>
                            ) : (
 <>
                                {[
                                  [6, 6, 45],
                                  [94, 6, 135],
                                  [94, 94, -135],
                                  [6, 94, -45],
                                ].map(([cx, cy, deg], idx) => (
 <g key={idx} transform={`translate(${cx} ${cy}) rotate(${deg})`}>
 <path d="M0,0 Q-1.1,2.2 0,4.1 Q1.1,2.2 0,0" fill={pBorderColor} />
 <path d="M0,0 Q-1.1,2.2 0,4.1 Q1.1,2.2 0,0" fill={pBorderColor} transform="rotate(-28)" />
 <path d="M0,0 Q-1.1,2.2 0,4.1 Q1.1,2.2 0,0" fill={pBorderColor} transform="rotate(28)" />
 </g>
                                ))}
 </>
                            )}
 </>
                        )}
 </svg>
                    )}

                    {/* Inner Layout: Protected Sacred Swaroop Silk-Sandalwood Fade OR Central Safe Inner Box for styles/ */}
 <div
                      className={`relative z-10 w-full h-full flex flex-col justify-between p-4 sm:p-6 pb-5 sm:pb-7 text-center gap-1.5 ${
                        isStyleSafePreview ? 'items-center justify-center' : ''
                      }`}
                    >
                      {isStyleSafePreview ? (
                        <div
                          className="w-[78%] max-h-[74%] rounded-2xl border border-[#C59B27]/60 bg-[#FDF8EC]/90 backdrop-blur-sm p-3.5 sm:p-4 flex flex-col justify-between gap-1.5 overflow-hidden shadow-lg"
                        >
                          {prefs.showSatyanaamHeader && (
                            <div className="flex flex-col items-center shrink-0">
                              <SatyanaamBanner language={language} size="sm" color={pAccentColor} />
                            </div>
                          )}
                          <div className="space-y-1">
                            {(sourceMode === 'solah-sukh' || (quoteText || '').split(/\r?\n/).filter((x) => x.trim()).length > 3) ? (
                              <p style={{ color: pTextColor }} className="text-[9px] sm:text-[10px] font-serif font-bold leading-[1.45] whitespace-pre-line break-words">
                                {(quoteText || '').trim() || SOLAH_SUKH_FULL_TEXT[language] || SOLAH_SUKH_FULL_TEXT.hi}
                              </p>
                            ) : (
                              <>
                                <p style={{ color: pTextColor }} className="text-xs sm:text-sm font-serif font-bold leading-relaxed whitespace-pre-line break-words">
                                  {l1}
                                </p>
                                {l2 && (
                                  <p style={{ color: pTextColor }} className="text-xs sm:text-sm font-serif font-bold leading-relaxed whitespace-pre-line break-words">
                                    {l2}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                          {prefs.showBhavarth && bhavarthText.trim() && (
                            <p style={{ color: pMutedColor, borderColor: pInnerBorderColor }} className="text-[9px] sm:text-[10px] font-serif italic line-clamp-2 px-2 py-0.5 rounded-lg border bg-[#FFFBF2]/75">
                              {bhavarthText}
                            </p>
                          )}
                          {(courtesyLine || prefs.showSahebBandagiFooter) && (
                            <div className="pt-1 border-t space-y-0.5 shrink-0" style={{ borderColor: pInnerBorderColor }}>
                              {courtesyLine && <p style={{ color: pAccentColor }} className="text-[10px] font-serif font-black">{courtesyLine}</p>}
                              {prefs.showSahebBandagiFooter && (
                                <div className="flex justify-center">
                                  <SahebBandagiFooter language={language} size="sm" color="#7C1D00" />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          {isSplitPreview ? (
                            <div
                              className={`relative shrink-0 overflow-hidden rounded-xl bg-[#F5E8C7] ${
                                prefs.aspectRatio === '9:16' ? 'w-full h-[38%]' : 'w-full h-[42%]'
                              }`}
                            >
                                <img
                                  src={activePhoto?.imgSrc || ''}
                                  alt={activePhoto?.name?.[language] || activePhoto?.name?.hi || ''}
                                className="w-full h-full object-contain mx-auto block"
                                onError={(e) => {
                                  (e.currentTarget as HTMLElement).style.display = 'none';
                                }}
                              />
                              {/* Soft silk-sandalwood lower-edge fade ONLY at the bottom seam */}
                              <div
                                aria-hidden="true"
                                className="pointer-events-none h-8 w-full absolute bottom-0 inset-x-0"
                                style={{
                                  background:
                                    'linear-gradient(to bottom, rgba(250, 241, 220, 0) 0%, rgba(250, 241, 220, 0.78) 65%, #FAF1DC 100%)',
                                }}
                              />
                            </div>
                          ) : (
                            prefs.showSatyanaamHeader && (
                              <div className="flex flex-col items-center shrink-0 pt-0.5">
                                <SatyanaamBanner language={language} size="sm" color={pAccentColor} />
                              </div>
                            )
                          )}

                          <div className="flex-1 flex flex-col justify-center text-center min-w-0 px-1.5 space-y-1.5">
                            {isSplitPreview && prefs.showSatyanaamHeader && (
                              <div className="flex flex-col items-center shrink-0">
                                <SatyanaamBanner language={language} size="sm" color={pAccentColor} />
                              </div>
                            )}
                            {prefs.stickerIcon !== 'none' && (
                              <div className="flex items-center justify-center py-0.5 select-none" aria-hidden="true">
                                {prefs.stickerIcon === 'golden-rose' && <GoldenRoseFiligreeIcon size={24} />}
                                {prefs.stickerIcon === 'sacred-lotus' && (
                                  <svg width="26" height="24" viewBox="0 0 32 30">
                                    <path d="M16 4 C13 12 13 18 16 22 C19 18 19 12 16 4 Z" fill={pAccentColor} />
                                    <path d="M16 22 C10 17 8 10 10 7 C13 10 15 16 16 22 Z" fill={pAccentColor} opacity="0.82" />
                                    <path d="M16 22 C22 17 24 10 22 7 C19 10 17 16 16 22 Z" fill={pAccentColor} opacity="0.82" />
                                    <rect x="7" y="24" width="18" height="2" rx="1" fill={pAccentColor} />
                                  </svg>
                                )}
                                {prefs.stickerIcon === 'eternal-diya' && (
                                  <svg width="24" height="24" viewBox="0 0 32 32">
                                    <path d="M16 3 C20 10 19 16 16 17 C13 16 12 10 16 3 Z" fill="#FDE047" />
                                    <path d="M8 20 A8 5 0 0 0 24 20 Z" fill={pAccentColor} />
                                  </svg>
                                )}
                                {prefs.stickerIcon === 'celestial-chakra' && (
                                  <svg width="24" height="24" viewBox="0 0 32 32">
                                    <circle cx="16" cy="16" r="8" fill="none" stroke={pAccentColor} strokeWidth="2" />
                                    <circle cx="16" cy="16" r="3" fill={pAccentColor} />
                                    {[0, 30, 60, 90, 120, 150].map((deg) => (
                                      <line
                                        key={deg}
                                        x1="16"
                                        y1="4"
                                        x2="16"
                                        y2="28"
                                        stroke={pAccentColor}
                                        strokeWidth="1.4"
                                        transform={`rotate(${deg} 16 16)`}
                                      />
                                    ))}
                                  </svg>
                                )}
                              </div>
                            )}

                            <div className="space-y-1">
                              {(sourceMode === 'solah-sukh' || (quoteText || '').split(/\r?\n/).filter((x) => x.trim()).length > 3) ? (
                                <p
                                  style={{ color: pTextColor }}
                                  className="text-[9.5px] sm:text-[10.5px] font-serif font-bold leading-[1.48] whitespace-pre-line break-words px-1"
                                >
                                  {(quoteText || '').trim() || SOLAH_SUKH_FULL_TEXT[language] || SOLAH_SUKH_FULL_TEXT.hi}
                                </p>
                              ) : (
                                <>
                                  <p
                                    style={{ color: pTextColor }}
                                    className={`${
                                      isSplitPreview ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg'
                                    } font-serif font-bold leading-relaxed whitespace-pre-line break-words ${
                                      isSplitPreview || (prefs.bgMode === 'gradient' && activeTheme.id === 'sandalwood-solah-sukh') ? '' : 'drop-shadow-md'
                                    }`}
                                  >
                                    {l1}
                                  </p>
                                  {l2 && (
                                    <p
                                      style={{ color: pTextColor }}
                                      className={`${
                                        isSplitPreview ? 'text-xs sm:text-sm' : 'text-sm sm:text-base md:text-lg'
                                      } font-serif font-bold leading-relaxed whitespace-pre-line break-words ${
                                        isSplitPreview || (prefs.bgMode === 'gradient' && activeTheme.id === 'sandalwood-solah-sukh') ? '' : 'drop-shadow-md'
                                      }`}
                                    >
                                      {l2}
                                    </p>
                                  )}
                                </>
                              )}
                            </div>
                            {sourceMode !== 'solah-sukh' && (
                                <p style={{ color: pAccentColor }} className="text-[11px] sm:text-xs font-serif font-bold">
                                  {SACRED_SHARE_TEMPLATE?.attribution?.[language] || SACRED_SHARE_TEMPLATE?.attribution?.hi || ''}
                                </p>
                            )}
                            {prefs.showBhavarth && bhavarthText.trim() && (
                              <p
                                style={{ color: pMutedColor, borderColor: pInnerBorderColor }}
                                className={`text-[9.5px] sm:text-[10.5px] font-serif italic line-clamp-3 px-2 py-1 rounded-lg border leading-snug ${
                                  isSplitPreview || (prefs.bgMode === 'gradient' && activeTheme.id === 'sandalwood-solah-sukh')
                                    ? 'bg-[#FFFBF2]/80'
                                    : 'bg-black/35'
                                }`}
                              >
                                {bhavarthText}
                              </p>
                            )}
                          </div>

                          {(courtesyLine || prefs.showSahebBandagiFooter) && (
                            <div
                              className="pt-1.5 border-t space-y-0.5 shrink-0"
                              style={{ borderColor: pInnerBorderColor }}
                            >
                              {courtesyLine && (
                                <p style={{ color: pAccentColor }} className="text-[10px] sm:text-[11px] font-serif font-black">
                                  {courtesyLine}
                                </p>
                              )}
                              {prefs.showSahebBandagiFooter && (
                                <div className="flex justify-center pt-0.5">
                                  {sourceMode === 'solah-sukh' ? (
                                      <p style={{ color: pAccentColor }} className="text-[11px] sm:text-xs font-serif font-black tracking-wide">
                                        {SOLAH_SUKH_FOOTERS[language] || SOLAH_SUKH_FOOTERS.hi}
                                      </p>
                                  ) : (
                                    <SahebBandagiFooter
                                      language={language}
                                      size="sm"
                                      color={isSplitPreview ? '#7C1D00' : pMutedColor}
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
 </div>
 </div>
                );
              })()}
 </div>
          )}

 <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
 </div>
 </div>
 </div>
  );
};
