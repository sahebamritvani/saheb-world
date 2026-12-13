import React, { useState, useMemo, useEffect, useRef, Suspense, lazy } from 'react';
import { 
  BookOpen, 
  Scroll, 
  Library, 
  Search, 
  Sparkles, 
  Music, 
  Volume2, 
  VolumeX, 
  Eye, 
  EyeOff, 
  Target, 
  Sliders, 
  RotateCcw, 
  Bookmark, 
  Share2, 
  Check, 
  Copy,
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  HelpCircle,
  FileText,
  Compass,
  CheckCircle2,
  Play,
  Pause,
  Timer,
  Heart,
  X,
  Columns,
  Highlighter,
  FastForward,
  Palette,
  Crown,
  Flame,
  ShieldCheck,
  BookMarked,
  Sun,
  Trophy,
  ArrowLeft,
  Settings,
  Moon,
  MessageCircle,
  Flower2,
  Atom,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, SACRED_BRANDING, ReaderCustomTheme, ReaderFontSize, ReaderTarget, AppView } from '../types';
import { translations, getVerseTypeLabel } from '../data/translations';
import { useAppTheme, FONT_STYLE_OPTIONS, LINE_HEIGHT_PRESETS, resolveLineHeightClass, AUTO_SCROLL_SPEED_PRESETS } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { MASTER_GRANTH_CATALOG, SAKHI_SANGRAH_ANG_METADATA, getSlotNumberForGranthSlug, loadMasterGranth, loadMasterGranthChapter, clearMasterGranthCaches } from '../data/granths/masterGranthIndex';
import { KABIR_SAGAR_BODHS } from '../data/granths/kabirSagar';
import { BIJAK_11_SECTIONS } from '../data/granths/bijakGranth';
import { KAMAL_STAGES_SUMMARY } from '../data/granths/karNainonDeedar';
import { MUDRA_SOUND_SUMMARY } from '../data/granths/santoShabdaiShabd';
import { getTodayDateKey, SADHANA_GOAL_EVENT } from '../services/haziriStore';
import { MasterGranth, GranthChapter, GranthVerse } from '../data/granths/granthTypes';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
} from '../services/adminSlotInjectorStore';
import { SAHEB_SLOT_UPDATED_EVENT } from '../utils/sahebDataStore';
import { devanagariToRoman } from '../utils/textSanitizer';
import { SacredLoader } from './SacredLoader';
import { PaginationControls } from './PaginationControls';
import { generateUniqueUlatvasiAnalysis } from '../services/ulatvasiEssenceEngine';
import { deriveDistinctSpiritualEssence } from '../services/swadhyayContentEngine';
import { ambientReaderAudio, DhunSoundType, speechReciter } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import { backgroundSync } from '../services/backgroundSync';
import { FlowerBloomAnimation } from './FlowerBloomAnimation';
import { scrollActiveReaderToTop } from '../hooks/useAutoScroll';
import confetti from 'canvas-confetti';

const NitnemGutkaReader = lazy(() =>
  import('./NitnemGutkaReader').then((m) => ({ default: m.NitnemGutkaReader }))
);
import { 
  userHighlightService, 
  HighlightColor, 
  UserVerseHighlight, 
  SandhukkariTerm, 
  findSandhukkariTerms 
} from '../services/sandhukkariGlossary';
import { SandhukkariGlossaryModal } from './SandhukkariGlossaryModal';

export interface ReadingHistoryItem {
  id: string;
  granthSlug: string;
  granthTitle: { hi: string; pb: string; en: string };
  chapterId: string;
  chapterTitle: { hi: string; pb: string; en: string };
  accessedAt: number;
}

const getFontSizeIndex = (fs: ReaderFontSize): number => {
  const mapping: Record<ReaderFontSize, number> = {
    'small': 0,
    'normal': 1,
    'medium': 2,
    'large': 3,
    'xlarge': 4,
    'xl': 5,
    'elderly': 6
  };
  return mapping[fs] ?? 1;
};

const getFontSizeFromIndex = (idx: number): ReaderFontSize => {
  const mapping: ReaderFontSize[] = ['small', 'normal', 'medium', 'large', 'xlarge', 'xl', 'elderly'];
  return mapping[idx] || 'normal';
};

interface MasterGranthLibraryProps {
  language: Language;
  onSelectLanguage?: (lang: Language) => void;
  initialGranthId?: string;
  onOpenSwadhyay?: (text: string) => void;
  onOpenDiary?: () => void;
  onClose?: () => void;
  onSelectView?: (view: AppView) => void;
  onOpenSettings?: () => void;
  onActiveGranthChange?: (slug: string) => void;
}

