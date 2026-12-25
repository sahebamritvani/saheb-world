import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Sparkles,
  Download,
  Upload,
  Flame,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  RefreshCw,
  Search,
  Shuffle,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { applySacredFraming, SACRED_FRAME_TOKENS, stripSacredFraming } from '../utils/textSanitizer';
import { purifyCommentaryText } from '../utils/sahebDataStore';
import { sakhisDatabase } from '../data/sakhis';
import {
  DEFAULT_SCENE_PALETTES,
  exportSakhiCardForFirebase,
  renderSakhiCardToCanvas,
  SakhiVisualScene,
  SakhiVisualSceneId,
} from '../utils/sakhiCardRenderer';
import {
  BORDER_STYLES,
  CardBorderStyle,
  CONTEXTUAL_SCENES,
  ContextualSceneId,
  ContextualSceneSelection,
  detectContextualScene,
} from '../utils/contextualCardArt';
import {
  publishAdminSacredMedia,
  SacredMediaItem,
  subscribeToSacredMedia,
} from '../services/sacredMediaService';
import { OfflineMediaImage } from './OfflineMediaImage';
import { resolveOfflineMediaUrl } from '../services/offlineMediaStore';
import {
  EIGHT_SACRED_CATEGORIES,
  FolderWallpaperItem,
  SacredFolderCategory,
  getDiscoveredFolderWallpapers,
} from '../utils/folderWallpapers';

interface AdminSakhiCardGeneratorProps {
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  onPublished?: () => void;
}

const PRESET_SAKHIS = [
  {
    id: 'kasturi',
    label: {
      hi: 'कस्तूरी कुंडल बसै',
      pb: 'ਕਸਤੂਰੀ ਕੁੰਡਲ ਬਸੈ',
      en: 'Kasturi Kundal Base',
    },
    sakhi: 'कस्तूरी कुंडल बसै, मृग ढूँढै बन माहि।\nऐसे घटि घटि राम है, दुनिया देखै नाहि॥',
    title: {
      hi: 'कस्तूरी कुंडल बसै — अंतरज्योति बोध',
      pb: 'ਕਸਤੂਰੀ ਕੁੰਡਲ ਬਸੈ — ਅੰਤਰ-ਜੋਤ ਬੋਧ',
      en: 'Kasturi Kundal Base — Inner Divine Awakening',
    },
    commentary: {
      hi: 'सतगुरु कबीर साहेब समझाते हैं कि जैसे कस्तूरी हिरण की अपनी नाभि में होती है और वह उसे जंगल में खोजता है, वैसे ही सत्यनाम प्रत्येक हृदय में विद्यमान है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਜਿਵੇਂ ਕਸਤੂਰੀ ਮ੍ਰਿਗ ਦੀ ਨਾਭੀ ਵਿੱਚ ਹੁੰਦੀ ਹੈ ਪਰ ਉਹ ਜੰਗਲ ਵਿੱਚ ਲੱਭਦਾ ਹੈ, ਉਵੇਂ ਹੀ ਸਤਯਨਾਮ ਹਰ ਘਟ ਵਿੱਚ ਵੱਸਦਾ ਹੈ।',
      en: 'Satguru Kabir Saheb reveals that just as musk lies within the deer seeking it in the forest, Satyanaam dwells eternally inside every heart.',
    },
    sceneId: 'forest_deer' as SakhiVisualSceneId,
  },
  {
    id: 'guru_govind',
    label: {
      hi: 'गुरु गोबिंद दोऊ खड़े',
      pb: 'ਗੁਰੂ ਗੋਬਿੰਦ ਦੋਊ ਖੜੇ',
      en: 'Guru Govind Dou Khade',
    },
    sakhi: 'गुरु गोबिंद दोऊ खड़े, काके लागूं पांय।\nबलिहारी गुरु आपने, जिन गोबिंद दियो बताय॥',
    title: {
      hi: 'सतगुरु महिमा — सर्वप्रथम वंदना',
      pb: 'ਸਤਗੁਰੂ ਮਹਿਮਾ — ਪਰਮ ਵੰਦਨਾ',
      en: 'Glory of Satguru — Supreme Reverence',
    },
    commentary: {
      hi: 'सतगुरु की कृपा सर्वोपरि है क्योंकि वे ही जिज्ञासु को सत्यनाम और परम साहेब का प्रत्यक्ष मार्ग दिखलाते हैं।',
      pb: 'ਸਤਗੁਰੂ ਦੀ ਕ੍ਰਿਪਾ ਸਰਵੋਤਮ ਹੈ ਕਿਉਂਕਿ ਉਹੀ ਜਿਗਿਆਸੂ ਨੂੰ ਸਤਯਨਾਮ ਅਤੇ ਪਰਮ ਸਾਹੇਬ ਦਾ ਸੱਚਾ ਮਾਰਗ ਦਿਖਾਉਂਦੇ ਹਨ।',
      en: 'The grace of Satguru is supreme, for Satguru alone reveals the living path to Satyanaam and the eternal Saheb.',
    },
    sceneId: 'guru_radiance' as SakhiVisualSceneId,
  },
  {
    id: 'boond_samund',
    label: {
      hi: 'बूँद समानी समुंद में',
      pb: 'ਬੂੰਦ ਸਮਾਨੀ ਸਮੁੰਦ ਮੇਂ',
      en: 'Boond Samani Samund',
    },
    sakhi: 'बूँद समानी समुंद में, सो कत हेरी जाय।\nहेरत हेरत हे सखी, रह्या कबीर हिराय॥',
    title: {
      hi: 'सत्यनाम में एकाकार लय',
      pb: 'ਸਤਯਨਾਮ ਵਿੱਚ ਅਭੇਦ ਲੀਨਤਾ',
      en: 'Dissolving into Eternal Satyanaam',
    },
    commentary: {
      hi: 'जब साधक की सुरति सत्यनाम के अनंत सागर में लीन हो जाती है, तब अहंकार मिटकर परम साहेब से अद्वैत एकता प्राप्त होती है।',
      pb: 'ਜਦੋਂ ਸਾਧਕ ਦੀ ਸੁਰਤ ਸਤਯਨਾਮ ਦੇ ਅਨੰਤ ਸਾਗਰ ਵਿੱਚ ਲੀਨ ਹੋ ਜਾਂਦੀ ਹੈ, ਤਦੋਂ ਹਉਮੈ ਮਿਟ ਕੇ ਸਾਹੇਬ ਨਾਲ ਏਕਤਾ ਪ੍ਰਾਪਤ ਹੁੰਦੀ ਹੈ।',
      en: 'When the seeker’s awareness merges into the boundless ocean of Satyanaam, ego dissolves into oneness with Saheb.',
    },
    sceneId: 'ocean_drop' as SakhiVisualSceneId,
  },
  {
    id: 'deepak_jyoti',
    label: {
      hi: 'जब दीपक देख्या माहिं',
      pb: 'ਜਬ ਦੀਪਕ ਦੇਖਿਆ ਮਾਹਿ',
      en: 'Jab Deepak Dekhya Mahi',
    },
    sakhi: 'जब मैं था तब हरि नहीं, अब हरि हैं मैं नाहिं।\nसब अंधियारा मिटि गया, जब दीपक देख्या माहिं॥',
    title: {
      hi: 'ज्ञान दीपक एवं अहंकार निवृत्ति',
      pb: 'ਗਿਆਨ ਦੀਪਕ ਤੇ ਹਉਮੈ ਨਿਵਿਰਤੀ',
      en: 'Lamp of Wisdom & Vanishing Ego',
    },
    commentary: {
      hi: 'सतगुरु द्वारा प्रदत्त आत्म-ज्ञान का दीपक हृदय में जलते ही अज्ञान का समस्त अंधकार स्वतः समाप्त हो जाता है।',
      pb: 'ਸਤਗੁਰੂ ਵੱਲੋਂ ਬਖ਼ਸ਼ਿਆ ਆਤਮ-ਗਿਆਨ ਦਾ ਦੀਵਾ ਹਿਰਦੇ ਵਿੱਚ ਜਗਦਿਆਂ ਹੀ ਅਗਿਆਨ ਦਾ ਸਾਰਾ ਹਨੇਰਾ ਮਿਟ ਜਾਂਦਾ ਹੈ।',
      en: 'The moment the inner lamp lit by Satguru awakens within, all darkness of ego and illusion vanishes.',
    },
    sceneId: 'diya_sanctum' as SakhiVisualSceneId,
  },
];

