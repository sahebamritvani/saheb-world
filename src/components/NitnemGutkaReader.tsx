import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  Volume2,
  VolumeX,
  Share2,
  Sparkles,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Maximize2,
  Minimize2,
  Music,
  Target,
  Glasses,
  Scroll,
  Heart,
  Copy,
  Sliders,
  CheckCircle2,
  PlusCircle,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Feather,
  Play,
  Pause,
  RotateCcw,
  Wind,
  Layers,
  FileText,
  Compass,
  X,
  Settings,
  ArrowLeft,
  Palette,
  Bookmark,
  BookmarkCheck,
  Disc,
  Highlighter,
  Languages,
  Type,
  Pin,
  Flower2,
  ScrollText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, AppView, SACRED_BRANDING, ReaderCustomTheme, ReaderFontSize, ReaderTarget, NitnemSection, NitnemVersePair } from '../types';
import {
  NITNEM_SECTION_STUBS,
  NITNEM_MASTER_INDEX_DATA,
  MAJOR_GRANTH_CATEGORIES,
  MajorGranthCategory,
  CanonicalMasterSection,
  CanonicalMasterChapter,
  CanonicalMasterSubChapter,
  NitnemMajorCategoryId,
  resolveCanonicalNitnemSectionId,
  getSmartNitnemRecommendation,
  SmartNitnemRecommendation,
  getAllNitnemSectionsSync,
  loadNitnemCategorySections,
  loadAllNitnemSections,
  loadNitnemSectionById,
} from '../data/nitnemData';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  hydrateAdminSlotsFromIndexedDB,
  refreshAdminSlotStoreFromStorage,
} from '../services/adminSlotInjectorStore';
import { ensureSlotBuiltinsLoaded, getSlotItems, SAHEB_SLOT_UPDATED_EVENT } from '../utils/sahebDataStore';
import { devanagariToRoman } from '../utils/textSanitizer';
import { SacredLoader } from './SacredLoader';
import { triggerSacredFlowerShower } from '../services/flowerShower';
import {
  getHaziriState,
  getTodayDateKey,
  isTodayNitnemDone,
  markNitnemSadhanaDone,
  subscribeToHaziri,
  SADHANA_GOAL_EVENT,
  HaziriState,
} from '../services/haziriStore';
import { HaziriModal } from './HaziriModal';
import { translations, getVerseTypeLabel } from '../data/translations';
import { sacredHaptics } from '../services/haptics';
import { useAppTheme, FONT_STYLE_OPTIONS, resolveLineHeightClass, resolveLineHeightNumeric } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { speechReciter, ambientReaderAudio, DhunSoundType } from '../services/audioDhun';
import { AmbientSoundPlayer } from './AmbientSoundPlayer';
import { PothiFlipBook, PothiPageData, PothiStanzaBlock } from './PothiFlipBook';
import { ReadingModeSelector } from './ReadingModeSelector';
import { MasterTopbarPortal } from './MasterFeatureCardLayout';
import { useAutoScroll as _unusedUseAutoScroll, scrollActiveReaderToTop } from '../hooks/useAutoScroll';
import { JaapMalaCounter } from './JaapMalaCounter';
import { SandhukkariGlossaryModal } from './SandhukkariGlossaryModal';
import { SacredMaryadaModal } from './SacredMaryadaModal';
import { ShabadShareModal } from './ShabadShareModal';
import { AcharyaParamparaModal } from './AcharyaParamparaModal';
import { ChoukaAartiVidhiModal } from './ChoukaAartiVidhiModal';
import { SatyanaamBanner, BandagiHandsRoseIcon } from './SacredIcons';
import {
  stripLeadingInvocationBanner,
  stripSingleTrailingBandagiBanner,
} from '../utils/sacredTextCleaners';
import { RehatnamaPreviewModal } from './RehatnamaPreviewModal';
import { DamakhedaRouteModal } from './DamakhedaRouteModal';
import { BackupRestoreModal } from './BackupRestoreModal';
import { TextCorrectionModal } from './TextCorrectionModal';
import { 
  getVerseSteekCommentary, 
  tokenizeVerseLine, 
  VerseSteekCommentary 
} from '../services/kabirSteekEngine';
import { 
  SANDHUKKARI_GLOSSARY, 
  SandhukkariTerm,
  userHighlightService,
  HighlightColor
} from '../services/sandhukkariGlossary';
import { SmartGlossaryTooltip } from './SmartGlossaryTooltip';
import { SmartGlossaryText } from './SmartGlossaryText';

interface NitnemGutkaReaderProps {
  language: Language;
  onSelectLanguage?: (lang: Language) => void;
  onClose?: () => void;
  onOpenSettings?: () => void;
  onNavigateView?: (view: AppView) => void;
  initialSectionId?: string | null;
  onConsumeInitialSection?: () => void;
}

const READER_LOCAL_T: Record<Language, {
  headerTitle: string;
  headerSubtitle: string;
  continuousPath: string;
  pageFlip: string;
  autoScroll: string;
  pause: string;
  speed: string;
  shvasChakra: string;
  ekagrataManan: string;
  shvasChakraDesc: string;
  shvasIn: string;
  shvasHold: string;
  shvasOut: string;
  shvasCalm: string;
  bgDhun: string;
  dhunStop: string;
  tanpura: string;
  flute: string;
  satyanaamResonance: string;
  calmRiver: string;
  showExplanation: string;
  hideBhavarth: string;
  pathProgress: string;
  pad: string;
  targetAchieved: string;
  granthListSelect: string;
  paathAvailable: string;
  prevPage: string;
  nextPage: string;
  prevPath: string;
  nextPath: string;
  estimatedTime: string;
  minute: string;
  textSwaroop: string;
}> = {
  hi: {
    headerTitle: 'नितनेम गुटका साहेब',
    headerSubtitle: 'सतगुरु कबीर साहेब नित्य पाठ, स्तुति, आरती एवं ग्रन्थ संग्रह',
    continuousPath: 'निरंतर प्रवाह पाठ',
    pageFlip: '📖 ३D पोथी पठन (3D Pothi)',
    autoScroll: 'स्वतः स्क्रॉल',
    pause: 'विराम',
    speed: 'गति:',
    shvasChakra: 'दिव्य श्वास चक्र',
    ekagrataManan: 'एकाग्रता मनन',
    shvasChakraDesc: 'वाणियों पर एकाग्र होकर श्वास-श्वास सुमिरन का आनंद लें। चक्र के अनुसार श्वास भरें, रोकें व छोड़ें।',
    shvasIn: '🌬️ श्वास भरें',
    shvasHold: '🧘 श्वास रोकें',
    shvasOut: '💨 श्वास छोड़ें',
    shvasCalm: '✨ शांत स्थिर',
    bgDhun: 'पृष्ठभूमि धुन',
    dhunStop: 'धुन बंद',
    tanpura: 'तानपूरा',
    flute: 'बाँसुरी',
    satyanaamResonance: 'सत्यनाम अनुनाद',
    calmRiver: 'शांत सरिता',
    showExplanation: 'व्याख्या देखें',
    hideBhavarth: 'भावार्थ छिपाएं',
    pathProgress: 'पाठ प्रगति:',
    pad: 'पद',
    targetAchieved: 'लक्ष्य पूर्ण!',
    granthListSelect: 'ग्रन्थ-सूची खण्ड चयन:',
    paathAvailable: 'पाठ उपलब्ध',
    prevPage: 'पिछला पन्ना',
    nextPage: 'अगला पन्ना',
    prevPath: 'पिछला पाठ',
    nextPath: 'अगला पाठ',
    estimatedTime: 'समय:',
    minute: 'मिनट',
    textSwaroop: 'पाठ'
  },
  pb: {
    headerTitle: 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ',
    headerSubtitle: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿੱਤ ਪਾਠ, ਅਸਤੁਤੀ, ਆਰਤੀ ਅਤੇ ਗ੍ਰੰਥ ਸੰਗ੍ਰਹਿ',
    continuousPath: 'ਨਿਰੰਤਰ ਪਾਠ (Scroll)',
    pageFlip: '📖 3D ਪੋਥੀ ਪਾਠ (3D Pothi)',
    autoScroll: 'ਸਵੈ-ਚਾਲਿਤ ਸਕ੍ਰੌਲ',
    pause: 'ਵਿਰਾਮ',
    speed: 'ਗਤੀ:',
    shvasChakra: 'ਦਿਵਯ ਸੁਆਸ ਚੱਕਰ',
    ekagrataManan: 'ਇਕਾਗਰਤਾ ਮਨਨ',
    shvasChakraDesc: 'ਬਾਣੀਆਂ ਤੇ ਇਕਾਗਰ ਹੋ ਕੇ ਸੁਆਸ-ਸੁਆਸ ਸਿਮਰਨ ਦਾ ਆਨੰਦ ਲਓ। ਚੱਕਰ ਅਨੁਸਾਰ ਸੁਆਸ ਭਰੋ, ਰੋਕੋ ਤੇ ਛੱਡੋ।',
    shvasIn: '🌬️ ਸੁਆਸ ਭਰੋ',
    shvasHold: '🧘 ਸੁਆਸ ਰੋਕੋ',
    shvasOut: '💨 ਸੁਆਸ ਛੱਡੋ',
    shvasCalm: '✨ ਸ਼ਾਂਤ ਸਥਿਰ',
    bgDhun: 'ਪਿਛੋਕੜ ਧੁਨੀ',
    dhunStop: 'ਧੁਨੀ ਬੰਦ',
    tanpura: 'ਤਾਨਪੁਰਾ',
    flute: 'ਬੰਸਰੀ',
    satyanaamResonance: 'ਸਤਯਨਾਮ ਅਨੁਨਾਦ',
    calmRiver: 'ਸ਼ਾਂਤ ਸਰਿਤਾ',
    showExplanation: 'ਵਿਆਖਿਆ ਵੇਖੋ',
    hideBhavarth: 'ਭਾਵਾਰਥ ਛੁਪਾਓ',
    pathProgress: 'ਪਾਠ ਪ੍ਰਗਤੀ:',
    pad: 'ਪਦ',
    targetAchieved: 'ਟੀਚਾ ਪੂਰਾ ਹੋਇਆ!',
    granthListSelect: 'ਗ੍ਰੰਥ-ਸੂਚੀ ਖੰਡ ਚੋਣ:',
    paathAvailable: 'ਪਾਠ ਉਪਲਬਧ',
    prevPage: 'ਪਿਛਲਾ ਪੰਨਾ',
    nextPage: 'ਅਗਲਾ ਪੰਨਾ',
    prevPath: 'ਪਿਛਲਾ ਪਾਠ',
    nextPath: 'ਅਗਲਾ ਪਾਠ',
    estimatedTime: 'ਸਮਾਂ:',
    minute: 'ਮਿੰਟ',
    textSwaroop: 'ਪਾਠ'
  },
  en: {
    headerTitle: 'Nitnem Gutka Saheb',
    headerSubtitle: 'Daily Recitations, Prayers, Hymns & Scriptures',
    continuousPath: 'Continuous Scroll',
    pageFlip: 'Page Flip (Panna)',
    autoScroll: 'Auto Scroll',
    pause: 'Pause',
    speed: 'Speed:',
    shvasChakra: 'Divine Breath Cycle',
    ekagrataManan: 'Focus Contemplation',
    shvasChakraDesc: 'Contemplate on the sacred verses with rhythmic breathing. Inhale, hold, and exhale.',
    shvasIn: '🌬️ Inhale',
    shvasHold: '🧘 Hold Breath',
    shvasOut: '💨 Exhale',
    shvasCalm: '✨ Calm & Still',
    bgDhun: 'Background Dhun',
    dhunStop: 'Stop Dhun',
    tanpura: 'Tanpura',
    flute: 'Flute',
    satyanaamResonance: 'Satyanaam Resonance',
    calmRiver: 'Gentle River',
    showExplanation: 'Show Explanation',
    hideBhavarth: 'Hide Meaning',
    pathProgress: 'Progress:',
    pad: 'verses',
    targetAchieved: 'Goal Achieved!',
    granthListSelect: 'Select Scripture Section:',
    paathAvailable: 'recitations available',
    prevPage: 'Previous Page',
    nextPage: 'Next Page',
    prevPath: 'Previous Prayer',
    nextPath: 'Next Prayer',
    estimatedTime: 'Time:',
    minute: 'mins',
    textSwaroop: 'recitations'
  }
};

/**
 * Hook that persists the current scroll position and verse index to localStorage
 * when the user navigates away, and restores it automatically when they return.
 */
export function useNitnemScrollPersistence({
  sectionId,
  viewMode,
  activeVerseIndex,
  versesListLength,
  smoothScrollRef,
  explicitResetRef,
  onRestorePosition
}: {
  sectionId: string;
  viewMode: 'selection' | 'reading';
  activeVerseIndex: number;
  versesListLength: number;
  smoothScrollRef: React.RefObject<HTMLDivElement | null>;
  explicitResetRef?: React.MutableRefObject<string | null>;
  onRestorePosition?: (verseIdx: number, scrollTop: number) => void;
}) {
  const isRestoredRef = useRef<Record<string, boolean>>({});

  // Save current scroll position & verse index to localStorage
  useEffect(() => {
    if (viewMode !== 'reading' || !sectionId) return;

    const saveScrollState = () => {
      try {
        const container = smoothScrollRef.current;
        const rootEl = document.getElementById('root');
        const currentScrollTop = (container ? container.scrollTop : 0) || (rootEl ? rootEl.scrollTop : 0) || window.scrollY || window.pageYOffset || 0;

        const storedRaw = localStorage.getItem('sahebworld_nitnem_scroll_position');
        const stored = storedRaw ? JSON.parse(storedRaw) : {};

        stored[sectionId] = {
          verseIndex: activeVerseIndex,
          scrollTop: Math.round(currentScrollTop),
          timestamp: Date.now()
        };
        stored._activeSectionId = sectionId;

        localStorage.setItem('sahebworld_nitnem_scroll_position', JSON.stringify(stored));
      } catch (e) {
        console.error('Error saving nitnem scroll position:', e);
      }
    };

    const debounceTimer = setTimeout(saveScrollState, 200);
    return () => clearTimeout(debounceTimer);
  }, [sectionId, viewMode, activeVerseIndex, smoothScrollRef]);

  // Persist on navigation away / unmount / beforeunload
  useEffect(() => {
    const handleSaveOnExit = () => {
      if (viewMode !== 'reading' || !sectionId) return;
      try {
        const container = smoothScrollRef.current;
        const rootEl = document.getElementById('root');
        const currentScrollTop = (container ? container.scrollTop : 0) || (rootEl ? rootEl.scrollTop : 0) || window.scrollY || window.pageYOffset || 0;

        const storedRaw = localStorage.getItem('sahebworld_nitnem_scroll_position');
        const stored = storedRaw ? JSON.parse(storedRaw) : {};

        stored[sectionId] = {
          verseIndex: activeVerseIndex,
          scrollTop: Math.round(currentScrollTop),
          timestamp: Date.now()
        };
        stored._activeSectionId = sectionId;

        localStorage.setItem('sahebworld_nitnem_scroll_position', JSON.stringify(stored));
      } catch {}
    };

    window.addEventListener('beforeunload', handleSaveOnExit);
    window.addEventListener('pagehide', handleSaveOnExit);
    return () => {
      handleSaveOnExit();
      window.removeEventListener('beforeunload', handleSaveOnExit);
      window.removeEventListener('pagehide', handleSaveOnExit);
    };
  }, [sectionId, viewMode, activeVerseIndex, smoothScrollRef]);

  // Restore scroll position when user returns to reading view
  useEffect(() => {
    if (viewMode !== 'reading' || !sectionId) return;
    if (explicitResetRef?.current === sectionId) {
      isRestoredRef.current[sectionId] = true;
      explicitResetRef.current = null;
      return;
    }
    if (isRestoredRef.current[sectionId]) return;

    try {
      const storedRaw = localStorage.getItem('sahebworld_nitnem_scroll_position');
      if (!storedRaw) return;
      const stored = JSON.parse(storedRaw);
      const sectionState = stored[sectionId];

      if (sectionState && typeof sectionState.verseIndex === 'number' && sectionState.verseIndex > 0 && sectionState.verseIndex < versesListLength) {
        isRestoredRef.current[sectionId] = true;
        const timer = setTimeout(() => {
          if (onRestorePosition) {
            onRestorePosition(sectionState.verseIndex, sectionState.scrollTop || 0);
          }
        }, 150);
        return () => clearTimeout(timer);
      }
    } catch (e) {
      console.error('Error restoring nitnem scroll position:', e);
    }
  }, [sectionId, viewMode, versesListLength, onRestorePosition, explicitResetRef]);
}

