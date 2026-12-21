import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Volume2, 
  VolumeX,
  Flower2, 
  ShieldCheck,
  Upload,
  RotateCcw,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  Copy,
  Check,
  Image as ImageIcon,
  Trash2,
  Share2,
  FileText,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { MasterTopbarPortal } from './MasterFeatureCardLayout';
import { Language, Sakhi } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  DarshanObjectFit,
  DarshanPortraitState,
  ensureDarshanPortraitHydratedFromIdb,
  getCustomDarshanState,
  publishAdminDarshanPortrait,
  resetAdminDarshanPortrait,
  subscribeToCustomPortraitState,
  updateAdminDarshanObjectFit,
} from '../services/customPortraitStore';
import { isAdminAuthenticated } from '../services/adminAuth';
import {
  SacredMediaItem,
  subscribeToSacredMedia,
  publishAdminSacredMedia,
  deleteAdminSacredMedia,
  isObsoleteSacredMediaItem,
} from '../services/sacredMediaService';
import { OfflineMediaImage } from './OfflineMediaImage';
import { mapCloudinaryToLocalAsset } from '../services/offlineMediaStore';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_ADMIN_OVERRIDES_STORAGE_KEY,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
  SlotMediaImageItem,
  getSlotMediaImages,
} from '../utils/sahebDataStore';
import { speechReciter } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import {
  SATYANAAM_SACRED_DOHAS,
  SatyanaamSacredDoha,
  SHLOKA_DHYANAM_TEXT,
  Slot14FocusSection,
  getSatyanaamCombinedDohasText,
} from '../data/satyanaamDohas';
import { QuoteCardModal } from './QuoteCardModal';
import { buildStandardShareText } from '../services/shareTemplate';

const VINTI_TEXT: Record<Language, string> = {
  hi: `सत्य कबीर गुरु बालापीर, लड़के बच्चे होय फकीर।
सूखी नदी बहावे नीर, भूखे को खिलावे खीर ॥
नंगे को पहिरावे चीर, इतना बांटे सत्य कबीर ।
सत्य कबीर का बालका, पानी पीवे पताल का ॥
निशाना मारे काल को, भजो सत्यनाम को ।
पावो सुखधाम को, मेटो जम जाल को ।।`,
  pb: `ਸਤਯ ਕਬੀਰ ਗੁਰੂ ਬਾਲਾਪੀਰ, ਲੜਕੇ ਬੱਚੇ ਹੋਇ ਫ਼ਕੀਰ।
ਸੁੱਕੀ ਨਦੀ ਬਹਾਵੇ ਨੀਰ, ਭੁੱਖੇ ਕੋ ਖਿਲਾਵੇ ਖੀਰ ॥
ਨੰਗੇ ਕੋ ਪਹਿਰਾਵੇ ਚੀਰ, ਇਤਨਾ ਬਾਂਟੇ ਸਤਯ ਕਬੀਰ ।
ਸਤਯ ਕਬੀਰ ਕਾ ਬਾਲਕਾ, ਪਾਣੀ ਪੀਵੇ ਪਤਾਲ ਕਾ ॥
ਨਿਸ਼ਾਨਾ ਮਾਰੇ ਕਾਲ ਕੋ, ਭਜੋ ਸਤਯਨਾਮ ਕੋ ।
ਪਾਵੋ ਸੁਖਧਾਮ ਕੋ, ਮੇਟੋ ਜਮ ਜਾਲ ਕੋ ॥`,
  en: `Satya Kabir Guru Balapeer, ladke bachche hoye fakeer.
Sookhi nadi bahaave neer, bhookhe ko khilaave kheer ||
Nange ko pahiraave cheer, itnaa baante Satya Kabir.
Satya Kabir kaa baalkaa, paani peeve pataal kaa ||
Nishaanaa maare Kaal ko, bhajo Satyanaam ko.
Paavo sukhdhaam ko, meto Jam jaal ko ||`,
};

interface DivineDarshanModuleProps {
  language: Language;
  onClose: () => void;
  onOpenBlessing?: (title?: string, message?: string) => void;
  onOpenSettings?: () => void;
  focusSection?: Slot14FocusSection | null;
  focusTriggerKey?: number;
}

