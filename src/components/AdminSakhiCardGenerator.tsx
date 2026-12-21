import React, { useState, useEffect, useRef, useCallback } from 'react';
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
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { applySacredFraming, SACRED_FRAME_TOKENS, stripSacredFraming } from '../utils/textSanitizer';
import { purifyCommentaryText } from '../utils/sahebDataStore';
import {
  DEFAULT_SCENE_PALETTES,
  exportSakhiCardForFirebase,
  renderSakhiCardToCanvas,
  SakhiVisualScene,
  SakhiVisualSceneId,
} from '../utils/sakhiCardRenderer';
import {
  publishAdminSacredMedia,
  SacredMediaItem,
  subscribeToSacredMedia,
} from '../services/sacredMediaService';
import { OfflineMediaImage } from './OfflineMediaImage';
import { resolveOfflineMediaUrl } from '../services/offlineMediaStore';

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
      hi: 'माटी कहे कुम्हार से',
      pb: 'ਮਾਟੀ ਕਹੇ ਕੁਮ੍ਹਾਰ ਸੇ',
      en: 'Mati Kahe Kumhar Se',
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

const SCENE_OPTIONS: Array<{ id: SakhiVisualSceneId; label: Record<Language, string> }> = [
  { id: 'forest_deer', label: { hi: '🦌 कस्तूरी वन व मृग', pb: '🦌 ਕਸਤੂਰੀ ਜੰਗਲ ਤੇ ਮ੍ਰਿਗ', en: '🦌 Forest & Deer' } },
  { id: 'guru_radiance', label: { hi: '✨ सतगुरु दिव्य आभा', pb: '✨ ਸਤਗੁਰੂ ਦਿਵਯ ਆਭਾ', en: '✨ Satguru Radiance' } },
  { id: 'lotus_dawn', label: { hi: '🪷 पावन कमल सरोवर', pb: '🪷 ਪਾਵਨ ਕਮਲ ਸਰੋਵਰ', en: '🪷 Sacred Lotus Pond' } },
  { id: 'diya_sanctum', label: { hi: '🪔 ज्योति दीपक संध्या', pb: '🪔 ਜੋਤੀ ਦੀਵਾ ਸੰਧਿਆ', en: '🪔 Glowing Diya' } },
  { id: 'ocean_drop', label: { hi: '🌊 सागर एवं बूँद', pb: '🌊 ਸਾਗਰ ਤੇ ਬੂੰਦ', en: '🌊 Ocean Horizon' } },
  { id: 'loom_kashi', label: { hi: '🧵 काशी करघा प्रकाश', pb: '🧵 ਕਾਸ਼ੀ ਕਰਘਾ ਪ੍ਰਕਾਸ਼', en: '🧵 Golden Loom' } },
  { id: 'mountain_sunrise', label: { hi: '🌅 अरुणोदय प्रभात', pb: '🌅 ਅਰੁਣੋਦਯ ਪ੍ਰਭਾਤ', en: '🌅 Dawn Sunrise' } },
];

