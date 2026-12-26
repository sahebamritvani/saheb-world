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
import { Sakhi, Language } from '../types';
import { SacredEightFolderGallery } from './SacredEightFolderGallery';
import { getDiscoveredFolderWallpapers, FolderWallpaperItem } from '../utils/folderWallpapers';
import { getLocalizedGranthaName } from '../data/translations';
import { sakhisDatabase } from '../data/sakhis';
import { ADMIN_SLOTS_UPDATED_EVENT, getInjectedSggsVerses, getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { RAW_CLEARED_TOMBSTONE, SAHEB_SLOT_UPDATED_EVENT, getSlotDeletedIds, isRawItemDeleted } from '../utils/sahebDataStore';
import { SggsKabirVerse, FALLBACK_HUKAMNAMA_VERSE } from '../data/sggsKabirMetadata';
import { satyanaamAudio } from '../services/audioDhun';
import { downloadOrShareImage, triggerBlobDownload, GeneratedCardResult } from '../services/quoteCardGenerator';
import { formatCoupletString, formatCoupletIntoTwoLines, ensureSatguruKabirSaheb, autoCorrectSacredText } from '../utils/textSanitizer';
import { SACRED_SHARE_TEMPLATE, buildStandardShareText } from '../services/shareTemplate';
import { useAppTheme } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { sacredHaptics } from '../services/haptics';
import {
  drawProceduralWallpaper,
  drawReadabilityVignette,
  drawOrnateDoubleGoldFrame,
  doesImageHaveBakedSatyanaam,
} from '../services/sacredWallpaperCanvasArt';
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
  // ✦ श्रेणी २: पुष्प उद्यान एवं कमल (Flowers & Sacred Gardens)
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
    icon: '✦',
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

const wallpaperImgCache = new Map<string, HTMLImageElement>();

async function getCachedWallpaperImage(src: string): Promise<HTMLImageElement | null> {
  const existing = wallpaperImgCache.get(src);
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
    if (wallpaperImgCache.size >= 16) {
      const oldest = wallpaperImgCache.keys().next().value;
      if (oldest) wallpaperImgCache.delete(oldest);
    }
    wallpaperImgCache.set(src, img);
    return img;
  }
  return null;
}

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

  const discoveredFolders = React.useMemo(() => getDiscoveredFolderWallpapers(), []);
  const defaultDiscoveredItem: FolderWallpaperItem | undefined =
    discoveredFolders.find((item) => item.category === 'nature') || discoveredFolders[0];

  // States - Default to first verified folder photo so preview is rich & instant
  const [selectedPreset, setSelectedPreset] = useState<WallpaperPreset>('custom_photo');
  const [customPhotoSrc, setCustomPhotoSrc] = useState<string | null>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = localStorage.getItem('sahebworld_custom_wallpaper_photo');
        if (saved) return saved;
      }
    } catch {}
    return defaultDiscoveredItem?.imgSrc || null;
  });
  const [isUserUploadedPhoto, setIsUserUploadedPhoto] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return Boolean(localStorage.getItem('sahebworld_custom_wallpaper_photo'));
      }
    } catch {}
    return false;
  });

  const [aspectRatio, setAspectRatio] = useState<'1:1' | '4:5' | '9:16' | '16:9'>('9:16');
  const [textMode, setTextMode] = useState<'sakhi' | 'sggs' | 'custom' | 'none'>(
    initialHukamnama?.verse ? 'sggs' : 'sakhi'
  );
  const [customImageFit, setCustomImageFit] = useState<'fit' | 'fill'>('fit');
  const [customZoom] = useState<number>(1.0);
  const [customOffsetX] = useState<number>(0);
  const [customOffsetY] = useState<number>(0);
  const [resolvedSakhis, setResolvedSakhis] = useState<Sakhi[]>(() =>
    getResolvedSakhisList(sakhisDatabase)
  );
  const [selectedSakhiId, setSelectedSakhiId] = useState<string>(
    () => getResolvedSakhisList(sakhisDatabase)[0]?.id || 'sakhi-1'
  );
  const [selectedSalokId, setSelectedSalokId] = useState<string>(
    initialHukamnama?.verse?.id || 'sggs-salok-1'
  );
  const [customTitle, setCustomTitle] = useState<string>('॥ सत्यनाम ॥');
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
  const [showSatyanaamHeader, setShowSatyanaamHeader] = useState<boolean>(() => {
    try {
      const src =
        typeof window !== 'undefined' && window.localStorage
          ? localStorage.getItem('sahebworld_custom_wallpaper_photo') || defaultDiscoveredItem?.imgSrc
          : defaultDiscoveredItem?.imgSrc;
      return !doesImageHaveBakedSatyanaam(src);
    } catch {
      return !doesImageHaveBakedSatyanaam(defaultDiscoveredItem?.imgSrc);
    }
  });
  const [showSahebBandagiFooter, setShowSahebBandagiFooter] = useState<boolean>(true);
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
          setIsUserUploadedPhoto(true);
          setSelectedPreset('custom_photo');
          setShowSatyanaamHeader(true);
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

    const activeFolderItem = customPhotoSrc
      ? discoveredFolders.find((item) => item.imgSrc === customPhotoSrc)
      : undefined;
    const isProtectedSwaroopImg = Boolean(activeFolderItem?.protectSwaroop);

    // 1. Draw Background: Protected Swaroop Sandalwood Parchment OR Photo OR Procedural Art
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

    let protectedSplitBottomY = 0;

    if (customPhotoSrc) {
      try {
        const img = await getCachedWallpaperImage(customPhotoSrc);

        if (img && img.complete && img.naturalWidth > 0) {
          isLoaded = true;
          if (isProtectedSwaroopImg && textMode !== 'none') {
            // Warm silk-sandalwood parchment card: ZERO text ever sits on the sacred image!
            ctx.fillStyle = '#FAF1DC';
            ctx.fillRect(0, 0, width, height);

            const framePad = showCornerOrnaments ? Math.round(Math.min(width, height) * 0.048) : 20;
            const zoneH = Math.round(height * (aspectRatio === '16:9' ? 0.50 : 0.44));
            const zoneW = width - framePad * 2;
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
            const dx = framePad + (zoneW - dw) / 2;
            const dy = framePad + (zoneH - dh) / 2;
            ctx.fillStyle = '#F5E8C7';
            ctx.fillRect(framePad, framePad, zoneW, zoneH);
            ctx.drawImage(img, dx, dy, dw, dh);

            // Soft silk-sandalwood lower-edge fade ONLY at the bottom seam into warm parchment
            const seamH = Math.max(48, Math.round(zoneH * 0.16));
            const seamTop = framePad + zoneH - seamH;
            const fadeGrad = ctx.createLinearGradient(0, seamTop, 0, framePad + zoneH);
            fadeGrad.addColorStop(0, 'rgba(250, 241, 220, 0)');
            fadeGrad.addColorStop(0.65, 'rgba(250, 241, 220, 0.82)');
            fadeGrad.addColorStop(1, '#FAF1DC');
            ctx.fillStyle = fadeGrad;
            ctx.fillRect(framePad, seamTop, zoneW, seamH + 4);

            protectedSplitBottomY = framePad + zoneH + 14;
          } else {
            drawImageWithSmartFit(img, customImageFit, customZoom, customOffsetX, customOffsetY);
          }
        }
      } catch {
        isLoaded = false;
      }
    }

    if (!isLoaded) {
      drawProceduralWallpaper(ctx, selectedPreset, width, height, showCornerOrnaments);
    }

    if (textMode !== 'none') {
      const isParchment = isLoaded && isProtectedSwaroopImg;
      const primaryInk = isParchment ? '#3A1A0A' : '#FFFFFF';
      const accentInk = isParchment ? '#7C1D00' : accentColor;
      const frameInk = isParchment ? '#C59B27' : accentColor;

      if (!isParchment) {
        drawReadabilityVignette(ctx, width, height, overlayOpacity);
      }

      // Ornate Double-Line Golden Corner Frame (respects Border On/Off toggle)
      if (showCornerOrnaments) {
        drawOrnateDoubleGoldFrame(ctx, width, height, frameInk, frameInk);
      }

      // Optional Top ॥ सत्यनाम ॥ Mantra Header
      if (showSatyanaamHeader) {
        const bannerY = isParchment ? protectedSplitBottomY + 26 : height * 0.08;
        drawSatyanaamBannerOnCanvas(ctx, width / 2, bannerY, {
          language: activeLang,
          color: isParchment ? '#7C1D00' : '#FFFFFF',
          fontSize: isParchment ? 30 : 34,
          shadow: !isParchment,
          iconScale: 0.9,
          maxWidth: width - 120,
        });

        if (!isParchment) {
          ctx.direction = 'ltr';
          ctx.font = 'bold 26px "Noto Serif Devanagari", "Gurmukhi MN", Georgia, serif';
          ctx.fillStyle = accentInk;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            activeLang === 'pb'
              ? 'ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
              : activeLang === 'en'
              ? 'Bandichhod Satguru Kabir Saheb'
              : 'बंदीछोड़ सतगुरु कबीर साहेब',
            width / 2,
            height * 0.125,
            width - 160
          );

          ctx.save();
          ctx.strokeStyle = accentInk;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(width * 0.3, height * 0.155);
          ctx.lineTo(width * 0.7, height * 0.155);
          ctx.stroke();
          ctx.restore();
        }
      }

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
      const badgeY = isParchment
        ? protectedSplitBottomY + (showSatyanaamHeader ? 68 : 22)
        : showSatyanaamHeader
        ? height * 0.195
        : height * 0.105;
      if (categoryBadge) {
        ctx.fillStyle = accentInk;
        ctx.font = 'bold 22px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(categoryBadge, width / 2, badgeY, width - 160);
      }

      // 6. MEASURE VERSE & BHAVARTH FIRST SO ALL RATIOS ARE PERFECTLY CENTERED
      const safeBandTop = isParchment
        ? badgeY + (categoryBadge ? 34 : 12)
        : showSatyanaamHeader
        ? height * (categoryBadge ? 0.235 : 0.205)
        : height * (categoryBadge ? 0.145 : 0.10);
      const footerReservedTop =
        showBranding && showSahebBandagiFooter
          ? height - 168
          : showBranding || showSahebBandagiFooter
          ? height - 126
          : height - 74;
      const safeBandHeight = Math.max(200, footerReservedTop - safeBandTop);

      const rawLines = verseText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const maxVerseWidth = width - 160;
      let effectiveVerseFontSize = isParchment
        ? Math.min(verseFontSize, 34)
        : rawLines.length > 3
        ? Math.max(22, Math.min(verseFontSize, 32))
        : verseFontSize;
      let visibleVerseLines: string[] = [];
      let verseLineHeight = effectiveVerseFontSize * 1.48;

      if (rawLines.length > 0) {
        for (let testSize = effectiveVerseFontSize; testSize >= 18; testSize -= 1) {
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
        verseLineHeight = effectiveVerseFontSize * (visibleVerseLines.length > 4 ? 1.38 : 1.52);
      }

      const verseBlockHeight = visibleVerseLines.length > 0
        ? visibleVerseLines.length * verseLineHeight + 48
        : 0;

      // Measure Bhavarth card height
      const boxW = width - 160;
      const boxX = 80;
      const bhavarthLabel = activeLang === 'pb' ? 'ਭਾਵਾਰਥ:' : activeLang === 'en' ? 'Essence:' : 'भावार्थ:';
      const titleHeight = 42;
      const topPadding = 18;
      const bottomPadding = 20;
      const maxAllowedBoxH = Math.max(115, safeBandHeight - verseBlockHeight - (aspectRatio === '9:16' ? 76 : 36));

      let curBhavarthFontSize = isParchment ? Math.min(bhavarthFontSize, 24) : bhavarthFontSize;
      let bLines: string[] = [];
      let bLineHeight = curBhavarthFontSize * 1.52;
      let finalBoxH = 0;

      if (bhavarthText) {
        const bWords = bhavarthText.split(/\s+/).filter(Boolean);
        while (curBhavarthFontSize >= 13) {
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
          bLineHeight = curBhavarthFontSize * 1.52;
          const totalContentH = topPadding + titleHeight + (bLines.length * bLineHeight) + bottomPadding;
          if (totalContentH <= maxAllowedBoxH || curBhavarthFontSize <= 13) {
            finalBoxH = Math.min(maxAllowedBoxH, Math.max(108, totalContentH));
            break;
          }
          curBhavarthFontSize -= 1;
        }
      }

      const middleGap = verseBlockHeight > 0 && finalBoxH > 0
        ? Math.min(aspectRatio === '9:16' ? 56 : 32, Math.max(16, (safeBandHeight - verseBlockHeight - finalBoxH) * 0.34))
        : 0;
      const totalGroupH = verseBlockHeight + middleGap + finalBoxH;
      let currentY = safeBandTop + Math.max(0, (safeBandHeight - totalGroupH) / 2);

      // Draw Verse lines
      if (visibleVerseLines.length > 0) {
        currentY += verseLineHeight * 0.5;
        ctx.fillStyle = primaryInk;
        ctx.font = `bold italic ${effectiveVerseFontSize}px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif`;
        if (!isParchment) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 12;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        visibleVerseLines.forEach((ln) => {
          ctx.fillText(ln.trim(), width / 2, currentY, maxVerseWidth);
          currentY += verseLineHeight;
        });

        ctx.font = 'bold 23px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.fillStyle = accentInk;
        ctx.fillText(SACRED_SHARE_TEMPLATE.attribution[activeLang], width / 2, currentY + 12, maxVerseWidth);
        currentY += 48 - verseLineHeight * 0.5;
        ctx.shadowBlur = 0;
      }

      // Draw Bhavarth Card Box
      if (bhavarthText && finalBoxH > 0) {
        const boxY = Math.min(footerReservedTop - finalBoxH, currentY + middleGap);
        ctx.fillStyle = isParchment ? 'rgba(255, 251, 240, 0.92)' : `rgba(12, 10, 8, ${glassCardOpacity})`;
        ctx.strokeStyle = isParchment ? 'rgba(197, 155, 39, 0.65)' : accentColor;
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

        ctx.fillStyle = isParchment ? '#7C1D00' : accentColor;
        ctx.font = 'bold 22px "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bhavarthLabel, width / 2, boxY + topPadding + 18, boxW - 48);

        ctx.fillStyle = isParchment ? '#5C3A21' : '#FEF08A';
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

      // 8. INDEPENDENT FOOTER CONTROLS (Saheb World Seal/Watermark & ॥ साहेब बंदगी साहेब ॥)
      if (showBranding) {
        const footerL1 =
          activeLang === 'pb'
            ? 'ਸੌਜਨਯ: ਸਾਹੇਬ ਵਰਲਡ'
            : activeLang === 'en'
            ? 'Courtesy: Saheb World'
            : 'सौजन्य: साहेब वर्ल्ड';

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isParchment ? '#8A6524' : accentColor;
        ctx.font = 'bold 21px "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif';
        ctx.fillText(footerL1, width / 2, showSahebBandagiFooter ? height - 130 : height - 80, width - 160);
      }

      if (showSahebBandagiFooter) {
        drawSahebBandagiFooterOnCanvas(ctx, width / 2, height - 76, {
          language: activeLang,
          color: isParchment ? '#7C1D00' : '#FFFFFF',
          fontSize: 25,
          shadow: !isParchment,
          iconScale: 0.82,
          align: 'center',
          maxWidth: width - 120,
        });
      }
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
    const timer = window.setTimeout(() => {
      renderWallpaperCanvas();
    }, 45);
    return () => window.clearTimeout(timer);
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
    showSatyanaamHeader,
    showSahebBandagiFooter,
    showBranding,
    activeLang,
    sggsVerses,
  ]);

  const handleResetSettings = () => {
    try {
      sacredHaptics.lightTap();
      try {
        localStorage.removeItem('sahebworld_custom_wallpaper_photo');
      } catch {}
      setIsUserUploadedPhoto(false);
      setCustomPhotoSrc(defaultDiscoveredItem?.imgSrc || null);
      setSelectedPreset('custom_photo');
      setAspectRatio('9:16');
      setTextMode('sakhi');
      setOverlayOpacity(0.55);
      setGlassCardOpacity(0.85);
      setVerseFontSize(40);
      setBhavarthFontSize(22);
      setAccentColor('#FACC15');
      setShowCornerOrnaments(true);
      setShowSatyanaamHeader(!doesImageHaveBakedSatyanaam(defaultDiscoveredItem?.imgSrc));
      setShowSahebBandagiFooter(true);
      setShowBranding(true);
      setCustomTitle('॥ सत्यनाम ॥');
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
 <div className="space-y-6 max-w-7xl mx-auto pb-6">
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
              ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਪਾਵਨ ਸਾਖੀਆਂ, ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਸਲੋਕ ਅਤੇ ਸਤਯਨਾਮ ਮਹਾਂਮੰਤਰ ਦੇ ਕੁਦਰਤੀ ਵਾਲਪੇਪਰ ਤਿਆਰ ਕਰੋ। ਮੋਬਾਈਲ (9:16), ਪ੍ਰੋਫਾਈਲ ਚਿੱਤਰ (1:1) ਤੇ ਡੈਸਕਟਾਪ (16:9) ਲਈ ਡਾਊਨਲੋਡ ਕਰੋ।'
              : activeLang === 'en'
              ? 'Create HD nature wallpapers of Satguru Kabir Saheb Sacred Sakhis, Sri Guru Granth Sahib Saloks, and Satyanaam Mantra for Mobile Lockscreen (9:16), DP (1:1), or Desktop (16:9).'
              : 'सतगुरु कबीर साहेब की पावन साखियों, श्री गुरु ग्रंथ साहिब के सलोक एवं सत्यनाम महामंत्र के प्राकृतिक वॉलपेपर तैयार करें। मोबाइल (9:16), प्रोफ़ाइल चित्र (1:1) व डेस्कटॉप (16:9) के लिए डाउनलोड करें।'}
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
          {/* SECTION 1: UNIFIED 8 AUTO-DISCOVERED CATEGORIES (132 IMAGES) + CUSTOM PHOTO UPLOAD */}
 <div className="space-y-3">
 <div className="flex items-center justify-between gap-2">
 <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
 <ImageIcon className="w-4 h-4 text-amber-600" />
 <span>
                  {activeLang === 'pb'
                    ? '੧. ੮ ਪਾਵਨ ਸ਼੍ਰੇਣੀਆਂ (੧੩੨ ਚਿੱਤਰ) ਜਾਂ ਆਪਣੀ ਫੋਟੋ ਚੁਣੋ:'
                    : activeLang === 'en'
                    ? '1. Select from 8 Sacred Categories (132 Images) or Upload Photo:'
                    : '१. ८ पावन श्रेणियाँ (१३२ चित्र) या अपनी फ़ोटो चुनें:'}
 </span>
 </label>
 <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 shrink-0">
                {activeLang === 'pb'
                  ? '੧੦੦% ਆਫਲਾਈਨ'
                  : activeLang === 'en'
                  ? '100% Offline HD'
                  : '१००% ऑफ़लाइन'}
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
                    ? '📸 ਆਪਣੀ ਗੈਲਰੀ ਤੋਂ ਫੋਟੋ ਅਪਲੋਡ ਕਰੋ'
                    : activeLang === 'en'
                    ? '📸 Upload Photo from Gallery'
                    : '📸 अपनी गैलरी से फ़ोटो अपलोड करें'}
 </span>
 </button>

              {isUserUploadedPhoto && customPhotoSrc && (
 <div className="flex items-center gap-1.5">
 <span className="py-2 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 bg-amber-600 text-white border-amber-600 shadow-xs">
 <CheckCircle2 className="w-3.5 h-3.5 text-white" />
 <span>
                      {activeLang === 'pb' ? 'ਮੇਰੀ ਫੋਟੋ' : activeLang === 'en' ? 'My Photo' : 'मेरा चित्र'}
 </span>
 </span>
 <button
                    type="button"
                    title={activeLang === 'pb' ? 'ਫੋਟੋ ਹਟਾਓ' : activeLang === 'en' ? 'Remove custom photo' : 'अपना चित्र हटाएं'}
                    onClick={() => {
                      try {
                        localStorage.removeItem('sahebworld_custom_wallpaper_photo');
                      } catch {}
                      setIsUserUploadedPhoto(false);
                      setCustomPhotoSrc(defaultDiscoveredItem?.imgSrc || null);
                      setShowSatyanaamHeader(!doesImageHaveBakedSatyanaam(defaultDiscoveredItem?.imgSrc));
                      sacredHaptics.lightTap();
                    }}
                    className="p-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                  >
 <TrashIcon className="w-3.5 h-3.5" />
 </button>
 </div>
              )}
 </div>

            {/* Unified 8 Auto-Discovered Categories Selector (132 Verified Sacred Images) */}
            <SacredEightFolderGallery
              language={activeLang}
              mode="studio"
              embedded
              defaultCategory="anami_brahmand"
              selectedImgSrc={customPhotoSrc || undefined}
              sampleVani={customText}
              sampleBhavarth={customBhavarth}
              onSelectItem={(item) => {
                setIsUserUploadedPhoto(false);
                setCustomPhotoSrc(item.imgSrc);
                setSelectedPreset('custom_photo');
                const autoHideHeader =
                  item.protectSwaroop || item.hasBakedMantra || doesImageHaveBakedSatyanaam(item.imgSrc);
                setShowSatyanaamHeader(!autoHideHeader);
                const localizedTitle = item.localizedTitles?.[activeLang] || item.title;
                setToastMessage(
                  activeLang === 'pb'
                    ? `✓ ਚਿੱਤਰ ਚੁਣਿਆ ਗਿਆ: ${localizedTitle}`
                    : activeLang === 'en'
                    ? `✓ Selected image: ${localizedTitle}`
                    : `✓ पावन चित्र चुना गया: ${localizedTitle}`
                );
                setTimeout(() => setToastMessage(null), 2600);
              }}
            />
 </div>

          {/* SECTION 2: ASPECT RATIO */}
 <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10">
 <label className="font-bold text-sm font-serif text-amber-950 dark:text-amber-200 flex items-center gap-2">
 <Maximize2 className="w-4 h-4 text-amber-600" />
 <span>
                {activeLang === 'pb'
                  ? '੨. ਚਿੱਤਰ ਅਨੁਪਾਤ:'
                  : activeLang === 'en'
                  ? '2. Canvas Aspect Ratio:'
                  : '२. चित्र अनुपात:'}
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
                      ? 'ਪ੍ਰੋਫਾਈਲ ਚਿੱਤਰ'
                      : activeLang === 'en'
                      ? 'Square / Profile'
                      : 'प्रोफ़ाइल चित्र',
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
                  onClick={() => setAspectRatio(rObj.id as '1:1' | '4:5' | '9:16' | '16:9')}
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
                      ? '⛶ ਪੂਰਾ ਫ੍ਰੇਮ'
                      : activeLang === 'en'
                      ? '⛶ Full Cover Fill'
                      : '⛶ पूर्ण फ़्रेम',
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
                {activeLang === 'pb' ? 'ਗੁਰਬਾਣੀ ਸਲੋਕ' : activeLang === 'en' ? 'SGGS Salok' : 'गुरबाणी सलोक'}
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
                {activeLang === 'pb' ? '🚫 ਬਿਨਾਂ ਪਾਠ' : activeLang === 'en' ? '🚫 Text-Free HD' : '🚫 बिना पाठ (शुद्ध चित्र)'}
 </button>
 </div>

            {textMode === 'none' && (
 <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
 <p className="font-bold flex items-center gap-1.5">
 <span>✨</span>
 <span>
                    {activeLang === 'pb'
                      ? 'ਸ਼ੁੱਧ ਵਾਲਪੇਪਰ ਮੋਡ: ਬਿਨਾਂ ਕਿਸੇ ਪਾਠ ਜਾਂ ਵਾਟਰਮਾਰਕ ਦੇ ਸ਼ੁੱਧ ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋਵੇਗਾ।'
                      : activeLang === 'en'
                      ? 'Text-Free HD Mode: 100% clean wallpaper without text, vignettes, or watermarks.'
                      : 'शुद्ध वॉलपेपर मोड: बिना किसी पाठ या वॉटरमार्क के १००% शुद्ध चित्र डाउनलोड होगा।'}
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
                  {(resolvedSakhis || []).map((s: Sakhi) => {
                    if (!s) return null;
                    const [l1, l2] = formatCoupletIntoTwoLines(
                      s.text?.[activeLang] || s.text?.hi || '',
                      activeLang
                    );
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
                  {(sggsVerses || []).map((s) => (
 <option key={s.id} value={s.id}>
                      {(s?.title?.[activeLang] || s?.title?.pb || s?.title?.hi || '')} ({activeLang === 'pb' ? 'ਅੰਗ' : activeLang === 'en' ? 'Ang' : 'अंग'} {s?.ang || ''})
 </option>
                  ))}
 </select>
 </div>
            )}

            {textMode === 'custom' && (
 <div className="space-y-2">
 <div>
 <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-300 mb-1">
                    {activeLang === 'pb' ? 'ਸਿਰਲੇਖ (ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Header Label (Optional):' : 'शीर्षक (ऐच्छिक):'}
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
                    {activeLang === 'pb' ? 'ਮੂਲ ਸਾਖੀ / ਦੋਹਾ (ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Original Sakhi / Couplet (Optional):' : 'मूल साखी / दोहा (ऐच्छिक):'}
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
                    {activeLang === 'pb' ? 'ਭਾਵਾਰਥ (ਵਿਕਲਪਿਕ):' : activeLang === 'en' ? 'Spiritual Essence (Optional):' : 'भावार्थ (ऐच्छिक):'}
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
 <span>{activeLang === 'pb' ? 'ਗੂੜ੍ਹਾ ਪਰਛਾਵਾਂ:' : activeLang === 'en' ? 'Dark Vignette Shade:' : 'गहरा आवरण छाया:'}</span>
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

            {/* 3 Independent Sacred Mantra & Branding Toggles */}
 <div className="space-y-2 mt-3">
 {/* 1. ॥ सत्यनाम ॥ Top Sacred Header ON/OFF */}
 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span className="text-xs sm:text-sm font-serif font-bold text-amber-950 dark:text-amber-200">
                  {activeLang === 'pb'
                    ? '॥ ਸਤਯਨਾਮ ॥ (ਸਿਖਰ ਪਾਵਨ ਮੰਤਰ)'
                    : activeLang === 'en'
                    ? '॥ Satyanaam ॥ (Top Sacred Header)'
                    : '॥ सत्यनाम ॥ (शीर्ष पावन मंत्र)'}
 </span>
 <button
                  type="button"
                  aria-pressed={showSatyanaamHeader}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowSatyanaamHeader((prev) => !prev);
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
                    showSatyanaamHeader ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                >
 <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      showSatyanaamHeader ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
 </button>
 </div>

 {/* 2. ॥ साहेब बंदगी साहेब ॥ Bottom Sacred Salutation ON/OFF */}
 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span className="text-xs sm:text-sm font-serif font-bold text-amber-950 dark:text-amber-200">
                  {activeLang === 'pb'
                    ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥ (ਚਰਨ ਵੰਦਨਾ)'
                    : activeLang === 'en'
                    ? '॥ Saheb Bandagi Saheb ॥ (Bottom Salutation)'
                    : '॥ साहेब बंदगी साहेब ॥ (चरण वंदना)'}
 </span>
 <button
                  type="button"
                  aria-pressed={showSahebBandagiFooter}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowSahebBandagiFooter((prev) => !prev);
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
                    showSahebBandagiFooter ? 'bg-[#6B1D1D]' : 'bg-gray-400 dark:bg-gray-600'
                  }`}
                >
 <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      showSahebBandagiFooter ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
 </button>
 </div>

 {/* 3. Saheb World Watermark / Seal ON/OFF */}
 <div
                className="flex items-center justify-between p-3 rounded-2xl border"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
 <span className="text-xs sm:text-sm font-serif font-bold text-amber-950 dark:text-amber-200">
                  {activeLang === 'pb'
                    ? 'ਸਾਹੇਬ ਵਰਲਡ (ਵਾਟਰਮਾਰਕ ਤੇ ਮੋਹਰ)'
                    : activeLang === 'en'
                    ? 'Saheb World (Watermark & Seal)'
                    : 'साहेब वर्ल्ड (वाटरमार्क एवं सील)'}
 </span>
 <button
                  type="button"
                  aria-pressed={showBranding}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowBranding((prev) => !prev);
                  }}
                  className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer shrink-0 ${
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
                      ? 'ਪੂਰੇ ਐਪ ਤੋਂ ਹਟਾਓ'
                      : activeLang === 'en'
                      ? 'Remove Global Wallpaper'
                      : 'पूरे ऐप से हटाएं'
                    : activeLang === 'pb'
                    ? 'ਪੂਰੇ ਐਪ ਤੇ ਲਾਗੂ ਕਰੋ'
                    : activeLang === 'en'
                    ? 'Apply Across Entire App'
                    : 'पूरे ऐप पर लागू करें'}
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
                    ? 'ਉੱਚ ਗੁਣਵੱਤਾ ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਕਰੋ'
                    : activeLang === 'en'
                    ? 'Download HD Wallpaper (PNG)'
                    : 'उच्च गुणवत्ता वॉलपेपर डाउनलोड करें'}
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
 <strong>ਮੋਬਾਈਲ ਲੌਕ-ਸਕ੍ਰੀਨ ਸੁਝਾਅ:</strong> ਡਾਊਨਲੋਡ ਕੀਤੇ ਚਿੱਤਰ ਨੂੰ ਆਪਣੇ ਫ਼ੋਨ ਦੀ ਗੈਲਰੀ ਵਿੱਚ ਖੋਲ੍ਹੋ ਅਤੇ ਵਾਲਪੇਪਰ ਵਜੋਂ ਸੈੱਟ ਕਰੋ।
 </>
                ) : activeLang === 'en' ? (
 <>
 <strong>Lockscreen Tip:</strong> Open the downloaded HD PNG in your phone Gallery and choose "Set as Wallpaper".
 </>
                ) : (
 <>
 <strong>मोबाइल लॉक-स्क्रीन सुझाव:</strong> डाउनलोड किए गए चित्र को अपने फ़ोन की गैलरी में खोलें और वॉलपेपर के रूप में लगाएं।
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