export const NitnemGutkaReader: React.FC<NitnemGutkaReaderProps> = ({
  language: propLanguage,
  onSelectLanguage,
  onClose,
  onOpenSettings,
  onNavigateView,
  initialSectionId,
  onConsumeInitialSection,
}) => {
  const { theme, themeMode, setThemeMode, isDarkMode, globalWallpaper, fontSize, setFontSize, lineHeight, setLineHeight, widthMode, setWidthMode, fontFamily, fontStyle, setFontStyle, activeReadingMode, isAutoScrolling, autoScrollSpeed, setAutoScrollSpeed, startMode7AutoScroll, stopMode7AutoScroll, registerChapterNavigator, keepScreenAwake, setKeepScreenAwake } = useAppTheme();
  const { language: contextLang, setLanguage: contextSetLanguage, t: contextT } = useLanguage();
  const language = propLanguage || contextLang;
  const lang = language;
  const t = translations[lang] || contextT;
  const rt = READER_LOCAL_T[lang] || READER_LOCAL_T.hi;

  const isOpeningVandanaSection = useCallback(
    (sec: Pick<NitnemSection, 'id' | 'chapterNumber'> | null | undefined): boolean =>
      Boolean(sec && (sec.id === '1_vani_0_1' || sec.chapterNumber === 0)),
    []
  );

  // Selected Category filter & Selected Section / Paath (Strictly 67 canonical chapters)
  const [nitnemSections, setNitnemSections] = useState<NitnemSection[]>(() => getAllNitnemSectionsSync());
  const canonicalSections = useMemo(
    () => nitnemSections.filter((s) => !isOpeningVandanaSection(s)),
    [nitnemSections, isOpeningVandanaSection]
  );

  const [isLoadingCategoryData, setIsLoadingCategoryData] = useState<boolean>(false);
  const [selectedGranthCategory, setSelectedGranthCategory] = useState<string>('all');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(() => {
    if (initialSectionId) return resolveCanonicalNitnemSectionId(initialSectionId);
    const initial = getAllNitnemSectionsSync().filter(
      (s) => s.id !== '1_vani_0_1' && s.chapterNumber !== 0
    );
    return initial[0]?.id || NITNEM_SECTION_STUBS[0]?.id || 'prabhat-1';
  });
  const explicitChapterResetRef = useRef<string | null>(null);
  const topLockTimersRef = useRef<number[]>([]);

  // Helper to merge newly loaded sections into state while preserving live edits and injected chapters
  const mergeResolvedSections = useCallback((loaded: NitnemSection[]) => {
    if (!loaded || loaded.length === 0) return;
    setNitnemSections((prev) => {
      const byId = new Map(loaded.map((s) => [s.id, s]));
      const seen = new Set<string>();
      const updated = prev.map((existing) => {
        seen.add(existing.id);
        const resolved = byId.get(existing.id);
        if (resolved && !String(resolved.verses?.[0]?.id ?? '').includes('-placeholder-')) {
          return resolved;
        }
        return existing;
      });
      // Append any newly injected custom sections not present in prev
      for (const s of loaded) {
        if (!seen.has(s.id)) {
          seen.add(s.id);
          updated.push(s);
        }
      }
      return updated;
    });
  }, []);

  // Load selected category / section dynamically on mount or switch
  useEffect(() => {
    let cancelled = false;
    const currentStub = nitnemSections.find((s) => s.id === selectedSectionId);
    const needsAsyncHydration = Boolean(currentStub && String(currentStub.verses?.[0]?.id ?? '').includes('-placeholder-'));

    const loadRequired = async () => {
      if (needsAsyncHydration) {
        setIsLoadingCategoryData(true);
      }
      try {
        if (selectedSectionId) {
          const sec = await loadNitnemSectionById(selectedSectionId);
          if (!cancelled && sec) {
            mergeResolvedSections([sec]);
          }
        }
        if (selectedGranthCategory && selectedGranthCategory !== 'all') {
          const catLoaded = await loadNitnemCategorySections(selectedGranthCategory);
          if (!cancelled) {
            mergeResolvedSections(catLoaded);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoadingCategoryData(false);
        }
      }
    };

    loadRequired();
    return () => {
      cancelled = true;
    };
  }, [selectedGranthCategory, selectedSectionId, mergeResolvedSections]);

  // Immediate IndexedDB hydration + full Nitnem sync on mount (ensures all 67 injected chapters appear right away)
  useEffect(() => {
    let cancelled = false;
    hydrateAdminSlotsFromIndexedDB()
      .then(() => loadAllNitnemSections())
      .then((allLoaded) => {
        if (!cancelled) {
          setNitnemSections(allLoaded);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNitnemSections(getAllNitnemSectionsSync());
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Live refresh when Admin Data Injector injects or purges Slot #1 without page reload
  const [haziriModalState, setHaziriModalState] = useState<HaziriState>(() => getHaziriState());
  const [showNitnemHaziriModal, setShowNitnemHaziriModal] = useState<boolean>(false);
  const [showNitnemOverview, setShowNitnemOverview] = useState<boolean>(false);

  useEffect(() => {
    const unsubHz = subscribeToHaziri((hz) => {
      setHaziriModalState(hz);
    });
    return () => unsubHz();
  }, []);

  useEffect(() => {
    const handleAdminSlotsUpdated = () => {
      setNitnemSections(getAllNitnemSectionsSync());
      loadAllNitnemSections()
        .then((allLoaded) => {
          setNitnemSections(allLoaded);
        })
        .catch(() => {});
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === 'saheb_world_injected_data_v1' ||
        e.key === 'saheb_world_injected_data' ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        refreshAdminSlotStoreFromStorage();
        handleAdminSlotsUpdated();
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleAdminSlotsUpdated);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleAdminSlotsUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleAdminSlotsUpdated);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleAdminSlotsUpdated);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleAdminSlotsUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleAdminSlotsUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Reader Settings (Persisted in localStorage + synced with ThemeContext)
  const [readerTheme, setReaderTheme] = useState<ReaderCustomTheme>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_reader_theme') as ReaderCustomTheme | null;
      if (saved) return saved === ('comfort' as any) ? ('netra' as ReaderCustomTheme) : saved;
    } catch {}
    if (themeMode === 'mystic_dark' || themeMode === 'amrit_neel' || themeMode === 'flow_state') {
      return 'black';
    }
    return 'mool';
  });
  const [fontSizeLevel, setFontSizeLevel] = useState<ReaderFontSize>(fontSize);

  const changeReaderTheme = (thm: ReaderCustomTheme) => {
    const normalized = (thm as string) === 'comfort' ? ('netra' as ReaderCustomTheme) : thm;
    setReaderTheme(normalized);
    const thmStr = String(normalized);
    const isDarkTheme = thmStr === 'black' || thmStr === 'dark' || thmStr === 'netra' || thmStr === 'midnight' || thmStr === 'deep_sepia';
    try {
      localStorage.setItem('sahebworld_reader_theme', thmStr);
      localStorage.setItem('sahebworld_night_mode', String(isDarkTheme));
      window.dispatchEvent(new CustomEvent('sahebworld_reader_theme_changed', { detail: { theme: thmStr } }));
    } catch {}
    setThemeMode(isDarkTheme ? 'mystic_dark' : 'bhojpatra');
  };

  // Reading Modes: Continuous vs Page Flip (synced with Unified Settings)
  const [isPageFlipMode, setIsPageFlipMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_reading_framework') === 'flip';
    } catch {
      return false;
    }
  });
  const [currentReadingMode, setCurrentReadingMode] = useState<string>(() => {
    try {
      return localStorage.getItem('sahebworld_reading_framework') === 'flip' ? 'pothi' : 'scroll';
    } catch {
      return 'scroll';
    }
  });
  const [isTriLanguageView, setIsTriLanguageView] = useState<boolean>(false);
  const [pageFlipIndex, setPageFlipIndex] = useState<number>(0);

  // Sikhworld Style View Mode: Selection Grid vs Actual Reader
  const [viewMode, setViewMode] = useState<'selection' | 'reading'>(() =>
    initialSectionId ? 'reading' : 'selection'
  );

  useEffect(() => {
    if (!initialSectionId) return;
    setSelectedGranthCategory('all');
    setSelectedSectionId(resolveCanonicalNitnemSectionId(initialSectionId));
    setViewMode('reading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onConsumeInitialSection?.();
  }, [initialSectionId, onConsumeInitialSection]);

  useEffect(() => {
    const handleOpenSection = (e: Event) => {
      const secId = (e as CustomEvent<{ sectionId?: string }>).detail?.sectionId;
      if (!secId) return;
      setSelectedGranthCategory('all');
      setSelectedSectionId(resolveCanonicalNitnemSectionId(secId));
      setViewMode('reading');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('sahebworld_open_nitnem_section', handleOpenSection as EventListener);
    return () => {
      window.removeEventListener('sahebworld_open_nitnem_section', handleOpenSection as EventListener);
    };
  }, []);

  // Auto-Advance / Auto-Scroll & Pure Vani (Sirf Vani Auto-Path)
  const isAutoPlaying = activeReadingMode === 'autoplay';
  const [isPureVaniMode, setIsPureVaniMode] = useState<boolean>(false);
  const [isAudioPaused, setIsAudioPaused] = useState<boolean>(false);

  const [pathContinuityMode, setPathContinuityMode] = useState<'full-path' | 'single-chapter'>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_nitnem_path_continuity');
      return saved === 'single-chapter' ? 'single-chapter' : 'full-path';
    } catch {
      return 'full-path';
    }
  });
  const [completedNextSectionInfo, setCompletedNextSectionInfo] = useState<{
    id: string;
    title: { hi: string; pb: string; en: string };
    chapterNumber: number;
    totalInGranth: number;
  } | null>(null);
  const prevBhavarthBeforePureRef = useRef<boolean>(true);
  const startedDhunByPureRef = useRef<boolean>(false);
  const playbackSessionRef = useRef<number>(0);
  const playbackFallbackTimerRef = useRef<number | null>(null);
  const activePlaybackCoordRef = useRef<{ verseIdx: number; lineIdx: number }>({ verseIdx: 0, lineIdx: 0 });

  const handleModeSelect = (modeId: string) => {
    setCurrentReadingMode(modeId);
    sacredHaptics.lightTap();
    if (modeId === 'pure_vani') {
      stopMode7AutoScroll(false);
      enterPureVaniMode();
      return;
    }
    if (isPureVaniMode) {
      exitPureVaniMode(false);
    }
    switch (modeId) {
      case 'scroll':
        setIsPageFlipMode(false);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(true);
        setShowBhavarthGlobal(false);
        setIsSanthiyaMode(false);
        break;
      case 'pothi':
        setIsPageFlipMode(true);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(false);
        setIsSanthiyaMode(false);
        break;
      case 'parallel':
        setIsPageFlipMode(false);
        setShowBhavarthGlobal(true);
        setVerseBhavarthOverrides({});
        setIsSanthiyaMode(false);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(false);
        break;
      case 'zen':
        setIsZenMode(true);
        setViewMode('reading');
        setIsPageFlipMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(false);
        setIsSanthiyaMode(false);
        break;
      case 'larivaar':
        setIsLarivaarMode(true);
        setIsPageFlipMode(false);
        setIsZenMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(false);
        setIsSanthiyaMode(false);
        break;
      case 'visraam':
        setIsVisraamHighlightEnabled(true);
        setIsPageFlipMode(false);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        stopMode7AutoScroll(false);
        setIsSanthiyaMode(false);
        break;
      case 'autoplay':
        setIsPageFlipMode(false);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        setIsSanthiyaMode(false);
        startMode7AutoScroll();
        break;
      case 'swadhyay':
        setIsPageFlipMode(false);
        setShowBhavarthGlobal(true);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        stopMode7AutoScroll(false);
        setIsSanthiyaMode(false);
        break;
      case 'akhand':
        setIsPageFlipMode(false);
        setIsZenMode(false);
        setIsLarivaarMode(false);
        setIsVisraamHighlightEnabled(false);
        setIsSanthiyaMode(false);
        startMode7AutoScroll(1.5);
        if (!isFullBaniAudioPlaying) {
          handleToggleFullBaniAudio();
        }
        break;
      default:
        break;
    }
  };

  // Divya Shvas Chakra (Breathing Guide)
  const [showBreathingGuide, setShowBreathingGuide] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'hold-out'>('inhale');

  useEffect(() => {
    if (!showBreathingGuide) return;
    const interval = setInterval(() => {
      setBreathPhase(prev => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        if (prev === 'exhale') return 'hold-out';
        return 'inhale';
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [showBreathingGuide]);

  // Synchronize local states with global context settings
  useEffect(() => {
    setFontSizeLevel(fontSize);
  }, [fontSize]);

  const handleSetLocalFontSizeLevel = (level: ReaderFontSize) => {
    setFontSizeLevel(level);
    setFontSize(level);
  };

  const [selectedTarget, setSelectedTarget] = useState<ReaderTarget>(0); // 0 = Full path
  const [isLineGuideActive, setIsLineGuideActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_focus_ruler') === 'true';
    } catch {
      return false;
    }
  });
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [isZenMode, setIsZenMode] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('sahebworld:zen-mode-change', {
          detail: { active: isZenMode && viewMode === 'reading' },
        })
      );
    }
  }, [isZenMode, viewMode]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sahebworld:zen-mode-change', { detail: { active: false } }));
      }
    };
  }, []);
  const [isBackgroundDhunPlaying, setIsBackgroundDhunPlaying] = useState<boolean>(false);
  const [dhunSound, setDhunSound] = useState<DhunSoundType>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_nitnem_dhun_sound');
      if (saved === 'satyanaam' || saved === 'tanpura' || saved === 'flute' || saved === 'stream') {
        return saved;
      }
    } catch {}
    return 'satyanaam';
  });
  const [activeVerseIndex, setActiveVerseIndex] = useState<number>(0);
  const [readingProgressCount, setReadingProgressCount] = useState<number>(1);
  const [readVersesSet, setReadVersesSet] = useState<Set<number | string>>(new Set([1]));
  const [playingVoiceVerseId, setPlayingVoiceVerseId] = useState<number | string | null>(null);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [showBhavarthGlobal, setShowBhavarthGlobal] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_show_bhavarth') !== 'false';
    } catch {
      return true;
    }
  });
  const [verseBhavarthOverrides, setVerseBhavarthOverrides] = useState<Record<string | number, boolean>>({});
  const [pinnedVerseId, setPinnedVerseId] = useState<string | number | null>(null);
  const [showQuickNav, setShowQuickNav] = useState<boolean>(false);
  const [scrollProgressPercent, setScrollProgressPercent] = useState<number>(0);

  // --- FULL-SCREEN READING MODE (Browser Full-Screen API + Dynamic Header/Footer Hiding) ---
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    return typeof document !== 'undefined' ? !!document.fullscreenElement : false;
  });

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = typeof document !== 'undefined' ? !!document.fullscreenElement : false;
      setIsFullscreen(active);
    };
    const handleCustomFullscreen = (e: any) => {
      if (typeof e.detail?.isFullscreen === 'boolean') {
        setIsFullscreen(e.detail.isFullscreen);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('sahebworld:fullscreen-change', handleCustomFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('sahebworld:fullscreen-change', handleCustomFullscreen);
    };
  }, []);

  const toggleFullscreen = () => {
    const willBeFullscreen = !isFullscreen;
    setIsFullscreen(willBeFullscreen);
    window.dispatchEvent(new CustomEvent('sahebworld:fullscreen-change', { detail: { isFullscreen: willBeFullscreen } }));

    if (typeof document !== 'undefined') {
      if (willBeFullscreen) {
        // Request fullscreen on documentElement so GlobalMode7Controller (#global-mode7-topbar) stays inside the Top Layer
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          elem.requestFullscreen().catch(() => {});
        } else if ((elem as any).webkitRequestFullscreen) {
          (elem as any).webkitRequestFullscreen();
        }
      } else {
        if (document.fullscreenElement) {
          if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else if ((document as any).webkitExitFullscreen) {
            (document as any).webkitExitFullscreen();
          }
        }
      }
    }
  };

  // --- TAP-TO-MEAN & STEEK / COMMENTARY STATES ---
  const [selectedGlossaryTerm, setSelectedGlossaryTerm] = useState<SandhukkariTerm | null>(null);
  const [glossaryTargetRect, setGlossaryTargetRect] = useState<DOMRect | null>(null);
  const [fullDetailGlossaryTerm, setFullDetailGlossaryTerm] = useState<SandhukkariTerm | null>(null);
  const [showAllGlossaryModal, setShowAllGlossaryModal] = useState<boolean>(false);
  const [showMaryadaModal, setShowMaryadaModal] = useState<boolean>(false);
  const [glossarySearchQuery, setGlossarySearchQuery] = useState<string>('');
  const [verseTabs, setVerseTabs] = useState<Record<string | number, 'bhavarth' | 'steek' | 'shabdarth'>>({});
  const [verseScriptMode, setVerseScriptMode] = useState<Record<string | number, 'hi' | 'pb' | 'en' | 'tri'>>({});

  // --- AUDIO RECITATION & SANTHIYA PRONUNCIATION STATES ---
  const [isFullBaniAudioPlaying, setIsFullBaniAudioPlaying] = useState<boolean>(false);
  const [activeRecitingVerseIdx, setActiveRecitingVerseIdx] = useState<number | null>(null);
  const [activeRecitingLineIdx, setActiveRecitingLineIdx] = useState<number | null>(null);
  const [isSanthiyaMode, setIsSanthiyaMode] = useState<boolean>(false);
  const [santhiyaActiveWord, setSanthiyaActiveWord] = useState<string | null>(null);
  const [audioSpeedLevel, setAudioSpeedLevel] = useState<number>(() => speechReciter.getRate() || 1.0);

  // --- LARIVAAR, VISRAAM & GRAPHICS SHARING STATES ---
  const [isLarivaarMode, setIsLarivaarMode] = useState<boolean>(false);
  const [isVisraamHighlightEnabled, setIsVisraamHighlightEnabled] = useState<boolean>(true);
  const [sharingVerse, setSharingVerse] = useState<NitnemVersePair | null>(null);

  // --- DAMAKHEDA SPECIAL MODAL STATES ---
  const [showAcharyaModal, setShowAcharyaModal] = useState<boolean>(false);
  const [showRehatnamaModal, setShowRehatnamaModal] = useState<boolean>(false);
  const [showChoukaVidhiModal, setShowChoukaVidhiModal] = useState<boolean>(false);
  const [showRouteModal, setShowRouteModal] = useState<boolean>(false);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);
  const [showCorrectionModal, setShowCorrectionModal] = useState<boolean>(false);
  const [correctionVerseText, setCorrectionVerseText] = useState<string>('');
  const [liveVaultCounts, setLiveVaultCounts] = useState<{ vansh: number; rehatnama: number }>(() => {
    try {
      ensureSlotBuiltinsLoaded(40);
      ensureSlotBuiltinsLoaded(58);
      return {
        vansh: getSlotItems(40).length,
        rehatnama: getSlotItems(58).length,
      };
    } catch {
      return { vansh: 16, rehatnama: 0 };
    }
  });

  useEffect(() => {
    const refreshLiveShortcuts = () => {
      try {
        ensureSlotBuiltinsLoaded(40);
        ensureSlotBuiltinsLoaded(58);
        setLiveVaultCounts({
          vansh: getSlotItems(40).length,
          rehatnama: getSlotItems(58).length,
        });
      } catch {}
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, refreshLiveShortcuts);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refreshLiveShortcuts);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refreshLiveShortcuts);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, refreshLiveShortcuts);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refreshLiveShortcuts);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refreshLiveShortcuts);
    };
  }, []);

  const navigateFromShortcutModal = useCallback(
    (targetView: AppView) => {
      if (onNavigateView) {
        onNavigateView(targetView);
        return;
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: { view: targetView } }));
      }
    },
    [onNavigateView]
  );

  // --- INDEX COLLAPSIBLE & FEATURE TOGGLE STATES ---
  const [isIndexSectionCollapsed, setIsIndexSectionCollapsed] = useState<boolean>(false);
  const [collapsedIndexSections, setCollapsedIndexSections] = useState<Record<string | number, boolean>>({});

  const toggleAllIndexSections = () => {
    sacredHaptics.lightTap();
    const allSectionIds = filteredGranthSuchi.map((s) => s.sectionId);
    const areAllCollapsed = allSectionIds.every((id) => collapsedIndexSections[id]);
    if (areAllCollapsed) {
      setCollapsedIndexSections({});
    } else {
      const nextMap: Record<string | number, boolean> = {};
      allSectionIds.forEach((id) => { nextMap[id] = true; });
      setCollapsedIndexSections(nextMap);
    }
  };

  const toggleSingleIndexSection = (secId: string | number) => {
    sacredHaptics.lightTap();
    setCollapsedIndexSections(prev => ({
      ...prev,
      [secId]: !prev[secId]
    }));
  };

  // --- SMART TIME & PURNIMA SUGGESTION + DAILY HAZIRI STATE ---
  const [smartRecommendation, setSmartRecommendation] = useState<SmartNitnemRecommendation>(() =>
    getSmartNitnemRecommendation()
  );
  const [haziriMarkedToday, setHaziriMarkedToday] = useState<boolean>(() => isTodayNitnemDone());
  const [haziriStreak, setHaziriStreak] = useState<number>(() => getHaziriState().currentStreak);
  const [justCompletedHaziriPath, setJustCompletedHaziriPath] = useState<boolean>(false);
  const celebratedEndSectionsRef = useRef<Set<string>>(new Set());

  const [dailySakhisDone, setDailySakhisDone] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(`sahebworld_sadhana_progress_${getTodayDateKey()}`);
      return raw ? Number(JSON.parse(raw)?.sakhisDone || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [dailyPaceTarget, setDailyPaceTarget] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('sahebworld_target_pace'));
      return saved > 0 ? saved : 21;
    } catch {
      return 21;
    }
  });

  useEffect(() => {
    const syncSmart = () => setSmartRecommendation(getSmartNitnemRecommendation());
    const interval = window.setInterval(syncSmart, 60000);
    const syncHaziri = () => {
      setHaziriMarkedToday(isTodayNitnemDone());
      setHaziriStreak(getHaziriState().currentStreak);
      try {
        const raw = localStorage.getItem(`sahebworld_sadhana_progress_${getTodayDateKey()}`);
        setDailySakhisDone(raw ? Number(JSON.parse(raw)?.sakhisDone || 0) : 0);
      } catch {}
    };
    const syncPace = (e: Event) => {
      const targetVal = Number((e as CustomEvent).detail?.target || localStorage.getItem('sahebworld_target_pace') || 21);
      if (targetVal > 0) setDailyPaceTarget(targetVal);
    };
    const unsub = subscribeToHaziri(syncHaziri);
    window.addEventListener(SADHANA_GOAL_EVENT, syncHaziri);
    window.addEventListener('sahebworld_target_pace_changed', syncPace as EventListener);
    return () => {
      window.clearInterval(interval);
      unsub();
      window.removeEventListener(SADHANA_GOAL_EVENT, syncHaziri);
      window.removeEventListener('sahebworld_target_pace_changed', syncPace as EventListener);
    };
  }, []);

  // --- KEEP SCREEN AWAKE (GLOBAL WAKE LOCK SYNCED WITH THEMECONTEXT & MODE #7) ---
  const toggleKeepScreenAwake = () => {
    sacredHaptics.lightTap();
    const next = !keepScreenAwake;
    setKeepScreenAwake(next);
    try {
      localStorage.setItem('sahebworld_nitnem_wakelock', String(next));
    } catch {}
  };

  useEffect(() => {
    const syncBhavarth = (e: Event) => {
      const detail = (e as CustomEvent<{ show?: boolean; showBhavarth?: boolean }>).detail;
      if (typeof detail?.show === 'boolean') {
        setShowBhavarthGlobal(detail.show);
      } else if (typeof detail?.showBhavarth === 'boolean') {
        setShowBhavarthGlobal(detail.showBhavarth);
      } else {
        try {
          setShowBhavarthGlobal(localStorage.getItem('sahebworld_show_bhavarth') !== 'false');
        } catch {}
      }
      setVerseBhavarthOverrides({});
    };
    const syncWakeLock = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail?.enabled === 'boolean') {
        setKeepScreenAwake(detail.enabled);
      } else {
        try {
          setKeepScreenAwake(localStorage.getItem('sahebworld_nitnem_wakelock') !== 'false');
        } catch {}
      }
    };
    const syncFocusRuler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (typeof detail?.enabled === 'boolean') {
        setIsLineGuideActive(detail.enabled);
      } else {
        try {
          setIsLineGuideActive(localStorage.getItem('sahebworld_focus_ruler') === 'true');
        } catch {}
      }
    };
    window.addEventListener('sahebworld_bhavarth_changed', syncBhavarth as EventListener);
    window.addEventListener('sahebworld_wakelock_changed', syncWakeLock as EventListener);
    window.addEventListener('sahebworld_focus_ruler_changed', syncFocusRuler as EventListener);
    return () => {
      window.removeEventListener('sahebworld_bhavarth_changed', syncBhavarth as EventListener);
      window.removeEventListener('sahebworld_wakelock_changed', syncWakeLock as EventListener);
      window.removeEventListener('sahebworld_focus_ruler_changed', syncFocusRuler as EventListener);
      speechReciter.stop();
      ambientReaderAudio.stop();
    };
  }, []);

  const getActiveVerseTab = (verseId: string | number): 'bhavarth' | 'steek' | 'shabdarth' => {
    return verseTabs[verseId] || 'bhavarth';
  };

  const setVerseTab = (verseId: string | number, tab: 'bhavarth' | 'steek' | 'shabdarth') => {
    setVerseTabs(prev => ({ ...prev, [verseId]: tab }));
  };

  // --- GLOBAL SCRIPT / LIPI STATE (FIX BAR CONTROL) ---
  const [globalScriptMode, setGlobalScriptMode] = useState<'hi' | 'pb' | 'en' | 'tri'>((language as 'hi' | 'pb' | 'en') || 'hi');

  // Synchronize lipi script with active language and clear per-verse script overrides
  React.useEffect(() => {
    if (language && (language === 'hi' || language === 'pb' || language === 'en')) {
      setGlobalScriptMode(language);
      setVerseScriptMode({});
    }
  }, [language]);

  const handleSwitchNitnemLanguage = useCallback(
    (nextLang: Language) => {
      sacredHaptics.lightTap();
      if (onSelectLanguage) {
        onSelectLanguage(nextLang);
      }
      contextSetLanguage(nextLang);
      setGlobalScriptMode(nextLang);
      setVerseScriptMode({});
    },
    [onSelectLanguage, contextSetLanguage]
  );

  const getVerseScript = (verseId: string | number): 'hi' | 'pb' | 'en' | 'tri' => {
    if (verseScriptMode[verseId]) return verseScriptMode[verseId];
    return globalScriptMode;
  };

  const setVerseScript = (verseId: string | number, script: 'hi' | 'pb' | 'en' | 'tri') => {
    setVerseScriptMode(prev => ({ ...prev, [verseId]: script }));
  };

  // Check if a specific verse's bhavarth is currently visible
  const isVerseBhavarthVisible = (verseId: string | number): boolean => {
    if (isPureVaniMode) {
      return false;
    }

    if (verseBhavarthOverrides[verseId] !== undefined) {
      return verseBhavarthOverrides[verseId];
    }
    return showBhavarthGlobal;
  };

  // Toggle individual verse's bhavarth visibility (दिखाओ / छुपाओ)
  const toggleSingleVerseBhavarth = (verseId: string | number) => {
    const currentVal = isVerseBhavarthVisible(verseId);
    setVerseBhavarthOverrides(prev => ({
      ...prev,
      [verseId]: !currentVal
    }));
  };

  // Toggle all bhavarths across the unified chapter & persist in localStorage
  const toggleAllBhavarth = () => {
    sacredHaptics.lightTap();
    const nextVal = !showBhavarthGlobal;
    setShowBhavarthGlobal(nextVal);
    setVerseBhavarthOverrides({});
    try {
      localStorage.setItem('sahebworld_show_bhavarth', String(nextVal));
      window.dispatchEvent(new CustomEvent('sahebworld_bhavarth_changed', { detail: { show: nextVal, showBhavarth: nextVal } }));
    } catch {}
  };

  // --- NEW TOP FEATURES: Mala Counter, Sacred Bookmarks & Resume Last Read ---
  const [showMalaModal, setShowMalaModal] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<Array<{ sectionId: string; verseId: string | number; title: string; time: number }>>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_sacred_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastReadPosition, setLastReadPosition] = useState<{ sectionId: string; verseIndex: number; title: string; timestamp: number } | null>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_last_read_nitnem');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Save last read position & sync chapter progress cleanly (0-100%, chapter-labeled)
  useEffect(() => {
    if (viewMode === 'reading' && selectedSectionId) {
      const currentSec = canonicalSections.find((s) => s.id === selectedSectionId);
      if (currentSec) {
        const rawIdx = canonicalSections.findIndex((s) => s.id === selectedSectionId);
        const totalChaps = Math.max(1, canonicalSections.length);
        const secTitle = currentSec.title[lang] || currentSec.title.hi;
        const pos = {
          sectionId: selectedSectionId,
          verseIndex: activeVerseIndex,
          title: secTitle,
          timestamp: Date.now()
        };
        setLastReadPosition(pos);
        try {
          localStorage.setItem('sahebworld_last_read_nitnem', JSON.stringify(pos));
          const chapLabel = rawIdx >= 0
            ? (lang === 'pb'
                ? `ਅਧਿਆਇ ${rawIdx + 1}/${totalChaps}: ${secTitle}`
                : lang === 'en'
                ? `Chapter ${rawIdx + 1}/${totalChaps}: ${secTitle}`
                : `अध्याय ${rawIdx + 1}/${totalChaps}: ${secTitle}`)
            : secTitle;
          const verseArr = currentSec.verses || [];
          const verseItem = verseArr[activeVerseIndex] || verseArr[0];
          const sampleLines = verseItem?.lines?.[lang] || verseItem?.lines?.hi || [];
          const sampleText = sampleLines.join(' ');
          const computedPct = verseArr.length > 0
            ? Math.round(((activeVerseIndex + 1) / verseArr.length) * 100)
            : 0;
          const clampedPct = Math.min(100, Math.max(0, scrollProgressPercent > 0 ? scrollProgressPercent : computedPct));
          localStorage.setItem('sahebworld_current_reading_title', chapLabel);
          localStorage.setItem('sahebworld_current_reading_text', sampleText.slice(0, 140));
          localStorage.setItem('sahebworld_current_reading_progress', String(clampedPct));
          window.dispatchEvent(new CustomEvent('sahebworld_current_reading_updated'));
        } catch {}
      }
    }
  }, [selectedSectionId, activeVerseIndex, viewMode, lang, canonicalSections, scrollProgressPercent]);

  // Save bookmarks
  const toggleBookmark = (verse: NitnemVersePair) => {
    const isBookmarked = bookmarks.some(b => b.sectionId === selectedSectionId && b.verseId === verse.id);
    let updated: typeof bookmarks;
    if (isBookmarked) {
      updated = bookmarks.filter(b => !(b.sectionId === selectedSectionId && b.verseId === verse.id));
    } else {
      updated = [
        ...bookmarks,
        {
          sectionId: selectedSectionId,
          verseId: verse.id,
          title: `${currentSection.title[lang] || currentSection.title.hi} - ${getVerseTypeLabel(verse.type || 'doha', verse.id, lang)}`,
          time: Date.now()
        }
      ];
    }
    setBookmarks(updated);
    try {
      localStorage.setItem('sahebworld_sacred_bookmarks', JSON.stringify(updated));
    } catch {}
  };

  // Synchronize settings from AdvancedReadingSuiteModal and other global controllers
  useEffect(() => {
    if (activeReadingMode === 'autoplay') {
      setCurrentReadingMode('autoplay');
      setIsPageFlipMode(false);
    }
  }, [activeReadingMode]);

  useEffect(() => {
    const handleFramework = (e: Event) => {
      const fw = (e as CustomEvent).detail?.framework;
      if (fw) {
        setCurrentReadingMode(fw === 'flip' ? 'pothi' : fw);
        setIsPageFlipMode(fw === 'flip');
        setIsSanthiyaMode(false);
        if (fw === 'parallel') {
          setShowBhavarthGlobal(true);
          setVerseBhavarthOverrides({});
        }
        if (fw === 'scroll' || fw === 'flip' || fw === 'parallel') {
          setIsZenMode(false);
          setIsLarivaarMode(false);
          setIsVisraamHighlightEnabled(false);
        }
      }
    };

    const handleAutoScrollToggle = (e: Event) => {
      const active = (e as CustomEvent).detail?.active;
      if (active) {
        setCurrentReadingMode('autoplay');
      }
    };

    const handleAutoScrollSpeed = (e: Event) => {
      const speed = (e as CustomEvent).detail?.speed;
      if (speed !== undefined) {
        setAutoScrollSpeed(speed);
      }
    };

    const handleTheme = (e: Event) => {
      const thm = (e as CustomEvent).detail?.theme;
      if (thm) {
        setReaderTheme(thm);
      }
    };

    const handleTargetPace = (e: Event) => {
      const target = (e as CustomEvent).detail?.target;
      if (target !== undefined) {
        setSelectedTarget(target);
      }
    };

    const handleToggleZen = (e: Event) => {
      const explicit = (e as CustomEvent).detail?.active;
      setIsZenMode((prev) => {
        const next = typeof explicit === 'boolean' ? explicit : !prev;
        if (next) {
          setCurrentReadingMode('zen');
          setViewMode('reading');
          setIsPageFlipMode(false);
          setIsLarivaarMode(false);
          setIsVisraamHighlightEnabled(false);
          setIsSanthiyaMode(false);
        } else {
          setCurrentReadingMode((curr) => (curr === 'zen' ? 'scroll' : curr));
        }
        return next;
      });
    };

    const handleToggleLarivaar = (e: Event) => {
      const explicit = (e as CustomEvent).detail?.active;
      setIsLarivaarMode((prev) => {
        const next = typeof explicit === 'boolean' ? explicit : !prev;
        if (next) setCurrentReadingMode('larivaar');
        return next;
      });
    };

    const handleToggleVisraam = (e: Event) => {
      const explicit = (e as CustomEvent).detail?.active;
      setIsVisraamHighlightEnabled((prev) => {
        const next = typeof explicit === 'boolean' ? explicit : !prev;
        if (next) setCurrentReadingMode('visraam');
        return next;
      });
    };

    window.addEventListener('sahebworld_framework_changed', handleFramework as EventListener);
    window.addEventListener('sahebworld_autoscroll_toggled', handleAutoScrollToggle as EventListener);
    window.addEventListener('sahebworld_autoscroll_speed_changed', handleAutoScrollSpeed as EventListener);
    window.addEventListener('sahebworld_reader_theme_changed', handleTheme as EventListener);
    window.addEventListener('sahebworld_target_pace_changed', handleTargetPace as EventListener);
    window.addEventListener('sahebworld_toggle_zen_mode', handleToggleZen);
    window.addEventListener('sahebworld_toggle_larivaar_mode', handleToggleLarivaar);
    window.addEventListener('sahebworld_toggle_visraam_mode', handleToggleVisraam);

    return () => {
      window.removeEventListener('sahebworld_framework_changed', handleFramework as EventListener);
      window.removeEventListener('sahebworld_autoscroll_toggled', handleAutoScrollToggle as EventListener);
      window.removeEventListener('sahebworld_autoscroll_speed_changed', handleAutoScrollSpeed as EventListener);
      window.removeEventListener('sahebworld_reader_theme_changed', handleTheme as EventListener);
      window.removeEventListener('sahebworld_target_pace_changed', handleTargetPace as EventListener);
      window.removeEventListener('sahebworld_toggle_zen_mode', handleToggleZen);
      window.removeEventListener('sahebworld_toggle_larivaar_mode', handleToggleLarivaar);
      window.removeEventListener('sahebworld_toggle_visraam_mode', handleToggleVisraam);
    };
  }, []);

  const [isScrolledDown, setIsScrolledDown] = useState<boolean>(false);

  // Resume last read action
  const handleResumeLastRead = () => {
    if (!lastReadPosition) return;
    setSelectedSectionId(lastReadPosition.sectionId);
    setActiveVerseIndex(lastReadPosition.verseIndex);
    setViewMode('reading');
    setTimeout(() => {
      scrollToVerse(lastReadPosition.verseIndex);
    }, 250);
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const smoothScrollRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  // Filtered sections by Granth category (strictly 67 canonical chapters)
  const filteredSections = useMemo(() => {
    if (selectedGranthCategory === 'all') {
      return canonicalSections;
    }
    return canonicalSections.filter(s => s.majorCategoryId === selectedGranthCategory);
  }, [selectedGranthCategory, canonicalSections]);

  const MASTER_SECTION_TO_CAT_ID: Record<string, NitnemMajorCategoryId> = {
    prabhat: 'prabhat-path',
    sandhya: 'sandhya-path',
    gayatri: 'gayatri',
    poono: 'poonam-mahatmya',
    chalisa: 'chalisa',
    barahmasi: 'barahmasi',
    teesa: 'teesa-yantra',
  };

  const localizedBookTitle =
    NITNEM_MASTER_INDEX_DATA.granth[language] || NITNEM_MASTER_INDEX_DATA.granth.hi;

  // Filtered Granth Suchi strictly from src/data/nitnem_master_index.json
  const filteredGranthSuchi = useMemo<CanonicalMasterSection[]>(() => {
    if (selectedGranthCategory === 'all') {
      return NITNEM_MASTER_INDEX_DATA.sections;
    }
    return NITNEM_MASTER_INDEX_DATA.sections.filter(
      (s) => MASTER_SECTION_TO_CAT_ID[s.sectionId] === selectedGranthCategory
    );
  }, [selectedGranthCategory]);

  // Active section data with canonical alias normalization
  const currentSection = useMemo<NitnemSection>(() => {
    const resolvedId = resolveCanonicalNitnemSectionId(selectedSectionId);
    let found =
      canonicalSections.find((s) => s.id === resolvedId || s.id === selectedSectionId) ||
      nitnemSections.find((s) => s.id === resolvedId || s.id === selectedSectionId);
    if (!found && resolvedId) {
      const normalized = resolvedId.toLowerCase().replace(/[-_]/g, '');
      found = canonicalSections.find(
        (s) => s.id.toLowerCase().replace(/[-_]/g, '') === normalized
      );
    }

    if (found) return found;

    const categoryFallback =
      selectedGranthCategory !== 'all'
        ? canonicalSections.find((s) => s.majorCategoryId === selectedGranthCategory)
        : undefined;

    return categoryFallback || canonicalSections[0] || {
      id: resolvedId || 'prabhat-1',
      majorCategoryId: (selectedGranthCategory !== 'all' ? selectedGranthCategory : 'prabhat-path') as NitnemSection['majorCategoryId'],
      title: {
        hi: 'नितनेम गुटका साहेब',
        pb: 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ',
        en: 'Nitnem Gutka Saheb',
      },
      subtitle: {
        hi: 'नए पावन पाठ हेतु आरक्षित रिक्त स्थान',
        pb: 'ਨਵੇਂ ਪਾਵਨ ਪਾਠ ਲਈ ਰਾਖਵੀਂ ਖਾਲੀ ਥਾਂ',
        en: 'Clean space reserved for upcoming sacred Path text',
      },
      totalVerses: 0,
      verses: [],
    };
  }, [selectedSectionId, selectedGranthCategory, canonicalSections, nitnemSections]);

  const versesList = useMemo<NitnemVersePair[]>(() => {
    if (currentSection?.verses && currentSection.verses.length > 0) {
      return currentSection.verses;
    }
    return [];
  }, [currentSection]);

  // Category-scoped ordered Granth sub-chapter sequence (strictly canonical 67 chapters)
  const getGranthPlaylistContext = (sectionId: string) => {
    const sec = canonicalSections.find(s => s.id === sectionId) || currentSection;
    if (!sec) {
      return {
        granthSections: [] as NitnemSection[],
        currentIndex: 0,
        totalCount: 0,
        nextSection: null as NitnemSection | null,
      };
    }
    const granthSections = canonicalSections.filter(s => s.majorCategoryId === sec.majorCategoryId);
    const idx = granthSections.findIndex(s => s.id === sec.id);
    const safeIdx = idx >= 0 ? idx : 0;
    const nextSec = safeIdx < granthSections.length - 1 ? granthSections[safeIdx + 1] : null;
    return {
      granthSections,
      currentIndex: safeIdx,
      totalCount: granthSections.length,
      nextSection: nextSec,
    };
  };

  const granthContext = useMemo(() => {
    return getGranthPlaylistContext(currentSection.id);
  }, [currentSection, canonicalSections]);

  // Peaceful gentle flower shower only when arriving at a populated final chapter of a major Nitnem path
  useEffect(() => {
    if (
      viewMode === 'reading' &&
      versesList.length > 0 &&
      !granthContext.nextSection &&
      currentSection?.id &&
      !celebratedEndSectionsRef.current.has(currentSection.id)
    ) {
      celebratedEndSectionsRef.current.add(currentSection.id);
      const timer = window.setTimeout(() => {
        triggerSacredFlowerShower();
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [viewMode, versesList.length, granthContext.nextSection, currentSection?.id]);

  const handleMarkNitnemPathHaziri = () => {
    const pathName =
      MAJOR_GRANTH_CATEGORIES.find((c) => c.id === currentSection.majorCategoryId)?.title[language] ||
      currentSection.title[language] ||
      currentSection.title.hi;
    const nextState = markNitnemSadhanaDone(pathName);
    setHaziriMarkedToday(true);
    setHaziriStreak(nextState.currentStreak);
    setJustCompletedHaziriPath(true);
    triggerSacredFlowerShower();
    sacredHaptics.lightTap();
  };

  const cycleQuickFontSize = (direction: 1 | -1) => {
    const order: ReaderFontSize[] = ['small', 'normal', 'medium', 'large', 'xlarge'];
    const currentIdx = order.indexOf(fontSizeLevel);
    const safeIdx = currentIdx === -1 ? 1 : currentIdx;
    const nextIdx = Math.max(0, Math.min(order.length - 1, safeIdx + direction));
    handleSetLocalFontSizeLevel(order[nextIdx]);
    sacredHaptics.lightTap();
  };

  // Live refs so async audio playback & speed changes always access fresh data
  const versesListRef = useRef<NitnemVersePair[]>(versesList);
  versesListRef.current = versesList;
  const currentSectionRef = useRef(currentSection);
  currentSectionRef.current = currentSection;
  const pathContinuityModeRef = useRef<'full-path' | 'single-chapter'>(pathContinuityMode);
  pathContinuityModeRef.current = pathContinuityMode;
  const isPureVaniModeRef = useRef<boolean>(isPureVaniMode);
  isPureVaniModeRef.current = isPureVaniMode;
  const languageRef = useRef<Language>(language);
  languageRef.current = language;
  const globalScriptModeRef = useRef<'hi' | 'pb' | 'en' | 'tri'>(globalScriptMode);
  globalScriptModeRef.current = globalScriptMode;
  const verseScriptModeRef = useRef<Record<string | number, 'hi' | 'pb' | 'en' | 'tri'>>(verseScriptMode);
  verseScriptModeRef.current = verseScriptMode;
  const audioSpeedLevelRef = useRef<number>(audioSpeedLevel);
  audioSpeedLevelRef.current = audioSpeedLevel;

  // Automatic restore callback for scroll position and active verse
  const handleRestoreScrollPosition = useCallback((verseIdx: number, savedScrollTop: number) => {
    setActiveVerseIndex(verseIdx);
    const cardEl = document.getElementById(`verse-card-${versesList[verseIdx]?.id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (savedScrollTop > 0) {
      if (smoothScrollRef.current) {
        smoothScrollRef.current.scrollTo({ top: savedScrollTop, behavior: 'smooth' });
      }
      window.scrollTo({ top: savedScrollTop, behavior: 'smooth' });
    }
  }, [versesList]);

  // Persistent scroll position & active verse hook
  useNitnemScrollPersistence({
    sectionId: selectedSectionId,
    viewMode,
    activeVerseIndex,
    versesListLength: versesList.length,
    smoothScrollRef,
    explicitResetRef: explicitChapterResetRef,
    onRestorePosition: handleRestoreScrollPosition
  });

  const pinnedVerse = useMemo(() => {
    if (!pinnedVerseId) return null;
    return versesList.find(v => v.id === pinnedVerseId) || null;
  }, [versesList, pinnedVerseId]);

  const pothiPagesCountRef = useRef<number>(1);

  // --- FRAMER MOTION SWIPE GESTURE NAVIGATION FOR BANI VERSES & CHAPTERS ---
  const handleFramerMotionDragEnd = (_: any, info: any) => {
    const swipeThreshold = 50;
    const velocityThreshold = 0.2;
    
    // Prioritize horizontal swipe over vertical scroll
    if (Math.abs(info.offset.y) > Math.abs(info.offset.x)) return;

    const totalFlipPages = Math.max(1, pothiPagesCountRef.current);

    // Swipe Left (Go to Next Verse, Page, or Next Section)
    if ((info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold)) {
      if (isPageFlipMode) {
        if (pageFlipIndex >= totalFlipPages - 1) {
          handleNextSection();
        } else {
          setPageFlipIndex(prev => Math.min(totalFlipPages - 1, prev + 1));
        }
      } else {
        if (activeVerseIndex >= versesList.length - 1) {
          handleNextSection();
        } else {
          scrollToVerse(Math.min(versesList.length - 1, activeVerseIndex + 1));
        }
      }
      sacredHaptics.lightTap();
    } 
    // Swipe Right (Go to Previous Verse, Page, or Previous Section)
    else if ((info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold)) {
      if (isPageFlipMode) {
        if (pageFlipIndex <= 0) {
          handlePrevSection();
        } else {
          setPageFlipIndex(prev => Math.max(0, prev - 1));
        }
      } else {
        if (activeVerseIndex <= 0) {
          handlePrevSection();
        } else {
          scrollToVerse(Math.max(0, activeVerseIndex - 1));
        }
      }
      sacredHaptics.lightTap();
    }
  };

  // --- ARROW KEY & VOLUME NAVIGATION ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'AudioVolumeUp') {
        e.preventDefault();
        scrollToVerse(Math.max(0, activeVerseIndex - 1));
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'AudioVolumeDown') {
        e.preventDefault();
        scrollToVerse(Math.min(versesList.length - 1, activeVerseIndex + 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVerseIndex, versesList.length]);

  // Current section index in canonical 67-chapter Nitnem sequence (-1 if viewing Opening Vandana)
  const currentOverallIndex = useMemo(() => {
    return canonicalSections.findIndex(s => s.id === currentSection.id);
  }, [currentSection.id, canonicalSections]);

  // Hard instant top-lock when switching chapters (prevents up-then-down snap bug)
  const lockReaderToTopInstant = useCallback(() => {
    topLockTimersRef.current.forEach((id) => window.clearTimeout(id));
    topLockTimersRef.current = [];

    const forceZeroAll = () => {
      const candidates: Array<HTMLElement | null> = [
        smoothScrollRef.current,
        containerRef.current,
        document.getElementById('nitnem-smooth-scroll-container'),
        document.getElementById('nitnem-gutka-reader-root'),
        document.getElementById('root'),
        document.documentElement,
        document.body,
      ];
      for (const el of candidates) {
        if (!el) continue;
        const prevBehavior = el.style.scrollBehavior;
        el.style.scrollBehavior = 'auto';
        el.scrollTop = 0;
        if (typeof el.scrollTo === 'function') {
          try {
            el.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          } catch {
            el.scrollTop = 0;
          }
        }
        el.style.scrollBehavior = prevBehavior;
      }
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      } catch {
        window.scrollTo(0, 0);
      }
    };

    forceZeroAll();
    requestAnimationFrame(() => forceZeroAll());
    topLockTimersRef.current.push(window.setTimeout(forceZeroAll, 60));
    topLockTimersRef.current.push(window.setTimeout(forceZeroAll, 160));
    setActiveVerseIndex(0);
    setScrollProgressPercent(0);
  }, []);

  useEffect(() => {
    return () => {
      topLockTimersRef.current.forEach((id) => window.clearTimeout(id));
      topLockTimersRef.current = [];
    };
  }, []);

  // Handle section switch & viewMode changes: immediately lock scroll to top
  useEffect(() => {
    if (viewMode === 'reading') {
      lockReaderToTopInstant();
    } else {
      scrollActiveReaderToTop(containerRef.current, 'instant');
    }
    setSelectedLineId(null);
  }, [selectedSectionId, viewMode, lockReaderToTopInstant]);

  // Also re-lock top right after async Nitnem chapter data finishes hydrating
  const prevLoadingCategoryRef = useRef(isLoadingCategoryData);
  useEffect(() => {
    if (prevLoadingCategoryRef.current && !isLoadingCategoryData && viewMode === 'reading') {
      lockReaderToTopInstant();
    }
    prevLoadingCategoryRef.current = isLoadingCategoryData;
  }, [isLoadingCategoryData, viewMode, lockReaderToTopInstant]);

  // Smooth manual scroll tracking without layout jitter
  const handleContainerScroll = () => {
    const container = (isZenMode || isFullscreen) ? containerRef.current : smoothScrollRef.current;
    const rootEl = document.getElementById('root');
    const scrollTop = (container ? container.scrollTop : 0) || (rootEl ? rootEl.scrollTop : 0) || window.scrollY || window.pageYOffset || 0;
    const scrollHeight = (container ? container.scrollHeight : 0) || (rootEl ? rootEl.scrollHeight : 0) || document.documentElement.scrollHeight;
    const clientHeight = (container ? container.clientHeight : 0) || (rootEl ? rootEl.clientHeight : 0) || window.innerHeight;

    setIsScrolledDown(scrollTop > 120);

    if (scrollHeight > clientHeight) {
      const pct = Math.min(100, Math.max(0, Math.round((scrollTop / (scrollHeight - clientHeight)) * 100)));
      setScrollProgressPercent(pct);
    }

    // Identify active verse/stanza based on scroll position smoothly
    const cards = document.querySelectorAll<HTMLElement>('[data-verse-card]');
    cards.forEach((card, idx) => {
      const cardRect = card.getBoundingClientRect();
      if (cardRect.top <= 180 && cardRect.bottom >= 40) {
        setActiveVerseIndex(idx);
      }
    });
  };

  // Window & fullscreen container scroll listener for reading mode
  useEffect(() => {
    if (viewMode !== 'reading') return;
    window.addEventListener('scroll', handleContainerScroll, { passive: true });
    const rootEl = document.getElementById('root');
    const readerEl = containerRef.current;
    if (rootEl) {
      rootEl.addEventListener('scroll', handleContainerScroll, { passive: true });
    }
    if (readerEl) {
      readerEl.addEventListener('scroll', handleContainerScroll, { passive: true });
    }
    return () => {
      window.removeEventListener('scroll', handleContainerScroll);
      if (rootEl) {
        rootEl.removeEventListener('scroll', handleContainerScroll);
      }
      if (readerEl) {
        readerEl.removeEventListener('scroll', handleContainerScroll);
      }
    };
  }, [viewMode, isFullscreen, isZenMode]);

  // When user manually scrolls/wheels the container, pause auto-scroll
  const handleManualScrollStart = () => {
    // Keep auto-playing active unless manually toggled via Settings or floating play bar
  };

  // Smooth programmatic scroll to specific verse stanza
  const scrollToVerse = (idx: number) => {
    if (idx < 0 || idx >= versesList.length) return;
    setActiveVerseIndex(idx);
    handleMarkVerseRead(versesList[idx]?.id);
    if (idx === 0) {
      scrollToContainerTop();
      return;
    }
    const cardEl = document.getElementById(`verse-card-${versesList[idx]?.id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToContainerTop = () => {
    sacredHaptics.lightTap();
    scrollActiveReaderToTop((isZenMode || isFullscreen) ? containerRef.current : smoothScrollRef.current, 'smooth');
    const readerRoot = document.getElementById('nitnem-gutka-reader-root');
    if (readerRoot) {
      readerRoot.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const topBanner = document.getElementById('nitnem-reading-top-header');
    if (topBanner) {
      topBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveVerseIndex(0);
  };

  useEffect(() => {
    const handleGlobalTop = () => {
      scrollToContainerTop();
    };
    window.addEventListener('sahebworld:scroll-to-top', handleGlobalTop);
    return () => window.removeEventListener('sahebworld:scroll-to-top', handleGlobalTop);
  }, []);

  const handleSelectSection = (sectionId: string, options?: { autoPlayAudio?: boolean }) => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    playbackSessionRef.current += 1;
    const scheduledToken = playbackSessionRef.current;
    if (playbackFallbackTimerRef.current) {
      window.clearTimeout(playbackFallbackTimerRef.current);
      playbackFallbackTimerRef.current = null;
    }
    speechReciter.stop();
    setIsFullBaniAudioPlaying(false);
    setIsAudioPaused(false);
    setActiveRecitingVerseIdx(null);
    setActiveRecitingLineIdx(null);
    setCompletedNextSectionInfo(null);
    activePlaybackCoordRef.current = { verseIdx: 0, lineIdx: 0 };

    const canonicalId = resolveCanonicalNitnemSectionId(sectionId);
    explicitChapterResetRef.current = canonicalId;
    try {
      const storedRaw = localStorage.getItem('sahebworld_nitnem_scroll_position');
      const stored = storedRaw ? JSON.parse(storedRaw) : {};
      stored[canonicalId] = { verseIndex: 0, scrollTop: 0, timestamp: Date.now() };
      stored._activeSectionId = canonicalId;
      localStorage.setItem('sahebworld_nitnem_scroll_position', JSON.stringify(stored));
    } catch {}

    setSelectedSectionId(canonicalId);
    setActiveVerseIndex(0);
    setPageFlipIndex(0);
    setReadVersesSet(new Set([1]));
    setReadingProgressCount(1);
    setScrollProgressPercent(0);
    lockReaderToTopInstant();

    if (options?.autoPlayAudio || isPureVaniModeRef.current) {
      playbackFallbackTimerRef.current = window.setTimeout(() => {
        if (playbackSessionRef.current !== scheduledToken) return;
        playBaniFromCoord(0, 0);
      }, 180);
    }
  };

  const handleNextSection = () => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (currentOverallIndex < 0 && canonicalSections.length > 0) {
      handleSelectSection(canonicalSections[0].id);
      return;
    }
    if (currentOverallIndex < canonicalSections.length - 1) {
      const nextSec = canonicalSections[currentOverallIndex + 1];
      handleSelectSection(nextSec.id);
    }
  };

  const handlePrevSection = () => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (currentOverallIndex > 0) {
      const prevSec = canonicalSections[currentOverallIndex - 1];
      handleSelectSection(prevSec.id);
    }
  };

  // --- TRANQUILITY BREATHING CYCLE TIMER ---
  useEffect(() => {
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        if (prev === 'exhale') return 'hold-out';
        return 'inhale';
      });
    }, 4000); // 4s per phase
    return () => clearInterval(interval);
  }, []);

  // --- REGISTER GLOBAL MODE #7 CHAPTER NAVIGATOR ---
  const nitnemNavStateRef = useRef({
    currentOverallIndex,
    totalSections: canonicalSections.length,
    isPageFlipMode,
    versesLength: isPageFlipMode ? pothiPagesCountRef.current : versesList.length,
    isLoadingCategoryData,
    isFullBaniAudioPlaying,
    handleNextSection,
  });
  nitnemNavStateRef.current = {
    currentOverallIndex,
    totalSections: canonicalSections.length,
    isPageFlipMode,
    versesLength: isPageFlipMode ? pothiPagesCountRef.current : versesList.length,
    isLoadingCategoryData,
    isFullBaniAudioPlaying,
    handleNextSection,
  };

  useEffect(() => {
    if (viewMode !== 'reading') {
      return registerChapterNavigator(null);
    }
    return registerChapterNavigator({
      preferredContainerRef: (isZenMode || isFullscreen) ? containerRef : smoothScrollRef,
      hasNextChapter: () =>
        nitnemNavStateRef.current.currentOverallIndex < nitnemNavStateRef.current.totalSections - 1,
      goToNextChapter: () => nitnemNavStateRef.current.handleNextSection(),
      isPageFlipActive: () => nitnemNavStateRef.current.isPageFlipMode,
      onPageFlipNext: () => {
        let didAdvance = false;
        setPageFlipIndex((prev) => {
          if (prev < nitnemNavStateRef.current.versesLength - 1) {
            didAdvance = true;
            return prev + 1;
          }
          return prev;
        });
        return didAdvance;
      },
      isContentLoading: () => nitnemNavStateRef.current.isLoadingCategoryData,
      isScrollYielded: () => nitnemNavStateRef.current.isFullBaniAudioPlaying,
    });
  }, [viewMode, isZenMode, isFullscreen, registerChapterNavigator, selectedSectionId, versesList.length, isPageFlipMode]);

  // --- KEYBOARD SHORTCUTS FOR PAGE FLIP ---
  useEffect(() => {
    if (!isPageFlipMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const maxPage = Math.max(0, pothiPagesCountRef.current - 1);
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setPageFlipIndex((prev) => Math.min(maxPage, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setPageFlipIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPageFlipMode, selectedSectionId, versesList.length]);

  // Font size resolver (Devanagari/Gurmukhi mobile-safe scale)
  const getFontSizeClass = (level: ReaderFontSize) => {
    switch (level) {
      case 'small': return 'text-lg sm:text-xl';
      case 'normal': return 'text-xl sm:text-2xl';
      case 'medium': return 'text-2xl sm:text-3xl';
      case 'large': return 'text-[1.65rem] sm:text-4xl';
      case 'xlarge': return 'text-3xl sm:text-5xl';
      case 'xl': return 'text-3xl sm:text-5xl md:text-6xl';
      case 'elderly': return 'text-3xl xs:text-4xl sm:text-6xl font-black';
      default: return 'text-xl sm:text-2xl';
    }
  };

  const getLineHeightClass = (lh: any) => {
    return resolveLineHeightClass(lh);
  };

  const getLineGapClasses = (lh: any): { lineBox: string; divider: string } => {
    switch (lh) {
      case '1x':
        return { lineBox: 'my-0.5 py-1', divider: 'my-0.5' };
      case '1.25x':
      case 'small':
        return { lineBox: 'my-1 py-1.5', divider: 'my-1' };
      case '1.75x':
        return { lineBox: 'my-3 py-2.5', divider: 'my-3' };
      case '2x':
      case 'large':
        return { lineBox: 'my-4 py-3.5', divider: 'my-4' };
      case '1.5x':
      case 'medium':
      default:
        return { lineBox: 'my-2 py-2', divider: 'my-2' };
    }
  };

  const getWidthClass = (mode: 'narrow' | 'medium' | 'wide') => {
    switch (mode) {
      case 'narrow': return 'w-full mx-auto';
      case 'medium': return 'w-full mx-auto';
      case 'wide': return 'w-full mx-auto';
      default: return 'w-full mx-auto';
    }
  };

  // Theme styling resolver
  const getThemeStyles = (themeName: ReaderCustomTheme) => {
    const hasWp = Boolean(globalWallpaper);
    switch (themeName) {
      case 'mool':
      case 'light':
      default:
        return {
          wrapperBg: hasWp ? 'bg-transparent' : (isDarkMode ? 'bg-[#12100E]' : 'bg-[#faf7ee]'),
          cardBg: hasWp
            ? (isDarkMode ? 'bg-zinc-900/78 backdrop-blur-md' : 'bg-[#fffdf9]/84 backdrop-blur-md')
            : (isDarkMode ? 'bg-[#1e1a16]' : 'bg-[#fffef9]'),
          cardBorder: isDarkMode ? 'border-amber-500/25' : 'border-[#d6be8a]/70',
          textColor: isDarkMode ? 'text-[#f8fafc]' : 'text-[#26180a]',
          accentText: isDarkMode ? 'text-[#fbbf24]' : 'text-[#8b2500]',
          subText: isDarkMode ? 'text-[#e2d9c8]' : 'text-[#5c4328]',
          highlightBg: isDarkMode ? 'bg-[#78350f]/35' : 'bg-[#fef3c7]/70',
          badgeBg: isDarkMode ? 'bg-[#382c1e] text-[#fcd34d]' : 'bg-[#f5ebd2] text-[#8b2500]',
          lineGuideColor: 'bg-amber-500/20 border-y-2 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
          toolbarBg: hasWp
            ? (isDarkMode ? 'bg-zinc-900/86 border-amber-500/25 backdrop-blur-md' : 'bg-[#fffdf9]/88 border-[#d6be8a]/70 backdrop-blur-md')
            : (isDarkMode ? 'bg-[#1e1a16]/95 border-[#3d3326]' : 'bg-[#fffef9]/95 border-[#e6dcbe]'),
          controlGroupBg: hasWp
            ? (isDarkMode ? 'bg-zinc-950/75 border-amber-500/20' : 'bg-[#faf7ee]/82 border-[#d6be8a]/60')
            : (isDarkMode ? 'bg-[#1a1612]/90 border-[#3d3326]/60' : 'bg-[#faf7ee]/90 border-[#e6dcbe]/60'),
          btnActive: isDarkMode ? 'bg-[#f59e0b] text-[#09090b] shadow-sm font-black' : 'bg-[#8B2500] text-white shadow-sm',
          btnInactive: isDarkMode ? 'text-[#e2d9c8] hover:bg-zinc-700/50' : 'text-[#5c4328] hover:bg-amber-100/70',
          selectBg: isDarkMode ? 'bg-zinc-900/90 text-[#f8fafc] border-amber-500/25' : 'bg-[#fffdf9]/90 text-[#26180a] border-[#d6be8a]/70'
        };
      case 'pothi':
      case 'sepia':
        return {
          wrapperBg: hasWp ? 'bg-transparent' : (isDarkMode ? 'bg-[#1c140b]' : 'bg-[#f4ead1]'),
          cardBg: hasWp
            ? (isDarkMode ? 'bg-[#261b0e]/82 backdrop-blur-md' : 'bg-[#fbf4e1]/84 backdrop-blur-md')
            : (isDarkMode ? 'bg-[#2c2012]' : 'bg-[#fbf4e1]'),
          cardBorder: isDarkMode ? 'border-[#b8860b]/45' : 'border-[#c4a668]/75',
          textColor: isDarkMode ? 'text-[#fef3c7]' : 'text-[#2e1a07]',
          accentText: isDarkMode ? 'text-[#fbbf24]' : 'text-[#8b2500]',
          subText: isDarkMode ? 'text-[#fde68a]' : 'text-[#5c3a18]',
          highlightBg: isDarkMode ? 'bg-[#713f12]/45' : 'bg-[#f7e7bf]',
          badgeBg: isDarkMode ? 'bg-[#451a03] text-[#fef08a]' : 'bg-[#efe0b9] text-[#703c0a]',
          lineGuideColor: 'bg-[rgba(217,119,6,0.12)] border-y-2 border-amber-600/35',
          toolbarBg: hasWp
            ? (isDarkMode ? 'bg-[#261b0e]/88 border-[#b8860b]/45 backdrop-blur-md' : 'bg-[#fbf4e1]/90 border-[#c4a668]/75 backdrop-blur-md')
            : (isDarkMode ? 'bg-[#2c2012]/95 border-[#b8860b]/40' : 'bg-[#fbf4e1]/95 border-[#d6be8a]/65'),
          controlGroupBg: hasWp
            ? (isDarkMode ? 'bg-[#1c140b]/80 border-[#b8860b]/30' : 'bg-[#f4ead1]/84 border-[#c4a668]/50')
            : (isDarkMode ? 'bg-[#20180e]/90 border-[#b8860b]/20' : 'bg-[#f4ead1]/90 border-[#d6be8a]/40'),
          btnActive: isDarkMode ? 'bg-[#fbbf24] text-[#261b0e] shadow-sm font-black' : 'bg-[#8B2500] text-white shadow-sm',
          btnInactive: isDarkMode ? 'text-[#fde68a] hover:bg-[#451a03]/50' : 'text-[#5c3a18] hover:bg-[#f2e2b8]',
          selectBg: isDarkMode ? 'bg-[#261b0e]/90 text-[#fef3c7] border-[#b8860b]/40' : 'bg-[#fbf4e1]/90 text-[#2e1a07] border-[#c4a668]/60'
        };
      case 'black':
      case 'dark':
        return {
          wrapperBg: hasWp ? 'bg-transparent' : 'bg-[#09090b]',
          cardBg: hasWp ? 'bg-[#0c0c10]/80 backdrop-blur-md' : 'bg-[#121215]',
          cardBorder: 'border-amber-400/25',
          textColor: 'text-[#f8fafc]',
          accentText: 'text-[#fbbf24]',
          subText: 'text-[#d4d4d8]',
          highlightBg: 'bg-[#27272a]/85',
          badgeBg: 'bg-[#18181b] text-[#fbbf24] border border-[#3f3f46]',
          lineGuideColor: 'bg-amber-500/15 border-y-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.25)]',
          toolbarBg: hasWp ? 'bg-[#0c0c10]/88 border-amber-400/25 backdrop-blur-md shadow-inner' : 'bg-[#121215]/95 border-[#27272a] shadow-inner',
          controlGroupBg: hasWp ? 'bg-[#18181b]/80 border-[#3f3f46]' : 'bg-[#18181b] border-[#27272a]',
          btnActive: 'bg-[#f59e0b] text-[#09090b] shadow-sm font-black',
          btnInactive: 'text-[#d4d4d8] hover:bg-[#27272a] hover:text-[#f8fafc]',
          selectBg: 'bg-[#18181b]/90 text-[#f8fafc] border-[#3f3f46]'
        };
      case 'netra':
      case 'comfort':
        return {
          wrapperBg: hasWp ? 'bg-transparent' : 'bg-[#101f17]',
          cardBg: hasWp ? 'bg-[#12261c]/82 backdrop-blur-md' : 'bg-[#172a20]',
          cardBorder: 'border-[#34d399]/35',
          textColor: 'text-[#ecfdf5]',
          accentText: 'text-[#6ee7b7]',
          subText: 'text-[#a7f3d0]',
          highlightBg: 'bg-[#064e3b]/60',
          badgeBg: 'bg-[#064e3b] text-[#6ee7b7] border border-[#059669]',
          lineGuideColor: 'bg-emerald-400/20 border-y-2 border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.3)]',
          toolbarBg: hasWp ? 'bg-[#12261c]/88 border-[#34d399]/35 backdrop-blur-md shadow-inner' : 'bg-[#172a20]/95 border-[#294a3a] shadow-inner',
          controlGroupBg: hasWp ? 'bg-[#0e1d15]/80 border-[#294a3a]' : 'bg-[#101f17] border-[#294a3a]',
          btnActive: 'bg-[#34d399] text-[#0b1912] shadow-sm font-black',
          btnInactive: 'text-[#a7f3d0] hover:bg-[#294a3a] hover:text-[#ecfdf5]',
          selectBg: 'bg-[#101f17]/90 text-[#ecfdf5] border-[#294a3a]'
        };
    }
  };

  // Handle Category Select
  const handleSelectCategory = (categoryId: string) => {
    setSelectedGranthCategory(categoryId);
    
    // Automatically select the first canonical section of the new category
    const categorySections = categoryId === 'all' 
      ? canonicalSections 
      : canonicalSections.filter(s => s.majorCategoryId === categoryId);
    
    if (categorySections.length > 0) {
      handleSelectSection(categorySections[0].id);
    }
  };

  const currentThemeStyle = getThemeStyles(readerTheme);

  // Background dhun toggle
  const handleToggleBackgroundDhun = (sound?: DhunSoundType) => {
    const targetSound = sound || dhunSound;
    if (isBackgroundDhunPlaying && (!sound || sound === dhunSound)) {
      ambientReaderAudio.stop();
      setIsBackgroundDhunPlaying(false);
      startedDhunByPureRef.current = false;
    } else {
      setDhunSound(targetSound);
      try {
        localStorage.setItem('sahebworld_nitnem_dhun_sound', targetSound);
      } catch {}
      ambientReaderAudio.start(targetSound);
      setIsBackgroundDhunPlaying(true);
    }
  };

  const handleChangeDhunSound = (sound: DhunSoundType) => {
    setDhunSound(sound);
    try {
      localStorage.setItem('sahebworld_nitnem_dhun_sound', sound);
    } catch {}
    if (isBackgroundDhunPlaying) {
      ambientReaderAudio.start(sound);
    }
  };

  const handleTogglePathContinuity = () => {
    sacredHaptics.lightTap();
    const nextMode = pathContinuityMode === 'full-path' ? 'single-chapter' : 'full-path';
    setPathContinuityMode(nextMode);
    pathContinuityModeRef.current = nextMode;
    try {
      localStorage.setItem('sahebworld_nitnem_path_continuity', nextMode);
    } catch {}
  };

  const handleCycleDhunInPureVani = () => {
    sacredHaptics.lightTap();
    if (!isBackgroundDhunPlaying) {
      ambientReaderAudio.setVolume(0.24);
      ambientReaderAudio.start('satyanaam');
      setDhunSound('satyanaam');
      try { localStorage.setItem('sahebworld_nitnem_dhun_sound', 'satyanaam'); } catch {}
      setIsBackgroundDhunPlaying(true);
      startedDhunByPureRef.current = true;
    } else if (dhunSound === 'satyanaam') {
      ambientReaderAudio.setVolume(0.24);
      ambientReaderAudio.start('tanpura');
      setDhunSound('tanpura');
      try { localStorage.setItem('sahebworld_nitnem_dhun_sound', 'tanpura'); } catch {}
    } else {
      ambientReaderAudio.stop();
      setIsBackgroundDhunPlaying(false);
      startedDhunByPureRef.current = false;
    }
  };

  // Audio voice recitation for single verse
  const handlePlayVoice = (verse: NitnemVersePair) => {
    if (playingVoiceVerseId === verse.id) {
      speechReciter.stop();
      setPlayingVoiceVerseId(null);
    } else {
      if (isFullBaniAudioPlaying) {
        setIsFullBaniAudioPlaying(false);
      }
      setPlayingVoiceVerseId(verse.id);
      const linesText = verse.lines[language]?.join(' ') || verse.lines.hi.join(' ');
      speechReciter.speak(
        linesText,
        language,
        () => setPlayingVoiceVerseId(null),
        (err) => {
          console.warn('Speech synthesis error:', err);
          setPlayingVoiceVerseId(null);
        }
      );
    }
  };

  // --- FULL BANI SEQUENTIAL AUDIO RECITATION WITH AUDIO-SYNCED SCROLL, PAUSE & SPEED ---
  const stopAllAudioPlayback = useCallback(() => {
    playbackSessionRef.current += 1;
    if (playbackFallbackTimerRef.current) {
      window.clearTimeout(playbackFallbackTimerRef.current);
      playbackFallbackTimerRef.current = null;
    }
    speechReciter.stop();
    setIsFullBaniAudioPlaying(false);
    setIsAudioPaused(false);
    setActiveRecitingVerseIdx(null);
    setActiveRecitingLineIdx(null);
    setCompletedNextSectionInfo(null);
  }, []);

  const enterPureVaniMode = (startIdx?: number) => {
    sacredHaptics.lightTap();
    if (viewMode !== 'reading') {
      setViewMode('reading');
    }
    if (!isPureVaniMode) {
      prevBhavarthBeforePureRef.current = showBhavarthGlobal;
    }
    setIsPureVaniMode(true);
    isPureVaniModeRef.current = true;
    setCurrentReadingMode('pure_vani');
    setIsPageFlipMode(false);
    setIsZenMode(false);
    setIsSanthiyaMode(false);
    setShowBhavarthGlobal(false);
    setVerseBhavarthOverrides({});
    stopMode7AutoScroll(false);
    setPinnedVerseId(null);
    setCompletedNextSectionInfo(null);

    // Start soothing Satyanaam Dhun (or user's selected Dhun) gently beneath voice recitation
    if (!isBackgroundDhunPlaying) {
      const targetDhun = dhunSound || 'satyanaam';
      ambientReaderAudio.setVolume(0.24);
      ambientReaderAudio.start(targetDhun);
      setIsBackgroundDhunPlaying(true);
      startedDhunByPureRef.current = true;
    } else {
      ambientReaderAudio.setVolume(0.24);
    }

    const targetIdx = startIdx !== undefined ? startIdx : activeVerseIndex;
    const enterToken = playbackSessionRef.current;
    window.setTimeout(() => {
      if (playbackSessionRef.current !== enterToken) return;
      playBaniFromCoord(targetIdx, 0);
    }, viewMode !== 'reading' ? 160 : 40);
  };

  const exitPureVaniMode = (resetReadingMode: boolean = true) => {
    sacredHaptics.lightTap();
    stopAllAudioPlayback();
    if (startedDhunByPureRef.current) {
      ambientReaderAudio.stop();
      setIsBackgroundDhunPlaying(false);
      startedDhunByPureRef.current = false;
    }
    ambientReaderAudio.setVolume(0.45);
    setShowBhavarthGlobal(prevBhavarthBeforePureRef.current);
    setIsPureVaniMode(false);
    isPureVaniModeRef.current = false;
    if (resetReadingMode && currentReadingMode === 'pure_vani') {
      setCurrentReadingMode('scroll');
    }
  };

  const handleTogglePureVaniMode = () => {
    if (isPureVaniMode) {
      exitPureVaniMode(true);
    } else {
      enterPureVaniMode(viewMode === 'reading' ? activeVerseIndex : 0);
    }
  };

  const playBaniFromCoord = (startVerseIdx: number, startLineIdx: number = 0) => {
    playbackSessionRef.current += 1;
    const sessionToken = playbackSessionRef.current;

    if (playbackFallbackTimerRef.current) {
      window.clearTimeout(playbackFallbackTimerRef.current);
      playbackFallbackTimerRef.current = null;
    }

    speechReciter.stop();
    speechReciter.setRate(audioSpeedLevelRef.current);
    setPlayingVoiceVerseId(null);
    setIsFullBaniAudioPlaying(true);
    setIsAudioPaused(false);
    setCompletedNextSectionInfo(null);

    const reciteAt = (vIdx: number, lIdx: number) => {
      if (playbackSessionRef.current !== sessionToken) return;

      const list = versesListRef.current;
      if (!list || list.length === 0) {
        setIsFullBaniAudioPlaying(false);
        setIsAudioPaused(false);
        setActiveRecitingVerseIdx(null);
        setActiveRecitingLineIdx(null);
        setCompletedNextSectionInfo(null);
        return;
      }

      if (vIdx < 0 || vIdx >= list.length) {
        const liveSection = currentSectionRef.current;
        const { nextSection, currentIndex, totalCount } = getGranthPlaylistContext(liveSection?.id);

        if (pathContinuityModeRef.current === 'full-path' && nextSection && (nextSection.verses?.length ?? 0) > 0) {
          setIsAudioPaused(false);
          setActiveRecitingVerseIdx(null);
          setActiveRecitingLineIdx(null);
          setCompletedNextSectionInfo(null);
          playbackFallbackTimerRef.current = window.setTimeout(() => {
            if (playbackSessionRef.current !== sessionToken) return;
            handleSelectSection(nextSection.id, { autoPlayAudio: true });
          }, 900);
          return;
        }

        setIsFullBaniAudioPlaying(false);
        setIsAudioPaused(false);
        setActiveRecitingVerseIdx(null);
        setActiveRecitingLineIdx(null);
        if (nextSection) {
          setCompletedNextSectionInfo({
            id: nextSection.id,
            title: nextSection.title,
            chapterNumber: currentIndex + 2,
            totalInGranth: totalCount,
          });
        } else {
          setCompletedNextSectionInfo(null);
        }
        return;
      }

      const verse = list[vIdx];
      if (!verse) {
        reciteAt(vIdx + 1, 0);
        return;
      }

      const activeLang = languageRef.current;
      const script = verseScriptModeRef.current[verse.id] || globalScriptModeRef.current;
      let lines = verse.lines.hi;
      let langCode: Language = 'hi';

      if (script === 'pb' && verse.lines.pb && verse.lines.pb.length > 0) {
        lines = verse.lines.pb;
        langCode = 'pb';
      } else if (script === 'en' && verse.lines.en && verse.lines.en.length > 0) {
        lines = verse.lines.en;
        langCode = 'en';
      } else if (activeLang === 'pb' && verse.lines.pb && verse.lines.pb.length > 0) {
        lines = verse.lines.pb;
        langCode = 'pb';
      } else if (activeLang === 'en' && verse.lines.en && verse.lines.en.length > 0) {
        lines = verse.lines.en;
        langCode = 'en';
      }

      if (lIdx >= lines.length) {
        playbackFallbackTimerRef.current = window.setTimeout(() => {
          reciteAt(vIdx + 1, 0);
        }, 380);
        return;
      }

      activePlaybackCoordRef.current = { verseIdx: vIdx, lineIdx: lIdx };
      setActiveRecitingVerseIdx(vIdx);
      setActiveVerseIndex(vIdx);
      setActiveRecitingLineIdx(lIdx);
      handleMarkVerseRead(verse.id);

      // Center the currently spoken line smoothly in the reading viewport
      const lineId = `${verse.id}-${langCode}-${lIdx}`;
      window.setTimeout(() => {
        if (playbackSessionRef.current !== sessionToken) return;
        const lineEl = document.getElementById(lineId);
        if (lineEl) {
          lineEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          const cardEl = document.getElementById(`verse-card-${verse.id}`);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 45);

      const currentLineText = lines[lIdx] || '';
      const speakStartTime = Date.now();
      let handled = false;

      const advanceToNext = () => {
        if (handled || playbackSessionRef.current !== sessionToken) return;
        handled = true;

        const elapsed = Date.now() - speakStartTime;
        // If browser SpeechSynthesis is unavailable or instant-completes, glide naturally by reading duration
        if (elapsed < 120) {
          const safeRate = Math.max(0.5, audioSpeedLevelRef.current || 1.0);
          const naturalMs = Math.max(1300, Math.round((Math.max(12, currentLineText.length) * 65) / safeRate));
          playbackFallbackTimerRef.current = window.setTimeout(() => {
            reciteAt(vIdx, lIdx + 1);
          }, naturalMs);
        } else {
          reciteAt(vIdx, lIdx + 1);
        }
      };

      speechReciter.setRate(audioSpeedLevelRef.current);
      speechReciter.speak(currentLineText, langCode, advanceToNext, advanceToNext);
    };

    reciteAt(startVerseIdx, startLineIdx);
  };

  const playBaniFromIndex = (idx: number) => {
    playBaniFromCoord(idx, 0);
  };

  const handleToggleFullBaniAudio = (startVerseIdx?: number) => {
    if (isFullBaniAudioPlaying) {
      stopAllAudioPlayback();
    } else {
      const start = startVerseIdx !== undefined ? startVerseIdx : activeVerseIndex;
      playBaniFromCoord(start, 0);
    }
  };

  const handlePauseOrResumeAudio = () => {
    sacredHaptics.lightTap();
    if (!isFullBaniAudioPlaying) {
      playBaniFromCoord(activeVerseIndex, 0);
      return;
    }

    if (!isAudioPaused) {
      // Pause reliably while preserving exact (verseIdx, lineIdx) coordinate
      playbackSessionRef.current += 1;
      if (playbackFallbackTimerRef.current) {
        window.clearTimeout(playbackFallbackTimerRef.current);
        playbackFallbackTimerRef.current = null;
      }
      speechReciter.stop();
      setIsAudioPaused(true);
    } else {
      // Resume from exact paused verse & line
      const { verseIdx, lineIdx } = activePlaybackCoordRef.current;
      playBaniFromCoord(verseIdx, lineIdx);
    }
  };

  const handleChangeAudioSpeed = (newSpeed: number) => {
    sacredHaptics.lightTap();
    setAudioSpeedLevel(newSpeed);
    audioSpeedLevelRef.current = newSpeed;
    speechReciter.setRate(newSpeed);
    if (isFullBaniAudioPlaying && !isAudioPaused) {
      const { verseIdx, lineIdx } = activePlaybackCoordRef.current;
      playBaniFromCoord(verseIdx, lineIdx);
    }
  };

  // Clean up speech & Pure Vani Tanpura on unmount
  useEffect(() => {
    return () => {
      playbackSessionRef.current += 1;
      if (playbackFallbackTimerRef.current) {
        window.clearTimeout(playbackFallbackTimerRef.current);
      }
      speechReciter.stop();
      if (startedDhunByPureRef.current) {
        ambientReaderAudio.stop();
      }
    };
  }, []);

  // Santhiya Mode: Single Word Accurate Pronunciation
  const handleSanthiyaPronounceWord = (word: string, langCode: Language) => {
    const cleanWord = word.replace(/[।,!?;:'"॥()]/g, '').trim();
    if (!cleanWord) return;
    setSanthiyaActiveWord(cleanWord);
    speechReciter.stop();
    speechReciter.speak(cleanWord, langCode, () => {
      setSanthiyaActiveWord(null);
    }, () => {
      setSanthiyaActiveWord(null);
    });
  };

  // Mark verse as read & progress update
  const handleMarkVerseRead = (vId: number | string) => {
    setReadVersesSet(prev => {
      if (prev.has(vId)) return prev;
      const next = new Set(prev);
      next.add(vId);
      setReadingProgressCount(next.size);
      try {
        const storageKey = `sahebworld_sadhana_progress_${getTodayDateKey()}`;
        const raw = localStorage.getItem(storageKey);
        const prog = raw ? JSON.parse(raw) : { sakhisDone: 0, dhyanMinutesDone: 0, mantraDone: 0, nitnemDone: false };
        prog.sakhisDone = (Number(prog.sakhisDone) || 0) + 1;
        localStorage.setItem(storageKey, JSON.stringify(prog));
        window.dispatchEvent(new CustomEvent(SADHANA_GOAL_EVENT, { detail: { sakhisDone: prog.sakhisDone } }));
      } catch {}
      return next;
    });
  };

  // Strictly resolve localized Bhavarth matching active UI language ONLY (never fallback to English under Hindi/Punjabi)
  const resolveLocalizedVerseBhavarth = (verse: NitnemVersePair): string => {
    if (language === 'en') {
      const explicit =
        verse.englishTranslation?.trim() ||
        verse.translationEn?.trim() ||
        (verse.bhavarth?.en && verse.bhavarth.en.trim() !== (verse.bhavarth.hi || '').trim()
          ? verse.bhavarth.en.trim()
          : '');
      if (explicit) return explicit;
      const steekFallback = getVerseSteekCommentary(
        verse,
        selectedSectionId,
        currentSection.title.en || currentSection.title.hi,
        'en'
      );
      return steekFallback.englishTranslation || '';
    }
    if (language === 'pb') {
      return verse.bhavarth?.pb?.trim() || verse.bhavarth?.hi?.trim() || '';
    }
    return verse.bhavarth?.hi?.trim() || '';
  };

  const buildFullChapterShareText = (): string => {
    const header =
      language === 'pb' ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹' : language === 'en' ? '🌹 || Satyanaam || 🌹' : '🌹 ।। सत्यनाम ।। 🌹';
    const footer =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb || 🙏'
        : '।। साहेब बंदगी साहेब ।। 🙏';
    const titleText = currentSection.title[language] || currentSection.title.hi;

    if (versesList.length > 0) {
      const blocks = versesList.map((v) => {
        const lines = (v.lines[language] || v.lines.hi).join('\n');
        const bhav = showBhavarthGlobal ? resolveLocalizedVerseBhavarth(v) : '';
        return bhav ? `${lines}\n— ${bhav}` : lines;
      });
      return `${header}\n\n${titleText}\n\n${blocks.join('\n\n')}\n\n${footer}`;
    }

    const rawBodyObj =
      currentSection.body && typeof currentSection.body === 'object'
        ? (currentSection.body as { hi?: string; pb?: string; en?: string })
        : null;
    const bodyText =
      (rawBodyObj
        ? rawBodyObj[language] || rawBodyObj.hi || rawBodyObj.pb || rawBodyObj.en || ''
        : typeof currentSection.body === 'string'
        ? currentSection.body
        : '') ||
      currentSection.bodyHi ||
      currentSection.moolVani ||
      currentSection.content ||
      '';
    return `${header}\n\n${titleText}\n\n${bodyText.trim()}\n\n${footer}`;
  };

  const handleCopyFullChapter = () => {
    sacredHaptics.lightTap();
    const shareText = buildFullChapterShareText();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedId('chapter-unified');
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleShareFullChapter = async () => {
    sacredHaptics.lightTap();
    const shareText = buildFullChapterShareText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentSection.title[language] || currentSection.title.hi,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    handleCopyFullChapter();
  };

  // Share / Copy single verse (kept for modal / focused verse)
  const handleCopyVerse = (verse: NitnemVersePair) => {
    const lines = (verse.lines[language] || verse.lines.hi).join('\n');
    const bhav = resolveLocalizedVerseBhavarth(verse);
    const header =
      language === 'pb' ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹' : language === 'en' ? '🌹 || Satyanaam || 🌹' : '🌹 ।। सत्यनाम ।। 🌹';
    const footer =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb || 🙏'
        : '।। साहेब बंदगी साहेब ।। 🙏';
    const shareText = `${header}\n\n${currentSection.title[language] || currentSection.title.hi}\n\n${lines}${bhav ? `\n\n${language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ'}:\n${bhav}` : ''}\n\n${footer}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedId(verse.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const handleShareVerse = async (verse: NitnemVersePair) => {
    const lines = (verse.lines[language] || verse.lines.hi).join('\n');
    const bhav = resolveLocalizedVerseBhavarth(verse);
    const header =
      language === 'pb' ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹' : language === 'en' ? '🌹 || Satyanaam || 🌹' : '🌹 ।। सत्यनाम ।। 🌹';
    const footer =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb || 🙏'
        : '।। साहेब बंदगी साहेब ।। 🙏';
    const shareText = `${header}\n\n${currentSection.title[language] || currentSection.title.hi}\n\n${lines}${bhav ? `\n\n${language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ'}:\n${bhav}` : ''}\n\n${footer}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: currentSection.title[language] || currentSection.title.hi,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to copy if share canceled or not supported
      }
    }
    handleCopyVerse(verse);
  };

  // Save verse note to Spiritual Diary
  const handleSaveToDiary = (verse: NitnemVersePair) => {
    try {
      const saved = localStorage.getItem('sahebworld_diary_entries');
      let existing: any[] = [];
      if (saved) {
        try { existing = JSON.parse(saved); } catch { existing = []; }
      }
      const lines = (verse.lines[language] || verse.lines.hi).join('\n');
      const newEntry = {
        id: 'diary-' + Date.now(),
        date: new Date().toISOString(),
        notes: `${currentSection.title[language] || currentSection.title.hi}:\n${lines}`,
        categoryTag: currentSection.title[language] || 'नितनेम पाठ'
      };
      localStorage.setItem('sahebworld_diary_entries', JSON.stringify([newEntry, ...existing]));
    } catch (e) {
      console.error(e);
    }
  };

  // Calculate target progress percentage
  const totalVersesInCount = Math.max(1, selectedTarget === 0 ? versesList.length : selectedTarget);
  const progressPercent = Math.min(100, Math.round((readingProgressCount / totalVersesInCount) * 100));

  // Reset 3D page flip index when section changes
  useEffect(() => {
    setPageFlipIndex(0);
  }, [selectedSectionId]);

  // Memoized unified single/multi-stanza pages for 3D Pothi Flip Book Mode (keeps full Shabads/chapters up to 15 stanzas on 1 continuous Panna)
  const pothiPages: PothiPageData[] = useMemo(() => {
    const granthTitle = currentSection.title[language] || currentSection.title.hi;

    if (versesList.length === 0) {
      const rawBodyObj =
        currentSection.body && typeof currentSection.body === 'object'
          ? (currentSection.body as { hi?: string; pb?: string; en?: string })
          : null;
      const hiBody = (rawBodyObj?.hi || (typeof currentSection.body === 'string' ? currentSection.body : '') || currentSection.bodyHi || currentSection.moolVani || currentSection.content || '').trim();
      const pbBody = (rawBodyObj?.pb || hiBody).trim();
      const enBody = (rawBodyObj?.en || '').trim();
      const hiLines = hiBody.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const pbLines = pbBody.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const enLines = enBody
        ? enBody.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
        : hiLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));
      const legacyBhav = (currentSection as unknown as { bhavarth?: { hi?: string; pb?: string; en?: string } }).bhavarth;

      return [{
        id: `${currentSection.id}-pothi-1`,
        angNumber: 1,
        granthTitle,
        chapterTitle: granthTitle,
        originalLines: { hi: hiLines, pb: pbLines, en: enLines },
        bhavarth: legacyBhav?.hi || legacyBhav?.pb || legacyBhav?.en
          ? {
              hi: legacyBhav.hi || '',
              pb: legacyBhav.pb || legacyBhav.hi || '',
              en: legacyBhav.en || '',
            }
          : undefined,
      }];
    }

    const perVerseBhavHi = versesList.map((v) => v.bhavarth?.hi?.trim() || '');
    const nonEmptyUniqueHi = new Set(perVerseBhavHi.filter(Boolean));
    const hasSharedBhavarth = versesList.length > 1 && nonEmptyUniqueHi.size === 1;
    const sharedBhavSource = hasSharedBhavarth
      ? versesList.find((v) => Boolean(v.bhavarth?.hi?.trim()))?.bhavarth
      : undefined;
    const sharedBottomBhavarthObj = sharedBhavSource
      ? {
          hi: sharedBhavSource.hi || '',
          pb: sharedBhavSource.pb || sharedBhavSource.hi || '',
          en: sharedBhavSource.en || '',
        }
      : undefined;

    const chunkSize = 7;
    const pages: PothiPageData[] = [];

    for (let start = 0; start < versesList.length; start += chunkSize) {
      const slice = versesList.slice(start, start + chunkSize);
      const stanzas: PothiStanzaBlock[] = slice.map((verse) => {
        const rawEn = verse.lines.en || [];
        const hasValidRoman =
          rawEn.length > 0 &&
          rawEn.some((l) => Boolean(l?.trim()) && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(l));
        const resolvedEn = hasValidRoman
          ? rawEn
          : (verse.lines.hi || []).map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

        const vBhav = !hasSharedBhavarth && (verse.bhavarth || verse.englishTranslation || verse.translationEn)
          ? {
              hi: verse.bhavarth?.hi || '',
              pb: verse.bhavarth?.pb || verse.bhavarth?.hi || '',
              en: verse.englishTranslation || verse.translationEn || verse.bhavarth?.en || '',
            }
          : undefined;

        return {
          id: verse.id,
          verseType: getVerseTypeLabel(verse.type || 'doha', verse.id, language),
          originalLines: {
            hi: verse.lines.hi || [],
            pb: verse.lines.pb || [],
            en: resolvedEn,
          },
          bhavarth: vBhav,
        };
      });

      const isLastChunk = start + chunkSize >= versesList.length;
      const firstStanza = stanzas[0];
      pages.push({
        id: `${currentSection.id}-pothi-${pages.length + 1}`,
        angNumber: pages.length + 1,
        granthTitle,
        chapterTitle: granthTitle,
        originalLines: {
          hi: slice.flatMap((v) => v.lines.hi || []),
          pb: slice.flatMap((v) => v.lines.pb || []),
          en: stanzas.flatMap((s) => s.originalLines.en || []),
        },
        stanzas,
        sharedBottomBhavarth: isLastChunk ? sharedBottomBhavarthObj : undefined,
        bhavarth: stanzas.length === 1 ? firstStanza?.bhavarth : undefined,
      });
    }

    return pages;
  }, [versesList, currentSection, language]);

  pothiPagesCountRef.current = pothiPages.length;

  return (
    <div
      ref={containerRef}
      id="nitnem-gutka-reader-root"
      style={{ overflowAnchor: 'none' }}
      className={`overflow-y-auto overscroll-y-auto touch-pan-y transition-colors duration-300 ${currentThemeStyle.wrapperBg} ${
        isZenMode && viewMode === 'reading'
          ? 'w-full min-h-[calc(100dvh-120px)] p-0 pb-6 bg-[#FDF8EE] dark:bg-[#14100C]'
          : isFullscreen
          ? 'fixed top-[52px] inset-x-0 bottom-[36px] z-40 overflow-y-auto p-0 pb-14'
          : viewMode === 'reading'
          ? 'w-full p-0 pb-6 sm:pb-8'
          : 'rounded-3xl p-3 sm:p-6 pb-8'
      }`}
    >
      {/* Compact quick actions inside fixed top bar */}
      {!isZenMode && !isFullscreen && (
        <MasterTopbarPortal>
          {viewMode === 'reading' && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (isPureVaniMode) {
                    exitPureVaniMode(true);
                  } else {
                    stopAllAudioPlayback();
                  }
                  setViewMode('selection');
                  stopMode7AutoScroll(false);
                }}
                className="min-h-[30px] px-2 py-0.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft size={12} />
                <span>{language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ' : language === 'en' ? 'Index' : 'अनुक्रमणिका'}</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePureVaniMode}
                className={`min-h-[30px] px-2 py-0.5 rounded-lg border text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition ${
                  isPureVaniMode
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                }`}
              >
                <Volume2 size={12} />
                <span>{language === 'pb' ? 'ਸਿਰਫ਼ ਬਾਣੀ' : language === 'en' ? 'Pure Vani' : 'सिर्फ वाणी'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (isAutoPlaying) {
                    stopMode7AutoScroll(true);
                  } else {
                    if (isPureVaniMode) exitPureVaniMode(false);
                    setIsPageFlipMode(false);
                    startMode7AutoScroll();
                  }
                }}
                className={`min-h-[30px] px-2 py-0.5 rounded-lg border text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition ${
                  isAutoPlaying
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                }`}
              >
                <ScrollText size={12} />
                <span>{language === 'pb' ? 'ਆਟੋ-ਸਕ੍ਰੌਲ' : language === 'en' ? 'Auto-Scroll' : 'ऑटो-स्क्रॉल'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setIsPageFlipMode((prev) => !prev);
                }}
                className={`min-h-[30px] px-2 py-0.5 rounded-lg border text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition ${
                  isPageFlipMode
                    ? 'bg-[#8B2500] text-white border-[#8B2500]'
                    : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
                }`}
              >
                <BookOpen size={12} />
                <span>{language === 'pb' ? '3D ਪੋਥੀ' : language === 'en' ? '3D Pothi' : '3D पोथी'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => handleToggleBackgroundDhun()}
            className={`min-h-[30px] px-2 py-0.5 rounded-lg border text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition ${
              isBackgroundDhunPlaying
                ? 'bg-[#8B2500] text-white border-[#8B2500]'
                : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
            }`}
          >
            {isBackgroundDhunPlaying ? <Music size={12} /> : <VolumeX size={12} />}
            <span>{rt.bgDhun}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAllGlossaryModal(true)}
            className="min-h-[30px] px-2 py-0.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles size={12} />
            <span>{language === 'pb' ? 'ਸ਼ਬਦਾਰਥ' : language === 'en' ? 'Glossary' : 'शब्दावली'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="min-h-[30px] px-2 py-0.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Maximize2 size={12} />
            <span>{language === 'pb' ? 'ਪੂਰੀ ਸਕਰੀਨ' : language === 'en' ? 'Fullscreen' : 'पूर्ण स्क्रीन'}</span>
          </button>
        </MasterTopbarPortal>
      )}
      {/* Zen Mode Exit Action portaled straight into the Global Movable Settings Top Bar (no duplicate Satyanaam / hidden settings) */}
      {isZenMode && viewMode === 'reading' && (
        <MasterTopbarPortal>
          <button
            type="button"
            id="nitnem-exit-zen-topbar-btn"
            onClick={() => {
              sacredHaptics.lightTap();
              setIsZenMode(false);
              setCurrentReadingMode('scroll');
              try {
                localStorage.setItem('sahebworld_zen_mode', 'false');
              } catch {}
              window.dispatchEvent(new CustomEvent('sahebworld:zen-mode-change', { detail: { active: false } }));
              window.dispatchEvent(new CustomEvent('sahebworld_toggle_zen_mode', { detail: { active: false } }));
              if (typeof document !== 'undefined' && document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
              }
            }}
            className="h-7 px-2.5 rounded-xl bg-[#8B2500] hover:bg-[#701D00] text-white text-[11px] font-bold font-serif transition cursor-pointer flex items-center gap-1 active:scale-95 whitespace-nowrap shrink-0 shadow-xs"
            title={
              language === 'pb'
                ? 'ਆਮ ਸਕ੍ਰੀਨ (ਵਾਪਸ ਆਓ)'
                : language === 'en'
                ? 'Exit Zen'
                : 'सामान्य स्क्रीन'
            }
          >
            <X size={13} className="shrink-0" />
            <span>
              {language === 'pb'
                ? 'ਆਮ ਸਕ੍ਰੀਨ'
                : language === 'en'
                ? 'Exit Zen'
                : 'सामान्य स्क्रीन'}
            </span>
          </button>
        </MasterTopbarPortal>
      )}
      {/* High-Contrast Sacred Header: Shown in Fullscreen Mode Only (Hidden during Zen Mode) */}
      {(isFullscreen && !isZenMode) && (
      <div
        id="nitnem-fullscreen-topbar"
        className="bg-gradient-to-r from-[#7C1D00]/95 via-[#8B2500]/95 to-[#9A3412]/95 backdrop-blur-md text-white px-2.5 py-2.5 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between gap-2 sm:gap-3 shadow-md sticky top-0 z-30 border-b border-amber-300/25 w-full overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 min-w-0 w-full sm:w-auto sm:flex-1">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
            {viewMode === 'reading' ? (
              <button
                type="button"
                onClick={() => {
                  if (isPureVaniMode) {
                    exitPureVaniMode(true);
                  } else {
                    stopAllAudioPlayback();
                  }
                  setIsZenMode(false);
                  setViewMode('selection');
                  stopMode7AutoScroll(false);
                }}
                className="min-h-[36px] min-w-[36px] sm:min-h-[40px] px-2 sm:px-2.5 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl transition cursor-pointer font-bold text-xs flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
                aria-label={language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}
                title={language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}
              >
                <ArrowLeft size={17} className="shrink-0" />
                <span className="hidden sm:inline">{language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}</span>
              </button>
            ) : null}
            <div 
              onClick={viewMode === 'reading' ? scrollToContainerTop : undefined}
              className={`min-w-0 flex-1 overflow-hidden ${viewMode === 'reading' ? 'cursor-pointer select-none' : ''}`}
            >
              <h1 className="text-sm sm:text-base md:text-xl font-bold font-serif leading-snug line-clamp-2 sm:line-clamp-none sm:truncate">
                {viewMode === 'reading' 
                  ? (currentSection.title[language] || currentSection.title.hi) 
                  : localizedBookTitle
                }
              </h1>
              {viewMode === 'selection' && (
                <p className="hidden md:block text-[0.6875rem] opacity-90 font-serif mt-0.5 truncate">
                  {language === 'pb' 
                    ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿੱਤ ਪਾਠ, ਅਸਤੁਤੀ, ਆਰਤੀ ਅਤੇ ਗ੍ਰੰਥ ਸੰਗ੍ਰਹਿ' 
                    : language === 'en' 
                    ? 'Satguru Kabir Saheb Daily Prayers, Praises, Aarti & Sacred Texts' 
                    : 'सतगुरु कबीर साहेब नित्य पाठ, अस्तुति, आरती एवं ग्रन्थ संग्रह'}
                </p>
              )}
            </div>
          </div>

          {/* Mobile-only prominent Settings quick button right beside title so it is always visible */}
          <button
            type="button"
            onClick={() => {
              if (onOpenSettings) {
                onOpenSettings();
              } else {
                window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
              }
            }}
            className="sm:hidden min-w-[38px] min-h-[38px] px-2 flex items-center justify-center rounded-xl transition cursor-pointer bg-white/20 hover:bg-white/30 text-white border border-amber-200/50 shadow-xs shrink-0"
            title={language === 'pb' ? 'ਏਕੀਕ੍ਰਿਤ ਪਾਠ ਤੇ ਐਪ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Unified Reading & App Settings' : 'एकीकृत पठन एवं ऐप सेटिंग्स'}
            aria-label={language === 'pb' ? 'ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Settings' : 'सेटिंग्स'}
          >
            <Settings size={17} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Index Quick Jump Button (replaces duplicate language switcher) */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                stopAllAudioPlayback();
                stopMode7AutoScroll(false);
                setViewMode('selection');
                setIsIndexSectionCollapsed(false);
                window.setTimeout(() => {
                  document.getElementById('nitnem-master-index-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/18 hover:bg-white/28 text-white border border-white/25 transition-all cursor-pointer flex items-center gap-1 text-[11px] sm:text-xs font-bold font-serif active:scale-95 whitespace-nowrap shrink-0"
              title={language === 'pb' ? '੭-ਭਾਗ ਅਨੁਕ੍ਰਮਣਿਕਾ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Nitnem Index' : 'नितनेम अनुक्रमणिका खोलें'}
            >
              <Layers size={14} className="shrink-0" />
              <span>{language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ' : language === 'en' ? 'Index' : 'अनुक्रमणिका'}</span>
            </button>

            {/* Sirf Vani (Auto-Scroll + Audio) Mode */}
            <button
              type="button"
              onClick={handleTogglePureVaniMode}
              className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[11px] sm:text-xs font-bold font-serif active:scale-95 whitespace-nowrap shrink-0 ${
                isPureVaniMode
                  ? 'bg-white text-amber-800 shadow-md ring-2 ring-white/70'
                  : 'bg-white/18 hover:bg-white/28 text-white border border-white/25'
              }`}
              title={
                language === 'pb'
                  ? 'ਸਿਰਫ਼ ਬਾਣੀ (ਆਟੋ-ਸਕ੍ਰੌਲ + ਆਡੀਓ) ਮੋਡ'
                  : language === 'en'
                  ? 'Pure Vani (Auto-Scroll + Audio) Mode'
                  : 'सिर्फ वाणी (ऑटो-स्क्रॉल + ऑडियो) मोड'
              }
              aria-pressed={isPureVaniMode}
            >
              <Volume2 size={15} className="shrink-0" />
              <span>
                {language === 'pb'
                  ? (isPureVaniMode ? 'ਸਿਰਫ਼ ਬਾਣੀ ✓' : 'ਸਿਰਫ਼ ਬਾਣੀ')
                  : language === 'en'
                  ? (isPureVaniMode ? 'Pure Vani ✓' : 'Pure Vani')
                  : (isPureVaniMode ? 'सिर्फ वाणी ✓' : 'सिर्फ वाणी')}
              </span>
            </button>

            {/* Mode #7 Auto-Scroll Quick Toggle inside Full-Screen Bar */}
            {viewMode === 'reading' && (
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (isAutoPlaying) {
                    stopMode7AutoScroll(true);
                  } else {
                    if (isPureVaniMode) exitPureVaniMode(false);
                    setIsPageFlipMode(false);
                    startMode7AutoScroll();
                  }
                }}
                className={`min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[11px] sm:text-xs font-bold font-serif active:scale-95 whitespace-nowrap shrink-0 ${
                  isAutoPlaying
                    ? 'bg-amber-300 text-amber-950 shadow-md ring-2 ring-white/80'
                    : 'bg-white/18 hover:bg-white/28 text-white border border-white/25'
                }`}
                title={
                  language === 'pb'
                    ? 'ਮੋਡ ੭ ਆਟੋ-ਸਕ੍ਰੌਲ ਚਾਲੂ/ਬੰਦ'
                    : language === 'en'
                    ? 'Toggle Mode 7 Auto-Scroll'
                    : 'मोड ७ ऑटो-स्क्रॉल चालू/बंद'
                }
                aria-pressed={isAutoPlaying}
              >
                <ScrollText size={14} className="shrink-0" />
                <span>
                  {language === 'pb'
                    ? (isAutoPlaying ? 'ਆਟੋ-ਸਕ੍ਰੌਲ ✓' : 'ਆਟੋ-ਸਕ੍ਰੌਲ')
                    : language === 'en'
                    ? (isAutoPlaying ? 'Auto-Scroll ✓' : 'Auto-Scroll')
                    : (isAutoPlaying ? 'ऑटो-स्क्रॉल ✓' : 'ऑटो-स्क्रॉल')}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
            {/* Full-Screen Toggle Button */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className={`min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-0 px-2 sm:px-2.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 text-xs font-bold font-serif active:scale-95 whitespace-nowrap shrink-0 ${
                isFullscreen
                  ? 'bg-white text-amber-800 shadow-md ring-2 ring-white/60'
                  : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
              }`}
              title={
                isFullscreen
                  ? (language === 'pb' ? 'ਪੂਰੀ ਸਕਰੀਨ ਬੰਦ ਕਰੋ (Exit Full Screen)' : language === 'en' ? 'Exit Full Screen' : 'सामान्य स्क्रीन (Exit Full Screen)')
                  : (language === 'pb' ? 'ਪੂਰੀ ਸਕਰੀਨ (Full Screen)' : language === 'en' ? 'Full Screen' : 'पूर्ण स्क्रीन (Full Screen)')
              }
              aria-label="Toggle Full-Screen"
            >
              {isFullscreen ? <Minimize2 size={16} className="shrink-0" /> : <Maximize2 size={16} className="shrink-0" />}
              <span className="hidden lg:inline">
                {isFullscreen
                  ? (language === 'pb' ? 'ਆਮ ਸਕ੍ਰੀਨ' : language === 'en' ? 'Exit Full' : 'सामान्य स्क्रीन')
                  : (language === 'pb' ? 'ਪੂਰੀ ਸਕਰੀਨ' : language === 'en' ? 'Full Screen' : 'पूर्ण स्क्रीन')
                }
              </span>
            </button>

            {/* Audio Resonance Toggle */}
            <button
              type="button"
              onClick={() => handleToggleBackgroundDhun()}
              className={`min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl transition cursor-pointer shrink-0 ${isBackgroundDhunPlaying ? 'bg-white text-amber-700' : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'}`}
              title={rt.bgDhun}
              aria-label="Toggle Background Dhun"
            >
              {isBackgroundDhunPlaying ? <Music size={17} /> : <VolumeX size={17} />}
            </button>

            {/* Smart Glossing Tool Button */}
            {!isPureVaniMode && (
              <button
                type="button"
                onClick={() => setShowAllGlossaryModal(true)}
                className="hidden sm:flex min-w-[40px] min-h-[40px] rounded-xl transition cursor-pointer hover:bg-white/20 text-white items-center justify-center shrink-0"
                title={language === 'pb' ? 'ਸਮਾਰਟ ਸ਼ਬਦਾਵਲੀ ਟੂਲ (Smart Glossing Tool)' : language === 'en' ? 'Smart Glossing Tool' : 'स्मार्ट शब्दावली टूल (Smart Glossing Tool)'}
              >
                <Sparkles size={18} className="text-amber-200" />
              </button>
            )}

            {/* Unified Settings Modal Button (Desktop / Tablet inline slot; mobile button is pinned at top-right beside title) */}
            <button
              type="button"
              onClick={() => {
                if (onOpenSettings) {
                  onOpenSettings();
                } else {
                  window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
                }
              }}
              className="hidden sm:flex min-w-[40px] min-h-[40px] items-center justify-center rounded-xl transition cursor-pointer bg-white/15 hover:bg-white/25 text-white border border-white/20 shrink-0"
              title={language === 'pb' ? 'ਏਕੀਕ੍ਰਿਤ ਪਾਠ ਤੇ ਐਪ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Unified Reading & App Settings' : 'एकीकृत पठन एवं ऐप सेटिंग्स'}
              aria-label={language === 'pb' ? 'ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Settings' : 'सेटिंग्स'}
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${viewMode === 'selection' ? 'p-4 sm:p-6' : 'p-0'}`}>
        {viewMode === 'selection' ? (
          /* ========================================================================= */
          /* SELECTION VIEW: Index First with V-shape Collapsible Controls             */
          /* ========================================================================= */
          <div className="w-full mx-auto space-y-6">

            {/* COLLAPSIBLE OVERVIEW CARD ("ग्रंथ परिचय एवं नित्य पाठ महत्व") */}
            <div
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.accentGold,
                color: theme.textPrimary,
              }}
              className="border-2 rounded-3xl p-4 sm:p-5 shadow-sm backdrop-blur-md transition-all space-y-3"
            >
              <div className="flex items-center justify-between gap-3 cursor-pointer" onClick={() => setShowNitnemOverview(!showNitnemOverview)}>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold shrink-0">
                    📜
                  </div>
                  <div>
                    <h3 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm sm:text-base">
                      {language === 'pb' ? 'ਗ੍ਰੰਥ ਪਰਿਚਯ ਅਤੇ ਨਿੱਤ ਪਾਠ ਮਹੱਤਵ' : language === 'en' ? 'Scripture Overview & Daily Path Importance' : 'ग्रंथ परिचय एवं नित्य पाठ महत्व'}
                    </h3>
                    <p style={{ color: theme.textSecondary }} className="text-xs font-serif">
                      {language === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ ਦਾ ਰੂਹਾਨੀ ਸਰੂਪ' : language === 'en' ? 'Spiritual essence of Nitnem Gutka Saheb' : 'सतगुरु कबीर साहेब नितनेम गुटका साहेब का पावन परिचय'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    sacredHaptics.lightTap();
                    setShowNitnemOverview(!showNitnemOverview);
                  }}
                  style={{
                    backgroundColor: showNitnemOverview ? theme.accentGoldLight : theme.stepActiveBg,
                    borderColor: theme.accentGold,
                    color: theme.sacredMaroon,
                  }}
                  className="px-3.5 py-1.5 rounded-xl border text-xs font-serif font-black flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <span>
                    {showNitnemOverview
                      ? (language === 'pb' ? 'ਛੁਪਾਓ' : language === 'en' ? 'Hide' : 'छुपाएं')
                      : (language === 'pb' ? 'ਵੇਖੋ' : language === 'en' ? 'Show' : 'देखें')}
                  </span>
                  {showNitnemOverview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showNitnemOverview && (
                <div className="space-y-3 pt-3 border-t border-amber-500/20 text-xs sm:text-sm font-serif leading-relaxed animate-fadeIn">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                    <strong className="text-amber-900 dark:text-amber-300 font-bold block">
                      {language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ:' : language === 'en' ? '1. Sacred Granth Introduction:' : '१. पावन ग्रंथ परिचय:'}
                    </strong>
                    <p className="opacity-95">
                      {language === 'pb'
                        ? "'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ' ਸਾਧਕਾਂ ਦੇ ਰੋਜ਼ਾਨਾ ਰੂਹਾਨੀ ਅਨੁਸ਼ਾਸਨ (ਨਿੱਤ ਨੇਮ) ਅਤੇ ਵਿਸ਼ੇਸ਼ ਤਿਉਹਾਰਾਂ ਦੇ ਸਵਾਧਿਆਏ ਲਈ ਸੰਕਲਪਿਤ ਇੱਕ ਬੇਹੱਦ ਪਵਿੱਤਰ ਅਤੇ ਪ੍ਰਮਾਣਿਕ ਪਾਠ-ਸੰਗ੍ਰਹਿ ਹੈ।"
                        : language === 'en'
                        ? "'Satguru Kabir Saheb Nitnem Gutka Saheb' is a sacred, authentic scripture anthology compiled for practitioners' daily spiritual discipline (Nitya Niyam) and auspicious scriptural study."
                        : "'सतगुरु कबीर साहेब नितनेम गुटका साहेब' साधकों के दैनिक आध्यात्मिक अनुशासन (नित्य नियम) और विशेष पर्वों के स्वाध्याय के लिए संकलित एक अत्यंत पावन और प्रमाणिक पाठ-संग्रह है।"}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                    <strong className="text-amber-900 dark:text-amber-300 font-bold block">
                      {language === 'pb' ? '੨. ਆਤਮਿਕ ਮਹੱਤਵ (ਇੱਕ ਸਤਯਨਾਮ):' : language === 'en' ? '2. Spiritual Significance (One Satyanaam):' : '२. आध्यात्मिक महत्व (एक सत्यनाम):'}
                    </strong>
                    <p className="opacity-95">
                      {language === 'pb'
                        ? "ਜਿਸ ਤਰ੍ਹਾਂ ਸਰੀਰ ਲਈ ਰੋਜ਼ਾਨਾ ਭੋਜਨ ਜ਼ਰੂਰੀ ਹੈ, ਉਸੇ ਤਰ੍ਹਾਂ ਆਤਮਾ ਦੀ ਸ਼ੁੱਧੀ, ਮਾਨਸਿਕ ਸ਼ਾਂਤੀ ਅਤੇ ਦਿਨ ਭਰ 'ਸਤਯਨਾਮ' ਨਾਲ ਜੁੜੇ ਰਹਿਣ ਲਈ ਪ੍ਰਭਾਤ, ਸੰਧਿਆ ਤੇ ਨਿੱਤ ਗਾਇਤਰੀ ਪਾਠ ਲਾਜ਼ਮੀ ਹਨ।"
                        : language === 'en'
                        ? "Just as daily food is essential for the physical body, morning, evening, and regular Gayatri recitations are indispensable for soul purification, inner peace, and constant remembrance of 'Satyanaam'."
                        : "जिस प्रकार शरीर के लिए प्रतिदिन भोजन आवश्यक है, उसी प्रकार आत्मा की शुद्धि, मानसिक शांति और दिन भर 'सत्यनाम' से जुड़े रहने के लिए प्रातः, संध्या व नित्य गायत्री पाठ अनिवार्य है।"}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                    <strong className="text-amber-900 dark:text-amber-300 font-bold block">
                      {language === 'pb' ? '੩. ਸੰਪੂਰਨ ੭-ਖੰਡੀਏ ਵਿਵਸਥਾ:' : language === 'en' ? '3. Complete 7-Section Architecture:' : '३. संपूर्ण ७-खंडीय व्यवस्था:'}
                    </strong>
                    <p className="opacity-95">
                      {language === 'pb'
                        ? "ਇਸ ਵਿੱਚ ਪ੍ਰਭਾਤ ਅਤੇ ਸੰਧਿਆ ਦੇ ਨਿੱਤ ਪਾਠਾਂ ਦੇ ਨਾਲ-ਨਾਲ ਪੰਜੇ ਗਾਇਤਰੀਆਂ, ਪੂਨੋ ਮਹਾਤਮਯ, ਸਤਗੁਰੂ ਕਬੀਰ ਚਾਲੀਸਾ, ਬਾਰਹਮਾਸੀ ਅਤੇ ਤੀਸਾ ਯੰਤਰ ਇੱਕੋ ਪ੍ਰਮਾਣਿਕ ਕ੍ਰਮ ਵਿੱਚ ਵਿਵਸਥਿਤ ਹਨ।"
                        : language === 'en'
                        ? "It features morning and evening daily paths alongside all five Gayatris, Poono Mahatmya, Satguru Kabir Chalisa, Baramasi, and Teesa Yantra in one authentic sequential order."
                        : "इसमें प्रातः और संध्या के नित्य पाठों के साथ-साथ पाँचों गायत्री, पूनो महात्म्य, सतगुरु कबीर चालीसा, बारहमासी और तीसा यंत्र एक ही प्रमाणिक क्रम में व्यवस्थित हैं।"}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 1. SMART TIME & PURNIMA RECOMMENDATION + DAILY HAZIRI STATUS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.accentGold,
                  color: theme.textPrimary,
                }}
                className="lg:col-span-2 border-2 rounded-3xl p-4 sm:p-5 shadow-md backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.6875rem] font-bold font-serif whitespace-nowrap shadow-2xs"
                    >
                      <Sparkles size={12} />
                      {smartRecommendation.badge[language] || smartRecommendation.badge.hi}
                    </span>
                    {haziriMarkedToday && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 text-[0.6875rem] font-bold font-serif whitespace-nowrap">
                        <CheckCircle2 size={12} />
                        {language === 'pb'
                          ? `ਅੱਜ ਦੀ ਹਾਜ਼ਰੀ ਪੂਰੀ (${haziriStreak} ਦਿਨ)`
                          : language === 'en'
                          ? `Today's Haziri Done (${haziriStreak}d Streak)`
                          : `आज की हाज़िरी पूर्ण (${haziriStreak} दिन)`}
                      </span>
                    )}
                  </div>
                  <h3 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-base sm:text-xl leading-snug">
                    {smartRecommendation.title[language] || smartRecommendation.title.hi}
                  </h3>
                  <p style={{ color: theme.textSecondary }} className="text-xs sm:text-sm font-serif leading-relaxed">
                    {smartRecommendation.subtitle[language] || smartRecommendation.subtitle.hi}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSelectedGranthCategory(smartRecommendation.primaryCategoryId);
                    handleSelectSection(smartRecommendation.primarySectionId);
                    setViewMode('reading');
                  }}
                  style={{
                    backgroundColor: theme.buttonPrimaryBg,
                    color: theme.buttonPrimaryText,
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-2xl font-serif font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md hover:opacity-95 transition active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen size={16} />
                  <span>
                    {language === 'pb' ? 'ਹੁਣੇ ਪਾਠ ਕਰੋ' : language === 'en' ? 'Start Suggested Path' : 'अभी पाठ आरंभ करें'}
                  </span>
                  <ChevronRight size={16} />
                </button>
              </div>

              {smartRecommendation.isPurnimaToday ? (
                <div className="bg-gradient-to-br from-indigo-950/92 via-amber-950/90 to-amber-900/90 backdrop-blur-md text-amber-50 border-2 border-amber-400/70 rounded-3xl p-4 sm:p-5 shadow-md flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[0.6875rem] font-black font-serif whitespace-nowrap">
                      🌕 {language === 'pb' ? 'ਪੂਰਨਮਾਸ਼ੀ ਵਿਸ਼ੇਸ਼' : language === 'en' ? 'Purnima Special' : 'पूर्णिमा विशेष'}
                    </span>
                    <h4 className="font-serif font-black text-base text-amber-100">
                      {language === 'pb' ? '੪. ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ' : language === 'en' ? '4. Poono Mahatmya Path' : '४. पूनो महात्म्य पाठ'}
                    </h4>
                    <p className="text-xs font-serif text-amber-100/90">
                      {smartRecommendation.purnimaTitle?.[language] || smartRecommendation.purnimaTitle?.hi}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSelectedGranthCategory('poonam-mahatmya');
                      handleSelectSection('poono-1');
                      setViewMode('reading');
                    }}
                    className="min-h-[44px] w-full px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-serif font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer whitespace-nowrap"
                  >
                    <span>{language === 'pb' ? 'ਪੂਨੋ ਪਾਠ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Poono Mahatmya' : 'पूनो महात्म्य खोलें'}</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  id="nitnem-haziri-sankalp-card"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setHaziriModalState(getHaziriState());
                    setShowNitnemHaziriModal(true);
                  }}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="border-2 rounded-3xl p-4 sm:p-5 shadow-sm backdrop-blur-md flex flex-col justify-between gap-3 text-left cursor-pointer hover:border-amber-500/70 hover:shadow-md active:scale-[0.99] transition-all w-full"
                >
                  <div className="space-y-1">
                    <span style={{ color: theme.accentGold }} className="text-[0.6875rem] font-mono font-bold uppercase tracking-wider block">
                      {language === 'pb' ? 'ਸਤਗੁਰੂ ਨਿਤਨੇਮ ਗੁਟਕਾ' : language === 'en' ? 'Complete 7-Section Gutka' : 'सम्पूर्ण ७ खंड गुटका साहेब'}
                    </span>
                    <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm sm:text-base">
                      {haziriMarkedToday
                        ? (language === 'pb' ? 'ਅੱਜ ਦਾ ਨਿਤਨੇਮ ਸੰਪੰਨ' : language === 'en' ? 'Daily Swadhyay Marked' : 'आज का नित्य नियम पूर्ण')
                        : (language === 'pb' ? 'ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਬਾਕੀ' : language === 'en' ? 'Daily Nitnem Pending' : 'नितनेम हाज़िरी संकल्प')}
                    </h4>
                    <p style={{ color: theme.textSecondary }} className="text-xs font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਪਾਠ ਦੇ ਅੰਤ ਵਿਚ ਆਪਣੀ ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਦਰਜ ਕਰੋ।'
                        : language === 'en'
                        ? 'Complete any path to record your daily Haziri & petal blessing.'
                        : 'किसी भी प्रमुख पाठ की समाप्ति पर पावन हाज़िरी दर्ज करें।'}
                    </p>
                  </div>
                  <div style={{ color: theme.accentGold, borderColor: theme.cardBorder }} className="flex items-center justify-between gap-2 text-xs font-serif font-bold pt-2 border-t w-full">
                    <span className="min-w-0 truncate">🔥 {haziriStreak} {language === 'pb' ? 'ਦਿਨ ਲੜੀ' : language === 'en' ? 'Day Streak' : 'दिन निरंतर'}</span>
                    <span className="inline-flex items-center gap-1 underline decoration-dotted shrink-0 whitespace-nowrap">
                      {haziriMarkedToday ? (
                        <span className="inline-flex items-center gap-1">
                          <BandagiHandsRoseIcon size={15} />
                          <span>✓</span>
                        </span>
                      ) : (
                        language === 'pb' ? 'ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open' : 'खोलें'
                      )}{' '}
                      →
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* 2. MASTER INDEX HEADER BAR (पावन अनुक्रमणिका व सूची) WITH V-SHAPE TOGGLE */}
            <div
              id="nitnem-master-index-section"
              className="bg-gradient-to-r from-[#7C1D00]/95 via-[#8B2500]/95 to-[#9A3412]/95 backdrop-blur-md text-white rounded-3xl p-4 sm:p-5 shadow-lg space-y-3 border border-amber-300/25 scroll-mt-20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-serif font-black text-lg text-amber-100 shadow-inner">
                    📖
                  </div>
                  <div>
                    <h2 className="font-serif font-black text-base sm:text-2xl text-white leading-tight">
                      {language === 'pb' ? 'ਪਾਵਨ ਨਿਤਨੇਮ ਅਨੁਕ੍ਰਮਣਿਕਾ ਤੇ ਸੂਚੀ' : language === 'en' ? 'Sacred Nitnem Index & Chapters' : 'पावन नितनेम अनुक्रमणिका व सूची'}
                    </h2>
                    <p className="text-xs text-amber-100 font-serif">
                      {language === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ (੭ ਭਾਗ)' : language === 'en' ? 'Satguru Kabir Saheb Nitnem Gutka Saheb (7 Sacred Sections)' : 'सतगुरु कबीर साहेब नितनेम गुटका साहेब (७ पावन खंड)'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                  {/* Collapse / Expand All Button */}
                  {!isIndexSectionCollapsed && (
                    <button
                      type="button"
                      onClick={toggleAllIndexSections}
                      className="min-h-[40px] sm:min-h-[44px] px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white border border-white/30 text-xs font-bold font-serif transition cursor-pointer shadow-2xs flex items-center gap-1.5 whitespace-nowrap"
                      title={language === 'pb' ? 'ਸਾਰੇ ਅਧਿਆਇ ਖੋਲ੍ਹੋ/ਸਮੇਟੋ' : language === 'en' ? 'Toggle All Chapters' : 'सभी अध्याय खोलें/समेटें'}
                    >
                      <span>
                        {filteredGranthSuchi.every((s) => collapsedIndexSections[s.sectionId])
                          ? (language === 'pb' ? 'ਸਾਰੇ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Expand All' : 'सभी खोलें')
                          : (language === 'pb' ? 'ਸਾਰੇ ਸਮੇਟੋ' : language === 'en' ? 'Collapse All' : 'सभी समेटें')}
                      </span>
                    </button>
                  )}

                  {/* V-Shape Master Index Section Toggle (अनुक्रमणिका बंद करें / खोलें) */}
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setIsIndexSectionCollapsed(!isIndexSectionCollapsed);
                    }}
                    className="min-h-[40px] sm:min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white text-[#7C1D00] border border-white font-bold font-serif text-xs flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 transition cursor-pointer whitespace-nowrap"
                    title={
                      isIndexSectionCollapsed
                        ? (language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Show Index' : 'अनुक्रमणिका खोलें')
                        : (language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ ਬੰਦ ਕਰੋ' : language === 'en' ? 'Hide Index' : 'अनुक्रमणिका बंद करें')
                    }
                  >
                    {isIndexSectionCollapsed ? (
                      <>
                        <ChevronDown className="w-4 h-4 text-[#8B2500] animate-bounce shrink-0" />
                        <span>{language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Show Index' : 'अनुक्रमणिका खोलें'}</span>
                      </>
                    ) : (
                      <>
                        <ChevronUp className="w-4 h-4 text-[#8B2500] shrink-0" />
                        <span>{language === 'pb' ? 'ਅਨੁਕ੍ਰਮਣਿਕਾ ਬੰਦ ਕਰੋ' : language === 'en' ? 'Hide Index' : 'अनुक्रमणिका बंद करें'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Category Tabs in Selection View (Visible when Index is open) */}
              {!isIndexSectionCollapsed && (
                <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1 scrollbar-hide border-t border-white/20">
                  {MAJOR_GRANTH_CATEGORIES.map((cat) => {
                    const isSmartSuggestedCat =
                      cat.id === smartRecommendation.primaryCategoryId ||
                      (smartRecommendation.isPurnimaToday && cat.id === 'poonam-mahatmya');
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer flex items-center gap-1.5 ${
                          selectedGranthCategory === cat.id
                            ? 'bg-white text-[#7C1D00] font-black shadow-md border-white'
                            : isSmartSuggestedCat
                            ? 'bg-amber-300/25 hover:bg-amber-300/35 text-amber-50 border-amber-200/70'
                            : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
                        }`}
                      >
                        {isSmartSuggestedCat && <span>{cat.id === 'poonam-mahatmya' ? '🌕' : '✨'}</span>}
                        <span>{cat.title[language] || cat.title.hi}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. STRICT 7-SECTION INDEX FROM src/data/nitnem_master_index.json */}
            {!isIndexSectionCollapsed && (
              <div className="space-y-4">
                {filteredGranthSuchi.map((section: CanonicalMasterSection) => {
                  const sectionTitle = section.title[language] || section.title.hi;
                  const majorCatId = MASTER_SECTION_TO_CAT_ID[section.sectionId] || 'prabhat-path';
                  const liveCatSections = canonicalSections.filter(
                    (s) => s.majorCategoryId === majorCatId
                  );
                  const liveById = new Map(liveCatSections.map((s) => [s.id, s]));

                  const totalChaptersCount = section.chapters.length;
                  const isSecCollapsed = !!collapsedIndexSections[section.sectionId];
                  const isRecommendedSec = majorCatId === smartRecommendation.primaryCategoryId;
                  const isPurnimaSec = smartRecommendation.isPurnimaToday && majorCatId === 'poonam-mahatmya';

                  const getFirstLeafId = (ch?: CanonicalMasterChapter): string => {
                    if (!ch) return liveCatSections[0]?.id || '';
                    if (ch.subChapters && ch.subChapters.length > 0) {
                      return ch.subChapters[0].id;
                    }
                    return ch.id;
                  };

                  return (
                    <div
                      key={section.sectionId}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: (isPurnimaSec || isRecommendedSec) ? theme.accentGold : theme.cardBorder,
                        color: theme.textPrimary,
                      }}
                      className={`rounded-3xl p-4 sm:p-5 shadow-md hover:shadow-lg backdrop-blur-md transition-all space-y-3 border-2 ${
                        (isPurnimaSec || isRecommendedSec) ? 'ring-2 ring-amber-500/25' : ''
                      }`}
                    >
                      {/* Section Main Header with V-Shape Chevron Toggle */}
                      <div style={{ borderColor: theme.cardBorder }} className="flex items-center justify-between gap-2 border-b pb-2.5">
                        <div
                          onClick={() => toggleSingleIndexSection(section.sectionId)}
                          className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1 pr-2"
                        >
                          <div
                            style={{
                              backgroundColor: theme.buttonPrimaryBg,
                              color: theme.buttonPrimaryText,
                            }}
                            className="w-10 h-10 rounded-2xl flex items-center justify-center font-serif font-black text-sm shadow-xs shrink-0 group-hover:scale-105 transition-transform"
                          >
                            {section.sectionNumber}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-base sm:text-lg leading-snug line-clamp-2 transition-colors">
                                {sectionTitle}
                              </h3>
                              {isRecommendedSec && (
                                <span
                                  style={{ backgroundColor: theme.stepActiveBg, color: theme.sacredMaroon, borderColor: theme.accentGold }}
                                  className="px-2 py-0.5 rounded-full border text-[0.625rem] font-bold font-serif whitespace-nowrap"
                                >
                                  ✨ {language === 'pb' ? 'ਨਿਰਧਾਰਤ ਪਾਠ' : language === 'en' ? 'Recommended Now' : 'अभी निर्धारित'}
                                </span>
                              )}
                              {isPurnimaSec && (
                                <span
                                  style={{ backgroundColor: theme.accentGoldLight, color: theme.sacredMaroon, borderColor: theme.accentGold }}
                                  className="px-2 py-0.5 rounded-full border text-[0.625rem] font-bold font-serif whitespace-nowrap"
                                >
                                  🌕 {language === 'pb' ? 'ਪੂਰਨਮਾਸ਼ੀ' : language === 'en' ? 'Purnima Today' : 'पूर्णिमा विशेष'}
                                </span>
                              )}
                            </div>
                            <span style={{ color: theme.textSecondary }} className="text-[0.6875rem] font-mono block truncate">
                              {totalChaptersCount > 1
                                ? (language === 'pb'
                                    ? `${totalChaptersCount} ਅਧਿਆਇ / ਪਾਠ`
                                    : language === 'en'
                                    ? `${totalChaptersCount} Chapters`
                                    : `${totalChaptersCount} अध्याय / पाठ`)
                                : (language === 'pb' ? 'ਸੰਪੂਰਨ ਪਾਠ' : language === 'en' ? 'Complete Recitation' : 'सम्पूर्ण पाठ')}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const firstTarget = getFirstLeafId(section.chapters[0]);
                              if (firstTarget) {
                                handleSelectSection(firstTarget);
                                setViewMode('reading');
                              }
                            }}
                            style={{
                              backgroundColor: theme.buttonPrimaryBg,
                              color: theme.buttonPrimaryText,
                            }}
                            className="min-h-[44px] px-3 py-1.5 rounded-xl font-serif font-bold text-xs flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen size={14} />
                            <span className="hidden sm:inline">
                              {language === 'pb' ? 'ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ' : language === 'en' ? 'Start Path' : 'पाठ आरंभ'}
                            </span>
                          </button>

                          {/* V-Shape Individual Section Collapse Button */}
                          <button
                            type="button"
                            onClick={() => toggleSingleIndexSection(section.sectionId)}
                            style={{
                              backgroundColor: theme.stepActiveBg,
                              color: theme.sacredMaroon,
                              borderColor: theme.accentGold,
                            }}
                            className="min-w-[44px] min-h-[44px] p-2 rounded-xl border hover:opacity-90 transition cursor-pointer flex items-center justify-center"
                            title={isSecCollapsed ? 'ਖੋਲ੍ਹੋ (Expand)' : 'ਸਮੇਟੋ (Collapse)'}
                            aria-label="Toggle Section"
                          >
                            {isSecCollapsed ? (
                              <ChevronDown size={18} />
                            ) : (
                              <ChevronUp size={18} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Strict Master Index Chapters & Grouped Sub-Chapters */}
                      {!isSecCollapsed && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                          {section.chapters.map((ch: CanonicalMasterChapter) => {
                            const chapterTitle = ch.title[language] || ch.title.hi;
                            const hasSubs = Boolean(ch.subChapters && ch.subChapters.length > 0);

                            if (hasSubs && ch.subChapters) {
                              return (
                                <div
                                  key={`${section.sectionId}-${ch.id}`}
                                  style={{
                                    backgroundColor: theme.bgSecondary,
                                    borderColor: theme.cardBorder,
                                    color: theme.textPrimary,
                                  }}
                                  className="rounded-2xl p-3 flex flex-col gap-2 border backdrop-blur-sm shadow-2xs md:col-span-2 lg:col-span-3"
                                >
                                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-500/15">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        style={{
                                          backgroundColor: theme.stepActiveBg,
                                          color: theme.sacredMaroon,
                                          borderColor: theme.cardBorder,
                                        }}
                                        className="text-[0.6875rem] font-mono font-bold px-2 py-0.5 rounded-lg border shrink-0"
                                      >
                                        {ch.order}
                                      </span>
                                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-xs sm:text-sm leading-snug truncate">
                                        {chapterTitle}
                                      </h4>
                                    </div>
                                    <span style={{ color: theme.textSecondary }} className="text-[0.625rem] font-mono font-bold shrink-0">
                                      {ch.subChapters.length} {language === 'pb' ? 'ਉਪ-ਪਾਠ' : language === 'en' ? 'Parts' : 'भाग'}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                    {ch.subChapters.map((sub: CanonicalMasterSubChapter) => {
                                      const subLive = liveById.get(sub.id);
                                      const subTitle = sub.title[language] || sub.title.hi;
                                      const subVerseCount = subLive?.verses?.length || 0;
                                      return (
                                        <div
                                          key={sub.id}
                                          onClick={() => {
                                            handleSelectSection(sub.id);
                                            setViewMode('reading');
                                          }}
                                          style={{
                                            backgroundColor: theme.cardBg,
                                            borderColor: theme.cardBorder,
                                            color: theme.textPrimary,
                                          }}
                                          className="rounded-xl p-2.5 flex items-center justify-between gap-2 transition-all group cursor-pointer border hover:border-amber-500/60 shadow-2xs"
                                        >
                                          <div className="min-w-0 flex-1">
                                            <h5 style={{ color: theme.textPrimary }} className="font-serif font-bold text-xs leading-snug line-clamp-2">
                                              {subTitle}
                                            </h5>
                                            {subVerseCount > 0 && (
                                              <p style={{ color: theme.accentGold }} className="text-[0.625rem] font-mono font-bold truncate mt-0.5">
                                                ✓ {subVerseCount} {rt.pad}
                                              </p>
                                            )}
                                          </div>
                                          <div className="flex items-center gap-1 shrink-0">
                                            <button
                                              type="button"
                                              onClick={async (e) => {
                                                e.stopPropagation();
                                                handleSelectSection(sub.id);
                                                setViewMode('reading');
                                                const loadedSec = subLive || (await loadNitnemSectionById(sub.id));
                                                if (loadedSec?.verses && loadedSec.verses.length > 0) {
                                                  setTimeout(() => handlePlayVoice(loadedSec.verses[0]), 300);
                                                }
                                              }}
                                              style={{
                                                backgroundColor: theme.buttonPrimaryBg,
                                                color: theme.buttonPrimaryText,
                                              }}
                                              className="w-8 h-8 rounded-full flex items-center justify-center hover:scale-105 transition cursor-pointer shadow-2xs"
                                              title={language === 'pb' ? 'ਸੁਣੋ' : language === 'en' ? 'Listen' : 'श्रवण'}
                                              aria-label={`Play ${subTitle}`}
                                            >
                                              <Play size={12} className="ml-0.5" />
                                            </button>
                                            <ChevronRight size={14} style={{ color: theme.accentGold }} className="group-hover:translate-x-0.5 transition-transform" />
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            }

                            const liveSection = liveById.get(ch.id);
                            const verseCount = liveSection?.verses?.length || 0;
                            const isMadhyahnHighlighted =
                              smartRecommendation.prahar === 'noon' && ch.id === 'gayatri-3';

                            return (
                              <div
                                key={`${section.sectionId}-${ch.id}`}
                                onClick={() => {
                                  handleSelectSection(ch.id);
                                  setViewMode('reading');
                                }}
                                style={{
                                  backgroundColor: isMadhyahnHighlighted ? theme.stepActiveBg : theme.bgSecondary,
                                  borderColor: isMadhyahnHighlighted ? theme.accentGold : theme.cardBorder,
                                  color: theme.textPrimary,
                                }}
                                className="rounded-2xl p-3 flex flex-col justify-between gap-2.5 transition-all group cursor-pointer border backdrop-blur-sm shadow-2xs hover:shadow-sm"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                                    <span
                                      style={{
                                        backgroundColor: theme.stepActiveBg,
                                        color: theme.sacredMaroon,
                                        borderColor: theme.cardBorder,
                                      }}
                                      className="text-[0.6875rem] font-mono font-bold px-2 py-0.5 rounded-lg border shrink-0"
                                    >
                                      {ch.order}
                                    </span>
                                    <div className="min-w-0">
                                      <h4 style={{ color: theme.textPrimary }} className="font-serif font-bold text-xs sm:text-sm leading-snug line-clamp-2">
                                        {chapterTitle}
                                      </h4>
                                      {verseCount > 0 && (
                                        <p style={{ color: theme.accentGold }} className="text-[0.625rem] font-mono font-bold truncate mt-0.5">
                                          ✓ {verseCount} {rt.pad}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={async (e) => {
                                        e.stopPropagation();
                                        handleSelectSection(ch.id);
                                        setViewMode('reading');
                                        const loadedSec = liveSection || (await loadNitnemSectionById(ch.id));
                                        if (loadedSec?.verses && loadedSec.verses.length > 0) {
                                          setTimeout(() => handlePlayVoice(loadedSec.verses[0]), 300);
                                        }
                                      }}
                                      style={{
                                        backgroundColor: theme.buttonPrimaryBg,
                                        color: theme.buttonPrimaryText,
                                      }}
                                      className="w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 transition cursor-pointer shadow-2xs"
                                      title={language === 'pb' ? 'ਸੁਣੋ' : language === 'en' ? 'Listen' : 'श्रवण'}
                                      aria-label={`Play ${chapterTitle}`}
                                    >
                                      <Play size={13} className="ml-0.5" />
                                    </button>
                                    <ChevronRight size={15} style={{ color: theme.accentGold }} className="group-hover:translate-x-0.5 transition-transform" />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. QUICK SADHANA & SPECIAL PANTHIC VAULTS (PLACED BELOW INDEX) */}
            <div style={{ borderColor: theme.cardBorder }} className="pt-3 border-t space-y-4">
              <div className="flex items-center justify-between">
                <h3 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-sm flex items-center gap-1.5">
                  <Sparkles size={16} style={{ color: theme.accentGold }} />
                  <span>{language === 'pb' ? 'ਤਵਰਿਤ ਸਾਧਨਾ ਤੇ ਪੰਥਕ ਸੇਵਾਵਾਂ' : language === 'en' ? 'Quick Sadhana & Panthic Vaults' : 'त्वरित साधना एवं पंथिक सेवाएं'}</span>
                </h3>
              </div>

              {/* Quick Sadhana Bar: Resume Last Read & Mala Counter */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Last Read Resume Card */}
                {lastReadPosition ? (
                  <div
                    onClick={handleResumeLastRead}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.accentGold,
                      color: theme.textPrimary,
                    }}
                    className="border-2 rounded-3xl p-4 flex items-center justify-between cursor-pointer hover:shadow-md backdrop-blur-md transition shadow-xs group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        style={{
                          backgroundColor: theme.buttonPrimaryBg,
                          color: theme.buttonPrimaryText,
                        }}
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform"
                      >
                        <BookmarkCheck size={20} />
                      </div>
                      <div>
                        <span style={{ color: theme.accentGold }} className="text-[0.625rem] font-bold uppercase tracking-wider block">
                          {language === 'pb' ? 'ਪਿਛਲਾ ਪਾਠ ਜਾਰੀ ਰੱਖੋ' : language === 'en' ? 'Resume Last Read' : 'पिछला पाठ जारी रखें'}
                        </span>
                        <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm leading-snug line-clamp-2">
                          {lastReadPosition.title} • {language === 'pb' ? `ਪੰਨਾ ${lastReadPosition.verseIndex + 1}` : language === 'en' ? `Page ${lastReadPosition.verseIndex + 1}` : `पृष्ठ ${lastReadPosition.verseIndex + 1}`}
                        </h4>
                      </div>
                    </div>
                    <ChevronRight size={18} style={{ color: theme.sacredMaroon }} className="group-hover:translate-x-1 transition-transform shrink-0" />
                  </div>
                ) : (
                  <div
                    onClick={() => {
                      if (canonicalSections[0]?.id) {
                        handleSelectSection(canonicalSections[0].id);
                        setViewMode('reading');
                      }
                    }}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.accentGold,
                      color: theme.textPrimary,
                    }}
                    className="border-2 rounded-3xl p-4 flex items-center justify-between cursor-pointer hover:shadow-md backdrop-blur-md transition shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        style={{
                          backgroundColor: theme.buttonPrimaryBg,
                          color: theme.buttonPrimaryText,
                        }}
                        className="w-10 h-10 rounded-2xl flex items-center justify-center"
                      >
                        <BookOpen size={20} />
                      </div>
                      <div>
                        <span style={{ color: theme.accentGold }} className="text-[0.625rem] font-bold uppercase tracking-wider block">
                          {language === 'pb' ? 'ਅੰਮ੍ਰਿਤਵੇਲਾ ਨਿਤਨੇਮ' : language === 'en' ? 'Daily Nitnem' : 'अमृतवेला नितनेम'}
                        </span>
                        <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm">
                          {canonicalSections[0]?.title[language] || canonicalSections[0]?.title.hi || localizedBookTitle}
                        </h4>
                      </div>
                    </div>
                    <ChevronRight size={18} style={{ color: theme.sacredMaroon }} className="shrink-0" />
                  </div>
                )}

                {/* Digital Jaap Mala Quick Button */}
                <div
                  onClick={() => setShowMalaModal(true)}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="border-2 rounded-3xl p-4 flex items-center justify-between cursor-pointer hover:border-emerald-500 backdrop-blur-md transition shadow-xs group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <span className="text-xl">📿</span>
                    </div>
                    <div>
                      <span className="text-[0.625rem] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block">
                        {language === 'pb' ? 'ਸਿਮਰਨ ਸਾਧਨਾ' : language === 'en' ? 'Simran Sadhana' : 'सिमरन साधना'}
                      </span>
                      <h4 style={{ color: theme.textPrimary }} className="font-serif font-black text-sm">
                        {language === 'pb' ? 'ਜਾਪ ਮਾਲਾ ਕਾਊਂਟਰ (੧੦੮ ਮਣਕੇ)' : language === 'en' ? 'Jaap Mala Counter (108 Beads)' : 'जाप माला काउंटर (१०८ मनके)'}
                      </h4>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-emerald-700 dark:text-emerald-300 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </div>

              {/* Specialized Panthic Live Shortcuts: Acharya Parampara (Slot #40), Rehatnama (Slot #58) & Chouka-Aarti (Slot #22/#42) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Slot #40 Shortcut: Acharya Parampara & Vansh Bayalis */}
                <button
                  type="button"
                  id="nitnem-acharya-parampara-shortcut"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowAcharyaModal(true);
                  }}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="border-2 rounded-3xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-amber-500/70 hover:shadow-md active:scale-[0.99] backdrop-blur-md transition-all shadow-xs group text-left w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0"
                    >
                      <span className="text-lg">👑</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm leading-snug line-clamp-2">
                        {language === 'pb'
                          ? 'ਆਚਾਰੀਆ ਪਰੰਪਰਾ ਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ'
                          : language === 'en'
                          ? 'Acharya Parampara & Vansh Bayalis'
                          : 'आचार्य परंपरा व वंश बयालीस'}
                      </h4>
                      <p style={{ color: theme.textSecondary }} className="text-xs font-serif font-semibold line-clamp-2 mt-0.5">
                        {language === 'pb'
                          ? `ਦਾਮਾਖੇੜਾ ਪਾਵਨ ਗੱਦੀ • ${liveVaultCounts.vansh} ਵੰਸ਼ (Slot #40)`
                          : language === 'en'
                          ? `Damakheda Gaddi • ${liveVaultCounts.vansh} Vansh (Slot #40)`
                          : `दामाखेड़ा पावन गद्दी • ${liveVaultCounts.vansh} वंश (Slot #40)`}
                      </p>
                    </div>
                  </div>
                  <span
                    style={{ color: theme.accentGold }}
                    className="text-xs font-serif font-bold whitespace-nowrap underline decoration-dotted shrink-0"
                  >
                    {language === 'pb' ? 'ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open' : 'खोलें'} →
                  </span>
                </button>

                {/* Slot #58 Shortcut: Rehatnama (50 Rules) */}
                <button
                  type="button"
                  id="nitnem-rehatnama-shortcut"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowRehatnamaModal(true);
                  }}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="border-2 rounded-3xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-amber-500/70 hover:shadow-md active:scale-[0.99] backdrop-blur-md transition-all shadow-xs group text-left w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0"
                    >
                      <span className="text-lg">📜</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm leading-snug line-clamp-2">
                        {language === 'pb'
                          ? 'ਰਹਤਨਾਮਾ (੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)'
                          : language === 'en'
                          ? 'Rehatnama (50 Religious Rules)'
                          : 'रहतनामा (50 धार्मिक नियम)'}
                      </h4>
                      <p style={{ color: theme.textSecondary }} className="text-xs font-serif font-semibold line-clamp-2 mt-0.5">
                        {language === 'pb'
                          ? `ਕਬੀਰ ਪੰਥ ਰਹਤ ਮਰਿਆਦਾ • ${liveVaultCounts.rehatnama} ਨਿਯਮ (Slot #58)`
                          : language === 'en'
                          ? `Kabir Panth Code • ${liveVaultCounts.rehatnama} Rules (Slot #58)`
                          : `कबीर पंथ रहत मर्यादा • ${liveVaultCounts.rehatnama} नियम (Slot #58)`}
                      </p>
                    </div>
                  </div>
                  <span
                    style={{ color: theme.accentGold }}
                    className="text-xs font-serif font-bold whitespace-nowrap underline decoration-dotted shrink-0"
                  >
                    {language === 'pb' ? 'ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open' : 'खोलें'} →
                  </span>
                </button>

                {/* Slot #22/#42 Shortcut: Chouka-Aarti Vidhi & Satvik Niyam */}
                <button
                  type="button"
                  id="nitnem-chouka-aarti-card"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowChoukaVidhiModal(true);
                  }}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="border-2 rounded-3xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-amber-500/70 hover:shadow-md active:scale-[0.99] backdrop-blur-md transition-all shadow-xs group text-left w-full"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0"
                    >
                      <span className="text-lg">🪷</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-black text-sm leading-snug line-clamp-2">
                        {language === 'pb'
                          ? 'ਚੌਕਾ-ਆਰਤੀ: ਪਾਵਨ ਵਿਧੀ ਅਤੇ ਸਾਤਵਿਕ ਨਿਯਮ'
                          : language === 'en'
                          ? 'Chouka Aarti: Sacred Vidhi & Holy Rules'
                          : 'चौका-आरती: पावन विधि एवं सात्विक नियम'}
                      </h4>
                      <p style={{ color: theme.textSecondary }} className="text-xs font-serif font-semibold line-clamp-2 mt-0.5">
                        {language === 'pb'
                          ? 'ਪੰਥਕ ਮਰਿਆਦਾ ਤੇ ਚੌਕਾ-ਆਰਤੀ (Slot #22/#42)'
                          : language === 'en'
                          ? 'Panthic Maryada & Chouka Vidhi (Slot #22/#42)'
                          : 'पंथिक मर्यादा व चौका-आरती (Slot #22/#42)'}
                      </p>
                    </div>
                  </div>
                  <span
                    style={{ color: theme.accentGold }}
                    className="text-xs font-serif font-bold whitespace-nowrap underline decoration-dotted shrink-0"
                  >
                    {language === 'pb' ? 'ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open' : 'खोलें'} →
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* READING VIEW: Actual Text Content (100% Full Mobile Responsive Layout)    */
          /* ========================================================================= */
          <div className="w-full max-w-6xl mx-auto px-1 sm:px-4 relative flex flex-col">
            
            {/* Divya Shvas Chakra overlay when active (Hidden in Zen Mode) */}
            {showBreathingGuide && !isZenMode && (
              <div className="my-2 p-3 bg-amber-500/10 dark:bg-amber-500/5 rounded-3xl border-2 border-amber-400/50 flex flex-col items-center justify-center gap-2 animate-pulse shadow-sm shrink-0">
                <h4 className="font-serif font-black text-xs text-amber-950 dark:text-amber-200">
                  🌀 {language === 'pb' ? 'ਦਿਵਯ ਸ਼ਵਾਸ ਚੱਕਰ (ਪ੍ਰਾਣਾਯਾਮ ਸਾਧਨਾ)' : language === 'en' ? 'Divine Breathing Cycle' : 'दिव्य श्वास चक्र (प्राणायाम साधना)'}
                </h4>
                <div className="flex items-center gap-4">
                  {/* Outer circle */}
                  <div className={`w-14 h-14 rounded-full border-4 border-amber-500 flex items-center justify-center transition-all duration-1000 ${
                    breathPhase === 'inhale' ? 'scale-110 bg-amber-500/20' : 
                    breathPhase === 'hold' ? 'scale-110 bg-amber-500/40' : 
                    breathPhase === 'exhale' ? 'scale-95 bg-transparent' : 'scale-90 bg-black/10'
                  }`}>
                    <span className="text-[0.5625rem] font-black uppercase text-amber-950 dark:text-amber-200">
                      {breathPhase === 'inhale'
                        ? (language === 'pb' ? 'ਸੁਆਸ ਭਰੋ' : language === 'en' ? 'Inhale' : 'श्वास भरें')
                        : breathPhase === 'hold'
                        ? (language === 'pb' ? 'ਰੋਕੋ' : language === 'en' ? 'Hold' : 'रोकें')
                        : breathPhase === 'exhale'
                        ? (language === 'pb' ? 'ਛੱਡੋ' : language === 'en' ? 'Exhale' : 'छोड़ें')
                        : (language === 'pb' ? 'ਬਾਹਰ ਰੋਕੋ' : language === 'en' ? 'Hold Out' : 'बाहर रोकें')}
                    </span>
                  </div>
                  <p className="text-[0.6875rem] font-serif font-bold text-gray-700 dark:text-gray-300 max-w-md leading-relaxed text-left">
                    {breathPhase === 'inhale'
                      ? (language === 'pb' ? 'ਨਾਸਕਾ ਰਾਹੀਂ ਪਾਵਨ ਸੁਆਸ ਅੰਦਰ ਭਰੋ।' : language === 'en' ? 'Slowly inhale sacred breath.' : 'नासिका द्वारा पावन श्वास धीरे-धीरे अंदर भरें।')
                      : breathPhase === 'hold'
                      ? (language === 'pb' ? 'ਸੁਆਸ ਅੰਦਰ ਰੋਕ ਕੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਕਰੋ।' : language === 'en' ? 'Hold breath inside, meditate on Satyanaam.' : 'श्वास अंदर रोककर सत्यनाम सुमिरन करें।')
                      : breathPhase === 'exhale'
                      ? (language === 'pb' ? 'ਸੁਆਸ ਹੌਲੀ-ਹੌਲੀ ਬਾਹਰ ਛੱਡੋ।' : language === 'en' ? 'Slowly exhale breath.' : 'श्वास धीरे-धीरे बाहर छोड़ें।')
                      : (language === 'pb' ? 'ਸੁਆਸ ਬਾਹਰ ਰੋਕ ਕੇ ਸ਼ਾਂਤ ਚਿੱਤ ਹੋਵੋ।' : language === 'en' ? 'Hold breath out, tranquil mind.' : 'श्वास बाहर रोककर शांत चित्त हो जाएं।')}
                  </p>
                </div>
              </div>
            )}

            {/* Scroll Area Start: Dedicated Smooth-Scroll Container with Gesture Support */}
            {!isPageFlipMode ? (
              <motion.div 
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleFramerMotionDragEnd}
                className="flex flex-col w-full touch-pan-y"
              >
                {/* The Smooth-Scroll Viewport */}
                <div
                  ref={smoothScrollRef}
                  id="nitnem-smooth-scroll-container"
                  onScroll={handleContainerScroll}
                  onTouchStart={handleManualScrollStart}
                  onWheel={handleManualScrollStart}
                  className="nitnem-smooth-scroll-viewport w-full flex-1 select-none"
                  style={{
                    WebkitOverflowScrolling: 'touch',
                    overflowAnchor: 'none',
                    scrollBehavior: 'auto',
                    scrollSnapType: 'none',
                  }}
                >
                  <div className={`${
                    isZenMode
                      ? 'max-w-3xl mx-auto space-y-4 pb-6 pt-3 sm:pt-4 px-3 sm:px-6'
                      : isPureVaniMode
                      ? 'max-w-3xl mx-auto space-y-5 pb-24 pt-3 sm:pt-4 px-3 sm:px-6'
                      : 'space-y-5 pb-6 pt-3 sm:pt-4 px-3 sm:px-4'
                  }`}>
                    {/* Top Sacred Section Header Card */}
                    {isZenMode ? (
                      <div
                        id="nitnem-reading-top-header"
                        className="py-2 px-3 text-center"
                      >
                        <h2 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-2xl font-black font-serif">
                          {currentSection.title[language] || currentSection.title.hi}
                        </h2>
                      </div>
                    ) : isPureVaniMode ? (
                      <div
                        id="nitnem-reading-top-header"
                        className="py-3 px-4 border-b border-amber-500/25 text-center space-y-1"
                      >
                        <p className="text-xs font-serif text-amber-800 dark:text-amber-300">
                          <span>
                            {language === 'pb' ? 'ਸਿਰਫ਼ ਬਾਣੀ' : language === 'en' ? 'Pure Vani' : 'सिर्फ वाणी'}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">
                            {language === 'pb'
                              ? `ਅਧਿਆਇ ${granthContext.currentIndex + 1}/${granthContext.totalCount}`
                              : language === 'en'
                              ? `Ch ${granthContext.currentIndex + 1}/${granthContext.totalCount}`
                              : `अध्याय ${granthContext.currentIndex + 1}/${granthContext.totalCount}`}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">
                            {versesList.length} {language === 'pb' ? 'ਪਦ' : language === 'en' ? 'Verses' : 'पद'}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {!isBackgroundDhunPlaying
                              ? (language === 'pb' ? 'ਧੁਨ ਬੰਦ' : language === 'en' ? 'Dhun Off' : 'धुन बंद')
                              : dhunSound === 'satyanaam'
                              ? (language === 'pb' ? 'ਸਤਯਨਾਮ ਧੁਨ' : language === 'en' ? 'Satyanaam Dhun' : 'सत्यनाम धुन')
                              : dhunSound === 'tanpura'
                              ? (language === 'pb' ? 'ਤਾਨਪੁਰਾ' : language === 'en' ? 'Tanpura' : 'तानपुरा')
                              : (language === 'pb' ? 'ਬੰਸਰੀ' : language === 'en' ? 'Flute' : 'बांसुरी')}
                          </span>
                        </p>
                        <h2 className="text-xl sm:text-2xl font-black font-serif text-amber-950 dark:text-amber-100">
                          {currentSection.title[language] || currentSection.title.hi}
                        </h2>
                      </div>
                    ) : (
                      <div 
                        id="nitnem-reading-top-header"
                        style={{
                          scrollSnapAlign: 'start',
                          color: theme.textPrimary,
                          borderColor: 'rgba(217, 119, 6, 0.25)',
                        }}
                        className="nitnem-verse-snap-item snap-start py-3 sm:py-4 px-2 border-b text-center space-y-1.5"
                      >

                        <div className="space-y-1">
                          <span style={{ color: theme.accentGold }} className="text-[0.625rem] sm:text-xs font-mono font-bold uppercase tracking-wider block">
                            {language === 'pb' ? 'ਪਾਵਨ ਨਿਤਨੇਮ ਪਾਠ' : language === 'en' ? 'Sacred Nitnem Recitation' : 'पावन नितनेम पाठ'} · {granthContext.currentIndex + 1}/{granthContext.totalCount} · {versesList.length} {language === 'pb' ? 'ਪਦ' : language === 'en' ? 'Verses' : 'पद'}
                          </span>
                          <h2 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-2xl font-black font-serif">
                            {currentSection.title[language] || currentSection.title.hi}
                          </h2>
                          {currentSection.subtitle && (
                            <p style={{ color: theme.textSecondary }} className="text-xs sm:text-sm font-serif max-w-xl mx-auto">
                              {currentSection.subtitle[language] || currentSection.subtitle.hi}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Pinned Focused Study Card */}
                    {pinnedVerse && (
                      <div className="sticky top-0 z-20 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-600/20 dark:from-amber-950/80 dark:to-zinc-900/90 border-2 border-amber-500/60 backdrop-blur-md shadow-lg space-y-2.5 animate-fadeIn">
                        <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 pb-2">
                          <div className="flex items-center gap-1.5 font-black font-serif text-xs text-amber-950 dark:text-amber-200">
                            <Pin size={14} className="text-amber-600 dark:text-amber-400 rotate-45" />
                            <span>{language === 'pb' ? 'ਪਿਨ ਕੀਤਾ ਧਿਆਨ ਪਦ (Focused Verse)' : language === 'en' ? '📌 Pinned Focused Verse' : '📌 पिन किया गया पद (विशेष ध्यान)'}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPinnedVerseId(null);
                              sacredHaptics.lightTap();
                            }}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-amber-900 dark:text-amber-200 bg-amber-500/20 hover:bg-amber-500/40 transition cursor-pointer"
                          >
                            ✕ {language === 'pb' ? 'ਹਟਾਓ (Unpin)' : language === 'en' ? 'Unpin' : 'हटाएं (Unpin)'}
                          </button>
                        </div>
                        <div className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-black text-center text-sm sm:text-base leading-relaxed text-amber-950 dark:text-amber-100`}>
                          {(pinnedVerse.lines[language] || pinnedVerse.lines.hi).map((l, idx) => (
                            <div key={idx} className="my-0.5">{l}</div>
                          ))}
                        </div>
                        {pinnedVerse.bhavarth && (
                          <div className="p-2.5 rounded-xl bg-amber-500/10 dark:bg-amber-900/40 text-xs font-serif text-amber-900 dark:text-amber-200 leading-relaxed border border-amber-400/40">
                            <span className="font-bold">
                              {language === 'pb' ? '।। ਭਾਵਾਰਥ ।।: ' : language === 'en' ? '|| Meaning ||: ' : '।। भावार्थ ।।: '}
                            </span>
                            {pinnedVerse.bhavarth[language] || pinnedVerse.bhavarth.hi}
                          </div>
                        )}
                      </div>
                    )}

                    {(isLoadingCategoryData || String(versesList[0]?.id ?? '').includes('-placeholder-')) ? (
                      <SacredLoader language={language} compact />
                    ) : (() => {
                      const rawBodyObj =
                        currentSection.body && typeof currentSection.body === 'object'
                          ? (currentSection.body as { hi?: string; pb?: string; en?: string })
                          : null;
                      const rawBodyCandidate =
                        (rawBodyObj
                          ? rawBodyObj[language] || rawBodyObj.hi || rawBodyObj.pb || rawBodyObj.en || ''
                          : typeof currentSection.body === 'string'
                          ? currentSection.body
                          : '') ||
                        currentSection.bodyHi ||
                        currentSection.moolVani ||
                        currentSection.content ||
                        '';
                      const rawBodyLines = rawBodyCandidate
                        .split(/\r?\n/)
                        .map((l) => l.trim())
                        .filter(
                          (l) =>
                            Boolean(l) &&
                            !l.includes('पावन वचनों का अमृत सुमिरन') &&
                            !l.includes('ਪਾਵਨ ਬਚਨਾਂ ਦਾ ਅੰਮ੍ਰਿਤ ਸਿਮਰਨ') &&
                            !l.toLowerCase().includes('sacred contemplation of satguru kabir saheb')
                        );

                      const hasRenderableVerses = versesList.length > 0;
                      const hasRenderableLegacyBody = !hasRenderableVerses && rawBodyLines.length > 0;

                      if (!hasRenderableVerses && !hasRenderableLegacyBody) {
                        return (
                          <section
                            aria-label={language === 'pb' ? 'ਖਾਲੀ ਪਾਠ ਸਥਾਨ' : language === 'en' ? 'Empty Path Space' : 'रिक्त पाठ स्थान'}
                            style={{
                              backgroundColor: theme.cardBg,
                              borderColor: theme.cardBorder,
                              color: theme.textPrimary,
                            }}
                            className="max-w-2xl mx-auto my-6 rounded-2xl border backdrop-blur-md px-6 py-10 sm:px-10 sm:py-14 text-center space-y-5 shadow-sm"
                          >
                            <p className="text-xs uppercase tracking-widest font-sans text-stone-500 dark:text-amber-300/75">
                              <span>
                                {MAJOR_GRANTH_CATEGORIES.find((c) => c.id === currentSection.majorCategoryId)?.title[language] ||
                                  MAJOR_GRANTH_CATEGORIES.find((c) => c.id === currentSection.majorCategoryId)?.title.hi ||
                                  localizedBookTitle}
                              </span>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">
                                {language === 'pb'
                                  ? `ਅਧਿਆਇ ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`
                                  : language === 'en'
                                  ? `Chapter ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`
                                  : `अध्याय ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`}
                              </span>
                            </p>

                            <div className="border-t border-b border-stone-200/90 dark:border-amber-900/35 py-6 space-y-3">
                              <h3 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-900 dark:text-amber-100 leading-snug">
                                {currentSection.title[language] || currentSection.title.hi}
                              </h3>
                              <p className="max-w-prose mx-auto text-sm sm:text-base font-serif text-stone-600 dark:text-stone-300 leading-relaxed">
                                {language === 'pb'
                                  ? 'ਇਸ ਅਧਿਆਇ ਦਾ ਪਾਵਨ ਪਾਠ ਜੋੜੇ ਜਾਣ ਲਈ ਇਹ ਸਥਾਨ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਾਫ਼ ਅਤੇ ਤਿਆਰ ਹੈ।'
                                  : language === 'en'
                                  ? 'This chapter space is clean and ready for the upcoming authentic Path text.'
                                  : 'इस अध्याय का पावन पाठ संकलित किए जाने हेतु यह स्थान पूर्णतः रिक्त एवं तैयार है।'}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  sacredHaptics.lightTap();
                                  if (isPureVaniMode) {
                                    exitPureVaniMode(true);
                                  }
                                  setViewMode('selection');
                                }}
                                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-stone-300 dark:border-amber-800/60 bg-white dark:bg-zinc-900 text-stone-800 dark:text-amber-200 hover:bg-stone-100 dark:hover:bg-zinc-800 font-serif font-bold text-xs sm:text-sm transition cursor-pointer inline-flex items-center gap-2"
                              >
                                <ArrowLeft size={16} />
                                <span>
                                  {language === 'pb'
                                    ? '੭-ਭਾਗ ਸੂਚੀ ਤੇ ਵਾਪਸ ਜਾਓ'
                                    : language === 'en'
                                    ? 'Back to 7-Section Index'
                                    : '७-खंड अनुक्रमणिका पर लौटें'}
                                </span>
                              </button>

                              {granthContext.nextSection && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sacredHaptics.lightTap();
                                    handleSelectSection(granthContext.nextSection!.id);
                                  }}
                                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#8B4513] hover:bg-[#72380f] text-white font-serif font-bold text-xs sm:text-sm transition cursor-pointer inline-flex items-center gap-1.5"
                                >
                                  <span>
                                    {language === 'pb'
                                      ? `ਅਗਲਾ: ${granthContext.nextSection.title.pb || granthContext.nextSection.title.hi}`
                                      : language === 'en'
                                      ? `Next: ${granthContext.nextSection.title.en || granthContext.nextSection.title.hi}`
                                      : `अगला: ${granthContext.nextSection.title.hi}`}
                                  </span>
                                  <ChevronRight size={16} />
                                </button>
                              )}
                            </div>
                          </section>
                        );
                      }

                      // Normalize single-combined vs per-stanza Bhavarth across the unified chapter
                      const legacySectionBhavObj = (currentSection as unknown as { bhavarth?: { hi?: string; pb?: string; en?: string } }).bhavarth;
                      const legacySectionBhavText =
                        language === 'en'
                          ? (legacySectionBhavObj?.en && legacySectionBhavObj.en.trim() !== (legacySectionBhavObj.hi || '').trim()
                              ? legacySectionBhavObj.en.trim()
                              : '')
                          : language === 'pb'
                          ? (legacySectionBhavObj?.pb?.trim() || legacySectionBhavObj?.hi?.trim() || '')
                          : (legacySectionBhavObj?.hi?.trim() || '');

                      const localizedPerVerseBhavs = versesList.map((v) => resolveLocalizedVerseBhavarth(v));
                      const nonEmptyUniqueBhavs = new Set(localizedPerVerseBhavs.filter(Boolean));
                      const useSingleBottomBhavarth =
                        hasRenderableLegacyBody ||
                        (versesList.length > 1 && nonEmptyUniqueBhavs.size === 1);
                      const sharedBottomBhavarth = hasRenderableLegacyBody
                        ? legacySectionBhavText
                        : Array.from(nonEmptyUniqueBhavs)[0] || legacySectionBhavText || '';

                      const isBareOpeningInvocation = (lineText: string) =>
                        /^[🌹\s।|॥]*(सत्यनाम|ਸਤਯਨਾਮ|satyana?am)[🌹\s।|॥]*$/i.test(lineText.trim());
                      const isBareClosingSalutation = (lineText: string) =>
                        /^[🙏\s।|॥]*(साहेब\s*बंदगी\s*साहेब|ਸਾਹੇਬ\s*ਬੰਦਗੀ\s*ਸਾਹੇਬ|saheb\s*banda?gi\s*saheb)[🙏\s।|॥]*$/i.test(lineText.trim());

                      const activeTargetVerse = versesList[activeVerseIndex] || versesList[0] || null;
                      const isChapterBookmarked = activeTargetVerse
                        ? bookmarks.some((b) => b.sectionId === selectedSectionId && b.verseId === activeTargetVerse.id)
                        : false;
                      const isChapterPinned = Boolean(activeTargetVerse && pinnedVerseId === activeTargetVerse.id);

                      const lineSpacingNum = resolveLineHeightNumeric(lineHeight);
                      const lineGap = getLineGapClasses(lineHeight);

                      // Interactive Tap-to-Mean & Santhiya Pronunciation line renderer
                      const renderInteractiveLine = (lineText: string, langCode: Language) => {
                        const line = isLarivaarMode ? lineText.replace(/\s+/g, '') : lineText;

                        const isChhandHeader =
                          /^(मंगलाचरण\s*-\s*|\[?-:\s*)(सोरठा|चौपाई|साखी)(\s*:-]?)$/i.test(line.trim()) ||
                          line.trim().startsWith('-: सोरठा :-') ||
                          line.trim().startsWith('-: चौपाई :-') ||
                          line.trim().startsWith('-: साखी :-') ||
                          line.trim().startsWith('[-: सोरठा :-]') ||
                          line.trim().startsWith('[-: चौपाई :-]') ||
                          line.trim().startsWith('[-: साखी :-]');

                        if (isChhandHeader) {
                          return (
                            <div className="text-center my-2">
                              <span className="inline-block px-3.5 py-0.5 rounded-full bg-amber-500/15 text-amber-950 dark:text-amber-200 border border-amber-400/45 text-xs sm:text-sm font-black font-serif tracking-wider">
                                ✨ {line.trim()} ✨
                              </span>
                            </div>
                          );
                        }

                        if (isSanthiyaMode) {
                          const words = line.split(/(\s+)/);
                          return (
                            <span className="break-words [overflow-wrap:break-word] max-w-full inline-block">
                              {words.map((word, wIdx) => {
                                if (!word.trim()) return <span key={wIdx}>{word}</span>;
                                const isSpeakingThisWord = santhiyaActiveWord === word.replace(/[।,!?;:'"॥()]/g, '').trim();
                                return (
                                  <span
                                    key={wIdx}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSanthiyaPronounceWord(word, langCode);
                                    }}
                                    className={`inline-block px-1.5 py-0.5 mx-0.5 rounded-lg text-sm sm:text-base md:text-lg font-bold cursor-pointer transition-all duration-150 break-words ${
                                      isSpeakingThisWord
                                        ? 'bg-emerald-500 text-white shadow-md scale-110 ring-2 ring-emerald-300'
                                        : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-200 hover:bg-emerald-500/30 border border-emerald-400/40'
                                    }`}
                                    title={`उच्चारण सुनें: ${word}`}
                                  >
                                    {word}
                                    <Volume2 size={10} className="inline -mt-2 ml-0.5 opacity-60 text-emerald-700 dark:text-emerald-300" />
                                  </span>
                                );
                              })}
                            </span>
                          );
                        }

                        const tokens = tokenizeVerseLine(line, langCode);
                        return (
                          <span className="break-words [overflow-wrap:break-word] max-w-full inline-block">
                            {tokens.map((tok, tIdx) => {
                              const isVisraamWord =
                                isVisraamHighlightEnabled &&
                                ['कहै', 'कबीर', 'सुन', 'मन', 'भाई', 'साहेब', 'सतगुरु', 'नाम', 'ज्ञान', 'जीव', 'काल', 'माया', 'सुनि'].some((p) =>
                                  tok.text.includes(p)
                                );

                              if (tok.isSandhukkari && tok.term) {
                                return (
                                  <span
                                    key={tIdx}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      sacredHaptics.lightTap();
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      setGlossaryTargetRect(rect);
                                      setSelectedGlossaryTerm(tok.term || null);
                                    }}
                                    className="inline-block border-b-2 border-dotted border-amber-500/80 dark:border-amber-400/80 hover:bg-amber-400/25 text-amber-900 dark:text-amber-200 px-0.5 rounded cursor-pointer transition-colors duration-150 mx-0.5 font-bold break-words"
                                    title={`साधुक्कड़ी शब्दार्थ: ${tok.term.word}`}
                                  >
                                    {tok.text}
                                    <Sparkles size={11} className="inline -mt-2 ml-0.5 opacity-75 text-amber-600 dark:text-amber-400" />
                                  </span>
                                );
                              }
                              return (
                                <span
                                  key={tIdx}
                                  className={`break-words ${isVisraamWord ? 'text-orange-600 dark:text-orange-400 font-extrabold underline decoration-orange-500/40 underline-offset-4' : ''}`}
                                  title={isVisraamWord ? 'विश्राम (Pause Point)' : ''}
                                >
                                  {tok.text}
                                </span>
                              );
                            })}
                          </span>
                        );
                      };

                      const renderStanzaLines = (
                        verse: NitnemVersePair,
                        vIdx: number,
                        lines: string[],
                        langCode: Language,
                        badgeLabel?: string
                      ) => (
                        <div className="relative w-full max-w-full overflow-x-hidden nitnem-reader-container reader-container-root select-none">
                          {badgeLabel && (
                            <span className="text-[0.625rem] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 mb-1 inline-block">
                              {badgeLabel}
                            </span>
                          )}
                          <div
                            style={{
                              direction: 'ltr',
                              textAlign: 'center',
                              lineHeight: lineSpacingNum,
                            }}
                            className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold sm:font-black sacred-verse-typography [word-break:keep-all] [overflow-wrap:break-word] max-w-full w-full ${getFontSizeClass(fontSizeLevel)} ${getLineHeightClass(lineHeight)} ${currentThemeStyle.textColor}`}
                          >
                            {lines.map((rawLine, lIdx) => {
                              const isFirstChapterLine = vIdx === 0 && lIdx === 0;
                              const isLastChapterLine = vIdx === versesList.length - 1 && lIdx === lines.length - 1;
                              let line = rawLine;
                              if (isFirstChapterLine) {
                                line = stripLeadingInvocationBanner(line);
                              }
                              if (isLastChapterLine && line) {
                                line = stripSingleTrailingBandagiBanner(line);
                              }
                              if (!line.trim()) {
                                return null;
                              }

                              const lineId = `${verse.id}-${langCode}-${lIdx}`;
                              const isLineActive = isLineGuideActive && selectedLineId === lineId;
                              const isKaraokeSpeakingThisLine =
                                isFullBaniAudioPlaying && activeRecitingVerseIdx === vIdx && activeRecitingLineIdx === lIdx;

                              return (
                                <div
                                  key={lIdx}
                                  id={lineId}
                                  style={{ lineHeight: lineSpacingNum }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedLineId(lineId);
                                    setActiveVerseIndex(vIdx);
                                    handleMarkVerseRead(verse.id);
                                    sacredHaptics.lightTap();
                                    if (isPureVaniMode) {
                                      playBaniFromCoord(vIdx, lIdx);
                                    }
                                  }}
                                  className={`group/line relative ${lineGap.lineBox} px-2 sm:px-4 rounded-xl transition-all duration-150 [word-break:keep-all] [overflow-wrap:break-word] max-w-full w-full cursor-pointer nitnem-selectable-line select-text ${
                                    isKaraokeSpeakingThisLine
                                      ? 'bg-amber-400/25 dark:bg-amber-500/25 ring-1 ring-amber-500/60 shadow-sm text-amber-950 dark:text-amber-50 font-black'
                                      : isLineActive
                                      ? 'bg-amber-500/20 dark:bg-amber-500/30 ring-2 ring-amber-500/60 shadow-sm font-black'
                                      : 'hover:bg-amber-500/8 dark:hover:bg-amber-500/12'
                                  }`}
                                >
                                  {renderInteractiveLine(line, langCode)}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );

                      return (
                        <article
                          id="nitnem-unified-chapter-card"
                          className={`rounded-3xl border-2 backdrop-blur-md shadow-md overflow-hidden transition-colors duration-200 ${currentThemeStyle.cardBg} ${currentThemeStyle.cardBorder}`}
                        >
                          {/* SINGLE TOP ACTION BAR + ONE MASTER BHAVARTH TOGGLE (Hidden in Zen Mode) */}
                          {!isZenMode && (
                          <div className="px-3.5 sm:px-6 py-3 border-b border-amber-500/25 bg-amber-500/5 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`text-xs font-serif font-bold truncate ${currentThemeStyle.accentText}`}>
                                {language === 'pb'
                                  ? `ਅਧਿਆਇ ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`
                                  : language === 'en'
                                  ? `Chapter ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`
                                  : `अध्याय ${granthContext.currentIndex + 1}/${Math.max(1, granthContext.totalCount)}`}
                                {hasRenderableVerses && (
                                  <span className="opacity-75 font-mono">
                                    {' · '}{versesList.length} {language === 'pb' ? 'ਪਦ' : language === 'en' ? 'Stanzas' : 'पद'}
                                  </span>
                                )}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 ml-auto">
                              {/* Master Bhavarth Show/Hide Toggle (persisted in localStorage) */}
                              {!isPureVaniMode && (
                                <button
                                  type="button"
                                  id="nitnem-master-bhavarth-toggle"
                                  onClick={toggleAllBhavarth}
                                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-serif font-bold flex items-center gap-1.5 transition cursor-pointer border whitespace-nowrap ${
                                    showBhavarthGlobal
                                      ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                      : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-500/35'
                                  }`}
                                  aria-pressed={showBhavarthGlobal}
                                >
                                  {showBhavarthGlobal ? <EyeOff size={14} /> : <Eye size={14} />}
                                  <span>
                                    {showBhavarthGlobal
                                      ? (language === 'pb' ? 'ਭਾਵਾਰਥ ਛੁਪਾਓ' : language === 'en' ? 'Hide Bhavarth' : 'भावार्थ छुपाएँ')
                                      : (language === 'pb' ? 'ਭਾਵਾਰਥ ਦਿਖਾਓ' : language === 'en' ? 'Show Bhavarth' : 'भावार्थ दिखाएँ')}
                                  </span>
                                </button>
                              )}

                              {/* Pin Active Stanza */}
                              {activeTargetVerse && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sacredHaptics.lightTap();
                                    setPinnedVerseId(isChapterPinned ? null : activeTargetVerse.id);
                                  }}
                                  title={isChapterPinned ? (language === 'pb' ? 'ਪਿਨ ਹਟਾਓ' : language === 'en' ? 'Unpin' : 'पिन हटाएं') : (language === 'pb' ? 'ਪਿਨ ਕਰੋ' : language === 'en' ? 'Pin' : 'पिन करें')}
                                  className={`min-w-[36px] min-h-[36px] p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
                                    isChapterPinned
                                      ? 'bg-[#8B2500] text-white shadow-xs'
                                      : 'hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200'
                                  }`}
                                  aria-label="Pin Stanza"
                                >
                                  <Pin size={15} className={isChapterPinned ? 'rotate-45' : ''} />
                                </button>
                              )}

                              {/* Bookmark Chapter */}
                              {activeTargetVerse && (
                                <button
                                  type="button"
                                  onClick={() => toggleBookmark(activeTargetVerse)}
                                  title={isChapterBookmarked ? (language === 'pb' ? 'ਬੁੱਕਮਾਰਕ ਹਟਾਓ' : language === 'en' ? 'Remove Bookmark' : 'बुकमार्क हटाएं') : (language === 'pb' ? 'ਬੁੱਕਮਾਰਕ ਕਰੋ' : language === 'en' ? 'Bookmark Chapter' : 'बुकमार्क करें')}
                                  className={`min-w-[36px] min-h-[36px] p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
                                    isChapterBookmarked
                                      ? 'bg-amber-500 text-white shadow-xs'
                                      : 'hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200'
                                  }`}
                                  aria-label="Bookmark Chapter"
                                >
                                  {isChapterBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                                </button>
                              )}

                              {/* Audio Chapter Recitation */}
                              {hasRenderableVerses && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isFullBaniAudioPlaying) {
                                      handlePauseOrResumeAudio();
                                    } else {
                                      playBaniFromCoord(activeVerseIndex || 0, 0);
                                    }
                                  }}
                                  title={language === 'pb' ? 'ਪਾਠ ਸੁਣੋ' : language === 'en' ? 'Listen Chapter Audio' : 'संपूर्ण पाठ श्रवण'}
                                  className={`min-w-[36px] min-h-[36px] p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
                                    isFullBaniAudioPlaying && !isAudioPaused
                                      ? 'bg-[#8B2500] text-white animate-pulse'
                                      : 'hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200'
                                  }`}
                                  aria-label="Chapter Audio"
                                >
                                  {isFullBaniAudioPlaying && !isAudioPaused ? <Pause size={15} /> : <Volume2 size={15} />}
                                </button>
                              )}

                              {/* Copy Full Chapter */}
                              <button
                                type="button"
                                onClick={handleCopyFullChapter}
                                title={language === 'pb' ? 'ਪੂਰਾ ਪਾਠ ਕਾਪੀ ਕਰੋ' : language === 'en' ? 'Copy Full Chapter' : 'संपूर्ण पाठ कॉपी करें'}
                                className="min-w-[36px] min-h-[36px] p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 transition cursor-pointer flex items-center justify-center"
                                aria-label="Copy Chapter"
                              >
                                {copiedId === 'chapter-unified' ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
                              </button>

                              {/* Share Full Chapter */}
                              <button
                                type="button"
                                onClick={handleShareFullChapter}
                                title={language === 'pb' ? 'ਸ਼ੇਅਰ ਕਰੋ' : language === 'en' ? 'Share Chapter' : 'शेयर करें'}
                                className="min-w-[36px] min-h-[36px] p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 transition cursor-pointer flex items-center justify-center"
                                aria-label="Share Chapter"
                              >
                                <Share2 size={15} />
                              </button>
                            </div>
                          </div>
                          )}

                          {/* UNIFIED PARCHMENT BODY (Single global frozen top Satyanaam bar handles invocation cleanly) */}
                          <div className="px-3.5 sm:px-8 py-4 sm:py-6 space-y-4">

                            {hasRenderableLegacyBody ? (
                              <div className="space-y-4">
                                <div
                                  style={{ lineHeight: lineSpacingNum }}
                                  className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} text-center font-bold sm:font-black sacred-verse-typography ${getFontSizeClass(fontSizeLevel)} ${getLineHeightClass(lineHeight)} ${currentThemeStyle.textColor} space-y-2`}
                                >
                                  {rawBodyLines.map((rawLineText, idx) => {
                                    let lineText = rawLineText;
                                    if (idx === 0) {
                                      lineText = stripLeadingInvocationBanner(lineText);
                                    }
                                    if (idx === rawBodyLines.length - 1 && lineText) {
                                      lineText = stripSingleTrailingBandagiBanner(lineText);
                                    }
                                    if (!lineText.trim()) {
                                      return null;
                                    }
                                    return <div key={`raw-body-${idx}`}>{renderInteractiveLine(lineText, language)}</div>;
                                  })}
                                </div>

                                {!isPureVaniMode && showBhavarthGlobal && sharedBottomBhavarth && (
                                  <div className="mt-3 mx-auto max-w-2xl border-l-2 border-amber-500/60 bg-amber-50/60 dark:bg-amber-950/35 px-3 py-1.5 text-sm rounded-r-lg text-amber-950 dark:text-amber-100 font-serif leading-relaxed">
                                    <SmartGlossaryText text={sharedBottomBhavarth} language={language} />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {versesList.map((verse, vIdx) => {
                                  const hindiLines = verse.lines.hi || [];
                                  const punjabiLines = verse.lines.pb || [];
                                  const rawEnglishLines = verse.lines.en || [];
                                  const hasValidRomanLines =
                                    rawEnglishLines.length > 0 &&
                                    rawEnglishLines.some((l) => Boolean(l?.trim()) && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(l));
                                  const englishLines = hasValidRomanLines
                                    ? rawEnglishLines
                                    : hindiLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

                                  const currentScript = getVerseScript(verse.id);
                                  const localizedBhav = localizedPerVerseBhavs[vIdx];
                                  const shouldShowInlineBhav =
                                    !isPureVaniMode &&
                                    showBhavarthGlobal &&
                                    !useSingleBottomBhavarth &&
                                    Boolean(localizedBhav);
                                  const isSpeakingThisVerse = isFullBaniAudioPlaying && activeRecitingVerseIdx === vIdx;

                                  return (
                                    <div
                                      key={verse.id}
                                      id={`verse-card-${verse.id}`}
                                      data-verse-card="true"
                                      onClick={() => {
                                        setActiveVerseIndex(vIdx);
                                        handleMarkVerseRead(verse.id);
                                      }}
                                      className={`nitnem-verse-snap-item rounded-xl px-1.5 sm:px-3 py-1.5 transition-colors duration-150 ${
                                        isSpeakingThisVerse ? 'bg-amber-500/10 ring-1 ring-amber-500/35' : ''
                                      }`}
                                    >
                                      {currentReadingMode === 'parallel' && !isPureVaniMode && shouldShowInlineBhav ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                                          <div>
                                            {currentScript === 'tri' ? (
                                              <div className="space-y-2">
                                                {renderStanzaLines(verse, vIdx, hindiLines, 'hi', 'देवनागरी')}
                                                {punjabiLines.length > 0 && renderStanzaLines(verse, vIdx, punjabiLines, 'pb', 'ਗੁਰਮੁਖੀ')}
                                                {englishLines.length > 0 && renderStanzaLines(verse, vIdx, englishLines, 'en', 'Roman')}
                                              </div>
                                            ) : currentScript === 'pb' ? (
                                              renderStanzaLines(verse, vIdx, punjabiLines.length > 0 ? punjabiLines : hindiLines, 'pb')
                                            ) : currentScript === 'en' ? (
                                              renderStanzaLines(verse, vIdx, englishLines.length > 0 ? englishLines : hindiLines, 'en')
                                            ) : (
                                              renderStanzaLines(verse, vIdx, hindiLines, 'hi')
                                            )}
                                          </div>
                                          <div className="border-l-2 border-amber-500/60 bg-amber-50/60 dark:bg-amber-950/35 px-3 py-1.5 text-sm rounded-r-lg text-amber-950 dark:text-amber-100 font-serif leading-relaxed text-left">
                                            <SmartGlossaryText text={localizedBhav} language={language} />
                                          </div>
                                        </div>
                                      ) : (
                                        <>
                                          {currentScript === 'tri' ? (
                                            <div className="space-y-2">
                                              {renderStanzaLines(verse, vIdx, hindiLines, 'hi', 'देवनागरी (Hindi)')}
                                              {punjabiLines.length > 0 && renderStanzaLines(verse, vIdx, punjabiLines, 'pb', 'ਗੁਰਮੁਖੀ (Gurmukhi)')}
                                              {englishLines.length > 0 && renderStanzaLines(verse, vIdx, englishLines, 'en', 'Roman Phonetic')}
                                            </div>
                                          ) : currentScript === 'pb' ? (
                                            renderStanzaLines(verse, vIdx, punjabiLines.length > 0 ? punjabiLines : hindiLines, 'pb')
                                          ) : currentScript === 'en' ? (
                                            <div className="space-y-1.5">
                                              {englishLines.length > 0 && renderStanzaLines(verse, vIdx, englishLines, 'en', 'Roman Phonetic')}
                                              {hindiLines.length > 0 && renderStanzaLines(verse, vIdx, hindiLines, 'hi', 'Devanagari')}
                                            </div>
                                          ) : (
                                            renderStanzaLines(verse, vIdx, hindiLines, 'hi')
                                          )}

                                          {shouldShowInlineBhav && (
                                            <div className="mt-1.5 mb-2.5 mx-auto max-w-2xl border-l-2 border-amber-500/60 bg-amber-50/60 dark:bg-amber-950/35 px-3 py-1.5 text-sm rounded-r-lg text-amber-950 dark:text-amber-100 font-serif leading-relaxed text-left">
                                              <SmartGlossaryText text={localizedBhav} language={language} />
                                            </div>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  );
                                })}

                                {/* Combined single Bhavarth strip at bottom for legacy chapters sharing one Bhavarth */}
                                {!isPureVaniMode && showBhavarthGlobal && useSingleBottomBhavarth && sharedBottomBhavarth && (
                                  <div className="mt-4 mx-auto max-w-2xl border-l-2 border-amber-500/60 bg-amber-50/60 dark:bg-amber-950/35 px-3 py-1.5 text-sm rounded-r-lg text-amber-950 dark:text-amber-100 font-serif leading-relaxed text-left">
                                    <SmartGlossaryText text={sharedBottomBhavarth} language={language} />
                                  </div>
                                )}
                              </div>
                            )}

                          </div>
                        </article>
                      );
                    })()}

                    {/* Section Life Message / Jeevan Sandesh Card */}
                    {!isPureVaniMode && !isZenMode && versesList.length > 0 && currentSection.lifeMessage && (
                      <div
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.accentGold,
                          color: theme.textPrimary,
                        }}
                        className="my-6 p-5 sm:p-6 rounded-3xl border-2 backdrop-blur-md shadow-md space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <Sparkles size={16} style={{ color: theme.accentGold }} />
                          <span style={{ color: theme.sacredMaroon }} className="text-xs font-black font-serif uppercase tracking-wider">
                            {language === 'pb' ? '॥ ਜੀਵਨ ਸੰਦੇਸ਼ ॥' : language === 'en' ? '|| Life Message ||' : '।। जीवन संदेश ।।'}
                          </span>
                        </div>
                        <p style={{ color: theme.textPrimary }} className="text-sm sm:text-base font-serif font-bold leading-relaxed">
                          {currentSection.lifeMessage[language] || currentSection.lifeMessage.hi}
                        </p>
                      </div>
                    )}

                    {/* Compact Inline Page Number + Prev/Next Path Switcher directly ABOVE "अगला उप-अध्याय" */}
                    {!isPureVaniMode && versesList.length > 0 && (
                      <div
                        id="nitnem-inline-page-path-nav"
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.accentGold,
                          color: theme.textPrimary,
                        }}
                        className="mt-4 mb-3 p-2.5 sm:p-3 rounded-2xl border shadow-sm flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={handlePrevSection}
                          disabled={currentOverallIndex <= 0}
                          style={
                            currentOverallIndex > 0
                              ? {
                                  backgroundColor: theme.bgSecondary,
                                  borderColor: theme.accentGold,
                                  color: theme.sacredMaroon,
                                }
                              : undefined
                          }
                          className={`min-h-[40px] flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold font-serif transition cursor-pointer shrink-0 whitespace-nowrap ${
                            currentOverallIndex <= 0
                              ? 'opacity-35 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                              : 'border hover:opacity-90 active:scale-95 shadow-2xs'
                          }`}
                        >
                          <ChevronLeft size={15} />
                          <span>{rt.prevPath || 'पिछला पाठ'}</span>
                        </button>

                        <div className="text-center min-w-0 flex-1 px-1">
                          <span
                            style={{ color: theme.accentGold }}
                            className="text-[11px] font-mono font-black tracking-wide block truncate"
                          >
                            {language === 'pb'
                              ? `ਪੰਨਾ ${Math.max(0, currentOverallIndex) + 1} / ${canonicalSections.length}`
                              : language === 'en'
                              ? `Page ${Math.max(0, currentOverallIndex) + 1} / ${canonicalSections.length}`
                              : `पन्ना ${Math.max(0, currentOverallIndex) + 1} / ${canonicalSections.length}`}
                          </span>
                          <p
                            style={{ color: theme.textPrimary }}
                            className="text-[11px] sm:text-xs font-serif font-bold truncate"
                          >
                            {currentSection?.title?.[language] || currentSection?.title?.hi || ''}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleNextSection}
                          disabled={currentOverallIndex >= canonicalSections.length - 1}
                          style={
                            currentOverallIndex < canonicalSections.length - 1
                              ? {
                                  backgroundColor: theme.buttonPrimaryBg,
                                  color: theme.buttonPrimaryText,
                                }
                              : undefined
                          }
                          className={`min-h-[40px] flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold font-serif transition cursor-pointer shrink-0 whitespace-nowrap ${
                            currentOverallIndex >= canonicalSections.length - 1
                              ? 'opacity-35 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                              : 'hover:opacity-95 active:scale-95 shadow-xs'
                          }`}
                        >
                          <span>{rt?.nextPath || 'अगला पाठ'}</span>
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}

                    {/* Seamless Flow Next Sub-Chapter Card OR Peaceful End-of-Path Flower Blessing & Daily Haziri (only when verses exist) */}
                    {!isPureVaniMode && !isZenMode && versesList.length > 0 && (
                      granthContext.nextSection ? (
                        <div
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.accentGold,
                            color: theme.textPrimary,
                          }}
                          className="my-6 p-4 sm:p-6 rounded-3xl border-2 backdrop-blur-md shadow-md text-center space-y-3"
                        >
                          <span style={{ color: theme.accentGold }} className="text-[0.6875rem] font-mono font-bold uppercase tracking-wider block">
                            {language === 'pb'
                              ? `ਅਗਲਾ ਉਪ-ਅਧਿਆਇ (${granthContext.currentIndex + 2}/${granthContext.totalCount})`
                              : language === 'en'
                              ? `Next Sub-Chapter (${granthContext.currentIndex + 2}/${granthContext.totalCount})`
                              : `अगला उप-अध्याय (${granthContext.currentIndex + 2}/${granthContext.totalCount})`}
                          </span>
                          <h3 style={{ color: theme.sacredMaroon }} className="text-base sm:text-xl font-serif font-black">
                            {granthContext.nextSection.title[language] || granthContext.nextSection.title.hi}
                          </h3>
                          {granthContext.nextSection.subtitle && (
                            <p style={{ color: theme.textSecondary }} className="text-xs sm:text-sm font-serif max-w-xl mx-auto leading-relaxed">
                              {granthContext.nextSection.subtitle[language] || granthContext.nextSection.subtitle.hi}
                            </p>
                          )}
                          <div>
                            <button
                              type="button"
                              onClick={() => {
                                sacredHaptics.lightTap();
                                handleSelectSection(granthContext.nextSection!.id);
                              }}
                              style={{
                                backgroundColor: theme.buttonPrimaryBg,
                                color: theme.buttonPrimaryText,
                              }}
                              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-serif font-black text-xs sm:text-sm shadow-md transition-all hover:opacity-95 active:scale-95 cursor-pointer whitespace-nowrap"
                            >
                              <span>
                                {language === 'pb'
                                  ? `ਅਗਲਾ ਉਪ-ਅਧਿਆਇ: ${granthContext.nextSection.title.pb || granthContext.nextSection.title.hi}`
                                  : language === 'en'
                                  ? `Next Sub-Chapter: ${granthContext.nextSection.title.en || granthContext.nextSection.title.hi}`
                                  : `अगला उप-अध्याय: ${granthContext.nextSection.title.hi}`}
                              </span>
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.accentGold,
                            color: theme.textPrimary,
                          }}
                          className="my-6 p-5 sm:p-7 rounded-3xl border-2 backdrop-blur-md shadow-lg text-center space-y-4"
                        >
                          <div
                            style={{ backgroundColor: theme.stepActiveBg, color: theme.sacredMaroon, borderColor: theme.accentGold }}
                            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-bold font-serif"
                          >
                            <Flower2 size={15} />
                            <span>
                              {language === 'pb'
                                ? 'ਪਾਵਨ ਨਿਤਨੇਮ ਪਾਠ ਸੰਪੰਨ'
                                : language === 'en'
                                ? 'Sacred Nitnem Section Completed'
                                : 'पावन नितनेम पाठ सम्पन्न'}
                            </span>
                          </div>

                          <p style={{ color: theme.textPrimary }} className="text-base sm:text-xl font-serif font-black max-w-2xl mx-auto leading-relaxed">
                            {language === 'pb'
                              ? 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ! ਅੱਜ ਤੁਸੀਂ ਜੀਵਨ ਦੇ ਇੱਕ ਨਵੇਂ ਸੱਤ ਦਾ ਸਵਾਧਿਆਇ ਪੂਰਾ ਕੀਤਾ। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ 🙏'
                              : language === 'en'
                              ? 'Saheb Bandagi Saheb! Today you have completed the sacred Swadhyay of a new truth of life. Saheb Bandagi Saheb 🙏'
                              : 'साहेब बंदगी साहेब! आज आपने जीवन के एक नए सत्य का स्वाध्याय पूरा किया। साहेब बंदगी साहेब 🙏'}
                          </p>

                          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                            <button
                              type="button"
                              onClick={handleMarkNitnemPathHaziri}
                              style={!haziriMarkedToday ? { backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText } : undefined}
                              className={`min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-serif font-black text-sm shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                                haziriMarkedToday
                                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                                  : 'hover:opacity-95'
                              }`}
                            >
                              {haziriMarkedToday ? <CheckCircle2 size={18} /> : <Flower2 size={18} />}
                              <span>
                                {haziriMarkedToday
                                  ? (language === 'pb'
                                      ? (justCompletedHaziriPath ? 'ਅੱਜ ਦੀ ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਦਰਜ ਹੋ ਗਈ ✓' : 'ਅੱਜ ਦੀ ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਦਰਜ ਹੈ ✓')
                                      : language === 'en'
                                      ? "Today's Nitnem Haziri Marked ✓"
                                      : 'आज की नितनेम हाज़िरी दर्ज है ✓')
                                  : (language === 'pb'
                                      ? 'ਨਿਤਨੇਮ ਹਾਜ਼ਰੀ ਦਰਜ ਕਰੋ'
                                      : language === 'en'
                                      ? "Mark Today's Nitnem Haziri"
                                      : 'नितनेम हाज़िरी दर्ज करें')}
                              </span>
                            </button>

                            {currentOverallIndex < canonicalSections.length - 1 && (
                              <button
                                type="button"
                                onClick={handleNextSection}
                                style={{
                                  backgroundColor: theme.bgSecondary,
                                  color: theme.sacredMaroon,
                                  borderColor: theme.accentGold,
                                }}
                                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border font-serif font-bold text-xs sm:text-sm hover:opacity-90 transition cursor-pointer whitespace-nowrap"
                              >
                                <span>
                                  {language === 'pb'
                                    ? 'ਅਗਲਾ ਗ੍ਰੰਥ ਭਾਗ ਖੋਲ੍ਹੋ'
                                    : language === 'en'
                                    ? 'Continue to Next Granth'
                                    : 'अगला ग्रन्थ खंड आरंभ करें'}
                                </span>
                                <ChevronRight size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    )}

                </div>
              </div>

                    
                  </motion.div>
            ) : (
              <div className="space-y-4 touch-pan-y">
                <div className="text-center py-2 px-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs font-serif font-bold text-amber-900 dark:text-amber-300">
                  {language === 'pb'
                    ? '📖 ਅਸਲੀ 3D ਪੋਥੀ ਪਾਠ: ਹੱਥ ਨਾਲ ਪੰਨਾ ਖਿੱਚ ਕੇ ਜਾਂ ਸਵਾਈਪ (Swipe) ਕਰਕੇ ਪਲਟੋ'
                    : language === 'en'
                    ? '📖 Realistic 3D Pothi Reading: Drag or swipe the page to turn'
                    : '📖 वास्तविक 3D पोथी पठन: हाथ से पन्ना खींचकर या स्वाइप (Swipe) करके पलटें'}
                </div>
                  <PothiFlipBook
                    pages={pothiPages}
                    initialPage={pageFlipIndex}
                    granthName={currentSection.title[language] || currentSection.title.hi}
                    language={language}
                    onLanguageChange={handleSwitchNitnemLanguage}
                    themeMode={readerTheme}
                    fontSize={fontSizeLevel}
                    onFontSizeChange={(size) => handleSetLocalFontSizeLevel(size)}
                    showBhavarth={showBhavarthGlobal}
                    onToggleBhavarth={toggleAllBhavarth}
                    onPageChange={(idx) => {
                      setPageFlipIndex(idx);
                      setActiveVerseIndex(idx);
                    }}
                    hasPrevBoundary={currentOverallIndex > 0}
                    hasNextBoundary={currentOverallIndex < canonicalSections.length - 1}
                    onBoundaryPrev={handlePrevSection}
                    onBoundaryNext={handleNextSection}
                    onSaveBookmark={(vId) => handleMarkVerseRead(vId)}
                    onClose={() => setIsPageFlipMode(false)}
                    onThemeChange={(newTheme) => setReaderTheme(newTheme)}
                    onOpenSettings={() => {
                      if (onOpenSettings) {
                        onOpenSettings();
                      } else {
                        window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
                      }
                    }}
                  />
              </div>
            )}
          </div>
        )}

        {/* Compact clearance for fixed bottom bar */}
        <div className="h-3" />
      </div>

      {/* FIXED FOOTER NAVIGATION PANEL ("पिछला पाठ / अगला पाठ") - Hidden in Pure Vani Audio Mode & Zen Mode */}
      {viewMode === 'reading' && !isPureVaniMode && !isZenMode && (
        <footer
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.cardBorder,
            color: theme.textPrimary,
          }}
          className="fixed bottom-[36px] left-0 right-0 z-40 backdrop-blur-md border-t shadow-lg px-3 sm:px-4 py-1.5 print:hidden"
        >
          <div className="w-full max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
            {/* Previous Paath */}
            <button
              type="button"
              onClick={handlePrevSection}
              disabled={currentOverallIndex <= 0}
              style={currentOverallIndex > 0 ? {
                backgroundColor: theme.bgSecondary,
                borderColor: theme.accentGold,
                color: theme.sacredMaroon,
              } : undefined}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                currentOverallIndex <= 0
                  ? 'opacity-30 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                  : 'border hover:opacity-90 active:scale-95 shadow-xs'
              }`}
            >
              <ChevronLeft size={16} />
              <span>{rt.prevPath || 'पिछला पाठ'}</span>
            </button>

            {/* Center Paath Progress / Title */}
            <div className="text-center px-1 flex-1 min-w-0">
              <span style={{ color: theme.accentGold }} className="text-[0.625rem] sm:text-[0.6875rem] font-mono font-black uppercase tracking-wider block truncate">
                {`${rt?.textSwaroop || 'पाठ'} ${Math.max(0, currentOverallIndex) + 1} / ${canonicalSections.length}`}
              </span>
              <p style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-black truncate mt-0.5">
                {currentSection?.title?.[language] || currentSection?.title?.hi || ''}
              </p>
            </div>

            {/* Next Paath */}
            <button
              type="button"
              onClick={handleNextSection}
              disabled={currentOverallIndex >= canonicalSections.length - 1}
              style={currentOverallIndex < canonicalSections.length - 1 ? {
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
              } : undefined}
              className={`min-h-[44px] flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                currentOverallIndex >= canonicalSections.length - 1
                  ? 'opacity-30 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                  : 'hover:opacity-95 shadow-md active:scale-95'
              }`}
            >
              <span>{rt?.nextPath || 'अगला पाठ'}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </footer>
      )}

      {/* Floating Audio-Synced Controller Bar (Pure Vani Mode + Full Bani Narration) */}
      {(isFullBaniAudioPlaying || isPureVaniMode || completedNextSectionInfo) && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-[130] w-[96%] max-w-xl animate-in slide-in-from-bottom-5 duration-200 print:hidden ${
            isPureVaniMode ? 'bottom-[44px]' : 'bottom-[98px]'
          }`}
        >
          <div className="px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-zinc-950/95 text-white border border-amber-500/60 shadow-2xl backdrop-blur-md">
            <div className="flex flex-col gap-1.5">
              {/* Row 1: Status + Chapter/Verse Counter + Continuity Mode / 1-Tap Next Chapter */}
              <div className="min-w-0 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[0.6875rem] font-serif text-amber-300 truncate">
                    <span>
                      {language === 'pb'
                        ? (isAudioPaused
                            ? 'ਵਿਰਾਮ (Paused)'
                            : isFullBaniAudioPlaying
                            ? 'ਸਿਰਫ਼ ਬਾਣੀ · ਆਟੋ-ਸਕ੍ਰੌਲ'
                            : completedNextSectionInfo
                            ? 'ਉਪ-ਅਧਿਆਇ ਸੰਪੂਰਨ'
                            : 'ਸੰਪੂਰਨ ਪਾਠ ਸੰਪੰਨ')
                        : language === 'en'
                        ? (isAudioPaused
                            ? 'Paused'
                            : isFullBaniAudioPlaying
                            ? 'Pure Vani · Synced Scroll'
                            : completedNextSectionInfo
                            ? 'Chapter Completed'
                            : 'Path Completed')
                        : (isAudioPaused
                            ? 'विराम (Paused)'
                            : isFullBaniAudioPlaying
                            ? 'सिर्फ वाणी · ऑटो-स्क्रॉल'
                            : completedNextSectionInfo
                            ? 'उप-अध्याय पूर्ण'
                            : 'पूर्ण पाठ सम्पन्न')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-amber-200">
                      {language === 'pb'
                        ? `ਅਧਿਆਇ ${granthContext.currentIndex + 1}/${granthContext.totalCount}`
                        : language === 'en'
                        ? `Ch ${granthContext.currentIndex + 1}/${granthContext.totalCount}`
                        : `अध्याय ${granthContext.currentIndex + 1}/${granthContext.totalCount}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-amber-200">
                      {versesList.length === 0
                        ? '0/0'
                        : activeRecitingVerseIdx !== null
                        ? `${activeRecitingVerseIdx + 1}/${versesList.length}`
                        : `${activeVerseIndex + 1}/${versesList.length}`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-serif font-bold truncate text-white">
                    {currentSection.title[language] || currentSection.title.hi}
                  </p>
                </div>

                {/* Single-Chapter Completion CTA OR Continuity Mode Toggle */}
                {completedNextSectionInfo ? (
                  <button
                    type="button"
                    onClick={() => handleSelectSection(completedNextSectionInfo.id, { autoPlayAudio: true })}
                    className="min-h-[44px] sm:min-h-[38px] px-3 flex items-center justify-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-serif font-bold text-xs shadow-md transition cursor-pointer whitespace-nowrap shrink-0"
                    title={completedNextSectionInfo.title[language] || completedNextSectionInfo.title.hi}
                    aria-label="Play Next Sub-Chapter"
                  >
                    <span>
                      {language === 'pb'
                        ? 'ਅਗਲਾ ਪਾਠ ਸੁਣੋ'
                        : language === 'en'
                        ? `Next (${completedNextSectionInfo.chapterNumber}/${completedNextSectionInfo.totalInGranth})`
                        : 'अगला पाठ सुनें'}
                    </span>
                    <ChevronRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleTogglePathContinuity}
                    className={`min-h-[44px] sm:min-h-[38px] px-2.5 flex items-center justify-center rounded-xl text-[0.6875rem] font-serif font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                      pathContinuityMode === 'full-path'
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                        : 'bg-white/10 hover:bg-white/20 text-gray-200 border border-white/15'
                    }`}
                    title={
                      language === 'pb'
                        ? 'ਲਗਾਤਾਰ ਪੂਰਾ ਪਾਠ / ਇਕ ਅਧਿਆਇ ਤੇ ਵਿਰਾਮ ਬਦਲੋ'
                        : language === 'en'
                        ? 'Toggle Full Granth Auto-Play vs Single Chapter Stop'
                        : 'पूर्ण पाठ निरंतर / एक पाठ विराम बदलें'
                    }
                    aria-label="Toggle Path Continuity Mode"
                  >
                    {pathContinuityMode === 'full-path'
                      ? (language === 'pb'
                          ? `ਪੂਰਾ ਪਾਠ (੧-${granthContext.totalCount})`
                          : language === 'en'
                          ? `Full Path (1-${granthContext.totalCount})`
                          : `पूर्ण पाठ (१-${granthContext.totalCount})`)
                      : (language === 'pb'
                          ? '੧ ਅਧਿਆਇ ਵਿਰਾਮ'
                          : language === 'en'
                          ? 'Single Ch Stop'
                          : '१ पाठ विराम')}
                  </button>
                )}
              </div>

              {/* Row 2: Compact Action Controls (Prev | Play/Pause | Next | Speed | Dhun Cycle | Close) */}
              <div className="flex items-center justify-between gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const base = activeRecitingVerseIdx ?? activeVerseIndex;
                    if (base > 0) {
                      playBaniFromCoord(base - 1, 0);
                    }
                  }}
                  disabled={(activeRecitingVerseIdx ?? activeVerseIndex) <= 0}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 transition cursor-pointer text-white"
                  title={language === 'pb' ? 'ਪਿਛਲਾ ਪਦ' : language === 'en' ? 'Previous Verse' : 'पिछला पद'}
                  aria-label="Previous Verse"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={handlePauseOrResumeAudio}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[44px] sm:min-h-[40px] px-3 flex items-center justify-center gap-1 rounded-xl bg-[#8B2500] hover:bg-[#7C1D00] text-white shadow-md transition cursor-pointer font-serif font-bold text-xs whitespace-nowrap"
                  title={isAudioPaused || !isFullBaniAudioPlaying ? 'Resume' : 'Pause'}
                  aria-label={isAudioPaused || !isFullBaniAudioPlaying ? 'Play or Resume Audio' : 'Pause Audio'}
                >
                  {isAudioPaused || !isFullBaniAudioPlaying ? <Play size={17} /> : <Pause size={17} />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const base = activeRecitingVerseIdx ?? activeVerseIndex;
                    if (base < versesList.length - 1) {
                      playBaniFromCoord(base + 1, 0);
                    }
                  }}
                  disabled={(activeRecitingVerseIdx ?? activeVerseIndex) >= versesList.length - 1}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 transition cursor-pointer text-white"
                  title={language === 'pb' ? 'ਅਗਲਾ ਪਦ' : language === 'en' ? 'Next Verse' : 'अगला पद'}
                  aria-label="Next Verse"
                >
                  <ChevronRight size={18} />
                </button>

                {/* Speed Cycle Control */}
                <button
                  type="button"
                  onClick={() => {
                    const presets = [0.75, 0.9, 1.0, 1.25, 1.5];
                    const currentIdx = presets.findIndex(p => Math.abs(p - audioSpeedLevel) < 0.05);
                    const nextSpeed = presets[(currentIdx + 1) % presets.length];
                    handleChangeAudioSpeed(nextSpeed);
                  }}
                  className="min-w-[44px] min-h-[44px] sm:min-h-[40px] px-2 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 font-mono tabular-nums font-bold text-xs transition cursor-pointer whitespace-nowrap"
                  title={language === 'pb' ? 'ਬੋਲਣ ਦੀ ਗਤੀ ਬਦਲੋ' : language === 'en' ? 'Voice Speed' : 'आवाज़ गति बदलें'}
                  aria-label="Change Playback Speed"
                >
                  {audioSpeedLevel}x
                </button>

                {/* Dhun Cycle Control: Satyanaam Dhun -> Tanpura -> Off */}
                <button
                  type="button"
                  onClick={handleCycleDhunInPureVani}
                  className={`min-w-[44px] min-h-[44px] sm:min-h-[40px] px-2.5 flex items-center justify-center gap-1 rounded-xl text-xs font-serif font-bold transition cursor-pointer whitespace-nowrap ${
                    isBackgroundDhunPlaying
                      ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50'
                      : 'bg-white/10 hover:bg-white/20 text-gray-300'
                  }`}
                  title={
                    language === 'pb'
                      ? 'ਧੁਨ ਬਦਲੋ: ਸਤਯਨਾਮ → ਤਾਨਪੁਰਾ → ਬੰਦ'
                      : language === 'en'
                      ? 'Switch Dhun: Satyanaam → Tanpura → Off'
                      : 'धुन बदलें: सत्यनाम → तानपुरा → बंद'
                  }
                  aria-label="Cycle Background Dhun"
                >
                  <Music size={15} />
                  <span>
                    {!isBackgroundDhunPlaying
                      ? (language === 'pb' ? 'ਧੁਨ ਬੰਦ' : language === 'en' ? 'Off' : 'धुन बंद')
                      : dhunSound === 'satyanaam'
                      ? (language === 'pb' ? 'ਸਤਯਨਾਮ' : language === 'en' ? 'Satyanaam' : 'सत्यनाम')
                      : dhunSound === 'tanpura'
                      ? (language === 'pb' ? 'ਤਾਨਪੁਰਾ' : language === 'en' ? 'Tanpura' : 'तानपुरा')
                      : (language === 'pb' ? 'ਬੰਸਰੀ' : language === 'en' ? 'Flute' : 'बांसुरी')}
                  </span>
                </button>

                {/* Close / Exit */}
                <button
                  type="button"
                  onClick={() => {
                    if (isPureVaniMode) {
                      exitPureVaniMode(true);
                    } else {
                      stopAllAudioPlayback();
                    }
                  }}
                  className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl bg-red-600/30 hover:bg-red-600/50 text-red-200 transition cursor-pointer"
                  title={language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Exit Pure Vani' : 'बंद करें'}
                  aria-label="Exit Pure Vani Audio Mode"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Digital Jaap Mala Modal Dialog (Portaled to body above sticky headers) */}
      {showMalaModal && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="saheb-modal-backdrop saheb-modal-top bg-black/75 backdrop-blur-sm"
            onClick={() => setShowMalaModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="saheb-modal-dialog animate-in fade-in zoom-in-95 duration-200 shadow-2xl"
            >
              <div className="saheb-modal-body !p-0">
                <JaapMalaCounter
                  language={language}
                  onClose={() => setShowMalaModal(false)}
                />
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Tap-to-Mean Sandhukkari Non-Intrusive Tooltip */}
      {selectedGlossaryTerm && (
        <SmartGlossaryTooltip
          term={selectedGlossaryTerm}
          targetRect={glossaryTargetRect}
          onClose={() => {
            setSelectedGlossaryTerm(null);
            setGlossaryTargetRect(null);
          }}
          onOpenFullModal={(term) => {
            setSelectedGlossaryTerm(null);
            setFullDetailGlossaryTerm(term);
          }}
          language={language}
        />
      )}

      {/* Full Sandhukkari Word Detail Modal (when user clicks 'View Details' in the tooltip) */}
      {fullDetailGlossaryTerm && (
        <SandhukkariGlossaryModal
          term={fullDetailGlossaryTerm}
          isOpen={Boolean(fullDetailGlossaryTerm)}
          onClose={() => setFullDetailGlossaryTerm(null)}
          language={language}
        />
      )}

      {/* Full Sandhukkari Vocabulary Explorer Modal */}
      {showAllGlossaryModal && (
        <div
          className="saheb-modal-backdrop z-[190] bg-black/75 backdrop-blur-sm"
          onClick={() => setShowAllGlossaryModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold, color: theme.textPrimary }}
            className="saheb-modal-dialog border-2 backdrop-blur-xl shadow-2xl animate-in fade-in zoom-in-95"
          >
            {/* Header */}
            <div style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }} className="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }} className="w-9 h-9 rounded-xl flex items-center justify-center text-base shadow-sm shrink-0">
                  📚
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black font-serif text-gray-900 dark:text-gray-100 truncate">
                    {language === 'pb' ? 'ਸਾਧੁੱਕੜੀ ਸ਼ਬਦਕੋਸ਼ (ਖਿਚੜੀ ਭਾਸ਼ਾ)' : language === 'en' ? 'Sandhukkari Spiritual Glossary' : 'साधुक्कड़ी शब्दकोश (संत / खिचड़ी भाषा)'}
                  </h3>
                  <p className="text-[0.6875rem] text-amber-800 dark:text-amber-400 font-serif truncate">
                    {language === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦੇ ਗੂੜ੍ਹ ਸ਼ਬਦਾਰਥ ਤੇ ਆਤਮਿਕ ਰਹੱਸ' : language === 'en' ? 'Deep meanings, etymology & spiritual essence of Satguru Kabir Saheb Bani' : 'सतगुरु कबीर साहेब की वाणी के गूढ़ शब्दार्थ, व्युत्पत्ति एवं आत्मिक रहस्य'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAllGlossaryModal(false)}
                className="p-2 rounded-xl bg-black/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Search Filter */}
            <div className="px-4 py-2.5 border-b border-gray-100 dark:border-zinc-800 bg-amber-50/40 dark:bg-zinc-900/60 shrink-0">
              <input
                type="text"
                value={glossarySearchQuery}
                onChange={(e) => setGlossarySearchQuery(e.target.value)}
                placeholder={language === 'pb' ? 'ਕੋਈ ਵੀ ਸਾਧੁੱਕੜੀ ਸ਼ਬਦ ਖੋਜੋ...' : language === 'en' ? 'Search any Sandhukkari term...' : 'कोई भी साधुक्कड़ी शब्द खोजें (उदा. अनहद, सुरति, हंस)...'}
                className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-amber-300/60 dark:border-zinc-700 text-xs sm:text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Terms List Grid */}
            <div className="saheb-modal-body space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(SANDHUKKARI_GLOSSARY)
                  .filter(term => {
                    if (!glossarySearchQuery.trim()) return true;
                    const q = glossarySearchQuery.toLowerCase();
                    return (
                      term.word.toLowerCase().includes(q) ||
                      term.punjabi.toLowerCase().includes(q) ||
                      term.transliteration.toLowerCase().includes(q) ||
                      (term.literalMeaning.hi && term.literalMeaning.hi.toLowerCase().includes(q)) ||
                      (term.esotericMeaning.hi && term.esotericMeaning.hi.toLowerCase().includes(q))
                    );
                  })
                  .map((term, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedGlossaryTerm(term)}
                      className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-zinc-800/60 border border-amber-200/70 dark:border-zinc-700/80 hover:border-amber-500 hover:scale-[1.02] transition cursor-pointer shadow-xs group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <h4 className="font-serif font-black text-sm text-amber-900 dark:text-amber-200 group-hover:text-amber-600">
                            {language === 'pb' ? term.punjabi : language === 'en' ? term.transliteration : term.word}
                          </h4>
                          <span className="text-[0.625rem] font-mono text-gray-500 font-bold">
                            {language === 'en' ? term.word : term.transliteration}
                          </span>
                        </div>
                        <p className="text-[0.6875rem] font-serif text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed">
                          {term.literalMeaning[language] || term.literalMeaning.hi}
                        </p>
                      </div>

                      <div className="pt-2 mt-2 border-t border-amber-200/40 dark:border-zinc-700/40 flex items-center justify-between text-[0.625rem] font-serif text-amber-700 dark:text-amber-400 font-bold">
                        <span>✨ {language === 'pb' ? 'ਗੂੜ੍ਹ ਰਹੱਸ ਦੇਖੋ' : language === 'en' ? 'View Deep Essence' : 'गूढ़ रहस्य देखें'}</span>
                        <ChevronRight size={13} className="group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-100 dark:border-zinc-800 bg-amber-50/50 dark:bg-zinc-950 flex items-center justify-between text-xs shrink-0">
              <span className="font-serif opacity-75 text-[0.6875rem]">
                {Object.keys(SANDHUKKARI_GLOSSARY).length} {language === 'pb' ? 'ਪਵਿੱਤਰ ਸ਼ਬਦ ਉਪਲਬਧ ਹਨ' : language === 'en' ? 'Sacred Sandhukkari Terms Available' : 'पवित्र साधुक्कड़ी शब्द उपलब्ध'}
              </span>
              <button
                type="button"
                onClick={() => setShowAllGlossaryModal(false)}
                className="px-4 py-1.5 rounded-xl bg-[#8B2500] text-white font-bold text-xs hover:bg-[#7C1D00] transition cursor-pointer"
              >
                {language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Close' : 'बंद करें'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sacred Maryada & Protocol Modal */}
      {showMaryadaModal && (
        <SacredMaryadaModal
          isOpen={showMaryadaModal}
          onClose={() => setShowMaryadaModal(false)}
          language={language}
        />
      )}

      {/* Shabad Graphic Share Card Modal */}
      {sharingVerse && (
        <ShabadShareModal
          verse={sharingVerse}
          sectionTitle={currentSection.title[language] || currentSection.title.hi}
          isOpen={Boolean(sharingVerse)}
          onClose={() => setSharingVerse(null)}
          language={language}
        />
      )}

      {/* Acharya Parampara Modal */}
      {showAcharyaModal && (
        <AcharyaParamparaModal
          isOpen={showAcharyaModal}
          onClose={() => setShowAcharyaModal(false)}
          language={language}
          onOpenFullPage={() => {
            setShowAcharyaModal(false);
            navigateFromShortcutModal('acharya-parampara');
          }}
        />
      )}

      {/* Rehatnama Live Preview Modal */}
      {showRehatnamaModal && (
        <RehatnamaPreviewModal
          isOpen={showRehatnamaModal}
          onClose={() => setShowRehatnamaModal(false)}
          language={language}
          onOpenFullPage={() => {
            setShowRehatnamaModal(false);
            navigateFromShortcutModal('rehatnama');
          }}
        />
      )}

      {/* Chouka Aarti Vidhi Guide Modal */}
      {showChoukaVidhiModal && (
        <ChoukaAartiVidhiModal
          isOpen={showChoukaVidhiModal}
          onClose={() => setShowChoukaVidhiModal(false)}
          language={language}
          onOpenFullPage={() => {
            setShowChoukaVidhiModal(false);
            navigateFromShortcutModal('chouka-aarti-mangal');
          }}
        />
      )}

      {/* Damakheda Ashram Route & Stay Guide Modal */}
      {showRouteModal && (
        <DamakhedaRouteModal
          isOpen={showRouteModal}
          onClose={() => setShowRouteModal(false)}
          language={language}
        />
      )}

      {/* Local Cloud Backup & Restore Modal */}
      {showBackupModal && (
        <BackupRestoreModal
          isOpen={showBackupModal}
          onClose={() => setShowBackupModal(false)}
          language={language}
        />
      )}

      {/* Text Correction Reporting Modal */}
      {showCorrectionModal && (
        <TextCorrectionModal
          isOpen={showCorrectionModal}
          onClose={() => setShowCorrectionModal(false)}
          language={language}
          defaultVerseText={correctionVerseText}
          sectionTitle={currentSection.title[language] || currentSection.title.hi}
        />
      )}

      {/* Nitnem Haziri Sankalp Modal */}
      <HaziriModal
        isOpen={showNitnemHaziriModal}
        onClose={() => setShowNitnemHaziriModal(false)}
        language={language}
        haziriState={haziriModalState}
        isTodayMarked={haziriMarkedToday}
        onMarkNitnemHaziri={handleMarkNitnemPathHaziri}
        onTriggerFlowerShower={() => triggerSacredFlowerShower()}
      />
    </div>
  );
};