export const AdminSakhiCardGenerator: React.FC<AdminSakhiCardGeneratorProps> = ({
  language,
  onLanguageChange,
  onPublished,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  const [sakhiInput, setSakhiInput] = useState<string>(PRESET_SAKHIS[0].sakhi);
  const [titles, setTitles] = useState<Record<Language, string>>(PRESET_SAKHIS[0].title);
  const [commentaries, setCommentaries] = useState<Record<Language, string>>(PRESET_SAKHIS[0].commentary);
  const [visualScene, setVisualScene] = useState<SakhiVisualScene>({
    sceneId: PRESET_SAKHIS[0].sceneId,
    moodLabel: 'Misty Emerald Forest & Spotted Deer at Dawn',
    palette: DEFAULT_SCENE_PALETTES.forest_deer,
  });

  const [aspectRatio, setAspectRatio] = useState<'4:5' | '1:1'>('4:5');
  const [bgSourceMode, setBgSourceMode] = useState<'ai_scene' | 'gallery' | 'upload'>('ai_scene');
  const [galleryImages, setGalleryImages] = useState<SacredMediaItem[]>([]);
  const [selectedGalleryUrl, setSelectedGalleryUrl] = useState<string>('');
  const [uploadedBgUrl, setUploadedBgUrl] = useState<string>('');
  const [loadedBgImg, setLoadedBgImg] = useState<HTMLImageElement | null>(null);

  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const unsub = subscribeToSacredMedia((items) => {
      setGalleryImages(items.filter((it) => it.mediaType === 'image' && it.mediaUrl));
    });
    return () => unsub();
  }, []);

  // Load selected Gallery or Custom Upload image safely for Canvas composition
  useEffect(() => {
    const targetUrl =
      bgSourceMode === 'gallery'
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
  }, [bgSourceMode, selectedGalleryUrl, uploadedBgUrl]);

  // Re-render card canvas whenever language, Sakhi, commentary, scene, or bg image updates
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderSakhiCardToCanvas(canvas, {
      sakhiText: sakhiInput,
      commentaryText: commentaries[language] || '',
      language,
      visualScene,
      customBgImage: bgSourceMode === 'ai_scene' ? null : loadedBgImg,
      aspectRatio,
    });
  }, [sakhiInput, commentaries, language, visualScene, bgSourceMode, loadedBgImg, aspectRatio]);

  useEffect(() => {
    redrawCanvas();
    if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
      (document as any).fonts.ready.then(() => redrawCanvas()).catch(() => {});
    }
  }, [redrawCanvas]);

  const handleSelectPreset = (preset: (typeof PRESET_SAKHIS)[number]) => {
    setSakhiInput(preset.sakhi);
    setTitles(preset.title);
    setCommentaries(preset.commentary);
    setVisualScene({
      sceneId: preset.sceneId,
      moodLabel: preset.label.en,
      palette: DEFAULT_SCENE_PALETTES[preset.sceneId],
    });
    setBgSourceMode('ai_scene');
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
        text: err?.message || 'AI सेवा से जुड़ने में त्रुटि हुई।',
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

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    redrawCanvas();
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saheb-sakhi-card-${language}-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      'image/png',
      1.0
    );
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
      const pbDesc = purifyCommentaryText(
        `${commentaries.pb || hiDesc}`.trim(),
        'pb'
      );
      const enDesc = purifyCommentaryText(
        `${commentaries.en || hiDesc}`.trim(),
        'en'
      );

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
                ? '🪄 ਆਟੋ ਸਾਖੀ ਕਾਰਡ ਮੇਕਰ (Auto Sakhi Card Generator)'
                : language === 'en'
                ? '🪄 Auto Sakhi Card Generator'
                : '🪄 साखी कार्ड मेकर (Auto Sakhi Card Generator)'}
            </span>
          </h3>
          <p className="text-[11px] font-serif opacity-80" style={{ color: theme.textSecondary }}>
            {language === 'pb'
              ? 'ਮੂਲ ਸਾਖੀ ਨੂੰ ਬਦਲੇ ਬਿਨਾਂ ਤਿੰਨ-ਭਾਸ਼ਾਈ ਭਾਵਾਰਥ, ਸ਼ੁੱਧ ਫ਼ਰੇਮ ਅਤੇ AI ਦ੍ਰਿਸ਼ ਸਹਿਤ ਕਾਰਡ ਬਣਾਓ।'
              : language === 'en'
              ? 'Generate multilingual commentary with strict spelling, single sacred framing, and text-free artwork.'
              : 'मूल साखी को बिना बदले त्रिभाषी शुद्ध भावार्थ, एकल पावन फ़्रेम और संदर्भित दृश्य के साथ साखी कार्ड बनाएं।'}
          </p>
        </div>

        {/* Segmented Language Switcher inside Card Studio */}
        {onLanguageChange && (
          <div className="flex items-center gap-1 p-1 rounded-xl border border-amber-500/40 bg-amber-500/10">
            {([
              { id: 'hi', label: 'हिंदी (HI)' },
              { id: 'pb', label: 'ਪੰਜਾਬੀ (PA)' },
              { id: 'en', label: 'English (EN)' },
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
          {/* Quick Presets */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold font-serif opacity-80 block">
              {language === 'pb' ? 'ਤੁਰੰਤ ਨਮੂਨਾ ਚੁਣੋ:' : language === 'en' ? 'Quick Sakhi Presets:' : 'त्वरित प्रसिद्ध साखी चुनें:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_SAKHIS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-[11px] font-bold font-serif text-amber-950 dark:text-amber-200 transition cursor-pointer"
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
              rows={4}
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

          {/* AI Generate Trigger */}
          <button
            type="button"
            id="sakhi-card-ai-generate-btn"
            disabled={isGeneratingAi || !sakhiInput.trim()}
            onClick={handleAutoGenerateAi}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B2500] to-amber-700 hover:opacity-95 text-white text-xs sm:text-sm font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
          >
            {isGeneratingAi ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>
              {isGeneratingAi
                ? language === 'pb'
                  ? 'AI ਤਿੰਨ-ਭਾਸ਼ਾਈ ਭਾਵਾਰਥ ਤੇ ਦ੍ਰਿਸ਼ ਬਣਾ ਰਿਹਾ ਹੈ...'
                  : language === 'en'
                  ? 'Generating Multilingual Meaning & Artwork...'
                  : 'AI भावार्थ एवं दिव्य दृश्य तैयार कर रहा है...'
                : language === 'pb'
                ? '✨ AI ਨਾਲ ਭਾਵਾਰਥ ਅਤੇ ਪਾਵਨ ਬੈਕਗ੍ਰਾਊਂਡ ਬਣਾਓ'
                : language === 'en'
                ? '✨ Auto-Generate Meaning & Context Artwork (AI)'
                : '✨ AI से शुद्ध भावार्थ व दिव्य बैकग्राउंड बनाएं'}
            </span>
          </button>

          {/* Active Language Title + Commentary Editor (Strict Spelling Enforced ONLY here) */}
          <div className="p-3 rounded-xl border border-amber-500/35 bg-amber-500/5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-200">
                {language === 'pb'
                  ? 'ਭਾਵਾਰਥ / ਟਿੱਪਣੀ (ਪੰਜਾਬੀ: ਸਤਗੁਰੂ, ਸਤਯਨਾਮ, ਸਾਹੇਬ)'
                  : language === 'en'
                  ? 'Commentary / Meaning (Satguru, Satyanaam, Saheb)'
                  : 'अर्थ / भावार्थ (शुद्ध वर्तनी: सतगुरु, सत्यनाम, साहेब)'}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-900 dark:text-amber-200">
                {language.toUpperCase()}
              </span>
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
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold font-serif outline-none"
            />

            <textarea
              rows={3}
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

          {/* Background Artwork Controls */}
          <div className="p-3 rounded-xl border border-amber-500/35 bg-white/60 dark:bg-zinc-900/55 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold font-serif text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {language === 'pb'
                    ? 'ਪਿੱਠਭੂਮੀ ਚਿੱਤਰ (ਬਿਨਾਂ ਕਿਸੇ ਟੈਕਸਟ ਦੇ)'
                    : language === 'en'
                    ? 'Background Artwork (Zero Embedded Text)'
                    : 'पृष्ठभूमि चित्र (टेक्स्ट-मुक्त कलाकृति)'}
                </span>
              </span>

              <div className="flex items-center gap-1">
                {(['4:5', '1:1'] as const).map((ratio) => (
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
                onClick={() => setBgSourceMode('ai_scene')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  bgSourceMode === 'ai_scene'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                🎨 AI संदर्भित दृश्य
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
                🖼️ गैलरी चित्र ({galleryImages.length})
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
                <span>अपना चित्र चुनें</span>
              </button>
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleUploadBgFile}
                className="hidden"
              />
            </div>

            {bgSourceMode === 'ai_scene' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SCENE_OPTIONS.map((sc) => (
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
                      fallbackSrc="/images/Charoyug_01.webp"
                      alt={g.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Crisp Card Preview + Export / Firebase Live Buttons */}
        <div className="lg:col-span-5 space-y-3">
          <div className="p-2.5 rounded-2xl border border-amber-500/40 bg-stone-950/90 flex flex-col items-center">
            <canvas
              ref={canvasRef}
              className="w-full max-w-[340px] h-auto rounded-xl shadow-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            <button
              type="button"
              id="sakhi-card-download-btn"
              onClick={handleDownloadPng}
              className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {language === 'pb'
                  ? '⬇️ ਡਾਊਨਲੋਡ ਕਰੋ (Download PNG)'
                  : language === 'en'
                  ? '⬇️ Download Card (PNG)'
                  : '⬇️ डाउनलोड करें (Download PNG)'}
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
                    ? 'Publishing to Firebase Gallery...'
                    : 'Firebase गैलरी में लाइव हो रहा है...'
                  : language === 'pb'
                  ? '🔥 ਐਪ ਗੈਲਰੀ (Firebase) ਵਿੱਚ ਲਾਈਵ ਕਰੋ'
                  : language === 'en'
                  ? '🔥 Publish Live to App Gallery (Firebase)'
                  : '🔥 ऐप गैलरी (Firebase) में लाइव करें'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