const ATMOSPHERIC_SCENES: Array<{ id: SakhiVisualSceneId; label: Record<Language, string> }> = [
  { id: 'forest_deer', label: { hi: '🦌 कस्तूरी वन व मृग', pb: '🦌 ਕਸਤੂਰੀ ਜੰਗਲ ਤੇ ਮ੍ਰਿਗ', en: '🦌 Forest & Deer' } },
  { id: 'guru_radiance', label: { hi: '✨ सतगुरु दिव्य आभा', pb: '✨ ਸਤਗੁਰੂ ਦਿਵਯ ਆਭਾ', en: '✨ Satguru Radiance' } },
  { id: 'lotus_dawn', label: { hi: 'पावन कमल सरोवर', pb: 'ਪਾਵਨ ਕਮਲ ਸਰੋਵਰ', en: 'Sacred Lotus Pond' } },
  { id: 'diya_sanctum', label: { hi: '🪔 ज्योति दीपक संध्या', pb: '🪔 ਜੋਤੀ ਦੀਵਾ ਸੰਧਿਆ', en: '🪔 Glowing Diya' } },
  { id: 'ocean_drop', label: { hi: '🌊 सागर एवं बूँद', pb: '🌊 ਸਾਗਰ ਤੇ ਬੂੰਦ', en: '🌊 Ocean Horizon' } },
  { id: 'loom_kashi', label: { hi: '🧵 काशी करघा प्रकाश', pb: '🧵 ਕਾਸ਼ੀ ਕਰਘਾ ਪ੍ਰਕਾਸ਼', en: '🧵 Golden Loom' } },
  { id: 'mountain_sunrise', label: { hi: '🌅 अरुणोदय प्रभात', pb: '🌅 ਅਰੁਣੋਦਯ ਪ੍ਰਭਾਤ', en: '🌅 Dawn Sunrise' } },
];

const ACTIVE_BORDER_OPTIONS = BORDER_STYLES.filter((b) => b.id !== 'no-border');

const isProtectedBrandAsset = (url: string): boolean => {
  const lower = (url || '').toLowerCase();
  return /saheb[_-]?world[_-]?logo|saheb[_-]?world[_-]?icon|\/seal[_-]?0?[123]\./.test(lower);
};