export const MasterGranthLibrary: React.FC<MasterGranthLibraryProps> = ({
  language,
  onSelectLanguage,
  initialGranthId,
  onOpenSwadhyay,
  onOpenDiary,
  onClose,
  onSelectView,
  onOpenSettings,
  onActiveGranthChange,
}) => {
  const { 
    theme, 
    themeMode,
    setThemeMode,
    fontSize: globalFontSize, 
    setFontSize: setGlobalFontSize, 
    lineHeight,
    setLineHeight,
    widthMode,
    setWidthMode,
    fontFamily,
    fontStyle: readerFontStyle,
    setFontStyle,
    globalWallpaper,
    activeReadingMode,
    autoScrollSpeed,
    setAutoScrollSpeed,
    startMode7AutoScroll,
    stopMode7AutoScroll,
    registerChapterNavigator,
  } = useAppTheme();
  const { language: contextLang, t: contextT } = useLanguage();
  const lang = language || contextLang;
  const t = translations[lang] || contextT;

  // Granth and Chapter Selection (Lazy-loaded on demand)
  const VERSES_PER_PAGE = 30;
  const [loadedGranthsMap, setLoadedGranthsMap] = useState<Record<string, MasterGranth>>(() =>
    Object.fromEntries(MASTER_GRANTH_CATALOG.map((g) => [g.slug, g]))
  );
  const [isGranthLoading, setIsGranthLoading] = useState<boolean>(false);
  const [isChapterLoading, setIsChapterLoading] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedGranthSlug, setSelectedGranthSlug] = useState<string>(initialGranthId || '');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('');
  const [adminSlotsVersion, setAdminSlotsVersion] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [acceptedSankalps, setAcceptedSankalps] = useState<Record<string | number, boolean>>({});
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [showSakhiOverview, setShowSakhiOverview] = useState<boolean>(true);
  const [sakhiAngSearchQuery, setSakhiAngSearchQuery] = useState<string>('');
  const [showBijakOverview, setShowBijakOverview] = useState<boolean>(true);
  const [bijakSearchQuery, setBijakSearchQuery] = useState<string>('');
  const [showKabirSagarOverview, setShowKabirSagarOverview] = useState<boolean>(true);
  const [kabirSagarSearchQuery, setKabirSagarSearchQuery] = useState<string>('');
  const [speakingDialogueKey, setSpeakingDialogueKey] = useState<string | null>(null);
  const [kabirSagarSankalps, setKabirSagarSankalps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_kabir_sagar_sankalps');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [showShabdawaliOverview, setShowShabdawaliOverview] = useState<boolean>(true);
  const [shabdawaliSearchQuery, setShabdawaliSearchQuery] = useState<string>('');
  const [showGranthavaliOverview, setShowGranthavaliOverview] = useState<boolean>(true);
  const [granthavaliSearchQuery, setGranthavaliSearchQuery] = useState<string>('');
  const [showKarNainonOverview, setShowKarNainonOverview] = useState<boolean>(false);
  const [showSantoShabdaiOverview, setShowSantoShabdaiOverview] = useState<boolean>(false);

  useEffect(() => {
    if (initialGranthId) {
      setSelectedGranthSlug(initialGranthId);
    }
  }, [initialGranthId]);

  useEffect(() => {
    onActiveGranthChange?.(selectedGranthSlug);
  }, [selectedGranthSlug, onActiveGranthChange]);

  useEffect(() => {
    const handleAdminSlotsUpdated = () => {
      clearMasterGranthCaches();
      setLoadedGranthsMap(Object.fromEntries(MASTER_GRANTH_CATALOG.map((g) => [g.slug, g])));
      setSelectedChapterId('');
      setCurrentPage(1);
      setAdminSlotsVersion((v) => v + 1);
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === 'saheb_world_injected_data_v1' ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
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

  useEffect(() => {
    const handleThemeEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.theme) {
        const thm = customEvent.detail.theme;
        setReaderTheme(thm);
        const thmStr = thm as string;
        const isDark = thmStr === 'deep_sepia' || thmStr === 'black' || thmStr === 'midnight' || thmStr === 'oled' || thmStr === 'dark';
        setIsNightMode(isDark);
      }
    };
    window.addEventListener('sahebworld_reader_theme_changed', handleThemeEvent);
    return () => {
      window.removeEventListener('sahebworld_reader_theme_changed', handleThemeEvent);
    };
  }, []);

  // Reader Settings State
  const [readerTheme, setReaderTheme] = useState<ReaderCustomTheme>(() => {
    try {
      return (localStorage.getItem('sahebworld_reader_theme') as any) || 'mool';
    } catch {
      return 'mool';
    }
  });
  const [fontSize, setFontSize] = useState<ReaderFontSize>(globalFontSize);

  // Synchronize local states with global context settings
  useEffect(() => {
    setFontSize(globalFontSize);
  }, [globalFontSize]);

  const handleSetLocalFontSize = (level: ReaderFontSize) => {
    setFontSize(level);
    setGlobalFontSize(level);
  };

  const getLineHeightClass = (lh: any) => {
    return resolveLineHeightClass(lh);
  };

  const getWidthClass = (mode: 'narrow' | 'medium' | 'wide') => {
    switch (mode) {
      case 'narrow': return 'max-w-3xl';
      case 'medium': return 'max-w-5xl';
      case 'wide': return 'max-w-7xl';
      default: return 'max-w-7xl';
    }
  };

  const [targetPace, setTargetPace] = useState<ReaderTarget>(() => {
    try {
      const saved = Number(localStorage.getItem('sahebworld_target_pace'));
      if (saved === 5 || saved === 11 || saved === 21 || saved === 51 || saved === 108) {
        return saved;
      }
    } catch {}
    return 21;
  });
  const [dailySakhisDone, setDailySakhisDone] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(`sahebworld_sadhana_progress_${getTodayDateKey()}`);
      return raw ? Number(JSON.parse(raw)?.sakhisDone || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [showLineGuide, setShowLineGuide] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_focus_ruler');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [showMeaning, setShowMeaning] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_show_bhavarth');
      return saved === null ? true : saved !== 'false';
    } catch {
      return true;
    }
  });
  const [individualToggle, setIndividualToggle] = useState<Record<number | string, boolean>>({});
  const [activeVerseIndex, setActiveVerseIndex] = useState<number>(0);

  useEffect(() => {
    const handleBhavarthChanged = (e: Event) => {
      const ce = e as CustomEvent;
      if (typeof ce.detail?.show === 'boolean') {
        setShowMeaning(ce.detail.show);
        setIndividualToggle({});
      } else {
        try {
          const saved = localStorage.getItem('sahebworld_show_bhavarth');
          setShowMeaning(saved === null ? true : saved !== 'false');
          setIndividualToggle({});
        } catch {}
      }
    };
    const handleFocusRulerChanged = (e: Event) => {
      const ce = e as CustomEvent;
      if (typeof ce.detail?.active === 'boolean') {
        setShowLineGuide(ce.detail.active);
      }
    };
    const syncGoalProgress = () => {
      try {
        const raw = localStorage.getItem(`sahebworld_sadhana_progress_${getTodayDateKey()}`);
        setDailySakhisDone(raw ? Number(JSON.parse(raw)?.sakhisDone || 0) : 0);
      } catch {}
    };
    const syncTargetPace = (e: Event) => {
      const tgt = Number((e as CustomEvent).detail?.target || localStorage.getItem('sahebworld_target_pace') || 21);
      if (tgt > 0) setTargetPace(tgt as ReaderTarget);
    };
    window.addEventListener('sahebworld_bhavarth_changed', handleBhavarthChanged);
    window.addEventListener('sahebworld_focus_ruler_changed', handleFocusRulerChanged);
    window.addEventListener(SADHANA_GOAL_EVENT, syncGoalProgress);
    window.addEventListener('sahebworld_target_pace_changed', syncTargetPace as EventListener);
    return () => {
      window.removeEventListener('sahebworld_bhavarth_changed', handleBhavarthChanged);
      window.removeEventListener('sahebworld_focus_ruler_changed', handleFocusRulerChanged);
      window.removeEventListener(SADHANA_GOAL_EVENT, syncGoalProgress);
      window.removeEventListener('sahebworld_target_pace_changed', syncTargetPace as EventListener);
    };
  }, []);

  const isMeaningVisible = (verseId: number | string) => {
    if (individualToggle[verseId] !== undefined) {
      return individualToggle[verseId];
    }
    return showMeaning;
  };

  const toggleIndividualMeaning = (verseId: number | string) => {
    setIndividualToggle((prev) => ({
      ...prev,
      [verseId]: !isMeaningVisible(verseId),
    }));
  };
  const [zenMode, setZenMode] = useState<boolean>(false);
  const [bgDhun, setBgDhun] = useState<DhunSoundType | 'off'>('off');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingVerseId, setSpeakingVerseId] = useState<number | string | null>(null);
  const [copiedId, setCopiedId] = useState<number | string | null>(null);
  const [diarySavedId, setDiarySavedId] = useState<number | string | null>(null);

  // Auto-scroll, Page Flip & Special Script features
  const isAutoPlaying = activeReadingMode === 'autoplay';
  const [isPageFlipMode, setIsPageFlipMode] = useState<boolean>(false);
  const [pageFlipIndex, setPageFlipIndex] = useState<number>(0);
  const [isLarivaarMode, setIsLarivaarMode] = useState<boolean>(false);
  const [isVisraamHighlightEnabled, setIsVisraamHighlightEnabled] = useState<boolean>(true);
  const autoPlayTimerRef = useRef<any>(null);

  // Top Moveable Toolbar Quick Panel States
  const [activeQuickPanel, setActiveQuickPanel] = useState<'theme' | 'font' | 'highlighter' | 'autoscroll' | 'target' | 'dhun' | null>(null);
  const [showAdvancedSuiteModal, setShowAdvancedSuiteModal] = useState<boolean>(false);
  const [suiteActiveTab, setSuiteActiveTab] = useState<'controls' | 'history'>('controls');
  const [isToolbarSticky, setIsToolbarSticky] = useState<boolean>(true);

  // Reading History State (stores last 10 accessed Grantha / Sakhis)
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_reading_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // User Reading Speed (Words Per Minute / WPM)
  const [readingWpm, setReadingWpm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_reading_wpm');
      return saved ? parseInt(saved, 10) : 140;
    } catch {
      return 140;
    }
  });

  // Text-To-Speech (TTS) Full Recitation State
  const [isFullRecitationActive, setIsFullRecitationActive] = useState<boolean>(false);

  // Night Mode State (Deep Sepia / Dark Theme for Nighttime Study)
  const [isNightMode, setIsNightMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_night_mode') === 'true';
    } catch {
      return false;
    }
  });

  const changeReaderTheme = (thm: ReaderCustomTheme) => {
    setReaderTheme(thm);
    const thmStr = thm as string;
    const isDark = thmStr === 'deep_sepia' || thmStr === 'black' || thmStr === 'midnight' || thmStr === 'oled' || thmStr === 'dark';
    
    setIsNightMode(isDark);
    try {
      localStorage.setItem('sahebworld_night_mode', String(isDark));
      localStorage.setItem('sahebworld_reader_theme', thm);
      window.dispatchEvent(new CustomEvent('sahebworld_reader_theme_changed', { detail: { theme: thm } }));
    } catch {}

    if (isDark) {
      setThemeMode('mystic_dark');
    } else {
      setThemeMode('bhojpatra');
    }
  };

  const handleToggleNightMode = (enable?: boolean) => {
    sacredHaptics.lightTap();
    const next = enable !== undefined ? enable : !isNightMode;
    if (next) {
      changeReaderTheme('deep_sepia');
    } else {
      changeReaderTheme('mool');
    }
  };

  // Parallel View & Glossary & Highlighter States
  const [isParallelView, setIsParallelView] = useState<boolean>(false);
  const [isInterlinearView, setIsInterlinearView] = useState<boolean>(false);
  const [activeHighlightColor, setActiveHighlightColor] = useState<HighlightColor | null>(null);
  const [selectedGlossaryTerm, setSelectedGlossaryTerm] = useState<SandhukkariTerm | null>(null);
  const [userHighlights, setUserHighlights] = useState<Record<string, UserVerseHighlight>>(() => userHighlightService.getAll());
  const [revealedUlatbaasiIds, setRevealedUlatbaasiIds] = useState<Record<string, boolean>>({});

  const toggleUlatbaasiReveal = (verseId: string | number) => {
    sacredHaptics.lightTap();
    const key = String(verseId);
    setRevealedUlatbaasiIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleToggleHighlight = (verseId: string | number, color: HighlightColor) => {
    sacredHaptics.lightTap();
    const existing = userHighlightService.getHighlight(verseId, selectedGranthSlug);
    if (existing === color) {
      userHighlightService.removeHighlight(verseId, selectedGranthSlug);
    } else {
      const matchedVerse = currentChapter?.verses?.find((v) => String(v.id) === String(verseId));
      const verseText = matchedVerse
        ? (language === 'pb'
            ? (matchedVerse.lines?.pb || matchedVerse.lines?.hi)
            : language === 'en'
            ? (matchedVerse.lines?.en || matchedVerse.lines?.hi)
            : matchedVerse.lines?.hi)?.join(' ') || ''
        : '';
      const chTitle = currentChapter?.title?.[language] || currentChapter?.title?.hi || currentGranth?.title?.[language] || selectedGranthSlug;
      userHighlightService.setHighlight(verseId, selectedGranthSlug, color, {
        title: chTitle,
        snippet: verseText.trim().slice(0, 140),
        view: 'grantha',
      });
    }
    setUserHighlights(userHighlightService.getAll());
  };

  const getEffectiveVerseLines = (verse: GranthVerse, targetLang: Language): string[] => {
    const hiLines = verse.lines.hi || [];
    if (targetLang === 'en') {
      const rawEn = verse.lines.en || [];
      const hasValidRoman =
        rawEn.length > 0 &&
        rawEn.some((l) => Boolean(l?.trim()) && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(l));
      if (hasValidRoman) return rawEn;
      return hiLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));
    }
    if (targetLang === 'pb') {
      return verse.lines.pb?.length ? verse.lines.pb : hiLines;
    }
    return hiLines;
  };

  const renderInteractiveLine = (text: string) => {
    if (!text) return null;
    const processedText = isLarivaarMode ? text.replace(/\s+/g, '') : text;
    const terms = findSandhukkariTerms(processedText);

    const renderVisraamText = (segment: string, keyPrefix: string) => {
      if (!isVisraamHighlightEnabled) {
        return <span key={keyPrefix}>{segment}</span>;
      }
      const pauseWords = ['कहै', 'कबीर', 'सुन', 'मन', 'भाई', 'साहेब', 'सतगुरु', 'नाम', 'ज्ञान', 'जीव', 'काल', 'माया', 'सुनि', 'Kबीर', 'Kabir', 'Saheb', 'Satguru', 'Naam'];
      const parts = segment.split(/(\s+)/);
      return (
        <React.Fragment key={keyPrefix}>
          {parts.map((w, wIdx) => {
            const isVisraam = pauseWords.some((p) => w.includes(p));
            return (
              <span
                key={`${keyPrefix}-${wIdx}`}
                className={isVisraam ? 'text-orange-600 dark:text-orange-400 font-extrabold underline decoration-orange-500/40 underline-offset-4' : ''}
              >
                {w}
              </span>
            );
          })}
        </React.Fragment>
      );
    };

    if (terms.length === 0) return renderVisraamText(processedText, 'plain');

    const termWords = terms.map(t => t.word).concat(terms.map(t => t.punjabi)).filter(Boolean);
    termWords.sort((a, b) => b.length - a.length);

    const regex = new RegExp(`(${termWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    const parts = processedText.split(regex);

    return (
      <>
        {parts.map((part, idx) => {
          const matchedTerm = terms.find(t => t.word === part || t.punjabi === part);
          if (matchedTerm) {
            return (
              <span
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  sacredHaptics.lightTap();
                  setSelectedGlossaryTerm(matchedTerm);
                }}
                className="border-b-2 border-dashed border-amber-600/70 hover:border-amber-700 text-amber-900 dark:text-amber-200 cursor-pointer hover:bg-amber-500/15 px-0.5 rounded transition font-bold"
                title={`गूढ़ शब्दार्थ: ${matchedTerm.word} (क्लिक कर अर्थ देखें)`}
              >
                {part}
              </span>
            );
          }
          return renderVisraamText(part, `seg-${idx}`);
        })}
      </>
    );
  };

  // --- TRANQUILITY BREATHING STATES & EFFECT ---
  const [showBreathingGuide, setShowBreathingGuide] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'hold-out'>('inhale');

  useEffect(() => {
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'inhale') return 'hold';
        if (prev === 'hold') return 'exhale';
        if (prev === 'exhale') return 'hold-out';
        return 'inhale';
      });
    }, 4000); // 4s per phase for serene breath cycle

    return () => clearInterval(interval);
  }, []);

  // Eye-friendly, comfortable reading offset so the container doesn't go all the way to the top edge!
  const scrollLibraryIntoView = () => {
    // Gentle scroll: keep upper portion visible and avoid abrupt jumps
    const container = document.getElementById('master-granth-library');
    if (container) {
      const rect = container.getBoundingClientRect();
      // If already within comfortable reading range, do not force scroll
      if (rect.top >= 20 && rect.top <= 250) {
        return;
      }
    }
  };

  const exactTop = SACRED_BRANDING.header[language];
  const exactBottom = SACRED_BRANDING.footer[language];

  // Current Granth Object (resolved from lazy-loaded state or lightweight catalog)
  const currentGranth = useMemo(() => {
    return (
      loadedGranthsMap[selectedGranthSlug] ||
      MASTER_GRANTH_CATALOG.find((g) => g.slug === selectedGranthSlug) ||
      MASTER_GRANTH_CATALOG[0]
    );
  }, [loadedGranthsMap, selectedGranthSlug]);

  // Dynamically load selected Granth bundle only when opened
  useEffect(() => {
    if (!selectedGranthSlug) return;
    let cancelled = false;

    const existing = loadedGranthsMap[selectedGranthSlug];
    const needsGranthLoad = !existing || existing.chapters.length === 0;

    if (needsGranthLoad) {
      setIsGranthLoading(true);
    }

    loadMasterGranth(selectedGranthSlug)
      .then((loaded) => {
        if (cancelled) return;
        setLoadedGranthsMap((prev) => ({
          ...prev,
          [selectedGranthSlug]: loaded,
        }));
      })
      .catch((err) => {
        console.error('Error lazy loading granth:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsGranthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGranthSlug, adminSlotsVersion]);

  // Dynamically load specific chapter verses (essential for Sakhi Sangrah's 37 lazy Angs)
  useEffect(() => {
    if (!selectedGranthSlug || !selectedChapterId) return;
    const granth = loadedGranthsMap[selectedGranthSlug];
    const ch = granth?.chapters.find((c) => c.id === selectedChapterId);
    if (ch && ch.verses && ch.verses.length > 0) return;

    let cancelled = false;
    setIsChapterLoading(true);

    loadMasterGranthChapter(selectedGranthSlug, selectedChapterId)
      .then((loadedChapter) => {
        if (cancelled || !loadedChapter) return;
        setLoadedGranthsMap((prev) => {
          const target = prev[selectedGranthSlug];
          if (!target) return prev;
          return {
            ...prev,
            [selectedGranthSlug]: {
              ...target,
              chapters: target.chapters.map((c) => (c.id === loadedChapter.id ? loadedChapter : c)),
            },
          };
        });
      })
      .catch((err) => {
        console.error('Error lazy loading granth chapter:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsChapterLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGranthSlug, selectedChapterId]);

  // All Chapters (Bijak now preserves its canonical 11 sections directly without legacy filtering)
  const filteredChapters = useMemo(() => {
    return currentGranth.chapters;
  }, [currentGranth.chapters]);

  // Current Chapter Object
  const currentChapter = useMemo(() => {
    if (selectedChapterId) {
      const found = currentGranth.chapters.find((c) => c.id === selectedChapterId);
      if (found) return found;
    }
    return filteredChapters[0] || currentGranth.chapters[0] || null;
  }, [currentGranth, selectedChapterId, filteredChapters]);

  // Restore saved chapter and scroll position when granth changes or finishes loading
  useEffect(() => {
    if (selectedGranthSlug && currentGranth.chapters.length > 0) {
      const alreadyValid = selectedChapterId && currentGranth.chapters.some(c => c.id === selectedChapterId);
      if (alreadyValid) return;

      const saved = backgroundSync.getBookProgress(selectedGranthSlug);
      if (saved && saved.chapterId && currentGranth.chapters.some(c => c.id === saved.chapterId)) {
        setSelectedChapterId(saved.chapterId);
        setActiveVerseIndex(saved.verseIndex || 0);
        if (saved.scrollY > 0) {
          setTimeout(() => {
            window.scrollTo({ top: saved.scrollY, behavior: 'smooth' });
          }, 200);
        }
      } else {
        setSelectedChapterId(currentGranth.chapters[0].id);
        setActiveVerseIndex(0);
      }
      setActiveCategoryFilter('all');
    }
  }, [selectedGranthSlug, currentGranth.chapters.length]);

  useEffect(() => {
    setSelectedChapterId('');
    setCurrentPage(1);
  }, [selectedGranthSlug]);

  useEffect(() => {
    setActiveVerseIndex(0);
    setCurrentPage(1);
  }, [selectedChapterId]);

  // Save book scroll position & sync global reading progress (0-100% clamped)
  useEffect(() => {
    if (!selectedGranthSlug || selectedGranthSlug === 'nitnem-gutka' || !currentChapter) return;
    const handleScrollAndSave = () => {
      const totalVerses = Math.max(1, currentChapter.verses?.length || 1);
      const effectiveVerseIdx = Math.max(activeVerseIndex, (currentPage - 1) * VERSES_PER_PAGE);
      const progressPercent = Math.min(100, Math.max(0, Math.round(((effectiveVerseIdx + 1) / totalVerses) * 100)));
      backgroundSync.saveBookProgress(selectedGranthSlug, {
        chapterId: currentChapter.id,
        verseIndex: effectiveVerseIdx,
        scrollY: window.scrollY,
        progressPercent,
      });
      try {
        const chapIdx = Math.max(0, currentGranth.chapters.findIndex((c) => c.id === currentChapter.id));
        const totalChaps = Math.max(1, currentGranth.chapters.length);
        const granthLabel = currentGranth.shortTitle[language] || currentGranth.shortTitle.hi;
        const chLabel = currentChapter.title[language] || currentChapter.title.hi;
        const fullLabel =
          language === 'pb'
            ? `${granthLabel} — ਅਧਿਆਇ ${chapIdx + 1}/${totalChaps}: ${chLabel}`
            : language === 'en'
            ? `${granthLabel} — Ch ${chapIdx + 1}/${totalChaps}: ${chLabel}`
            : `${granthLabel} — अध्याय ${chapIdx + 1}/${totalChaps}: ${chLabel}`;
        const sampleVerse = currentChapter.verses?.[effectiveVerseIdx] || currentChapter.verses?.[0];
        const sampleLines = sampleVerse?.lines?.[language] || sampleVerse?.lines?.hi || [];
        localStorage.setItem('sahebworld_current_reading_title', fullLabel);
        localStorage.setItem('sahebworld_current_reading_text', sampleLines.join(' ').slice(0, 140));
        localStorage.setItem('sahebworld_current_reading_progress', String(progressPercent));
        window.dispatchEvent(new CustomEvent('sahebworld_current_reading_updated'));
      } catch {}
    };

    handleScrollAndSave();
    window.addEventListener('scroll', handleScrollAndSave, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollAndSave);
  }, [selectedGranthSlug, currentGranth, currentChapter, activeVerseIndex, currentPage, language]);

  // Automatically record accessed Sakhi / Granth segment in reading history (max 10)
  useEffect(() => {
    if (!currentGranth || !currentChapter) return;

    const newItem: ReadingHistoryItem = {
      id: `${currentGranth.slug}_${currentChapter.id}`,
      granthSlug: currentGranth.slug,
      granthTitle: currentGranth.title,
      chapterId: currentChapter.id,
      chapterTitle: currentChapter.title,
      accessedAt: Date.now(),
    };

    setReadingHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== newItem.id);
      const updated = [newItem, ...filtered].slice(0, 10);
      try {
        localStorage.setItem('sahebworld_reading_history', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  }, [currentGranth, currentChapter]);

  // Handle Background Dhun
  const handleSelectDhun = (sound: DhunSoundType | 'off') => {
    setBgDhun(sound);
    if (sound === 'off') {
      ambientReaderAudio.stop();
    } else {
      ambientReaderAudio.start(sound);
      ambientReaderAudio.setSoundType(sound);
    }
  };

  useEffect(() => {
    return () => {
      ambientReaderAudio.stop();
      speechReciter.stop();
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, []);

  // Filtered Verses by Search
  const filteredVerses = useMemo(() => {
    if (!currentChapter) return [];
    if (!searchQuery.trim()) return currentChapter.verses;

    const q = searchQuery.toLowerCase();
    return currentChapter.verses.filter((v) => {
      const textMatches = v.lines[language]?.some((l) => l.toLowerCase().includes(q)) ||
        v.lines.hi?.some((l) => l.toLowerCase().includes(q));
      const bhavarthMatches = v.bhavarth ? (v.bhavarth[language]?.toLowerCase().includes(q) ||
        v.bhavarth.hi?.toLowerCase().includes(q)) : false;
      return textMatches || bhavarthMatches;
    });
  }, [currentChapter, searchQuery, language]);

  // Fallback direct chapter body lines when `verses` array is absent/empty
  const rawChapterBodyLines = useMemo(() => {
    if (!currentChapter) return [];
    const bodyObj =
      currentChapter.body && typeof currentChapter.body === 'object'
        ? (currentChapter.body as { hi?: string; pb?: string; en?: string })
        : null;
    const rawCandidate =
      (bodyObj
        ? bodyObj[language] || bodyObj.hi || bodyObj.pb || bodyObj.en || ''
        : typeof currentChapter.body === 'string'
        ? currentChapter.body
        : '') ||
      currentChapter.bodyHi ||
      currentChapter.moolVani ||
      currentChapter.content ||
      '';
    return rawCandidate
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(
        (l) =>
          Boolean(l) &&
          !l.includes('पावन वचनों का अमृत सुमिरन') &&
          !l.includes('ਪਾਵਨ ਬਚਨਾਂ ਦਾ ਅੰਮ੍ਰਿਤ ਸਿਮਰਨ') &&
          !l.toLowerCase().includes('sacred contemplation of satguru kabir saheb')
      );
  }, [currentChapter, language]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredVerses.length / VERSES_PER_PAGE));

  const paginatedVerses = useMemo(() => {
    const start = (currentPage - 1) * VERSES_PER_PAGE;
    return filteredVerses.slice(start, start + VERSES_PER_PAGE);
  }, [filteredVerses, currentPage]);

  const handleGranthPageChange = (page: number) => {
    sacredHaptics.lightTap();
    setCurrentPage(page);
    scrollActiveReaderToTop(null, 'smooth');
  };

  // Calculate words in current chapter/Sakhi segment
  const totalWordsInCurrentChapter = useMemo(() => {
    if (!currentChapter || !currentChapter.verses) return 0;
    return currentChapter.verses.reduce((acc, v) => {
      const lines = v.lines[language] || v.lines.hi || [];
      const verseText = lines.join(' ');
      const bhavText = v.bhavarth ? (v.bhavarth[language] || v.bhavarth.hi || '') : '';
      const wCount = (verseText + ' ' + bhavText).trim().split(/\s+/).filter(Boolean).length;
      return acc + wCount;
    }, 0);
  }, [currentChapter, language]);

  // Remaining verses & words for Reading Time Remaining
  const remainingVersesCount = useMemo(() => {
    if (!filteredVerses || filteredVerses.length === 0) return 0;
    return Math.max(0, filteredVerses.length - activeVerseIndex);
  }, [filteredVerses, activeVerseIndex]);

  const estimatedReadingMinsRemaining = useMemo(() => {
    if (filteredVerses.length === 0 || totalWordsInCurrentChapter === 0) return 1;
    const avgWordsPerVerse = totalWordsInCurrentChapter / filteredVerses.length;
    const remainingWords = Math.round(remainingVersesCount * avgWordsPerVerse);
    const mins = Math.ceil(remainingWords / readingWpm);
    return Math.max(1, mins);
  }, [totalWordsInCurrentChapter, filteredVerses.length, remainingVersesCount, readingWpm]);

  const chapterReadingProgressPercent = useMemo(() => {
    if (!filteredVerses || filteredVerses.length === 0) return 0;
    return Math.round(((activeVerseIndex + 1) / filteredVerses.length) * 100);
  }, [filteredVerses.length, activeVerseIndex]);

  const totalGranthHighlightsCount = useMemo(() => {
    return Object.keys(userHighlights).filter((k) => k.startsWith(`${selectedGranthSlug}:`)).length;
  }, [userHighlights, selectedGranthSlug]);

  const handleToggleFullRecitation = () => {
    sacredHaptics.lightTap();
    if (isSpeaking || isFullRecitationActive) {
      speechReciter.stop();
      setIsSpeaking(false);
      setSpeakingVerseId(null);
      setIsFullRecitationActive(false);
    } else {
      if (!currentChapter || !filteredVerses || filteredVerses.length === 0) return;
      setIsFullRecitationActive(true);
      const currentVerse = filteredVerses[activeVerseIndex] || filteredVerses[0];
      handleSpeakVerse(currentVerse);
    }
  };

  // Global Mode #7 Chapter & Page Navigator registration
  const granthNavStateRef = useRef({
    currentGranth,
    currentChapter,
    currentPage,
    totalPages,
    isPageFlipMode,
    versesLength: filteredVerses.length,
    isLoading: isGranthLoading || isChapterLoading,
    handleNextChapter: () => {},
  });

  useEffect(() => {
    if (!selectedGranthSlug || selectedGranthSlug === 'nitnem-gutka' || !currentChapter) {
      return registerChapterNavigator(null);
    }
    return registerChapterNavigator({
      hasNextChapter: () => {
        const s = granthNavStateRef.current;
        if (!s.isPageFlipMode && s.currentPage < s.totalPages) return true;
        if (!s.currentChapter) return false;
        const idx = s.currentGranth.chapters.findIndex((c) => c.id === s.currentChapter!.id);
        return idx >= 0 && idx < s.currentGranth.chapters.length - 1;
      },
      goToNextChapter: () => {
        const s = granthNavStateRef.current;
        if (!s.isPageFlipMode && s.currentPage < s.totalPages) {
          setCurrentPage((p) => p + 1);
          setActiveVerseIndex(0);
          scrollActiveReaderToTop(null, 'instant');
          return;
        }
        s.handleNextChapter();
      },
      isPageFlipActive: () => granthNavStateRef.current.isPageFlipMode,
      onPageFlipNext: () => {
        let didAdvance = false;
        setPageFlipIndex((prev) => {
          if (prev < granthNavStateRef.current.versesLength - 1) {
            didAdvance = true;
            return prev + 1;
          }
          return prev;
        });
        return didAdvance;
      },
      isContentLoading: () => granthNavStateRef.current.isLoading,
    });
  }, [selectedGranthSlug, currentChapter?.id, isPageFlipMode, filteredVerses.length, currentPage, totalPages, registerChapterNavigator]);

  // Synchronize global Reading Suite mode changes cleanly into Granth readers
  useEffect(() => {
    const handleFramework = (e: Event) => {
      const fw = (e as CustomEvent).detail?.framework;
      if (fw === 'flip') {
        setIsPageFlipMode(true);
        setIsParallelView(false);
        setIsInterlinearView(false);
        setZenMode(false);
      } else if (fw === 'parallel') {
        setIsParallelView(true);
        setIsPageFlipMode(false);
        setIsInterlinearView(false);
        setZenMode(false);
      } else if (fw === 'scroll') {
        setIsPageFlipMode(false);
        setIsParallelView(false);
        setIsInterlinearView(false);
        setZenMode(false);
        setIsLarivaarMode(false);
      }
    };

    const handleToggleZen = (e: Event) => {
      const active = (e as CustomEvent).detail?.active;
      setZenMode((prev) => (typeof active === 'boolean' ? active : !prev));
    };

    const handleToggleLarivaar = (e: Event) => {
      const active = (e as CustomEvent).detail?.active;
      setIsLarivaarMode((prev) => (typeof active === 'boolean' ? active : !prev));
    };

    const handleToggleVisraam = (e: Event) => {
      const active = (e as CustomEvent).detail?.active;
      setIsVisraamHighlightEnabled((prev) => (typeof active === 'boolean' ? active : !prev));
    };

    const handleAutoScrollToggle = () => {
      // Handled globally by ThemeContext + GlobalMode7Controller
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
        changeReaderTheme(thm);
      }
    };

    window.addEventListener('sahebworld_framework_changed', handleFramework as EventListener);
    window.addEventListener('sahebworld_toggle_zen_mode', handleToggleZen as EventListener);
    window.addEventListener('sahebworld_toggle_larivaar_mode', handleToggleLarivaar as EventListener);
    window.addEventListener('sahebworld_toggle_visraam_mode', handleToggleVisraam as EventListener);
    window.addEventListener('sahebworld_autoscroll_toggled', handleAutoScrollToggle as EventListener);
    window.addEventListener('sahebworld_autoscroll_speed_changed', handleAutoScrollSpeed as EventListener);
    window.addEventListener('sahebworld_reader_theme_changed', handleTheme as EventListener);

    return () => {
      window.removeEventListener('sahebworld_framework_changed', handleFramework as EventListener);
      window.removeEventListener('sahebworld_toggle_zen_mode', handleToggleZen as EventListener);
      window.removeEventListener('sahebworld_toggle_larivaar_mode', handleToggleLarivaar as EventListener);
      window.removeEventListener('sahebworld_toggle_visraam_mode', handleToggleVisraam as EventListener);
      window.removeEventListener('sahebworld_autoscroll_toggled', handleAutoScrollToggle as EventListener);
      window.removeEventListener('sahebworld_autoscroll_speed_changed', handleAutoScrollSpeed as EventListener);
      window.removeEventListener('sahebworld_reader_theme_changed', handleTheme as EventListener);
    };
  }, []);

  // Keyboard navigation for page flip
  useEffect(() => {
    if (!isPageFlipMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setPageFlipIndex((prev) => Math.min(filteredVerses.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setPageFlipIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPageFlipMode, filteredVerses.length]);

  // Font Size Classes
  const getFontSizeStyle = () => {
    const lhClass = getLineHeightClass(lineHeight);
    switch (fontSize) {
      case 'small': return { verse: `text-lg sm:text-xl font-medium sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-sm sm:text-base sacred-meaning-typography ${lhClass}` };
      case 'normal': return { verse: `text-xl sm:text-2xl font-semibold sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-base sm:text-lg sacred-meaning-typography ${lhClass}` };
      case 'medium': return { verse: `text-2xl sm:text-3xl font-bold sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-lg sm:text-xl sacred-meaning-typography ${lhClass}` };
      case 'large': return { verse: `text-[1.65rem] sm:text-4xl font-extrabold sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-xl sm:text-2xl sacred-meaning-typography ${lhClass}` };
      case 'xlarge': return { verse: `text-3xl sm:text-5xl font-black sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-2xl sm:text-3xl sacred-meaning-typography ${lhClass}` };
      case 'xl': return { verse: `text-2xl xs:text-3xl sm:text-5xl md:text-6xl font-black sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-xl xs:text-2xl sm:text-4xl font-black sacred-meaning-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words` };
      case 'elderly': return { verse: `text-2xl xs:text-3xl sm:text-5xl md:text-6xl font-black sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-xl xs:text-2xl sm:text-4xl font-black sacred-meaning-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words` };
      default: return { verse: `text-xl sm:text-2xl font-semibold sacred-verse-typography ${lhClass} [word-break:keep-all] [overflow-wrap:break-word] break-words`, text: `text-base sm:text-lg sacred-meaning-typography ${lhClass}` };
    }
  };

  // Reader Theme Classes
  const getThemeStyles = () => {
    const hasWp = !!globalWallpaper;
    switch (readerTheme) {
      case 'deep_sepia':
        return {
          bg: hasWp ? 'transparent' : '#120D0A',
          card: hasWp ? 'rgba(29, 21, 16, 0.78)' : '#1D1510',
          border: 'rgba(253, 230, 138, 0.28)',
          text: '#FFFDF7',
          accent: '#FDE68A',
          highlight: hasWp ? 'rgba(46, 34, 25, 0.85)' : '#2E2219',
          badgeBg: hasWp ? 'rgba(46, 34, 25, 0.85)' : '#2E2219',
        };
      case 'midnight':
        return {
          bg: hasWp ? 'transparent' : '#060B14',
          card: hasWp ? 'rgba(13, 21, 39, 0.78)' : '#0D1527',
          border: 'rgba(253, 230, 138, 0.28)',
          text: '#FFFDF7',
          accent: '#FDE68A',
          highlight: hasWp ? 'rgba(22, 35, 59, 0.85)' : '#16233B',
          badgeBg: hasWp ? 'rgba(30, 45, 74, 0.85)' : '#1E2D4A',
        };
      case 'pothi':
        return {
          bg: hasWp ? 'transparent' : '#fbf4df',
          card: hasWp ? 'rgba(255, 253, 244, 0.86)' : '#fffdf4',
          border: '#e4cf99',
          text: '#42280d',
          accent: '#9a4208',
          highlight: hasWp ? 'rgba(250, 237, 208, 0.85)' : '#faedd0',
          badgeBg: hasWp ? 'rgba(240, 223, 178, 0.85)' : '#f0dfb2',
        };
      case 'comfort':
        return {
          bg: hasWp ? 'transparent' : '#F2EBDC',
          card: hasWp ? 'rgba(250, 244, 230, 0.86)' : '#FAF4E6',
          border: '#D9CDB8',
          text: '#2C241E',
          accent: '#8C3D28',
          highlight: hasWp ? 'rgba(235, 220, 200, 0.85)' : '#EBDCC8',
          badgeBg: hasWp ? 'rgba(224, 212, 192, 0.85)' : '#E0D4C0',
        };
      case 'black':
        return {
          bg: hasWp ? 'transparent' : '#0A0806',
          card: hasWp ? 'rgba(22, 18, 14, 0.78)' : '#16120E',
          border: 'rgba(253, 230, 138, 0.28)',
          text: '#FFFDF7',
          accent: '#FDE68A',
          highlight: hasWp ? 'rgba(38, 31, 24, 0.85)' : '#261F18',
          badgeBg: hasWp ? 'rgba(38, 31, 24, 0.85)' : '#261F18',
        };
      case 'netra':
        return {
          bg: hasWp ? 'transparent' : '#f0f5f1',
          card: hasWp ? 'rgba(255, 255, 255, 0.86)' : '#ffffff',
          border: '#cde0d2',
          text: '#1b3b27',
          accent: '#15803d',
          highlight: hasWp ? 'rgba(227, 238, 230, 0.85)' : '#e3eee6',
          badgeBg: hasWp ? 'rgba(216, 232, 220, 0.85)' : '#d8e8dc',
        };
      default: // mool
        return {
          bg: hasWp ? 'transparent' : theme.cardBg,
          card: theme.cardBg,
          border: theme.cardBorder,
          text: theme.textPrimary,
          accent: theme.accentGold,
          highlight: theme.stepActiveBg,
          badgeBg: theme.stepActiveBg,
        };
    }
  };

  const themeStyle = getThemeStyles();
  const fontStyle = getFontSizeStyle();

  // Recitation
  const handleSpeakVerse = (verse: GranthVerse) => {
    if (speakingVerseId === verse.id) {
      speechReciter.stop();
      setSpeakingVerseId(null);
      setSpeakingDialogueKey(null);
      setIsSpeaking(false);
    } else {
      setSpeakingVerseId(verse.id);
      setSpeakingDialogueKey(null);
      setIsSpeaking(true);
      let textToSpeak = verse.lines[language]?.join(' ') || verse.lines.hi?.join(' ');
      if (verse.dialogues && verse.dialogues.length > 0) {
        const parts: string[] = [];
        if (verse.prasangPrishthabhumi) {
          parts.push(verse.prasangPrishthabhumi[language] || verse.prasangPrishthabhumi.hi);
        }
        verse.dialogues.forEach((d) => {
          parts.push(d.speaker[language] || d.speaker.hi);
          parts.push(d.text[language] || d.text.hi);
          if (d.embeddedVerse) {
            const evLines = d.embeddedVerse[language] || d.embeddedVerse.hi || [];
            if (evLines.length > 0) parts.push(evLines.join(' '));
          }
        });
        if (verse.saralBhavarth || verse.bhavarth) {
          const bh = verse.saralBhavarth || verse.bhavarth;
          parts.push((bh?.[language] || bh?.hi) || '');
        }
        textToSpeak = parts.filter(Boolean).join('. ');
      }
      speechReciter.speak(
        textToSpeak,
        language,
        () => {
          setSpeakingVerseId(null);
          setIsSpeaking(false);
        },
        () => {
          setSpeakingVerseId(null);
          setIsSpeaking(false);
        }
      );
    }
  };

  const handleSpeakDialogueTurn = (turnKey: string, speechText: string) => {
    sacredHaptics.lightTap();
    if (speakingDialogueKey === turnKey) {
      speechReciter.stop();
      setSpeakingDialogueKey(null);
      setIsSpeaking(false);
      return;
    }
    setSpeakingVerseId(null);
    setSpeakingDialogueKey(turnKey);
    setIsSpeaking(true);
    speechReciter.speak(
      speechText,
      language,
      () => {
        setSpeakingDialogueKey(null);
        setIsSpeaking(false);
      },
      () => {
        setSpeakingDialogueKey(null);
        setIsSpeaking(false);
      }
    );
  };

  const handleToggleKabirSagarSankalp = (sankalpKey: string) => {
    sacredHaptics.lightTap();
    const nextState = !kabirSagarSankalps[sankalpKey];
    const updated = { ...kabirSagarSankalps, [sankalpKey]: nextState };
    setKabirSagarSankalps(updated);
    try {
      localStorage.setItem('sahebworld_kabir_sagar_sankalps', JSON.stringify(updated));
      if (nextState) {
        const todayKey = getTodayDateKey();
        const storageKey = `sahebworld_sadhana_progress_${todayKey}`;
        const raw = localStorage.getItem(storageKey);
        const currentProgress = raw
          ? JSON.parse(raw)
          : { sakhisDone: 0, dhyanMinutesDone: 0, mantraDone: 0, nitnemDone: false };
        currentProgress.sakhisDone = (currentProgress.sakhisDone || 0) + 1;
        localStorage.setItem(storageKey, JSON.stringify(currentProgress));
        window.dispatchEvent(
          new CustomEvent(SADHANA_GOAL_EVENT, {
            detail: { sakhisDone: currentProgress.sakhisDone, kabirSagarSankalpKey: sankalpKey },
          })
        );
      }
    } catch {}
  };

  const renderInteractiveUlatbaasiPanel = (verse: GranthVerse) => {
    const vKey = String(verse.id);
    const isRevealed = Boolean(revealedUlatbaasiIds[vKey]);
    const analysis = generateUniqueUlatvasiAnalysis({
      id: verse.id,
      title: currentChapter?.title[language] || '',
      verse: verse.lines[language]?.[0] || verse.lines.hi?.[0] || '',
      literalParadox: verse.bhavarth?.[language] || verse.bhavarth?.hi || '',
      language,
    });
    const shabdarthList = verse.shabdarth?.[language] || verse.shabdarth?.hi || [];

    return (
      <div className="mt-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3 text-xs sm:text-sm font-serif">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5 border-amber-500/20">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-bold text-amber-800 dark:text-amber-200 tracking-wide text-xs">
              {isRevealed
                ? language === 'pb'
                  ? '🔮 ਉਲਟਬਾਂਸੀ ਰਹੱਸ: ਅਧਿਆਤਮਕ ਕੁੰਜੀ'
                  : language === 'en'
                  ? '🔮 Ulatbaasi Inner Key & Symbol Decoder'
                  : '🔮 उलटबांसी रहस्य: आध्यात्मिक कुंजी एवं प्रतीक विमर्श'
                : language === 'pb'
                ? '🧩 ਪਹਿਲਾਂ ਬੁਝਾਰਤ ਵਿਚਾਰੋ, ਫਿਰ ਰਹੱਸ ਖੋਲ੍ਹੋ'
                : language === 'en'
                ? '🧩 First Ponder the Paradox, Then Reveal the Inner Key'
                : '🧩 पहले पहेली विचारें, फिर अंतर्मुखी रहस्य खोलें'}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleUlatbaasiReveal(verse.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs ${
              isRevealed
                ? 'bg-black/10 dark:bg-white/10 text-amber-900 dark:text-amber-100 hover:bg-black/15'
                : 'bg-[#8B2500] text-white hover:opacity-95 active:scale-95'
            }`}
          >
            {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>
              {isRevealed
                ? language === 'pb'
                  ? 'ਰਹੱਸ ਲੁਕਾਓ'
                  : language === 'en'
                  ? 'Hide Inner Key'
                  : 'पहेली मोड़ें'
                : language === 'pb'
                ? 'ਰਹੱਸ ਖੋਲ੍ਹੋ (Reveal Key)'
                : language === 'en'
                ? 'Reveal Inner Key'
                : 'रहस्य खोलें (Reveal Key)'}
            </span>
          </button>
        </div>

        {!isRevealed ? (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1.5">
            <span className="font-bold text-rose-700 dark:text-rose-300 text-[0.6875rem] block">
              {language === 'pb'
                ? '👁️ ਬਾਹਰੀ ਉਲਟਾ ਦ੍ਰਿਸ਼ (ਚਿੰਤਨ ਸੰਕੇਤ):'
                : language === 'en'
                ? '👁️ Outer Paradox Clue (Contemplate First):'
                : '👁️ बाह्य उल्टा दृश्य (पहले चिंतन करें):'}
            </span>
            <p className="leading-relaxed opacity-90 text-xs">{analysis.outerParadoxDeconstruction}</p>
          </div>
        ) : (
          <div className="space-y-3 animate-fadeIn">
            <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-center">
              <span className="text-[0.625rem] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 block mb-1">
                ⚡ {language === 'pb' ? 'ਮੁੱਖ ਅਧਿਆਤਮਕ ਸੂਤਰ' : language === 'en' ? 'Core Reversal Formula' : 'मुख्य आध्यात्मिक सूत्र'}
              </span>
              <strong className="text-xs sm:text-sm font-black text-amber-900 dark:text-amber-100">
                {analysis.mysticalReversalFormula}
              </strong>
            </div>

            {shabdarthList.length > 0 && (
              <div className="p-3 rounded-xl bg-white/60 dark:bg-black/25 border border-amber-500/25 space-y-1.5">
                <span className="text-[0.6875rem] font-bold text-amber-800 dark:text-amber-300 block">
                  🗝️ {language === 'pb' ? 'ਪ੍ਰਤੀਕ ਅਰਥ-ਕੋਸ਼:' : language === 'en' ? 'Symbolic Word Decoder:' : 'प्रतीकात्मक शब्दार्थ कुंजी:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {shabdarthList.map((sh, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px]"
                    >
                      <strong className="text-amber-900 dark:text-amber-200">
                        {language === 'pb' ? ((sh as any).wordPb || sh.word) : language === 'en' ? ((sh as any).wordEn || sh.word) : sh.word}:
                      </strong>{' '}
                      {sh.meaning}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1">
                <span className="font-bold text-rose-700 dark:text-rose-300 text-[0.6875rem] block">
                  {language === 'pb' ? '1. ਬਾਹਰੀ ਉਲਟਾ ਦ੍ਰਿਸ਼' : language === 'en' ? '1. Outer Paradox' : '१. बाह्य उल्टा दृश्य'}
                </span>
                <p className="leading-relaxed opacity-90 text-xs">{analysis.outerParadoxDeconstruction}</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                <span className="font-bold text-emerald-700 dark:text-emerald-300 text-[0.6875rem] block">
                  {language === 'pb' ? '2. ਅੰਤਰਮੁਖੀ ਰਹੱਸ' : language === 'en' ? '2. Esoteric Reversal' : '२. अंतर्मुखी आध्यात्मिक रहस्य'}
                </span>
                <p className="leading-relaxed opacity-90 text-xs">{analysis.esotericReversalAnalysis}</p>
              </div>
            </div>

            {verse.bhavarth && (verse.bhavarth[language] || verse.bhavarth.hi) && (
              <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-1">
                <div className="flex items-center gap-1.5 text-purple-800 dark:text-purple-300 font-bold text-xs">
                  <Crown className="w-3.5 h-3.5" />
                  <span>{language === 'pb' ? '🔮 ਗੂੜ੍ਹ ਭਾਵਾਰਥ (Inner Meaning):' : language === 'en' ? '🔮 Deep Spiritual Meaning:' : '🔮 गहन दार्शनिक एवं आंतरिक अर्थ:'}</span>
                </div>
                <p className="leading-relaxed opacity-95 text-xs sm:text-sm font-serif" style={{ color: themeStyle.text }}>
                  {verse.bhavarth[language] || verse.bhavarth.hi}
                </p>
              </div>
            )}

            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-1">
              <span className="font-bold text-blue-700 dark:text-blue-300 text-[0.6875rem] block">
                🧭 {language === 'pb' ? 'ਸਾਧਕ ਲਈ ਮਾਰਗਦਰਸ਼ਨ' : language === 'en' ? 'Practical Sadhana Guidance' : 'साधक हेतु व्यावहारिक मार्गदर्शन'}
              </span>
              <p className="leading-relaxed opacity-90 text-xs">{analysis.practicalSadhanaGuidance}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleTriggerChapterCompletion = () => {
    sacredHaptics.lightTap();
    setShowCompletionModal(true);
    try {
      confetti({ particleCount: 75, spread: 90, origin: { y: 0.6 } });
    } catch {}
  };

  const renderKabirSagarSamvad = (
    verse: GranthVerse,
    options: { columnMode?: 'full' | 'left' | 'right' } = {}
  ) => {
    const mode = options.columnMode || 'full';
    const showDialoguePart = mode === 'full' || mode === 'left';
    const showCommentaryPart = mode === 'full' || mode === 'right';
    const sankalpKey = `${currentChapter?.id || 'ks'}:${verse.id}`;
    const isSankalpChecked = Boolean(kabirSagarSankalps[sankalpKey]);
    const isFullSamvadPlaying = speakingVerseId === verse.id;

    return (
      <div className="space-y-4 text-left">
        {showDialoguePart && (
          <>
            {/* Continuous Samvad Listen Control */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#8B2500]/10 text-[#8B2500] dark:bg-amber-500/20 dark:text-amber-200 text-xs font-serif font-bold border border-[#8B2500]/20">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>
                  {language === 'pb'
                    ? 'ਸਤਿਸੰਗ ਸੰਵਾਦ (ਜਿਗਿਆਸਾ ਅਤੇ ਸਮਾਧਾਨ)'
                    : language === 'en'
                    ? 'Satsang Samvad (Sacred Dialogue)'
                    : 'सत्संग संवाद (जिज्ञासा एवं समाधान)'}
                </span>
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSpeakVerse(verse);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  isFullSamvadPlaying
                    ? 'bg-[#8B2500] text-white border-[#8B2500] animate-pulse'
                    : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-950 dark:text-amber-100 border-amber-500/40'
                }`}
              >
                {isFullSamvadPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>
                  {isFullSamvadPlaying
                    ? (language === 'pb' ? 'ਸੰਵਾਦ ਰੋਕੋ' : language === 'en' ? 'Stop Audio' : 'संवाद रोकें')
                    : (language === 'pb' ? 'ਸੰਵਾਦ ਸੁਣੋ' : language === 'en' ? 'Listen Samvad' : 'संवाद सुनें')}
                </span>
              </button>
            </div>

            {/* 1. प्रसंग पृष्ठभूमि (Context Note) */}
            {verse.prasangPrishthabhumi && (verse.prasangPrishthabhumi[language] || verse.prasangPrishthabhumi.hi) && (
              <div
                style={{ borderColor: themeStyle.border }}
                className="p-3.5 rounded-2xl border bg-[#FBF4E4]/90 dark:bg-amber-950/30 space-y-1"
              >
                <span className="text-[0.6875rem] font-black uppercase tracking-wider text-[#8B2500] dark:text-amber-300 font-serif block">
                  🪷 {language === 'pb' ? 'ਪ੍ਰਸੰਗ ਪਿਛੋਕੜ (Context)' : language === 'en' ? 'Context Background' : 'प्रसंग पृष्ठभूमि'}
                </span>
                <p
                  style={{ color: themeStyle.text }}
                  className={`text-xs sm:text-sm leading-relaxed ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} opacity-95`}
                >
                  {verse.prasangPrishthabhumi[language] || verse.prasangPrishthabhumi.hi}
                </p>
              </div>
            )}

            {/* 2. Turn-by-Turn Dialogue Cards */}
            {verse.dialogues && verse.dialogues.length > 0 && (
              <div className="space-y-3">
                {verse.dialogues.map((dlg, dIdx) => {
                  const isSatguru =
                    dlg.role === 'satguru' ||
                    (dlg.speaker?.hi || '').includes('कबीर साहेब') ||
                    (dlg.speaker?.en || '').toLowerCase().includes('kabir');
                  const turnKey = `${verse.id}-turn-${dIdx}`;
                  const isTurnSpeaking = speakingDialogueKey === turnKey;
                  const dlgSpeaker = dlg.speaker[language] || dlg.speaker.hi;
                  const dlgText = dlg.text[language] || dlg.text.hi;
                  const embeddedLines = dlg.embeddedVerse
                    ? dlg.embeddedVerse[language] || dlg.embeddedVerse.hi || []
                    : [];
                  const turnSpeechPayload = [dlgSpeaker, dlgText, ...embeddedLines].filter(Boolean).join('. ');

                  return (
                    <div
                      key={turnKey}
                      className={`flex flex-col ${isSatguru ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`w-full sm:w-[92%] rounded-2xl border p-3.5 sm:p-4 shadow-xs space-y-2.5 ${
                          isSatguru
                            ? 'bg-[#FFF5D6] dark:bg-amber-900/35 border-amber-500/50'
                            : 'bg-[#FAF3E3] dark:bg-stone-800/80 border-stone-300/70 dark:border-stone-600/50'
                        }`}
                      >
                        {/* Turn Speaker Header + Per-Turn Audio */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[0.65rem] font-black font-serif ${
                                isSatguru
                                  ? 'bg-[#8B2500] text-white'
                                  : 'bg-amber-700/15 text-amber-950 dark:bg-amber-400/20 dark:text-amber-200 border border-amber-700/25'
                              }`}
                            >
                              {isSatguru
                                ? (language === 'pb' ? 'ਸਤਗੁਰੂ ਬਾਣੀ' : language === 'en' ? 'Satguru Vani' : 'सतगुरु वाणी')
                                : (language === 'pb' ? 'ਜਿਗਿਆਸਾ' : language === 'en' ? 'Jigyasa (Inquiry)' : 'जिज्ञासा')}
                            </span>
                            <span className="text-xs font-bold font-serif text-[#8B2500] dark:text-amber-200">
                              {dlgSpeaker}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSpeakDialogueTurn(turnKey, turnSpeechPayload);
                            }}
                            className={`p-1.5 rounded-lg border transition cursor-pointer ${
                              isTurnSpeaking
                                ? 'bg-[#8B2500] text-white border-[#8B2500] animate-pulse'
                                : 'bg-white/70 dark:bg-zinc-900/70 hover:bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-200'
                            }`}
                            title={language === 'pb' ? 'ਇਹ ਅੰਸ਼ ਸੁਣੋ' : language === 'en' ? 'Listen Turn' : 'यह संवाद सुनें'}
                          >
                            {isTurnSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        {/* Dialogue Spoken Prose */}
                        {dlgText && (
                          <p
                            style={{ color: isSatguru ? undefined : themeStyle.text }}
                            className={`text-xs sm:text-sm leading-relaxed ${
                              fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'
                            } ${isSatguru ? 'text-stone-900 dark:text-amber-50' : ''}`}
                          >
                            {dlgText}
                          </p>
                        )}

                        {/* Highlighted Embedded Verse / Doha */}
                        {embeddedLines.length > 0 && (
                          <div className="p-3.5 rounded-xl bg-white/85 dark:bg-zinc-950/70 border-2 border-amber-500/45 text-center space-y-1.5 shadow-inner">
                            {embeddedLines.map((evLine, evIdx) => (
                              <p
                                key={evIdx}
                                className={`${
                                  fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'
                                } font-black ${fontStyle.verse} text-[#8B2500] dark:text-amber-300 leading-relaxed`}
                              >
                                {renderInteractiveLine(evLine)}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {showCommentaryPart && isMeaningVisible(verse.id) && (
          <div className="space-y-3 pt-1">
            {/* 3. सरल भावार्थ */}
            {(verse.saralBhavarth || verse.bhavarth) && (
              <div
                style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
                className="p-3.5 rounded-2xl border space-y-1.5"
              >
                <span className="text-xs font-black font-serif text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {language === 'pb' ? 'ਸਰਲ ਭਾਵਾਰਥ (Meaning)' : language === 'en' ? 'Simple Essence (Saral Bhavarth)' : 'सरल भावार्थ'}
                  </span>
                </span>
                <p
                  style={{ color: themeStyle.text }}
                  className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} text-xs sm:text-sm leading-relaxed opacity-95`}
                >
                  {(verse.saralBhavarth?.[language] || verse.saralBhavarth?.hi) ||
                    (verse.bhavarth?.[language] || verse.bhavarth?.hi)}
                </p>
              </div>
            )}

            {/* 4. गूढ़ रहस्य एवं दृष्टांत */}
            {verse.deepInsight && (verse.deepInsight[language] || verse.deepInsight.hi) && (
              <div className="p-3.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 space-y-1.5">
                <span className="text-xs font-black font-serif text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {language === 'pb'
                      ? 'ਗੂੜ੍ਹ ਰਹੱਸ ਅਤੇ ਦ੍ਰਿਸ਼ਟਾਂਤ'
                      : language === 'en'
                      ? 'Deep Spiritual Insight & Example'
                      : 'गूढ़ रहस्य एवं दृष्टांत'}
                  </span>
                </span>
                <p
                  style={{ color: themeStyle.text }}
                  className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} text-xs sm:text-sm leading-relaxed opacity-95`}
                >
                  {verse.deepInsight[language] || verse.deepInsight.hi}
                </p>
              </div>
            )}

            {/* 5. आज का जीवन सूत्र और अनुशासन + Interactive DailySadhanaGoal Checkbox */}
            {verse.dailyDiscipline && (verse.dailyDiscipline.actionStep[language] || verse.dailyDiscipline.actionStep.hi) && (
              <div className="p-3.5 rounded-2xl border-2 border-emerald-600/35 bg-emerald-500/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black font-serif text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {language === 'pb'
                        ? 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ ਅਤੇ ਅਨੁਸ਼ਾਸਨ'
                        : language === 'en'
                        ? 'Daily Life Principle & Discipline'
                        : 'आज का जीवन सूत्र और अनुशासन'}
                    </span>
                  </span>
                </div>
                <p
                  style={{ color: themeStyle.text }}
                  className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} text-xs sm:text-sm leading-relaxed`}
                >
                  {verse.dailyDiscipline.actionStep[language] || verse.dailyDiscipline.actionStep.hi}
                </p>
                <label
                  onClick={(e) => e.stopPropagation()}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                    isSankalpChecked
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white/80 dark:bg-zinc-900/80 border-emerald-600/35 hover:bg-emerald-500/15'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSankalpChecked}
                    onChange={() => handleToggleKabirSagarSankalp(sankalpKey)}
                    className="w-4 h-4 accent-emerald-700 cursor-pointer shrink-0"
                  />
                  <span className="text-xs font-bold font-serif">
                    {language === 'pb'
                      ? 'ਸਾਡਾ ਅੱਜ ਦਾ ਸੰਕਲਪ (दैनिक साधना में जोड़ें)'
                      : language === 'en'
                      ? 'Our Daily Resolution (Sync to Daily Sadhana Goal)'
                      : 'हमारा आज का संकल्प (दैनिक साधना लक्ष्य में जोड़ें)'}
                  </span>
                  {isSankalpChecked && <CheckCircle2 className="w-4 h-4 ml-auto shrink-0" />}
                </label>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Copy Verse
  const handleCopyVerse = (verse: GranthVerse) => {
    const bhav = verse.bhavarth ? (verse.bhavarth[language] || verse.bhavarth.hi) : '';
    const header =
      language === 'pb'
        ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹'
        : language === 'en'
        ? '🌹 || Satyanaam || 🌹'
        : '🌹 ।। सत्यनाम ।। 🌹';
    const bhavLabel =
      language === 'pb'
        ? 'ਭਾਵਾਰਥ:'
        : language === 'en'
        ? 'Spiritual Meaning:'
        : 'भावार्थ:';
    const footer =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb || 🙏'
        : '।। साहेब बंदगी साहेब ।। 🙏';
    const verseText = verse.lines[language]?.join('\n') || verse.lines.hi.join('\n');
    const textToCopy = `${header}\n\n${verseText}${bhav ? `\n\n${bhavLabel}\n${bhav}` : ''}\n\n${footer}`;
    try {
      navigator.clipboard?.writeText(textToCopy);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedId(verse.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Save to Spiritual Diary
  const handleSaveVerseToDiary = (verse: GranthVerse) => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sahebworld_diary_entries');
      let existing = [];
      if (saved) {
        try { existing = JSON.parse(saved); } catch { existing = []; }
      }
      const bhav = verse.bhavarth ? (verse.bhavarth[language] || verse.bhavarth.hi) : '';
      const entry = {
        id: 'diary-granth-' + Date.now(),
        date: new Date().toISOString(),
        notes: `[${currentGranth.shortTitle[language]} - ${currentChapter?.title[language]}]\n\n${verse.lines[language]?.join('\n') || verse.lines.hi.join('\n')}${bhav ? `\n\nभावार्थ: ${bhav}` : ''}`,
        categoryTag: currentGranth.shortTitle[language],
      };
      localStorage.setItem('sahebworld_diary_entries', JSON.stringify([entry, ...existing]));
      setDiarySavedId(verse.id);
      setTimeout(() => setDiarySavedId(null), 2500);
    }
  };

  // Switch Chapters
  const handleNextChapter = () => {
    if (!currentChapter) return;
    const currentIndex = currentGranth.chapters.findIndex((c) => c.id === currentChapter.id);
    if (currentIndex < currentGranth.chapters.length - 1) {
      setSelectedChapterId(currentGranth.chapters[currentIndex + 1].id);
      setActiveVerseIndex(0);
      setPageFlipIndex(0);
      setCurrentPage(1);
      scrollActiveReaderToTop(null, 'instant');
    } else {
      stopMode7AutoScroll(false);
      setShowCompletionModal(true);
      confetti({ particleCount: 75, spread: 90, origin: { y: 0.6 } });
    }
  };

  granthNavStateRef.current = {
    currentGranth,
    currentChapter,
    currentPage,
    totalPages,
    isPageFlipMode,
    versesLength: filteredVerses.length,
    isLoading: isGranthLoading || isChapterLoading,
    handleNextChapter,
  };

  const handlePrevChapter = () => {
    if (!currentChapter) return;
    const currentIndex = currentGranth.chapters.findIndex((c) => c.id === currentChapter.id);
    if (currentIndex > 0) {
      setSelectedChapterId(currentGranth.chapters[currentIndex - 1].id);
      setActiveVerseIndex(0);
      setPageFlipIndex(0);
      setCurrentPage(1);
      scrollActiveReaderToTop(null, 'instant');
    }
  };

  const breathingLabels = {
    hi: {
      btn: 'दैनिक स्वतः चक्र सुधार',
      title: 'दैनिक स्वतः चक्र सुधार (दिव्य प्रशांत सुमिरन चक्र)',
      subtitle: 'वाणियों पर एकाग्र होकर स्वतः श्वास-श्वास सुमिरन का आनंद लें। चक्र के अनुसार श्वास लें।',
      inhale: 'श्वास भरें',
      hold: 'श्वास रोकें',
      exhale: 'श्वास छोड़ें',
      holdOut: 'शांत स्थिर',
      footer: 'दैनिक स्वतः एकाग्रता व मनन चक्र सुधार'
    },
    pb: {
      btn: 'ਦੈਨਿਕ ਸੁਆਸ ਚੱਕਰ ਸੁਧਾਰ',
      title: 'ਦੈਨਿਕ ਸੁਆਸ ਚੱਕਰ ਸੁਧਾਰ (ਦਿਵਯ ਪ੍ਰਸ਼ਾਂਤ ਸਿਮਰਨ ਚੱਕਰ)',
      subtitle: 'ਪਵਿੱਤਰ ਬਾਣੀ ਉੱਤੇ ਇਕਾਗਰ ਹੋ ਕੇ ਸੁਆਸ-ਸੁਆਸ ਸਿਮਰਨ ਦਾ ਅਨੰਦ ਲਓ। ਚੱਕਰ ਨਾਲ ਸਾਹ-ਕਿਰਿਆ ਮਿਲਾਓ।',
      inhale: 'ਸੁਆਸ ਭਰੋ',
      hold: 'ਸੁਆਸ ਰੋਕੋ',
      exhale: 'ਸੁਆਸ ਛੱਡੋ',
      holdOut: 'ਸ਼ਾਂਤ ਸਥਿਰ',
      footer: 'ਦੈਨਿਕ ਇਕਾਗਰਤਾ ਮਨਨ ਸੁਧਾਰ ਚੱਕਰ'
    },
    en: {
      btn: 'Daily Auto Breath Cycle',
      title: 'Daily Auto Breath & Contemplation Cycle',
      subtitle: 'Align your breathing with the sacred pulsing aura to enter deep silent meditation.',
      inhale: 'Inhale Light',
      hold: 'Hold Still',
      exhale: 'Exhale Peace',
      holdOut: 'Pure Void',
      footer: 'Coherent Auto Respiration Peace Cycle'
    }
  }[language] || {
    btn: 'Daily Auto Breath Cycle',
    title: 'Daily Auto Breath & Contemplation Cycle',
    subtitle: 'Align your breathing with the sacred pulsing aura to enter deep silent meditation.',
    inhale: 'Inhale Light',
    hold: 'Hold Still',
    exhale: 'Exhale Peace',
    holdOut: 'Pure Void',
    footer: 'Coherent Auto Respiration Peace Cycle'
  };

  return (
    <div
      id="master-granth-library"
      style={{
        backgroundColor: themeStyle.bg,
        color: themeStyle.text,
      }}
      className="w-full max-w-full min-h-screen pt-2 sm:pt-4 p-0 pb-16 transition-colors duration-300"
    >
      {/* Floating Exit Button for Zen Mode */}
      {zenMode && (
        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="fixed top-4 right-4 z-[100] min-h-[44px] px-4 py-2 rounded-full bg-[#8B2500] hover:bg-[#7C1D00] text-white text-xs font-bold font-serif shadow-2xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 border border-white/30"
          title={language === 'pb' ? 'ਜੇਨ ਮੋਡ ਬੰਦ ਕਰੋ' : language === 'en' ? 'Exit Zen Mode' : 'ज़ेन एकाग्रता बंद करें'}
        >
          <EyeOff size={15} />
          <span>{language === 'pb' ? 'ਜੇਨ ਮੋਡ ਬੰਦ ਕਰੋ' : language === 'en' ? 'Exit Zen Mode' : 'ज़ेन मोड बंद करें'}</span>
        </button>
      )}

      {/* Top Main Heading: Saheb World Sacred Granths & Features */}
      {!zenMode && !selectedGranthSlug && (
        <div 
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
          className="p-4 sm:p-5 rounded-3xl border shadow-sm relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>{language === 'pb' ? 'ਪਾਵਨ ਗ੍ਰੰਥਾਵਲੀ ਤੇ ਸਾਧਨਾ ਪੋਰਟਲ' : language === 'en' ? 'Sacred Scriptures & Sadhana Portals' : 'पावन ग्रंथावली एवं साधना पोर्टल'}</span>
            </div>
            <h1 
              style={{ color: theme.sacredMaroon }}
              className="text-xl sm:text-2xl font-black font-serif tracking-tight"
            >
              {language === 'pb' 
                ? 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਗ੍ਰੰਥ ਤੇ ਸਮਸਤ ਸਾਧਨਾ ਫੀਚਰਸ' 
                : language === 'en' 
                ? 'Saheb World Sacred Granths & Features' 
                : 'साहेब वर्ल्ड पावन ग्रन्थ एवं समस्त साधना फीचर्स'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 max-w-2xl font-medium font-serif">
              {language === 'pb'
                ? '੬ ਮੁੱਖ ਪ੍ਰਮਾਣਿਕ ਧਰਮ ਗ੍ਰੰਥ, ਸੰਧਿਆ ਆਰਤੀ, ਨਿਤਨੇਮ, ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਰਿਚਯ ਤੇ ਚਾਰੇ ਜੁੱਗ ਲੀਲਾਵਾਂ ਸਮੇਤ ਸਮੁੱਚਾ ਅਧਿਆਤਮਿਕ ਸੰਗ੍ਰਹਿ।'
                : language === 'en'
                ? '6 Authentic Holy Scriptures, Sandhya Aarti, Nitnem, Satguru Kabir Saheb Biography & Four Yugas Leelas, and all sacred features.'
                : '६ मुख्य प्रामाणिक धर्मग्रन्थ, संध्या आरती, नितनेम, सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं सहित सम्पूर्ण आध्यात्मिक साधना संग्रह।'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold font-serif px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/40 shadow-2xs">
              {language === 'pb'
                ? `${MASTER_GRANTH_CATALOG.length} ਪਵਿੱਤਰ ਗ੍ਰੰਥ • ੬ ਮੁੱਖ ਸਾਧਨਾ ਦੁਆਰ`
                : language === 'en'
                ? `${MASTER_GRANTH_CATALOG.length} Sacred Granths • 6 Main Sadhana Portals`
                : `${MASTER_GRANTH_CATALOG.length} पवित्र ग्रन्थ • ६ मुख्य साधना द्वार`}
            </span>
          </div>
        </div>
      )}

      {/* Spacious Granth Library Interface: Grid containers for holy texts */}
      {!zenMode && !selectedGranthSlug && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: themeStyle.border }}>
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black font-serif flex items-center gap-2" style={{ color: theme.sacredMaroon }}>
                <Library className="w-6 h-6 text-amber-600 shrink-0" />
                <span>{language === 'pb' ? 'ਪਾਵਨ ਗ੍ਰੰਥਾਵਲੀ ਮੁੱਖ ਦੁਆਰ (੬ ਪਵਿੱਤਰ ਧਰਮ ਗ੍ਰੰਥ)' : language === 'en' ? 'Sacred Granth Bookshelf Hub (6 Holy Scriptures)' : 'पावन ग्रन्थालय मुख्य द्वार (६ पवित्र धर्मग्रंथ)'}</span>
              </h2>
              <p className="text-xs font-serif opacity-80">
                {language === 'pb'
                  ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ, ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ, ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ, ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ, ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਉਲਟਬਾਂਸੀ ਦਾ ਪ੍ਰਮਾਣਿਕ ਸੰਗ੍ਰਹਿ।'
                  : language === 'en'
                  ? 'Canonical digital vaults for Satguru Kabir Sakhi Sangrah, Sri Kabir Beejak, Sri Kabir Sagar, Satguru Kabir Shabdavali, Satguru Kabir Granthavali, and Satguru Kabir Ulatbaasi.'
                  : 'सतगुरु कबीर साखी संग्रह, श्री कबीर बीजक, श्री कबीर सागर, सतगुरु कबीर शब्दावली, सतगुरु कबीर ग्रंथावली एवं सतगुरु कबीर उलटबांसी का सम्पूर्ण प्रामाणिक ग्रन्थालय।'}
              </p>
            </div>
            <div className="text-xs font-bold font-mono px-3 py-1 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0 self-start sm:self-auto">
              {language === 'pb'
                ? `੬ ਮੁੱਖ ਗ੍ਰੰਥ • ${MASTER_GRANTH_CATALOG.reduce((acc, g) => acc + (g.chapters.length || g.totalChapters || 0), 0)}+ ਅੰਗ/ਅਧਿਆਇ`
                : language === 'en'
                ? 'Master Scripture Sanctuary • 7 Core Scriptures'
                : 'समस्त पावन ग्रन्थालय • ७ मुख्य ग्रन्थ'}
            </div>
          </div>

          {/* Granth Grid Containers: Slot #1 Nitnem + 6 Core Scriptures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Slot #1: Nitnem Gutka Saheb Card inside Master Bookshelf */}
            <div
              id="granth-card-nitnem-gutka"
              role="button"
              tabIndex={0}
              onClick={() => {
                sacredHaptics.lightTap();
                setSelectedGranthSlug('nitnem-gutka');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  sacredHaptics.lightTap();
                  setSelectedGranthSlug('nitnem-gutka');
                }
              }}
              style={{
                backgroundColor: selectedGranthSlug === 'nitnem-gutka' ? theme.stepActiveBg : themeStyle.card,
                borderColor: selectedGranthSlug === 'nitnem-gutka' ? theme.accentGold : themeStyle.border,
                color: themeStyle.text,
              }}
              className="p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between h-full group relative overflow-hidden shadow-sm hover:shadow-md hover:border-amber-600"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-amber-500/20 text-amber-800 border-amber-500/40">
                    {language === 'pb' ? 'ਨਿੱਤ ਪਾਠ · Slot #1' : language === 'en' ? 'Daily Path · Slot #1' : 'नित्य पाठ · Slot #1'}
                  </span>
                  <BookOpen className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" aria-hidden="true" />
                </div>
                <div>
                  <h3 style={{ color: theme.sacredMaroon }} className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-amber-700 transition">
                    {language === 'pb' ? 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ' : language === 'en' ? 'Nitnem Gutka Saheb' : 'नितनेम गुटका साहेब'}
                  </h3>
                  <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                    {language === 'pb'
                      ? 'ਪ੍ਰਭਾਤ, ਸੰਧਿਆ, ਗਾਇਤਰੀ, ਪੂਨੋ ਮਹਾਤਮਯ, ਚਾਲੀਸਾ, ਬਾਰਹਮਾਸੀ ਤੇ ਤੀਸਾ ਯੰਤਰ ਦਾ ਪਾਵਨ ਸੰਗ੍ਰਹਿ।'
                      : language === 'en'
                      ? 'Sacred 7-section daily prayer Gutka with Pothi reader & audio.'
                      : 'प्रभात, संध्या, गायत्री, पूनो महात्म्य, चालीसा, बारहमासी एवं तीसा यंत्र का नित्य पाठ।'}
                  </p>
                </div>
              </div>
              <div style={{ borderColor: themeStyle.border }} className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold">
                <span className="text-amber-700 font-serif">
                  {language === 'pb' ? 'ਨਿਤਨੇਮ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Nitnem Vault' : 'नितनेम गुटका खोलें'}
                </span>
                <ChevronRight size={14} className="text-amber-700 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </div>

            {MASTER_GRANTH_CATALOG.map((granth) => {
              const isSelected = granth.slug === selectedGranthSlug;
              
              const getGranthTag = () => {
                switch (granth.slug) {
                  case 'sakhi-sangrah':
                    return { text: language === 'pb' ? 'ਪਾਵਨ ਅੰਗ ਸੰਗ੍ਰਹਿ' : language === 'en' ? 'Sacred Angas' : 'पावन अंग संग्रह', color: 'bg-amber-500/20 text-amber-800 border-amber-500/40' };
                  case 'bijak':
                    return { text: language === 'pb' ? 'ਮੂਲ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ' : language === 'en' ? 'Canonical Scripture' : 'मूल प्रामाणिक ग्रन्थ', color: 'bg-emerald-500/20 text-emerald-800 border-emerald-500/40' };
                  case 'kabir-sagar':
                    return { text: language === 'pb' ? 'ਪਾਵਨ ਸਾਗਰ ਤੇ ਬੋਧ' : language === 'en' ? 'Sacred Sagar & Bodh' : 'पावन सागर एवं बोध', color: 'bg-amber-600/20 text-amber-900 border-amber-600/40' };
                  case 'shabdawali':
                    return { text: language === 'pb' ? 'ਰਾਗਬੱਧ ਸ਼ਬਦਾਵਲੀ' : language === 'en' ? 'Thematic Shabads' : 'रागबद्ध शब्दावली', color: 'bg-rose-500/20 text-rose-800 border-rose-500/40' };
                  case 'granthavali':
                    return { text: language === 'pb' ? 'ਮੁੱਖ ਰਾਗ ਤੇ ਅੰਗ' : language === 'en' ? 'Ragas & Sakhis' : 'मुख्य राग व अंग', color: 'bg-indigo-500/20 text-indigo-800 border-indigo-500/40' };
                  case 'ulatbaasi':
                    return { text: language === 'pb' ? 'ਗੂੜ੍ਹ ਰਹੱਸ ਪਦ' : language === 'en' ? 'Mystic Inversions' : 'गूढ़ रहस्य पहेली', color: 'bg-purple-500/20 text-purple-800 border-purple-500/40' };
                  case 'kar-nainon-deedar':
                    return { text: language === 'pb' ? 'ਦਿਵਯ ਦੀਦਾਰ · Slot #9' : language === 'en' ? 'Inner Vision · Slot #9' : 'दिव्य दीदार · Slot #9', color: 'bg-amber-500/20 text-amber-800 border-amber-500/40' };
                  case 'santo-shabdai-shabd':
                    return { text: language === 'pb' ? '੫ ਸ਼ਬਦ · Slot #10' : language === 'en' ? '5 Shabads · Slot #10' : '५ शब्द · Slot #10', color: 'bg-indigo-500/20 text-indigo-800 border-indigo-500/40' };
                  default:
                    return { text: language === 'pb' ? 'ਪਵਿੱਤਰ ਗ੍ਰੰਥ' : language === 'en' ? 'Holy Granth' : 'पवित्र ग्रन्थ', color: 'bg-amber-500/20 text-amber-800 border-amber-500/40' };
                }
              };
              const tag = getGranthTag();

              return (
                <div
                  key={granth.id}
                  id={`granth-card-${granth.slug}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${granth.title[language] || granth.title.hi} - ${granth.subtitle[language] || granth.subtitle.hi}. ${language === 'pb' ? 'ਪਾਵਨ ਗ੍ਰੰਥ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Granth Vault' : 'पावन ग्रन्थ खोलें'}`}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSelectedGranthSlug(granth.slug);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      sacredHaptics.lightTap();
                      setSelectedGranthSlug(granth.slug);
                    }
                  }}
                  style={{
                    backgroundColor: isSelected ? theme.stepActiveBg : themeStyle.card,
                    borderColor: isSelected ? theme.accentGold : themeStyle.border,
                    color: themeStyle.text,
                    boxShadow: isSelected ? '0 10px 25px -5px rgba(217, 119, 6, 0.25)' : undefined,
                  }}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between h-full group relative overflow-hidden shadow-sm hover:shadow-md ${
                    isSelected ? 'border-amber-600 hover:border-amber-600' : 'border-gray-200 dark:border-zinc-700 hover:border-amber-600'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif ${tag.color}`}>
                        {tag.text}
                      </span>
                      <Scroll className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </div>

                    <div>
                      <h3 
                        style={{ color: theme.sacredMaroon }}
                        className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-amber-700 transition"
                      >
                        {granth.title[language] || granth.title.hi}
                      </h3>
                      <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                        {granth.subtitle[language] || granth.subtitle.hi}
                      </p>
                    </div>

                    {/* Persistent Progress Tracker Indicator */}
                    {(() => {
                      const progress = backgroundSync.getBookProgress(granth.slug);
                      if (!progress) return null;
                      const chapterName = granth.chapters.find(c => c.id === progress.chapterId)?.title[language] || progress.chapterId;
                      return (
                        <div className="pt-1.5 space-y-1">
                          <div className="flex items-center justify-between text-[0.625rem] font-bold font-mono text-amber-800 dark:text-amber-300">
                            <span className="truncate max-w-[150px]">📖 {chapterName}</span>
                            <span>{progress.progressPercent || 1}%</span>
                          </div>
                          <div className="w-full bg-amber-500/20 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-amber-600 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(5, progress.progressPercent || 1)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div 
                    style={{ borderColor: themeStyle.border }}
                    className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                  >
                    <span className="text-amber-700 font-serif flex items-center gap-1">
                      {backgroundSync.getBookProgress(granth.slug) ? (
                        <>
                          <BookMarked size={12} className="text-amber-600 animate-pulse" />
                          <span>{language === 'pb' ? 'ਪੜ੍ਹਾਈ ਜਾਰੀ ਰੱਖੋ (Resume)' : language === 'en' ? 'Resume Reading' : 'आगे पढ़ें (Resume)'}</span>
                        </>
                      ) : (
                        language === 'pb' ? 'ਪਾਵਨ ਗ੍ਰੰਥ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Granth Vault' : 'पावन ग्रन्थ खोलें'
                      )}
                    </span>
                    <ChevronRight size={14} className="text-amber-700 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* ========================================================================= */}
          {/* SAMAST FEATURES & SPIRITUAL PORTALS (समस्त पावन फीचर्स एवं साधना द्वार) */}
          {/* ========================================================================= */}
          <div className="pt-6 border-t space-y-4" style={{ borderColor: themeStyle.border }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <h3 className="text-lg sm:text-xl font-black font-serif flex items-center gap-2" style={{ color: theme.sacredMaroon }}>
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>
                    {language === 'pb' 
                      ? 'ਸਾਹੇਬ ਵਰਲਡ ਸਮਸਤ ਫੀਚਰਸ ਤੇ ਸਾਧਨਾ ਦੁਆਰ' 
                      : language === 'en' 
                      ? 'Saheb World All Spiritual Features & Portals' 
                      : 'साहेब वर्ल्ड समस्त फीचर्स एवं साधना द्वार'}
                  </span>
                </h3>
                <p className="text-xs font-serif opacity-80">
                  {language === 'pb'
                    ? 'ਸੰਧਿਆ ਆਰਤੀ, ਪ੍ਰਭਾਤ ਮੰਗਲ ਗਾਨ, ਸਤਿਗੁਰੂ ਦਿਵਯ ਆਦੇਸ਼ ਮਾਰਗਦਰਸ਼ਨ, ਪੰਚਾਮ੍ਰਿਤ ਨੇਮ ਤੇ ਸਾਧਨਾ ਟਰੈਕਰ ਸਮੇਤ ਸਮੁੱਚੇ ਪਵਿੱਤਰ ਸਾਧਨ।'
                    : language === 'en'
                    ? 'Direct access to Sandhya Aarti & Prabhat Gaan, Satguru Divine Guidance, Panchamrit Vows & Sadhana Tracker, and all core features.'
                    : 'संध्या आरती एवं प्रभात गान, सतगुरु दिव्य आदेश (मार्गदर्शन), पंचामृत नेम एवं साधना ट्रैकर सहित समस्त पावन आध्यात्मिक साधन।'}
                </p>
              </div>
              <span className="text-xs font-bold font-serif px-3 py-1 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0 self-start sm:self-auto">
                {language === 'pb' ? 'ਸਮਸਤ ਸਾਧਨਾ ਕੇਂਦਰ' : language === 'en' ? 'Complete Sadhana Hub' : 'समस्त साधना केंद्र'}
              </span>
            </div>

            {/* Featured Portals Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {/* 0. Prabhat-Sandhya Sakhi (Direct Shortcut) */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('nitnem-gutka');
                    // Logic to auto-scroll or select the specific section could be added if nitnem-gutka supports deep linking
                    // For now, it opens the Nitnem Gutka reader where Prabhat Path is first.
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#F59E0B',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-amber-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-amber-500/20 text-amber-800 border-amber-500/40">
                      {language === 'pb' ? 'ਨਿਤਨੇਮ ਪਾਠ' : language === 'en' ? 'Daily Prayer' : 'नितनेम पाठ'}
                    </span>
                    <Sun className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-amber-700 transition"
                    >
                      {language === 'pb' ? 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਸਾਖੀ ਪਾਠ' : language === 'en' ? 'Prabhat Sandhya Sakhi Path' : 'प्रभात-सन्ध्या साखी पाठ'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਪਾਵਨ ਪ੍ਰਭਾਤ ਸਾਖੀਆਂ, ਗਿਆਨ ਗੁਦੜੀ, ਅਰਜ਼ੀਨਾਮਾ, ਵਿਨਤੀ ਤੇ ਪ੍ਰਭਾਤ ਮੰਗਲ ਪਾਠ ਦਾ ਸੰਗ੍ਰਹਿ।'
                        : language === 'en'
                        ? 'Collection of Prabhat Sakhis, Gyaan Gudadi, Arjinama, Vinti and Morning Prayers.'
                        : 'पावन प्रभात साखियाँ, ज्ञान गुदड़ी, अर्जीनामा, विनती एवं प्रभात मंगल पाठ का संकलन।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-amber-700 font-serif">
                    {language === 'pb' ? 'ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ' : language === 'en' ? 'Begin Recitation' : 'पाठ प्रारंभ करें'}
                  </span>
                  <ChevronRight size={14} className="text-amber-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 1. Sandhya Aarti & Prabhat Gaan */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('aarti-sanctuary');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#F59E0B',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-amber-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-amber-500/20 text-amber-800 border-amber-500/40">
                      {language === 'pb' ? 'ਨਿਤਨੇਮ ਅਰਚਨਾ' : language === 'en' ? 'Daily Liturgy' : 'नितनेम अर्चना'}
                    </span>
                    <Flame className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-amber-700 transition"
                    >
                      {language === 'pb' ? 'ਅਲੌਕਿਕ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਪ੍ਰਭਾਤ ਗਾਨ' : language === 'en' ? 'Alaukik Sandhya Aarti & Prayers' : 'अलौकिक संध्या आरती एवं प्रभात गान'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? '੪ ਪਾਵਨ ਆਰਤੀਆਂ (ਜੈ ਜੈ ਸਤਯ ਕਬੀਰ, ਗ਼ਰੀਬ ਨਿਵਾਜ਼, ਸ਼੍ਰੀ ਗੁਰੂਦੇਵ, ਸਤਯਨਾਮ ਕੀਜੈ), ਪ੍ਰਭਾਤ ਮੰਗਲ ਗਾਨ ਤੇ ਆਰਤੀ ਗਾਨ ਆਡੀਓ।'
                        : language === 'en'
                        ? '4 authentic Aartis (Jai Jai Satya Kabir, Gareeb Niwaj, Shri Gurudev, Satyanaam Keejai), Prabhat Gaan & audio recitation.'
                        : '४ पावन आरतियां (जय जय सत्य कबीर, गरीब निवाज, श्री गुरुदेव, सत्यनाम कीजै), प्रभात मंगल गान एवं आरती गान ऑडियो।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-amber-700 font-serif">
                    {language === 'pb' ? 'ਆਰਤੀ ਧਾਮ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Sanctuary' : 'आरती धाम खोलें'}
                  </span>
                  <ChevronRight size={14} className="text-amber-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 2. Satguru Divine Guidance */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('divine-guidance');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#8B5CF6',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-purple-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-purple-500/20 text-purple-800 border-purple-500/40">
                      {language === 'pb' ? 'ਦਿਵਯ ਮਾਰਗਦਰਸ਼ਨ' : language === 'en' ? 'Divine Oracle' : 'दिव्य मार्गदर्शन'}
                    </span>
                    <Compass className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-purple-700 transition"
                    >
                      {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਦਿਵਯ ਆਦੇਸ਼ (ਮਾਰਗਦਰਸ਼ਨ)' : language === 'en' ? 'Satguru Divine Guidance (Aadesh)' : 'सतगुरु दिव्य आदेश (मार्गदर्शन)'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਜੀਵਨ ਦੀਆਂ ਉਲਝਣਾਂ, ਕਰਮ ਤੇ ਭਗਤੀ ਦੇ ਪ੍ਰਸ਼ਨਾਂ ਦਾ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਬਾਣੀ ਰਾਹੀਂ ਅਧਿਆਤਮਿਕ ਸਮਾਧਾਨ।'
                        : language === 'en'
                        ? 'Spiritual resolution to life questions, dilemmas, and karma guided by Satguru Kabir’s eternal verses.'
                        : 'जीवन की उलझनों, कर्म एवं भक्ति के प्रश्नों का साहेब जी की पावन वाणी द्वारा आध्यात्मिक समाधान व दिव्य संदेश।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-purple-700 font-serif">
                    {language === 'pb' ? 'ਆਦੇਸ਼ ਪ੍ਰਾਪਤ ਕਰੋ' : language === 'en' ? 'Seek Guidance' : 'दिव्य आदेश प्राप्त करें'}
                  </span>
                  <ChevronRight size={14} className="text-purple-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 3. Panchamrit Niyam & Sadhana Tracker */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('spiritual-discipline');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#10B981',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-emerald-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-emerald-500/20 text-emerald-800 border-emerald-500/40">
                      {language === 'pb' ? 'ਸਾਧਨਾ ਨੇਮ' : language === 'en' ? 'Spiritual Vows' : 'साधना नियम'}
                    </span>
                    <ShieldCheck className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-emerald-700 transition"
                    >
                      {language === 'pb' ? 'ਪੰਚਾਮ੍ਰਿਤ ਨੇਮ ਤੇ ਸਾਧਨਾ ਟਰੈਕਰ' : language === 'en' ? 'Panchamrit Vows & Sadhana Tracker' : 'पंचामृत नेम एवं साधना ट्रैकर'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? '੫ ਪਵਿੱਤਰ ਨੇਮ (ਸਤਿ, ਦਯਾ, ਸ਼ੀਲ, ਖਿਮਾ, ਸੰਤੋਖ), ਦੈਨਿਕ ਅਧਿਆਤਮਿਕ ਰੁਟੀਨ ਤੇ ਨਾਮ-ਸਿਮਰਨ ਮਾਲਾ ਟਰੈਕਰ।'
                        : language === 'en'
                        ? '5 sacred Panchamrit virtues (Satya, Daya, Sheel, Kshama, Santosh) and daily sadhana tracker.'
                        : '५ पावन पंचामृत नियम (सत्य, दया, शील, क्षमा, संतोष), दैनिक आध्यात्मिक दिनचर्या एवं नाम-सुमिरन माला ट्रैकर।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-emerald-700 font-serif">
                    {language === 'pb' ? 'ਨੇਮ ਟਰੈਕਰ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Tracker' : 'साधना ट्रैकर खोलें'}
                  </span>
                  <ChevronRight size={14} className="text-emerald-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 4. Kabir Shabd-Amrit Kosha */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('shabd-kosha');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#EC4899',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-pink-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-pink-500/20 text-pink-800 border-pink-500/40">
                      {language === 'pb' ? 'ਗੂੜ੍ਹ ਕੋਸ਼' : language === 'en' ? 'Glossary' : 'गूढ़ शब्द-कोश'}
                    </span>
                    <BookMarked className="w-5 h-5 text-pink-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-pink-700 transition"
                    >
                      {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦ-ਅੰਮ੍ਰਿਤ ਕੋਸ਼ (ਸ਼ਬਦਾਵਲੀ)' : language === 'en' ? 'Satguru Kabir Shabd-Amrit Kosha' : 'सतगुरु कबीर शब्द-अमृत कोश (शब्दावली)'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਬੀਜਕ ਤੇ ਬਾਣੀ ਦੇ ੨੫੦+ ਸੰਧੁੱਕੜੀ, ਯੋਗ ਤੇ ਰੂਹਾਨੀ ਪਦਾਂ ਦਾ ਪ੍ਰਮਾਣਿਕ ਅਰਥ ਸੰਗ੍ਰਹਿ।'
                        : language === 'en'
                        ? 'Authentic dictionary for 250+ Sandhukkari, Yogic, and esoteric terms from Kabir Beejak.'
                        : 'बीजक एवं वाणियों के २५०+ संधुक्कड़ी, योग एवं आध्यात्मिक शब्दों का विशद प्रामाणिक कोश।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-pink-700 font-serif">
                    {language === 'pb' ? 'ਕੋਸ਼ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Explore Kosha' : 'शब्द-कोश खोलें'}
                  </span>
                  <ChevronRight size={14} className="text-pink-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 5. Kabir Parichay & Four Yugas Leelas */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('sacred-leelas');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#D97706',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-amber-700 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-amber-500/20 text-amber-800 border-amber-500/40">
                      {language === 'pb' ? 'ਚਾਰੇ ਜੁੱਗ ਤੇ ਲੀਲਾਵਾਂ' : language === 'en' ? '4 Yugas & Leelas' : 'चारों युग एवं लीलाएं'}
                    </span>
                    <Crown className="w-5 h-5 text-amber-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-amber-800 transition"
                    >
                      {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਰਿਚਯ ਤੇ ਚਾਰੇ ਜੁੱਗ ਲੀਲਾਵਾਂ' : language === 'en' ? 'Satguru Kabir Saheb Biography & 4 Yugas Leelas' : 'सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਸਤਿਯੁਗ (ਸਤਯ ਸੁਕ੍ਰਿਤ), ਤ੍ਰੇਤਾ (ਮੁਨੀਂਦ੍ਰ), ਦ੍ਵਾਪਰ (ਕਰੁਣਾਮਯ) ਤੇ ਕਲਿਯੁਗ (ਕਬੀਰ) ਦੇ ਪਾਵਨ ਪ੍ਰਕਾਸ਼ ਅਤੇ ੨੫ ਲੀਲਾ-ਕਥਾਵਾਂ।'
                        : language === 'en'
                        ? 'Divine manifestations in Satya Yug (Sat Sukrit), Treta (Munindra), Dwapar (Karunamay), & Kali Yug (Kabir) with 25 sacred parables.'
                        : 'सत्ययुग (सत्य सुकृत), त्रेता (मुनींद्र), द्वापर (करुणामय) तथा कलयुग (सतगुरु कबीर साहेब) के प्राकट्य एवं २५ पावन लीला-कथाओं का दर्शन।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-amber-800 font-serif">
                    {language === 'pb' ? 'ਪਰਿਚਯ ਤੇ ਲੀਲਾ ਦਰਸ਼ਨ' : language === 'en' ? 'Explore Biography & Leelas' : 'परिचय एवं लीला दर्शन खोलें'}
                  </span>
                  <ChevronRight size={14} className="text-amber-800 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* 6. Akhand Sakhi Path */}
              <div
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (onSelectView) {
                    onSelectView('akhand-path');
                  }
                }}
                style={{
                  backgroundColor: themeStyle.card,
                  borderColor: '#0284C7',
                }}
                className="p-4 sm:p-5 rounded-2xl border-2 hover:border-sky-600 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex flex-col justify-between group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[0.625rem] sm:text-[0.6875rem] font-black border font-serif bg-sky-500/20 text-sky-800 border-sky-500/40">
                      {language === 'pb' ? 'ਅਖੰਡ ਪਾਠ' : language === 'en' ? 'Akhand Path' : 'अखंड पाठ'}
                    </span>
                    <BookOpen className="w-5 h-5 text-sky-600 group-hover:scale-110 transition-transform" />
                  </div>

                  <div>
                    <h4 
                      style={{ color: theme.sacredMaroon }}
                      className="text-base sm:text-lg font-black font-serif tracking-wide group-hover:text-sky-700 transition"
                    >
                      {language === 'pb' ? 'ਅਖੰਡ ਸਾਖੀ ਪਾਠ' : language === 'en' ? 'Akhand Sakhi Path' : 'अखंड साखी पाठ'}
                    </h4>
                    <p className="text-[0.6875rem] sm:text-xs opacity-80 mt-1 line-clamp-2 font-serif leading-relaxed">
                      {language === 'pb'
                        ? 'ਸਮਸਤ ਪਾਵਨ ਸਾਖੀਆਂ ਦਾ ਅਨਵਰਤ ਨਿਰੰਤਰ ਪਾਠ, ਆਟੋ-ਸਕ੍ਰੌਲ ਤੇ ਅਧਿਆਤਮਿਕ ਸਵਾਧਿਆਏ।'
                        : language === 'en'
                        ? 'Continuous seamless recitation of all Sakhis with auto-scroll and ambient chanting.'
                        : 'समस्त पावन साखियों का अनवरत निरंतर पाठ, ऑटो-एडवांस एवं ध्यानमय अखंड स्वाध्याय।'}
                    </p>
                  </div>
                </div>

                <div 
                  style={{ borderColor: themeStyle.border }}
                  className="mt-3.5 pt-2.5 border-t flex items-center justify-between text-[0.6875rem] font-bold"
                >
                  <span className="text-sky-700 font-serif">
                    {language === 'pb' ? 'ਪਾਠ ਆਰੰਭ ਕਰੋ' : language === 'en' ? 'Start Akhand Path' : 'अखंड पाठ आरंभ करें'}
                  </span>
                  <ChevronRight size={14} className="text-sky-700 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedGranthSlug === 'nitnem-gutka' ? (
        <Suspense fallback={<SacredLoader language={language} />}>
          <NitnemGutkaReader 
            language={language} 
            onSelectLanguage={onSelectLanguage} 
            onClose={() => setSelectedGranthSlug('')}
            onOpenSettings={onOpenSettings}
            onNavigateView={onSelectView}
          />
        </Suspense>
      ) : (
        selectedGranthSlug && (
          <>
          {/* Sticky 6-Granth Quick Switcher Bar & Return to Bookshelf Hub Button */}
          {!zenMode && (
            <div
              id="master-granth-sticky-bar"
              style={{
                backgroundColor: themeStyle.card,
                borderColor: theme.accentGold,
              }}
              className="sticky top-2 sm:top-4 z-40 p-2 sm:p-2.5 rounded-2xl border-2 shadow-lg backdrop-blur-md bg-opacity-95 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 transition-all mb-4"
            >
              {/* Return to Bookshelf Hub Button */}
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  stopMode7AutoScroll(false);
                  setSelectedGranthSlug('');
                  setSelectedChapterId('');
                  scrollActiveReaderToTop(null, 'smooth');
                }}
                style={{
                  backgroundColor: theme.stepActiveBg,
                  color: theme.sacredMaroon,
                  borderColor: theme.accentGold,
                }}
                className="px-3 py-1.5 rounded-xl border font-serif font-black text-xs sm:text-sm flex items-center gap-1.5 shrink-0 shadow-xs hover:scale-105 active:scale-95 transition cursor-pointer"
                title={language === 'pb' ? 'ਮੁੱਖ ਗ੍ਰੰਥਾਵਲੀ ਦੁਆਰ (All 6 Granthas)' : language === 'en' ? 'Return to Bookshelf Hub (All 6 Granthas)' : '← ग्रन्थालय मुख्य द्वार (All 6 Granthas)'}
              >
                <ArrowLeft size={16} className="shrink-0" />
                <span>{language === 'pb' ? '← ਗ੍ਰੰਥਾਵਲੀ ਮੁੱਖ ਦੁਆਰ' : language === 'en' ? '← Bookshelf Hub' : '← ग्रन्थालय मुख्य द्वार'}</span>
              </button>

              {/* Quick Switcher Pills for Nitnem + 6 Sacred Granthas */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-1 custom-scrollbar w-full sm:w-auto">
                {[
                  { slug: 'nitnem-gutka', hi: 'नितनेम गुटका', pb: 'ਨਿਤਨੇਮ ਗੁਟਕਾ', en: 'Nitnem Gutka' },
                  { slug: 'sakhi-sangrah', hi: 'साखी संग्रह', pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ', en: 'Sakhi Sangrah' },
                  { slug: 'bijak', hi: 'श्री कबीर बीजक', pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ', en: 'Sri Kabir Beejak' },
                  { slug: 'kabir-sagar', hi: 'श्री कबीर सागर', pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ', en: 'Sri Kabir Sagar' },
                  { slug: 'shabdawali', hi: 'शब्दावली', pb: 'ਸ਼ਬਦਾਵਲੀ', en: 'Shabdavali' },
                  { slug: 'granthavali', hi: 'ग्रंथावली', pb: 'ਗ੍ਰੰਥਾਵਲੀ', en: 'Granthavali' },
                  { slug: 'ulatbaasi', hi: 'उलटबांसी', pb: 'ਉਲਟਬਾਂਸੀ', en: 'Ulatbaasi' },
                  { slug: 'kar-nainon-deedar', hi: 'कर नैनों दीदार', pb: 'ਕਰ ਨੈਨੋਂ ਦੀਦਾਰ', en: 'Kar Nainon Deedar' },
                  { slug: 'santo-shabdai-shabd', hi: 'संतो शबदई शबद', pb: 'ਸੰਤੋ ਸ਼ਬਦਈ ਸ਼ਬਦ', en: 'Santo Shabdai' },
                ].map((g) => {
                  const isActive = selectedGranthSlug === g.slug;
                  return (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setSelectedGranthSlug(g.slug);
                        setSelectedChapterId('');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      style={{
                        backgroundColor: isActive ? theme.buttonPrimaryBg : themeStyle.highlight,
                        color: isActive ? theme.buttonPrimaryText : themeStyle.text,
                        borderColor: isActive ? theme.accentGold : themeStyle.border,
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-serif font-black shrink-0 transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap shadow-xs ${
                        isActive ? 'ring-2 ring-amber-500 shadow-sm' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {language === 'pb' ? g.pb : language === 'en' ? g.en : g.hi}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Granth Banner Card */}
          {!zenMode && (
        <div
          style={{
            backgroundColor: themeStyle.card,
            borderColor: themeStyle.border,
          }}
          className="p-4 sm:p-6 rounded-2xl border shadow-md space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: themeStyle.border }}>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30 font-mono">
                  Slot #{getSlotNumberForGranthSlug(currentGranth.slug)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 border border-amber-500/20">
                  {currentGranth.shortTitle[language]}
                </span>
                <span className="text-xs opacity-75">
                  {currentGranth.chapters.length} {t.chaptersCountLabel}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black font-serif tracking-wide text-amber-600">
                {currentGranth.title[language]}
              </h3>
              <p className="text-xs sm:text-sm opacity-85 font-serif">
                {currentGranth.subtitle[language]}
              </p>
            </div>

            {/* Chapter Selection Dropdown, Audio Read-Aloud & PDF Export */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold opacity-75">{t.selectChapterLabel}</span>
              <select
                id="chapter-select-dropdown"
                value={selectedChapterId}
                onChange={(e) => {
                  setSelectedChapterId(e.target.value);
                  setActiveVerseIndex(0);
                }}
                style={{
                  backgroundColor: themeStyle.highlight,
                  borderColor: themeStyle.border,
                  color: themeStyle.text,
                }}
                className="w-full max-w-xs px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-serif font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 truncate"
              >
                {filteredChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.title[language]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                id="granth-audio-read-aloud-btn"
                onClick={handleToggleFullRecitation}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm ${
                  isSpeaking || isFullRecitationActive
                    ? 'bg-[#8B2500] text-white border-[#8B2500] animate-pulse'
                    : 'bg-amber-600 text-white border-amber-700 hover:bg-amber-700'
                }`}
                title={language === 'pb' ? 'ਬਾਣੀ ਸੁਣੋ / ਰੋਕੋ' : language === 'en' ? 'Audio Read-Aloud' : 'वाणी श्रवण करें (Audio Read-Aloud)'}
              >
                {isSpeaking || isFullRecitationActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
                <span>
                  {isSpeaking || isFullRecitationActive
                    ? (language === 'pb' ? 'ਵਾਚਣ ਰੋਕੋ' : language === 'en' ? 'Stop Audio' : 'वाचन रोकें')
                    : (language === 'pb' ? 'ਬਾਣੀ ਸੁਣੋ' : language === 'en' ? 'Audio Read-Aloud' : 'वाणी सुनें')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  try {
                    window.print();
                  } catch {}
                }}
                style={{
                  backgroundColor: theme.stepActiveBg,
                  color: theme.sacredMaroon,
                  borderColor: theme.accentGold
                }}
                className="px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition cursor-pointer shadow-sm"
                title={language === 'pb' ? 'ਅਧਿਆਇ ਪ੍ਰਿੰਟ / PDF ਸੇਵ ਕਰੋ' : language === 'en' ? 'Print / Export PDF' : 'अध्याय प्रिंट / पीडीएफ सेव करें'}
              >
                <FileText size={15} />
                <span>{language === 'pb' ? 'PDF / ਪ੍ਰਿੰਟ' : language === 'en' ? 'PDF / Print' : 'PDF / प्रिंट'}</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed opacity-90 italic">
            {currentGranth.description[language]}
          </p>

          {/* Slot #9: Kar Nainon Deedar 19-Stage Chakra Map */}
          {selectedGranthSlug === 'kar-nainon-deedar' && (
            <div className="pt-3 border-t border-dashed space-y-3" style={{ borderColor: themeStyle.border }}>
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setShowKarNainonOverview((prev) => !prev);
                }}
                className="w-full flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition text-left"
              >
                <div className="flex items-center gap-2">
                  <Flower2 className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0" />
                  <span className="font-serif font-black text-sm sm:text-base text-amber-900 dark:text-amber-200">
                    {language === 'pb'
                      ? '🪷 ਮੂਲਾਧਾਰ ਤੋਂ ਅਨਾਮੀ ਧਾਮ: ੧੯ ਅਧਿਆਤਮਕ ਪੜਾਅ ਸਾਰਣੀ'
                      : language === 'en'
                      ? '🪷 Inner Ascension Chakra Map (19 Spiritual Levels: Mooladhara to Anami Dham)'
                      : '🪷 मूलाधार से अनामी धाम तक: १९ आध्यात्मिक कमल व मण्डल मानचित्र'}
                  </span>
                </div>
                {showKarNainonOverview ? (
                  <ChevronUp className="w-4 h-4 text-amber-700 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-amber-700 shrink-0" />
                )}
              </button>

              {showKarNainonOverview && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {KAMAL_STAGES_SUMMARY.map((stage, sIdx) => (
                    <div
                      key={sIdx}
                      style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
                      className="p-3 rounded-xl border space-y-1 text-xs font-serif"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-amber-800 dark:text-amber-300">
                          {sIdx + 1}. {stage.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 font-mono text-[10px]">
                          पद्य #{stage.verseNo}
                        </span>
                      </div>
                      <p className="opacity-85"><strong>{language === 'en' ? 'Stage:' : 'स्वरूप:'}</strong> {stage.petalsOrStage}</p>
                      <p className="opacity-85"><strong>{language === 'en' ? 'Sound / Deity:' : 'नाद / देव:'}</strong> {stage.deityOrSound}</p>
                      <p className="opacity-85"><strong>{language === 'en' ? 'Mantra:' : 'मंत्र / शब्द:'}</strong> {stage.mantraOrWord}</p>
                      <p className="text-amber-700 dark:text-amber-300 italic">{stage.spiritualMeaning}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Slot #10: Santo Shabdai Shabd 5 Sounds & 5 Mudras Reference Matrix */}
          {selectedGranthSlug === 'santo-shabdai-shabd' && (
            <div className="pt-3 border-t border-dashed space-y-3" style={{ borderColor: themeStyle.border }}>
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setShowSantoShabdaiOverview((prev) => !prev);
                }}
                className="w-full flex items-center justify-between cursor-pointer p-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 transition text-left"
              >
                <div className="flex items-center gap-2">
                  <Atom className="w-5 h-5 text-indigo-700 dark:text-indigo-300 shrink-0" />
                  <span className="font-serif font-black text-sm sm:text-base text-indigo-900 dark:text-indigo-200">
                    {language === 'pb'
                      ? '⚛️ ੫ ਸ਼ਬਦ · ੫ ਮੁਦ੍ਰਾ ਤੱਤ-ਬੋਧ ਸਾਰਣੀ (ਕਾਲ-ਜਾਲ ਬਨਾਮ ਸਤਯਨਾਮ)'
                      : language === 'en'
                      ? '⚛️ 5 Shabads & 5 Mudras Matrix (Kaal Bounds vs. Nih-Akshar Satyanaam)'
                      : '⚛️ ५ शब्द · ५ मुद्रा तत्व-बोध सारणी (अक्षर सीमा बनाम निःअक्षर सत्यनाम)'}
                  </span>
                </div>
                {showSantoShabdaiOverview ? (
                  <ChevronUp className="w-4 h-4 text-indigo-700 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-indigo-700 shrink-0" />
                )}
              </button>

              {showSantoShabdaiOverview && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {MUDRA_SOUND_SUMMARY.map((item, mIdx) => {
                    const pick = (val: { hi: string; pb: string; en: string } | string) =>
                      typeof val === 'string' ? val : val[language] || val.hi;
                    return (
                      <div
                        key={mIdx}
                        style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
                        className="p-3 rounded-xl border space-y-1 text-xs font-serif"
                      >
                        <div className="font-black text-indigo-800 dark:text-indigo-300">
                          {mIdx + 1}. {pick(item.shabdName)}
                        </div>
                        <p className="opacity-85"><strong>{language === 'en' ? 'Mudra:' : 'मुद्रा:'}</strong> {pick(item.mudraName)}</p>
                        <p className="opacity-85"><strong>{language === 'en' ? 'Location:' : 'स्थान:'}</strong> {pick(item.bodyLocation)}</p>
                        <p className="opacity-85"><strong>{language === 'en' ? 'Rishi / Deity:' : 'ऋषि / देव:'}</strong> {pick(item.associatedRishiDeity)}</p>
                        <p className="text-indigo-700 dark:text-indigo-300 italic">{pick(item.spiritualLevelAndTrap)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Unified Ulatvasi Granth link to 3D Quest & Quiz */}
          {selectedGranthSlug === 'ulatbaasi' && (
            <div className="pt-3 border-t border-dashed flex flex-wrap items-center justify-between gap-3" style={{ borderColor: themeStyle.border }}>
              <div className="flex items-center gap-2 text-xs font-serif font-bold text-amber-700 dark:text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                <span>{language === 'hi' ? '✨ समस्त उलटबांसियों का 3D गेमिंग प्रश्नोत्तरी अनुभव उपलब्ध है' : language === 'en' ? '✨ Interactive 3D Gaming Quiz & Quest Available' : '✨ ਸਾਰੀਆਂ ਉਲਟਬਾਂਸੀਆਂ ਦੀ 3D ਗੇਮਿੰਗ ਪ੍ਰਸ਼ਨਾਵਲੀ ਉਪਲਬਧ ਹੈ'}</span>
              </div>
              {onSelectView && (
                <button
                  type="button"
                  onClick={() => onSelectView('ulatvasi-library')}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold font-serif flex items-center gap-1.5 shadow-md hover:opacity-95 transition cursor-pointer active:scale-95"
                >
                  <Trophy className="w-4 h-4" />
                  <span>{language === 'hi' ? '⚡ उलटबांसी 3D गेमिंग खेलें' : language === 'en' ? 'Play Ulatvasi 3D Quest' : '⚡ ਉਲਟਬਾਂਸੀ 3D ਗੇਮਿੰਗ'}</span>
                </button>
              )}
            </div>
                    )}

          {/* Sakhi Sangrah Scripture Overview & 60 Angas Directory */}
          {selectedGranthSlug === 'sakhi-sangrah' && (
            <div className="pt-4 border-t border-dashed space-y-4" style={{ borderColor: themeStyle.border }}>
              <div 
                onClick={() => setShowSakhiOverview(!showSakhiOverview)}
                className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-700" />
                  <span className="font-serif font-black text-sm sm:text-base text-amber-900 dark:text-amber-200">
                    {language === 'pb' ? '📚 ਗ੍ਰੰਥ ਪਰਿਚਯ ਅਤੇ ੬੦ ਅੰਗ ਸੂਚੀ (Scripture Overview & 60 Angas)' : language === 'en' ? '📚 Scripture Overview & 60 Angas Directory' : '📚 ग्रंथ परिचय एवं ६० अंग सूची (Scripture Overview & 60 Angas)'}
                  </span>
                </div>
                <span className="text-xs font-bold font-serif px-2.5 py-1 rounded-lg bg-amber-600 text-white">
                  {showSakhiOverview ? (language === 'pb' ? 'ਛੁਪਾਓ (Hide)' : language === 'en' ? 'Hide' : 'संक्षेप में छुपाएं') : (language === 'pb' ? 'ਵੇਖੋ (Show)' : language === 'en' ? 'View Directory' : '६० अंग सूची देखें')}
                </span>
              </div>

              {showSakhiOverview && (
                <div className="space-y-4 animate-fadeIn">
                  {/* 1. Sub-Block: पावन ग्रंथ परिचय */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ' : language === 'en' ? '1. Sacred Granth Introduction' : '१. पावन ग्रंथ परिचय'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਸਾਖੀ ਸੰਗ੍ਰਹਿ ੬੦ ਪਾਵਨ ਅੰਗਾਂ ਵਿੱਚ ਵੰਡਿਆ ਹੋਇਆ ਸਭ ਤੋਂ ਵੱਡਾ ਤੇ ਪ੍ਰਮਾਣਿਕ ਆਤਮਿਕ ਗ੍ਰੰਥ ਹੈ। ਇਸ ਵਿੱਚ ਅਸੀਂ ਗੁਰੂ ਭਗਤੀ, ਸਤਯ, ਸੰਤੋਖ, ਵਿਵੇਕ ਅਤੇ ਕਾਲ-ਮਾਇਆ ਤੋਂ ਮੁਕਤੀ ਦੇ ਅਨਮੋਲ ਪ੍ਰਵਚਨ ਪੜ੍ਹਦੇ ਤੇ ਵਿਚਾਰਦੇ ਹਾਂ।'
                        : language === 'en'
                        ? 'Satguru Kabir Sakhi Sangrah is the most authoritative spiritual anthology spanning 60 sacred Angas. Through these divine couplets, we explore the eternal principles of Guru Bhakti, Truth, Contentment, Discrimination, and liberation from Illusion.'
                        : 'सतगुरु कबीर साहेब का साखी संग्रह ६० पावन अंगों में विभाजित सबसे बड़ा व प्रामाणिक आध्यात्मिक ग्रंथ है। इन पावन पदों व दोहों के माध्यम से हम गुरु भक्ति, सत्य, संतोष, विवेक और काल-माया से मुक्ति के गूढ़ रहस्यों का अध्ययन करते हैं।'}
                    </p>
                  </div>

                  {/* 2. Sub-Block: ६० अंग सूची & Search */}
                  <div className="p-4 rounded-xl border bg-white/50 dark:bg-zinc-900/50 space-y-3" style={{ borderColor: themeStyle.border }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                        <Scroll className="w-4 h-4 text-amber-600" />
                        <span>{language === 'pb' ? '੨. ੬੦ ਪਾਵਨ ਅੰਗਾਂ ਦੀ ਖੋਜ ਸੂਚੀ' : language === 'en' ? '2. Searchable 60 Angas Directory' : '२. ६० पावन अंगों की खोज सूची'}</span>
                      </h4>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={sakhiAngSearchQuery}
                          onChange={(e) => setSakhiAngSearchQuery(e.target.value)}
                          placeholder={language === 'pb' ? 'ਅੰਗ ਖੋਜੋ / Search Anga...' : language === 'en' ? 'Search Anga...' : 'अंग खोजें / Search Anga...'}
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto p-1 custom-scrollbar">
                      {SAKHI_SANGRAH_ANG_METADATA.filter(ang => {
                        if (!sakhiAngSearchQuery.trim()) return true;
                        const q = sakhiAngSearchQuery.toLowerCase();
                        return ang.title.hi.toLowerCase().includes(q) || ang.title.pb.toLowerCase().includes(q) || ang.title.en.toLowerCase().includes(q) || ang.id.toLowerCase().includes(q);
                      }).map((ang, idx) => {
                        const isSelectedAng = selectedChapterId === ang.id;
                        return (
                          <button
                            key={ang.id}
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setSelectedChapterId(ang.id);
                              setActiveVerseIndex(0);
                            }}
                            style={{
                              backgroundColor: isSelectedAng ? theme.stepActiveBg : themeStyle.highlight,
                              borderColor: isSelectedAng ? theme.accentGold : themeStyle.border,
                            }}
                            className={`p-2.5 rounded-xl border text-left transition hover:border-amber-600 flex items-center justify-between gap-2 cursor-pointer ${
                              isSelectedAng ? 'ring-2 ring-amber-500 shadow-sm' : ''
                            }`}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold text-[0.6875rem] text-amber-700 mr-1.5">#{idx + 1}</span>
                              <span className="font-serif font-bold text-xs truncate">{ang.title[language] || ang.title.hi}</span>
                            </div>
                            <ChevronRight size={13} className="text-amber-600 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Sub-Block: स्वाध्याय निर्देश */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੩. ਰੂਹਾਨੀ ਸਵਾਧਿਆਏ ਨਿਰਦੇਸ਼' : language === 'en' ? '3. Spiritual Swadhyay Guidelines' : '३. आध्यात्मिक स्वाध्याय निर्देश'}</span>
                    </h4>
                    <p className="text-xs leading-relaxed font-serif opacity-85">
                      {language === 'pb'
                        ? 'ਹਰ ਰੋਜ਼ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਅੰਗ ਦਾ ਪਾਠ ਕਰੋ ਅਤੇ ਉਸ ਵਿੱਚੋਂ ਇੱਕ ਪਾਵਨ ਸਾਖੀ ਨੂੰ ਚੁਣ ਕੇ ਉਸਦਾ ੫-ਚਰਣੀ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਨਿੱਜੀ ਚਿੰਤਨ ਸਾਡੀ ਆਤਮਿਕ ਡਾਇਰੀ ਵਿੱਚ ਦਰਜ ਕਰੋ।'
                        : language === 'en'
                        ? 'Recite at least one Ang daily, select a core verse for deep 5-stage contemplation, and record personal reflections in your spiritual diary.'
                        : 'नित्य प्रति कम से कम एक अंग का स्वाध्याय करें, किसी पावन साखी का चयन कर ५-चरणीय व्याख्या का मनन करें तथा अपनी आत्मकेंद्रित डायरी में अपने विचार दर्ज करें।'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bijak Scripture Overview & Interactive 11 Canonical Sections Directory */}
          {selectedGranthSlug === 'bijak' && (
            <div className="pt-4 border-t border-dashed space-y-4" style={{ borderColor: themeStyle.border }}>
              <div
                onClick={() => setShowBijakOverview(!showBijakOverview)}
                className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#8B2500] dark:text-amber-300" />
                  <span className="font-serif font-black text-sm sm:text-base text-[#8B2500] dark:text-amber-200">
                    {language === 'pb'
                      ? '📚 ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ ਪਰਿਚਯ ਅਤੇ ੧੧ ਮੁੱਖ ਅੰਗ (Overview & 11 Sections)'
                      : language === 'en'
                      ? '📚 Sri Kabir Bijak Overview & 11 Canonical Sections'
                      : '📚 श्री कबीर बीजक ग्रंथ परिचय एवं ११ मुख्य अंग (Overview & 11 Sections)'}
                  </span>
                </div>
                <span className="text-xs font-bold font-serif px-2.5 py-1 rounded-lg bg-[#8B2500] text-white shrink-0">
                  {showBijakOverview
                    ? (language === 'pb' ? 'ਛੁਪਾਓ' : language === 'en' ? 'Hide' : 'संक्षेप में छुपाएं')
                    : (language === 'pb' ? '੧੧ ਅੰਗ ਵੇਖੋ' : language === 'en' ? 'View 11 Sections' : '११ मुख्य अंग देखें')}
                </span>
              </div>

              {showBijakOverview && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* 1. पावन ग्रंथ परिचय */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ' : language === 'en' ? '1. Sacred Scripture Overview' : '१. पावन ग्रंथ परिचय'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ ਕਬੀਰ ਪੰਥ ਦਾ ਸਭ ਤੋਂ ਪ੍ਰਮਾਣਿਕ ਮੂਲ ਗ੍ਰੰਥ ਹੈ, ਜੋ ਆਤਮਾ ਅੰਦਰ ਲੁਕੇ ਸੱਚ ਦੇ ਗੁਪਤ ਭੰਡਾਰ (ਬੀਜਕ) ਨੂੰ ਪ੍ਰਗਟ ਕਰਦਾ ਹੈ।'
                          : language === 'en'
                          ? 'Sri Kabir Bijak is the foremost foundational scripture of the Kabir Panth, acting as a spiritual treasury key revealing the eternal truth hidden within the soul.'
                          : 'श्री कबीर बीजक कबीर पंथ का सबसे मौलिक और प्रामाणिक ग्रंथ है, जो आत्मा के भीतर छिपे सत्यनाम के परम खजाने का मार्गदर्शन करता है।'}
                      </p>
                    </div>

                    {/* 2. संकलन एवं इतिहास */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Scroll className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੨. ਸੰਕਲਨ ਅਤੇ ਇਤਿਹਾਸ' : language === 'en' ? '2. Compilation & Heritage' : '२. संकलन एवं इतिहास'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਮੁੱਖ ਸ਼ਿਸ਼ਾਂ ਦੁਆਰਾ ਕਾਸ਼ੀ ਅਤੇ ਕਬੀਰ ਚੌਰਾ ਪਰੰਪਰਾ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਅਟੁੱਟ ਅਧਿਆਤਮਕ ਧਰੋਹਰ।'
                          : language === 'en'
                          ? 'Preserved directly by Satguru Kabir Saheb’s chief disciples through the Kashi and Kabir Choura lineage, keeping every verse unadulterated.'
                          : 'सतगुरु कबीर साहेब के प्रमुख शिष्यों द्वारा संकलित एवं काशी व कबीर चौरा परंपरा में सुरक्षित यह ११ अंगों की अमूल्य आध्यात्मिक धरोहर है।'}
                      </p>
                    </div>

                    {/* 3. मुख्य तत्वज्ञान */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੩. ਮੁੱਖ ਤੱਤ-ਗਿਆਨ (ਇੱਕ ਸਤਯਨਾਮ)' : language === 'en' ? '3. Core Philosophy (One Satyanaam)' : '३. मुख्य तत्वज्ञान (एक सत्यनाम)'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਬਾਹਰੀ ਪਾਖੰਡਾਂ, ਕਰਮਕਾਂਡਾਂ ਅਤੇ ਭਰਮਾਂ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਇੱਕ ਸਤਯਨਾਮ, ਸਤਿਗੁਰੂ ਭਗਤੀ ਅਤੇ ਨਿਰਮਲ ਆਚਰਨ ਦਾ ਪਾਵਨ ਉਪਦੇਸ਼।'
                          : language === 'en'
                          ? 'Rises above outward dogma and sectarian division to establish One Satyanaam, unwavering devotion to the Satguru, and compassionate living.'
                          : 'यह ग्रंथ हमें बाह्य आडंबर, भेदभाव और अज्ञान से मुक्त होकर एक सत्यनाम, सतगुरु की शरणागति एवं निष्कपट आत्म-चिंतन का मार्ग दिखाता है।'}
                      </p>
                    </div>

                    {/* 4. भाषा एवं शैली */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Music className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੪. ਭਾਸ਼ਾ ਅਤੇ ਸ਼ੈਲੀ' : language === 'en' ? '4. Language & Poetic Form' : '४. भाषा एवं शैली'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਸਧੁੱਕੜੀ / ਪੰਚਮੇਲ ਖਿਚੜੀ ਵਿੱਚ ਰਚਿਤ ਰਮੈਣੀ, ਸ਼ਬਦ, ਗਿਆਨ ਚੌਂਤੀਸਾ, ਕਹਰਾ, ਬਸੰਤ ਅਤੇ ਸਾਖੀ ਦੋਹਿਆਂ ਦਾ ਅਦਭੁਤ ਸੰਗ੍ਰਹਿ।'
                          : language === 'en'
                          ? 'Composed in vivid Sadhukkadi vernacular blending direct prose-verses, Ramainis, rhythmic folk meters (Kahra, Basant), and immortal Sakhis.'
                          : 'सधुक्कड़ी / पंचमेल खिचड़ी भाषा में रमैनी, शबद, ज्ञान चौंतीसा, कहरा, हिंडोला, बसंत और साखी आदि ११ काव्य विधाओं का सजीव संगम।'}
                      </p>
                    </div>
                  </div>

                  {/* Interactive 11 Canonical Sections Directory */}
                  <div className="p-4 rounded-xl border bg-white/60 dark:bg-zinc-900/50 space-y-3" style={{ borderColor: themeStyle.border }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-serif font-black text-sm sm:text-base text-[#8B2500] dark:text-amber-300 flex items-center gap-2">
                        <Library className="w-4 h-4 text-amber-600" />
                        <span>
                          {language === 'pb'
                            ? 'ਬੀਜਕ ਦੇ ਪ੍ਰਮੁੱਖ ੧੧ ਅੰਗ (Canonical 11 Sections)'
                            : language === 'en'
                            ? '11 Canonical Sections of Bijak'
                            : 'बीजक के प्रमुख ११ अंग'}
                        </span>
                      </h4>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={bijakSearchQuery}
                          onChange={(e) => setBijakSearchQuery(e.target.value)}
                          placeholder={language === 'pb' ? 'ਅੰਗ ਖੋਜੋ...' : language === 'en' ? 'Search Bijak section...' : 'बीजक अंग खोजें...'}
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto p-1 custom-scrollbar">
                      {BIJAK_11_SECTIONS.filter((sec) => {
                        if (!bijakSearchQuery.trim()) return true;
                        const q = bijakSearchQuery.toLowerCase();
                        return (
                          sec.title.toLowerCase().includes(q) ||
                          sec.pbTitle.toLowerCase().includes(q) ||
                          sec.enTitle.toLowerCase().includes(q) ||
                          sec.summary.hi.toLowerCase().includes(q) ||
                          String(sec.chapterNumber).includes(q)
                        );
                      }).map((sec) => {
                        const isSelected = selectedChapterId === sec.id;
                        const secTitle = language === 'pb' ? sec.pbTitle : language === 'en' ? sec.enTitle : sec.title;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setSelectedChapterId(sec.id);
                              setActiveVerseIndex(0);
                            }}
                            style={{
                              backgroundColor: isSelected ? theme.stepActiveBg : themeStyle.highlight,
                              borderColor: isSelected ? theme.accentGold : themeStyle.border,
                            }}
                            className={`p-3 rounded-xl border text-left transition hover:border-[#8B2500] flex flex-col justify-between gap-1.5 cursor-pointer ${
                              isSelected ? 'ring-2 ring-amber-500 shadow-sm' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span className="font-serif font-black text-xs text-[#8B2500] dark:text-amber-200 truncate">
                                #{sec.chapterNumber}. {secTitle}
                              </span>
                              <span className="px-2 py-0.5 rounded-md text-[0.625rem] font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0">
                                {sec.canonicalCountLabel[language]}
                              </span>
                            </div>
                            <p className="text-[0.6875rem] font-serif opacity-80 line-clamp-2 leading-snug">
                              {sec.summary[language]}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Kabir Sagar Scripture Overview & Searchable 42 Bodh Chapters Directory (Zero Page Counts) */}
          {selectedGranthSlug === 'kabir-sagar' && (
            <div className="pt-4 border-t border-dashed space-y-4" style={{ borderColor: themeStyle.border }}>
              <div
                onClick={() => setShowKabirSagarOverview(!showKabirSagarOverview)}
                className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#8B2500] dark:text-amber-300" />
                  <span className="font-serif font-black text-sm sm:text-base text-[#8B2500] dark:text-amber-200">
                    {language === 'pb'
                      ? '🌊 ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ ਪਰਿਚਯ ਅਤੇ ੪੨ ਸਾਗਰ-ਬੋਧ ਸੂਚੀ (Overview & 42 Chapters)'
                      : language === 'en'
                      ? '🌊 Sri Kabir Sagar Overview & 42 Bodh Chapters Directory'
                      : '🌊 श्री कबीर सागर ग्रंथ परिचय एवं ४२ सागर-बोध सूची (Overview & 42 Chapters)'}
                  </span>
                </div>
                <span className="text-xs font-bold font-serif px-2.5 py-1 rounded-lg bg-[#8B2500] text-white shrink-0">
                  {showKabirSagarOverview
                    ? (language === 'pb' ? 'ਛੁਪਾਓ' : language === 'en' ? 'Hide' : 'संक्षेप में छुपाएं')
                    : (language === 'pb' ? '੪੨ ਅਧਿਆਇ ਵੇਖੋ' : language === 'en' ? 'View 42 Chapters' : '४२ सागर-बोध सूची देखें')}
                </span>
              </div>

              {showKabirSagarOverview && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* 1. पावन ग्रंथ परिचय */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ' : language === 'en' ? '1. Sacred Granth Overview' : '१. पावन ग्रंथ परिचय'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? '‘ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ’ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਉਹਨਾਂ ਦੇ ਪਰਮ ਸ਼ਿਸ਼ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ਵਿਚਕਾਰ ਹੋਏ ੪੨ ਅਧਿਆਇਆਂ ਦੇ ਦਿਵਯ ਅਧਿਆਤਮਕ ਸੰਵਾਦਾਂ ਦਾ ਪਾਵਨ ਗ੍ਰੰਥ ਹੈ।'
                          : language === 'en'
                          ? '‘Sri Kabir Sagar’ is the 42-part sacred compendium of sublime spiritual dialogues between Satguru Kabir Saheb and His foremost disciple Dhani Dharmadas Saheb.'
                          : '‘श्री कबीर सागर’ सतगुरु कबीर साहेब एवं उनके परम शिष्य धनी धर्मदास साहेब के मध्य हुए दिव्य आध्यात्मिक संवादों का ४२ भागों का विशाल व पावन संग्रह है।'}
                      </p>
                    </div>

                    {/* 2. सृष्टि रचना एवं हंस उद्धार */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੨. ਸ੍ਰਿਸ਼ਟੀ ਰਚਨਾ ਅਤੇ ਹੰਸ ਉਧਾਰ' : language === 'en' ? '2. Creation & Soul Liberation' : '२. सृष्टि रचना एवं हंस उद्धार'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਇਸ ਵਿੱਚ ਅਨਾਦਿ ਸਤਯਲੋਕ, ਸ੍ਰਿਸ਼ਟੀ ਦੀ ਉਤਪਤੀ, ਮਨ ਤੇ ਮਾਇਆ ਦੇ ਜਾਲ ਅਤੇ ਹੰਸ (ਆਤਮਾ) ਦੇ ਅਮਰਲੋਕ ਗਮਨ ਦਾ ਸਪਸ਼ਟ ਰਹੱਸ ਪ੍ਰਗਟ ਕੀਤਾ ਗਿਆ ਹੈ।'
                          : language === 'en'
                          ? 'Reveals the timeless origin in Satyalok, cosmic creation, the veil of Maya and mind, and the gentle path of soul liberation to Amar Lok.'
                          : 'इसमें अनादि सत्यलोक, सृष्टि रचना, मन व माया के बंधन तथा जीवात्मा (हंस) के अमरलोक उद्धार का अत्यंत सरल और स्पष्ट वर्णन प्राप्त होता है।'}
                      </p>
                    </div>

                    {/* 3. मुख्य तत्वज्ञान */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <Target className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੩. ਮੁੱਖ ਤੱਤ-ਗਿਆਨ (ਇੱਕ ਸਤਯਨਾਮ)' : language === 'en' ? '3. Core Philosophy (One Satyanaam)' : '३. मुख्य तत्वज्ञान (एक सत्यनाम)'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਇੱਕ ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ, ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਨ, ਦਇਆ, ਸੱਚਾਈ ਅਤੇ ਨਿਮਰਤਾ ਨੂੰ ਹੀ ਪਰਮ ਕਲਿਆਣ ਦਾ ਸਰਲ ਆਧਾਰ ਦੱਸਿਆ ਗਿਆ ਹੈ।'
                          : language === 'en'
                          ? 'Establishes devotion to the One Imperishable Satyanaam, refuge in the Satguru, compassion, truthfulness, and humility as our royal path.'
                          : 'हम सभी को एक अविनाशी सत्यनाम के सुमिरन, सतगुरु भक्ति, जीव दया, सत्य व विनम्र आचरण के माध्यम से आत्म-कल्याण का पावन संदेश प्राप्त होता है।'}
                      </p>
                    </div>

                    {/* 4. संवाद शैली */}
                    <div className="p-3.5 rounded-xl border bg-[#FFFBF2] dark:bg-amber-950/20 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-[#8B2500] dark:text-amber-300 flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{language === 'pb' ? '੪. ਸੰਵਾਦ ਸ਼ੈਲੀ (ਜਿਗਿਆਸਾ ਤੇ ਸਮਾਧਾਨ)' : language === 'en' ? '4. Satsang Samvad Dialogue Style' : '४. संवाद शैली (जिज्ञासा एवं समाधान)'}</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif opacity-90">
                        {language === 'pb'
                          ? 'ਪ੍ਰਸ਼ਨ-ਉੱਤਰ ਅਤੇ ਦ੍ਰਿਸ਼ਟਾਂਤਾਂ ਦੀ ਸਰਲ ਸੰਵਾਦ ਸ਼ੈਲੀ ਵਿੱਚ ਸਾਧਕ ਦੀ ਹਰ ਸ਼ੰਕਾ ਦਾ ਪਿਆਰ ਭਰਪੂਰ ਸਮਾਧਾਨ ਕੀਤਾ ਗਿਆ ਹੈ।'
                          : language === 'en'
                          ? 'Every spiritual doubt of the seeker is tenderly resolved through clear question-and-answer dialogues and relatable everyday parables.'
                          : 'प्रश्नोत्तर और जीवन के सरल दृष्टांतों की आत्मीय संवाद शैली में साधक की प्रत्येक शंका का मधुर एवं प्रामाणिक समाधान प्रस्तुत है।'}
                      </p>
                    </div>
                  </div>

                  {/* Searchable 42 Bodh Chapters Directory */}
                  <div className="p-4 rounded-xl border bg-white/60 dark:bg-zinc-900/50 space-y-3" style={{ borderColor: themeStyle.border }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-serif font-black text-sm sm:text-base text-[#8B2500] dark:text-amber-300 flex items-center gap-2">
                        <Scroll className="w-4 h-4 text-amber-600" />
                        <span>
                          {language === 'pb'
                            ? '੪੨ ਪਾਵਨ ਸਾਗਰ ਅਤੇ ਬੋਧ ਅਧਿਆਇ'
                            : language === 'en'
                            ? 'Sacred Sagar & Bodh Chapters'
                            : '४२ पावन सागर एवं बोध निर्देशिका'}
                        </span>
                      </h4>
                      <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={kabirSagarSearchQuery}
                          onChange={(e) => setKabirSagarSearchQuery(e.target.value)}
                          placeholder={language === 'pb' ? 'ਸਾਗਰ ਜਾਂ ਬੋਧ ਖੋਜੋ / Search Chapter...' : language === 'en' ? 'Search Sagar or Bodh chapter...' : 'सागर या बोध खोजें / Search Chapter...'}
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto p-1 custom-scrollbar">
                      {KABIR_SAGAR_BODHS.filter((bodh) => {
                        if (!kabirSagarSearchQuery.trim()) return true;
                        const q = kabirSagarSearchQuery.toLowerCase();
                        return (
                          bodh.title.toLowerCase().includes(q) ||
                          bodh.pbTitle.toLowerCase().includes(q) ||
                          bodh.enTitle.toLowerCase().includes(q) ||
                          bodh.summary.hi.toLowerCase().includes(q) ||
                          String(bodh.chapterNumber).includes(q)
                        );
                      }).map((bodh) => {
                        const isSelected = selectedChapterId === bodh.id;
                        const bTitle = language === 'pb' ? bodh.pbTitle : language === 'en' ? bodh.enTitle : bodh.title;
                        return (
                          <button
                            key={bodh.id}
                            type="button"
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setSelectedChapterId(bodh.id);
                              setActiveVerseIndex(0);
                            }}
                            style={{
                              backgroundColor: isSelected ? theme.stepActiveBg : themeStyle.highlight,
                              borderColor: isSelected ? theme.accentGold : themeStyle.border,
                            }}
                            className={`p-3 rounded-xl border text-left transition hover:border-[#8B2500] flex flex-col justify-between gap-1 cursor-pointer ${
                              isSelected ? 'ring-2 ring-amber-500 shadow-sm' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1.5 w-full">
                              <span className="font-serif font-black text-xs text-[#8B2500] dark:text-amber-200 truncate">
                                #{bodh.chapterNumber}. {bTitle}
                              </span>
                              <ChevronRight size={13} className="text-amber-600 shrink-0" />
                            </div>
                            <p className="text-[0.6875rem] font-serif opacity-80 line-clamp-2 leading-snug">
                              {bodh.summary[language]}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Shabdavali Scripture Overview & 10 Thematic Sections Directory */}
          {selectedGranthSlug === 'shabdawali' && (
            <div className="pt-4 border-t border-dashed space-y-4" style={{ borderColor: themeStyle.border }}>
              <div 
                onClick={() => setShowShabdawaliOverview(!showShabdawaliOverview)}
                className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
              >
                <div className="flex items-center gap-2">
                  <Music className="w-5 h-5 text-amber-700" />
                  <span className="font-serif font-black text-sm sm:text-base text-amber-900 dark:text-amber-200">
                    {language === 'pb' ? '📚 ਸ਼ਬਦਾਵਲੀ ਪਰਿਚਯ ਅਤੇ ੧੦ ਮੁੱਖ ਪ੍ਰਕਰਣ (Overview & 10 Sections)' : language === 'en' ? '📚 Shabdavali Overview & 10 Thematic Sections' : '📚 सतगुरु कबीर शब्दावली परिचय एवं १० मुख्य प्रकरण (Overview & 10 Sections)'}
                  </span>
                </div>
                <span className="text-xs font-bold font-serif px-2.5 py-1 rounded-lg bg-amber-600 text-white">
                  {showShabdawaliOverview ? (language === 'pb' ? 'ਛੁਪਾਓ (Hide)' : language === 'en' ? 'Hide' : 'संक्षेप में छुपाएं') : (language === 'pb' ? 'ਵੇਖੋ (Show)' : language === 'en' ? 'View 10 Sections' : '१० प्रकरण सूची देखें')}
                </span>
              </div>

              {showShabdawaliOverview && (
                <div className="space-y-4 animate-fadeIn">
                  {/* 1. Sub-Block: पावन ग्रंथ परिचय */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ' : language === 'en' ? '1. Sacred Granth Overview' : '१. पावन ग्रंथ परिचय'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਰਾਗ-ਬੱਧ ਬਾਣੀ ਅਤੇ ਭਗਤੀ ਪਦਾਂ ਦਾ ਅਲੌਕਿਕ ਭੰਡਾਰ ਹੈ। ਇਸ ਵਿੱਚ ਸੰਸਾਰਕ ਮੋਹ ਨੂੰ ਤੋੜਨ ਵਾਲੀ ਚੇਤਾਵਨੀ, ਅਟੁੱਟ ਗੁਰੂ ਭਗਤੀ, ਸਤਯਨਾਮ ਮਹਿਮਾ, ਪ੍ਰੇਮ-ਬਿਰਹਾ ਅਤੇ ਅਮਰਲੋਕ ਦੇ ਗੂੜ੍ਹ ਰਹੱਸ ਸ਼ਾਮਲ ਹਨ।'
                        : language === 'en'
                        ? 'Satguru Kabir Shabdavali is the sublime canonical anthology of lyrical hymns composed in classical ragas. Through these melodious verses, we explore profound spiritual themes of awakening, unshakeable devotion to the Satguru, the eternal power of Satyanaam, inner longing, and liberation in Amar Lok.'
                        : 'सतगुरु कबीर शब्दावली सतगुरु कबीर साहेब की रागबद्ध वाणी एवं भक्ति पदों का अलौकिक भंडार है। इसमें संसार की नश्वरता को उजागर करने वाले चेतावनी पद, सतगुरु शरणागति, सत्यनाम महिमा, मन-प्रबोध, वैराग्य, प्रेम-विरह, पाखंड खंडन, सुरति-शब्द योग, संत संगति एवं अमरलोक के १० विशद आध्यात्मिक प्रकरण संगृहीत हैं।'}
                    </p>
                  </div>

                  {/* 2. Sub-Block: मुख्य तत्वज्ञान */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੨. ਮੁੱਖ ਤੱਤ-ਗਿਆਨ (ਇੱਕ ਸਤਯਨਾਮ)' : language === 'en' ? '2. Core Philosophy (One Satyanaam)' : '२. मुख्य तत्वज्ञान (एक सत्यनाम)'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਇਸ ਪਾਵਨ ਗ੍ਰੰਥ ਦਾ ਕੇਂਦਰੀ ਧੁਰਾ ਨਿਰਗੁਣ ਨਿਰਾਕਾਰ ਅਖੰਡ ਸਤਯਨਾਮ ਹੈ। ਬਾਹਰੀ ਪਾਖੰਡਾਂ, ਜਾਤ-ਪਾਤ ਅਤੇ ਮਿਥਿਆ ਭੇਖਾਂ ਦਾ ਖੰਡਨ ਕਰਦੇ ਹੋਏ ਸੁਰਤ-ਸ਼ਬਦ ਦੇ ਮੇਲ ਅਤੇ ਹਿਰਦੇ ਦੀ ਸ਼ੁੱਧਤਾ ਨੂੰ ਹੀ ਮੁਕਤੀ ਦਾ ਇਕੋ-ਇਕ ਮਾਰਗ ਦੱਸਿਆ ਗਿਆ ਹੈ।'
                        : language === 'en'
                        ? 'The foundational bedrock of Shabdavali is the unbroken remembrance of the unstruck Satyanaam. Transcending ritualism and dogma, it establishes the union of consciousness (Surati) with the eternal Word (Shabd) within the heart as the true royal path to liberation.'
                        : 'शब्दावली का मूल केंद्र अखंड निःअक्षर सत्यनाम है। इसमें बाह्य पाखंडों, कर्मकांडों और जाति-भेद का खंडन करते हुए सुरति-शब्द योग, श्वास-श्वास सुमिरन और घट के भीतर दिव्य प्रकाश के साक्षात्कार को ही परम कल्याणकारी स्वीकार किया गया है।'}
                    </p>
                  </div>

                  {/* 3. Sub-Block: पठन एवं गायन शैली */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Music className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੩. ਪਠਨ ਅਤੇ ਗਾਇਨ ਸ਼ੈਲੀ' : language === 'en' ? '3. Chanting & Musical Recitation Style' : '३. पठन एवं गायन शैली'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਇਹ ਪਦ ਸ਼ਾਸਤਰੀ ਅਤੇ ਲੋਕ ਰਾਗਾਂ ਵਿੱਚ ਗਾਏ ਜਾਂਦੇ ਹਨ। ਇਹਨਾਂ ਦਾ ਗਾਇਨ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਤੇ ਸੰਧਿਆ ਸਤਿਸੰਗ ਸਮੇਂ ਹਿਰਦੇ ਵਿੱਚ ਅਥਾਹ ਸ਼ਾਂਤੀ, ਵੈਰਾਗ ਅਤੇ ਭਗਤੀ-ਰੰਗ ਪੈਦਾ ਕਰਦਾ ਹੈ।'
                        : language === 'en'
                        ? 'Composed in rhythmic musical meters suitable for morning and evening satsang, these sacred hymns elevate the listener into stillness, devotion, and soulful reflection.'
                        : 'ये पावन पद शास्त्रीय एवं लोक रागों (गौड़ी, रामकली, आसावरी, भैरवी, सोरठ आदि) में गेय हैं। प्रातःकालीन व संध्याकालीन सत्संग में इनका भावपूर्ण गायन अंतःकरण को शांत, एकाग्र और भक्तिरस से परिपूर्ण करता है।'}
                    </p>
                  </div>

                  {/* 4. Sub-Block: १० मुख्य प्रकरण खोज सूची */}
                  <div className="p-4 rounded-xl border bg-white/50 dark:bg-zinc-900/50 space-y-3" style={{ borderColor: themeStyle.border }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                        <Scroll className="w-4 h-4 text-amber-600" />
                        <span>{language === 'pb' ? '੪. ੧੦ ਮੁੱਖ ਪ੍ਰਕਰਣਾਂ ਦੀ ਖੋਜ ਸੂਚੀ' : language === 'en' ? '4. 10 Thematic Sections Directory' : '४. १० मुख्य प्रकरणों की खोज सूची'}</span>
                      </h4>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={shabdawaliSearchQuery}
                          onChange={(e) => setShabdawaliSearchQuery(e.target.value)}
                          placeholder={language === 'pb' ? 'ਪ੍ਰਕਰਣ ਖੋਜੋ...' : language === 'en' ? 'Search section...' : 'प्रकरण खोजें...'}
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto p-1 custom-scrollbar">
                      {currentGranth.chapters.filter(ch => {
                        if (!shabdawaliSearchQuery.trim()) return true;
                        const q = shabdawaliSearchQuery.toLowerCase();
                        return ch.title.hi.toLowerCase().includes(q) || ch.title.pb.toLowerCase().includes(q) || ch.title.en.toLowerCase().includes(q) || ch.id.toLowerCase().includes(q);
                      }).map((ch, idx) => {
                        const isSelectedCh = selectedChapterId === ch.id;
                        return (
                          <button
                            key={ch.id}
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setSelectedChapterId(ch.id);
                              setActiveVerseIndex(0);
                            }}
                            style={{
                              backgroundColor: isSelectedCh ? theme.stepActiveBg : themeStyle.highlight,
                              borderColor: isSelectedCh ? theme.accentGold : themeStyle.border,
                            }}
                            className={`p-2.5 rounded-xl border text-left transition hover:border-amber-600 flex items-center justify-between gap-2 cursor-pointer ${
                              isSelectedCh ? 'ring-2 ring-amber-500 shadow-sm' : ''
                            }`}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold text-[0.6875rem] text-amber-700 mr-1.5">#{idx + 1}</span>
                              <span className="font-serif font-bold text-xs truncate">{ch.title[language] || ch.title.hi}</span>
                            </div>
                            <ChevronRight size={13} className="text-amber-600 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. Sub-Block: स्वाध्याय निर्देश */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੫. ਰੂਹਾਨੀ ਸਵਾਧਿਆਏ ਨਿਰਦੇਸ਼' : language === 'en' ? '5. Spiritual Swadhyay Guidelines' : '५. आध्यात्मिक स्वाध्याय निर्देश'}</span>
                    </h4>
                    <p className="text-xs leading-relaxed font-serif opacity-85">
                      {language === 'pb'
                        ? 'ਹਰ ਰੋਜ਼ ਇੱਕ ਸ਼ਬਦ ਦਾ ਪਾਠ ਕਰੋ, ਉਸਦੇ ਗੂੜ੍ਹ ਭਾਵਾਰਥ ਤੇ ਦੈਨਿਕ ਚਿੰਤਨ ਦਾ ਮਨਨ ਕਰੋ ਅਤੇ ਆਪਣੀ ਸਾਧਨਾ ਡਾਇਰੀ ਵਿੱਚ ਨਿੱਜੀ ਵਿਚਾਰ ਦਰਜ ਕਰੋ।'
                        : language === 'en'
                        ? 'Recite one Shabad daily, contemplate its 5-stage meaning and daily reflection, and record personal spiritual insights in your diary.'
                        : 'नित्य प्रति एक शबद का पाठ करें, उसके ५-चरणीय शब्दार्थ, भावार्थ व दैनिक चिंतन का मनन करें तथा अपनी साधना डायरी में अपने विचार दर्ज करें।'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Granthavali Scripture Overview & 12 Key Ragas & Sections Directory */}
          {selectedGranthSlug === 'granthavali' && (
            <div className="pt-4 border-t border-dashed space-y-4" style={{ borderColor: themeStyle.border }}>
              <div 
                onClick={() => setShowGranthavaliOverview(!showGranthavaliOverview)}
                className="flex items-center justify-between cursor-pointer p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition"
              >
                <div className="flex items-center gap-2">
                  <Scroll className="w-5 h-5 text-amber-700" />
                  <span className="font-serif font-black text-sm sm:text-base text-amber-900 dark:text-amber-200">
                    {language === 'pb' ? '📚 ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਪਰਿਚਯ ਅਤੇ ੧੨ ਮੁੱਖ ਰਾਗ ਤੇ ਅੰਗ (Overview & 12 Chapters)' : language === 'en' ? '📚 Granthavali Overview & 12 Key Ragas/Sections' : '📚 सतगुरु कबीर ग्रंथावली परिचय एवं १२ मुख्य राग व अंग (Overview & 12 Chapters)'}
                  </span>
                </div>
                <span className="text-xs font-bold font-serif px-2.5 py-1 rounded-lg bg-amber-600 text-white">
                  {showGranthavaliOverview ? (language === 'pb' ? 'ਛੁਪਾਓ (Hide)' : language === 'en' ? 'Hide' : 'संक्षेप में छुपाएं') : (language === 'pb' ? 'ਵੇਖੋ (Show)' : language === 'en' ? 'View 12 Sections' : '१२ अध्याय सूची देखें')}
                </span>
              </div>

              {showGranthavaliOverview && (
                <div className="space-y-4 animate-fadeIn">
                  {/* 1. Sub-Block: पावन ग्रंथ परिचय */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ' : language === 'en' ? '1. Sacred Granth Overview' : '१. पावन ग्रंथ परिचय'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਬਾਬੂ ਸ਼ਿਆਮਸੁੰਦਰ ਦਾਸ ਜੀ ਦੁਆਰਾ ਸੰਪਾਦਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦਾ ਸਭ ਤੋਂ ਵੱਡਾ ਇਤਿਹਾਸਕ ਤੇ ਪ੍ਰਮਾਣਿਕ ਖੋਜ ਸੰਗ੍ਰਹਿ ਹੈ। ਇਸ ਵਿੱਚ ਰਾਗ-ਬੱਧ ਪਦਾਵਲੀ, ਪ੍ਰਮਾਣਿਕ ਸਾਖੀਆਂ ਅਤੇ ਰਮੈਣੀਆਂ ਦਾ ਅਮੋਲ ਖ਼ਜ਼ਾਨਾ ਦਰਜ ਹੈ।'
                        : language === 'en'
                        ? 'Satguru Kabir Granthavali is the acclaimed critical edition edited by Babu Shyamsundar Das from ancient manuscripts preserved at Kashi Nagari Pracharini Sabha. It enshrines authentic devotional hymns set to classical ragas, foundational Sakhis, and metaphysical Ramainis.'
                        : 'सतगुरु कबीर ग्रंथावली बाबू श्यामसुंदर दास द्वारा काशी नागरी प्रचारिणी सभा की प्राचीन हस्तलिखित प्रतियों के आधार पर संपादित सतगुरु कबीर साहेब की वाणी का सर्वाधिक प्रामाणिक शोध संकलन है। इसमें राग-बद्ध पदों, साखियों और रमैनियों का त्रिवेणी संगम है।'}
                    </p>
                  </div>

                  {/* 2. Sub-Block: संरचना एवं स्वरूप */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੨. ਸੰਰਚਨਾ ਅਤੇ ਸਰੂਪ (੧੨ ਅਧਿਆਏ)' : language === 'en' ? '2. Structure & Form (12 Sections)' : '२. संरचना एवं स्वरूप (१२ अध्याय)'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਇਸ ਸੰਗ੍ਰਹਿ ਵਿੱਚ ੧੦ ਪ੍ਰਮੁੱਖ ਰਾਗ (ਗੌੜੀ, ਰਾਮਕਲੀ, ਆਸਾ, ਸੋਰਠਿ, ਭੈਰਵ, ਬਿਲਾਵਲ, ਧਨਾਸਰੀ, ਮਾਰੂ, ਕੇਦਾਰਾ-ਸਾਰੰਗ, ਪ੍ਰਭਾਤੀ-ਬਸੰਤ) ਅਤੇ ੨ ਵਿਸ਼ੇਸ਼ ਅੰਗ—ਗ੍ਰੰਥਾਵਲੀ ਸੰਕਲਿਤ ਸਾਖੀਆਂ ਤੇ ਰਮੈਣੀਆਂ ਸ਼ਾਮਲ ਹਨ।'
                        : language === 'en'
                        ? 'The Granthavali is structured into 10 key musical ragas (Gaudi, Ramkali, Asa, Sorathi, Bhairav, Bilawal, Dhanasari, Maru, Kedara/Sarang, Prabhati/Basant) alongside canonical Sakhis and Ramainis, completing 12 master sections.'
                        : 'ग्रंथावली मुख्य रूप से १० शास्त्रीय रागों (गौड़ी, रामकली, आसा, सोरठि, भैरव, बिलावल, धनासरी, मारू, केदारा-सारंग, प्रभाती-बसंत) तथा २ विशिष्ट अध्यायों—ग्रंथावली संकलित साखियों एवं रमैनियों में विभक्त है।'}
                    </p>
                  </div>

                  {/* 3. Sub-Block: मुख्य तत्वज्ञान */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-2" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Compass className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੩. ਮੁੱਖ ਤੱਤ-ਗਿਆਨ (ਇੱਕ ਸਤਯਨਾਮ)' : language === 'en' ? '3. Core Philosophy (One Satyanaam)' : '३. मुख्य तत्वज्ञान (एक सत्यनाम)'}</span>
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed font-serif opacity-90">
                      {language === 'pb'
                        ? 'ਇਸਦਾ ਕੇਂਦਰੀ ਸੰਦੇਸ਼ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ, ਸਹਿਜ ਸਮਾਧੀ, ਦਇਆ, ਨਿਮਰਤਾ ਅਤੇ ਮਨ ਦੇ ਵਿਕਾਰਾਂ ਨੂੰ ਜਿੱਤਣਾ ਹੈ। ਇਹ ਸਾਨੂੰ ਸਿਖਾਉਂਦਾ ਹੈ ਕਿ ਪ੍ਰਭੂ ਸਾਡੇ ਹਿਰਦੇ ਅੰਦਰ ਹੈ, ਬਾਹਰੀ ਕਰਮਕਾਂਡਾਂ ਵਿੱਚ ਨਹੀਂ।'
                        : language === 'en'
                        ? 'Granthavali preaches that the supreme Reality is accessed through one Satyanaam, inner vigilance, egoless humility, and fearless discernment, dismissing outward displays in favor of heart-centered purity.'
                        : 'ग्रंथावली का परम संदेश एक सत्यनाम का श्वास-श्वास सुमिरन, सहज समाधि, आत्म-निरीक्षण और अहंकार का विसर्जन है। यह हमें सिखाता है कि परमात्मा घट-घट में रमण कर रहा है और उसकी प्राप्ति अंतरंग शुद्धि से ही संभव है।'}
                    </p>
                  </div>

                  {/* 4. Sub-Block: १२ मुख्य राग व अंग खोज सूची */}
                  <div className="p-4 rounded-xl border bg-white/50 dark:bg-zinc-900/50 space-y-3" style={{ borderColor: themeStyle.border }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-serif font-black text-sm sm:text-base text-amber-800 dark:text-amber-300 flex items-center gap-2">
                        <Scroll className="w-4 h-4 text-amber-600" />
                        <span>{language === 'pb' ? '੪. ੧੨ ਮੁੱਖ ਰਾਗਾਂ ਤੇ ਅੰਗਾਂ ਦੀ ਖੋਜ ਸੂਚੀ' : language === 'en' ? '4. 12 Key Ragas & Sections Directory' : '४. १२ मुख्य राग व अंग खोज सूची'}</span>
                      </h4>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          value={granthavaliSearchQuery}
                          onChange={(e) => setGranthavaliSearchQuery(e.target.value)}
                          placeholder={language === 'pb' ? 'ਅਧਿਆਇ ਖੋਜੋ...' : language === 'en' ? 'Search chapter...' : 'अध्याय खोजें...'}
                          className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto p-1 custom-scrollbar">
                      {currentGranth.chapters.filter(ch => {
                        if (!granthavaliSearchQuery.trim()) return true;
                        const q = granthavaliSearchQuery.toLowerCase();
                        return ch.title.hi.toLowerCase().includes(q) || ch.title.pb.toLowerCase().includes(q) || ch.title.en.toLowerCase().includes(q) || ch.id.toLowerCase().includes(q);
                      }).map((ch, idx) => {
                        const isSelectedCh = selectedChapterId === ch.id;
                        return (
                          <button
                            key={ch.id}
                            onClick={() => {
                              sacredHaptics.lightTap();
                              setSelectedChapterId(ch.id);
                              setActiveVerseIndex(0);
                            }}
                            style={{
                              backgroundColor: isSelectedCh ? theme.stepActiveBg : themeStyle.highlight,
                              borderColor: isSelectedCh ? theme.accentGold : themeStyle.border,
                            }}
                            className={`p-2.5 rounded-xl border text-left transition hover:border-amber-600 flex items-center justify-between gap-2 cursor-pointer ${
                              isSelectedCh ? 'ring-2 ring-amber-500 shadow-sm' : ''
                            }`}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold text-[0.6875rem] text-amber-700 mr-1.5">#{idx + 1}</span>
                              <span className="font-serif font-bold text-xs truncate">{ch.title[language] || ch.title.hi}</span>
                            </div>
                            <ChevronRight size={13} className="text-amber-600 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. Sub-Block: स्वाध्याय निर्देश */}
                  <div className="p-4 rounded-xl border bg-amber-500/5 space-y-1.5" style={{ borderColor: themeStyle.border }}>
                    <h4 className="font-serif font-black text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? '੫. ਰੂਹਾਨੀ ਸਵਾਧਿਆਏ ਨਿਰਦੇਸ਼' : language === 'en' ? '5. Spiritual Swadhyay Guidelines' : '५. आध्यात्मिक स्वाध्याय निर्देश'}</span>
                    </h4>
                    <p className="text-xs leading-relaxed font-serif opacity-85">
                      {language === 'pb'
                        ? 'ਹਰ ਰੋਜ਼ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਰਾਗ ਪਦਾਵਲੀ ਜਾਂ ਸਾਖੀ ਦਾ ਅਧਿਐਨ ਕਰੋ, ਉਸਦਾ ੫-ਚਰਣੀ ਵਿਸ਼ਲੇਸ਼ਣ ਵਿਚਾਰੋ ਅਤੇ ਸਤਗੁਰੂ ਦੀ ਰਜ਼ਾ ਵਿੱਚ ਜੀਵਨ ਬਤੀਤ ਕਰੋ।'
                        : language === 'en'
                        ? 'Study at least one raga padavali or sakhi daily, contemplate its 5-stage spiritual breakdown, and align daily actions with the grace of the Satguru.'
                        : 'नित्य प्रति कम से कम एक राग पदावली या साखी का स्वाध्याय करें, उसके ५-चरणीय विवेचन का चिंतन करें तथा सतगुरु की पावन स्मृति में जीवन व्यतीत करें।'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Top Moveable / Sticky Quick-Action Bar */}
      <div
        id="master-reader-controls"
        style={{
          backgroundColor: themeStyle.card,
          borderColor: themeStyle.border,
        }}
        className="relative z-20 p-2.5 sm:p-3.5 rounded-2xl border shadow-md backdrop-blur-md bg-opacity-95 transition-all duration-200 flex flex-col gap-2 mx-auto w-full max-w-7xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* 1. Layout Mode Switcher: Continuous vs Parallel vs Page Flip (3-Col Segmented Control) */}
          <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setIsPageFlipMode(false);
                setIsParallelView(false);
                setIsInterlinearView(false);
              }}
              className={`px-2 py-1.5 sm:px-3 sm:py-1 rounded-lg font-bold flex items-center justify-center gap-1 text-[0.6875rem] sm:text-xs transition-all cursor-pointer ${
                !isPageFlipMode && !isParallelView && !isInterlinearView
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-black/5'
              }`}
              title={language === 'pb' ? 'ਨਿਰੰਤਰ ਪਾਠ (Scroll)' : language === 'en' ? 'Continuous Scroll' : 'निरंतर पाठ (Scroll)'}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {language === 'pb' ? '📜 ਨਿਰੰਤਰ' : language === 'en' ? '📜 Scroll' : '📜 निरंतर'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setIsPageFlipMode(false);
                setIsParallelView(true);
                setIsInterlinearView(false);
              }}
              className={`px-2 py-1.5 sm:px-3 sm:py-1 rounded-lg font-bold flex items-center justify-center gap-1 text-[0.6875rem] sm:text-xs transition-all cursor-pointer ${
                isParallelView
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-black/5'
              }`}
              title={language === 'pb' ? 'ਸਮਾਨਾਂਤਰ ਟੀਕਾ (Parallel)' : language === 'en' ? 'Parallel View' : 'समानांतर टीका (Parallel)'}
            >
              <Columns className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {language === 'pb' ? '📖 ਸਮਾਨਾਂਤਰ' : language === 'en' ? '📖 Parallel' : '📖 समानांतर'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setIsParallelView(false);
                setIsInterlinearView(false);
                setIsPageFlipMode(true);
              }}
              className={`px-2 py-1.5 sm:px-3 sm:py-1 rounded-lg font-bold flex items-center justify-center gap-1 text-[0.6875rem] sm:text-xs transition-all cursor-pointer ${
                isPageFlipMode
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-black/5'
              }`}
              title={language === 'pb' ? '੩D ਪੋਥੀ (3D Flip)' : language === 'en' ? '3D Pothi Flip' : '३D पोथी (3D Flip)'}
            >
              <Scroll className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {language === 'pb' ? '🪞 ੩D ਪੋਥੀ' : language === 'en' ? '🪞 3D Flip' : '🪞 ३D पोथी'}
              </span>
            </button>
          </div>

          {/* 2. Top Moveable Quick-Action Icons Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 max-w-full no-scrollbar">
            {/* Theme Icon Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'theme' ? null : 'theme');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                activeQuickPanel === 'theme'
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਥੀਮ ਚੁਣੋ' : language === 'en' ? 'Choose Theme' : 'थीम चुनें'}
            >
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[0.6875rem]">
                {readerTheme === 'mool' && (language === 'pb' ? 'ਮੂਲ' : language === 'en' ? 'Mool' : 'मूल')}
                {readerTheme === 'comfort' && (language === 'pb' ? 'ਸੁਖਦ' : language === 'en' ? 'Comfort' : 'सुखद')}
                {readerTheme === 'pothi' && (language === 'pb' ? 'ਪੋਥੀ' : language === 'en' ? 'Pothi' : 'पोथी')}
                {readerTheme === 'black' && (language === 'pb' ? 'ਬਲੈਕ' : language === 'en' ? 'Black' : 'ब्लैक')}
                {readerTheme === 'netra' && (language === 'pb' ? 'ਨੇਤਰ' : language === 'en' ? 'Netra' : 'नेत्र')}
              </span>
            </button>

            {/* Font & Canvas Width Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'font' ? null : 'font');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                activeQuickPanel === 'font'
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਅੱਖਰ ਆਕਾਰ ਤੇ ਵਿਸਤਾਰ' : language === 'en' ? 'Font Size & Canvas Width' : 'फ़ॉन्ट व विस्तार'}
            >
              <span className="font-serif font-black text-amber-600">A</span>
              <span className="text-[0.6875rem] font-mono">
                {fontSize === 'small' ? 'A-' : fontSize === 'normal' || fontSize === 'medium' ? 'A' : fontSize === 'large' ? 'A+' : fontSize === 'elderly' ? '👵 A+++' : 'A++'} • {widthMode === 'wide' ? '7XL' : '5XL'}
              </span>
            </button>

            {/* Highlighter Icon Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'highlighter' ? null : 'highlighter');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                activeQuickPanel === 'highlighter' || activeHighlightColor
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਹਾਈਲਾਈਟਰ' : language === 'en' ? 'Highlighter' : 'हाइलाइटर'}
            >
              <Highlighter className="w-3.5 h-3.5" />
              {activeHighlightColor && (
                <span
                  style={{
                    backgroundColor: activeHighlightColor === 'saffron' ? '#F59E0B' : activeHighlightColor === 'green' ? '#10B981' : '#FDE047',
                  }}
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-white"
                />
              )}
              <span className="text-[0.6875rem] hidden sm:inline">
                {language === 'pb' ? 'ਹਾਈਲਾਈਟਰ' : language === 'en' ? 'Highlight' : 'हाइलाइटर'}
              </span>
            </button>

            {/* Auto-Scroll Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'autoscroll' ? null : 'autoscroll');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                isAutoPlaying || activeQuickPanel === 'autoscroll'
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਸਵੈ-ਸਕ੍ਰੌਲ' : language === 'en' ? 'Auto-Scroll' : 'स्वतः स्क्रॉल'}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5 animate-pulse" /> : <Play className="w-3.5 h-3.5 text-amber-600" />}
              <span className="text-[0.6875rem]">{autoScrollSpeed}x</span>
            </button>

            {/* Target Count Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'target' ? null : 'target');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                activeQuickPanel === 'target'
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਦੈਨਿਕ ਟੀਚਾ' : language === 'en' ? 'Daily Target' : 'दैनिक लक्ष्य'}
            >
              <Target className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[0.6875rem] font-mono">{dailySakhisDone}/{targetPace}</span>
            </button>

            {/* Interlinear View Toggle */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setIsInterlinearView(!isInterlinearView);
                setIsParallelView(false);
                setIsPageFlipMode(false);
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                isInterlinearView
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਇੰਟਰਲੀਨੀਅਰ ੩-ਭਾਸ਼ਾ ਦਰਸ਼ਨ' : language === 'en' ? 'Interlinear 3-Script View' : 'इंटरलीनियर ३-भाषा दर्शन'}
            >
              <FileText className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[0.6875rem] hidden sm:inline">{language === 'pb' ? 'ਇੰਟਰਲੀਨੀਅਰ' : language === 'en' ? 'Interlinear' : 'इंटरलीनियर'}</span>
            </button>

            {/* Shabdarth & Bhavarth Toggle */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                const next = !showMeaning;
                setShowMeaning(next);
                setIndividualToggle({});
                try {
                  localStorage.setItem('sahebworld_show_bhavarth', String(next));
                  window.dispatchEvent(new CustomEvent('sahebworld_bhavarth_changed', { detail: { show: next } }));
                } catch {}
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                showMeaning
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10 opacity-70'
              }`}
              title={showMeaning ? (language === 'pb' ? 'ਅਰਥ ਛੁਪਾਓ' : language === 'en' ? 'Hide Meanings' : 'व्याख्या छिपाएं') : (language === 'pb' ? 'ਅਰਥ ਦੇਖੋ' : language === 'en' ? 'Show Meanings' : 'व्याख्या देखें')}
            >
              {showMeaning ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span className="text-[0.6875rem] hidden sm:inline">
                {showMeaning
                  ? (language === 'pb' ? 'ਅਰਥ ਸਹਿਤ' : language === 'en' ? 'With Meaning' : 'अर्थ सहित')
                  : (language === 'pb' ? 'ਕੇਵਲ ਮੂਲ' : language === 'en' ? 'Text Only' : 'केवल मूल')}
              </span>
            </button>

            {/* Line Guide Focus Beam */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                const next = !showLineGuide;
                setShowLineGuide(next);
                try {
                  localStorage.setItem('sahebworld_focus_ruler', String(next));
                  window.dispatchEvent(new CustomEvent('sahebworld_focus_ruler_changed', { detail: { active: next } }));
                } catch {}
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                showLineGuide
                  ? 'bg-amber-500/20 text-amber-700 border-amber-500/40 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10 opacity-70'
              }`}
              title={language === 'pb' ? 'ਪੰਕਤੀ ਗਾਈਡ' : language === 'en' ? 'Line Focus Guide' : 'पंक्ति गाइड'}
            >
              <Sliders className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[0.6875rem] hidden sm:inline">{language === 'pb' ? 'ਗਾਈਡ' : language === 'en' ? 'Guide' : 'गाइड'}</span>
            </button>

            {/* Background Dhun Menu Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveQuickPanel(activeQuickPanel === 'dhun' ? null : 'dhun');
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                bgDhun !== 'off' || activeQuickPanel === 'dhun'
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਪਿਛੋਕੜ ਧੁਨ' : language === 'en' ? 'Background Sacred Dhun' : 'पृष्ठभूमि धुन'}
            >
              <Music className="w-3.5 h-3.5" />
              <span className="text-[0.6875rem]">
                {bgDhun === 'off' && (language === 'pb' ? 'ਮਿਊਟ' : language === 'en' ? 'Mute' : 'म्यूट')}
                {bgDhun === 'tanpura' && (language === 'pb' ? 'ਤਾਨਪੂਰਾ' : language === 'en' ? 'Tanpura' : 'तानपुरा')}
                {bgDhun === 'flute' && (language === 'pb' ? 'ਬਾਂਸੁਰੀ' : language === 'en' ? 'Flute' : 'बांसुरी')}
                {bgDhun === 'satyanaam' && (language === 'pb' ? 'ਸਤਯਨਾਮ' : language === 'en' ? 'Satyanaam' : 'सत्यनाम')}
              </span>
            </button>

            {/* Zen Concentration Mode */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setZenMode(!zenMode);
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                zenMode
                  ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਜ਼ੇਨ ਇਕਾਗਰਤਾ ਮੋਡ' : language === 'en' ? 'Zen Focus Mode' : 'ज़ेन एकाग्रता मोड'}
            >
              {zenMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5 text-amber-600" />}
              <span className="text-[0.6875rem] hidden sm:inline">{language === 'pb' ? 'ਜ਼ੇਨ' : language === 'en' ? 'Zen' : 'ज़ेन'}</span>
            </button>

            {/* Divine Breathing Guide Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowBreathingGuide(!showBreathingGuide);
              }}
              className={`px-2.5 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                showBreathingGuide
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 text-inherit border-black/10 dark:border-white/10'
              }`}
              title={language === 'pb' ? 'ਦਿਵਯ ਸੁਆਸ ਚੱਕਰ' : language === 'en' ? 'Sacred Breathing Cycle' : 'दिव्य श्वास चक्र'}
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500" />
              <span className="text-[0.6875rem] hidden sm:inline">{language === 'pb' ? 'ਸ਼ਵਾਸ ਚੱਕਰ' : language === 'en' ? 'Breath' : 'श्वास चक्र'}</span>
            </button>

            {/* Advanced Suite Trigger Button */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                window.dispatchEvent(new CustomEvent('sahebworld_open_advanced_reading_suite'));
              }}
              className="px-2.5 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
              title={language === 'pb' ? 'ਉੱਨਤ ਸਾਧਨ' : language === 'en' ? 'Advanced Reading Suite' : 'उन्नत पठन साधन'}
            >
              <Settings className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-[0.6875rem]">{language === 'pb' ? 'ਉੱਨਤ ਸਾਧਨ' : language === 'en' ? 'Reading Suite' : 'उन्नत साधन'}</span>
            </button>

            {/* Quick Link to Nitnem Gutka Saheb or Sakhi Sangrah */}
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                if (selectedGranthSlug === 'sakhi-sangrah') {
                  setSelectedChapterId('ang-1');
                } else if (onSelectView) {
                  onSelectView('nitnem-gutka');
                } else {
                  setSelectedGranthSlug('nitnem-gutka');
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs hover:scale-105 active:scale-95 cursor-pointer shrink-0"
              title={selectedGranthSlug === 'sakhi-sangrah' ? 'सतगुरु कबीर साखी संग्रह' : (language === 'pb' ? 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ' : language === 'en' ? 'Satguru Kabir Saheb Nitnem Gutka Saheb' : 'सतगुरु कबीर साहेब नितनेम गुटका साहेब')}
            >
              <span>🌹</span>
              <span className="text-[0.6875rem] whitespace-nowrap">
                {selectedGranthSlug === 'sakhi-sangrah'
                  ? (language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ' : language === 'en' ? 'Kabir Sakhi Sangrah' : 'सतगुरु कबीर साखी संग्रह')
                  : (language === 'pb' ? 'ਨਿਤਨੇਮ ਗੁਟਕਾ' : language === 'en' ? 'Nitnem Gutka' : 'नितनेम गुटका साहेब')}
              </span>
            </button>
          </div>
        </div>

        {/* 3. Expandable Interactive Quick Panels */}
        {activeQuickPanel && (
          <div
            style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
            className="p-3 rounded-xl border text-xs animate-fadeIn flex flex-wrap items-center justify-between gap-3 shadow-inner"
          >
            {/* Theme Panel */}
            {activeQuickPanel === 'theme' && (
              <div className="flex flex-wrap items-center gap-1.5 w-full">
                <span className="font-bold text-amber-700 mr-2 flex items-center gap-1">
                  <Palette size={14} />
                  <span>{language === 'pb' ? 'ਥੀਮ ਚੁਣੋ:' : language === 'en' ? 'Choose Theme:' : 'थीम चुनें:'}</span>
                </span>
                {(['mool', 'comfort', 'pothi', 'black', 'netra'] as ReaderCustomTheme[]).map((thm) => (
                  <button
                    key={thm}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      changeReaderTheme(thm);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-serif font-bold text-xs transition cursor-pointer ${
                      readerTheme === thm ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    {thm === 'mool' && (language === 'pb' ? 'ਮੂਲ' : language === 'en' ? 'Mool' : 'मूल')}
                    {thm === 'comfort' && (language === 'pb' ? 'ਸੁਖਦ' : language === 'en' ? 'Comfort' : 'सुखद')}
                    {thm === 'pothi' && (language === 'pb' ? 'ਪੋਥੀ' : language === 'en' ? 'Pothi' : 'पोथी')}
                    {thm === 'black' && (language === 'pb' ? 'ਬਲੈਕ' : language === 'en' ? 'Black' : 'ब्लैक')}
                    {thm === 'netra' && (language === 'pb' ? 'ਨੇਤਰ' : language === 'en' ? 'Netra' : 'नेत्र')}
                  </button>
                ))}
              </div>
            )}

            {/* Font Size, Line Height, Script Face & Canvas Width Panel */}
            {activeQuickPanel === 'font' && (
              <div className="flex flex-col gap-3 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-amber-700 mr-1 flex items-center gap-1">
                    <Sliders size={14} />
                    <span>{language === 'pb' ? 'ਅੱਖਰ ਆਕਾਰ:' : language === 'en' ? 'Font Size:' : 'फ़ॉन्ट आकार:'}</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={1}
                    value={getFontSizeIndex(fontSize)}
                    onChange={(e) => {
                      sacredHaptics.lightTap();
                      const newFs = getFontSizeFromIndex(Number(e.target.value));
                      handleSetLocalFontSize(newFs);
                    }}
                    className="w-24 sm:w-36 h-2 bg-amber-200 dark:bg-amber-900 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                  {(['small', 'normal', 'large', 'xlarge', 'elderly'] as ReaderFontSize[]).map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        handleSetLocalFontSize(fs);
                      }}
                      className={`min-h-[38px] sm:min-h-[30px] px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                        fontSize === fs || (fs === 'normal' && fontSize === 'medium') || (fs === 'xlarge' && fontSize === 'xl')
                          ? 'bg-[#8B2500] text-white shadow-xs'
                          : 'bg-black/5 hover:bg-black/10'
                      }`}
                    >
                      {fs === 'small' && (language === 'pb' ? 'A- (ਛੋਟਾ)' : language === 'en' ? 'A- (Small)' : 'A- (छोटा)')}
                      {fs === 'normal' && (language === 'pb' ? 'A (ਮੱਧਮ)' : language === 'en' ? 'A (Medium)' : 'A (मध्यम)')}
                      {fs === 'large' && (language === 'pb' ? 'A+ (ਵੱਡਾ)' : language === 'en' ? 'A+ (Large)' : 'A+ (बड़ा)')}
                      {fs === 'xlarge' && (language === 'pb' ? 'A++ (ਵਿਸ਼ਾਲ)' : language === 'en' ? 'A++ (XL)' : 'A++ (विशाल)')}
                      {fs === 'elderly' && (language === 'pb' ? '👵 A+++ (ਬਜ਼ੁਰਗ)' : language === 'en' ? '👵 A+++ (Senior)' : '👵 A+++ (बुजुर्ग)')}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/10 dark:border-white/10">
                  {/* Line Spacing Controls (1x - 2x) */}
                  <div className="flex flex-wrap items-center gap-1.5 list-none">
                    <span className="font-bold text-amber-700 mr-1">{language === 'pb' ? 'ਲਾਈਨ ਅੰਤਰਾਲ:' : language === 'en' ? 'Line Spacing:' : 'पंक्ति अंतराल:'}</span>
                    {LINE_HEIGHT_PRESETS.map((lh) => (
                      <button
                        key={lh.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setLineHeight(lh.id);
                        }}
                        className={`min-h-[38px] sm:min-h-[30px] px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                          lineHeight === lh.id ||
                          (lh.id === '1x' && lineHeight === 'small') ||
                          (lh.id === '1.5x' && lineHeight === 'medium') ||
                          (lh.id === '2x' && lineHeight === 'large')
                            ? 'bg-[#8B2500] text-white shadow-xs'
                            : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {lh.label}
                      </button>
                    ))}
                  </div>

                  {/* 7-Option Font Style Selector & Canvas Width */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap items-center gap-1 bg-black/5 dark:bg-white/5 p-1 rounded-lg">
                      {FONT_STYLE_OPTIONS.map((ff) => (
                        <button
                          key={ff.id}
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setFontStyle(ff.id);
                          }}
                          className={`min-h-[34px] sm:min-h-[28px] px-2.5 py-1 rounded-md font-bold text-xs transition cursor-pointer ${
                            readerFontStyle === ff.id ? 'bg-[#8B2500] text-white shadow-xs' : 'hover:bg-black/10'
                          }`}
                        >
                          <span className={ff.previewClass}>{ff.icon} {ff.label[lang] || ff.label.hi}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-amber-700">{language === 'pb' ? 'ਕੈਨਵਸ:' : language === 'en' ? 'Width:' : 'विस्तार:'}</span>
                      {[
                        { id: 'wide', label: language === 'pb' ? 'ਵਿਸ਼ਾਲ 7XL' : language === 'en' ? 'Wide 7XL' : '7XL' },
                        { id: 'medium', label: language === 'pb' ? 'ਮੱਧਮ 5XL' : language === 'en' ? 'Medium 5XL' : '5XL' },
                      ].map((wObj) => (
                        <button
                          key={wObj.id}
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setWidthMode(wObj.id as any);
                          }}
                          className={`min-h-[38px] sm:min-h-[30px] px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                            widthMode === wObj.id ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                          }`}
                        >
                          {wObj.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Highlighter Swatches Panel */}
            {activeQuickPanel === 'highlighter' && (
              <div className="flex flex-wrap items-center gap-2.5 w-full">
                <span className="font-bold text-amber-700 mr-1">{language === 'pb' ? 'ਹਾਈਲਾਈਟਰ ਰੰਗ:' : language === 'en' ? 'Highlighter Color:' : 'हाइलाइटर रंग:'}</span>
                {(['saffron', 'green', 'yellow'] as HighlightColor[]).map((clr) => (
                  <button
                    key={clr}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setActiveHighlightColor(activeHighlightColor === clr ? null : clr);
                    }}
                    style={{
                      backgroundColor: clr === 'saffron' ? '#F59E0B' : clr === 'green' ? '#10B981' : '#FDE047',
                    }}
                    className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs ${
                      activeHighlightColor === clr ? 'ring-2 ring-amber-600 scale-105 text-black' : 'opacity-85 hover:opacity-100 text-black'
                    }`}
                  >
                    <span>●</span>
                    <span>
                      {clr === 'saffron'
                        ? (language === 'pb' ? 'ਕੇਸਰੀ' : language === 'en' ? 'Saffron' : 'केसरिया')
                        : clr === 'green'
                        ? (language === 'pb' ? 'ਹਰਾ' : language === 'en' ? 'Green' : 'हरा')
                        : (language === 'pb' ? 'ਪੀਲਾ' : language === 'en' ? 'Yellow' : 'पीला')}
                    </span>
                  </button>
                ))}
                {activeHighlightColor && (
                  <button
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setActiveHighlightColor(null);
                    }}
                    className="px-2.5 py-1 rounded-lg font-bold text-xs bg-black/10 hover:bg-black/20 text-gray-700 cursor-pointer"
                  >
                    {language === 'pb' ? 'ਰੱਦ ਕਰੋ' : language === 'en' ? 'Cancel' : 'रद्द करें'}
                  </button>
                )}
                <span className="text-[0.6875rem] opacity-75 ml-auto">
                  {language === 'pb' ? '(ਰੰਗ ਚੁਣ ਕੇ ਕਿਸੇ ਵੀ ਪਦ ਤੇ ਕਲਿੱਕ ਕਰੋ)' : language === 'en' ? '(Pick a color, then tap any verse to highlight)' : '(रंग चुनकर किसी भी पद्य पर क्लिक करें)'}
                </span>
              </div>
            )}

            {/* Auto-Scroll & Speed Panel */}
            {activeQuickPanel === 'autoscroll' && (
              <div className="flex flex-wrap items-center justify-between gap-3 w-full">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      sacredHaptics.lightTap();
                      if (isAutoPlaying) {
                        stopMode7AutoScroll(false);
                      } else {
                        startMode7AutoScroll();
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                      isAutoPlaying ? 'bg-[#8B2500] text-white animate-pulse' : 'bg-black/10 hover:bg-black/20'
                    }`}
                  >
                    {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
                    <span>
                      {isAutoPlaying
                        ? (language === 'pb' ? 'ਸਕ੍ਰੋਲ ਰੋਕੋ' : language === 'en' ? 'Pause Scroll' : 'स्क्रॉल रोकें')
                        : (language === 'pb' ? 'ਸਕ੍ਰੋਲ ਸ਼ੁਰੂ ਕਰੋ' : language === 'en' ? 'Start Scroll' : 'स्क्रॉल शुरू करें')}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-1 flex-wrap">
                  <span className="font-bold text-amber-700 mr-1">{language === 'pb' ? 'ਗਤੀ:' : language === 'en' ? 'Speed:' : 'गति:'}</span>
                  {AUTO_SCROLL_SPEED_PRESETS.map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setAutoScrollSpeed(spd);
                      }}
                      className={`px-2 py-1 rounded-md font-bold text-xs transition cursor-pointer ${
                        autoScrollSpeed === spd ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Target Pace Panel */}
            {activeQuickPanel === 'target' && (
              <div className="flex flex-wrap items-center gap-2 w-full">
                <span className="font-bold text-amber-700 mr-1">
                  {language === 'pb'
                    ? `ਦੈਨਿਕ ਪਾਠ ਟੀਚਾ (${dailySakhisDone}/${targetPace}):`
                    : language === 'en'
                    ? `Daily Reading Goal (${dailySakhisDone}/${targetPace}):`
                    : `दैनिक पठन लक्ष्य (${dailySakhisDone}/${targetPace}):`}
                </span>
                {([5, 11, 21, 51, 108] as ReaderTarget[]).map((tgt) => (
                  <button
                    key={tgt}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setTargetPace(tgt);
                      try {
                        localStorage.setItem('sahebworld_target_pace', String(tgt));
                        window.dispatchEvent(new CustomEvent('sahebworld_target_pace_changed', { detail: { target: tgt } }));
                      } catch {}
                    }}
                    className={`px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                      targetPace === tgt ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    {tgt} {language === 'pb' ? 'ਪਦ' : language === 'en' ? 'Verses' : 'पद्य'}
                  </button>
                ))}
              </div>
            )}

            {/* Background Dhun Panel */}
            {activeQuickPanel === 'dhun' && (
              <div className="flex flex-wrap items-center gap-2 w-full">
                <span className="font-bold text-amber-700 mr-1 flex items-center gap-1">
                  <Music size={14} />
                  <span>{language === 'pb' ? 'ਪਾਵਨ ਧੁਨ:' : language === 'en' ? 'Sacred Background Dhun:' : 'पावन पृष्ठभूमि धुन:'}</span>
                </span>
                {(['off', 'tanpura', 'flute', 'satyanaam'] as (DhunSoundType | 'off')[]).map((snd) => (
                  <button
                    key={snd}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      handleSelectDhun(snd);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                      bgDhun === snd ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    {snd === 'off' && (language === 'pb' ? '🔇 ਮਿਊਟ' : language === 'en' ? '🔇 Mute' : '🔇 म्यूट')}
                    {snd === 'tanpura' && (language === 'pb' ? '🪕 ਤਾਨਪੂਰਾ' : language === 'en' ? '🪕 Tanpura' : '🪕 तानपुरा')}
                    {snd === 'flute' && (language === 'pb' ? '🪈 ਬਾਂਸੁਰੀ' : language === 'en' ? '🪈 Flute' : '🪈 बांसुरी')}
                    {snd === 'satyanaam' && (language === 'pb' ? '🌹 ਸਤਯਨਾਮ ਧੁਨ' : language === 'en' ? '🌹 Satyanaam Dhun' : '🌹 सत्यनाम धुन')}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Advanced Reading Suite Modal (उन्नत पठन साधन) */}
      {showAdvancedSuiteModal && (
        <div
          onClick={() => setShowAdvancedSuiteModal(false)}
          className="saheb-modal-backdrop bg-black/60 backdrop-blur-sm animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border, color: themeStyle.text }}
            className="saheb-modal-dialog border-2 shadow-2xl backdrop-blur-xl"
          >
            {/* Pinned Header */}
            <div className="flex flex-wrap items-center justify-between border-b px-4 py-3 gap-2 shrink-0" style={{ borderColor: themeStyle.border }}>
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-600 shrink-0">
                  <Settings size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif font-black text-base sm:text-lg text-amber-900 dark:text-amber-200 truncate">
                    {language === 'pb' ? 'ਉੱਨਤ ਪਠਨ ਸਾਧਨ' : language === 'en' ? 'Advanced Reading Suite' : 'उन्नत पठन साधन'}
                  </h3>
                  <p className="text-[0.6875rem] opacity-75 font-serif truncate">
                    {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਗ੍ਰੰਥਾਵਲੀ ਅਧਿਐਨ ਕੰਟਰੋਲ' : language === 'en' ? 'Satguru Kabir Saheb Granthavali Study Controls' : 'सतगुरु कबीर साहेब ग्रन्थावली समग्र स्वाध्याय नियंत्रण'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvancedSuiteModal(false)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <ArrowLeft size={16} />
                <span>{language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back' : 'वापस जाएं'}</span>
              </button>
            </div>

            {/* Pinned Modal Tabs Navigation */}
            <div className="px-4 pt-3 pb-2 border-b shrink-0" style={{ borderColor: themeStyle.border }}>
              <div className="flex items-center gap-2 p-1 rounded-2xl bg-black/5 dark:bg-white/5 border" style={{ borderColor: themeStyle.border }}>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSuiteActiveTab('controls');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    suiteActiveTab === 'controls'
                      ? 'bg-[#8B2500] text-white shadow-sm'
                      : 'hover:bg-black/5 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <Sliders size={15} />
                  <span>{language === 'pb' ? 'ਪਠਨ ਸਾਧਨ' : language === 'en' ? 'Controls' : 'पठन साधन'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSuiteActiveTab('history');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer relative ${
                    suiteActiveTab === 'history'
                      ? 'bg-[#8B2500] text-white shadow-sm'
                      : 'hover:bg-black/5 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <RotateCcw size={15} />
                  <span>{language === 'pb' ? 'ਪਠਨ ਇਤਿਹਾਸ' : language === 'en' ? 'History' : 'पठन इतिहास'}</span>
                  {readingHistory.length > 0 && (
                    <span className={`px-1.5 py-0.5 text-[0.625rem] rounded-full font-bold ${
                      suiteActiveTab === 'history' ? 'bg-white text-amber-900' : 'bg-[#8B2500] text-white'
                    }`}>
                      {readingHistory.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="saheb-modal-body space-y-6 overscroll-contain custom-scrollbar">
            {/* TAB 1: READING CONTROLS & 9 SACRED READING MODES */}
            {suiteActiveTab === 'controls' && (
              <div className="space-y-6">
                
                {/* 👑 9 SACRED READING MODES SELECTOR */}
                <div className="p-4 rounded-3xl border-2 border-amber-500/30 bg-amber-500/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📖</span>
                      <h4 className="font-serif font-black text-xs sm:text-sm text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                        {language === 'pb' ? '੯ ਪਾਵਨ ਪਾਠ ਮੋਡ' : language === 'en' ? '9 Sacred Reading Modes' : '९ प्रकार के पावन पाठ मोड'}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#8B2500] text-white text-[0.625rem] font-bold font-mono">
                      9 MODES
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      {
                        id: 'scroll',
                        icon: '📜',
                        titleHi: '१. निरंतर स्क्रॉल मोड',
                        titlePb: '੧. ਨਿਰੰਤਰ ਸਕ੍ਰੋਲ ਮੋਡ',
                        titleEn: '1. Continuous Scroll',
                        active: !isPageFlipMode && !isParallelView && !zenMode && !isLarivaarMode && !isAutoPlaying,
                        action: () => {
                          setIsPageFlipMode(false);
                          setIsParallelView(false);
                          setIsInterlinearView(false);
                          setZenMode(false);
                          setIsLarivaarMode(false);
                          stopMode7AutoScroll(true);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'flip',
                        icon: '📖',
                        titleHi: '२. ३D पोथी पन्ना मोड',
                        titlePb: '੨. ੩D ਪੋਥੀ ਪੰਨਾ ਮੋਡ',
                        titleEn: '2. 3D Pothi Page Flip',
                        active: isPageFlipMode,
                        action: () => {
                          setIsPageFlipMode(true);
                          setIsParallelView(false);
                          setIsInterlinearView(false);
                          setZenMode(false);
                          stopMode7AutoScroll(false);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'parallel',
                        icon: '📊',
                        titleHi: '३. समानांतर तुलना मोड',
                        titlePb: '੩. ਸਮਾਨਾਂਤਰ ਤੁਲਨਾ ਮੋਡ',
                        titleEn: '3. Parallel Comparison',
                        active: isParallelView,
                        action: () => {
                          setIsParallelView(true);
                          setIsPageFlipMode(false);
                          setIsInterlinearView(false);
                          setZenMode(false);
                          stopMode7AutoScroll(false);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'zen',
                        icon: '🧘',
                        titleHi: '४. सहज पाठ (ज़ेन मोड)',
                        titlePb: '੪. ਜੇਨ ਇਕਾਗਰਤਾ ਮੋਡ',
                        titleEn: '4. Zen Focus Mode',
                        active: zenMode,
                        action: () => {
                          setZenMode(!zenMode);
                          stopMode7AutoScroll(false);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'larivaar',
                        icon: '🪷',
                        titleHi: '५. लारीवार अखंड पाठ',
                        titlePb: '੫. ਲਾਰੀਵਾਰ ਅਖੰਡ ਪਾਠ',
                        titleEn: '5. Larivaar Akhand Mode',
                        active: isLarivaarMode,
                        action: () => {
                          setIsLarivaarMode(!isLarivaarMode);
                          stopMode7AutoScroll(false);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'visraam',
                        icon: '🎯',
                        titleHi: '६. विश्राम हाइलाइट',
                        titlePb: '੬. ਵਿਸ਼ਰਾਮ ਹਾਈਲਾਈਟ',
                        titleEn: '6. Visraam Pause Marks',
                        active: isVisraamHighlightEnabled,
                        action: () => {
                          setIsVisraamHighlightEnabled(!isVisraamHighlightEnabled);
                          stopMode7AutoScroll(false);
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'autoplay',
                        icon: '⚡',
                        titleHi: '७. स्वतः स्क्रॉल एवं श्वास',
                        titlePb: '੭. ਸਵੈ-ਸਕ੍ਰੋਲ ਤੇ ਸੁਆਸ',
                        titleEn: '7. Auto-Scroll & Breath',
                        active: isAutoPlaying,
                        action: () => {
                          if (isAutoPlaying) {
                            stopMode7AutoScroll(false);
                          } else {
                            setIsPageFlipMode(false);
                            setZenMode(false);
                            startMode7AutoScroll();
                          }
                          setShowAdvancedSuiteModal(false);
                        },
                      },
                      {
                        id: 'swadhyay',
                        icon: '📚',
                        titleHi: '८. ११-चरणीय स्वाध्याय',
                        titlePb: '੮. ੧੧-ਚਰਣ ਸਵਾਧਿਆਇ',
                        titleEn: '8. 11-Step Swadhyay Study',
                        active: false,
                        action: () => {
                          setShowAdvancedSuiteModal(false);
                          if (onSelectView) onSelectView('swadhyay');
                        },
                      },
                      {
                        id: 'akhand-path',
                        icon: '🔱',
                        titleHi: '९. अखंड साखी पाठ मोड',
                        titlePb: '੯. ਅਖੰਡ ਸਾਖੀ ਪਾਠ ਮੋਡ',
                        titleEn: '9. Akhand Sakhi Path',
                        active: false,
                        action: () => {
                          setShowAdvancedSuiteModal(false);
                          if (onSelectView) onSelectView('akhand-path');
                        },
                      },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          mode.action();
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                          mode.active
                            ? 'bg-[#8B2500] text-white border-[#7C1D00] font-bold shadow-xs'
                            : 'bg-white/80 dark:bg-zinc-800/80 border-gray-200 dark:border-zinc-700 text-gray-800 dark:text-gray-200 hover:border-amber-400'
                        }`}
                      >
                        <span className="text-xl shrink-0">{mode.icon}</span>
                        <span className="font-serif font-black text-xs block truncate">
                          {language === 'pb' ? mode.titlePb : language === 'en' ? mode.titleEn : mode.titleHi}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 🌙 Night Mode Toggle Card */}
                <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#8B2500] text-white flex items-center justify-center shadow-xs">
                        <Moon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-black text-xs sm:text-sm text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                          {language === 'pb' ? 'ਰਾਤਰੀ ਪਠਨ ਮੋਡ' : language === 'en' ? 'Night Study Mode' : 'रात्रि पठन मोड'}
                        </h4>
                        <p className="text-[0.6875rem] opacity-75 font-serif">
                          {language === 'pb' ? 'ਗਹਿਰਾ ਸੇਪੀਆ ਤੇ ਨੇਤਰ ਸੁਰੱਖਿਆ ਨਾਈਟ ਥੀਮ' : language === 'en' ? 'Deep Sepia & Eye-Comfort dark themes for night reading' : 'अंधेरे में पठन हेतु गहरा सेपिया व नेत्र-सुरक्षा डार्क थीम'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleNightMode()}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm ${
                        isNightMode || readerTheme === 'deep_sepia' || readerTheme === 'midnight'
                          ? 'bg-[#8B2500] text-white'
                          : 'bg-black/10 hover:bg-black/20 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      {isNightMode || readerTheme === 'deep_sepia' || readerTheme === 'midnight' ? <Moon size={15} /> : <Sun size={15} />}
                      <span>
                        {isNightMode || readerTheme === 'deep_sepia' || readerTheme === 'midnight'
                          ? (language === 'pb' ? '🌙 ਰਾਤਰੀ ਮੋਡ ਚਾਲੂ' : language === 'en' ? '🌙 Night Active' : '🌙 रात्रि मोड चालू')
                          : (language === 'pb' ? '☀️ ਦਿਨ ਮੋਡ ਚਾਲੂ' : language === 'en' ? '☀️ Day Active' : '☀️ दिन मोड चालू')}
                      </span>
                    </button>
                  </div>

                  {/* Night Theme Presets */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-black/5 dark:border-white/5">
                    <span className="text-xs font-serif font-bold text-amber-800 dark:text-amber-300">
                      {language === 'pb' ? 'ਨਾਈਟ ਰੰਗ ਰੂਪ:' : language === 'en' ? 'Night Theme Preset:' : 'रात्रि रंग स्वरूप:'}
                    </span>
                    {[
                      { id: 'deep_sepia', label: language === 'pb' ? '🤎 ਗਹਿਰਾ ਸੇਪੀਆ' : language === 'en' ? '🤎 Deep Sepia' : '🤎 गहरा सेपिया' },
                      { id: 'midnight', label: language === 'pb' ? '🌑 ਮਿਡਨਾਈਟ ਡਾਰਕ' : language === 'en' ? '🌑 Midnight Dark' : '🌑 मिडनाइट' },
                      { id: 'black', label: language === 'pb' ? '🖤 ਬਲੈਕ' : language === 'en' ? '🖤 Pure Black' : '🖤 ब्लैक' },
                    ].map((nt) => (
                      <button
                        key={nt.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          changeReaderTheme(nt.id as any);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-serif font-bold transition cursor-pointer ${
                          readerTheme === nt.id ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {nt.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* ⏱️ Reading Time Remaining Indicator Card */}
                <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#8B2500] text-white flex items-center justify-center shadow-xs">
                        <Timer className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-black text-xs sm:text-sm text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                          {language === 'pb' ? 'ਅਨੁਮਾਨਿਤ ਬਾਕੀ ਪਠਨ ਸਮਾਂ' : language === 'en' ? 'Estimated Reading Time Left' : 'शेष पठन समय इंडिकेटर'}
                        </h4>
                        <p className="text-[0.6875rem] opacity-75 font-serif">
                          {language === 'pb' ? 'ਤੁਹਾਡੀ ਪਠਨ ਗਤੀ ਦੇ ਆਧਾਰ ਤੇ ਗਣਨਾ ਕੀਤਾ ਗਿਆ' : language === 'en' ? 'Calculated dynamically from verse count and your pace' : 'आपकी औसत पठन गति व साखी की लम्बाई पर आधारित'}
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-xl bg-[#8B2500] text-white font-black text-xs shadow-xs font-mono">
                      ~{estimatedReadingMinsRemaining} {language === 'pb' ? 'ਮਿੰਟ ਬਾਕੀ' : language === 'en' ? 'min left' : 'मिनट शेष'}
                    </span>
                  </div>

                  {/* Progress Bar & Details */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[0.6875rem] font-serif font-bold text-amber-900 dark:text-amber-200">
                      <span>📖 {currentChapter?.title[language] || currentChapter?.title.hi}</span>
                      <span>{activeVerseIndex + 1} / {filteredVerses.length} {language === 'pb' ? 'ਪਦ' : language === 'en' ? 'Verses' : 'पद्य'} ({chapterReadingProgressPercent}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 transition-all duration-300 rounded-full"
                        style={{ width: `${chapterReadingProgressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Adjustable WPM Speed Setting */}
                  <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5 text-xs">
                    <span className="font-serif font-bold text-amber-800 dark:text-amber-300">
                      {language === 'pb' ? 'ਪਠਨ ਗਤੀ:' : language === 'en' ? 'Reading Speed:' : 'पठन गति:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[
                        { wpm: 100, label: language === 'pb' ? 'ਧੀਮੀ (100 wpm)' : language === 'en' ? 'Slow (100 wpm)' : 'धीमी (100 wpm)' },
                        { wpm: 140, label: language === 'pb' ? 'ਮੱਧਮ (140 wpm)' : language === 'en' ? 'Medium (140 wpm)' : 'मध्यम (140 wpm)' },
                        { wpm: 180, label: language === 'pb' ? 'ਤੇਜ਼ (180 wpm)' : language === 'en' ? 'Fast (180 wpm)' : 'तीव्र (180 wpm)' },
                      ].map((s) => (
                        <button
                          key={s.wpm}
                          type="button"
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setReadingWpm(s.wpm);
                            try {
                              localStorage.setItem('sahebworld_reading_wpm', String(s.wpm));
                            } catch (e) {
                              console.error(e);
                            }
                          }}
                          className={`px-2 py-0.5 rounded-lg text-[0.6875rem] font-bold transition cursor-pointer ${
                            readingWpm === s.wpm ? 'bg-[#8B2500] text-white shadow-xs' : 'bg-black/5 hover:bg-black/10'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 🔊 Text-to-Speech (TTS) Card */}
                <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#8B2500] text-white flex items-center justify-center shadow-xs">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-black text-xs sm:text-sm text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                          {language === 'pb' ? 'ਟੈਕਸਟ ਟੂ ਸਪੀਚ (TTS)' : language === 'en' ? 'Text-to-Speech Audio (TTS)' : 'पाठ वाणी वाचन (TTS)'}
                        </h4>
                        <p className="text-[0.6875rem] opacity-75 font-serif">
                          {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਬਾਣੀ ਦਾ ਸ਼ੁੱਧ ਉਚਾਰਨ ਸ਼੍ਰਵਣ ਕਰੋ' : language === 'en' ? 'Listen to clear audio recitation of Satguru Kabir Bani' : 'सतगुरु कबीर साहेब पावन वाणी का वाचन श्रवण करें'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleFullRecitation}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm ${
                        isSpeaking || isFullRecitationActive
                          ? 'bg-[#8B2500] text-white animate-pulse'
                          : 'bg-[#8B2500] text-white hover:bg-amber-700'
                      }`}
                    >
                      {isSpeaking || isFullRecitationActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
                      <span>
                        {isSpeaking || isFullRecitationActive
                          ? (language === 'pb' ? 'ਵਾਚਣ ਰੋਕੋ' : language === 'en' ? 'Stop Audio' : 'वाचन रोकें')
                          : (language === 'pb' ? 'ਬਾਣੀ ਸੁਣੋ' : language === 'en' ? 'Listen Bani' : 'वाणी श्रवण करें')}
                      </span>
                    </button>
                  </div>

                  {(isSpeaking || isFullRecitationActive) && (
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-serif font-bold flex items-center gap-2 animate-fadeIn">
                      <Sparkles className="w-4 h-4 text-amber-600 animate-spin" />
                      <span>
                        {language === 'pb'
                          ? `🔊 ਪਾਵਨ ਬਾਣੀ ਵਾਚਣ ਚੱਲ ਰਿਹਾ ਹੈ... (ਪਦ #${activeVerseIndex + 1})`
                          : language === 'en'
                          ? `🔊 Sacred audio recitation active... (Verse #${activeVerseIndex + 1})`
                          : `🔊 पावन वाणी वाचन जारी है... (पद्य #${activeVerseIndex + 1})`}
                      </span>
                    </div>
                  )}
                </div>

                {/* 🖍️ Highlighting Feature Card */}
                <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#8B2500] text-white flex items-center justify-center shadow-xs">
                        <Highlighter className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif font-black text-xs sm:text-sm text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                          {language === 'pb' ? 'ਹਾਈਲਾਈਟਰ ਸਾਧਨ' : language === 'en' ? 'Verse Highlighter Tool' : 'हाइलाइटर साधन'}
                        </h4>
                        <p className="text-[0.6875rem] opacity-75 font-serif">
                          {language === 'pb' ? 'ਮਨਪਸੰਦ ਪਦਾਂ ਨੂੰ ਵੱਖ-ਵੱਖ ਰੰਗਾਂ ਨਾਲ ਸੁਰੱਖਿਅਤ ਕਰੋ' : language === 'en' ? 'Highlight and save favorite verses in custom sacred colors' : 'साखियों व पदों को अपनी पसंद के पावन रंगों में हाइलाइट करें'}
                        </p>
                      </div>
                    </div>

                    {totalGranthHighlightsCount > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 text-[0.625rem] font-bold border border-amber-500/30">
                        {totalGranthHighlightsCount} {language === 'pb' ? 'ਸੁਰੱਖਿਅਤ' : language === 'en' ? 'Saved' : 'सहेजे गए'}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['saffron', 'green', 'yellow'] as HighlightColor[]).map((clr) => (
                      <button
                        key={clr}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setActiveHighlightColor(activeHighlightColor === clr ? null : clr);
                        }}
                        style={{
                          backgroundColor: clr === 'saffron' ? '#F59E0B' : clr === 'green' ? '#10B981' : '#FDE047',
                        }}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 text-black transition cursor-pointer shadow-xs ${
                          activeHighlightColor === clr ? 'ring-2 ring-amber-600 scale-105' : 'opacity-85 hover:opacity-100'
                        }`}
                      >
                        <span>●</span>
                        <span>
                          {clr === 'saffron'
                            ? (language === 'pb' ? 'ਕੇਸਰੀ' : language === 'en' ? 'Saffron' : 'केसरिया')
                            : clr === 'green'
                            ? (language === 'pb' ? 'ਹਰਾ' : language === 'en' ? 'Green' : 'हरा')
                            : (language === 'pb' ? 'ਪੀਲਾ' : language === 'en' ? 'Yellow' : 'पीला')}
                        </span>
                      </button>
                    ))}

                    {activeHighlightColor && (
                      <button
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setActiveHighlightColor(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-black/10 hover:bg-black/20 text-xs font-bold font-serif cursor-pointer"
                      >
                        {language === 'pb' ? 'ਰੱਦ ਕਰੋ' : language === 'en' ? 'Turn Off' : 'हाइलाइटर बंद करें'}
                      </button>
                    )}
                  </div>

                  <p className="text-[0.6875rem] opacity-75 font-serif italic">
                    {language === 'pb'
                      ? '💡 ਰੰਗ ਚੁਣ ਕੇ ਕਿਸੇ ਵੀ ਪਦ ਤੇ ਟੈਪ ਕਰਨ ਨਾਲ ਉਹ ਰੰਗੀਨ ਹੋ ਜਾਵੇਗਾ।'
                      : language === 'en'
                      ? '💡 Select a color above and tap any verse to highlight it.'
                      : '💡 रंग चुनकर स्क्रीन पर किसी भी साखी/पद्य पर टैप करने से वह तुरंत हाइलाइट हो जाएगा।'}
                  </p>
                </div>

                {/* Fast Jump to Nitnem Gutka Saheb Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#7C1D00] via-[#8B2500] to-[#9A3412] text-white space-y-2 shadow-md">
                  <div className="flex items-center gap-2 font-serif font-black text-sm sm:text-base">
                    <span>🌹</span>
                    <span>{language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ' : language === 'en' ? 'Satguru Kabir Saheb Nitnem Gutka Saheb' : 'सतगुरु कबीर साहेब नितनेम गुटका साहेब'}</span>
                  </div>
                  <p className="text-xs text-amber-100 leading-relaxed font-serif">
                    {language === 'pb'
                      ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਤਯ ਪਾਠ, ਅਸਤੁਤੀ, ਆਰਤੀ, ਚਾਲੀਸਾ ਤੇ ਸੰਪੂਰਨ ਗ੍ਰੰਥ ਸੰਗ੍ਰਹਿ।'
                      : language === 'en'
                      ? 'Daily liturgy, Astuti prayers, Aarti, Chalisa & complete Granth collection.'
                      : 'सतगुरु कबीर साहेब नित्य पाठ, अस्तुति, आरती, चालीसा एवं समग्र पावन ग्रन्थ संग्रह।'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdvancedSuiteModal(false);
                      if (onSelectView) {
                        onSelectView('nitnem-gutka');
                      } else {
                        setSelectedGranthSlug('nitnem-gutka');
                      }
                    }}
                    className="px-4 py-2 bg-white text-amber-900 rounded-xl font-bold text-xs hover:bg-amber-50 transition shadow cursor-pointer active:scale-95"
                  >
                    {language === 'pb' ? 'ਗੁਟਕਾ ਸਾਹੇਬ ਖੋਲ੍ਹੋ →' : language === 'en' ? 'Open Nitnem Gutka →' : 'नितनेम गुटका साहेब खोलें →'}
                  </button>
                </div>

                {/* Font Size Slider (Font Akaar Slider) */}
                <div className="p-4 rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders size={15} />
                      <span>{language === 'pb' ? 'ਅੱਖਰ ਆਕਾਰ ਸਲਾਈਡਰ:' : language === 'en' ? 'Font Size Slider:' : 'फ़ॉन्ट आकार स्लाइडर:'}</span>
                    </label>
                    <span className="text-xs font-black px-2 py-0.5 rounded bg-[#8B2500] text-white">
                      {fontSize === 'small' && (language === 'pb' ? 'A- (ਛੋਟਾ 14px)' : language === 'en' ? 'A- (Small 14px)' : 'A- (छोटा 14px)')}
                      {fontSize === 'normal' && (language === 'pb' ? 'A (ਮੱਧਮ 16px)' : language === 'en' ? 'A (Medium 16px)' : 'A (मध्यम 16px)')}
                      {fontSize === 'large' && (language === 'pb' ? 'A+ (ਵੱਡਾ 18px)' : language === 'en' ? 'A+ (Large 18px)' : 'A+ (बड़ा 18px)')}
                      {fontSize === 'xlarge' && (language === 'pb' ? 'A++ (ਵਿਸ਼ਾਲ 22px)' : language === 'en' ? 'A++ (Extra Large 22px)' : 'A++ (विशाल 22px)')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300">A-</span>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      step={1}
                      value={getFontSizeIndex(fontSize)}
                      onChange={(e) => {
                        sacredHaptics.lightTap();
                        const newFs = getFontSizeFromIndex(Number(e.target.value));
                        handleSetLocalFontSize(newFs);
                      }}
                      className="w-full h-2 bg-amber-200 dark:bg-amber-900 rounded-lg appearance-none cursor-pointer accent-amber-600"
                    />
                    <span className="text-base font-bold text-amber-800 dark:text-amber-300">A++</span>
                  </div>

                  {/* Live Sample Text Preview */}
                  <div className="p-2.5 rounded-xl border text-center font-serif transition-all" style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}>
                    <p className={`font-bold text-amber-900 dark:text-amber-100 ${
                      fontSize === 'small' ? 'text-xs sm:text-sm' :
                      fontSize === 'normal' ? 'text-sm sm:text-base' :
                      fontSize === 'large' ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                    }`}>
                      {language === 'pb' ? '॥ ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਅਮਰ ਬਾਣੀ ॥' : language === 'en' ? '|| Satguru Kabir Saheb Sacred Eternal Bani ||' : '॥ सतगुरु कबीर साहेब पावन अमर वाणी ॥'}
                    </p>
                  </div>
                </div>

                {/* Reading Modes Summary */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
                    {language === 'pb' ? 'ਪਠਨ ਵਿਧਾ:' : language === 'en' ? 'Reading Mode:' : 'पठन विधा:'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'scroll', label: language === 'pb' ? '📜 ਨਿਰੰਤਰ' : language === 'en' ? '📜 Continuous' : '📜 निरंतर' },
                      { id: 'parallel', label: language === 'pb' ? '📖 ਸਮਾਨਾਂਤਰ' : language === 'en' ? '📖 Parallel' : '📖 समानांतर' },
                      { id: 'flip', label: language === 'pb' ? '🪞 ੩D ਪੋਥੀ' : language === 'en' ? '🪞 3D Pothi' : '🪞 ३D पोथी' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setIsInterlinearView(false);
                          if (m.id === 'scroll') {
                            setIsPageFlipMode(false);
                            setIsParallelView(false);
                          } else if (m.id === 'parallel') {
                            setIsPageFlipMode(false);
                            setIsParallelView(true);
                          } else {
                            setIsParallelView(false);
                            setIsPageFlipMode(true);
                          }
                          setShowAdvancedSuiteModal(false);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer text-center ${
                          (m.id === 'scroll' && !isPageFlipMode && !isParallelView) ||
                          (m.id === 'parallel' && isParallelView) ||
                          (m.id === 'flip' && isPageFlipMode)
                            ? 'bg-[#8B2500] text-white border-amber-600 shadow-xs'
                            : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme & Canvas Width */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 block">
                      {language === 'pb' ? 'ਥੀਮ ਰੰਗ:' : language === 'en' ? 'Theme Color:' : 'थीम रंग:'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {([
                        { id: 'mool', pb: 'ਮੂਲ', en: 'Original', hi: 'मूल' },
                        { id: 'comfort', pb: 'ਆਰਾਮਦਾਇਕ', en: 'Comfort', hi: 'आरामदायक' },
                        { id: 'pothi', pb: 'ਪੋਥੀ', en: 'Pothi', hi: 'पोथी' },
                        { id: 'black', pb: 'ਕਾਲਾ', en: 'Dark', hi: 'गहरा' },
                        { id: 'netra', pb: 'ਨੇਤਰ ਸੁਰੱਖਿਆ', en: 'Eye Care', hi: 'नेत्र रक्षा' },
                      ] as { id: ReaderCustomTheme; pb: string; en: string; hi: string }[]).map((thm) => (
                        <button
                          key={thm.id}
                          onClick={() => changeReaderTheme(thm.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                            readerTheme === thm.id ? 'bg-[#8B2500] text-white' : 'bg-black/5 hover:bg-black/10'
                          }`}
                        >
                          {thm[language]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-amber-800 dark:text-amber-300 block">
                      {language === 'pb' ? 'ਕੈਨਵਸ ਵਿਸਤਾਰ:' : language === 'en' ? 'Canvas Width:' : 'कैनवास विस्तार:'}
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setWidthMode('wide')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          widthMode === 'wide' ? 'bg-[#8B2500] text-white border-amber-600' : 'bg-black/5'
                        }`}
                      >
                        {language === 'pb' ? 'ਵਿਸ਼ਾਲ 7XL' : language === 'en' ? 'Wide 7XL' : 'विशाल 7XL'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setWidthMode('medium')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          widthMode === 'medium' ? 'bg-[#8B2500] text-white border-amber-600' : 'bg-black/5'
                        }`}
                      >
                        {language === 'pb' ? 'ਮੱਧਮ 5XL' : language === 'en' ? 'Medium 5XL' : 'मध्यम 5XL'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: READING HISTORY (LAST 10 SAKHIS / GRANTHA SEGMENTS) */}
            {suiteActiveTab === 'history' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: themeStyle.border }}>
                  <div>
                    <h4 className="font-serif font-bold text-sm sm:text-base text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                      <BookMarked className="w-4 h-4 text-amber-600" />
                      <span>{language === 'pb' ? 'ਹਾਲ ਹੀ ਵਿੱਚ ਪੜ੍ਹੇ ਗਏ ੧੦ ਪਾਵਨ ਅੰਗ' : language === 'en' ? 'Last 10 Sacred Readings' : 'हाल ही में पढ़े गए १० पावन साखी व ग्रन्थ खंड'}</span>
                    </h4>
                    <p className="text-[0.6875rem] opacity-75 font-serif">
                      {language === 'pb' ? 'ਤੁਰੰਤ ਮੁੜ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਕਿਸੇ ਵੀ ਖੰਡ ਤੇ ਕਲਿੱਕ ਕਰੋ' : language === 'en' ? 'Tap any section for quick resumption' : 'त्वरित पुनरारंभ के लिए किसी भी खंड पर टैप करें'}
                    </p>
                  </div>

                  {readingHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setReadingHistory([]);
                        try {
                          localStorage.removeItem('sahebworld_reading_history');
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                      className="text-[0.6875rem] font-bold text-red-600 hover:text-red-700 underline cursor-pointer"
                    >
                      {language === 'pb' ? 'ਇਤਿਹਾਸ ਮਿਟਾਓ' : language === 'en' ? 'Clear History' : 'इतिहास साफ़ करें'}
                    </button>
                  )}
                </div>

                {readingHistory.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl border space-y-3" style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}>
                    <BookOpen className="w-10 h-10 mx-auto opacity-40 text-amber-600" />
                    <p className="text-xs sm:text-sm font-serif font-semibold opacity-75">
                      {language === 'pb'
                        ? 'ਅਜੇ ਤੱਕ ਕੋਈ ਪਠਨ ਇਤਿਹਾਸ ਦਰਜ ਨਹੀਂ ਹੈ। ਗ੍ਰੰਥ ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ!'
                        : language === 'en'
                        ? 'No reading history yet. Start studying a sacred Granth!'
                        : 'अभी तक कोई पठन इतिहास दर्ज नहीं है। पावन ग्रन्थ स्वाध्याय आरंभ करें!'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                    {readingHistory.map((item, idx) => {
                      const formattedTime = new Date(item.accessedAt).toLocaleString(
                        language === 'pb' ? 'pa-IN' : language === 'en' ? 'en-US' : 'hi-IN',
                        { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }
                      );

                      const isCurrent = item.granthSlug === selectedGranthSlug && item.chapterId === selectedChapterId;

                      return (
                        <div
                          key={`${item.id}-${idx}`}
                          onClick={() => {
                            sacredHaptics.lightTap();
                            setSelectedGranthSlug(item.granthSlug);
                            setSelectedChapterId(item.chapterId);
                            setShowAdvancedSuiteModal(false);
                          }}
                          style={{
                            backgroundColor: isCurrent ? themeStyle.badgeBg : themeStyle.highlight,
                            borderColor: isCurrent ? '#F59E0B' : themeStyle.border,
                          }}
                          className={`p-3.5 rounded-2xl border transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 shadow-xs ${
                            isCurrent ? 'ring-2 ring-amber-500/40' : ''
                          }`}
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded text-[0.625rem] font-black bg-[#8B2500] text-white shrink-0">
                                #{idx + 1}
                              </span>
                              <span className="text-xs font-serif font-black text-amber-700 dark:text-amber-300 truncate">
                                {item.granthTitle[language] || item.granthTitle.hi}
                              </span>
                              {isCurrent && (
                                <span className="px-2 py-0.5 rounded-full text-[0.625rem] font-bold bg-green-600 text-white shrink-0">
                                  {language === 'pb' ? 'ਮੌਜੂਦਾ' : language === 'en' ? 'Current' : 'वर्तमान'}
                                </span>
                              )}
                            </div>

                            <h5 className="font-serif font-bold text-xs sm:text-sm text-amber-900 dark:text-amber-100 truncate">
                              📖 {item.chapterTitle[language] || item.chapterTitle.hi}
                            </h5>

                            <span className="text-[0.625rem] font-mono opacity-60 block">
                              🕒 {formattedTime}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-serif font-bold shrink-0 transition flex items-center gap-1 shadow-xs"
                          >
                            <span>{language === 'pb' ? 'ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ' : language === 'en' ? 'Resume' : 'पुनः पढ़ें'}</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </div>

            {/* Pinned Footer */}
            <div className="px-4 py-3 border-t flex justify-end shrink-0" style={{ borderColor: themeStyle.border }}>
              <button
                type="button"
                onClick={() => setShowAdvancedSuiteModal(false)}
                className="px-5 py-2 rounded-xl bg-[#8B2500] text-white font-bold text-xs hover:bg-amber-700 transition cursor-pointer shadow flex items-center gap-1.5"
              >
                <ArrowLeft size={16} />
                <span>{language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Go Back' : 'वापस जाएं'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Divine Tranquility Breathing Circle */}
      {showBreathingGuide && (
        <div
          style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
          className="p-5 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 animate-fadeIn relative overflow-hidden shadow-md"
        >
          {/* Top light gradient aura strip */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 opacity-80" />

          <div className="flex-1 space-y-2 text-center md:text-left">
            <span style={{ color: theme.sacredMaroon }} className="text-xs font-black uppercase tracking-widest flex items-center justify-center md:justify-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>{breathingLabels.title}</span>
            </span>
            <p style={{ color: themeStyle.text }} className="text-xs sm:text-sm max-w-xl leading-relaxed opacity-75">
              {breathingLabels.subtitle}
            </p>
            
            {/* Ambient Info indicator */}
            <div className="inline-flex items-center gap-1.5 text-[0.625rem] sm:text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 mt-1" style={{ color: theme.sacredMaroon }}>
              <Timer className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '12s' }} />
              <span>{breathingLabels.footer}</span>
            </div>
          </div>

          {/* Breathing Circle Column */}
          <div className="flex flex-col items-center justify-center shrink-0 w-full md:w-auto relative min-h-[140px] px-4">
            {/* Glowing background halo */}
            <div 
              className="absolute rounded-full blur-2xl opacity-15 transition-all duration-[4000ms] ease-in-out bg-amber-500"
              style={{
                width: breathPhase === 'inhale' || breathPhase === 'hold' ? '160px' : '80px',
                height: breathPhase === 'inhale' || breathPhase === 'hold' ? '160px' : '80px',
              }}
            />

            {/* Interactive breathing circle */}
            <div
              className="rounded-full flex flex-col items-center justify-center transition-all duration-[4000ms] ease-in-out shadow-lg relative border border-amber-300/30"
              style={{
                width: breathPhase === 'inhale' || breathPhase === 'hold' ? '130px' : '95px',
                height: breathPhase === 'inhale' || breathPhase === 'hold' ? '130px' : '95px',
                backgroundColor: theme.stepActiveBg,
                boxShadow: breathPhase === 'hold' || breathPhase === 'inhale' 
                  ? '0 0 25px rgba(245, 158, 11, 0.25)' 
                  : '0 0 8px rgba(245, 158, 11, 0.05)',
              }}
            >
              {/* Breath phase labels */}
              <span 
                style={{ color: theme.sacredMaroon }} 
                className="text-xs sm:text-sm font-bold tracking-wider font-serif transition-opacity duration-500 text-center px-1"
              >
                {breathPhase === 'inhale' && breathingLabels.inhale}
                {breathPhase === 'hold' && breathingLabels.hold}
                {breathPhase === 'exhale' && breathingLabels.exhale}
                {breathPhase === 'hold-out' && breathingLabels.holdOut}
              </span>
              
              <span 
                className="text-[0.5625rem] font-black tracking-widest mt-1 block uppercase text-amber-600"
              >
                {language === 'pb' ? 'ਸਤਯਨਾਮ' : language === 'hi' ? 'सत्यनाम' : 'Satyanaam'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Active Chapter Details & Search */}
      {currentChapter && (
        <div
          style={{
            backgroundColor: themeStyle.card,
            borderColor: themeStyle.border,
          }}
          className="p-4 sm:p-5 rounded-2xl border shadow-md space-y-3"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-lg sm:text-xl font-bold font-serif text-amber-600 break-words leading-tight">
                {currentChapter.title[language]}
              </h4>
              <p className="text-xs opacity-75 font-serif break-words">
                {currentChapter.subtitle[language]}
              </p>
            </div>

            {/* Quick In-Chapter Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
              <input
                id="granth-verse-search"
                type="text"
                placeholder={t.searchVersePlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  backgroundColor: themeStyle.highlight,
                  borderColor: themeStyle.border,
                  color: themeStyle.text,
                }}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Verses Reading View: 3D Page Flip vs Parallel View vs Continuous Scroll */}
      {isPageFlipMode ? (
        /* SKEUOMORPHIC 3D PAGE FLIP STYLE MODE */
        <div className={`mx-auto w-full transition-all duration-300 ${getWidthClass(widthMode)} space-y-6 sm:space-y-8`}>
          {/* Top Page Flip Controls Bar */}
          <div
            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
            className="p-3 sm:p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => {
                sacredHaptics.mysticFlip();
                setPageFlipIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={pageFlipIndex === 0}
              className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                pageFlipIndex === 0
                  ? 'opacity-40 cursor-not-allowed'
                  : 'bg-[#8B2500] text-white border-amber-500 hover:scale-105 active:scale-95 shadow-sm'
              }`}
            >
              <ChevronLeft size={16} />
              <span>{language === 'pb' ? 'ਪਿਛਲਾ ਪੰਨਾ' : language === 'en' ? 'Prev Page' : 'पिछला पन्ना'}</span>
            </button>

            <div className="text-center font-serif">
              <span className="text-xs sm:text-base font-black text-amber-600 tracking-wide block">
                📖 {language === 'pb' ? 'ਪਾਵਨ ਪੋਥੀ ਪੰਨਾ' : language === 'en' ? 'Sacred Pothi Page' : 'पावन पोथी पन्ना'} {pageFlipIndex + 1} / {filteredVerses.length}
              </span>
              <span className="text-[0.625rem] sm:text-xs opacity-75 font-serif">
                {currentChapter?.title[language]}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.mysticFlip();
                setPageFlipIndex((prev) => Math.min(filteredVerses.length - 1, prev + 1));
              }}
              disabled={pageFlipIndex >= filteredVerses.length - 1}
              className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer ${
                pageFlipIndex >= filteredVerses.length - 1
                  ? 'opacity-40 cursor-not-allowed'
                  : 'bg-[#8B2500] text-white border-amber-500 hover:scale-105 active:scale-95 shadow-sm'
              }`}
            >
              <span>{language === 'pb' ? 'ਅਗਲਾ ਪੰਨਾ' : language === 'en' ? 'Next Page' : 'अगला पन्ना'}</span>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Skeuomorphic 3D Pothi Open Book Layout */}
          {(() => {
            const verse = filteredVerses[pageFlipIndex] || filteredVerses[0];
            if (!verse) {
              if (!searchQuery.trim() && rawChapterBodyLines.length > 0) {
                return (
                  <div
                    style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
                    className="p-6 sm:p-10 rounded-3xl border shadow-md space-y-3 text-center"
                  >
                    <h4 className="text-lg sm:text-xl font-bold font-serif text-amber-700 dark:text-amber-300">
                      {currentChapter?.title[language] || currentChapter?.title.hi}
                    </h4>
                    <div
                      style={{ color: themeStyle.text }}
                      className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} space-y-2.5 ${fontStyle.verse} font-bold`}
                    >
                      {rawChapterBodyLines.map((line, lIdx) => (
                        <p key={`pf-raw-${lIdx}`}>{line}</p>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            }
            const isThisSpeaking = speakingVerseId === verse.id;
            const highlight = userHighlights[`${selectedGranthSlug}:${verse.id}`]?.color;

            const highlightBg = highlight === 'saffron'
              ? 'rgba(245, 158, 11, 0.18)'
              : highlight === 'green'
              ? 'rgba(16, 185, 129, 0.18)'
              : highlight === 'yellow'
              ? 'rgba(253, 224, 71, 0.28)'
              : undefined;

            return (
              <div 
                style={{ perspective: '1600px' }}
                className="w-full py-2"
              >
                <motion.div
                  key={`pothi-3d-${verse.id}-${pageFlipIndex}`}
                  initial={{ rotateY: 15, opacity: 0.88, scale: 0.98 }}
                  animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                  exit={{ rotateY: -15, opacity: 0.88, scale: 0.98 }}
                  transition={{ type: 'spring', damping: 24, stiffness: 260 }}
                  style={{
                    backgroundColor: themeStyle.card,
                    borderColor: themeStyle.border,
                    transformStyle: 'preserve-3d',
                  }}
                  className="rounded-3xl border-2 shadow-2xl relative overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]"
                >
                  {/* Skeuomorphic Book Spine Gutter & Sacred Red Binding Thread */}
                  <div className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-6 z-20 pointer-events-none">
                    {/* Spine Shadow Gradient */}
                    <div className="w-full h-full bg-gradient-to-r from-black/15 via-black/30 to-black/15 dark:from-white/5 dark:via-white/10 dark:to-white/5" />
                    {/* Red Sacred Thread */}
                    <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[3px] bg-red-600/60 shadow-sm" />
                    {/* Golden Stitches */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-amber-400 border border-amber-600 shadow-xs" />
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-amber-400 border border-amber-600 shadow-xs" />
                  </div>

                  {/* Curled Paper Corner Accent (Top Right) */}
                  <div className="absolute top-0 right-0 w-12 h-12 pointer-events-none z-10 overflow-hidden">
                    <div className="w-16 h-16 bg-gradient-to-bl from-amber-400/40 via-amber-200/20 to-transparent transform rotate-45 translate-x-8 -translate-y-8 border-b border-l border-amber-500/40 shadow-sm" />
                  </div>

                  {/* LEFT PAGE: Invocation, Chapter Title & Sacred Wisdom */}
                  <div
                    style={{ backgroundColor: themeStyle.highlight }}
                    className="md:col-span-5 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-amber-900/10 dark:border-amber-100/10 flex flex-col justify-between relative"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: themeStyle.border }}>
                        <span className="text-xs font-black font-serif text-amber-700 uppercase tracking-widest">
                          {currentGranth.shortTitle[language]}
                        </span>
                        <span className="text-[0.6875rem] font-mono opacity-70">
                          {language === 'pb' ? 'ਪੰਨਾ' : language === 'en' ? 'Page' : 'पन्ना'} {pageFlipIndex + 1}
                        </span>
                      </div>

                      <div className="pt-2 text-center space-y-2">
                        <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center shadow-inner">
                          <Crown className="w-7 h-7 text-amber-600" />
                        </div>
                        <h4 className="font-serif font-black text-lg text-amber-800 dark:text-amber-300">
                          {currentChapter?.title[language]}
                        </h4>
                        <p className="text-xs font-serif opacity-80 italic">
                          {currentChapter?.subtitle[language]}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs font-serif text-center space-y-1">
                        <span className="font-bold text-amber-700 block">
                          {language === 'pb' ? '।।ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ।।' : language === 'en' ? '|| Saheb Bandagi Saheb ||' : '।।साहेब बंदगी साहेब।।'}
                        </span>
                        <p className="opacity-85 text-[0.6875rem]">
                          {language === 'pb' 
                            ? 'ਸੁਰਤਿ ਨੂੰ ਸ਼ਬਦ ਵਿੱਚ ਲੀਨ ਕਰੋ। ਪਦ ਦੇ ਗੂੜ੍ਹ ਸ਼ਬਦਾਂ ਤੇ ਕਲਿੱਕ ਕਰਕੇ ਅਧਿਆਤਮਕ ਰਹੱਸ ਜਾਣੋ।' 
                            : language === 'en' 
                            ? 'Merge attention in the Word. Click on words to reveal deeper spiritual essence.' 
                            : 'सुरति को शब्द में लीन करें। पद्य के गूढ़ शब्दों पर क्लिक कर उनका आध्यात्मिक रहस्य जानें।'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-amber-500/20 flex items-center justify-between text-xs font-serif">
                      <span className="text-amber-700 font-bold">
                        {language === 'pb' ? 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਬਾਣੀ' : language === 'en' ? 'Satguru Kabir Bani' : 'सतगुरु कबीर वाणी'}
                      </span>
                      <span className="opacity-70">
                        {language === 'pb' ? 'ਸਤਯਲੋਕ ਪ੍ਰਕਾਸ਼ਨ' : language === 'en' ? 'Satyalok Publication' : 'सत्यलोक प्रकाशन'}
                      </span>
                    </div>
                  </div>

                  {/* RIGHT PAGE: The Sacred Verse, Calligraphy & Tika */}
                  <div
                    style={{ backgroundColor: highlightBg || themeStyle.card }}
                    className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 relative"
                  >
                    <div className="space-y-4">
                      {/* Verse Header Actions */}
                      <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: themeStyle.border }}>
                        <div className="flex items-center gap-2">
                          <span
                            style={{ backgroundColor: themeStyle.badgeBg }}
                            className="px-3 py-1 rounded-lg text-xs font-black font-serif text-amber-800 dark:text-amber-200 border border-amber-500/30"
                          >
                            {getVerseTypeLabel(verse.type, verse.id, language)} #{pageFlipIndex + 1}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Audio Recite */}
                          <button
                            type="button"
                            onClick={() => handleSpeakVerse(verse)}
                            className={`p-2 rounded-xl transition cursor-pointer ${
                              isThisSpeaking ? 'bg-[#8B2500] text-white animate-pulse' : 'hover:bg-black/5 text-gray-700 dark:text-gray-200'
                            }`}
                            title={language === 'pb' ? 'ਬਾਣੀ ਪਾਠ ਆਡੀਓ' : language === 'en' ? 'Audio Recite' : 'वाणी पाठ ऑडियो'}
                          >
                            <Volume2 size={16} />
                          </button>
                          {/* Copy */}
                          <button
                            type="button"
                            onClick={() => handleCopyVerse(verse)}
                            className="p-2 rounded-xl hover:bg-black/5 text-gray-700 dark:text-gray-200 transition cursor-pointer"
                            title={language === 'pb' ? 'ਕਾਪੀ ਕਰੋ' : language === 'en' ? 'Copy' : 'प्रतिलिपि बनाएं'}
                          >
                            {copiedId === verse.id ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                          </button>
                          {/* Save to Diary */}
                          <button
                            type="button"
                            onClick={() => handleSaveVerseToDiary(verse)}
                            className="p-2 rounded-xl hover:bg-black/5 text-gray-700 dark:text-gray-200 transition cursor-pointer"
                            title={language === 'pb' ? 'ਡਾਇਰੀ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਕਰੋ' : language === 'en' ? 'Save to Diary' : 'डायरी में सहेजें'}
                          >
                            {diarySavedId === verse.id ? <CheckCircle2 size={16} className="text-amber-600" /> : <Bookmark size={16} />}
                          </button>
                        </div>
                      </div>

                      {verse.dialogues && verse.dialogues.length > 0 ? (
                        renderKabirSagarSamvad(verse, { columnMode: 'full' })
                      ) : (
                        <>
                          {/* Main Sacred Verse Lines (Interactive Sandhukkari Words) */}
                          {(() => {
                            const primaryLines = getEffectiveVerseLines(verse, language);
                            const hiLines = verse.lines.hi || [];
                            return (
                              <div className={`space-y-3 py-2 text-center md:text-left ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-black ${fontStyle.verse}`} style={{ color: themeStyle.text }}>
                                {primaryLines.map((line, lIdx) => (
                                  <p key={lIdx} className="leading-relaxed drop-shadow-2xs">
                                    {renderInteractiveLine(line)}
                                  </p>
                                ))}
                                {language === 'en' &&
                                  hiLines.length > 0 &&
                                  hiLines.join('\n') !== primaryLines.join('\n') && (
                                    <div className="pt-2 mt-2 border-t border-amber-500/15 space-y-1.5 opacity-90">
                                      {hiLines.map((line, lIdx) => (
                                        <p key={`en-dev-${lIdx}`} className="leading-relaxed text-[0.92em]">
                                          {renderInteractiveLine(line)}
                                        </p>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            );
                          })()}

                          {/* Word-by-Word Shabdarth Pills */}
                          {(() => {
                            const shabdarthList =
                              (verse.shabdarth?.[language]?.length ? verse.shabdarth[language] : verse.shabdarth?.hi) || [];
                            if (!shabdarthList || shabdarthList.length === 0) return null;
                            return (
                              <div
                                style={{ backgroundColor: themeStyle.badgeBg, borderColor: themeStyle.border }}
                                className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'}`}
                              >
                                <span className="font-bold text-amber-700 block text-[0.6875rem] uppercase tracking-wider">
                                  {language === 'pb' ? 'ਅੱਖਰੀ ਅਰਥ (ਸ਼ਬਦਾਰਥ):' : language === 'en' ? 'Glossary (Word Meanings):' : t.shabdarthLabel}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {shabdarthList.map((sh, sIdx) => {
                                    const displayWord =
                                      language === 'pb'
                                        ? ((sh as any).wordPb || sh.word)
                                        : language === 'en'
                                        ? ((sh as any).wordEn || sh.word)
                                        : sh.word;
                                    const displayMeaning = sh.meaning;
                                    return (
                                      <span key={sIdx} className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-[0.6875rem]">
                                        <strong className="text-amber-800 dark:text-amber-200">{displayWord}:</strong> {displayMeaning}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Detailed Bhavarth Box */}
                          {verse.bhavarth && (verse.bhavarth[language] || verse.bhavarth.hi) && (
                            <div
                              style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
                              className={`p-4 rounded-2xl border text-xs sm:text-sm ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} leading-relaxed`}
                            >
                              <div className="font-bold text-amber-600 mb-1 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{language === 'pb' ? 'ਪਾਵਨ ਭਾਵਾਰਥ:' : language === 'en' ? 'Divine Exegesis:' : 'पावन भावार्थ:'}</span>
                              </div>
                              <p style={{ color: themeStyle.text }} className="opacity-95">
                                {verse.bhavarth[language] || verse.bhavarth.hi}
                              </p>
                            </div>
                          )}
                        </>
                      )}

                      {/* Dynamic Ulatvasi Esoteric Essence Analysis (Riddle First -> Tap to Reveal) */}
                      {selectedGranthSlug === 'ulatbaasi' && renderInteractiveUlatbaasiPanel(verse)}
                    </div>

                    {/* Verse Bottom Highlights & Quick Controls */}
                    <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs" style={{ borderColor: themeStyle.border }}>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[0.6875rem] font-bold opacity-75">
                          {language === 'pb' ? 'ਹਾਈਲਾਈਟ:' : language === 'en' ? 'Highlight:' : 'हाइलाइट:'}
                        </span>
                        {(['saffron', 'green', 'yellow'] as HighlightColor[]).map((clr) => (
                          <button
                            key={clr}
                            type="button"
                            onClick={() => handleToggleHighlight(verse.id, clr)}
                            style={{
                              backgroundColor: clr === 'saffron' ? '#F59E0B' : clr === 'green' ? '#10B981' : '#FDE047',
                            }}
                            className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                              highlight === clr ? 'scale-125 ring-2 ring-amber-600' : 'opacity-70 hover:opacity-100'
                            }`}
                            title={`रंग: ${clr}`}
                          />
                        ))}
                      </div>

                      <div className="text-[0.6875rem] opacity-75 font-serif">
                        {language === 'pb' 
                          ? 'ਕੀਬੋਰਡ ਕੁੰਜੀ (⬅️ / ➡️) ਨਾਲ ਪੰਨਾ ਪਲਟੋ' 
                          : language === 'en' 
                          ? 'Turn pages using arrow keys (⬅️ / ➡️)' 
                          : 'कीबोर्ड कुंजी (⬅️ / ➡️) से पन्ना पलटें'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })()}

          {/* Bottom Flip Controls */}
          <div
            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
            className="p-3 rounded-2xl border shadow-sm flex items-center justify-between gap-3"
          >
            <button
              type="button"
              onClick={() => {
                sacredHaptics.mysticFlip();
                setPageFlipIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={pageFlipIndex === 0}
              className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                pageFlipIndex === 0
                  ? 'opacity-40 cursor-not-allowed'
                  : 'bg-[#8B2500] text-white border-amber-500 hover:scale-105 active:scale-95 shadow-xs'
              }`}
            >
              <ChevronLeft size={16} />
              <span>{language === 'pb' ? 'ਪਿਛਲਾ ਪੰਨਾ' : language === 'en' ? 'Previous' : 'पिछला पन्ना'}</span>
            </button>

            <div className="text-center font-serif text-xs font-bold opacity-80">
              <span>{language === 'pb' ? '੩D ਪੋਥੀ ਪੰਨਾ ਬਦਲੋ' : language === 'en' ? '3D Flip Navigation' : '३D पोथी पन्ना बदलें'}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.mysticFlip();
                setPageFlipIndex((prev) => Math.min(filteredVerses.length - 1, prev + 1));
              }}
              disabled={pageFlipIndex >= filteredVerses.length - 1}
              className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                pageFlipIndex >= filteredVerses.length - 1
                  ? 'opacity-40 cursor-not-allowed'
                  : 'bg-[#8B2500] text-white border-amber-500 hover:scale-105 active:scale-95 shadow-xs'
              }`}
            >
              <span>{language === 'pb' ? 'ਅਗਲਾ ਪੰਨਾ' : language === 'en' ? 'Next' : 'अगला पन्ना'}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : isParallelView ? (
        /* PARALLEL VIEW: DUAL-COLUMN SPLIT FOR ORIGINAL VERSES & TIKA TRANSLATIONS */
        <div className={`mx-auto w-full transition-all duration-300 ${getWidthClass(widthMode)} space-y-6 sm:space-y-8`}>
          <div
            style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
            className="p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs font-serif font-bold text-amber-800 dark:text-amber-300"
          >
            <div className="flex items-center gap-2">
              <Columns size={16} className="text-amber-600" />
              <span>
                {language === 'pb'
                  ? 'ਸਮਾਨਾਂਤਰ ਟੀਕਾ ਦਰਸ਼ਨ: ਖੱਬੇ ਮੂਲ ਪਾਵਨ ਪਦ | ਸੱਜੇ ਵਿਸਤ੍ਰਿਤ ਟੀਕਾ, ਸ਼ਬਦਾਰਥ ਤੇ ਅਧਿਆਤਮਕ ਮਰਮ'
                  : language === 'en'
                  ? 'Parallel Commentary View: Left Sacred Original | Right Exegesis, Glossary & Esoteric Wisdom'
                  : 'समानांतर टीका दर्शन: बाएँ मूल पावन पद्य | दाएँ विस्तृत टीका, शब्दार्थ व आध्यात्मिक मर्म'}
              </span>
            </div>
            <span className="text-[0.6875rem] font-mono opacity-80 hidden sm:inline">
              {filteredVerses.length} {language === 'pb' ? 'ਪਦ ਸਮਾਨਾਂਤਰ ਸੰਰੇਖਿਤ' : language === 'en' ? 'Verses Parallel' : 'पद्य समानांतर संरेखित'}
            </span>
          </div>

          {(isGranthLoading || isChapterLoading) && filteredVerses.length === 0 ? (
            <SacredLoader language={language} compact />
          ) : filteredVerses.length === 0 && !searchQuery.trim() && rawChapterBodyLines.length > 0 ? (
            <div
              style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
              className="p-6 sm:p-10 rounded-3xl border shadow-md space-y-3 text-center"
            >
              <h4 className="text-lg sm:text-xl font-bold font-serif text-amber-700 dark:text-amber-300">
                {currentChapter?.title[language] || currentChapter?.title.hi}
              </h4>
              <div
                style={{ color: themeStyle.text }}
                className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} space-y-2.5 ${fontStyle.verse} font-bold`}
              >
                {rawChapterBodyLines.map((line, lIdx) => (
                  <p key={`par-raw-${lIdx}`}>{line}</p>
                ))}
              </div>
            </div>
          ) : filteredVerses.length === 0 ? (
            <div
              style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
              className="p-8 text-center rounded-2xl border space-y-2"
            >
              <BookOpen className="w-8 h-8 mx-auto text-amber-600 opacity-60" />
              <p className="text-sm font-serif font-medium">
                {language === 'pb' ? 'ਕੋਈ ਪਦ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।' : language === 'en' ? 'No verses available.' : 'कोई पद्य उपलब्ध नहीं है।'}
              </p>
            </div>
          ) : (
            <>
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredVerses.length}
                pageSize={VERSES_PER_PAGE}
                onPageChange={handleGranthPageChange}
                language={language}
              />
              {paginatedVerses.map((verse, idx) => {
                const globalIdx = (currentPage - 1) * VERSES_PER_PAGE + idx;
                const isGuideActive = showLineGuide && activeVerseIndex === globalIdx;
                const isThisSpeaking = speakingVerseId === verse.id;
                const highlight = userHighlights[`${selectedGranthSlug}:${verse.id}`]?.color;

                const highlightStyle = highlight === 'saffron'
                  ? { backgroundColor: 'rgba(245, 158, 11, 0.15)', borderColor: '#F59E0B' }
                  : highlight === 'green'
                  ? { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderColor: '#10B981' }
                  : highlight === 'yellow'
                  ? { backgroundColor: 'rgba(253, 224, 71, 0.22)', borderColor: '#FACC15' }
                  : undefined;

                return (
                  <div
                    key={`parallel-${verse.id}`}
                    id={`verse-card-${verse.id}`}
                    onClick={() => {
                      setActiveVerseIndex(globalIdx);
                      if (activeHighlightColor) {
                        handleToggleHighlight(verse.id, activeHighlightColor);
                      }
                    }}
                    style={{
                      backgroundColor: highlightStyle?.backgroundColor || (isGuideActive ? themeStyle.highlight : themeStyle.card),
                      borderColor: highlightStyle?.borderColor || (isGuideActive ? themeStyle.accent : themeStyle.border),
                    }}
                    className={`rounded-3xl border-2 shadow-sm transition-all duration-200 cursor-pointer overflow-hidden ${
                      isGuideActive ? 'ring-2 ring-amber-500/50 shadow-md' : 'hover:border-amber-500/40'
                    }`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-amber-500/20 items-stretch">
                      {/* LEFT COLUMN: Sacred Original Verses */}
                      <div className="p-5 sm:p-7 flex flex-col justify-between space-y-4 relative">
                        {/* Active Beam Indicator */}
                        {isGuideActive && (
                          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-500 to-orange-600" />
                        )}

                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: themeStyle.border }}>
                            <span
                              style={{ backgroundColor: themeStyle.badgeBg }}
                              className="px-2.5 py-0.5 rounded-md text-xs font-black font-serif text-amber-800 dark:text-amber-200"
                            >
                              {getVerseTypeLabel(verse.type, verse.id, language)} #{globalIdx + 1}
                            </span>

                          <div className="flex items-center gap-1">
                            {/* Speech Recitation */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpeakVerse(verse);
                              }}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isThisSpeaking ? 'bg-[#8B2500] text-white' : 'hover:bg-black/5'
                              }`}
                              style={{ borderColor: themeStyle.border }}
                              title="वाणी श्रवण करें"
                            >
                              {isThisSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-600" />}
                            </button>
                            {/* Copy */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyVerse(verse);
                              }}
                              className="p-1.5 rounded-lg border hover:bg-black/5 transition-all"
                              style={{ borderColor: themeStyle.border }}
                              title="पद्य कॉपी करें"
                            >
                              {copiedId === verse.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 opacity-70" />}
                            </button>
                            {/* Save to Diary */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSaveVerseToDiary(verse);
                              }}
                              className="p-1.5 rounded-lg border hover:bg-black/5 transition-all"
                              style={{ borderColor: themeStyle.border }}
                              title="डायरी में सहेजें"
                            >
                              {diarySavedId === verse.id ? <CheckCircle2 className="w-4 h-4 text-amber-600" /> : <Bookmark className="w-4 h-4 opacity-70" />}
                            </button>
                          </div>
                        </div>

                        {/* Sacred Verse Lines OR Satsang Samvad Left Column */}
                        {verse.dialogues && verse.dialogues.length > 0 ? (
                          <div className="py-1">
                            {renderKabirSagarSamvad(verse, { columnMode: 'left' })}
                          </div>
                        ) : (
                          (() => {
                            const primaryLines = getEffectiveVerseLines(verse, language);
                            const hiLines = verse.lines.hi || [];
                            return (
                              <div className="space-y-2 py-1">
                                {primaryLines.map((line, lIdx) => (
                                  <p
                                    key={lIdx}
                                    style={{ color: themeStyle.text }}
                                    className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold sm:font-black ${fontStyle.verse}`}
                                  >
                                    {renderInteractiveLine(line)}
                                  </p>
                                ))}
                                {language === 'en' &&
                                  hiLines.length > 0 &&
                                  hiLines.join('\n') !== primaryLines.join('\n') && (
                                    <div className="pt-1.5 mt-1.5 border-t border-amber-500/15 space-y-1.5 opacity-90">
                                      {hiLines.map((line, lIdx) => (
                                        <p
                                          key={`p-en-dev-${lIdx}`}
                                          style={{ color: themeStyle.text }}
                                          className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold ${fontStyle.verse}`}
                                        >
                                          {renderInteractiveLine(line)}
                                        </p>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            );
                          })()
                        )}
                      </div>

                      {/* Left Column Bottom: Text Highlighter Buttons */}
                      <div className="pt-2 border-t flex items-center justify-between text-xs" style={{ borderColor: themeStyle.border }}>
                        <div className="flex items-center gap-1.5">
                          <Highlighter size={12} className="text-amber-600" />
                          <span className="text-[0.625rem] font-bold opacity-75">हाइलाइट:</span>
                          {(['saffron', 'green', 'yellow'] as HighlightColor[]).map((clr) => (
                            <button
                              key={clr}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleHighlight(verse.id, clr);
                              }}
                              style={{
                                backgroundColor: clr === 'saffron' ? '#F59E0B' : clr === 'green' ? '#10B981' : '#FDE047',
                              }}
                              className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                                highlight === clr ? 'scale-125 ring-2 ring-amber-600' : 'opacity-70 hover:opacity-100'
                              }`}
                              title={`रंग: ${clr}`}
                            />
                          ))}
                          {highlight && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleHighlight(verse.id, highlight);
                              }}
                              className="text-[0.5625rem] font-bold text-red-600 ml-1 underline cursor-pointer"
                            >
                              हटाएं
                            </button>
                          )}
                        </div>

                        <span className="text-[0.625rem] font-mono opacity-60">
                          {selectedGranthSlug}
                        </span>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Tika, Detailed Bhavarth & Shabdarth */}
                    <div
                      style={{ backgroundColor: themeStyle.highlight }}
                      className="p-5 sm:p-7 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: themeStyle.border }}>
                          <span className="text-xs font-black font-serif text-amber-700 flex items-center gap-1.5">
                            <Sparkles size={14} />
                            <span>{language === 'pb' ? 'ਸਮਾਨਾਂਤਰ ਟੀਕਾ ਤੇ ਅਧਿਆਤਮਿਕ ਰਹੱਸ' : language === 'en' ? 'Parallel Exegesis & Esoteric Wisdom' : 'समानांतर टीका एवं आध्यात्मिक मर्म'}</span>
                          </span>
                        </div>

                        {/* Word Meanings (शब्दारथ) */}
                        {(() => {
                          const shabdarthList =
                            (verse.shabdarth?.[language]?.length ? verse.shabdarth[language] : verse.shabdarth?.hi) || [];
                          if (!shabdarthList || shabdarthList.length === 0) return null;
                          return (
                            <div
                              style={{ backgroundColor: themeStyle.badgeBg, borderColor: themeStyle.border }}
                              className={`p-3 rounded-xl border text-xs space-y-1 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'}`}
                            >
                              <span className="font-bold text-amber-700 block text-[0.6875rem] uppercase tracking-wider">
                                {language === 'pb' ? 'ਅੱਖਰੀ ਅਰਥ (ਸ਼ਬਦਾਰਥ):' : language === 'en' ? 'Word Meanings:' : t.shabdarthLabel}
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {shabdarthList.map((sh, sIdx) => {
                                  const displayWord =
                                    language === 'pb'
                                      ? ((sh as any).wordPb || sh.word)
                                      : language === 'en'
                                      ? ((sh as any).wordEn || sh.word)
                                      : sh.word;
                                  const displayMeaning = sh.meaning;
                                  return (
                                    <span key={sIdx} className="text-[0.6875rem] opacity-90">
                                      <strong className="text-amber-800 dark:text-amber-200">{displayWord}:</strong> {displayMeaning}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Kabir Sagar Samvad Right Column (Saral Bhavarth, Deep Insight & Discipline) OR Standard Step 2 */}
                        {verse.dialogues && verse.dialogues.length > 0 ? (
                          renderKabirSagarSamvad(verse, { columnMode: 'right' })
                        ) : (
                          verse.bhavarth && (verse.bhavarth[language] || verse.bhavarth.hi) && (
                            <div className={`space-y-1.5 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} p-3 rounded-xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/15`}>
                              <span className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                                <span>📖</span>
                                <span>{language === 'pb' ? 'ਪੜਾਅ ੨: ਭਾਵਾਰਥ' : language === 'en' ? 'Step 2: Core Meaning' : 'चरण २: शब्दार्थ एवं भावार्थ'}</span>
                              </span>
                              <p className={`leading-relaxed opacity-95 ${fontStyle.text}`} style={{ color: themeStyle.text }}>
                                {verse.bhavarth[language] || verse.bhavarth.hi}
                              </p>
                            </div>
                          )
                        )}

                        {/* Step 3: Contemplation */}
                        {verse.contemplation && (verse.contemplation[language] || verse.contemplation.hi) && (
                          <div className={`space-y-1.5 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} p-3 rounded-xl bg-blue-500/5 dark:bg-blue-950/20 border border-blue-500/15`}>
                            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                              <span>💭</span>
                              <span>{language === 'pb' ? 'ਪੜਾਅ ੩: ਦੈਨਿਕ ਚਿੰਤਨ' : language === 'en' ? 'Step 3: Contemplation' : 'चरण ३: दैनिक चिंतन एवं आत्म-मनन'}</span>
                            </span>
                            <p className="text-xs italic leading-relaxed opacity-95">
                              {verse.contemplation[language] || verse.contemplation.hi}
                            </p>
                          </div>
                        )}

                        {/* Step 4: Practical Application */}
                        {verse.practicalApplication && (verse.practicalApplication[language] || verse.practicalApplication.hi) && (
                          <div className={`space-y-1.5 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} p-3 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/15`}>
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                              <span>🌿</span>
                              <span>{language === 'pb' ? 'ਪੜਾਅ ੪: ਜੀਵਨ ਆਚਰਨ' : language === 'en' ? 'Step 4: Living Practice' : 'चरण ४: व्यावहारिक आचरण एवं जीवन उपयोग'}</span>
                            </span>
                            <p className="text-xs leading-relaxed opacity-95">
                              {verse.practicalApplication[language] || verse.practicalApplication.hi}
                            </p>
                          </div>
                        )}

                        {/* Step 5: Devotional Prayer */}
                        {verse.samarpanPrayer && (verse.samarpanPrayer[language] || verse.samarpanPrayer.hi) && (
                          <div className={`space-y-1.5 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} p-3 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/15`}>
                            <span className="text-xs font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                              <span>🙏</span>
                              <span>{language === 'pb' ? 'ਪੜਾਅ ੫: ਸਮਰਪਣ ਤੇ ਅਰਦਾਸ' : language === 'en' ? 'Step 5: Prayer & Surrender' : 'चरण ५: समर्पण एवं पावन प्रार्थना'}</span>
                            </span>
                            <p className="text-xs italic leading-relaxed opacity-95">
                              {verse.samarpanPrayer[language] || verse.samarpanPrayer.hi}
                            </p>
                          </div>
                        )}

                        {/* Spiritual Essence / Marm Note */}
                        {verse.spiritualEssence && !verse.contemplation && (verse.spiritualEssence[language] || verse.spiritualEssence.hi) && (
                          <div
                            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
                            className={`p-3 rounded-xl border flex items-start gap-2 text-xs ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'}`}
                          >
                            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-amber-700 block text-[0.6875rem]">
                                {t.spiritualEssenceLabel}
                              </span>
                              <p className="italic opacity-90 leading-relaxed">
                                {deriveDistinctSpiritualEssence(
                                  verse.lines?.hi?.join(' ') || '',
                                  verse.bhavarth?.hi || '',
                                  verse.spiritualEssence[language] || verse.spiritualEssence.hi,
                                  language
                                )}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Swadhyay Action Link */}
                      {onOpenSwadhyay && (
                        <div className="pt-2 border-t flex justify-end" style={{ borderColor: themeStyle.border }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const verseText = verse.lines[language]?.join(' ') || verse.lines.hi?.join(' ');
                              onOpenSwadhyay(verseText);
                            }}
                            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 font-serif cursor-pointer hover:underline"
                          >
                            <span>
                              {language === 'pb' 
                                ? 'ਇਸ ਪਦ ਦਾ ੧੧-ਪੜਾਵੀ ਸਵਾਧਿਆਏ ਖੋਲ੍ਹੋ' 
                                : language === 'en' 
                                ? 'Open 11-Step Swadhyay for this Verse' 
                                : 'इस पद्य का ११-चरणीय स्वाध्याय खोलें'}
                            </span>
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredVerses.length}
                pageSize={VERSES_PER_PAGE}
                onPageChange={handleGranthPageChange}
                language={language}
              />
            </>
          )}
        </div>
      ) : (
        /* CONTINUOUS SCROLL VIEW */
        <div className={`mx-auto w-full transition-all duration-300 ${getWidthClass(widthMode)} space-y-6 sm:space-y-8`}>
        {(isGranthLoading || isChapterLoading) && filteredVerses.length === 0 ? (
          <SacredLoader language={language} compact />
        ) : filteredVerses.length === 0 && !searchQuery.trim() && rawChapterBodyLines.length > 0 ? (
          <div
            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
            className="p-6 sm:p-10 rounded-3xl border shadow-md space-y-3 text-center"
          >
            <h4 className="text-lg sm:text-xl font-bold font-serif text-amber-700 dark:text-amber-300">
              {currentChapter?.title[language] || currentChapter?.title.hi}
            </h4>
            <div
              style={{ color: themeStyle.text }}
              className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} space-y-2.5 ${fontStyle.verse} font-bold`}
            >
              {rawChapterBodyLines.map((line, lIdx) => (
                <p key={`cont-raw-${lIdx}`}>{line}</p>
              ))}
            </div>
          </div>
        ) : filteredVerses.length === 0 ? (
          <div
            style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
            className="p-8 text-center rounded-2xl border space-y-2"
          >
            <BookOpen className="w-8 h-8 mx-auto text-amber-600 opacity-60" />
            <p className="text-sm font-serif font-medium">
              {searchQuery.trim()
                ? (language === 'pb'
                    ? 'ਖੋਜ ਦੇ ਅਨੁਸਾਰ ਕੋਈ ਪਦ ਨਹੀਂ ਮਿਲਿਆ।'
                    : language === 'en'
                    ? 'No verses matched your search.'
                    : 'खोज के अनुसार कोई पद्य नहीं मिला।')
                : (language === 'pb'
                    ? 'ਕੋਈ ਪਦ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।'
                    : language === 'en'
                    ? 'No verses available.'
                    : 'कोई पद्य उपलब्ध नहीं है।')}
            </p>
          </div>
        ) : (
          <>
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredVerses.length}
            pageSize={VERSES_PER_PAGE}
            onPageChange={handleGranthPageChange}
            language={language}
          />
          {paginatedVerses.map((verse, idx) => {
            const globalIdx = (currentPage - 1) * VERSES_PER_PAGE + idx;
            const isGuideActive = showLineGuide && activeVerseIndex === globalIdx;
            const isThisSpeaking = speakingVerseId === verse.id;
            const highlight = userHighlights[`${selectedGranthSlug}:${verse.id}`]?.color;

            const highlightStyle = highlight === 'saffron'
              ? { backgroundColor: 'rgba(245, 158, 11, 0.15)', borderColor: '#F59E0B' }
              : highlight === 'green'
              ? { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderColor: '#10B981' }
              : highlight === 'yellow'
              ? { backgroundColor: 'rgba(253, 224, 71, 0.22)', borderColor: '#FACC15' }
              : undefined;

            return (
              <div
                key={verse.id}
                id={`verse-card-${verse.id}`}
                onClick={() => {
                  setActiveVerseIndex(globalIdx);
                  if (activeHighlightColor) {
                    handleToggleHighlight(verse.id, activeHighlightColor);
                  }
                }}
                style={{
                  backgroundColor: highlightStyle?.backgroundColor || (isGuideActive ? themeStyle.highlight : (readerTheme === 'mool' ? '#FDF8EE' : 'transparent')),
                }}
                className={`py-4 sm:py-6 px-2 sm:px-4 border-b border-[rgba(217,119,6,0.25)] dark:border-amber-500/25 last:border-b-0 transition-all duration-200 cursor-pointer relative ${
                  isGuideActive ? 'ring-1 ring-amber-500/40 rounded-xl' : ''
                }`}
              >
                {/* Active Golden Beam Marker */}
                {isGuideActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-gradient-to-b from-amber-500 to-orange-600 rounded-full" />
                )}

                {/* Verse Header (Badge, Type, Actions) */}
                <div className="flex items-center justify-between gap-[6px] border-b pb-2.5 mb-3" style={{ borderColor: themeStyle.border }}>
                  <div className="flex items-center gap-[6px] flex-1 min-w-0">
                    <span
                      style={{ backgroundColor: themeStyle.badgeBg }}
                      className="px-2.5 py-0.5 rounded-md text-xs font-black font-serif truncate"
                    >
                      {getVerseTypeLabel(verse.type, verse.id, language)} #{globalIdx + 1}
                    </span>

                    {/* Quick Highlight Tag */}
                    {highlight && (
                      <span className="text-[0.625rem] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 shrink-0">
                        हाइलाइट
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-[6px] text-xs shrink-0">
                    {/* Highlighter Picker Button */}
                    <div className="hidden sm:flex items-center gap-1 mr-1">
                      {(['saffron', 'green', 'yellow'] as HighlightColor[]).map((clr) => (
                        <button
                          key={clr}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleHighlight(verse.id, clr);
                          }}
                          style={{
                            backgroundColor: clr === 'saffron' ? '#F59E0B' : clr === 'green' ? '#10B981' : '#FDE047',
                          }}
                          className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                            highlight === clr ? 'scale-125 ring-2 ring-amber-600' : 'opacity-70 hover:opacity-100'
                          }`}
                          title={`हाइलाइट: ${clr}`}
                        />
                      ))}
                    </div>

                    {/* Speech Recitation */}
                    <button
                      id={`speak-verse-${verse.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSpeakVerse(verse);
                      }}
                      className={`p-1.5 rounded-lg border transition-all ${
                        isThisSpeaking ? 'bg-[#8B2500] text-white' : 'hover:bg-black/5'
                      }`}
                      style={{ borderColor: themeStyle.border }}
                      title="वाणी श्रवण करें"
                    >
                      {isThisSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-600" />}
                    </button>

                    {/* Toggle Individual Verse Meaning (देखो / छिपाओ) */}
                    {(verse.shabdarth || verse.bhavarth || verse.spiritualEssence) && (
                      <button
                        id={`toggle-meaning-${verse.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleIndividualMeaning(verse.id);
                        }}
                        className={`p-1.5 rounded-lg border transition-all flex items-center gap-1 text-xs font-serif ${
                          isMeaningVisible(verse.id)
                            ? 'bg-amber-500/15 text-amber-800 border-amber-500/30 font-bold'
                            : 'opacity-70 hover:opacity-100 bg-black/5'
                        }`}
                        title={isMeaningVisible(verse.id) ? "शब्दार्थ-भावार्थ छिपाएं" : "शब्दार्थ-भावार्थ देखें"}
                      >
                        {isMeaningVisible(verse.id) ? <Eye className="w-4 h-4 text-amber-600" /> : <EyeOff className="w-4 h-4 opacity-70" />}
                        <span className="text-[0.6875rem] hidden sm:inline">
                          {isMeaningVisible(verse.id) ? 'छिपाएं' : 'देखें'}
                        </span>
                      </button>
                    )}

                    {/* Copy */}
                    <button
                      id={`copy-verse-${verse.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyVerse(verse);
                      }}
                      className="p-1.5 rounded-lg border hover:bg-black/5 transition-all"
                      style={{ borderColor: themeStyle.border }}
                      title="पद्य व भावार्थ कॉपी करें"
                    >
                      {copiedId === verse.id ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4 opacity-70" />}
                    </button>

                    {/* Save to Diary */}
                    <button
                      id={`save-diary-${verse.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveVerseToDiary(verse);
                      }}
                      className="p-1.5 rounded-lg border hover:bg-black/5 transition-all"
                      style={{ borderColor: themeStyle.border }}
                      title="आध्यात्मिक डायरी में सहेजें"
                    >
                      {diarySavedId === verse.id ? <CheckCircle2 className="w-4 h-4 text-amber-600" /> : <Bookmark className="w-4 h-4 opacity-70" />}
                    </button>
                  </div>
                </div>

                {verse.dialogues && verse.dialogues.length > 0 ? (
                  <div className="my-3">
                    {renderKabirSagarSamvad(verse, { columnMode: 'full' })}
                  </div>
                ) : (
                  <>
                    {/* Main Sacred Verse Lines (Interactive Sandhukkari Words) */}
                    <div className="space-y-2 my-3 text-center sm:text-left">
                      {isInterlinearView ? (
                        (() => {
                          const hi = verse.lines.hi || [];
                          const pb = verse.lines.pb || [];
                          const en = getEffectiveVerseLines(verse, 'en');
                          const maxLines = Math.max(hi.length, pb.length, en.length);
                          const interlLines = [];
                          for(let i=0; i<maxLines; i++) {
                            interlLines.push(
                              <div key={i} className="mb-4 pb-2 border-b border-black/5 dark:border-white/5 last:border-0">
                                {pb[i] && (
                                  <div className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold sm:font-black mb-1 ${fontStyle.verse}`} style={{ color: themeStyle.text }}>
                                    {renderInteractiveLine(pb[i])}
                                  </div>
                                )}
                                {hi[i] && (
                                  <div className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold sm:font-black mb-1 opacity-90 ${fontStyle.verse}`} style={{ color: themeStyle.accent }}>
                                    {renderInteractiveLine(hi[i])}
                                  </div>
                                )}
                                {en[i] && (
                                  <div className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} text-sm italic opacity-75 mt-1`} style={{ color: themeStyle.text }}>
                                    {en[i]}
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return <div className="space-y-1">{interlLines}</div>;
                        })()
                      ) : (
                        (() => {
                          const primaryLines = getEffectiveVerseLines(verse, language);
                          const hiLines = verse.lines.hi || [];
                          return (
                            <>
                              {primaryLines.map((line, lIdx) => (
                                <p
                                  key={lIdx}
                                  style={{ color: themeStyle.text }}
                                  className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold ${fontStyle.verse}`}
                                >
                                  {renderInteractiveLine(line)}
                                </p>
                              ))}
                              {language === 'en' &&
                                hiLines.length > 0 &&
                                hiLines.join('\n') !== primaryLines.join('\n') && (
                                  <div className="pt-1.5 mt-1.5 border-t border-amber-500/15 space-y-1 opacity-90">
                                    {hiLines.map((line, lIdx) => (
                                      <p
                                        key={`l-en-dev-${lIdx}`}
                                        style={{ color: themeStyle.text }}
                                        className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} font-bold ${fontStyle.verse}`}
                                      >
                                        {renderInteractiveLine(line)}
                                      </p>
                                    ))}
                                  </div>
                                )}
                            </>
                          );
                        })()
                      )}
                    </div>

                    {/* Word Meanings (शब्दार्थ) & Detailed Bhavarth (भावार्थ) — hidden in Riddle-First Ulatbaasi until revealed */}
                    {isMeaningVisible(verse.id) &&
                      (selectedGranthSlug !== 'ulatbaasi' || Boolean(revealedUlatbaasiIds[String(verse.id)])) && (
                      <div className="space-y-3 pt-1">
                        {(() => {
                          const shabdarthList =
                            (verse.shabdarth?.[language]?.length ? verse.shabdarth[language] : verse.shabdarth?.hi) || [];
                          if (!shabdarthList || shabdarthList.length === 0) return null;
                          return (
                            <div
                              style={{ 
                                backgroundColor: themeStyle.badgeBg,
                                borderColor: themeStyle.border 
                              }}
                              className={`p-3 rounded-xl text-xs space-y-1 my-3 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} border`}
                            >
                              <span className="font-bold text-amber-700 block text-[0.6875rem]">
                                {language === 'pb' ? 'ਅੱਖਰੀ ਅਰਥ (ਸ਼ਬਦਾਰਥ):' : language === 'en' ? 'Word Meanings:' : t.shabdarthLabel}
                              </span>
                              <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {shabdarthList.map((sh, sIdx) => {
                                  const displayWord =
                                    language === 'pb'
                                      ? ((sh as any).wordPb || sh.word)
                                      : language === 'en'
                                      ? ((sh as any).wordEn || sh.word)
                                      : sh.word;
                                  const displayMeaning = sh.meaning;
                                  return (
                                    <span key={sIdx} className="opacity-90">
                                      <strong className="text-amber-800 dark:text-amber-200">{displayWord}:</strong> {displayMeaning}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Step 2: Bhavarth */}
                        {verse.bhavarth && (verse.bhavarth[language] || verse.bhavarth.hi) && (
                          <div className="pt-2 border-t space-y-1" style={{ borderColor: themeStyle.border }}>
                            <span className={`text-[0.6875rem] font-bold text-amber-700 dark:text-amber-300 ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} block`}>
                              📖 {language === 'pb' ? 'ਪੜਾਅ ੨: ਭਾਵਾਰਥ' : language === 'en' ? 'Step 2: Meaning' : 'चरण २: शब्दार्थ एवं भावार्थ'}
                            </span>
                            <p className={`${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} opacity-95 ${fontStyle.text}`}>
                              {verse.bhavarth[language] || verse.bhavarth.hi}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                    {selectedGranthSlug === 'ulatbaasi' && renderInteractiveUlatbaasiPanel(verse)}
                  </>
                )}

                {isMeaningVisible(verse.id) && (
                  <div className="space-y-3 pt-1">

                    {/* Step 3: Contemplation */}
                    {verse.contemplation && (verse.contemplation[language] || verse.contemplation.hi) && (
                      <div className="mt-2 p-2.5 rounded-xl bg-blue-500/5 dark:bg-blue-950/20 border border-blue-500/15 space-y-1">
                        <span className="text-[0.6875rem] font-bold text-blue-700 dark:text-blue-300 font-serif block">
                          💭 {language === 'pb' ? 'ਪੜਾਅ ੩: ਦੈਨਿਕ ਚਿੰਤਨ' : language === 'en' ? 'Step 3: Contemplation' : 'चरण ३: दैनिक चिंतन एवं आत्म-मनन'}
                        </span>
                        <p className={`text-xs ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} leading-relaxed italic opacity-95`}>
                          {verse.contemplation[language] || verse.contemplation.hi}
                        </p>
                      </div>
                    )}

                    {/* Step 4: Practical Application */}
                    {verse.practicalApplication && (verse.practicalApplication[language] || verse.practicalApplication.hi) && (
                      <div className="mt-2 p-2.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/15 space-y-1">
                        <span className="text-[0.6875rem] font-bold text-emerald-700 dark:text-emerald-300 font-serif block">
                          🌿 {language === 'pb' ? 'ਪੜਾਅ ੪: ਜੀਵਨ ਆਚਰਨ' : language === 'en' ? 'Step 4: Living Practice' : 'चरण ४: व्यावहारिक आचरण एवं जीवन उपयोग'}
                        </span>
                        <p className={`text-xs ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} leading-relaxed opacity-95`}>
                          {verse.practicalApplication[language] || verse.practicalApplication.hi}
                        </p>
                      </div>
                    )}

                    {/* Step 5: Devotional Prayer */}
                    {verse.samarpanPrayer && (verse.samarpanPrayer[language] || verse.samarpanPrayer.hi) && (
                      <div className="mt-2 p-2.5 rounded-xl bg-purple-500/5 dark:bg-purple-950/20 border border-purple-500/15 space-y-1">
                        <span className="text-[0.6875rem] font-bold text-purple-700 dark:text-purple-300 font-serif block">
                          🙏 {language === 'pb' ? 'ਪੜਾਅ ੫: ਸਮਰਪਣ ਤੇ ਅਰਦਾਸ' : language === 'en' ? 'Step 5: Prayer & Surrender' : 'चरण ५: समर्पण एवं पावन प्रार्थना'}
                        </span>
                        <p className={`text-xs ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} leading-relaxed italic opacity-95`}>
                          {verse.samarpanPrayer[language] || verse.samarpanPrayer.hi}
                        </p>
                      </div>
                    )}

                    {/* Spiritual Essence / Marm Note */}
                    {verse.spiritualEssence && !verse.contemplation && (verse.spiritualEssence[language] || verse.spiritualEssence.hi) && (
                      <div
                        style={{
                          backgroundColor: themeStyle.highlight,
                          borderColor: themeStyle.border,
                        }}
                        className="mt-3 p-3 rounded-xl border flex items-start gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[0.6875rem] font-bold text-amber-700 font-serif block">
                            {t.spiritualEssenceLabel}
                          </span>
                          <p className={`text-xs ${fontFamily === 'sans' ? 'font-saral font-sans' : 'font-granth font-serif'} leading-relaxed italic opacity-90`}>
                            {deriveDistinctSpiritualEssence(
                              verse.lines?.hi?.join(' ') || '',
                              verse.bhavarth?.hi || '',
                              verse.spiritualEssence[language] || verse.spiritualEssence.hi,
                              language
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {idx < paginatedVerses.length - 1 && (
                  <div className="mt-4 flex items-center justify-center text-amber-600/55 text-xs select-none" aria-hidden="true">
                    ✦
                  </div>
                )}
              </div>
            );
          })}
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredVerses.length}
            pageSize={VERSES_PER_PAGE}
            onPageChange={handleGranthPageChange}
            language={language}
          />
          </>
        )}
        </div>
      )}

      {/* Chapter Swadhyay Completion Blessing Banner Trigger */}
      {currentChapter && (
        <div
          style={{ backgroundColor: themeStyle.highlight, borderColor: themeStyle.border }}
          className="p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 shadow-xs"
        >
          <div className="text-center sm:text-left space-y-0.5">
            <p className="text-xs sm:text-sm font-serif font-bold text-[#8B2500] dark:text-amber-200">
              🌹 {language === 'pb'
                ? 'ਕੀ ਤੁਸੀਂ ਇਸ ਅਧਿਆਏ ਦਾ ਸਵਾਧਿਆਏ ਪੂਰਾ ਕਰ ਲਿਆ ਹੈ?'
                : language === 'en'
                ? 'Completed today’s spiritual study of this chapter?'
                : 'क्या आपने इस अध्याय का पावन स्वाध्याय पूरा किया?'}
            </p>
            <p className="text-[0.6875rem] font-serif opacity-80">
              {language === 'pb'
                ? 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ! ਆਸ਼ੀਰਵਾਦ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਬਟਨ ਦਬਾਓ 🙏'
                : language === 'en'
                ? 'Tap below to receive the chapter completion flower blessing 🙏'
                : 'पुष्प वर्षा एवं साहेब बंदगी आशीर्वाद प्राप्त करने हेतु नीचे दबाएं 🙏'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleTriggerChapterCompletion}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B2500] to-amber-700 hover:from-amber-700 hover:to-[#8B2500] text-white text-xs sm:text-sm font-serif font-bold shadow-sm transition hover:scale-105 active:scale-95 cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {language === 'pb' ? 'ਸਵਾਧਿਆਏ ਪੂਰਾ ਕਰੋ 🙏' : language === 'en' ? 'Complete Chapter 🙏' : 'स्वाध्याय पूर्ण करें 🙏'}
            </span>
          </button>
        </div>
      )}

      {/* Bottom Chapter Navigation Bar */}
      {currentGranth.chapters.length > 1 && (
        <div
          style={{ backgroundColor: themeStyle.card, borderColor: themeStyle.border }}
          className="p-4 rounded-xl border flex items-center justify-between gap-4 mt-4"
        >
          <button
            id="prev-chapter-btn"
            onClick={handlePrevChapter}
            style={{ borderColor: themeStyle.border }}
            className="min-h-[44px] flex items-center gap-1 px-4 py-2 rounded-xl border hover:bg-black/5 text-xs sm:text-sm font-serif font-bold transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t.prevChapterLabel}</span>
          </button>

          <span className="text-xs sm:text-sm font-serif font-semibold opacity-80 text-center">
            {currentChapter?.chapterNumber} / {currentGranth.chapters.length} {t.chaptersCountLabel}
          </span>

          <button
            id="next-chapter-btn"
            onClick={handleNextChapter}
            style={{ borderColor: themeStyle.border }}
            className="min-h-[44px] flex items-center gap-1 px-4 py-2 rounded-xl border bg-[#8B2500] text-white text-xs sm:text-sm font-serif font-bold hover:bg-amber-700 transition-all shadow-sm cursor-pointer"
          >
            <span>{t.nextChapterLabel}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
          </>
        )
      )}

      {/* Sacred Sandhukkari Glossary Popup Modal */}
      <SandhukkariGlossaryModal
        isOpen={!!selectedGlossaryTerm}
        term={selectedGlossaryTerm}
        onClose={() => setSelectedGlossaryTerm(null)}
        language={language}
      />

      {/* Chapter Completion Celebration Modal with Flower Bloom Animation */}
      <FlowerBloomAnimation
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        language={language}
        title={
          language === 'pb' ? 'ਅਧਿਆਏ ਸਵਾਧਿਆਇ ਪੂਰਾ ਹੋਇਆ' :
          language === 'en' ? 'Chapter Study Completed' :
          'अध्याय स्वाध्याय पूर्ण'
        }
        message={
          language === 'pb' ? 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ! ਅੱਜ ਤੁਸੀਂ ਜੀਵਨ ਦੇ ਇੱਕ ਨਵੇਂ ਸੱਤ ਦਾ ਸਵਾਧਿਆਇ ਪੂਰਾ ਕੀਤਾ। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ 🙏' :
          language === 'en' ? 'Saheb Bandagi Saheb! Today you have completed the study of a new truth of life. Saheb Bandagi Saheb 🙏' :
          'साहेब बंदगी साहेब! आज आपने जीवन के एक नए सत्य का स्वाध्याय पूरा किया। साहेब बंदगी साहेब 🙏'
        }
      />
    </div>
  );
};
