import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Download, 
  Share2, 
  RotateCcw, 
  Image as ImageIcon, 
  Sliders, 
  Check, 
  Smartphone, 
  Sun, 
  Feather, 
  Type, 
  Volume2,
  Maximize2,
  X,
  ChevronDown,
  Languages,
  Camera,
  Upload,
  Trash2 as TrashIcon,
  CheckCircle2,
} from 'lucide-react';
import { Sakhi, Language, SACRED_BRANDING } from '../types';
import { translations, getLocalizedGranthaName } from '../data/translations';
import { sakhisDatabase } from '../data/sakhis';
import { ADMIN_SLOTS_UPDATED_EVENT, getInjectedSggsVerses, getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { RAW_CLEARED_TOMBSTONE, SAHEB_SLOT_UPDATED_EVENT, getSlotDeletedIds, isRawItemDeleted } from '../utils/sahebDataStore';
import { SggsKabirVerse, FALLBACK_HUKAMNAMA_VERSE } from '../data/sggsKabirMetadata';
import { satyanaamAudio } from '../services/audioDhun';
import { downloadOrShareImage, triggerBlobDownload, GeneratedCardResult } from '../services/quoteCardGenerator';
import { autoCorrectSacredText, formatCoupletString, formatCoupletIntoTwoLines, ensureSatguruKabirSaheb } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE, buildStandardShareText } from '../services/shareTemplate';
import { useAppTheme } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { sacredHaptics } from '../services/haptics';
import {
  drawProceduralWallpaper,
  drawReadabilityVignette,
  doesImageHaveBakedSatyanaam,
  drawOrnateDoubleGoldFrame,
} from '../services/sacredWallpaperCanvasArt';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import { drawSatyanaamBannerOnCanvas, drawSahebBandagiFooterOnCanvas, preloadSacredCanvasEmblems } from '../utils/sacredCanvasEmblems';

interface NatureWallpaperEngineProps {
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  isBellEnabled?: boolean;
  onClose?: () => void;
  initialHukamnama?: { verse: SggsKabirVerse; triggerKey: number } | null;
}

export type WallpaperCategory = 'dhams' | 'gardens' | 'nature' | 'geometry';

export type WallpaperPreset = 
  // 🏛️ श्रेणी १: पावन स्थल एवं प्रतीक (Sacred Kabir Sthals & Emblems)
  | 'lahartara_pond'
  | 'maghar_dham'
  | 'kabir_chaura_kashi'
  | 'saheb_app_icon'
  | 'bandhavgarh_forest'
  | 'satlok_divya_dham'
  | 'neeru_teela_entrance'
  | 'kabirchaura_charan_paduka'
  | 'maghar_sunset_samadhi'
  | 'kabirchaura_campus_shikhara'
  | 'kabir_mandir_satsang_garbhagriha'
  | 'kabir_samadhi_shrine_floral'
  | 'kabir_inner_sanctum_door'
  | 'satyanaam_celestial_palace'
  | 'satyanaam_rainbow_temples'
  | 'satyanaam_cosmic_mandir'
  // 🌸 श्रेणी २: पुष्प उद्यान एवं कमल (Flowers & Sacred Gardens)
  | 'white_lotus_sanctuary'
  | 'parijat_rose_garden'
  | 'rose_arch_garden'
  | 'golden_kamal_sarovar_dawn'
  | 'reflection_lotus_lake'
  | 'radiant_white_lotus_bloom'
  // 🌿 श्रेणी ३: शांत प्रकृति (Serene Nature)
  | 'brahma_muhurta_dawn'
  | 'moonlit_serenity'
  | 'tapovan_golden_sunrise_banyan'
  | 'divine_banyan_portal_light'
  | 'sacred_hillside_nature_grove'
  | 'misty_emerald_waterfall_lake'
  // 💠 श्रेणी ४: दिव्य ज्यामितीय पैटर्न (Sacred Geometric Patterns)
  | 'ashtakamal_mandala'
  | 'royal_arch_lattice'
  | 'sacred_framed_white_lotus'
  | 'royal_bhojpatra'
  // 📸 गैलरी से कस्टम चित्र
  | 'custom_photo'
  // Backwards-compatible aliases
  | 'damakheda_bandhavgarh'
  | 'damakheda_darshan'
  | 'jagannath_puri_math'
  | 'banyan_ghat'
  | 'saheb_icon_emblem'
  | 'maghar_authentic'
  | 'light_floral_geometric'
  | 'light_lotus'
  | 'dawn_mountain'
  | 'emerald_forest'
  | 'sunset_sky'
  | 'sacred_river'
  | 'golden_autumn';

export interface PresetItem {
  id: WallpaperPreset;
  category: WallpaperCategory;
  title: string;
  sub: string;
  imgSrc?: string;
  useProceduralCanvas?: boolean;
  accent: string;
  previewGradient?: string;
}

export const SACRED_WALLPAPER_CATEGORIES: {
  id: WallpaperCategory;
  icon: string;
  title: Record<Language, string>;
}[] = [
  {
    id: 'dhams',
    icon: '✨',
    title: {
      hi: 'पावन स्थल एवं प्रतीक',
      pb: 'ਪਾਵਨ ਅਸਥਾਨ ਤੇ ਪ੍ਰਤੀਕ',
      en: 'Sacred Sthals & Emblems',
    },
  },
  {
    id: 'gardens',
    icon: '🌸',
    title: {
      hi: 'पुष्प उद्यान एवं कमल',
      pb: 'ਫੁੱਲ ਬਗ਼ੀਚਾ ਤੇ ਕਮਲ',
      en: 'Flowers & Sacred Gardens',
    },
  },
  {
    id: 'nature',
    icon: '🌿',
    title: {
      hi: 'शांत प्रकृति',
      pb: 'ਸ਼ਾਂਤ ਕੁਦਰਤ',
      en: 'Serene Nature',
    },
  },
  {
    id: 'geometry',
    icon: '💠',
    title: {
      hi: 'दिव्य ज्यामितीय पैटर्न',
      pb: 'ਦਿਵਯ ਜਿਆਮਿਤੀ ਪੈਟਰਨ',
      en: 'Sacred Geometric Patterns',
    },
  },
];