export const AdminSakhiCardGenerator: React.FC<AdminSakhiCardGeneratorProps> = ({
  language,
  onLanguageChange,
  onPublished,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  const [sakhiSearchQuery, setSakhiSearchQuery] = useState<string>('');
  const [selectedDbSakhiId, setSelectedDbSakhiId] = useState<string>('');
  const [sakhiInput, setSakhiInput] = useState<string>(PRESET_SAKHIS[0].sakhi);
  const [titles, setTitles] = useState<Record<Language, string>>(PRESET_SAKHIS[0].title);
  const [commentaries, setCommentaries] = useState<Record<Language, string>>(PRESET_SAKHIS[0].commentary);
  const [visualScene, setVisualScene] = useState<SakhiVisualScene>({
    sceneId: PRESET_SAKHIS[0].sceneId,
    moodLabel: 'Misty Emerald Forest & Spotted Deer at Dawn',
    palette: DEFAULT_SCENE_PALETTES.forest_deer,
  });

  // Default to 100% offline Sakhi-matched contextual artwork engine
  const [bgSourceMode, setBgSourceMode] = useState<'contextual' | 'folders' | 'ai_scene' | 'gallery' | 'upload'>('contextual');
  const [contextualSelection, setContextualSelection] = useState<ContextualSceneSelection>('auto');

  // 8 Auto-Discovered Sacred Folders (132 Images)
  const discoveredWallpapers = useMemo(() => getDiscoveredFolderWallpapers(), []);
  const [activeFolderCat, setActiveFolderCat] = useState<SacredFolderCategory>('satguru');
  const [folderVisibleLimit, setFolderVisibleLimit] = useState<number>(12);
  const [selectedFolderImgUrl, setSelectedFolderImgUrl] = useState<string>('');

  // Border & 3 Independent Mantra / Branding Switches
  const [showBorder, setShowBorder] = useState<boolean>(true);
  const [borderStyle, setBorderStyle] = useState<CardBorderStyle>('royal-double-gold');
  const [showSatyanaamHeader, setShowSatyanaamHeader] = useState<boolean>(true);
  const [showSahebBandagiFooter, setShowSahebBandagiFooter] = useState<boolean>(true);
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [watermarkText, setWatermarkText] = useState<string>('');

  const [aspectRatio, setAspectRatio] = useState<'4:5' | '1:1'>('1:1');
  const [galleryImages, setGalleryImages] = useState<SacredMediaItem[]>([]);
  const [selectedGalleryUrl, setSelectedGalleryUrl] = useState<string>('');
  const [uploadedBgUrl, setUploadedBgUrl] = useState<string>('');
  const [loadedBgImg, setLoadedBgImg] = useState<HTMLImageElement | null>(null);

  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const folderItemsInCategory = useMemo(
    () => discoveredWallpapers.filter((it) => it.category === activeFolderCat),
    [discoveredWallpapers, activeFolderCat]
  );

  const handleSelectFolderImage = (item: FolderWallpaperItem) => {
    setSelectedFolderImgUrl(item.imgSrc);
    setBgSourceMode('folders');
    if (item.hasBakedMantra) {
      setShowSatyanaamHeader(false);
    }
  };

  // Filter full built-in Sakhi database for quick selection
  const filteredSakhis = useMemo(() => {
    const q = sakhiSearchQuery.trim().toLowerCase();
    if (!q) return sakhisDatabase.slice(0, 60);
    return sakhisDatabase
      .filter((s) => {
        const num = String(s.number || '');
        const blob = `${num} ${s.text?.hi || ''} ${s.text?.pb || ''} ${s.text?.en || ''} ${
          s.categoryTitle?.hi || ''
        } ${s.categoryTitle?.en || ''} ${s.bhavarth?.hi || ''}`.toLowerCase();
        return blob.includes(q);
      })
      .slice(0, 60);
  }, [sakhiSearchQuery]);

  // Auto-detect exact contextual visual scene matching the chosen/typed Sakhi
  const detectedContextualSceneId: ContextualSceneId = useMemo(
    () => detectContextualScene(`${sakhiInput} ${commentaries.hi || ''} ${commentaries.en || ''}`),
    [sakhiInput, commentaries.hi, commentaries.en]
  );

  const activeContextualSceneId: ContextualSceneId =
    contextualSelection === 'auto' ? detectedContextualSceneId : contextualSelection;

  useEffect(() => {
    const unsub = subscribeToSacredMedia((items) => {
      setGalleryImages(
        items.filter(
          (it) => it.mediaType === 'image' && it.mediaUrl && !isProtectedBrandAsset(it.mediaUrl)
        )
      );
    });
    return () => unsub();
  }, []);

  // Load selected 8-Folder, Gallery, or Custom Upload image safely for Canvas composition
  useEffect(() => {
    const targetUrl =
      bgSourceMode === 'folders'
        ? selectedFolderImgUrl
        : bgSourceMode === 'gallery'
        ? selectedGalleryUrl
        : bgSourceMode === 'upload'
        ? uploadedBgUrl
        : '';

    if (!targetUrl) {
      setLoadedBgImg(null);
      return;
    }

    let cancelled = false;
    (async () => {
      const resolvedUrl = await resolveOfflineMediaUrl(targetUrl);
      if (cancelled || !resolvedUrl) {
        if (!cancelled) setLoadedBgImg(null);
        return;
      }
      const img = new Image();
      if (!resolvedUrl.startsWith('data:') && !resolvedUrl.startsWith('blob:')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (!cancelled) setLoadedBgImg(img);
      };
      img.onerror = () => {
        if (!cancelled) setLoadedBgImg(null);
      };
      img.src = resolvedUrl;
    })();

    return () => {
      cancelled = true;
    };
  }, [bgSourceMode, selectedFolderImgUrl, selectedGalleryUrl, uploadedBgUrl]);

  const buildRenderOptions = useCallback(
    (pureBackgroundOnly = false) => ({
      sakhiText: sakhiInput,
      commentaryText: commentaries[language] || '',
      language,
      visualScene,
      contextualSceneId: bgSourceMode === 'contextual' ? activeContextualSceneId : undefined,
      customBgImage:
        bgSourceMode === 'folders' || bgSourceMode === 'gallery' || bgSourceMode === 'upload'
          ? loadedBgImg
          : null,
      aspectRatio,
      showBorder,
      borderStyle,
      showSatyanaamHeader,
      showSahebBandagiFooter,
      showWatermark,
      watermarkText,
      pureBackgroundOnly,
    }),
    [
      sakhiInput,
      commentaries,
      language,
      visualScene,
      bgSourceMode,
      activeContextualSceneId,
      loadedBgImg,
      aspectRatio,
      showBorder,
      borderStyle,
      showSatyanaamHeader,
      showSahebBandagiFooter,
      showWatermark,
      watermarkText,
    ]
  );

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderSakhiCardToCanvas(canvas, buildRenderOptions(false));
  }, [buildRenderOptions]);

  useEffect(() => {
    redrawCanvas();
    if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
      (document as any).fonts.ready.then(() => redrawCanvas()).catch(() => {});
    }
  }, [redrawCanvas]);

  const handlePickDatabaseSakhi = (sakhiId: string) => {
    setSelectedDbSakhiId(sakhiId);
    const found = sakhisDatabase.find((s) => s.id === sakhiId);
    if (!found) return;
    const sakhiBody = found.text[language] || found.text.hi || found.text.pb || found.text.en || '';
    setSakhiInput(sakhiBody);
    setTitles({
      hi: purifyCommentaryText(`${found.categoryTitle?.hi || 'सतगुरु कबीर साहेब साखी'} #${found.number}`, 'hi'),
      pb: purifyCommentaryText(`${found.categoryTitle?.pb || 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਾਖੀ'} #${found.number}`, 'pb'),
      en: purifyCommentaryText(`${found.categoryTitle?.en || 'Satguru Kabir Saheb Sakhi'} #${found.number}`, 'en'),
    });
    setCommentaries({
      hi: purifyCommentaryText(found.bhavarth?.hi || '', 'hi'),
      pb: purifyCommentaryText(found.bhavarth?.pb || '', 'pb'),
      en: purifyCommentaryText(found.bhavarth?.en || '', 'en'),
    });
    setContextualSelection('auto');
    setBgSourceMode('contextual');
    const autoScene = detectContextualScene(`${sakhiBody} ${found.bhavarth?.hi || ''} ${found.bhavarth?.en || ''}`);
    setStatusMessage({
      type: 'ok',
      text:
        language === 'pb'
          ? `✓ ਸਾਖੀ #${found.number} ਚੁਣੀ ਗਈ — ਆਟੋ ਦ੍ਰਿਸ਼: ${CONTEXTUAL_SCENES[autoScene].name.pb}`
          : language === 'en'
          ? `✓ Selected Sakhi #${found.number} — Auto Scene: ${CONTEXTUAL_SCENES[autoScene].name.en}`
          : `✓ साखी #${found.number} चुनी गई — ऑटो दृश्य तैयार: ${CONTEXTUAL_SCENES[autoScene].name.hi}`,
    });
  };

  const handlePickRandomSakhi = () => {
    if (!sakhisDatabase.length) return;
    const random = sakhisDatabase[Math.floor(Math.random() * sakhisDatabase.length)];
    handlePickDatabaseSakhi(random.id);
  };

  const handleSelectPreset = (preset: (typeof PRESET_SAKHIS)[number]) => {
    setSelectedDbSakhiId('');
    setSakhiInput(preset.sakhi);
    setTitles(preset.title);
    setCommentaries(preset.commentary);
    setVisualScene({
      sceneId: preset.sceneId,
      moodLabel: preset.label.en,
      palette: DEFAULT_SCENE_PALETTES[preset.sceneId],
    });
    setContextualSelection('auto');
    setBgSourceMode('contextual');
    setStatusMessage(null);
  };

  const handleAutoGenerateAi = async () => {
    const cleanBody = stripSacredFraming(sakhiInput);
    if (!cleanBody) {
      setStatusMessage({
        type: 'err',
        text:
          language === 'pb'
            ? 'ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਮੂਲ ਸਾਖੀ ਦਰਜ ਕਰੋ।'
            : language === 'en'
            ? 'Please enter a Mool Sakhi first.'
            : 'कृपया पहले मूल साखी दर्ज करें।',
      });
      return;
    }

    setIsGeneratingAi(true);
    setStatusMessage(null);

    try {
      const resp = await fetch('/api/sakhi-card/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sakhi: cleanBody }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'AI generation failed');
      }

      if (data.title) {
        setTitles({
          hi: purifyCommentaryText(data.title.hi || '', 'hi'),
          pb: purifyCommentaryText(data.title.pb || '', 'pb'),
          en: purifyCommentaryText(data.title.en || '', 'en'),
        });
      }
      if (data.commentary) {
        setCommentaries({
          hi: purifyCommentaryText(data.commentary.hi || '', 'hi'),
          pb: purifyCommentaryText(data.commentary.pb || '', 'pb'),
          en: purifyCommentaryText(data.commentary.en || '', 'en'),
        });
      }
      if (data.visualScene?.sceneId) {
        const sid = data.visualScene.sceneId as SakhiVisualSceneId;
        setVisualScene({
          sceneId: sid,
          moodLabel: data.visualScene.moodLabel || sid,
          palette: data.visualScene.palette || DEFAULT_SCENE_PALETTES[sid] || DEFAULT_SCENE_PALETTES.mountain_sunrise,
        });
        setBgSourceMode('ai_scene');
      }

      setStatusMessage({
        type: 'ok',
        text:
          language === 'pb'
            ? '✓ AI ਵੱਲੋਂ ਤਿੰਨ-ਭਾਸ਼ਾਈ ਭਾਵਾਰਥ ਤੇ ਪਾਵਨ ਦ੍ਰਿਸ਼ ਤਿਆਰ ਹੋ ਗਿਆ ਹੈ।'
            : language === 'en'
            ? '✓ AI generated trilingual commentary & context-aware artwork!'
            : '✓ AI द्वारा त्रिभाषी भावार्थ (शुद्ध वर्तनी सहित) व संदर्भित दिव्य दृश्य तैयार हो गया है।',
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'err',
        text: err?.message || 'AI सेवा से जुड़ने में त्रुटि हुई — ऑफ़लाइन ऑटो दृश्य सक्रिय है।',
      });
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleUploadBgFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (url) {
        setUploadedBgUrl(url);
        setBgSourceMode('upload');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const triggerCanvasDownload = (canvas: HTMLCanvasElement, fileName: string) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
 'image/png',
      1.0
    );
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    redrawCanvas();
    const suffix = `${showBorder ? 'border' : 'noborder'}-${showWatermark ? 'wm' : 'nowm'}`;
    triggerCanvasDownload(canvas, `saheb-sakhi-card-${language}-${suffix}-${Date.now()}.png`);
  };

  const handleDownloadPureArtworkPng = () => {
    const off = document.createElement('canvas');
    renderSakhiCardToCanvas(off, buildRenderOptions(true));
    const suffix = `${showBorder ? 'border' : 'noborder'}-${showWatermark ? 'wm' : 'nowm'}`;
    triggerCanvasDownload(off, `saheb-sakhi-artwork-${activeContextualSceneId}-${suffix}-${Date.now()}.png`);
  };

  const handlePublishToFirebase = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsPublishing(true);
    setStatusMessage(null);

    try {
      redrawCanvas();
      const compressedDataUrl = exportSakhiCardForFirebase(canvas);
      const hiTitle = purifyCommentaryText(titles.hi || 'सतगुरु कबीर साहेब साखी कार्ड', 'hi');
      const pbTitle = purifyCommentaryText(titles.pb || hiTitle, 'pb');
      const enTitle = purifyCommentaryText(titles.en || 'Satguru Kabir Saheb Sakhi Card', 'en');

      const framedBody = stripSacredFraming(sakhiInput);
      const hiDesc = purifyCommentaryText(
 `${commentaries.hi || ''} ${framedBody ? `— ${framedBody.replace(/\n+/g, ' ')}` : ''}`.trim(),
 'hi'
      );
      const pbDesc = purifyCommentaryText(`${commentaries.pb || hiDesc}`.trim(), 'pb');
      const enDesc = purifyCommentaryText(`${commentaries.en || hiDesc}`.trim(), 'en');

      const res = await publishAdminSacredMedia({
        mediaType: 'image',
        title: hiTitle,
        titlePb: pbTitle,
        titleEn: enTitle,
        description: hiDesc,
        descriptionPb: pbDesc,
        descriptionEn: enDesc,
        category: 'साखी कार्ड',
        tags: ['sakhi-card', 'darshan'],
        speakerOrArtist: 'सतगुरु कबीर साहेब',
        mediaUrl: compressedDataUrl,
      });

      if (!res.success) {
        throw new Error(res.error || 'Publish failed');
      }

      setStatusMessage({
        type: 'ok',
        text:
          language === 'pb'
            ? '✓ ਸਾਖੀ ਕਾਰਡ Firebase ਗੈਲਰੀ ਵਿੱਚ ਲਾਈਵ ਹੋ ਗਿਆ ਹੈ!'
            : language === 'en'
            ? '✓ Sakhi Card is now live in the Firebase Sacred Gallery!'
            : '✓ साखी कार्ड ऐप गैलरी (Firebase) में सफलतापूर्वक लाइव हो गया है!',
      });
      onPublished?.();
    } catch (err: any) {
      setStatusMessage({
        type: 'err',
        text: err?.message || 'Firebase पर सहेजने में त्रुटि हुई।',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const framedPreview = applySacredFraming(sakhiInput, language);
  const frameTokens = SACRED_FRAME_TOKENS[language];

  return (
 <div
      id="admin-sakhi-card-generator"
      style={{
        backgroundColor: isDarkMode ? 'rgba(28, 22, 17, 0.92)' : 'rgba(255, 252, 245, 0.96)',
        borderColor: theme.accentGold,
      }}
      className="p-4 sm:p-5 rounded-2xl border-2 space-y-4 shadow-sm"
    >
      {/* Header + Quick Language Switcher */}
 <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
 <div>
 <h3 style={{ color: theme.sacredMaroon }} className="text-sm sm:text-base font-black font-serif flex items-center gap-2">
 <Wand2 className="w-4 h-4 text-amber-600 shrink-0" />
 <span>
              {language === 'pb'
                ? '🪄 ਸਾਖੀ ਚਿੱਤਰ ਤੇ ਕਾਰਡ ਇੰਜਣ (ਬਾਰਡਰ ਤੇ ਵਾਟਰਮਾਰਕ ਸਮੇਤ/ਬਿਨਾਂ)'
                : language === 'en'
                ? '🪄 Sakhi Image & Card Engine (With / Without Border & Watermark)'
                : '🪄 साखी चित्र एवं कार्ड इंजन (बॉर्डर व वॉटरमार्क सहित / रहित)'}
 </span>
 </h3>
 <p className="text-[11px] font-serif opacity-80" style={{ color: theme.textSecondary }}>
            {language === 'pb'
              ? 'ਜੋ ਸਾਖੀ ਚੁਣੋ, ਉਸੇ ਅਨੁਸਾਰ 100% ਆਫ਼ਲਾਈਨ ਪਾਵਨ ਚਿੱਤਰ ਆਪਣੇ ਆਪ ਬਣੇਗਾ — ਬਾਰਡਰ ਤੇ ਵਾਟਰਮਾਰਕ ਚਾਲੂ ਜਾਂ ਬੰਦ ਕਰੋ।'
              : language === 'en'
              ? 'Select any Sakhi to instantly generate matching 100% offline artwork — with or without border and watermark.'
              : 'जो साखी चुनें, उसी के अनुसार 100% ऑफ़लाइन पावन चित्र स्वतः बनेगा — बॉर्डर व वॉटरमार्क सहित या रहित डाउनलोड करें।'}
 </p>
 </div>

        {/* Segmented Language Switcher inside Card Studio */}
        {onLanguageChange && (
          <div className="flex items-center gap-1 p-1 rounded-xl border border-amber-500/40 bg-amber-500/10">
            {([
              { id: 'hi', label: 'हिंदी' },
              { id: 'pb', label: 'ਪੰਜਾਬੀ' },
              { id: 'en', label: 'English' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLanguageChange(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif transition cursor-pointer ${
                  language === opt.id
                    ? 'bg-[#8B2500] text-white shadow-xs'
                    : 'text-amber-950 dark:text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
 </div>

      {statusMessage && (
 <div
          className={`p-3 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 ${
            statusMessage.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200'
              : 'border-red-500/40 bg-red-500/12 text-red-900 dark:text-red-200'
          }`}
        >
          {statusMessage.type === 'ok' ? (
 <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
 <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          )}
 <span>{statusMessage.text}</span>
 </div>
      )}

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Controls */}
 <div className="lg:col-span-7 space-y-3.5">
          {/* Full Database Sakhi Picker (Any Sakhi -> Matching Artwork!) */}
 <div className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/5 space-y-2">
 <div className="flex items-center justify-between gap-2 flex-wrap">
 <span className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-300">
                📖 संपूर्ण साखी संग्रह से चुनें ({sakhisDatabase.length} साखियाँ) — चुनते ही चित्र बनेगा
 </span>
 <button
                type="button"
                onClick={handlePickRandomSakhi}
                className="px-2.5 py-1 rounded-lg border border-emerald-600/40 bg-white dark:bg-zinc-900 hover:bg-emerald-500/15 text-[11px] font-bold font-serif text-emerald-900 dark:text-emerald-200 flex items-center gap-1 cursor-pointer"
              >
 <Shuffle className="w-3 h-3" />
 <span>रैंडम साखी</span>
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
 <div className="relative sm:col-span-5">
 <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-60" />
 <input
                  type="text"
                  value={sakhiSearchQuery}
                  onChange={(e) => setSakhiSearchQuery(e.target.value)}
                  placeholder="खोजें (जैसे: समुंद, दीपक, कमल, गुरु...)"
                  style={{
                    backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border text-xs font-serif outline-none"
                />
 </div>
 <select
                value={selectedDbSakhiId}
                onChange={(e) => handlePickDatabaseSakhi(e.target.value)}
                style={{
                  backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="sm:col-span-7 px-2.5 py-1.5 rounded-lg border text-xs font-bold font-serif outline-none cursor-pointer"
              >
 <option value="">-- साखी चुनें (तुरंत संदर्भित दृश्य बनेगा) --</option>
                {filteredSakhis.map((s) => {
                  const previewLine = (s.text?.[language] || s.text?.hi || '').replace(/\s+/g, ' ').slice(0, 56);
                  return (
 <option key={s.id} value={s.id}>
                      #{s.number} • {previewLine}
 </option>
                  );
                })}
 </select>
 </div>

            {/* Quick Presets */}
 <div className="flex flex-wrap gap-1.5 pt-0.5">
              {PRESET_SAKHIS.map((preset) => (
 <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="px-2 py-0.5 rounded-md border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-[10.5px] font-bold font-serif text-amber-950 dark:text-amber-200 transition cursor-pointer"
                >
                  {preset.label[language]}
 </button>
              ))}
 </div>
 </div>

          {/* Mool Sakhi Textarea (Preserved untouched!) */}
 <div className="space-y-1">
 <div className="flex items-center justify-between gap-2 flex-wrap">
 <label className="text-xs font-bold font-serif text-[#8B2500] dark:text-amber-300">
                {language === 'pb'
                  ? 'ਮੂਲ ਸਾਖੀ (ਅਸਲ ਸ਼ਬਦ ਬਿਲਕੁਲ ਸੁਰੱਖਿਅਤ ਰਹਿਣਗੇ) *'
                  : language === 'en'
                  ? 'Mool Sakhi (Original Words Stay Untouched) *'
                  : 'मूल साखी (मौलिक शब्द अक्षरशः सुरक्षित रहेंगे) *'}
 </label>
 <span className="text-[10px] font-mono opacity-75">
                {frameTokens.top} ... {frameTokens.bottom}
 </span>
 </div>
 <textarea
              rows={3}
              value={sakhiInput}
              onChange={(e) => setSakhiInput(e.target.value)}
              placeholder="कस्तूरी कुंडल बसै, मृग ढूँढै बन माहि..."
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            {sakhiInput.trim() && framedPreview.body !== sakhiInput.trim() && (
 <p className="text-[10px] font-serif text-emerald-700 dark:text-emerald-300">
                ✓ दोहरा फ़्रेम स्वतः हटाया गया — कार्ड में "{frameTokens.top}" व "{frameTokens.bottom}" केवल एक-एक बार दिखेगा।
 </p>
            )}
 </div>

          {/* Border & 3 Independent Mantra / Branding Switches */}
          <div className="p-3 rounded-xl border-2 border-amber-500/45 bg-amber-500/8 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200">
                {language === 'pb'
                  ? 'ਬਾਰਡਰ, ਮੰਤਰ ਤੇ ਵਾਟਰਮਾਰਕ ਕੰਟਰੋਲ'
                  : language === 'en'
                  ? 'Border, Mantra & Watermark Controls'
                  : 'बॉर्डर, मंत्र एवं वॉटरमार्क नियंत्रण'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowBorder(true);
                    setShowSatyanaamHeader(true);
                    setShowSahebBandagiFooter(true);
                    setShowWatermark(true);
                    if (borderStyle === 'no-border') setBorderStyle('royal-double-gold');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold font-serif border transition cursor-pointer flex items-center gap-1 ${
                    showBorder && showWatermark && showSatyanaamHeader && showSahebBandagiFooter
                      ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                      : 'bg-white/80 dark:bg-zinc-900 border-amber-500/40 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{language === 'pb' ? 'ਸਭ ਚਾਲੂ' : language === 'en' ? 'All On' : 'सभी चालू'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowBorder(false);
                    setShowSatyanaamHeader(false);
                    setShowSahebBandagiFooter(false);
                    setShowWatermark(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold font-serif border transition cursor-pointer flex items-center gap-1 ${
                    !showBorder && !showWatermark && !showSatyanaamHeader && !showSahebBandagiFooter
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-white/80 dark:bg-zinc-900 border-amber-500/40 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  <ShieldOff className="w-3 h-3" />
                  <span>{language === 'pb' ? 'ਸਭ ਸਾਫ਼' : language === 'en' ? 'Clean View' : 'पूर्ण साफ़'}</span>
                </button>
              </div>
            </div>

            {/* 3 Independent ON/OFF Mantra & Branding Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setShowSatyanaamHeader((v) => !v)}
                className={`px-2.5 py-2 rounded-lg border text-[11px] font-bold font-serif flex items-center justify-between gap-2 cursor-pointer transition ${
                  showSatyanaamHeader
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-white/75 dark:bg-zinc-900/75 border-amber-500/30 text-amber-950 dark:text-amber-200'
                }`}
              >
                <span className="truncate">
                  {language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥'}
                </span>
                <span className="text-[10px] opacity-90 shrink-0">
                  {showSatyanaamHeader
                    ? (language === 'pb' ? 'ਚਾਲੂ' : language === 'en' ? 'ON' : 'चालू')
                    : (language === 'pb' ? 'ਬੰਦ' : language === 'en' ? 'OFF' : 'बंद')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowSahebBandagiFooter((v) => !v)}
                className={`px-2.5 py-2 rounded-lg border text-[11px] font-bold font-serif flex items-center justify-between gap-2 cursor-pointer transition ${
                  showSahebBandagiFooter
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-white/75 dark:bg-zinc-900/75 border-amber-500/30 text-amber-950 dark:text-amber-200'
                }`}
              >
                <span className="truncate">
                  {language === 'pb' ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥' : language === 'en' ? '॥ Saheb Bandagi ॥' : '॥ साहेब बंदगी साहेब ॥'}
                </span>
                <span className="text-[10px] opacity-90 shrink-0">
                  {showSahebBandagiFooter
                    ? (language === 'pb' ? 'ਚਾਲੂ' : language === 'en' ? 'ON' : 'चालू')
                    : (language === 'pb' ? 'ਬੰਦ' : language === 'en' ? 'OFF' : 'बंद')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowWatermark((v) => !v)}
                className={`px-2.5 py-2 rounded-lg border text-[11px] font-bold font-serif flex items-center justify-between gap-2 cursor-pointer transition ${
                  showWatermark
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-white/75 dark:bg-zinc-900/75 border-amber-500/30 text-amber-950 dark:text-amber-200'
                }`}
              >
                <span className="truncate">
                  {language === 'pb' ? 'ਸਾਹੇਬ ਵਰਲਡ ਮੋਹਰ' : language === 'en' ? 'Saheb World Seal' : 'साहेब वर्ल्ड सील'}
                </span>
                <span className="text-[10px] opacity-90 shrink-0">
                  {showWatermark
                    ? (language === 'pb' ? 'ਚਾਲੂ' : language === 'en' ? 'ON' : 'चालू')
                    : (language === 'pb' ? 'ਬੰਦ' : language === 'en' ? 'OFF' : 'बंद')}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Border Style Selector */}
              <div className="p-2 rounded-lg border border-amber-500/30 bg-white/75 dark:bg-zinc-900/75 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold font-serif">
                    {language === 'pb' ? 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ' : language === 'en' ? 'Border Frame' : 'स्वर्ण बॉर्डर'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBorder((v) => !v)}
                    className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                      showBorder
                        ? 'bg-[#8B2500] text-white'
                        : 'bg-stone-300 dark:bg-zinc-700 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {showBorder
                      ? (language === 'pb' ? 'ਚਾਲੂ' : language === 'en' ? 'With Border' : 'चालू')
                      : (language === 'pb' ? 'ਬੰਦ' : language === 'en' ? 'No Border' : 'बंद')}
                  </button>
                </div>
                {showBorder && (
                  <div className="flex flex-wrap gap-1">
                    {ACTIVE_BORDER_OPTIONS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBorderStyle(b.id)}
                        className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold font-serif border cursor-pointer ${
                          borderStyle === b.id
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'border-amber-500/30 text-amber-950 dark:text-amber-200'
                        }`}
                      >
                        {b.name[language]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Watermark Custom Text */}
              <div className="p-2 rounded-lg border border-amber-500/30 bg-white/75 dark:bg-zinc-900/75 space-y-1.5">
                <span className="text-[11px] font-bold font-serif block">
                  {language === 'pb' ? 'ਵਾਟਰਮਾਰਕ ਲਿਖਤ' : language === 'en' ? 'Seal Text' : 'वॉटरमार्क पाठ'}
                </span>
                <input
                  type="text"
                  disabled={!showWatermark}
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder={language === 'pb' ? 'ਸਾਹੇਬ ਵਰਲਡ • ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ' : language === 'en' ? 'Saheb World • Satguru Kabir Saheb' : 'साहेब वर्ल्ड • सतगुरु कबीर साहेब'}
                  style={{
                    backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="w-full px-2 py-1 rounded border text-[10.5px] font-serif outline-none disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          {/* Background Artwork Controls (including 8 Auto-Discovered Folders — 132 Images) */}
          <div className="p-3 rounded-xl border border-amber-500/35 bg-white/60 dark:bg-zinc-900/55 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold font-serif text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {language === 'pb'
                    ? 'ਪਿਛੋਕੜ ਚਿੱਤਰ ਅਤੇ ੮ ਪਾਵਨ ਫੋਲਡਰ'
                    : language === 'en'
                    ? 'Background Engine & 8 Sacred Folders'
                    : 'पृष्ठभूमि चित्र एवं ८ पावन फ़ोल्डर'}
                </span>
              </span>

              <div className="flex items-center gap-1">
                {(['1:1', '4:5'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                      aspectRatio === ratio
                        ? 'bg-[#8B2500] text-white border-[#8B2500]'
                        : 'border-amber-500/40 text-amber-950 dark:text-amber-200'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setBgSourceMode('contextual')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  bgSourceMode === 'contextual'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                {language === 'pb' ? '✨ ਸਾਖੀ-ਆਟੋ ਦ੍ਰਿਸ਼' : language === 'en' ? '✨ Auto Sakhi Scene' : '✨ साखी-ऑटो दृश्य'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBgSourceMode('folders');
                  if (!selectedFolderImgUrl && folderItemsInCategory[0]?.imgSrc) {
                    handleSelectFolderImage(folderItemsInCategory[0]);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  bgSourceMode === 'folders'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                {language === 'pb'
                  ? `📁 ੮ ਫੋਲਡਰ (${discoveredWallpapers.length})`
                  : language === 'en'
                  ? `📁 8 Folders (${discoveredWallpapers.length})`
                  : `📁 ८ फ़ोल्डर (${discoveredWallpapers.length})`}
              </button>
              <button
                type="button"
                onClick={() => setBgSourceMode('ai_scene')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  bgSourceMode === 'ai_scene'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                {language === 'pb' ? '🎨 ਕਲਾਤਮਕ ਥੀਮ' : language === 'en' ? '🎨 Art Themes' : '🎨 कलात्मक थीम'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBgSourceMode('gallery');
                  if (!selectedGalleryUrl && galleryImages[0]?.mediaUrl) {
                    setSelectedGalleryUrl(galleryImages[0].mediaUrl);
                  }
                }}
                disabled={galleryImages.length === 0}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer disabled:opacity-50 ${
                  bgSourceMode === 'gallery'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                {language === 'pb' ? `🖼️ ਗੈਲਰੀ (${galleryImages.length})` : language === 'en' ? `🖼️ Cloud (${galleryImages.length})` : `🖼️ गैलरी (${galleryImages.length})`}
              </button>
              <button
                type="button"
                onClick={() => bgFileInputRef.current?.click()}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer flex items-center gap-1 ${
                  bgSourceMode === 'upload'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                <Upload className="w-3 h-3" />
                <span>{language === 'pb' ? 'ਆਪਣੀ ਫ਼ੋਟੋ' : language === 'en' ? 'Upload Photo' : 'अपना चित्र चुनें'}</span>
              </button>
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleUploadBgFile}
                className="hidden"
              />
            </div>

            {bgSourceMode === 'folders' && (
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {EIGHT_SACRED_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveFolderCat(cat.id);
                        setFolderVisibleLimit(12);
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold font-serif border cursor-pointer transition ${
                        activeFolderCat === cat.id
                          ? 'bg-[#8B2500] text-white border-[#8B2500]'
                          : 'border-amber-500/35 text-amber-950 dark:text-amber-200 hover:bg-amber-500/10'
                      }`}
                    >
                      {cat.icon} {cat.title[language]}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {folderItemsInCategory.slice(0, folderVisibleLimit).map((item) => {
                    const isPicked = selectedFolderImgUrl === item.imgSrc;
                    const title = item.localizedTitles?.[language] || item.localizedTitles?.hi || item.title;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectFolderImage(item)}
                        className={`rounded-xl overflow-hidden border-2 text-left cursor-pointer transition ${
                          isPicked
                            ? 'border-amber-500 ring-2 ring-amber-400/50'
                            : 'border-amber-500/25 hover:border-amber-500/60'
                        }`}
                      >
                        <div className="aspect-square bg-stone-900/10 overflow-hidden">
                          <img src={item.imgSrc} alt={title} loading="lazy" className="w-full h-full object-cover" />
                        </div>
                        <p className="px-1.5 py-1 text-[10px] font-bold font-serif truncate bg-white/90 dark:bg-zinc-900/90">
                          {title}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {folderItemsInCategory.length > folderVisibleLimit && (
                  <button
                    type="button"
                    onClick={() => setFolderVisibleLimit((n) => n + 12)}
                    className="w-full py-1.5 rounded-lg border border-amber-500/40 text-[11px] font-bold font-serif text-[#8B2500] dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                  >
                    {language === 'pb'
                      ? `ਹੋਰ ਦਿਖਾਓ (${folderItemsInCategory.length - folderVisibleLimit} ਬਾਕੀ)`
                      : language === 'en'
                      ? `Load more (${folderItemsInCategory.length - folderVisibleLimit} remaining)`
                      : `और दिखाएँ (${folderItemsInCategory.length - folderVisibleLimit} शेष)`}
                  </button>
                )}
              </div>
            )}

            {bgSourceMode === 'contextual' && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[10.5px] font-bold font-serif text-emerald-800 dark:text-emerald-300">
                  ✨ {CONTEXTUAL_SCENES[activeContextualSceneId].name[language]}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setContextualSelection('auto')}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold font-serif border transition cursor-pointer ${
                      contextualSelection === 'auto'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                    }`}
                  >
                    ✨ {language === 'pb' ? 'ਆਟੋ' : language === 'en' ? 'Auto' : 'ऑटो'}
                  </button>
                  {(Object.keys(CONTEXTUAL_SCENES) as ContextualSceneId[]).map((sceneKey) => (
                    <button
                      key={sceneKey}
                      type="button"
                      onClick={() => setContextualSelection(sceneKey)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold font-serif border transition cursor-pointer ${
                        contextualSelection === sceneKey
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'border-amber-500/30 hover:bg-amber-500/15 text-amber-950 dark:text-amber-200'
                      }`}
                    >
                      {CONTEXTUAL_SCENES[sceneKey].name[language]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {bgSourceMode === 'ai_scene' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ATMOSPHERIC_SCENES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() =>
                      setVisualScene({
                        sceneId: sc.id,
                        moodLabel: sc.label.en,
                        palette: DEFAULT_SCENE_PALETTES[sc.id],
                      })
                    }
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold font-serif border transition cursor-pointer ${
                      visualScene.sceneId === sc.id
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'border-amber-500/30 hover:bg-amber-500/15 text-amber-950 dark:text-amber-200'
                    }`}
                  >
                    {sc.label[language]}
                  </button>
                ))}
              </div>
            )}

            {bgSourceMode === 'gallery' && galleryImages.length > 0 && (
              <div className="flex gap-2 overflow-x-auto py-1">
                {galleryImages.slice(0, 14).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGalleryUrl(g.mediaUrl)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      selectedGalleryUrl === g.mediaUrl
                        ? 'border-amber-500 ring-2 ring-amber-400/50'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    title={g.title}
                  >
                    <OfflineMediaImage
                      src={g.mediaUrl}
                      fallbackSrc="/images/satguru/Charoyug_01.webp"
                      alt={g.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Active Language Title + Commentary Editor + Optional AI refinement */}
 <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-2.5">
 <div className="flex items-center justify-between gap-2 flex-wrap">
 <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200">
                {language === 'pb'
                  ? 'ਭਾਵਾਰਥ / ਟਿੱਪਣੀ (ਪੰਜਾਬੀ: ਸਤਗੁਰੂ, ਸਤਯਨਾਮ, ਸਾਹੇਬ)'
                  : language === 'en'
                  ? 'Commentary / Meaning (Satguru, Satyanaam, Saheb)'
                  : 'अर्थ / भावार्थ (शुद्ध वर्तनी: सतगुरु, सत्यनाम, साहेब)'}
 </span>
 <button
                type="button"
                id="sakhi-card-ai-generate-btn"
                disabled={isGeneratingAi || !sakhiInput.trim()}
                onClick={handleAutoGenerateAi}
                className="px-2.5 py-1 rounded-lg bg-[#8B2500] hover:opacity-90 text-white text-[10.5px] font-bold font-serif flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAi ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
 <span>{isGeneratingAi ? 'तैयार हो रहा है...' : 'AI भावार्थ भरें (वैकल्पिक)'}</span>
 </button>
 </div>

 <input
              type="text"
              value={titles[language]}
              onChange={(e) =>
                setTitles((prev) => ({
                  ...prev,
                  [language]: e.target.value,
                }))
              }
              onBlur={() =>
                setTitles((prev) => ({
                  ...prev,
                  [language]: purifyCommentaryText(prev[language], language),
                }))
              }
              placeholder={
                language === 'pb' ? 'ਕਾਰਡ ਦਾ ਸਿਰਲੇਖ...' : language === 'en' ? 'Card Title...' : 'कार्ड का शीर्षक...'
              }
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full px-3 py-1.5 rounded-xl border text-xs font-bold font-serif outline-none"
            />

 <textarea
              rows={2}
              value={commentaries[language]}
              onChange={(e) =>
                setCommentaries((prev) => ({
                  ...prev,
                  [language]: e.target.value,
                }))
              }
              onBlur={() =>
                setCommentaries((prev) => ({
                  ...prev,
                  [language]: purifyCommentaryText(prev[language], language),
                }))
              }
              placeholder={
                language === 'pb'
                  ? 'ਇਸ ਸਾਖੀ ਦਾ ਭਾਵਾਰਥ...'
                  : language === 'en'
                  ? 'Brief spiritual commentary...'
                  : 'इस साखी का सरल आध्यात्मिक भावार्थ...'
              }
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full p-2.5 rounded-xl border text-xs font-serif leading-relaxed outline-none resize-y"
            />
 </div>
 </div>

        {/* Right Column: Live Crisp Card Preview + Export / Firebase Live Buttons */}
 <div className="lg:col-span-5 space-y-3">
 <div className="p-2.5 rounded-2xl border border-amber-500/40 bg-stone-950/90 flex flex-col items-center gap-2">
 <canvas
              ref={canvasRef}
              className="w-full max-w-[340px] h-auto rounded-xl shadow-lg"
            />
 <span className="text-[10px] font-bold font-serif text-amber-200/90 text-center">
              {showBorder ? '✓ बॉर्डर सहित' : '✕ बिना बॉर्डर'} •{' '}
              {showWatermark ? '✓ वॉटरमार्क सहित' : '✕ बिना वॉटरमार्क'} • {aspectRatio}
 </span>
 </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                id="sakhi-card-download-btn"
                onClick={handleDownloadPng}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'pb'
                    ? 'ਐੱਚ.ਡੀ. ਕਾਰਡ ਡਾਊਨਲੋਡ ਕਰੋ'
                    : language === 'en'
                    ? 'Download HD Sakhi Card'
                    : 'एचडी कार्ड डाउनलोड करें'}
                </span>
              </button>

              <button
                type="button"
                id="sakhi-art-download-btn"
                onClick={handleDownloadPureArtworkPng}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl border-2 border-amber-600/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-950 dark:text-amber-200 text-xs font-bold font-serif flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'pb'
                    ? 'ਕੇਵਲ ਸਾਖੀ ਪਿਛੋਕੜ ਚਿੱਤਰ ਡਾਊਨਲੋਡ'
                    : language === 'en'
                    ? 'Download Pure Background Art'
                    : 'केवल साखी पृष्ठभूमि चित्र डाउनलोड करें'}
                </span>
              </button>

              <button
                type="button"
                id="sakhi-card-publish-firebase-btn"
                disabled={isPublishing || !sakhiInput.trim()}
                onClick={handlePublishToFirebase}
                className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-55"
              >
                <Flame className="w-4 h-4 shrink-0" />
                <span>
                  {isPublishing
                    ? language === 'pb'
                      ? 'ਗੈਲਰੀ ਵਿੱਚ ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...'
                      : language === 'en'
                      ? 'Publishing to Sacred Gallery...'
                      : 'पावन गैलरी में लाइव हो रहा है...'
                    : language === 'pb'
                    ? 'ਪਾਵਨ ਗੈਲਰੀ ਵਿੱਚ ਲਾਈਵ ਕਰੋ'
                    : language === 'en'
                    ? 'Publish Live to Sacred Gallery'
                    : 'पावन गैलरी में लाइव करें'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
};