export const DivineDarshanModule: React.FC<DivineDarshanModuleProps> = ({
  language: propLanguage,
  onClose,
  onOpenBlessing,
  focusSection,
  focusTriggerKey,
}) => {
  const { theme } = useAppTheme();
  const { language: contextLanguage, setLanguage } = useLanguage();
  const language: Language = contextLanguage || propLanguage || 'hi';

  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminAuthenticated());
  const [flowerCount, setFlowerCount] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('sahebworld_darshan_flowers') || '0', 10);
    } catch {
      return 0;
    }
  });

  const [fallingPetals, setFallingPetals] = useState<Array<{ id: number; left: number; delay: number; duration: number }>>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [portraitState, setPortraitState] = useState<DarshanPortraitState>(() => getCustomDarshanState());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Shloka Dhyanam, Vinti & Satyanaam Dohas Visibility + Deep Meaning Toggles
  const [showSatyanaamDohas, setShowSatyanaamDohas] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_slot14_satyanaam_dohas_open');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sahebworld_slot14_satyanaam_dohas_open', JSON.stringify(showSatyanaamDohas));
    } catch {
      // ignore
    }
  }, [showSatyanaamDohas]);
  const [showSatyanaamBhavarth, setShowSatyanaamBhavarth] = useState<boolean>(true);
  const [showDhyanShloka, setShowDhyanShloka] = useState<boolean>(true);
  const [showDhyanMeaning, setShowDhyanMeaning] = useState<boolean>(false);
  const [showVinti, setShowVinti] = useState<boolean>(true);
  const [showVintiMeaning, setShowVintiMeaning] = useState<boolean>(false);
  const [speakingSection, setSpeakingSection] = useState<string | null>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [highlightedSection, setHighlightedSection] = useState<Slot14FocusSection | null>(null);
  const satyanaamDohasRef = useRef<HTMLDivElement>(null);
  const shlokaDhyanamRef = useRef<HTMLDivElement>(null);
  const [shareModalTarget, setShareModalTarget] = useState<{
    doha: SatyanaamSacredDoha;
    index: number;
    tab: 'image' | 'text';
  } | null>(null);

  // Admin-Published Sacred Darshan Gallery Images & Slot #14 Offline Media Images
  const [galleryImages, setGalleryImages] = useState<SacredMediaItem[]>([]);
  const [brokenGalleryIds, setBrokenGalleryIds] = useState<Record<string, boolean>>({});
  const [isUploadingGallery, setIsUploadingGallery] = useState<boolean>(false);
  const [slot14Images, setSlot14Images] = useState<SlotMediaImageItem[]>(() =>
    getSlotMediaImages(14)
  );
  const [activeDarshanSlideIdx, setActiveDarshanSlideIdx] = useState<number>(0);
  const [brokenSlotImageIds, setBrokenSlotImageIds] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!focusSection) return;
    if (focusSection === 'satyanaam-dohas') {
      setShowSatyanaamDohas(true);
    } else if (focusSection === 'shloka-dhyanam') {
      setShowDhyanShloka(true);
      setShowDhyanMeaning(true);
    }
    setHighlightedSection(focusSection);

    const scrollToTarget = () => {
      const targetEl =
        focusSection === 'satyanaam-dohas'
          ? satyanaamDohasRef.current
          : shlokaDhyanamRef.current;
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const scrollTimer = window.setTimeout(scrollToTarget, 240);
    const settleTimer = window.setTimeout(scrollToTarget, 480);

    const clearHighlightTimer = window.setTimeout(() => {
      setHighlightedSection(null);
    }, 3000);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(settleTimer);
      window.clearTimeout(clearHighlightTimer);
    };
  }, [focusSection, focusTriggerKey]);

  useEffect(() => {
    let disposed = false;

    const refreshSlot14Images = () => {
      if (!disposed) {
        const nextImages = getSlotMediaImages(14);
        setSlot14Images((prev) => {
          if (nextImages.length > prev.length && prev.length > 0) {
            setActiveDarshanSlideIdx(nextImages.length - 1);
          } else if (nextImages.length > 0) {
            setActiveDarshanSlideIdx((cur) => Math.min(cur, nextImages.length - 1));
          } else {
            setActiveDarshanSlideIdx(0);
          }
          return nextImages;
        });
        setBrokenSlotImageIds({});
      }
    };

    const hydrateFromIdbFirst = () => {
      ensureDarshanPortraitHydratedFromIdb()
        .then((idbState) => {
          if (!disposed) {
            setPortraitState(idbState);
          }
        })
        .catch(() => {});
      refreshSlot14Images();
    };

    // Always check IndexedDB FIRST on mount
    hydrateFromIdbFirst();

    const handleAuthChange = () => {
      setIsAdmin(isAdminAuthenticated());
    };
    const handleSahebDataUpdated = () => {
      hydrateFromIdbFirst();
    };
    const handleStorageChange = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key.includes('darshan') ||
        e.key === 'saheb_slot14_has_custom_img' ||
        e.key === SAHEB_ADMIN_OVERRIDES_STORAGE_KEY ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        hydrateFromIdbFirst();
      }
    };

    window.addEventListener('sahebworld:admin-auth-change', handleAuthChange);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleSahebDataUpdated);
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSahebDataUpdated);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSahebDataUpdated);
    window.addEventListener('storage', handleStorageChange);

    const unsubscribe = subscribeToCustomPortraitState((next) => {
      if (!disposed) {
        setPortraitState(next);
        setBrokenSlotImageIds((prev) => {
          const copy = { ...prev };
          delete copy.__local_portrait__;
          return copy;
        });
      }
    });
    const unsubscribeMedia = subscribeToSacredMedia((items) => {
      if (!disposed) {
        setGalleryImages(
          items.filter((it) => it.mediaType === 'image' && !isObsoleteSacredMediaItem(it))
        );
      }
    });
    return () => {
      disposed = true;
      window.removeEventListener('sahebworld:admin-auth-change', handleAuthChange);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleSahebDataUpdated);
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSahebDataUpdated);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSahebDataUpdated);
      window.removeEventListener('storage', handleStorageChange);
      unsubscribe();
      unsubscribeMedia();
      speechReciter.stop();
    };
  }, []);

  useEffect(() => {
    speechReciter.stop();
    setSpeakingSection(null);
  }, [language]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : prev + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex !== null]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) {
      showToast(
        language === 'pb'
          ? 'ਕੇਵਲ ਐਡਮਿਨ ਪਾਵਨ ਸਰੂਪ ਬਦਲ ਸਕਦੇ ਹਨ।'
          : language === 'en'
          ? 'Only Admin can change the portrait.'
          : 'केवल एडमिन पावन स्वरूप बदल सकते हैं।'
      );
      return;
    }
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await publishAdminDarshanPortrait(file, portraitState.objectFit);
      if (res.syncedToCloud) {
        showToast(
          language === 'pb'
            ? '✓ ਪਾਵਨ ਸਰੂਪ ਸਫਲਤਾਪੂਰਵਕ ਸੁਰੱਖਿਅਤ ਤੇ ਗਲੋਬਲ ਸਿੰਕ ਹੋ ਗਿਆ'
            : language === 'en'
            ? '✓ Sacred portrait saved permanently & synced'
            : '✓ पावन स्वरूप स्थायी रूप से सहेजा गया व वैश्विक सिंक हो गया'
        );
      } else if (res.savedLocally) {
        showToast(
          language === 'pb'
            ? '✓ ਪਾਵਨ ਸਰੂਪ IndexedDB ਵਿੱਚ ਸਥਾਈ ਤੌਰ ਤੇ ਸੁਰੱਖਿਅਤ ਹੋ ਗਿਆ'
            : language === 'en'
            ? '✓ Sacred portrait saved permanently in IndexedDB'
            : '✓ पावन स्वरूप स्थायी रूप से IndexedDB में सहेजा गया'
        );
      } else {
        showToast(
          res.error ||
            (language === 'pb' ? '✓ ਪਾਵਨ ਸਰੂਪ ਡਿਵਾਈਸ ਤੇ ਸੁਰੱਖਿਅਤ ਹੋ ਗਿਆ' : language === 'en' ? '✓ Portrait saved' : '✓ पावन स्वरूप सफलतापूर्वक सहेजा गया')
        );
      }
    } catch (err: any) {
      showToast(
        err?.message ||
          (language === 'pb'
            ? 'ਚਿੱਤਰ ਪ੍ਰਕਿਰਿਆ ਵਿੱਚ ਗਲਤੀ, ਕਿਰਪਾ ਕਰਕੇ ਛੋਟੀ ਫਾਈਲ ਚੁਣੋ।'
            : language === 'en'
            ? 'Unable to process image file.'
            : 'छवि संसाधित करने में त्रुटि, कृपया पुनः प्रयास करें।')
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleObjectFit = async (fit: DarshanObjectFit) => {
    if (!isAdmin) return;
    await updateAdminDarshanObjectFit(fit);
    showToast(
      fit === 'contain'
        ? language === 'hi'
          ? '✓ पूर्ण चित्र फ़िट (बिना कटे) लागू'
          : '✓ Full portrait fit (uncropped)'
        : language === 'hi'
        ? '✓ फ़्रेम भरें (Cover) लागू'
        : '✓ Frame fill (Cover) applied'
    );
  };

  const handleResetImage = async () => {
    if (!isAdmin) return;
    await resetAdminDarshanPortrait();
    showToast(
      language === 'pb'
        ? 'ਮੂਲ ਸਥਾਨ ਰੀਸੈੱਟ ਹੋ ਗਿਆ'
        : language === 'en'
        ? 'Reset to sacred emblem'
        : 'पावन ध्यान प्रतीक पर रीसेट किया गया'
    );
  };

  const handleOfferFlowers = () => {
    sacredHaptics.mediumTap();
    const newCount = flowerCount + 1;
    setFlowerCount(newCount);
    try {
      localStorage.setItem('sahebworld_darshan_flowers', newCount.toString());
    } catch {}

    const newPetals = Array.from({ length: 18 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 90 + 5,
      delay: Math.random() * 0.4,
      duration: 2.5 + Math.random() * 1.5,
    }));
    setFallingPetals(newPetals);
    setTimeout(() => setFallingPetals([]), 4500);

    if (onOpenBlessing) {
      onOpenBlessing(
        language === 'pb'
          ? 'ਫੁੱਲ ਅਰਪਣ ਤੇ ਸਤਗੁਰੂ ਪਾਵਨ ਅਸੀਸ'
          : language === 'en'
          ? 'Offer Flowers & Satguru Sacred Blessing'
          : 'पुष्प अर्पण एवं सतगुरु पावन आशीष',
        language === 'pb'
          ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਚਰਨਾਂ ਵਿੱਚ ਕੋਟਿ-ਕੋਟਿ ਪ੍ਰਣਾਮ।'
          : language === 'en'
          ? 'Infinite salutations at the sacred feet of Satguru Kabir Saheb.'
          : 'सतगुरु कबीर साहेब के पावन चरणों में कोटि-कोटि वंदना।'
      );
    }
  };

  const handlePranamChant = () => {
    sacredHaptics.lightTap();
    const textToSpeak =
      language === 'pb'
        ? 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਕੀ ਜੈ।'
        : language === 'en'
        ? 'Saheb Bandgi Saheb. Victory to Bandichhor Satguru Kabir Saheb.'
        : 'साहेब बंदगी साहेब। बंदीछोड़ सतगुरु कबीर साहेब की जय।';
    speechReciter.speak(textToSpeak, language);
  };

  const handleToggleRecite = (section: string, text: string) => {
    sacredHaptics.lightTap();
    if (speakingSection === section) {
      speechReciter.stop();
      setSpeakingSection(null);
      return;
    }
    setSpeakingSection(section);
    speechReciter.speak(
      text,
      language,
      () => setSpeakingSection(null),
      () => setSpeakingSection(null)
    );
  };

  const handleCopySacredText = async (section: string, title: string, text: string) => {
    sacredHaptics.lightTap();
    const opening =
      language === 'pb' ? '।। ਸਤਯਨਾਮ ।।' : language === 'en' ? '|| Satyanaam ||' : '।। सत्यनाम ।।';
    const closing =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb ||'
        : '।। साहेब बंदगी साहेब ।।';
    const formatted = `${opening}\n\n${title}\n\n${text}\n\n${closing}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedSection(section);
      sacredHaptics.successVibration();
      setTimeout(() => setCopiedSection(null), 2200);
    } catch {
      showToast(
        language === 'pb'
          ? 'ਕਾਪੀ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਹੋਈ'
          : language === 'en'
          ? 'Unable to copy text'
          : 'कॉपी करने में त्रुटि हुई'
      );
    }
  };

  const handleShareAllSatyanaamDohasText = async () => {
    sacredHaptics.lightTap();
    const combined = getSatyanaamCombinedDohasText(language, true);
    const fullText = buildStandardShareText({
      text: combined,
      language,
      source:
        language === 'pb'
          ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ ਪਾਵਨ ਦੋਹੇ'
          : language === 'en'
          ? 'Sacred Satyanaam Mahima Dohas'
          : 'सत्यनाम महिमा पावन दोहे',
    });

    if (navigator.share) {
      try {
        await navigator.share({
          title:
            language === 'pb'
              ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ ਪਾਵਨ ਦੋਹੇ'
              : language === 'en'
              ? 'Sacred Satyanaam Mahima Dohas'
              : 'सत्यनाम महिमा पावन दोहे',
          text: fullText,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(fullText);
      sacredHaptics.successVibration();
      showToast(
        language === 'pb'
          ? '✓ ਸਤਯਨਾਮ ਮਹਿਮਾ ਦੋਹੇ ਟੈਕਸਟ ਕਾਪੀ ਹੋਇਆ!'
          : language === 'en'
          ? '✓ Satyanaam Mahima Dohas copied to share!'
          : '✓ सत्यनाम महिमा दोहे व भावार्थ शेयर हेतु कॉपी हुए!'
      );
    } catch {
      showToast(
        language === 'pb'
          ? 'ਕਾਪੀ ਕਰਨ ਵਿੱਚ ਗਲਤੀ ਹੋਈ'
          : language === 'en'
          ? 'Unable to share text'
          : 'शेयर करने में त्रुटि हुई'
      );
    }
  };

  const buildSakhiForDoha = (doha: SatyanaamSacredDoha, index: number): Sakhi => ({
    id: doha.id,
    number: index + 1,
    grantha: 'Sakhi Sangrah',
    category: 'naam-mahima',
    categoryTitle: {
      hi: 'सत्यनाम महिमा',
      pb: 'ਸਤਯਨਾਮ ਮਹਿਮਾ',
      en: 'Glory of Satyanaam',
    },
    text: {
      hi: `${doha.lines.hi[0]}\n${doha.lines.hi[1]}`,
      pb: `${doha.lines.pb[0]}\n${doha.lines.pb[1]}`,
      en: `${doha.lines.en[0]}\n${doha.lines.en[1]}`,
    },
    bhavarth: {
      hi: doha.bhavarth.hi,
      pb: doha.bhavarth.pb,
      en: doha.bhavarth.en,
    },
    wordMeanings: { hi: [], pb: [], en: [] },
    contemplation: {
      hi: 'सत्यनाम का निरंतर सुमिरन ही जीवन का सच्चा आध्यात्मिक धन और मुक्ति का आधार है।',
      pb: 'ਸਤਯਨਾਮ ਦਾ ਨਿਰੰਤਰ ਸਿਮਰਨ ਹੀ ਜੀਵਨ ਦਾ ਸੱਚਾ ਅਧਿਆਤਮਿਕ ਧਨ ਤੇ ਮੁਕਤੀ ਦਾ ਆਧਾਰ ਹੈ।',
      en: 'Constant remembrance of Satyanaam is the true spiritual wealth and foundation of liberation.',
    },
  });

  const handleUploadGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingGallery(true);
    try {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'पावन दर्शन चित्र';
      const res = await publishAdminSacredMedia({
        mediaType: 'image',
        title: cleanName,
        category: 'पावन दर्शन गैलरी',
        description: 'अधिकृत एडमिन द्वारा प्रकाशित सतगुरु कबीर साहेब पावन दर्शन चित्र',
        file,
      });
      if (res.success) {
        showToast('✓ पावन चित्र गैलरी में सुरक्षित व सार्वजनिक रूप से प्रकाशित हो गया!');
      } else {
        showToast(res.error || 'चित्र अपलोड विफल रहा');
      }
    } catch (err: any) {
      showToast(err?.message || 'चित्र अपलोड करने में त्रुटि');
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleDeleteGalleryImage = async (mediaId: string) => {
    if (!isAdmin) return;
    const res = await deleteAdminSacredMedia(mediaId);
    if (res.success) {
      showToast('✓ चित्र गैलरी से हटाया गया');
    } else {
      showToast(res.error || 'चित्र हटाने में त्रुटि');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-12 relative animate-fadeIn select-none">
      {/* Falling Flower Petals Shower Effect */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {fallingPetals.map((petal) => (
          <motion.div
            key={petal.id}
            initial={{ y: -40, opacity: 1, rotate: 0 }}
            animate={{ y: '100vh', opacity: [1, 0.9, 0], rotate: 360 }}
            transition={{ duration: petal.duration, delay: petal.delay, ease: 'easeOut' }}
            style={{ left: `${petal.left}%` }}
            className="absolute text-xl sm:text-2xl"
          >
            🌸
          </motion.div>
        ))}
      </div>

      {/* Move Salutation Vani Speaker Action into the Global Movable Settings Top Bar */}
      <MasterTopbarPortal>
        <button
          type="button"
          id="slot14-topbar-pranam-btn"
          onClick={handlePranamChant}
          className="h-7 px-2.5 rounded-xl flex items-center gap-1 font-bold font-serif text-[11px] border transition-all cursor-pointer hover:opacity-90 active:scale-95 shadow-2xs shrink-0 whitespace-nowrap"
          style={{
            backgroundColor: theme.accentGoldLight,
            borderColor: theme.accentGold,
            color: theme.sacredMaroon,
          }}
          title={language === 'pb' ? 'ਨਮਨ ਵਾਣੀ ਸੁਣੋ' : language === 'en' ? 'Listen Salutation Chant' : 'नमन वाणी सुनें'}
          aria-label={language === 'pb' ? 'ਨਮਨ ਵਾਣੀ' : language === 'en' ? 'Salutation Chant' : 'नमन वाणी'}
        >
          <Volume2 className="w-3.5 h-3.5 shrink-0" />
          <span>{language === 'pb' ? 'ਨਮਨ ਵਾਣੀ' : language === 'en' ? 'Vani' : 'नमन वाणी'}</span>
        </button>
      </MasterTopbarPortal>

      {/* Main Darshan Card */}
      <div
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
          color: theme.textPrimary,
        }}
        className="rounded-3xl border-2 p-4 sm:p-7 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-md"
      >

        {/* Toast Alert */}
        {toastMessage && (
          <div className="space-y-1.5">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                backgroundColor: theme.accentGoldLight,
                borderColor: theme.accentGold,
                color: theme.sacredMaroon,
              }}
              className="p-3 rounded-2xl border text-center font-bold text-xs sm:text-sm shadow-sm"
            >
              {toastMessage}
            </motion.div>
            <div className="p-3 rounded-2xl border border-amber-500/40 bg-amber-500/12 text-amber-950 dark:text-amber-200 text-xs font-serif leading-relaxed text-center shadow-xs">
              💡 फोन पर तुरंत सेव हो गया है। इसे APK व सभी साधकों के लिए स्थायी बनाने हेतु '📥 डेटा बैकअप डाउनलोड करें' दबाकर GitHub के src/data/saheb-world-backup.json में अपलोड करें।
            </div>
          </div>
        )}

        {/* Admin Status Banner (STRICTLY ONLY visible when Admin is authenticated) */}
        {isAdmin && (
          <div
            style={{
              backgroundColor: theme.mode === 'mystic_dark' ? '#1E293B' : '#ECFDF5',
              borderColor: '#10B981',
            }}
            className="p-3.5 sm:p-4 rounded-2xl border-2 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fadeIn"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h5 className="text-xs sm:text-sm font-black font-serif text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                  <span>👑 सतगुरु साहेब एडमिन मोड सक्रिय (Admin Authorized)</span>
                </h5>
                <p className="text-[0.6875rem] text-emerald-900/80 dark:text-emerald-300/80 font-serif">
                  केवल आप (प्रशासक पासकी द्वारा अधिकृत) पावन दर्शन स्वरूप अपलोड व संपादित कर सकते हैं।
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Central Darshan Frame */}
        <div className="flex flex-col items-center justify-center text-center space-y-4 pt-2">
          <div className="text-center pt-1 pb-1">
            <h1
              style={{ color: theme.sacredMaroon }}
              className="text-xl sm:text-2xl md:text-3xl font-black font-serif tracking-wide leading-tight"
            >
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪਾਵਨ ਦਰਸ਼ਨ'
                : language === 'en'
                ? 'Satguru Kabir Saheb Divine Sacred Darshan'
                : 'सतगुरु कबीर साहेब दिव्य पावन दर्शन'}
            </h1>
          </div>

          {/* Hidden File Input strictly gated for Admin */}
          {isAdmin && (
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
            />
          )}

          {/* Sanctum Sacred Card — Offline Slot #14 Media + Custom Portrait + Golden Lotus SVG Fallback */}
          {(() => {
            const slot14Slides = slot14Images.map((img) => ({
              id: img.id,
              url: img.imageUrl,
              objectFit: (img.objectFit === 'cover' ? 'cover' : 'contain') as DarshanObjectFit,
              title: img.title?.[language] || img.title?.hi || '',
              subtitle: img.subtitle?.[language] || img.subtitle?.hi || '',
              isFromSlot14: true,
            }));
            const localRaw = portraitState.imageData ? mapCloudinaryToLocalAsset(portraitState.imageData) : '';
            const hasLocalDuplicate =
              Boolean(localRaw) &&
              slot14Slides.some((s) => mapCloudinaryToLocalAsset(s.url) === localRaw);
            const allSlides = [
              ...slot14Slides,
              ...(portraitState.imageData && !hasLocalDuplicate
                ? [
                    {
                      id: '__local_portrait__',
                      url: portraitState.imageData,
                      objectFit: portraitState.objectFit,
                      title: '',
                      subtitle: '',
                      isFromSlot14: false,
                    },
                  ]
                : []),
            ];
            const visibleSlides = allSlides.filter((s) => !brokenSlotImageIds[s.id]);
            const clampedIdx =
              visibleSlides.length > 0
                ? Math.min(activeDarshanSlideIdx, visibleSlides.length - 1)
                : 0;
            const activeSlide = visibleSlides[clampedIdx] || null;

            return (
              <div className="w-full flex flex-col items-center space-y-2.5">
                <div
                  style={
                    activeSlide || isAdmin
                      ? { borderColor: theme.accentGold, backgroundColor: theme.bgSecondary }
                      : undefined
                  }
                  className={
                    activeSlide || isAdmin
                      ? 'relative w-full max-w-md aspect-[4/5] sm:aspect-[3/4] rounded-3xl border-2 shadow-xl overflow-hidden flex flex-col items-center justify-center p-3 group backdrop-blur-md'
                      : 'relative w-full max-w-md h-28 sm:h-36 flex items-center justify-center'
                  }
                >
                  {activeSlide ? (
                    <div className="relative w-full h-full rounded-2xl overflow-hidden flex items-center justify-center bg-gradient-to-b from-[#2A180B] via-[#3A2210] to-[#1F1208] shadow-inner border border-amber-500/40">
                      <OfflineMediaImage
                        key={`${activeSlide.id}-${activeSlide.url}`}
                        src={activeSlide.url}
                        fallbackSrc="/images/Satguru_ji_02.webp"
                        alt={activeSlide.title || 'Satguru Kabir Saheb Divine Swaroop'}
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setLightboxIndex(clampedIdx);
                        }}
                        className={`w-full h-full ${
                          activeSlide.objectFit === 'cover' ? 'object-cover' : 'object-contain'
                        } rounded-xl select-none cursor-zoom-in`}
                      />

                      {visibleSlides.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setActiveDarshanSlideIdx(
                                (clampedIdx - 1 + visibleSlides.length) % visibleSlides.length
                              );
                            }}
                            aria-label="Previous Darshan Image"
                            className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-amber-200 border border-amber-400/50 flex items-center justify-center shadow-lg transition cursor-pointer"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setActiveDarshanSlideIdx((clampedIdx + 1) % visibleSlides.length);
                            }}
                            aria-label="Next Darshan Image"
                            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-amber-200 border border-amber-400/50 flex items-center justify-center shadow-lg transition cursor-pointer"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/65 border border-amber-400/45 text-[11px] font-bold font-mono text-amber-100 whitespace-nowrap">
                            {clampedIdx + 1} / {visibleSlides.length}
                          </div>
                        </>
                      )}
                    </div>
                  ) : isAdmin ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-full rounded-2xl border-2 border-dashed border-amber-500/55 bg-amber-500/5 hover:bg-amber-500/12 flex flex-col items-center justify-center gap-2.5 p-6 text-center transition cursor-pointer"
                    >
                      <Upload className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                      <span className="text-xs sm:text-sm font-serif font-bold text-amber-900 dark:text-amber-200">
                        {language === 'pb'
                          ? 'ਪਾਵਨ ਦਰਸ਼ਨ ਚਿੱਤਰ ਅੱਪਲੋਡ ਕਰੋ (Admin)'
                          : language === 'en'
                          ? 'Upload Sacred Darshan Portrait (Admin)'
                          : 'पावन दर्शन स्वरूप अपलोड करें (Admin)'}
                      </span>
                    </button>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-full h-full rounded-2xl"
                    />
                  )}

                  {activeSlide && (
                    <div className="absolute inset-0 rounded-3xl ring-1 ring-amber-400/30 pointer-events-none" />
                  )}
                </div>

                {/* Localized Caption for Active Slot #14 Portrait */}
                {activeSlide && activeSlide.isFromSlot14 && (activeSlide.title || activeSlide.subtitle) && (
                  <div className="w-full max-w-md px-3 text-center space-y-0.5">
                    {activeSlide.title && (
                      <p
                        style={{ color: theme.sacredMaroon }}
                        className="text-sm sm:text-base font-black font-serif leading-snug"
                      >
                        {activeSlide.title}
                      </p>
                    )}
                    {activeSlide.subtitle && (
                      <p
                        style={{ color: theme.textSecondary }}
                        className="text-xs font-serif opacity-90 leading-relaxed"
                      >
                        {activeSlide.subtitle}
                      </p>
                    )}
                  </div>
                )}

                {/* Thumbnail Switcher Strip when Multiple Slot #14 Portraits Exist */}
                {visibleSlides.length > 1 && (
                  <div className="w-full max-w-md flex items-center justify-center gap-2 overflow-x-auto py-1 px-2">
                    {visibleSlides.map((slide, idx) => {
                      const isSel = idx === clampedIdx;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setActiveDarshanSlideIdx(idx);
                          }}
                          className={`relative w-12 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer bg-stone-900 ${
                            isSel
                              ? 'border-amber-500 ring-2 ring-amber-400/50 scale-105'
                              : 'border-amber-500/30 opacity-75 hover:opacity-100'
                          }`}
                          title={slide.title || `Darshan ${idx + 1}`}
                        >
                          <OfflineMediaImage
                            src={slide.url}
                            fallbackSrc="/images/Satguru_ji_02.webp"
                            alt={slide.title || `Darshan ${idx + 1}`}
                            className="w-full h-full object-contain"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Sacred Satyanaam Dohas Box directly beneath the Pawan Darshan portrait */}
          <div
            ref={satyanaamDohasRef}
            id="slot14-satyanaam-dohas"
            style={{
              backgroundColor:
                theme.mode === 'mystic_dark' || theme.mode === 'amrit_neel' || theme.mode === 'flow_state'
                  ? theme.bgSecondary
                  : '#FDF6E3',
              borderColor: theme.accentGold,
              scrollMarginTop: '11.5rem',
            }}
            className={`w-full max-w-2xl rounded-2xl border-2 p-4 sm:p-6 shadow-md space-y-4 text-center scroll-mt-44 sm:scroll-mt-48 transition-shadow ${
              highlightedSection === 'satyanaam-dohas' ? 'ring-4 ring-amber-400/50' : ''
            }`}
          >
            <div
              onClick={() => {
                sacredHaptics.lightTap();
                setShowSatyanaamDohas((prev) => !prev);
              }}
              className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b cursor-pointer select-none"
              style={{ borderColor: theme.borderOrnament }}
            >
              <div className="text-left flex-1 min-w-[200px]">
                <p
                  style={{ color: theme.accentGold }}
                  className="text-[11px] font-bold uppercase tracking-widest"
                >
                  {language === 'pb'
                    ? '।। ਸਤਯਨਾਮ ਪਾਵਨ ਬਾਣੀ ।।'
                    : language === 'en'
                    ? '|| Sacred Satyanaam Vani ||'
                    : '।। पावन सत्यनाम वाणी ।।'}
                </p>
                <h2
                  style={{ color: theme.sacredMaroon }}
                  className="text-sm sm:text-base font-serif font-black flex items-center gap-1.5"
                >
                  <span>
                    {language === 'pb'
                      ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ ਪਾਵਨ ਦੋਹੇ'
                      : language === 'en'
                      ? 'Sacred Satyanaam Mahima Dohas'
                      : 'सत्यनाम महिमा पावन दोहे'}
                  </span>
                  {showSatyanaamDohas ? (
                    <ChevronUp className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-amber-600 shrink-0" />
                  )}
                </h2>
              </div>

              <div 
                className="flex flex-wrap items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() =>
                    handleToggleRecite('satyanaam_doha', getSatyanaamCombinedDohasText(language, showSatyanaamBhavarth))
                  }
                  style={{
                    backgroundColor:
                      speakingSection === 'satyanaam_doha' ? theme.buttonPrimaryBg : theme.cardBg,
                    borderColor:
                      speakingSection === 'satyanaam_doha' ? theme.buttonPrimaryBg : theme.cardBorder,
                    color:
                      speakingSection === 'satyanaam_doha' ? theme.buttonPrimaryText : theme.textPrimary,
                  }}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                >
                  {speakingSection === 'satyanaam_doha' ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accentGold }} />
                  )}
                  <span>
                    {speakingSection === 'satyanaam_doha'
                      ? language === 'pb'
                        ? 'ਰੋਕੋ'
                        : language === 'en'
                        ? 'Stop'
                        : 'रोकें'
                      : language === 'pb'
                      ? 'ਸੁਣੋ'
                      : language === 'en'
                      ? 'Listen'
                      : 'सुनें'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopySacredText(
                      'satyanaam_doha',
                      language === 'pb'
                        ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ ਪਾਵਨ ਦੋਹੇ'
                        : language === 'en'
                        ? 'Sacred Satyanaam Mahima Dohas'
                        : 'सत्यनाम महिमा पावन दोहे',
                      getSatyanaamCombinedDohasText(language, true)
                    )
                  }
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                >
                  {copiedSection === 'satyanaam_doha' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>
                    {copiedSection === 'satyanaam_doha'
                      ? language === 'pb'
                        ? 'ਕਾਪੀ ਹੋਇਆ'
                        : language === 'en'
                        ? 'Copied'
                        : 'कॉपी हुआ'
                      : language === 'pb'
                      ? 'ਕਾਪੀ'
                      : language === 'en'
                      ? 'Copy'
                      : 'कॉपी'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShareAllSatyanaamDohasText}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                  title={
                    language === 'pb'
                      ? 'ਸਾਰੇ ਦੋਹੇ ਟੈਕਸਟ ਸ਼ੇਅਰ ਕਰੋ'
                      : language === 'en'
                      ? 'Share All Dohas as Text'
                      : 'सभी दोहे टेक्स्ट शेयर करें'
                  }
                >
                  <Share2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {language === 'pb'
                      ? 'ਟੈਕਸਟ ਸ਼ੇਅਰ'
                      : language === 'en'
                      ? 'Share Text'
                      : 'टेक्स्ट शेयर'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-expanded={showSatyanaamDohas}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowSatyanaamDohas((prev) => !prev);
                  }}
                  style={{
                    backgroundColor: theme.accentGoldLight,
                    borderColor: theme.accentGold,
                    color: theme.sacredMaroon,
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-black font-serif flex items-center gap-1.5 hover:scale-105 transition cursor-pointer shadow-xs shrink-0"
                  title={
                    showSatyanaamDohas
                      ? language === 'pb' ? 'ਦੋਹੇ ਸਮੇਟੋ (Collapse)' : language === 'en' ? 'Collapse Dohas' : 'दोहे समेटें (Collapse)'
                      : language === 'pb' ? 'ਦੋਹੇ ਵੇਖੋ (Expand)' : language === 'en' ? 'View Dohas' : 'दोहे देखें (विस्तार करें)'
                  }
                >
                  {showSatyanaamDohas ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  <span>
                    {showSatyanaamDohas
                      ? language === 'pb'
                        ? 'ਸਮੇਟੋ'
                        : language === 'en'
                        ? 'Collapse'
                        : 'समेटें'
                      : language === 'pb'
                      ? 'ਦੋਹੇ ਵੇਖੋ'
                      : language === 'en'
                      ? 'View Dohas'
                      : 'दोहे देखें'}
                  </span>
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showSatyanaamDohas && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  {/* Toggle Bhavarth visibility */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setShowSatyanaamBhavarth((prev) => !prev);
                      }}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.accentGold,
                        color: theme.sacredMaroon,
                      }}
                      className="min-h-[36px] px-3.5 py-1 rounded-xl border text-xs font-serif font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        {showSatyanaamBhavarth
                          ? language === 'pb'
                            ? 'ਭਾਵਾਰਥ ਛੁਪਾਓ'
                            : language === 'en'
                            ? 'Hide Bhavarth'
                            : 'भावार्थ छुपाओ'
                          : language === 'pb'
                          ? 'ਭਾਵਾਰਥ ਵੇਖੋ'
                          : language === 'en'
                          ? 'Show Bhavarth'
                          : 'भावार्थ देखो'}
                      </span>
                      {showSatyanaamBhavarth ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {SATYANAAM_SACRED_DOHAS.map((doha, idx) => {
                      const dohaSpeechId = `satyanaam_doha_${doha.id}`;
                      const dohaTextForSpeech = `${doha.lines[language][0]}\n${doha.lines[language][1]}${
                        showSatyanaamBhavarth ? `\n${doha.bhavarth[language]}` : ''
                      }`;
                      return (
                        <div
                          key={doha.id}
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.borderOrnament,
                          }}
                          className="p-4 rounded-2xl border space-y-3 shadow-2xs"
                        >
                          <p
                            style={{ color: theme.textSecondary }}
                            className="text-[11px] font-serif font-bold tracking-wider opacity-85"
                          >
                            {doha.label[language]}
                          </p>

                          <div
                            lang={language === 'pb' ? 'pa' : language}
                            style={{ color: theme.sacredMaroon, textAlign: 'center' }}
                            className="font-serif sacred-verse-typography font-bold text-base sm:text-lg leading-relaxed space-y-1 !text-center select-text"
                          >
                            <p className="!text-center">{doha.lines[language][0]}</p>
                            <p className="!text-center">{doha.lines[language][1]}</p>
                          </div>

                          {showSatyanaamBhavarth && (
                            <div
                              style={{
                                backgroundColor: theme.stepActiveBg,
                                borderColor: theme.borderOrnament,
                              }}
                              className="p-3 rounded-xl border text-left space-y-1"
                            >
                              <span
                                style={{ color: theme.accentGold }}
                                className="text-[11px] font-serif font-black tracking-wide block"
                              >
                                {language === 'pb'
                                  ? '🕊️ ਭਾਵਾਰਥ:'
                                  : language === 'en'
                                  ? '🕊️ Spiritual Meaning (Bhavarth):'
                                  : '🕊️ भावार्थ:'}
                              </span>
                              <p
                                style={{ color: theme.textSecondary }}
                                className="text-xs sm:text-sm font-serif leading-relaxed"
                              >
                                {doha.bhavarth[language]}
                              </p>
                            </div>
                          )}

                          {/* Per-Doha Actions: Listen, Share as Text, Share as Image Card */}
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleToggleRecite(dohaSpeechId, dohaTextForSpeech)}
                              style={{
                                backgroundColor:
                                  speakingSection === dohaSpeechId ? theme.buttonPrimaryBg : theme.bgSecondary,
                                borderColor:
                                  speakingSection === dohaSpeechId ? theme.buttonPrimaryBg : theme.cardBorder,
                                color:
                                  speakingSection === dohaSpeechId ? theme.buttonPrimaryText : theme.textPrimary,
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                            >
                              {speakingSection === dohaSpeechId ? (
                                <VolumeX className="w-3.5 h-3.5" />
                              ) : (
                                <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accentGold }} />
                              )}
                              <span>
                                {speakingSection === dohaSpeechId
                                  ? language === 'pb'
                                    ? 'ਰੋਕੋ'
                                    : language === 'en'
                                    ? 'Stop'
                                    : 'रोकें'
                                  : language === 'pb'
                                  ? 'ਸੁਣੋ'
                                  : language === 'en'
                                  ? 'Listen'
                                  : 'सुनें'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                sacredHaptics.lightTap();
                                setShareModalTarget({ doha, index: idx, tab: 'text' });
                              }}
                              style={{
                                backgroundColor: theme.bgSecondary,
                                borderColor: theme.cardBorder,
                                color: theme.textPrimary,
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                {language === 'pb'
                                  ? 'ਟੈਕਸਟ ਸ਼ੇਅਰ'
                                  : language === 'en'
                                  ? 'Share as Text'
                                  : 'टेक्स्ट शेयर'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                sacredHaptics.lightTap();
                                setShareModalTarget({ doha, index: idx, tab: 'image' });
                              }}
                              style={{
                                backgroundColor: theme.accentGoldLight,
                                borderColor: theme.accentGold,
                                color: theme.sacredMaroon,
                              }}
                              className="min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-amber-700" />
                              <span>
                                {language === 'pb'
                                  ? 'ਇਮੇਜ ਕਾਰਡ'
                                  : language === 'en'
                                  ? 'Share as Image'
                                  : 'इमेज शेयर (कार्ड)'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* STRICTLY ADMIN-ONLY Upload, Fit & Reset Controls */}
          {isAdmin && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  backgroundColor: theme.accentGoldLight,
                  borderColor: theme.accentGold,
                  color: theme.sacredMaroon,
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border-2 font-bold font-serif text-xs sm:text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition cursor-pointer shadow-xs disabled:opacity-60"
              >
                <Upload className="w-4 h-4 text-amber-700" />
                <span>
                  {isUploading
                    ? language === 'hi'
                      ? 'अपलोड हो रहा है...'
                      : 'Uploading...'
                    : language === 'pb'
                    ? 'ਪਾਵਨ ਸਰੂਪ ਅੱਪਲੋਡ / ਬਦਲੋ'
                    : language === 'en'
                    ? 'Upload / Change Swaroop'
                    : 'पावन स्वरूप अपलोड / बदलें'}
                </span>
              </button>

              {portraitState.imageData && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleObjectFit(portraitState.objectFit === 'contain' ? 'cover' : 'contain')
                    }
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 hover:bg-black/5 transition cursor-pointer"
                  >
                    {portraitState.objectFit === 'contain' ? (
                      <>
                        <Maximize2 className="w-3.5 h-3.5 text-amber-600" />
                        <span>{language === 'pb' ? 'ਫ੍ਰੇਮ ਭਰੋ (Cover)' : language === 'en' ? 'Fill Frame' : 'फ़्रेम भरें (Cover)'}</span>
                      </>
                    ) : (
                      <>
                        <Minimize2 className="w-3.5 h-3.5 text-amber-600" />
                        <span>{language === 'pb' ? 'ਪੂਰਾ ਚਿੱਤਰ (Contain)' : language === 'en' ? 'Fit Full' : 'पूर्ण चित्र (Contain)'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetImage}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.cardBorder,
                      color: theme.textSecondary,
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl border font-bold text-xs flex items-center gap-1.5 hover:bg-black/5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {language === 'pb'
                        ? 'ਡਿਫ਼ਾਲਟ ਚਿੱਤਰ ਤੇ ਵਾਪਸ ਜਾਓ (Reset to Default)'
                        : language === 'en'
                        ? 'Reset to Default'
                        : 'डिफ़ॉल्ट चित्र पर लौटें (Reset to Default)'}
                    </span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* Sacred Mantra & Offer Flowers Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={handleOfferFlowers}
              style={{
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
              }}
              className="px-6 py-3 rounded-2xl font-bold font-serif text-sm sm:text-base flex items-center gap-2.5 shadow-lg hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              <Flower2 className="w-5 h-5 animate-pulse" />
              <span>
                {language === 'pb'
                  ? `ਪੁਸ਼ਪ ਅਰਪਣ ਕਰੋ (${flowerCount})`
                  : language === 'en'
                  ? `Offer Flowers (${flowerCount})`
                  : `पुष्प अर्पण करें (${flowerCount})`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SACRED SHLOKA DHYANAM (श्लोक ध्यानं) WITH SHOW/HIDE & DEEP MEANING    */}
      {/* ===================================================================== */}
      <div
        ref={shlokaDhyanamRef}
        id="slot14-shloka-dhyanam"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
          scrollMarginTop: '11.5rem',
        }}
        className={`rounded-3xl border-2 p-5 sm:p-7 shadow-xl space-y-4 backdrop-blur-md scroll-mt-44 sm:scroll-mt-48 transition-shadow ${
          highlightedSection === 'shloka-dhyanam' ? 'ring-4 ring-amber-400/50' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3.5" style={{ borderColor: theme.cardBorder }}>
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold, color: theme.sacredMaroon }}
              className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0"
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
                {language === 'pb'
                  ? '🙏 ਸ਼ਲੋਕ ਧਿਆਨੰ (ਸਤਗੁਰੂ ਸਰੂਪ ਧਿਆਨ)'
                  : language === 'en'
                  ? '🙏 Shloka Dhyanam (Sacred Form Contemplation)'
                  : '🙏 श्लोक ध्यानं (सतगुरु स्वरूप ध्यान स्तुति)'}
              </h2>
              <p className="text-xs font-serif opacity-90" style={{ color: theme.textSecondary }}>
                {language === 'pb'
                  ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਸ਼ਵੇਤ-ਮੰਗਲ ਸਰੂਪ ਦਾ ਪਾਵਨ ਧਿਆਨ'
                  : language === 'en'
                  ? 'Meditative invocation of Satguru Kabir Saheb’s pure luminous white form'
                  : 'सतगुरु कबीर साहेब के श्वेत-मंगल, करुणामय दिव्य स्वरूप का पावन ध्यान'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => handleToggleRecite('dhyan', SHLOKA_DHYANAM_TEXT[language])}
              style={{
                backgroundColor: speakingSection === 'dhyan' ? theme.buttonPrimaryBg : theme.bgSecondary,
                borderColor: speakingSection === 'dhyan' ? theme.buttonPrimaryBg : theme.cardBorder,
                color: speakingSection === 'dhyan' ? theme.buttonPrimaryText : theme.textPrimary,
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition cursor-pointer"
            >
              {speakingSection === 'dhyan' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" style={{ color: theme.accentGold }} />}
              <span>
                {speakingSection === 'dhyan'
                  ? language === 'pb'
                    ? 'ਰੋਕੋ'
                    : language === 'en'
                    ? 'Stop'
                    : 'रोकें'
                  : language === 'pb'
                  ? 'ਸੁਣੋ'
                  : language === 'en'
                  ? 'Listen'
                  : 'सुनें'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleCopySacredText(
                  'dhyan',
                  language === 'pb' ? 'ਸ਼ਲੋਕ ਧਿਆਨੰ' : language === 'en' ? 'Shloka Dhyanam' : 'श्लोक ध्यानं',
                  SHLOKA_DHYANAM_TEXT[language]
                )
              }
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition cursor-pointer"
            >
              {copiedSection === 'dhyan' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-amber-600" />}
              <span>
                {copiedSection === 'dhyan'
                  ? language === 'pb'
                    ? 'ਕਾਪੀ ਹੋਇਆ'
                    : language === 'en'
                    ? 'Copied'
                    : 'कॉपी हुआ'
                  : language === 'pb'
                  ? 'ਕਾਪੀ'
                  : language === 'en'
                  ? 'Copy'
                  : 'कॉपी'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowDhyanShloka(!showDhyanShloka);
              }}
              style={{
                backgroundColor: theme.accentGoldLight,
                borderColor: theme.accentGold,
                color: theme.sacredMaroon,
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-black font-serif flex items-center gap-1.5 hover:scale-105 transition cursor-pointer shadow-xs"
            >
              {showDhyanShloka ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>
                {showDhyanShloka
                  ? language === 'pb'
                    ? 'ਲੁਕਾਓ'
                    : language === 'en'
                    ? 'Hide Shloka'
                    : 'छुपाओ (Hide)'
                  : language === 'pb'
                  ? 'ਦਿਖਾਓ'
                  : language === 'en'
                  ? 'Show Shloka'
                  : 'दिखाओ (Show)'}
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showDhyanShloka && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 sm:p-6 rounded-2xl border text-center space-y-3"
              >
                <p
                  style={{ color: theme.sacredMaroon }}
                  className="font-serif font-bold text-sm sm:text-lg leading-loose whitespace-pre-line tracking-wide"
                >
                  {SHLOKA_DHYANAM_TEXT[language]}
                </p>

                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setShowDhyanMeaning(!showDhyanMeaning);
                    }}
                    style={{
                      backgroundColor: theme.accentGoldLight,
                      borderColor: theme.accentGold,
                      color: theme.sacredMaroon,
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-serif font-bold flex items-center gap-2 hover:scale-105 transition cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {showDhyanMeaning
                        ? language === 'pb'
                          ? 'ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ ਲੁਕਾਓ'
                          : language === 'en'
                          ? 'Hide Deep Spiritual Meaning'
                          : 'गहन आध्यात्मिक भावार्थ छुपाओ'
                        : language === 'pb'
                        ? 'ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ ਦਿਖਾਓ'
                        : language === 'en'
                        ? 'Show Deep Spiritual Meaning'
                        : 'गहन आध्यात्मिक भावार्थ दिखाओ'}
                    </span>
                    {showDhyanMeaning ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showDhyanMeaning && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
                    className="p-4 sm:p-5 rounded-2xl border space-y-3 text-left font-serif text-xs sm:text-sm leading-relaxed"
                  >
                    <h4 style={{ color: theme.sacredMaroon }} className="font-black text-sm sm:text-base flex items-center gap-2">
                      <span>🪔</span>
                      <span>
                        {language === 'pb'
                          ? 'ਸ਼ਲੋਕ ਧਿਆਨੰ ਦਾ ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ:'
                          : language === 'en'
                          ? 'Deep Spiritual Meaning of Shloka Dhyanam:'
                          : 'श्लोक ध्यानं का गहन आध्यात्मिक भावार्थ एवं ध्यान-रहस्य:'}
                      </span>
                    </h4>
                    {language === 'en' ? (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>1. Shwetaroop & Shwetambar (Luminous Purity):</strong> White represents the pristine, unstained soul consciousness (<em>Satvik Jyoti</em>) beyond the three gunas and delusion. Contemplating the white-clad Satguru stills restless thoughts and awakens inner clarity.
                        </p>
                        <p>
                          <strong>2. Padmasana, Kundan-Mukut & Tejomaya Vigraha:</strong> Seated stably in lotus posture with radiant crown, garlands of spiritual virtues, and the sacred vertical Tilak (<em>Urdhva Pundra</em> symbolizing upward-rising <em>Surat</em>/awareness), Satguru holds the <em>Yoga-Danda</em> (staff of disciplined restraint).
                        </p>
                        <p>
                          <strong>3. Dhyan Moolam Guru Murti (Essence of Liberation):</strong> True meditation begins by anchoring the mind in Guru’s serene image; worship culminates in surrendering at Guru’s sacred feet; the true mantra is living the Satguru’s spoken truth; and ultimate liberation (<em>Moksha</em>) dawns purely through Guru’s boundless grace.
                        </p>
                      </div>
                    ) : language === 'pb' ? (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>੧. ਸ਼ਵੇਤ ਰੂਪ ਅਤੇ ਸ਼ਵੇਤਾਂਬਰ (ਪਰਮ ਪਵਿੱਤਰਤਾ):</strong> ਚਿੱਟਾ ਰੰਗ ਮਾਇਆ ਦੇ ਤਿੰਨਾਂ ਗੁਣਾਂ ਤੋਂ ਪਰੇ ਨਿਰਮਲ, ਅਕਲੰਕ ਆਤਮ-ਜੋਤ ਦਾ ਪ੍ਰਤੀਕ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਸ਼ਵੇਤ ਸ਼ੁਭ੍ਰ ਮੁਕੁਟ, ਪਦਮਾਸਨ ਅਤੇ ਦਇਆ ਦੇ ਸਾਗਰ ਪ੍ਰਸੰਨ ਮੁਖ ਦਾ ਧਿਆਨ ਕਰਨ ਨਾਲ ਮਨ ਦੀ ਚੰਚਲਤਾ ਸ਼ਾਂਤ ਹੁੰਦੀ ਹੈ।
                        </p>
                        <p>
                          <strong>੨. ਸੇਲੀਕੰਠ, ਊਰਧਵ ਤਿਲਕ ਅਤੇ ਯੋਗ-ਦੰਡ:</strong> ਮੱਥੇ ਤੇ ਉੱਪਰ ਵੱਲ ਜਾਂਦਾ ਸ਼ਵੇਤ ਤਿਲਕ ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਸੰਸਾਰ ਤੋਂ ਚੁੱਕ ਕੇ ਦਸਮ ਦੁਆਰ ਵੱਲ ਲੈ ਜਾਣ ਦਾ ਸੰਕੇਤ ਹੈ, ਅਤੇ ਹੱਥ ਵਿੱਚ ਯੋਗ-ਦੰਡ ਇੰਦਰੀਆਂ ਦੇ ਸੰਯਮ ਦਾ ਪ੍ਰਤੀਕ ਹੈ।
                        </p>
                        <p>
                          <strong>੩. ਧਿਆਨ ਮੂਲੰ ਗੁਰੂ ਮੂਰਤਿ:</strong> ਸਾਧਨਾ ਦਾ ਮੂਲ ਸਤਗੁਰੂ ਦੇ ਸਰੂਪ ਦਾ ਧਿਆਨ ਹੈ, ਸੱਚੀ ਪੂਜਾ ਗੁਰੂ-ਚਰਨਾਂ ਵਿੱਚ ਸਮਰਪਣ ਹੈ, ਸੱਚਾ ਮੰਤਰ ਸਤਗੁਰੂ ਦੇ ਉਪਦੇਸ਼ ਤੇ ਚੱਲਣਾ ਹੈ ਅਤੇ ਅੰਤਮ ਮੋਕਸ਼ ਸਤਗੁਰੂ ਦੀ ਕ੍ਰਿਪਾ ਨਾਲ ਹੀ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>१. श्वेतरूप एवं श्वेताम्बर (परम निर्मलता का प्रतीक):</strong> 'श्वेत' वर्ण तीनों गुणों (रज, तम, सत) से परे निर्मल, निष्कलंक आत्म-ज्योति का द्योतक है। श्वेत वस्त्रों, हीरा-मोती मण्डित मुकुट और करुणा के सागर प्रसन्न मुखमण्डल का ध्यान करने से मन के समस्त मलिन विकार धुल जाते हैं और भीतर सात्विक शांति जाग्रत होती है।
                        </p>
                        <p>
                          <strong>२. पद्मासन, भाल ऊर्ध्व तिलक एवं योग-दण्ड:</strong> पद्मासन में स्थिर विराजमान सतगुरु हमें सिखाते हैं कि साधक की बुद्धि और चित्त भी संसार के द्वंद्वों में अडिग रहे। मस्तक पर ऊपर की ओर सुशोभित <strong>ऊर्ध्व तिलक</strong> हमारी <em>सुरति (चेतना)</em> को अधोगति (विषयों) से उठाकर ऊर्ध्वगति (ब्रह्मरंध्र / सत्यनाम) की ओर ले जाने का संकेत है, और हाथों में <strong>योग-दण्ड</strong> संयम व विवेक की शक्ति का प्रतीक है।
                        </p>
                        <p>
                          <strong>३. ध्यान मूलम् गुरु मूर्ति (साधना का चतुःसूत्री सार):</strong> अंत में यह महावाक्य स्पष्ट करता है कि भटकते मन को एकाग्र करने का आधार <em>गुरु की ध्यान-मूर्ति</em> है; सच्ची पूजा <em>गुरु-चरणों की सेवा व नम्रता</em> है; जीवन बदलने वाला सिद्ध मंत्र <em>गुरु का सत्य वचन</em> है; और काल-माया के बंधनों से परम मोक्ष केवल <em>सतगुरु की अपार करुणा व कृपा</em> से ही प्राप्त होता है।
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ===================================================================== */}
      {/* SACRED VINTI (विनती) WITH SHOW/HIDE & DEEP SPIRITUAL MEANING         */}
      {/* ===================================================================== */}
      <div
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold, color: theme.textPrimary }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-xl space-y-4 backdrop-blur-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3.5" style={{ borderColor: theme.cardBorder }}>
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold, color: theme.sacredMaroon }}
              className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0"
            >
              <Flower2 className="w-5 h-5" />
            </div>
            <div>
              <h2 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
                {language === 'pb'
                  ? '🪷 ਪਾਵਨ ਵਿਨਤੀ (ਸਤਗੁਰੂ ਸ਼ਰਣਾਗਤੀ ਪ੍ਰਾਰਥਨਾ)'
                  : language === 'en'
                  ? '🪷 Sacred Vinti (Prayer of Refuge & Grace)'
                  : '🪷 पावन विनती (सतगुरु करुणा एवं शरणागति प्रार्थना)'}
              </h2>
              <p className="text-xs font-serif opacity-90" style={{ color: theme.textSecondary }}>
                {language === 'pb'
                  ? 'ਸਤਯਨਾਮ ਦੀ ਓਟ, ਕਾਲ-ਜਾਲ ਤੋਂ ਮੁਕਤੀ ਅਤੇ ਸੁਖਧਾਮ ਪ੍ਰਾਪਤੀ ਦੀ ਅਰਦਾਸ'
                  : language === 'en'
                  ? 'Devotional prayer invoking Satyanaam protection and release from illusion'
                  : 'सत्य कबीर गुरु की अपार दया, सत्यनाम के आश्रय एवं जम-जाल से मुक्ति की प्रार्थना'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => handleToggleRecite('vinti', VINTI_TEXT[language])}
              style={{
                backgroundColor: speakingSection === 'vinti' ? theme.buttonPrimaryBg : theme.bgSecondary,
                borderColor: speakingSection === 'vinti' ? theme.buttonPrimaryBg : theme.cardBorder,
                color: speakingSection === 'vinti' ? theme.buttonPrimaryText : theme.textPrimary,
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition cursor-pointer"
            >
              {speakingSection === 'vinti' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" style={{ color: theme.accentGold }} />}
              <span>
                {speakingSection === 'vinti'
                  ? language === 'pb'
                    ? 'ਰੋਕੋ'
                    : language === 'en'
                    ? 'Stop'
                    : 'रोकें'
                  : language === 'pb'
                  ? 'ਸੁਣੋ'
                  : language === 'en'
                  ? 'Listen'
                  : 'सुनें'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleCopySacredText(
                  'vinti',
                  language === 'pb' ? 'ਪਾਵਨ ਵਿਨਤੀ' : language === 'en' ? 'Sacred Vinti' : 'पावन विनती',
                  VINTI_TEXT[language]
                )
              }
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition cursor-pointer"
            >
              {copiedSection === 'vinti' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-amber-600" />}
              <span>
                {copiedSection === 'vinti'
                  ? language === 'pb'
                    ? 'ਕਾਪੀ ਹੋਇਆ'
                    : language === 'en'
                    ? 'Copied'
                    : 'कॉपी हुआ'
                  : language === 'pb'
                  ? 'ਕਾਪੀ'
                  : language === 'en'
                  ? 'Copy'
                  : 'कॉपी'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowVinti(!showVinti);
              }}
              style={{
                backgroundColor: theme.accentGoldLight,
                borderColor: theme.accentGold,
                color: theme.sacredMaroon,
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-black font-serif flex items-center gap-1.5 hover:scale-105 transition cursor-pointer shadow-xs"
            >
              {showVinti ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>
                {showVinti
                  ? language === 'pb'
                    ? 'ਲੁਕਾਓ'
                    : language === 'en'
                    ? 'Hide Vinti'
                    : 'छुपाओ (Hide)'
                  : language === 'pb'
                  ? 'ਦਿਖਾਓ'
                  : language === 'en'
                  ? 'Show Vinti'
                  : 'दिखाओ (Show)'}
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showVinti && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 sm:p-6 rounded-2xl border text-center space-y-3"
              >
                <p
                  style={{ color: theme.sacredMaroon }}
                  className="font-serif font-bold text-sm sm:text-lg leading-loose whitespace-pre-line tracking-wide"
                >
                  {VINTI_TEXT[language]}
                </p>

                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setShowVintiMeaning(!showVintiMeaning);
                    }}
                    style={{
                      backgroundColor: theme.accentGoldLight,
                      borderColor: theme.accentGold,
                      color: theme.sacredMaroon,
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-serif font-bold flex items-center gap-2 hover:scale-105 transition cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>
                      {showVintiMeaning
                        ? language === 'pb'
                          ? 'ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ ਲੁਕਾਓ'
                          : language === 'en'
                          ? 'Hide Deep Spiritual Meaning'
                          : 'गहन आध्यात्मिक भावार्थ छुपाओ'
                        : language === 'pb'
                        ? 'ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ ਦਿਖਾਓ'
                        : language === 'en'
                        ? 'Show Deep Spiritual Meaning'
                        : 'गहन आध्यात्मिक भावार्थ दिखाओ'}
                    </span>
                    {showVintiMeaning ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showVintiMeaning && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
                    className="p-4 sm:p-5 rounded-2xl border space-y-3 text-left font-serif text-xs sm:text-sm leading-relaxed"
                  >
                    <h4 style={{ color: theme.sacredMaroon }} className="font-black text-sm sm:text-base flex items-center gap-2">
                      <span>✨</span>
                      <span>
                        {language === 'pb'
                          ? 'ਪਾਵਨ ਵਿਨਤੀ ਦਾ ਗਹਿਰਾ ਅਧਿਆਤਮਿਕ ਭਾਵਾਰਥ:'
                          : language === 'en'
                          ? 'Deep Spiritual Meaning of Sacred Vinti:'
                          : 'पावन विनती का गहन आध्यात्मिक भावार्थ:'}
                      </span>
                    </h4>
                    {language === 'en' ? (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>1. Balapeer & Innocent Spiritual Child (फकीरी भाव):</strong> True seekers approach Satguru like innocent children—free from arrogance and cunning. In that humble state, the entire family is blessed with inner detachment and spiritual grace.
                        </p>
                        <p>
                          <strong>2. Dry River, Hunger & Nakedness (Inner Renewal):</strong> Spiritually, the "dry river" symbolizes a heart parched by worldly stress and doubt—which Satguru revives with the nectar-stream of <em>Bhakti</em>. Feeding spiritual "kheer" (sweet wisdom) and clothing the soul in virtues removes inner poverty and fear.
                        </p>
                        <p>
                          <strong>3. Drinking Subterranean Water & Defeating Kal (सत्यनाम बाण):</strong> A genuine disciple of Satguru draws inner nourishment directly from deep meditative stillness ("paatal ka paani" — deep spiritual source). By chanting <em>Satyanaam</em>, the arrow of truth pierces fear of death (<em>Kal</em>), shatters the net of illusion (<em>Jam-Jaal</em>), and grants entry to the eternal abode of bliss (<em>Sukh-Dham / Satlok</em>).
                        </p>
                      </div>
                    ) : language === 'pb' ? (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>੧. ਬਾਲਾਪੀਰ ਤੇ ਫ਼ਕੀਰੀ ਦਾ ਭਾਵ:</strong> ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਜਿਹੇ ਸਮਰੱਥ 'ਬਾਲਾਪੀਰ' ਹਨ ਜਿਨ੍ਹਾਂ ਦੀ ਸ਼ਰਨ ਵਿੱਚ ਆ ਕੇ ਪਰਿਵਾਰ ਦੇ ਬੱਚੇ-ਵੱਡੇ ਸਭ ਹਉਮੈ ਛੱਡ ਕੇ ਨਿਰਛਲ ਫ਼ਕੀਰੀ ਤੇ ਨਿਮਰਤਾ ਧਾਰਨ ਕਰਦੇ ਹਨ।
                        </p>
                        <p>
                          <strong>੨. ਸੁੱਕੀ ਨਦੀ, ਭੁੱਖ ਤੇ ਵਸਤਰ (ਆਤਮਿਕ ਪ੍ਰਤੀਕ):</strong> ਮਨੁੱਖ ਦਾ ਖੁਸ਼ਕ ਤੇ ਚਿੰਤਿਤ ਹਿਰਦਾ 'ਸੁੱਕੀ ਨਦੀ' ਵਾਂਗ ਹੈ, ਜਿਸ ਵਿੱਚ ਸਤਗੁਰੂ ਭਗਤੀ ਦਾ ਨੀਰ ਵਹਾ ਦਿੰਦੇ ਹਨ। ਗਿਆਨ-ਭਗਤੀ ਦੀ 'ਖੀਰ' ਨਾਲ ਆਤਮਿਕ ਭੁੱਖ ਮਿਟਾਉਂਦੇ ਹਨ ਅਤੇ ਸਦਗੁਣਾਂ ਦਾ 'ਚੀਰ' (ਵਸਤਰ) ਪਹਿਨਾ ਕੇ ਆਤਮਾ ਦੀ ਇੱਜ਼ਤ ਰੱਖਦੇ ਹਨ।
                        </p>
                        <p>
                          <strong>੩. ਪਾਤਾਲ ਦਾ ਪਾਣੀ ਤੇ ਕਾਲ ਤੇ ਨਿਸ਼ਾਨਾ:</strong> ਸੱਚੇ ਕਬੀਰ-ਬਾਲਕ ਆਪਣੀ ਸੁਰਤ ਨੂੰ ਗਹਿਰੀ ਸਮਾਧੀ (ਅੰਦਰੂਨੀ ਅਥਾਹ ਸਰੋਤ) ਤੋਂ ਤ੍ਰਿਪਤ ਕਰਦੇ ਹਨ। 'ਸਤਯਨਾਮ' ਦੇ ਸਿਮਰਨ ਨਾਲ ਉਹ ਕਾਲ ਦੇ ਭੈਅ ਤੇ ਜਮ ਦੇ ਜਾਲ ਨੂੰ ਕੱਟ ਕੇ ਸਦਾ ਰਹਿਣ ਵਾਲੇ ਸੁਖਧਾਮ (ਸਤਿਲੋਕ) ਨੂੰ ਪ੍ਰਾਪਤ ਕਰਦੇ ਹਨ।
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2" style={{ color: theme.textSecondary }}>
                        <p>
                          <strong>१. बालापीर एवं निष्कपट फकीरी:</strong> सतगुरु कबीर साहेब बाल-सुलभ सरलता और परम समर्थता के स्वामी हैं। उनकी कृपा से संपूर्ण परिवार में अहंकार व मोह मिटकर संतोष, सेवा और सहज 'फकीरी' (आंतरिक वैराग्य व निर्भयता) का उदय होता है।
                        </p>
                        <p>
                          <strong>२. सूखी नदी, क्षुधा और वस्त्र (गहन आध्यात्मिक प्रतीक):</strong> संसार की चिंता और संशय से सूख चुके हृदय रूपी <em>'सूखी नदी'</em> में सतगुरु भक्ति व प्रेम का अमृत-जल प्रवाहित कर देते हैं। ज्ञान-विवेक रूपी मधुर <em>'खीर'</em> से आत्मा की जन्मों की प्यास बुझाते हैं और सद्गुणों व शील रूपी <em>'चीर'</em> (वस्त्र) पहनाकर जीव की लाज बचाते हैं।
                        </p>
                        <p>
                          <strong>३. पाताल का जल एवं सत्यनाम का अमोघ बाण:</strong> 'सत्य कबीर का बालका, पानी पीवे पताल का' का तात्पर्य है कि सतगुरु का शिष्य उथले दिखावों से नहीं, अपितु गहरी अंतःसाधना के अथाह स्रोत से आत्म-तृप्ति पाता है। <em>'सत्यनाम'</em> के निरंतर भजन से काल (भय/मृत्यु) और माया-मोह का जाल नष्ट हो जाता है तथा साधक सदा आनंदमय <strong>सुखधाम (सतलोक)</strong> का अधिकारी बन जाता है।
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ===================================================================== */}
      {/* ELEVATED SACRED DARSHAN GALLERY (CURATED + ADMIN-UPLOADED + LIGHTBOX) */}
      {/* ===================================================================== */}
      {(() => {
        const seenGalleryUrls = new Set<string>();
        const combinedGalleryItems: Array<{
          id: string;
          mediaUrl: string;
          title: string;
          description: string;
          source: 'slot14' | 'gallery';
          canDelete: boolean;
        }> = [];

        slot14Images.forEach((img, idx) => {
          const norm = mapCloudinaryToLocalAsset(img.imageUrl);
          if (!norm || seenGalleryUrls.has(norm)) return;
          seenGalleryUrls.add(norm);
          combinedGalleryItems.push({
            id: `slot14-${img.id}`,
            mediaUrl: img.imageUrl,
            title:
              img.title?.[language] ||
              img.title?.hi ||
              (language === 'pb'
                ? `ਪਾਵਨ ਦਰਸ਼ਨ ${idx + 1}`
                : language === 'en'
                ? `Sacred Darshan ${idx + 1}`
                : `पावन दर्शन ${idx + 1}`),
            description: img.subtitle?.[language] || img.subtitle?.hi || '',
            source: 'slot14',
            canDelete: false,
          });
        });

        galleryImages
          .filter((it) => !brokenGalleryIds[it.id])
          .forEach((imgItem) => {
            const norm = mapCloudinaryToLocalAsset(imgItem.mediaUrl);
            if (!norm || seenGalleryUrls.has(norm)) return;
            seenGalleryUrls.add(norm);
            combinedGalleryItems.push({
              id: imgItem.id,
              mediaUrl: imgItem.mediaUrl,
              title:
                language === 'pb'
                  ? imgItem.titlePb || imgItem.title
                  : language === 'en'
                  ? imgItem.titleEn || imgItem.title
                  : imgItem.title,
              description:
                language === 'pb'
                  ? imgItem.descriptionPb || imgItem.description || ''
                  : language === 'en'
                  ? imgItem.descriptionEn || imgItem.description || ''
                  : imgItem.description || '',
              source: 'gallery',
              canDelete: true,
            });
          });

        if (combinedGalleryItems.length === 0 && !isAdmin) return null;

        const safeLightboxIdx =
          lightboxIndex !== null && combinedGalleryItems.length > 0
            ? ((lightboxIndex % combinedGalleryItems.length) + combinedGalleryItems.length) %
              combinedGalleryItems.length
            : null;
        const activeLightboxItem =
          safeLightboxIdx !== null ? combinedGalleryItems[safeLightboxIdx] : null;

        return (
          <>
            <section
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.accentGold,
                color: theme.textPrimary,
              }}
              className="rounded-3xl border-2 p-4 sm:p-7 shadow-2xl space-y-5 backdrop-blur-md"
            >
              {/* Royal Gallery Header */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
                style={{ borderColor: theme.borderOrnament }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    style={{
                      backgroundColor: theme.accentGoldLight,
                      borderColor: theme.accentGold,
                      color: theme.sacredMaroon,
                    }}
                    className="w-10 h-10 rounded-2xl border flex items-center justify-center shadow-xs shrink-0"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        style={{ color: theme.sacredMaroon }}
                        className="font-serif font-black text-base sm:text-xl leading-tight"
                      >
                        {language === 'pb'
                          ? 'ਪਾਵਨ ਦਰਸ਼ਨ ਚਿੱਤਰ ਦੀਰਘਾ (ਗੈਲਰੀ)'
                          : language === 'en'
                          ? 'Sacred Darshan Gallery'
                          : 'पावन दर्शन चित्र दीर्घा (गैलरी)'}
                      </h3>
                      {combinedGalleryItems.length > 0 && (
                        <span
                          style={{
                            backgroundColor: theme.accentGoldLight,
                            borderColor: theme.accentGold,
                            color: theme.sacredMaroon,
                          }}
                          className="text-[10px] sm:text-[11px] font-bold font-mono px-2 py-0.5 rounded-full border"
                        >
                          {combinedGalleryItems.length}{' '}
                          {language === 'pb' ? 'ਦਰਸ਼ਨ' : language === 'en' ? 'Portraits' : 'दर्शन'}
                        </span>
                      )}
                    </div>
                    <p
                      className="text-[11px] sm:text-xs font-serif opacity-85 mt-0.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {isAdmin
                        ? language === 'en'
                          ? 'Admin Mode active: tap any portrait for full view or upload new gallery images.'
                          : 'एडमिन मोड सक्रिय: किसी भी चित्र पर टैप कर बड़ा दर्शन करें या नया चित्र जोड़ें।'
                        : language === 'pb'
                        ? 'ਵੱਡੇ ਦਰਸ਼ਨ ਲਈ ਕਿਸੇ ਵੀ ਤਸਵੀਰ ਉੱਤੇ ਟੈਪ ਕਰੋ।'
                        : language === 'en'
                        ? 'Tap any sacred portrait to open full-screen Darshan view.'
                        : 'पूर्ण स्क्रीन में दिव्य दर्शन हेतु किसी भी चित्र पर टैप करें।'}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="shrink-0">
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      onChange={handleUploadGalleryImage}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingGallery}
                      onClick={() => galleryInputRef.current?.click()}
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {isUploadingGallery
                          ? 'अपलोड हो रहा है...'
                          : '+ नया चित्र अपलोड (Admin)'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Elevated Archival Card Grid */}
              {combinedGalleryItems.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {combinedGalleryItems.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: theme.bgSecondary,
                        borderColor: theme.accentGold,
                      }}
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setLightboxIndex(idx);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIndex(idx);
                        }
                      }}
                      className="group rounded-2xl border overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-gradient-to-b from-[#2C180B] via-[#3B2110] to-[#1A0E06] overflow-hidden relative flex items-center justify-center p-2">
                        <OfflineMediaImage
                          src={item.mediaUrl}
                          fallbackSrc="/images/Satguru_ji_02.webp"
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          onError={() => {
                            if (item.source === 'gallery') {
                              setBrokenGalleryIds((prev) => ({ ...prev, [item.id]: true }));
                            }
                          }}
                          className="w-full h-full object-contain rounded-lg transition-transform duration-500 group-hover:scale-[1.04]"
                        />

                        {/* Index Pill */}
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/65 border border-amber-400/50 text-[10px] font-bold font-mono text-amber-100">
                          #{idx + 1}
                        </span>

                        {/* Hover Zoom Badge */}
                        <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/65 border border-amber-400/50 text-amber-200 flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-md">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>

                        {/* Admin-Only Delete Control for Firestore Gallery Items */}
                        {isAdmin && item.canDelete && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteGalleryImage(item.id);
                            }}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-red-600/90 hover:bg-red-700 text-white shadow-md cursor-pointer z-10"
                            title="चित्र हटाएं (Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                        <div>
                          <h4
                            className="font-serif font-bold text-xs sm:text-sm leading-snug line-clamp-2"
                            style={{ color: theme.sacredMaroon }}
                          >
                            {item.title}
                          </h4>
                          {item.description && (
                            <p
                              className="text-[11px] font-serif opacity-80 line-clamp-2 mt-1 leading-relaxed"
                              style={{ color: theme.textSecondary }}
                            >
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="pt-2 mt-2 border-t border-amber-500/15 flex items-center justify-between text-[10px] font-serif font-bold" style={{ color: theme.accentGold }}>
                          <span>
                            {language === 'pb'
                              ? 'ਦਿਵਯ ਦਰਸ਼ਨ'
                              : language === 'en'
                              ? 'View Portrait'
                              : 'पूर्ण दर्शन करें'}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Full-Screen Sacred Darshan Lightbox Viewer */}
            {typeof document !== 'undefined' && createPortal(
            <AnimatePresence>
              {activeLightboxItem && safeLightboxIdx !== null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setLightboxIndex(null)}
                  className="saheb-modal-backdrop saheb-modal-top bg-black/92 backdrop-blur-md flex-col"
                  role="dialog"
                  aria-modal="true"
                  aria-label={activeLightboxItem.title}
                >
                  {/* Close button */}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close gallery preview"
                    className="fixed top-4 right-4 z-[270] w-10 h-10 rounded-full bg-amber-500/20 hover:bg-amber-500/40 text-amber-100 border border-amber-400/50 flex items-center justify-center cursor-pointer transition"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <motion.div
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.94, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative w-full max-w-4xl flex flex-col items-center gap-3"
                  >
                    <div className="relative w-full flex items-center justify-center">
                      {combinedGalleryItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setLightboxIndex(
                              (safeLightboxIdx - 1 + combinedGalleryItems.length) %
                                combinedGalleryItems.length
                            );
                          }}
                          aria-label="Previous Portrait"
                          className="absolute left-1 sm:left-3 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/80 text-amber-100 border border-amber-400/50 flex items-center justify-center cursor-pointer transition"
                        >
                          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                      )}

                      <div className="max-h-[70vh] w-full flex items-center justify-center rounded-2xl border border-amber-400/35 bg-[#120A05] p-2 shadow-2xl">
                        <OfflineMediaImage
                          key={`lightbox-${activeLightboxItem.id}`}
                          src={activeLightboxItem.mediaUrl}
                          fallbackSrc="/images/Satguru_ji_02.webp"
                          alt={activeLightboxItem.title}
                          className="max-h-[66vh] max-w-full object-contain rounded-xl"
                        />
                      </div>

                      {combinedGalleryItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setLightboxIndex((safeLightboxIdx + 1) % combinedGalleryItems.length);
                          }}
                          aria-label="Next Portrait"
                          className="absolute right-1 sm:right-3 z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 hover:bg-black/80 text-amber-100 border border-amber-400/50 flex items-center justify-center cursor-pointer transition"
                        >
                          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                        </button>
                      )}
                    </div>

                    <div className="text-center max-w-2xl px-3 space-y-1">
                      <div className="inline-flex items-center gap-2 text-[11px] font-mono text-amber-300/90">
                        <span>
                          {safeLightboxIdx + 1} / {combinedGalleryItems.length}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-lg font-serif font-black text-amber-100 leading-snug">
                        {activeLightboxItem.title}
                      </h4>
                      {activeLightboxItem.description && (
                        <p className="text-xs sm:text-sm font-serif text-amber-200/80 leading-relaxed">
                          {activeLightboxItem.description}
                        </p>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
            )}
          </>
        );
      })()}

      {shareModalTarget && (
        <QuoteCardModal
          isOpen={true}
          onClose={() => setShareModalTarget(null)}
          sakhi={buildSakhiForDoha(shareModalTarget.doha, shareModalTarget.index)}
          initialLanguage={language}
          initialTab={shareModalTarget.tab}
          customBadgeText={`${
            language === 'pb'
              ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ'
              : language === 'en'
              ? 'Satyanaam Mahima'
              : 'सत्यनाम महिमा'
          } • ${shareModalTarget.doha.label[language]}`}
          onLanguageChange={(nextLang) => setLanguage(nextLang)}
        />
      )}
    </div>
  );
};

export default DivineDarshanModule;