export const NatureWallpaperEngine: React.FC<NatureWallpaperEngineProps> = ({
  language,
  onLanguageChange,
  isBellEnabled = true,
  onClose,
  initialHukamnama = null,
}) => {
  const { theme, globalWallpaper, setGlobalWallpaper } = useAppTheme();
  const { language: contextLang, setLanguage } = useLanguage();
  const activeLang: Language = language || contextLang;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoFileInputRef = useRef<HTMLInputElement | null>(null);

  // States - Default to Lahartara Sacred Pond
  const [selectedCategory, setSelectedCategory] = useState<WallpaperCategory>('dhams');
  const [selectedPreset, setSelectedPreset] = useState<WallpaperPreset>('lahartara_pond');
  const [customPhotoSrc, setCustomPhotoSrc] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sahebworld_custom_wallpaper_photo');
    }
    return null;
  });

  const [aspectRatio, setAspectRatio] = useState<'1:1' | '4:5' | '9:16' | '16:9'>('9:16');
  const [textMode, setTextMode] = useState<'sakhi' | 'sggs' | 'custom' | 'none'>(
    initialHukamnama?.verse ? 'sggs' : 'sakhi'
  );
  const [customImageFit, setCustomImageFit] = useState<'fit' | 'fill'>('fit');
  const [customZoom, setCustomZoom] = useState<number>(1.0);
  const [customOffsetX, setCustomOffsetX] = useState<number>(0);
  const [customOffsetY, setCustomOffsetY] = useState<number>(0);
  const [resolvedSakhis, setResolvedSakhis] = useState<Sakhi[]>(() =>
    getResolvedSakhisList(sakhisDatabase)
  );
  const [selectedSakhiId, setSelectedSakhiId] = useState<string>(
    () => getResolvedSakhisList(sakhisDatabase)[0]?.id || 'sakhi-1'
  );
  const [selectedSalokId, setSelectedSalokId] = useState<string>(
    initialHukamnama?.verse?.id || 'sggs-salok-1'
  );
  const [customTitle, setCustomTitle] = useState<string>('।। सत्यनाम ।।');
  const [customText, setCustomText] = useState<string>(
    'कबीर मेरी सिमरनी रसना ऊपरि रामु ॥\nआदि जुगादी सगल भगत ता को सुखु बिस्रामु ॥'
  );
  const [customBhavarth, setCustomBhavarth] = useState<string>(
    'मेरी रसना पर निरंतर राम नाम का वास है, यही मेरी सच्ची सिमरनी है। युगांतरों से समस्त भक्तों ने इसी से परम सुख पाया है।'
  );

  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.55);
  const [glassCardOpacity, setGlassCardOpacity] = useState<number>(0.85);
  const [accentColor, setAccentColor] = useState<string>('#FACC15'); // Gold
  const [showCornerOrnaments, setShowCornerOrnaments] = useState<boolean>(true);
  const [verseFontSize, setVerseFontSize] = useState<number>(40);
  const [bhavarthFontSize, setBhavarthFontSize] = useState<number>(22);
  const [showBranding, setShowBranding] = useState<boolean>(true);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [previewResult, setPreviewResult] = useState<GeneratedCardResult | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [sggsVerses, setSggsVerses] = useState<SggsKabirVerse[]>(() =>
    initialHukamnama?.verse && initialHukamnama.verse.id !== FALLBACK_HUKAMNAMA_VERSE.id
      ? [initialHukamnama.verse, FALLBACK_HUKAMNAMA_VERSE]
      : [FALLBACK_HUKAMNAMA_VERSE]
  );

  // Sync whenever Daily Hukamnama launches the wallpaper engine
  useEffect(() => {
    if (!initialHukamnama?.verse) return;
    const incoming = initialHukamnama.verse;
    setSggsVerses((prev) =>
      prev.some((v) => v.id === incoming.id) ? prev : [incoming, ...prev]
    );
    setTextMode('sggs');
    setSelectedSalokId(incoming.id);
    const incomingLines =
      activeLang === 'pb'
        ? incoming.moolGurmukhi
        : activeLang === 'en' && incoming.bhavarth?.en
        ? [incoming.bhavarth.en]
        : activeLang === 'en' && incoming.moolRoman?.length
        ? incoming.moolRoman
        : incoming.moolDevanagari;
    setCustomTitle(
      `${incoming.title?.[activeLang] || incoming.title?.hi || 'दैनिक हुकमनामा'} (${
        activeLang === 'pb' ? 'ਅੰਗ' : activeLang === 'en' ? 'Ang' : 'अंग'
      } ${incoming.ang})`
    );
    setCustomText(incomingLines.join('\n'));
    setCustomBhavarth(incoming.bhavarth?.[activeLang] || incoming.bhavarth?.hi || '');
  }, [initialHukamnama, activeLang]);

  useEffect(() => {
    const syncSakhis = () => {
      const next = getResolvedSakhisList(sakhisDatabase);
      setResolvedSakhis(next);
      setSelectedSakhiId((prev) =>
        next.some((s) => s.id === prev) ? prev : next[0]?.id || 'sakhi-1'
      );
    };
    window.addEventListener('sahebworld:sakhis-updated', syncSakhis);
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSakhis);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, syncSakhis);
    return () => {
      window.removeEventListener('sahebworld:sakhis-updated', syncSakhis);
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSakhis);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, syncSakhis);
    };
  }, []);

  useEffect(() => {
    if (textMode !== 'sggs') return;
    let cancelled = false;
    const syncSggs = () => {
      import('../data/sggsKabirBaniData')
        .then((mod) => {
          if (cancelled) return;
          const deletedSet8 = new Set(
            getSlotDeletedIds(8).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
          );
          const filteredBase = mod.SGGS_KABIR_VERSES_COLLECTION.filter(
            (v, idx) =>
              !isRawItemDeleted(
                { id: v.id, title: v.title?.hi || v.moolDevanagari?.[0] || '' },
                deletedSet8,
                'slot-8-sggs',
                idx
              )
          );
          const injected = getInjectedSggsVerses();
          const seen = new Set<string>();
          const combined: SggsKabirVerse[] = [];
          for (const v of [
            ...(initialHukamnama?.verse ? [initialHukamnama.verse] : []),
            ...injected,
            ...filteredBase,
          ]) {
            if (!v || !v.id || seen.has(v.id)) continue;
            seen.add(v.id);
            combined.push(v);
          }
          setSggsVerses(combined.length > 0 ? combined : [FALLBACK_HUKAMNAMA_VERSE]);
        })
        .catch(() => {});
    };
    syncSggs();
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSggs);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, syncSggs);
    return () => {
      cancelled = true;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSggs);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, syncSggs);
    };
  }, [textMode, initialHukamnama]);

  const currentSakhi: Sakhi = resolvedSakhis.find((s: Sakhi) => s.id === selectedSakhiId) || resolvedSakhis[0] || sakhisDatabase[0];
  const currentSalok = sggsVerses.find((v) => v.id === selectedSalokId) || sggsVerses[0] || FALLBACK_HUKAMNAMA_VERSE;
  const t = translations[activeLang] || translations.hi;

  const handleCustomPhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const offCtx = offscreen.getContext('2d');
        if (offCtx) {
          offCtx.drawImage(img, 0, 0, w, h);
          const resizedData = offscreen.toDataURL('image/jpeg', 0.88);
          setCustomPhotoSrc(resizedData);
          setSelectedPreset('custom_photo');
          try {
            localStorage.setItem('sahebworld_custom_wallpaper_photo', resizedData);
          } catch {}
          setToastMessage(
            activeLang === 'pb'
              ? '✓ ਤੁਹਾਡਾ ਨਿੱਜੀ ਚਿੱਤਰ ਸਫਲਤਾਪੂਰਵਕ ਲੋਡ ਹੋ ਗਿਆ!'
              : activeLang === 'en'
              ? '✓ Custom Photo loaded successfully!'
              : '✓ आपका पावन चित्र सफलतापूर्वक लोड हो गया!'
          );
          setTimeout(() => setToastMessage(null), 3000);
        }
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  };

  const presetsList: PresetItem[] = [
    // 🏛️ श्रेणी १: पावन धाम एवं तीर्थ स्थल (Sacred Kabir Dhams & Sthals)
    {
      id: 'lahartara_pond',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸ਼ਵੇਤ ਕਮਲ ਤੇ ਸਤਿਲੋਕ ਮਹਿਰਾਬ'
          : activeLang === 'en'
          ? 'White Lotus & Satyalok Arches'
          : 'श्वेत कमल व सत्यलोक मेहराब',
      sub:
        activeLang === 'pb'
          ? 'ਨਿਰਮਲ ਜਲ, ਸ਼ਵੇਤ ਮਹਿਰਾਬ ਤੇ ਖਿੜੇ ਕਮਲ'
          : activeLang === 'en'
          ? 'Tranquil Floating Lotuses & White Marble Arches'
          : 'प्राकट्य नीर, पावन श्वेत मेहराब एवं कमल',
      useProceduralCanvas: true,
      accent: '#38BDF8',
      previewGradient: 'linear-gradient(135deg, #01121C 0%, #042838 50%, #0A4C5D 100%)',
    },
    {
      id: 'maghar_dham',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ'
          : activeLang === 'en'
          ? 'Satguru Kabir Saheb — Sacred Meditation Swaroop'
          : 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप',
      sub:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ ਤੇ ਸੁਨਹਿਰੀ ਬਾਰਡਰ'
          : activeLang === 'en'
          ? 'Sacred Meditation Swaroop & Golden Lattice'
          : 'पावन ध्यान स्वरूप व स्वर्ण फ्रेम',
      useProceduralCanvas: true,
      accent: '#F59E0B',
      previewGradient: 'linear-gradient(135deg, #1C0D05 0%, #481E09 50%, #B4571A 100%)',
    },
    {
      id: 'kabir_chaura_kashi',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਕਬੀਰ ਚੌਰਾ ਮਠ ਮੂਲਗੱਦੀ'
          : activeLang === 'en'
          ? 'Kabir Chaura Math, Kashi'
          : 'कबीर चौरा मठ मूलगादी',
      sub:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਬਰਗਦ ਛਾਂ, ਸ਼ਵੇਤ ਮੰਦਿਰ ਤੇ ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ'
          : activeLang === 'en'
          ? 'Sunlit Banyan Canopy & White Marble Shrine'
          : 'पावन वट छाया, श्वेत मंदिर व स्वर्ण फ्रेम',
      useProceduralCanvas: true,
      accent: '#FBBF24',
      previewGradient: 'linear-gradient(135deg, #160904 0%, #39170A 50%, #682912 100%)',
    },
    {
      id: 'bandhavgarh_forest',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਪਰਬਤ ਕਬੀਰ ਆਸ਼ਰਮ'
          : activeLang === 'en'
          ? 'Misty Mountain Kabir Ashram'
          : 'पावन पर्वत कबीर आश्रम',
      sub:
        activeLang === 'pb'
          ? 'ਪਰਬਤ ਵਾਦੀ ਤੇ ਪ੍ਰਭਾਤ ਸੁਨਹਿਰੀ ਮਹਿਰਾਬ ਆਸ਼ਰਮ'
          : activeLang === 'en'
          ? 'Misty Hills Dawn Kabir Ashram & Golden Arch'
          : 'धुंध-छादित पर्वत व प्रभात कबीर आश्रम',
      useProceduralCanvas: true,
      accent: '#34D399',
      previewGradient: 'linear-gradient(135deg, #041A12 0%, #0D3B26 50%, #14532D 100%)',
    },
    {
      id: 'kabir_inner_sanctum_door',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਸਮਾਧੀ ਤੇ ਅੰਦਰੂਨੀ ਦਰਸ਼ਨ'
          : activeLang === 'en'
          ? 'Sacred Samadhi & Inner Sanctum'
          : 'पावन समाधि एवं अंतःकक्ष',
      sub:
        activeLang === 'pb'
          ? 'ਸਤਗੁਰੂ ਦਰਸ਼ਨ, ਪੁਸ਼ਪ ਅਰਪਨ ਤੇ ਅਖੰਡ ਦੀਪ'
          : activeLang === 'en'
          ? 'Satguru Darshan, Floral Offering & Eternal Diya'
          : 'सतगुरु दर्शन, पुष्प अर्पण व अखंड दीप',
      useProceduralCanvas: true,
      accent: '#F59E0B',
      previewGradient: 'linear-gradient(135deg, #1F1008 0%, #4D2614 50%, #9E4F28 100%)',
    },
    {
      id: 'satlok_divya_dham',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸਤਿਲੋਕ ਦਿਵਯ ਧਾਮ'
          : activeLang === 'en'
          ? 'Satyalok Divya Dham'
          : 'सत्यलोक दिव्य धाम',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਪ੍ਰਕਾਸ਼ ਮਹਿਲ ਤੇ ਦਿਵਯ ਸੋਪਾਨ'
          : activeLang === 'en'
          ? 'Celestial Golden Palace & Radiant Steps'
          : 'स्वर्णिम प्रकाश महल व अनंत दिव्य सोपान',
      useProceduralCanvas: true,
      accent: '#F59E0B',
      previewGradient: 'linear-gradient(135deg, #2B1704 0%, #92400E 50%, #FDE68A 100%)',
    },
    {
      id: 'satyanaam_celestial_palace',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸਤਯਨਾਮ — ਸੁਨਹਿਰੀ ਸਤਿਲੋਕ ਮਹਿਲ'
          : activeLang === 'en'
          ? 'Satyanaam — Golden Satyalok Palace'
          : 'सत्यनाम — स्वर्णिम सत्यलोक महल',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਸੂਰਜ ਮੰਡਲ, ਝਰਨੇ ਤੇ ਕਮਲ ਮਾਰਗ'
          : activeLang === 'en'
          ? 'Golden Satyanaam Sun Halo & Celestial Palace'
          : 'स्वर्ण सूर्य आभा, निर्झर व कमल सोपान',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #2B1A06 0%, #9A6418 50%, #FDE68A 100%)',
    },
    {
      id: 'satyanaam_rainbow_temples',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸਤਯਨਾਮ — ਸਤਰੰਗੀ ਸ਼ਵੇਤ ਧਾਮ'
          : activeLang === 'en'
          ? 'Satyanaam — Celestial Rainbow Dham'
          : 'सत्यनाम — इंद्रधनुषी श्वेत धाम',
      sub:
        activeLang === 'pb'
          ? 'ਸ਼ਵੇਤ ਮੰਦਿਰ, ਸਤਰੰਗੀ ਕਿਰਨਾਂ ਤੇ ਕਮਲ ਝਰਨੇ'
          : activeLang === 'en'
          ? 'White Marble Sanctuaries & Rainbow Skies'
          : 'श्वेत मंदिर शिखर, इंद्रधनुषी आभा व कमल सरोवर',
      useProceduralCanvas: true,
      accent: '#38BDF8',
      previewGradient: 'linear-gradient(135deg, #1E293B 0%, #0284C7 50%, #FDE68A 100%)',
    },
    {
      id: 'satyanaam_cosmic_mandir',
      category: 'dhams',
      title:
        activeLang === 'pb'
          ? 'ਸਤਯਨਾਮ — ਦਿਵਯ ਪ੍ਰਕਾਸ਼ ਮੰਦਿਰ'
          : activeLang === 'en'
          ? 'Satyanaam — Cosmic Golden Mandir'
          : 'सत्यनाम — दिव्य प्रकाश मंदिर',
      sub:
        activeLang === 'pb'
          ? 'ਬ੍ਰਹਮੰਡੀ ਪ੍ਰਕਾਸ਼, ਸੁਨਹਿਰੀ ਕਲਸ਼ ਤੇ ਧਿਆਨ ਮਾਰਗ'
          : activeLang === 'en'
          ? 'Radiant Cosmic Temple & Golden Lotus River'
          : 'अनंत दिव्य प्रकाश, स्वर्ण मंदिर व कमल सरिता',
      useProceduralCanvas: true,
      accent: '#F59E0B',
      previewGradient: 'linear-gradient(135deg, #2D1804 0%, #B45309 50%, #FEF08A 100%)',
    },

    // 🌸 श्रेणी २: पुष्प उद्यान एवं कमल (Flowers & Sacred Gardens)
    {
      id: 'white_lotus_sanctuary',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਸ਼ਵੇਤ ਕਮਲ ਸਰੋਵਰ'
          : activeLang === 'en'
          ? 'White Lotus Sanctuary'
          : 'श्वेत कमल सरोवर',
      sub:
        activeLang === 'pb'
          ? 'ਨਿਰਮਲ ਜਲ ਤੇ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ ਤੇ ਮਹਿਰਾਬ'
          : activeLang === 'en'
          ? 'Pure White Blooming Lotuses & White Arches'
          : 'निर्मल सरोवर व सत्यलोक मेहराब दर्शन',
      useProceduralCanvas: true,
      accent: '#34D399',
      previewGradient: 'linear-gradient(135deg, #04221C 0%, #073B30 50%, #0D5C4B 100%)',
    },
    {
      id: 'parijat_rose_garden',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਪਾਰਿਜਾਤ ਤੇ ਗੁਲਾਬ ਮੰਦਿਰ ਬਗ਼ੀਚਾ'
          : activeLang === 'en'
          ? 'Parijat & Rose Temple Garden'
          : 'पारिजात व गुलाब मंदिर उद्यान',
      sub:
        activeLang === 'pb'
          ? 'ਤਾਜ਼ੇ ਸ਼ਵੇਤ ਪਾਰਿਜਾਤ ਤੇ ਗੁਲਾਬੀ ਗੁਲਾਬ ਫੁੱਲ'
          : activeLang === 'en'
          ? 'Sunlit White Parijat Jasmine & Soft Pink Roses'
          : 'सुगंधित पारिजात, गुलाबी गुलाब व प्रभात किरणें',
      useProceduralCanvas: true,
      accent: '#E11D48',
      previewGradient: 'linear-gradient(135deg, #1B070D 0%, #3B0D19 50%, #4A101E 100%)',
    },
    {
      id: 'rose_arch_garden',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਗੁਲਾਬ ਪੁਸ਼ਪ ਮਹਿਰਾਬ ਬਗ਼ੀਚਾ'
          : activeLang === 'en'
          ? 'Sunlit Rose Archway Garden'
          : 'गुलाब पुष्प मेहराब उद्यान',
      sub:
        activeLang === 'pb'
          ? 'ਰੰਗ-ਬਿਰੰਗੇ ਗੁਲਾਬ, ਪੱਥਰ ਪਗਡੰਡੀ ਤੇ ਸਵੇਰ ਦੀ ਧੁੱਪ'
          : activeLang === 'en'
          ? 'Blooming Rose Trellis Path & Morning Sunlight'
          : 'सतरंगी गुलाब कुंज, पावन पथ व सुनहरी किरणें',
      useProceduralCanvas: true,
      accent: '#FB7185',
      previewGradient: 'linear-gradient(135deg, #2A0812 0%, #881337 50%, #FB7185 100%)',
    },
    {
      id: 'golden_kamal_sarovar_dawn',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਕਮਲ ਸਰੋਵਰ'
          : activeLang === 'en'
          ? 'Golden Sunlight Lotus Pond'
          : 'स्वर्ण प्रभात कमल सरोवर',
      sub:
        activeLang === 'pb'
          ? 'ਸਵੇਰ ਦੀ ਸੁਨਹਿਰੀ ਧੁੱਪ ਵਿੱਚ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ'
          : activeLang === 'en'
          ? 'Morning Sunbeams over White Lotus Pond'
          : 'प्रभात स्वर्ण किरणों में खिले पावन श्वेत कमल',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #062216 0%, #14532D 50%, #CA8A04 100%)',
    },
    {
      id: 'reflection_lotus_lake',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਪ੍ਰਤਿਬਿੰਬ ਸ਼ਵੇਤ ਕਮਲ ਝੀਲ'
          : activeLang === 'en'
          ? 'Mirror Reflection Lotus Lake'
          : 'पावन प्रतिबिंब श्वेत कमल झील',
      sub:
        activeLang === 'pb'
          ? 'ਸ਼ਾਂਤ ਜਲ ਪ੍ਰਤਿਬਿੰਬ ਤੇ ਹਰੀਆਂ ਟਾਹਣੀਆਂ'
          : activeLang === 'en'
          ? 'White Lotuses Reflected in Still Pond Water'
          : 'निर्मल सरोवर जल पर श्वेत कमल प्रतिबिंब',
      useProceduralCanvas: true,
      accent: '#34D399',
      previewGradient: 'linear-gradient(135deg, #052E16 0%, #15803D 50%, #86EFAC 100%)',
    },
    {
      id: 'radiant_white_lotus_bloom',
      category: 'gardens',
      title:
        activeLang === 'pb'
          ? 'ਖਿੜਿਆ ਹੋਇਆ ਸ਼ਵੇਤ ਕਮਲ ਦਰਸ਼ਨ'
          : activeLang === 'en'
          ? 'Radiant Blooming White Lotus'
          : 'प्रफुल्लित श्वेत कमल दर्शन',
      sub:
        activeLang === 'pb'
          ? 'ਸ਼ੁੱਧ ਸ਼ਵੇਤ ਕਮਲ ਦਲ ਤੇ ਹਰਿਆਲੀ'
          : activeLang === 'en'
          ? 'Pure Luminous White Lotus on Emerald Leaves'
          : 'हरित पत्तों पर दैदीप्यमान शुद्ध श्वेत कमल',
      useProceduralCanvas: true,
      accent: '#34D399',
      previewGradient: 'linear-gradient(135deg, #022C22 0%, #059669 50%, #D1FAE5 100%)',
    },

    // 🌿 श्रेणी ३: शांत प्रकृति (Serene Nature)
    {
      id: 'tapovan_golden_sunrise_banyan',
      category: 'nature',
      title:
        activeLang === 'pb'
          ? 'ਤਪੋਵਨ ਸੁਨਹਿਰੀ ਜੰਗਲ ਝਰਨਾ'
          : activeLang === 'en'
          ? 'Sunlit Forest Cascade & Pool'
          : 'तपोवन स्वर्णिम वन प्रपात',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ, ਸ਼ਵੇਤ ਫੁੱਲ ਤੇ ਨਿਰਮਲ ਝਰਨਾ'
          : activeLang === 'en'
          ? 'Golden Sunbeams, White Blossoms & Emerald Cascade'
          : 'स्वर्ण किरणें, श्वेत पुष्प व निर्मल जलप्रपात',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #241103 0%, #63320B 50%, #E08226 100%)',
    },
    {
      id: 'sacred_hillside_nature_grove',
      category: 'nature',
      title:
        activeLang === 'pb'
          ? 'ਹਰਾ ਪਰਬਤ ਝਰਨਾ'
          : activeLang === 'en'
          ? 'Emerald Mountain Waterfall'
          : 'हरित पर्वत झरना',
      sub:
        activeLang === 'pb'
          ? 'ਹਰੀਆਂ ਪਹਾੜੀਆਂ ਤੇ ਨਿਰਮਲ ਝਰਨਾ ਧਾਰਾ'
          : activeLang === 'en'
          ? 'Lush Green Hills & Flowing Cascade'
          : 'हरियाली, पर्वत शृंखला व स्वच्छ निर्झर धारा',
      useProceduralCanvas: true,
      accent: '#38BDF8',
      previewGradient: 'linear-gradient(135deg, #041724 0%, #0A3654 50%, #156B9E 100%)',
    },
    {
      id: 'brahma_muhurta_dawn',
      category: 'nature',
      title:
        activeLang === 'pb'
          ? 'ਬ੍ਰਹਮ ਮੁਹੂਰਤ ਸੂਰਜ-ਉਦੇ'
          : activeLang === 'en'
          ? 'Brahma Muhurta Dawn'
          : 'ब्रह्म मुहूर्त सूर्योदय',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ, ਜੰਗਲ ਤੇ ਸ਼ਾਂਤ ਝਰਨਾ'
          : activeLang === 'en'
          ? 'Golden Sunrise Rays & Tranquil Nature'
          : 'धुंध-छादित प्रभात, स्वर्णिम किरणें व जलधारा',
      useProceduralCanvas: true,
      accent: '#FAD074',
      previewGradient: 'linear-gradient(135deg, #100726 0%, #2D1148 50%, #B45309 100%)',
    },
    {
      id: 'banyan_ghat',
      category: 'nature',
      title: t.themeBanyanGhat,
      sub:
        activeLang === 'pb'
          ? 'ਪਾਵਨ ਬਰਗਦ ਛਾਂ ਤੇ ਸ਼ਵੇਤ ਮੰਦਿਰ'
          : activeLang === 'en'
          ? 'Sacred Banyan Shade & White Temple'
          : 'पावन वट वृक्ष छाया व श्वेत मंदिर',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #1A120B 0%, #442D15 50%, #8A5B20 100%)',
    },
    {
      id: 'misty_emerald_waterfall_lake',
      category: 'nature',
      title:
        activeLang === 'pb'
          ? 'ਨੀਲ-ਹਰੀ ਵਾਦੀ ਝਰਨਾ ਤੇ ਸਰੋਵਰ'
          : activeLang === 'en'
          ? 'Misty Emerald Waterfall & Lake'
          : 'नील-हरित वादी झरना व सरोवर',
      sub:
        activeLang === 'pb'
          ? 'ਧੁੰਦ ਵਾਲੀਆਂ ਪਹਾੜੀਆਂ, ਝਰਨਾ ਤੇ ਸ਼ਾਂਤ ਝੀਲ'
          : activeLang === 'en'
          ? 'Misty Green Valley Cascade & Tranquil Lake'
          : 'धुंध से ढकी हरित वादियाँ, प्रपात व शांत जल',
      useProceduralCanvas: true,
      accent: '#38BDF8',
      previewGradient: 'linear-gradient(135deg, #042F2E 0%, #0F766E 50%, #5EEAD4 100%)',
    },

    // 💠 श्रेणी ४: दिव्य ज्यामितीय पैटर्न (Sacred Geometric Patterns)
    {
      id: 'ashtakamal_mandala',
      category: 'geometry',
      title:
        activeLang === 'pb'
          ? 'ਸਤਿਲੋਕ ਸੁਨਹਿਰੀ ਪ੍ਰਤੀਕ'
          : activeLang === 'en'
          ? 'Satyalok Golden Medallion'
          : 'सत्यलोक स्वर्ण प्रतीक',
      sub:
        activeLang === 'pb'
          ? '।। ਸਤਯਨਾਮ ।। ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ ਤੇ ਸ਼ਵੇਤ ਕਮਲ'
          : activeLang === 'en'
          ? 'Sacred Golden Frame & Trilingual Emblem'
          : '।। सत्यनाम ।। स्वर्ण फ्रेम व त्रिभाषी प्रतीक',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #1A0606 0%, #2D0A0A 50%, #421010 100%)',
    },
    {
      id: 'royal_arch_lattice',
      category: 'geometry',
      title:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਜਾਲ ਤੇ ਸਤਿਲੋਕ ਮਹਿਲ'
          : activeLang === 'en'
          ? 'Celestial Palace & Royal Frame'
          : 'स्वर्ण जाल व सत्यलोक महल',
      sub:
        activeLang === 'pb'
          ? 'ਸਤਿਲੋਕ ਸੁਨਹਿਰੀ ਮਹਿਲ ਤੇ ਦਿਵਯ ਪ੍ਰਕਾਸ਼'
          : activeLang === 'en'
          ? 'Satyalok Celestial Gold Architecture'
          : 'सत्यलोक स्वर्ण महल व दिव्य प्रकाश सोपान',
      useProceduralCanvas: true,
      accent: '#F59E0B',
      previewGradient: 'linear-gradient(135deg, #180B05 0%, #35160A 50%, #522210 100%)',
    },
    {
      id: 'royal_bhojpatra',
      category: 'geometry',
      title:
        activeLang === 'pb'
          ? 'ਸ਼ਾਹੀ ਭੋਜਪੱਤਰ ਕਰੀਮ'
          : activeLang === 'en'
          ? 'Royal Bhojpatra Cream'
          : 'शाही भोजपत्र क्रीम',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਤੇ ਪ੍ਰਾਚੀਨ ਭੋਜਪੱਤਰ'
          : activeLang === 'en'
          ? 'Royal Cream & Gold'
          : 'स्वर्ण एवं प्राचीन भोजपत्र',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #FAF3E0 0%, #F5E6C4 50%, #EBD5A0 100%)',
    },
    {
      id: 'sacred_framed_white_lotus',
      category: 'geometry',
      title:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ — ਦਿਵਯ ਸ਼ਵੇਤ ਕਮਲ'
          : activeLang === 'en'
          ? 'Golden Framed Luminous Lotus'
          : 'स्वर्ण फ्रेम — दिव्य श्वेत कमल',
      sub:
        activeLang === 'pb'
          ? 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ ਤੇ ਨਿਰਮਲ ਜਲ ਤੇ ਦਿਵਯ ਕਮਲ'
          : activeLang === 'en'
          ? 'Delicate Golden Border & Glowing White Lotus'
          : 'पारंपरिक स्वर्ण बॉर्डर व दैदीप्यमान श्वेत कमल',
      useProceduralCanvas: true,
      accent: '#FACC15',
      previewGradient: 'linear-gradient(135deg, #FEFCE8 0%, #FDE68A 50%, #D97706 100%)',
    },
  ];

  // Render wallpaper on Canvas whenever controls change
  const renderWallpaperCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let width = 1080;
    let height = 1920; // Default 9:16
    if (aspectRatio === '1:1') {
      height = 1080;
    } else if (aspectRatio === '4:5') {
      height = 1350;
    } else if (aspectRatio === '16:9') {
      width = 1920;
      height = 1080;
    }

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    await preloadSacredCanvasEmblems();

    const presetObj = presetsList.find((p) => p.id === selectedPreset) || presetsList[0];

    // 1. Draw Background: Custom Photo OR Image Asset OR 100% Offline Procedural Sacred Art
    let isLoaded = false;

    const drawImageWithSmartFit = (
      img: HTMLImageElement,
      fitMode: 'fit' | 'fill',
      zoom = 1,
      offX = 0,
      offY = 0
    ) => {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = width / height;

      if (fitMode === 'fit') {
        // Draw soft blurred ambient backdrop so framed portrait/square photos never crop or leave blank bars
        let bgW = width;
        let bgH = height;
        if (imgRatio > canvasRatio) {
          bgH = height;
          bgW = height * imgRatio;
        } else {
          bgW = width;
          bgH = width / imgRatio;
        }
        ctx.save();
        ctx.filter = 'blur(26px) brightness(0.55)';
        ctx.drawImage(img, (width - bgW) / 2 - 20, (height - bgH) / 2 - 20, bgW + 40, bgH + 40);
        ctx.restore();
      }

      let dw = width;
      let dh = height;
      if (fitMode === 'fit') {
        if (imgRatio > canvasRatio) {
          dw = width * zoom;
          dh = (width / imgRatio) * zoom;
        } else {
          dh = height * zoom;
          dw = (height * imgRatio) * zoom;
        }
      } else {
        if (imgRatio > canvasRatio) {
          dh = height * zoom;
          dw = (height * imgRatio) * zoom;
        } else {
          dw = width * zoom;
          dh = (width / imgRatio) * zoom;
        }
      }
      const dx = (width - dw) / 2 + offX;
      const dy = (height - dh) / 2 + offY;
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    if (selectedPreset === 'custom_photo' && customPhotoSrc) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = customPhotoSrc;
        });

        if (img.complete && img.naturalWidth > 0) {
          isLoaded = true;
          drawImageWithSmartFit(img, customImageFit, customZoom, customOffsetX, customOffsetY);
        }
      } catch {
        isLoaded = false;
      }
    } else if (presetObj.imgSrc && !presetObj.useProceduralCanvas) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = presetObj.imgSrc!;
        });

        if (img.complete && img.naturalWidth > 0) {
          isLoaded = true;
          drawImageWithSmartFit(img, customImageFit);
        }
      } catch {
        isLoaded = false;
      }
    }

    if (!isLoaded) {
      // 100% Offline Procedural Sacred Canvas Art (respects Border On/Off toggle)
      drawProceduralWallpaper(ctx, selectedPreset, width, height, showCornerOrnaments);
    }

    if (textMode !== 'none') {
      // 2. High-Contrast Gentle Readability Vignette
      drawReadabilityVignette(ctx, width, height, overlayOpacity);

      // 3. Ornate Double-Line Golden Corner Frame (respects Border On/Off toggle)
      if (showCornerOrnaments) {
        drawOrnateDoubleGoldFrame(ctx, width, height, accentColor, accentColor);
      }

      // 4. HEADER BRANDING (TOP) — Omit duplicate Satyanaam banner if selected Swaroop already has it baked in
      const skipDuplicateSatyanaam = doesImageHaveBakedSatyanaam(presetObj.imgSrc);
      if (!skipDuplicateSatyanaam) {
        drawSatyanaamBannerOnCanvas(ctx, width / 2, height * 0.08, {
          language: activeLang,
          color: '#FFFFFF',
          fontSize: 34,
          shadow: true,
          iconScale: 0.95,
          maxWidth: width - 120,
        });
      }

      ctx.direction = 'ltr';
      ctx.font = 'bold 26px "Noto Serif Devanagari", "Gurmukhi MN", Georgia, serif';
      ctx.fillStyle = accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        activeLang === 'pb'
          ? 'ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
          : activeLang === 'en'
          ? 'Bandichhod Satguru Kabir Saheb'
          : 'बंदीछोड़ सतगुरु कबीर साहेब',
        width / 2,
        skipDuplicateSatyanaam ? height * 0.095 : height * 0.125,
        width - 160
      );

      // Ornamental Divider: ✦ ─── ❖ ─── ✦
      ctx.fillStyle = accentColor;
      ctx.font = '20px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        '✦ ─── ❖ ─── ✦',
        width / 2,
        skipDuplicateSatyanaam ? height * 0.13 : height * 0.16,
        width - 160
      );

      // 5. TEXT CONTENT SELECTION & PREPARATION
      let verseText = '';
      let bhavarthText = '';
      let categoryBadge = '';

      const cleanColophonText = (txt: string) => {
        return txt
          .replace(/॥\s*(?:ਸਲੋਕ|सलोक|Salok)\s*(?:ਭਗਤ|भगत|Bhagat)\s*(?:ਕਬੀਰ|कबीर|Kabir)\s*(?:ਜੀਉ|जीउ|Jio)\s*(?:ਕੇ|के|Ke)\s*(?:ਸਮਾਪਤ|समाप्त|Samaapat)\s*॥/gi, '')
          .replace(/\(ਸਮਾਪਤ\)|\(समाप्त\)/gi, '')
          .trim();
      };

      if (textMode === 'sakhi') {
        const rawSakhiText = currentSakhi.text[activeLang] || currentSakhi.text.hi;
        const [l1, l2] = formatCoupletIntoTwoLines(rawSakhiText, activeLang);
        verseText = cleanColophonText([l1, l2].filter(Boolean).join('\n'));
        bhavarthText = ensureSatguruKabirSaheb(currentSakhi.bhavarth[activeLang] || currentSakhi.bhavarth.hi);
        const sakhiLabel = activeLang === 'pb' ? 'ਸਾਖੀ' : activeLang === 'en' ? 'Sakhi' : 'साखी';
        const localizedGrantha = getLocalizedGranthaName(currentSakhi.grantha, activeLang);
        categoryBadge = `${sakhiLabel} #${currentSakhi.number} • ${localizedGrantha}`;
      } else if (textMode === 'sggs') {
        const lines =
          activeLang === 'pb'
            ? currentSalok.moolGurmukhi
            : activeLang === 'en' && currentSalok.moolRoman?.length
            ? currentSalok.moolRoman
            : currentSalok.moolDevanagari;
        const joined = lines.join('\n');
        const [l1, l2] = formatCoupletIntoTwoLines(joined, activeLang);
        const formatted = (l1 && l2) ? `${l1}\n${l2}` : lines.join('\n');
        verseText = cleanColophonText(formatted);
        bhavarthText = currentSalok.bhavarth[activeLang] || currentSalok.bhavarth.hi;
        const angLabel = activeLang === 'pb' ? 'ਅੰਗ' : activeLang === 'en' ? 'Ang' : 'अंग';
        categoryBadge = `${currentSalok.title[activeLang] || currentSalok.title.hi} • ${angLabel} ${currentSalok.ang}`;
      } else if (textMode === 'custom') {
        const [l1, l2] = formatCoupletIntoTwoLines(customText.trim(), activeLang);
        const formatted = (l1 && l2) ? `${l1}\n${l2}` : customText.trim();
        verseText = formatted ? cleanColophonText(formatted) : '';
        bhavarthText = customBhavarth.trim();
        categoryBadge = customTitle.trim();
      }

      // Badge Title (only if categoryBadge is provided)
      if (categoryBadge) {
        ctx.fillStyle = accentColor;
        ctx.font = 'bold 24px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(categoryBadge, width / 2, height * 0.195, width - 160);
      }

      // 6. MEASURE VERSE & BHAVARTH FIRST SO 9:16 & 1:1 ARE PERFECTLY CENTERED (No empty lower-half gap)
      const safeBandTop = height * (categoryBadge ? 0.235 : 0.205);
      const footerReservedTop = showBranding ? height - 172 : height - 120;
      const safeBandHeight = Math.max(240, footerReservedTop - safeBandTop);

      const rawLines = verseText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const maxVerseWidth = width - 160;
      let effectiveVerseFontSize = rawLines.length > 3
        ? Math.max(22, Math.min(verseFontSize, 32))
        : verseFontSize;
      let visibleVerseLines: string[] = [];
      let verseLineHeight = effectiveVerseFontSize * 1.48;

      if (rawLines.length > 0) {
        for (let testSize = effectiveVerseFontSize; testSize >= 20; testSize -= 1) {
          ctx.font = `bold italic ${testSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
          if (rawLines.every((l) => ctx.measureText(l).width <= maxVerseWidth)) {
            effectiveVerseFontSize = testSize;
            break;
          }
          effectiveVerseFontSize = testSize;
        }
        ctx.font = `bold italic ${effectiveVerseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
        const wrappedVerseLines: string[] = [];
        rawLines.forEach((rawLine) => {
          if (ctx.measureText(rawLine).width <= maxVerseWidth) {
            wrappedVerseLines.push(rawLine);
          } else {
            const words = rawLine.split(/\s+/);
            let cur = '';
            words.forEach((w) => {
              const test = cur ? `${cur} ${w}` : w;
              if (ctx.measureText(test).width > maxVerseWidth && cur) {
                wrappedVerseLines.push(cur);
                cur = w;
              } else {
                cur = test;
              }
            });
            if (cur) wrappedVerseLines.push(cur);
          }
        });
        const maxVerseDisplayLines = aspectRatio === '9:16' ? 8 : 5;
        visibleVerseLines = wrappedVerseLines.slice(0, maxVerseDisplayLines);
        verseLineHeight = effectiveVerseFontSize * (visibleVerseLines.length > 4 ? 1.38 : 1.54);
      }

      const verseBlockHeight = visibleVerseLines.length > 0
        ? visibleVerseLines.length * verseLineHeight + 52
        : 0;

      // Measure Bhavarth card height
      const boxW = width - 160;
      const boxX = 80;
      const bhavarthLabel = activeLang === 'pb' ? 'ਭਾਵਾਰਥ:' : activeLang === 'en' ? 'Essence:' : 'भावार्थ:';
      const titleHeight = 46;
      const topPadding = 22;
      const bottomPadding = 24;
      const maxAllowedBoxH = Math.max(140, safeBandHeight - verseBlockHeight - (aspectRatio === '9:16' ? 120 : 48));

      let curBhavarthFontSize = bhavarthFontSize;
      let bLines: string[] = [];
      let bLineHeight = curBhavarthFontSize * 1.56;
      let finalBoxH = 0;

      if (bhavarthText) {
        const bWords = bhavarthText.split(/\s+/).filter(Boolean);
        while (curBhavarthFontSize >= 14) {
          ctx.font = `${curBhavarthFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
          bLines = [];
          let curLine = '';
          for (const bw of bWords) {
            const testLine = curLine ? `${curLine} ${bw}` : bw;
            if (ctx.measureText(testLine).width > boxW - 56) {
              if (curLine) bLines.push(curLine);
              curLine = bw;
            } else {
              curLine = testLine;
            }
          }
          if (curLine) bLines.push(curLine);
          bLineHeight = curBhavarthFontSize * 1.56;
          const totalContentH = topPadding + titleHeight + (bLines.length * bLineHeight) + bottomPadding;
          if (totalContentH <= maxAllowedBoxH || curBhavarthFontSize <= 14) {
            finalBoxH = Math.min(maxAllowedBoxH, Math.max(120, totalContentH));
            break;
          }
          curBhavarthFontSize -= 1;
        }
      }

      const middleGap = verseBlockHeight > 0 && finalBoxH > 0
        ? Math.min(aspectRatio === '9:16' ? 92 : 42, Math.max(24, (safeBandHeight - verseBlockHeight - finalBoxH) * 0.36))
        : 0;
      const totalGroupH = verseBlockHeight + middleGap + finalBoxH;
      let currentY = safeBandTop + Math.max(0, (safeBandHeight - totalGroupH) / 2);

      // Draw Verse lines
      if (visibleVerseLines.length > 0) {
        currentY += verseLineHeight * 0.5;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold italic ${effectiveVerseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 12;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        visibleVerseLines.forEach((ln) => {
          ctx.fillText(ln.trim(), width / 2, currentY, maxVerseWidth);
          currentY += verseLineHeight;
        });

        ctx.font = 'bold 24px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.fillStyle = accentColor;
        ctx.fillText(SACRED_SHARE_TEMPLATE.attribution[activeLang], width / 2, currentY + 14, maxVerseWidth);
        currentY += 52 - verseLineHeight * 0.5;
        ctx.shadowBlur = 0;
      }

      // Draw Bhavarth Card Box
      if (bhavarthText && finalBoxH > 0) {
        const boxY = Math.min(footerReservedTop - finalBoxH, currentY + middleGap);
        ctx.fillStyle = `rgba(12, 10, 8, ${glassCardOpacity})`;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        if (typeof ctx.roundRect === 'function') {
          ctx.beginPath();
          ctx.roundRect(boxX, boxY, boxW, finalBoxH, 20);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(boxX, boxY, boxW, finalBoxH);
          ctx.strokeRect(boxX, boxY, boxW, finalBoxH);
        }

        ctx.fillStyle = accentColor;
        ctx.font = 'bold 24px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bhavarthLabel, width / 2, boxY + topPadding + 20, boxW - 48);

        ctx.fillStyle = '#FEF08A';
        ctx.font = `${curBhavarthFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
        const bBodyTop = boxY + topPadding + titleHeight;
        const bBodyH = finalBoxH - topPadding - titleHeight - bottomPadding;
        const bTotalH = bLines.length * bLineHeight;
        let bY = bBodyTop + Math.max(0, (bBodyH - bTotalH) / 2) + bLineHeight * 0.45;
        bLines.forEach((bl) => {
          ctx.fillText(bl.trim(), width / 2, bY, boxW - 48);
          bY += bLineHeight;
        });
      }

      // 8. FOOTER BRANDING with generous bottom padding so footer lines NEVER touch or overlap lower border
      if (showBranding) {
        const footerL1 =
          activeLang === 'pb'
            ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ'
            : activeLang === 'en'
            ? 'Courtesy: Saheb World'
            : 'सौजन्य: साहेब वर्ल्ड';

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = accentColor;
        ctx.font = 'bold 22px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
        ctx.fillText(footerL1, width / 2, height - 134, width - 160);
      }

      drawSahebBandagiFooterOnCanvas(ctx, width / 2, height - 76, {
        language: activeLang,
        color: '#FFFFFF',
        fontSize: 26,
        shadow: true,
        iconScale: 0.82,
        align: 'center',
        maxWidth: width - 120,
      });
    }

    // Save canvas as Blob URL for immediate preview
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const objectUrl = URL.createObjectURL(blob);
        const dataUrl = canvas.toDataURL('image/png');
        setPreviewResult({
          blob,
          objectUrl,
          dataUrl,
          fileName: `SahebWorld_Nature_Wallpaper_${Date.now()}.png`,
        });
      },
      'image/png',
      0.95
    );
  };

  useEffect(() => {
    renderWallpaperCanvas();
  }, [
    selectedPreset,
    customPhotoSrc,
    customImageFit,
    customZoom,
    customOffsetX,
    customOffsetY,
    aspectRatio,
    textMode,
    selectedSakhiId,
    selectedSalokId,
    customTitle,
    customText,
    customBhavarth,
    overlayOpacity,
    glassCardOpacity,
    accentColor,
    showCornerOrnaments,
    verseFontSize,
    bhavarthFontSize,
    showBranding,
    activeLang,
    sggsVerses,
  ]);

  const handleResetSettings = () => {
    try {
      sacredHaptics.lightTap();
      setSelectedCategory('dhams');
      setSelectedPreset('lahartara_pond');
      setCustomPhotoSrc(null);
      try {
        localStorage.removeItem('sahebworld_custom_wallpaper_photo');
      } catch {}
      setAspectRatio('9:16');
      setTextMode('sakhi');
      setOverlayOpacity(0.55);
      setGlassCardOpacity(0.85);
      setVerseFontSize(40);
      setBhavarthFontSize(22);
      setAccentColor('#38BDF8');
      setShowCornerOrnaments(true);
      setCustomTitle('।। सत्यनाम ।।');
      setCustomText('कबीर मेरी सिमरनी रसना ऊपरि रामु ॥\nआदि जुगादी सगल भगत ता को सुखु बिस्रामु ॥');
      setCustomBhavarth('मेरी रसना पर निरंतर राम नाम का वास है, यही मेरी सच्ची सिमरनी है। युगांतरों से समस्त भक्तों ने इसी से परम सुख पाया है।');
      setToastMessage(
        activeLang === 'pb'
          ? 'ਸੈਟਿੰਗਾਂ ਅਤੇ ਪ੍ਰੀਵਿਊ ਰੀਸੈਟ ਹੋ ਗਏ!'
          : activeLang === 'en'
          ? 'Settings & live preview reset!'
          : 'सेटिंग्स व पूर्वावलोकन रीसेट हो गए!'
      );
      setTimeout(() => setToastMessage(null), 3000);
      renderWallpaperCanvas();
    } catch (err) {
      console.error("Reset error:", err);
    }
  };

  const handleDownloadOrShare = async (preferShare: boolean = false) => {
    if (!previewResult) return;
    setIsGenerating(true);

    try {
      if (isBellEnabled) {
        try {
          satyanaamAudio.ringSacredBell();
        } catch {}
      }

      if (preferShare) {
        const currentVerseText =
          textMode === 'sakhi'
            ? formatCoupletString(autoCorrectSacredText(currentSakhi.text[activeLang] || currentSakhi.text.hi))
            : textMode === 'sggs'
            ? (activeLang === 'pb' ? currentSalok.moolGurmukhi : currentSalok.moolDevanagari).join('\n')
            : textMode === 'custom'
            ? customText
            : '';

        const shareText =
          textMode === 'sakhi'
            ? buildStandardShareText({
                text: currentSakhi.text[activeLang] || currentSakhi.text.hi,
                language: activeLang,
                source: currentSakhi.grantha,
                meaning: currentSakhi.bhavarth[activeLang] || currentSakhi.bhavarth.hi,
                sakhiNumber: currentSakhi.number,
              })
            : textMode === 'none'
            ? `${SACRED_SHARE_TEMPLATE.header[activeLang]}\n\n${SACRED_SHARE_TEMPLATE.footer[activeLang]}`
            : `${SACRED_SHARE_TEMPLATE.header[activeLang]}\n\n${currentVerseText}\n${SACRED_SHARE_TEMPLATE.attribution[activeLang]}\n\n${SACRED_SHARE_TEMPLATE.footer[activeLang]}`;

        const status = await downloadOrShareImage(
          previewResult,
          'Saheb World Nature Wallpaper',
          shareText
        );
        setToastMessage(
          status === 'shared'
            ? activeLang === 'pb'
              ? 'ਵਾਲਪੇਪਰ ਸਾਂਝਾ / ਗੈਲਰੀ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਹੋ ਗਿਆ!'
              : activeLang === 'en'
              ? 'Wallpaper shared / saved to gallery!'
              : 'वॉलपेपर गैलरी / शेयर हो गया!'
            : activeLang === 'pb'
            ? 'ਡਾਊਨਲੋਡ ਸ਼ੁਰੂ ਹੋ ਗਿਆ!'
            : activeLang === 'en'
            ? 'Download started!'
            : 'डाउनलोड प्रारंभ हो गया!'
        );
      } else {
        triggerBlobDownload(previewResult.objectUrl, previewResult.fileName);
        setToastMessage(
          activeLang === 'pb'
            ? 'HD ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
            : activeLang === 'en'
            ? 'HD Wallpaper downloaded!'
            : 'HD वॉलपेपर डाउनलोड हो गया!'
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-24">
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1A0F03 0%, #4A280B 50%, #9E5B1A 100%)',
          color: '#FFFFFF',
        }}
        className="rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden text-white"
      >
        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-200 text-xs font-serif font-bold">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>
                {activeLang === 'pb'
                  ? 'ਕੁਦਰਤ ਵਾਲਪੇਪਰ ਇੰਜਣ'
                  : activeLang === 'en'
                  ? 'Nature Wallpaper Engine'
                  : 'कुदरत वॉलपेपर इंजन'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Global Language Switcher */}
              <div
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/35 border border-amber-400/35 backdrop-blur-sm"
                role="group"
                aria-label="Global Language Switcher"
              >
                <Languages className="w-3.5 h-3.5 text-amber-300 ml-1.5 mr-0.5 shrink-0" />
                {(['hi', 'pb', 'en'] as Language[]).map((langOpt) => (
                  <button
                    key={langOpt}
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setLanguage(langOpt);
                      onLanguageChange?.(langOpt);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif transition cursor-pointer whitespace-nowrap ${
                      activeLang === langOpt
                        ? 'bg-amber-500 text-stone-950 shadow-sm'
                        : 'text-amber-100/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {langOpt === 'hi' ? 'हिंदी' : langOpt === 'pb' ? 'ਪੰਜਾਬੀ' : 'English'}
                  </button>
                ))}
              </div>

            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-serif tracking-wide text-amber-100">
            {activeLang === 'pb'
              ? '🌿 ਕੁਦਰਤ ਵਾਲਪੇਪਰ ਅਤੇ ਡਿਜੀਟਲ ਚਿੱਤਰ ਕਾਰਡ ਜਨਰੇਟਰ'
              : activeLang === 'en'
              ? '🌿 Nature Wallpaper & Sacred Card Generator'
              : '🌿 कुदरत वॉलपेपर एवं डिजिटल चित्र कार्ड जनरेटर'}
          </h1>

          <p className="text-xs sm:text-base text-amber-100/90 max-w-3xl leading-relaxed">
            {activeLang === 'pb'
              ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਪਾਵਨ ਸਾਖੀਆਂ, ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਸਲੋਕ ਅਤੇ ਸਤਯਨਾਮ ਮਹਾਂਮੰਤਰ ਦੇ ਕੁਦਰਤੀ ਵਾਲਪੇਪਰ ਤਿਆਰ ਕਰੋ। ਮੋਬਾਈਲ (9:16), ਡੀਪੀ (1:1) ਤੇ ਡੈਸਕਟਾਪ (16:9) ਲਈ HD ਡਾਊਨਲੋਡ ਕਰੋ।'
              : activeLang === 'en'
              ? 'Create HD nature wallpapers of Satguru Kabir Saheb Sacred Sakhis, Sri Guru Granth Sahib Saloks, and Satyanaam Mantra for Mobile Lockscreen (9:16), DP (1:1), or Desktop (16:9).'
              : 'सतगुरु कबीर साहेब की पावन साखियों, श्री गुरु ग्रंथ साहिब के सलोक एवं सत्यनाम महामंत्र के प्राकृतिक वॉलपेपर तैयार करें। मोबाइल लॉक-स्क्रीन (9:16), प्रोफाइल डीपी (1:1) व डेस्कटॉप (16:9) के लिए HD डाउनलोड करें।'}
          </p>
        </div>
      </div>

      {/* Main Studio Grid: Left Studio Controls vs Right Canvas Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: CONTROLS (7 Cols) */}
        <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
          className="lg:col-span-7 space-y-5 p-5 sm:p-6 rounded-3xl border backdrop-blur-md shadow-lg text-xs"
        >
          {/* SECTION 1: PRESET BACKGROUND & CUSTOM PHOTO SELECTOR */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-600" />
                <span>
                  {activeLang === 'pb'
                    ? '੧. ਪਾਵਨ ਧਾਮ, ਕੁਦਰਤ ਥੀਮ ਜਾਂ ਫੋਟੋ ਚੁਣੋ:'
                    : activeLang === 'en'
                    ? '1. Select Sacred Dham, Nature Theme or Photo:'
                    : '१. पावन धाम, प्राकृतिक थीम या फ़ोटो चुनें:'}
                </span>
              </label>
              <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                {activeLang === 'pb'
                  ? '100% ਆਫਲਾਈਨ ਕੈਨਵਸ HD'
                  : activeLang === 'en'
                  ? '100% Offline Canvas HD'
                  : '100% ऑफ़लाइन कैनवास HD'}
              </span>
            </div>

            {/* Custom Photo Upload & Status Bar */}
            <input
              ref={photoFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCustomPhotoSelected}
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => photoFileInputRef.current?.click()}
                className="flex-1 py-2.5 px-3.5 rounded-2xl border-2 border-dashed border-amber-500/60 hover:border-amber-500 bg-amber-500/10 hover:bg-amber-500/15 text-amber-950 dark:text-amber-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
              >
                <Camera className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">
                  {activeLang === 'pb'
                    ? '📸 ਆਪਣੀ ਗੈਲਰੀ ਚੋਂ ਧਾਮ/ਚਿੱਤਰ ਅਪਲੋਡ ਕਰੋ'
                    : activeLang === 'en'
                    ? '📸 Upload Dham/Photo from Gallery'
                    : '📸 अपनी गैलरी से धाम/चित्र अपलोड करें'}
                </span>
              </button>

              {customPhotoSrc && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPreset('custom_photo');
                      sacredHaptics.lightTap();
                    }}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      selectedPreset === 'custom_photo'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-400/50'
                        : 'border-amber-500/40 text-amber-900 dark:text-amber-200 hover:bg-amber-500/10'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    <span>
                      {activeLang === 'pb' ? 'ਮੇਰੀ ਫੋਟੋ' : activeLang === 'en' ? 'My Photo' : 'कस्टम चित्र'}
                    </span>
                  </button>
                  <button
                    type="button"
                    title={activeLang === 'pb' ? 'ਫੋਟੋ ਹਟਾਓ' : activeLang === 'en' ? 'Remove custom photo' : 'कस्टम फ़ोटो हटाएं'}
                    onClick={() => {
                      try {
                        localStorage.removeItem('sahebworld_custom_wallpaper_photo');
                      } catch {}
                      setCustomPhotoSrc(null);
                      if (selectedPreset === 'custom_photo') {
                        setSelectedPreset('lahartara_pond');
                      }
                      sacredHaptics.lightTap();
                    }}
                    className="p-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 4 Curated Category Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {SACRED_WALLPAPER_CATEGORIES.map((cat) => {
                const isCatActive = selectedCategory === cat.id && selectedPreset !== 'custom_photo';
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      sacredHaptics.lightTap();
                      const firstInCat = presetsList.find((p) => p.category === cat.id);
                      if (firstInCat && (selectedPreset === 'custom_photo' || !presetsList.some((p) => p.id === selectedPreset && p.category === cat.id))) {
                        setSelectedPreset(firstInCat.id);
                        setAccentColor(firstInCat.accent);
                      }
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                      isCatActive
                        ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-sm font-semibold'
                        : 'border-black/10 dark:border-white/10 text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.title[activeLang] || cat.title.hi}</span>
                  </button>
                );
              })}
            </div>

            {/* Presets Grid for Active Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {presetsList
                .filter((p) => p.category === selectedCategory)
                .map((preset) => {
                  const isSelected = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedPreset(preset.id as WallpaperPreset);
                        setAccentColor(preset.accent);
                        sacredHaptics.lightTap();
                      }}
                      className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 relative overflow-hidden ${
                        isSelected
                          ? 'border-amber-600 ring-2 ring-amber-500/50 bg-amber-500/10 shadow-sm'
                          : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {/* Visual Thumbnail */}
                      <div
                        className="w-12 h-12 rounded-xl shrink-0 border border-amber-500/40 shadow-inner overflow-hidden flex items-center justify-center bg-black/50"
                        style={{
                          backgroundImage: preset.imgSrc
                            ? `url(${preset.imgSrc})`
                            : preset.previewGradient,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />

                      <div className="min-w-0 flex-1 pr-6">
                        <strong className="block text-xs font-serif font-bold text-amber-950 dark:text-amber-100 truncate">
                          {preset.title}
                        </strong>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block truncate mt-0.5 leading-tight">
                          {preset.sub}
                        </span>
                      </div>

                      {isSelected && (
                        <span className="absolute top-2 right-2 p-1 rounded-full bg-[#8B2500] text-white shadow-xs">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* SECTION 2: ASPECT RATIO */}
          <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10">
            <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-amber-600" />
              <span>
                {activeLang === 'pb'
                  ? '੨. ਚਿੱਤਰ ਆਕਾਰ (Aspect Ratio):'
                  : activeLang === 'en'
                  ? '2. Canvas Aspect Ratio:'
                  : '२. चित्र आकार (Aspect Ratio):'}
              </span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: '9:16',
                  label: '📱 9:16',
                  desc:
                    activeLang === 'pb'
                      ? 'ਮੋਬਾਈਲ ਸਟੋਰੀ'
                      : activeLang === 'en'
                      ? 'Lockscreen / Story'
                      : 'मोबाइल स्टोरी',
                },
                {
                  id: '4:5',
                  label: '📲 4:5',
                  desc:
                    activeLang === 'pb'
                      ? 'ਪੋਰਟਰੇਟ ਪੋਸਟ'
                      : activeLang === 'en'
                      ? 'Portrait Post'
                      : 'पोर्ट्रेट पोस्ट',
                },
                {
                  id: '1:1',
                  label: '🖼️ 1:1',
                  desc:
                    activeLang === 'pb'
                      ? 'ਪ੍ਰੋਫਾਈਲ DP'
                      : activeLang === 'en'
                      ? 'Profile DP / Square Post'
                      : 'प्रोफ़ाइल DP / व्हाट्सएप',
                },
                {
                  id: '16:9',
                  label: '💻 16:9',
                  desc:
                    activeLang === 'pb'
                      ? 'ਡੈਸਕਟਾਪ / ਲੈਪਟਾਪ'
                      : activeLang === 'en'
                      ? 'Desktop / Widescreen'
                      : 'डेस्कटॉप / लैपटॉप',
                },
              ].map((rObj) => (
                <button
                  key={rObj.id}
                  type="button"
                  onClick={() => setAspectRatio(rObj.id as any)}
                  className={`p-2.5 rounded-2xl border text-center transition cursor-pointer ${
                    aspectRatio === rObj.id
                      ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-md font-bold'
                      : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="block font-bold text-xs">{rObj.label}</span>
                  <span className="text-[9px] block opacity-80 mt-0.5">{rObj.desc}</span>
                </button>
              ))}
            </div>

            {/* Smart Image Fit Toggle */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                {
                  id: 'fit' as const,
                  label:
                    activeLang === 'pb'
                      ? '🖼️ ਸਮਾਰਟ ਫਿੱਟ (ਪੂਰਾ ਚਿੱਤਰ)'
                      : activeLang === 'en'
                      ? '🖼️ Smart Fit (Uncropped)'
                      : '🖼️ स्मार्ट फिट (पूर्ण चित्र)',
                },
                {
                  id: 'fill' as const,
                  label:
                    activeLang === 'pb'
                      ? '⛶ ਫੁੱਲ ਕਵਰ (Full Fill)'
                      : activeLang === 'en'
                      ? '⛶ Full Cover Fill'
                      : '⛶ फुल कवर (Full Fill)',
                },
              ].map((fitOpt) => (
                <button
                  key={fitOpt.id}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setCustomImageFit(fitOpt.id);
                  }}
                  className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold transition cursor-pointer ${
                    customImageFit === fitOpt.id
                      ? 'bg-amber-600/20 border-amber-600 text-amber-950 dark:text-amber-200 shadow-xs'
                      : 'bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {fitOpt.label}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION 3: TEXT SOURCE SELECTION */}
          <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
            <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-600" />
              <span>
                {activeLang === 'pb'
                  ? '੩. ਪਾਵਨ ਬਾਣੀ ਤੇ ਪਾਠ ਚੁਣੋ:'
                  : activeLang === 'en'
                  ? '3. Choose Sacred Vani & Text:'
                  : '३. पावन वाणी एवं पाठ चुनें:'}
              </span>
            </label>

            {/* Sub-tabs for text source */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-black/5 dark:bg-black/30 border border-amber-500/20">
              <button
                type="button"
                onClick={() => setTextMode('sakhi')}
                className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                  textMode === 'sakhi' ? 'bg-[#8B2500] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {activeLang === 'pb' ? '📜 ਸਾਖੀ ਸੰਗ੍ਰਹਿ' : activeLang === 'en' ? '📜 Sakhi Archive' : '📜 साखी संग्रह'}
              </button>

              <button
                type="button"
                onClick={() => setTextMode('sggs')}
                className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                  textMode === 'sggs' ? 'bg-[#8B2500] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {activeLang === 'pb' ? '☬ SGGS ਸਲੋਕ' : activeLang === 'en' ? '☬ SGGS Salok' : '☬ SGGS सलोक'}
              </button>

              <button
                type="button"
                onClick={() => setTextMode('custom')}
                className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                  textMode === 'custom' ? 'bg-[#8B2500] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {activeLang === 'pb' ? '✏️ ਖੁਦ ਦਾ ਪਾਠ' : activeLang === 'en' ? '✏️ Custom Text' : '✏️ स्वयं का पाठ'}
              </button>

              <button
                type="button"
                onClick={() => setTextMode('none')}
                className={`py-2 px-2 rounded-xl font-bold text-xs transition cursor-pointer text-center ${
                  textMode === 'none' ? 'bg-[#8B2500] text-white shadow-xs' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {activeLang === 'pb' ? '🚫 ਬਿਨਾਂ ਪਾਠ' : activeLang === 'en' ? '🚫 Text-Free HD' : '🚫 बिना पाठ (साफ़ चित्र)'}
              </button>
            </div>

            {textMode === 'none' && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
                <p className="font-bold flex items-center gap-1.5">
                  <span>✨</span>
                  <span>
                    {activeLang === 'pb'
                      ? 'ਸਾਫ਼ HD ਵਾਲਪੇਪਰ ਮੋਡ: ਬਿਨਾਂ ਕਿਸੇ ਪਾਠ, ਵਿਗਨੇਟ ਜਾਂ ਵਾਟਰਮਾਰਕ ਦੇ ਸ਼ੁੱਧ ਚਿੱਤਰ।'
                      : activeLang === 'en'
                      ? 'Text-Free HD Mode: 100% clean wallpaper without text, vignettes, or watermarks.'
                      : 'साफ़ HD वॉलपेपर मोड: बिना किसी पाठ, विग्नेट अथवा वॉटरमार्क के १००% शुद्ध चित्र डाउनलोड होगा।'}
                  </span>
                </p>
              </div>
            )}

            {/* Dropdown / Selector based on active textMode */}
            {textMode === 'sakhi' && (
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300">
                  {activeLang === 'pb'
                    ? `ਸਾਖੀ ਚੁਣੋ (${resolvedSakhis.length} ਸਾਖੀਆਂ ਉਪਲਬਧ ਹਨ):`
                    : activeLang === 'en'
                    ? `Select Sakhi (${resolvedSakhis.length} available):`
                    : `साखी चुनें (${resolvedSakhis.length} साखियाँ उपलब्ध हैं):`}
                </label>
                <select
                  value={selectedSakhiId}
                  onChange={(e) => setSelectedSakhiId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-amber-950 dark:text-amber-100 font-serif text-xs"
                >
                  {resolvedSakhis.map((s: Sakhi) => {
                    const [l1, l2] = formatCoupletIntoTwoLines(s.text[activeLang] || s.text.hi, activeLang);
                    return (
                      <option key={s.id} value={s.id}>
                        #{s.number} • {l1} / {l2}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {textMode === 'sggs' && (
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300">
                  {activeLang === 'pb'
                    ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਕਬੀਰ ਬਾਣੀ / ਹੁਕਮਨਾਮਾ:'
                    : activeLang === 'en'
                    ? 'Sri Guru Granth Sahib Ji Kabir Vani / Hukamnama:'
                    : 'श्री गुरु ग्रंथ साहिब जी कबीर वाणी / हुकमनामा:'}
                </label>
                <select
                  value={selectedSalokId}
                  onChange={(e) => setSelectedSalokId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-amber-950 dark:text-amber-100 font-serif text-xs"
                >
                  {sggsVerses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {(s.title[activeLang] || s.title.pb)} ({activeLang === 'pb' ? 'ਅੰਗ' : activeLang === 'en' ? 'Ang' : 'अंग'} {s.ang})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {textMode === 'custom' && (
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    {activeLang === 'pb' ? 'ਸਿਰਲੇਖ (Header Label - ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Header Label (Optional):' : 'शीर्षक (Header Label - ऐच्छिक):'}
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    placeholder={activeLang === 'pb' ? 'ਖਾਲੀ ਛੱਡੋ ਜਾਂ ਸਿਰਲੇਖ ਲਿਖੋ...' : activeLang === 'en' ? 'Leave blank or enter title...' : 'खाली छोड़ें या शीर्षक लिखें...'}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full p-2 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-amber-950 dark:text-amber-100 font-serif text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    {activeLang === 'pb' ? 'ਮੂਲ ਸਾਖੀ / ਦੋਹਾ (2 ਸਤਰਾਂ - ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Original Sakhi / Couplet (Optional):' : 'मूल साखी / दोहा (2 पंक्तियाँ - ऐच्छिक):'}
                  </label>
                  <textarea
                    rows={2}
                    value={customText}
                    placeholder={activeLang === 'pb' ? 'ਖਾਲੀ ਛੱਡੋ ਜਾਂ ਮੂਲ ਪਾਠ ਲਿਖੋ...' : activeLang === 'en' ? 'Leave blank or enter text...' : 'खाली छोड़ें या मूल पाठ लिखें...'}
                    onChange={(e) => setCustomText(e.target.value)}
                    className="w-full p-2 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-amber-950 dark:text-amber-100 font-serif text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    {activeLang === 'pb' ? 'ਭਾਵਾਰਥ (Spiritual Essence - ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Spiritual Essence (Optional):' : 'भावार्थ (Spiritual Essence - ऐच्छिक):'}
                  </label>
                  <textarea
                    rows={2}
                    value={customBhavarth}
                    placeholder={activeLang === 'pb' ? 'ਖਾਲੀ ਛੱਡੋ ਜਾਂ ਭਾਵਾਰਥ ਲਿਖੋ...' : activeLang === 'en' ? 'Leave blank or enter essence...' : 'खाली छोड़ें या भावार्थ लिखें...'}
                    onChange={(e) => setCustomBhavarth(e.target.value)}
                    className="w-full p-2 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-amber-950 dark:text-amber-100 font-serif text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* SECTION 4: SLIDERS & FINE TUNING */}
          <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
            <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-600" />
              <span>
                {activeLang === 'pb'
                  ? '੪. ਰੋਸ਼ਨੀ ਤੇ ਪਾਰਦਰਸ਼ਤਾ ਕੰਟਰੋਲ:'
                  : activeLang === 'en'
                  ? '4. Lighting & Typography Controls:'
                  : '४. प्रकाश व पारदर्शिता नियंत्रण:'}
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span>{activeLang === 'pb' ? 'ਡਾਰਕ ਵਿਗਨੇਟ ਛਾਂ:' : activeLang === 'en' ? 'Dark Vignette Shade:' : 'डार्क विग्नेट छाया:'}</span>
                  <span>{Math.round(overlayOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.85"
                  step="0.05"
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span>{activeLang === 'pb' ? 'ਭਾਵਾਰਥ ਕਾਰਡ ਪਾਰਦਰਸ਼ਤਾ:' : activeLang === 'en' ? 'Meaning Card Opacity:' : 'भावार्थ कार्ड पारदर्शिता:'}</span>
                  <span>{Math.round(glassCardOpacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="0.95"
                  step="0.05"
                  value={glassCardOpacity}
                  onChange={(e) => setGlassCardOpacity(parseFloat(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span>{activeLang === 'pb' ? 'ਮੁੱਖ ਬਾਣੀ ਅੱਖਰ ਆਕਾਰ:' : activeLang === 'en' ? 'Main Verse Font Size:' : 'मुख्य वाणी अक्षर आकार:'}</span>
                  <span>{verseFontSize}px</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="80"
                  step="2"
                  value={verseFontSize}
                  onChange={(e) => setVerseFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span>{activeLang === 'pb' ? 'ਭਾਵਾਰਥ ਅੱਖਰ ਆਕਾਰ:' : activeLang === 'en' ? 'Meaning Font Size:' : 'भावार्थ अक्षर आकार:'}</span>
                  <span>{bhavarthFontSize}px</span>
                </div>
                <input
                  type="range"
                  min="14"
                  max="60"
                  step="1"
                  value={bhavarthFontSize}
                  onChange={(e) => setBhavarthFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Branding Toggle */}
            <div
              className="flex items-center justify-between p-3.5 rounded-2xl border mt-3"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            >
              <span className="text-xs sm:text-sm font-serif font-bold text-amber-950 dark:text-amber-200">
                {activeLang === 'pb'
                  ? 'ਐਪ ਦਾ ਨਾਮ ਅਤੇ ਵਾਟਰਮਾਰਕ ਦਿਖਾਓ'
                  : activeLang === 'en'
                  ? 'Show "Saheb World" Branding & Watermark'
                  : 'ऐप का नाम एवं वाटरमार्क दिखाएं'}
              </span>
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setShowBranding((prev) => !prev);
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                  showBranding ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    showBranding ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Accent Color Selection & Frame Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetSettings}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-200 font-bold hover:bg-amber-500/20 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{activeLang === 'pb' ? 'ਰੀਸੈੱਟ ਕਰੋ' : activeLang === 'en' ? 'Reset All' : 'रीसेट करें'}</span>
              </button>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[11px] text-amber-950 dark:text-amber-200">
                  {activeLang === 'pb' ? 'ਅੱਖਰ ਰੰਗ:' : activeLang === 'en' ? 'Accent Color:' : 'अक्षर वर्ण:'}
                </span>
                {[
                  { name: 'Gold', hex: '#FACC15' },
                  { name: 'Saffron', hex: '#F97316' },
                  { name: 'Emerald', hex: '#34D399' },
                  { name: 'Cyan', hex: '#38BDF8' },
                  { name: 'White', hex: '#FFFFFF' },
                ].map((col) => (
                  <button
                    key={col.hex}
                    type="button"
                    onClick={() => setAccentColor(col.hex)}
                    style={{ backgroundColor: col.hex }}
                    className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                      accentColor === col.hex ? 'border-amber-950 dark:border-white scale-110 shadow-md' : 'border-black/20'
                    }`}
                    title={col.name}
                  />
                ))}
              </div>
            </div>

            {/* One-Tap Border On / Off Toggle */}
            <div
              className="flex items-center justify-between p-3.5 rounded-2xl border mt-2"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            >
              <span className="text-xs sm:text-sm font-serif font-bold text-amber-950 dark:text-amber-200">
                {activeLang === 'pb'
                  ? `ਬਾਰਡਰ: ${showCornerOrnaments ? 'ਚਾਲੂ' : 'ਬੰਦ'}`
                  : activeLang === 'en'
                  ? `Border: ${showCornerOrnaments ? 'On' : 'Off'}`
                  : `बॉर्डर: ${showCornerOrnaments ? 'चालू' : 'बंद'}`}
              </span>
              <button
                type="button"
                aria-pressed={showCornerOrnaments}
                onClick={() => {
                  sacredHaptics.lightTap();
                  setShowCornerOrnaments((prev) => !prev);
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
                  showCornerOrnaments ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    showCornerOrnaments ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE CANVAS PREVIEW & DOWNLOAD (5 Cols) */}
        <div className="lg:col-span-5 space-y-4 sticky top-6">
          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
            className="p-4 sm:p-5 rounded-3xl border backdrop-blur-md shadow-xl space-y-4 text-center"
          >
            <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
              <span className="font-serif font-bold text-sm text-amber-950 dark:text-amber-100 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>
                  {activeLang === 'pb'
                    ? `ਲਾਈਵ ਵਾਲਪੇਪਰ ਪ੍ਰੀਵਿਊ (${aspectRatio})`
                    : activeLang === 'en'
                    ? `Live Wallpaper Preview (${aspectRatio})`
                    : `लाइव वॉलपेपर पूर्वावलोकन (${aspectRatio})`}
                </span>
              </span>

              <button
                type="button"
                onClick={handleResetSettings}
                className="p-1.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-amber-700 dark:text-amber-300 transition cursor-pointer"
                title={activeLang === 'pb' ? 'ਰੀਸੈੱਟ ਕਰੋ' : activeLang === 'en' ? 'Reset Preview' : 'रीसेट करें'}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Hidden actual canvas element for drawing */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Live Rendered Image Preview Container */}
            <div className="bg-black/80 rounded-2xl p-2 border border-amber-500/20 overflow-hidden shadow-inner flex items-center justify-center min-h-[360px] max-h-[520px]">
              {previewResult ? (
                <img
                  src={previewResult.objectUrl}
                  alt="Nature Wallpaper Preview"
                  className="max-h-[480px] w-auto rounded-xl object-contain shadow-2xl transition scale-[1] hover:scale-[1.01]"
                />
              ) : (
                <div className="p-8 text-white/60 font-serif text-xs animate-pulse">
                  {activeLang === 'pb'
                    ? 'ਵਾਲਪੇਪਰ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ...'
                    : activeLang === 'en'
                    ? 'Rendering wallpaper...'
                    : 'वॉलपेपर तैयार हो रहा है...'}
                </div>
              )}
            </div>

            {/* Toast Message */}
            {toastMessage && (
              <div className="p-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md animate-fadeIn flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const targetTheme = selectedPreset === 'custom_photo' ? (customPhotoSrc || null) : selectedPreset;
                  if (!targetTheme) return;
                  const isCurrent = globalWallpaper === targetTheme || (selectedPreset === 'custom_photo' && globalWallpaper === customPhotoSrc);
                  setGlobalWallpaper(isCurrent ? null : targetTheme);
                  sacredHaptics.lightTap();
                  setToastMessage(
                    isCurrent
                      ? (activeLang === 'pb' ? 'ਕੁਦਰਤੀ ਬੈਕਗ੍ਰਾਊਂਡ ਹਟਾਇਆ ਗਿਆ' : activeLang === 'en' ? 'Global Nature Theme removed' : 'कुदरती थीम हटाई गई')
                      : (activeLang === 'pb' ? '✓ ਪੂਰੇ ਐਪ ਵਿੱਚ ਕੁਦਰਤੀ ਥੀਮ ਲਾਗੂ ਹੋ ਗਈ!' : activeLang === 'en' ? '✓ Global Nature Theme applied across app!' : '✓ पूरे ऐप पर कुदरती थीम लागू हो गई!')
                  );
                  setTimeout(() => setToastMessage(null), 3000);
                }}
                className={`w-full py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                  Boolean(globalWallpaper && (globalWallpaper === selectedPreset || (selectedPreset === 'custom_photo' && globalWallpaper === customPhotoSrc)))
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {Boolean(globalWallpaper && (globalWallpaper === selectedPreset || (selectedPreset === 'custom_photo' && globalWallpaper === customPhotoSrc))) ? <X size={18} /> : <Sparkles size={18} />}
                <span>
                  {Boolean(globalWallpaper && (globalWallpaper === selectedPreset || (selectedPreset === 'custom_photo' && globalWallpaper === customPhotoSrc)))
                    ? activeLang === 'pb'
                      ? 'ਵਾਲਪੇਪਰ ਹਟਾਓ (Remove Global)'
                      : activeLang === 'en'
                      ? 'Remove Global Wallpaper'
                      : 'वॉलपेपर हटाएं (Remove Global)'
                    : activeLang === 'pb'
                    ? 'ਪੂਰੇ ਐਪ ਤੇ ਲਗਾਓ (Apply Globally)'
                    : activeLang === 'en'
                    ? 'Apply Across Entire App'
                    : 'पूरे ऐप पर लगाएं (Apply Globally)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadOrShare(false)}
                disabled={isGenerating || !previewResult}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4.5 h-4.5" />
                <span>
                  {activeLang === 'pb'
                    ? 'HD ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਕਰੋ (PNG)'
                    : activeLang === 'en'
                    ? 'Download HD Wallpaper (PNG)'
                    : 'HD वॉलपेपर डाउनलोड करें (PNG)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadOrShare(true)}
                disabled={isGenerating || !previewResult}
                className="w-full py-3 px-4 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-amber-950 dark:text-amber-100 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer border border-black/10 dark:border-white/10"
              >
                <Share2 className="w-4 h-4 text-amber-600" />
                <span>
                  {activeLang === 'pb'
                    ? '📱 ਗੈਲਰੀ ਵਿੱਚ ਸੇਵ ਕਰੋ / ਸਾਂਝਾ ਕਰੋ'
                    : activeLang === 'en'
                    ? '📱 Save to Gallery / Share'
                    : '📱 गैलरी में सहेजें / मोबाइल शेयर'}
                </span>
              </button>
            </div>

            {/* Mobile wallpaper tip */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-950 dark:text-amber-200 text-[11px] text-left flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {activeLang === 'pb' ? (
                  <>
                    <strong>ਮੋਬਾਈਲ ਲੌਕ-ਸਕ੍ਰੀਨ ਸੁਝਾਅ:</strong> ਡਾਊਨਲੋਡ ਕੀਤੇ ਚਿੱਤਰ ਨੂੰ ਆਪਣੇ ਫ਼ੋਨ ਦੀ ਗੈਲਰੀ ਵਿੱਚ ਖੋਲ੍ਹੋ ਅਤੇ "Set as Wallpaper" ਚੁਣੋ।
                  </>
                ) : activeLang === 'en' ? (
                  <>
                    <strong>Lockscreen Tip:</strong> Open the downloaded HD PNG in your phone Gallery and choose "Set as Wallpaper".
                  </>
                ) : (
                  <>
                    <strong>मोबाइल लॉक-स्क्रीन टिप:</strong> डाउनलोड किए गए चित्र को अपने फ़ोन की Gallery में खोलें और "Set as Wallpaper" चुनें।
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
