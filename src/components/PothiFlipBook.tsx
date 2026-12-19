import React, { useState, useEffect, useRef, forwardRef, useMemo, Component, ErrorInfo, ReactNode } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { 
  Volume2, 
  VolumeX, 
  Share2, 
  Bookmark, 
  Check, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Minimize2, 
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Search,
  MoreVertical,
  ArrowLeft,
  Droplets,
  Edit3,
  MessageSquare,
  Highlighter,
  FileText,
  LayoutGrid,
  Settings
} from 'lucide-react';
import { Language, ReaderCustomTheme, ReaderFontSize } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { speechReciter } from '../services/audioDhun';
import { devanagariToGurmukhi, devanagariToRoman } from '../utils/textSanitizer';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import {
  stripLeadingInvocationBanner,
  stripSingleTrailingBandagiBanner,
} from '../utils/sacredTextCleaners';

// Handle both ESM default and CommonJS export formats safely
const FlipBookComponent: any = (HTMLFlipBook as any)?.default || HTMLFlipBook;

export interface PothiStanzaBlock {
  id: string | number;
  verseType?: string;
  originalLines: {
    hi: string[];
    pb?: string[];
    en?: string[];
  };
  shabdarth?: Array<{ word: string; meaning: string }>;
  bhavarth?: {
    hi: string;
    pb?: string;
    en?: string;
  };
}

export interface PothiPageData {
  id: string | number;
  angNumber: number;
  granthTitle: string;
  chapterTitle: string;
  verseType?: string;
  originalLines: {
    hi: string[];
    pb?: string[];
    en?: string[];
  };
  shabdarth?: Array<{ word: string; meaning: string }>;
  bhavarth?: {
    hi: string;
    pb?: string;
    en?: string;
  };
  stanzas?: PothiStanzaBlock[];
  sharedBottomBhavarth?: {
    hi: string;
    pb?: string;
    en?: string;
  };
  spiritualEssence?: string;
}

interface PothiFlipBookProps {
  pages: PothiPageData[];
  initialPage?: number;
  granthName: string;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
  themeMode?: ReaderCustomTheme;
  fontSize?: ReaderFontSize;
  onFontSizeChange?: (size: ReaderFontSize) => void;
  onPageChange?: (angIndex: number) => void;
  onSaveBookmark?: (verseId: string | number) => void;
  onClose?: () => void;
  onThemeChange?: (theme: ReaderCustomTheme) => void;
  onOpenSettings?: () => void;
  onBoundaryPrev?: () => void;
  onBoundaryNext?: () => void;
  hasPrevBoundary?: boolean;
  hasNextBoundary?: boolean;
  showBhavarth?: boolean;
  onToggleBhavarth?: () => void;
}

// Error boundary to gracefully catch any third-party canvas or DOM flip crashes
class PothiErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn("Pothi 3D Flip engine fallback triggered:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Single Page (Ang) component wrapped in forwardRef for react-pageflip
export const PothiAngPage = forwardRef<HTMLDivElement, {
  pageData: PothiPageData;
  pageNumber: number;
  totalPages: number;
  language: Language;
  themeMode: ReaderCustomTheme;
  fontSize: ReaderFontSize;
  onSpeak: (lines: string[]) => void;
  isSpeaking: boolean;
  onCopy: (text: string, id: string | number) => void;
  isCopied: boolean;
  onBookmark: (id: string | number) => void;
  isBookmarked: boolean;
  controlledShowMeaning?: boolean;
  onToggleControlledMeaning?: () => void;
}>(({
  pageData,
  pageNumber,
  totalPages,
  language,
  themeMode,
  fontSize,
  onSpeak,
  isSpeaking,
  onCopy,
  isCopied,
  onBookmark,
  isBookmarked,
  controlledShowMeaning,
  onToggleControlledMeaning
}, ref) => {
  const [localShowMeaning, setLocalShowMeaning] = useState<boolean>(true);
  const showMeaning = controlledShowMeaning !== undefined ? controlledShowMeaning : localShowMeaning;
  const toggleMeaning = () => {
    if (onToggleControlledMeaning) {
      onToggleControlledMeaning();
    } else {
      setLocalShowMeaning((prev) => !prev);
    }
  };

  // Styling based on theme
  const getThemeStyles = () => {
    switch (themeMode) {
      case 'pothi':
        return {
          bg: '#FAF4E8',
          text: '#3D2817',
          frameBorder: '#8B4513',
          frameBg: '#F5EBE0',
          accent: '#8C2818',
          gold: '#C59A3F',
          shadow: 'rgba(92, 53, 19, 0.25)',
          paperTexture: 'radial-gradient(circle, rgba(245,235,224,0.9) 0%, rgba(238,220,195,0.95) 100%)',
          woodBorder: 'linear-gradient(135deg, #5C2C16 0%, #8B4513 50%, #3D1C06 100%)',
          redGutter: '#9E2A2B'
        };
      case 'black':
      case 'dark':
        return {
          bg: '#181411',
          text: '#F5EBE0',
          frameBorder: '#C59A3F',
          frameBg: '#231B15',
          accent: '#F59E0B',
          gold: '#E5B94E',
          shadow: 'rgba(0, 0, 0, 0.6)',
          paperTexture: 'linear-gradient(180deg, #1C1713 0%, #15110E 100%)',
          woodBorder: 'linear-gradient(135deg, #382414 0%, #5C3818 50%, #201309 100%)',
          redGutter: '#7A1C1D'
        };
      case 'classic':
        return {
          bg: '#F8F9FA',
          text: '#1A1A1A',
          frameBorder: '#ADB5BD',
          frameBg: '#FFFFFF',
          accent: '#8C2818',
          gold: '#6C757D',
          shadow: 'rgba(0, 0, 0, 0.05)',
          paperTexture: 'linear-gradient(to bottom, #F8F9FA 0%, #E9ECEF 100%)',
          woodBorder: 'linear-gradient(135deg, #DEE2E6 0%, #CED4DA 50%, #ADB5BD 100%)',
          redGutter: '#DEE2E6'
        };
      case 'netra':
      case 'sepia':
        return {
          bg: '#F4ECD8',
          text: '#433422',
          frameBorder: '#A77A3F',
          frameBg: '#ECE0C6',
          accent: '#965A1E',
          gold: '#B8860B',
          shadow: 'rgba(70, 50, 25, 0.2)',
          paperTexture: 'radial-gradient(circle, #F7F1E1 0%, #EBDDC1 100%)',
          woodBorder: 'linear-gradient(135deg, #7A5328 0%, #9C6B35 50%, #5A3A17 100%)',
          redGutter: '#8C3224'
        };
      case 'mool':
      case 'light':
      default:
        return {
          bg: '#FFFDF9',
          text: '#2D1B0F',
          frameBorder: '#8C2818',
          frameBg: '#FDF7EB',
          accent: '#8C2818',
          gold: '#D4AF37',
          shadow: 'rgba(0, 0, 0, 0.15)',
          paperTexture: 'linear-gradient(180deg, #FFFDF9 0%, #F9F3E5 100%)',
          woodBorder: 'linear-gradient(135deg, #7A351D 0%, #9E4624 50%, #542211 100%)',
          redGutter: '#9E2A2B'
        };
    }
  };

  const st = getThemeStyles();

  // Typography scaling
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small':
        return { bani: 'text-sm sm:text-base leading-relaxed', meaning: 'text-xs sm:text-xs leading-normal' };
      case 'large':
      case 'xlarge':
        return { bani: 'text-lg sm:text-2xl leading-loose font-bold', meaning: 'text-xs sm:text-sm leading-relaxed' };
      default:
        return { bani: 'text-base sm:text-xl leading-relaxed font-bold', meaning: 'text-xs sm:text-sm leading-relaxed' };
    }
  };

  const fCls = getFontSizeClass();

  const resolveLinesForStanza = (orig: { hi: string[]; pb?: string[]; en?: string[] }) => {
    const hiLines = orig.hi || [];
    const rawEnLines = orig.en || [];
    const hasCleanRomanEn =
      rawEnLines.length > 0 &&
      rawEnLines.some((l) => Boolean(l?.trim()) && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(l));
    const resolvedEnLines = hasCleanRomanEn
      ? rawEnLines
      : hiLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));

    const primaryLines =
      language === 'en'
        ? (resolvedEnLines.length > 0 ? resolvedEnLines : hiLines)
        : language === 'pb'
        ? (orig.pb && orig.pb.length > 0
            ? orig.pb
            : hiLines.map((l) => devanagariToGurmukhi(l)))
        : hiLines;

    return { hiLines, primaryLines };
  };

  const stanzasToRender: PothiStanzaBlock[] =
    pageData.stanzas && pageData.stanzas.length > 0
      ? pageData.stanzas
      : [
          {
            id: pageData.id,
            verseType: pageData.verseType,
            originalLines: pageData.originalLines,
            shabdarth: pageData.shabdarth,
            bhavarth: pageData.bhavarth,
          },
        ];

  const isMultiStanzaPage = Boolean(pageData.stanzas && pageData.stanzas.length > 1);
  const firstStanzaResolved = resolveLinesForStanza(stanzasToRender[0]?.originalLines || pageData.originalLines);
  const sharedBottomText =
    pageData.sharedBottomBhavarth?.[language] || pageData.sharedBottomBhavarth?.hi || '';
  const hasAnyBhavarthOnPage =
    Boolean(sharedBottomText) ||
    stanzasToRender.some((s) => Boolean(s.bhavarth?.[language] || s.bhavarth?.hi));

  return (
    <div 
      ref={ref} 
      className="pothi-ang-page w-full min-h-[380px] sm:min-h-[460px] max-h-[68vh] sm:max-h-[74vh] rounded-3xl border-2 shadow-2xl relative flex flex-col items-stretch overflow-hidden"
      style={{
        backgroundColor: st.bg,
        color: st.text,
        borderColor: st.frameBorder,
        fontFamily: themeMode === 'classic' ? "system-ui, -apple-system, sans-serif" : "'Noto Serif Devanagari', 'Cinzel', serif",
      }}
    >
      <div 
        className="p-4 sm:p-6 flex-1 overflow-y-auto relative z-10 flex flex-col justify-start gap-3"
        style={{
          paddingLeft: '1.25rem',
          paddingRight: '1.25rem',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y'
        }}
      >
        {/* Page Header: Chapter Title & Meaning Toggle */}
        <div className="flex items-center justify-between gap-2 border-b pb-2" style={{ borderColor: `${st.accent}20` }}>
          <span className="text-xs sm:text-sm font-black font-serif opacity-85 truncate" style={{ color: st.accent }}>
            {pageData.chapterTitle || pageData.granthTitle}
          </span>
          {hasAnyBhavarthOnPage && (
            <button
              type="button"
              onClick={toggleMeaning}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-serif font-bold flex items-center gap-1 transition cursor-pointer shrink-0 border ${
                showMeaning
                  ? 'bg-[#8B2500] text-white border-[#8B2500]'
                  : 'bg-amber-500/10 text-amber-900 dark:text-amber-200 border-amber-500/30'
              }`}
              title={
                showMeaning
                  ? (language === 'pb' ? 'ਭਾਵਾਰਥ ਛੁਪਾਓ' : language === 'en' ? 'Hide Bhavarth' : 'भावार्थ छुपाएं')
                  : (language === 'pb' ? 'ਭਾਵਾਰਥ ਦਿਖਾਓ' : language === 'en' ? 'Show Bhavarth' : 'भावार्थ दिखाएं')
              }
            >
              {showMeaning ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ'}</span>
            </button>
          )}
        </div>

        {/* Sacred Opening Invocation on Ang 1 (always visible, including Arambh Vandna) */}
        {pageData.angNumber === 1 && (
          <div className="text-center pt-1 flex justify-center">
            <SatyanaamBanner language={language} size="xs" color="#92400E" />
          </div>
        )}

        {/* Unified Multi-Stanza Pothi Body (with inline Bhavarth under each stanza when ON) */}
        <div className={isMultiStanzaPage ? 'space-y-4 py-1' : 'space-y-3 py-2 my-auto'}>
          {stanzasToRender.map((stanza, sIdx) => {
            const { hiLines, primaryLines } = resolveLinesForStanza(stanza.originalLines);
            const isFirstStanzaOnBook = pageData.angNumber === 1 && sIdx === 0;
            const isLastStanzaOnBook =
              pageData.angNumber === totalPages && sIdx === stanzasToRender.length - 1;

            const cleanEdgeLines = (arr: string[]) =>
              arr
                .map((rawLine, lIdx) => {
                  let line = rawLine;
                  if (isFirstStanzaOnBook && lIdx === 0) {
                    line = stripLeadingInvocationBanner(line);
                  }
                  if (isLastStanzaOnBook && lIdx === arr.length - 1 && line) {
                    line = stripSingleTrailingBandagiBanner(line);
                  }
                  return line;
                })
                .filter((line) => Boolean(line.trim()));

            const displayPrimaryLines = cleanEdgeLines(primaryLines);
            const displayHiLines = cleanEdgeLines(hiLines);
            const stanzaBhav = stanza.bhavarth?.[language] || stanza.bhavarth?.hi || '';

            return (
              <div
                key={stanza.id || sIdx}
                className={`text-center ${sIdx > 0 ? 'pt-3 border-t border-amber-500/15' : ''}`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  {displayPrimaryLines.map((line, lIdx) => (
                    <p
                      key={lIdx}
                      className={`font-serif tracking-wide font-black ${fCls.bani}`}
                      style={{ color: st.text }}
                    >
                      {line}
                    </p>
                  ))}
                  {language === 'en' && displayHiLines.length > 0 && displayHiLines.join('\n') !== displayPrimaryLines.join('\n') && (
                    <div className="pt-1.5 mt-1 border-t border-amber-500/15 space-y-1 opacity-90">
                      {displayHiLines.map((line, lIdx) => (
                        <p
                          key={`pothi-dev-${sIdx}-${lIdx}`}
                          className={`font-serif tracking-wide font-bold ${fCls.meaning}`}
                          style={{ color: st.text }}
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {showMeaning && stanza.shabdarth && stanza.shabdarth.length > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-dashed border-amber-500/20 text-[11px] text-left max-w-2xl mx-auto">
                    <span className="font-bold opacity-80" style={{ color: st.accent }}>
                      {language === 'hi' ? 'शब्दार्थ:' : language === 'pb' ? 'ਸ਼ਬਦਾਰਥ:' : 'Word Meanings:'}{' '}
                    </span>
                    {stanza.shabdarth.map((sh, wIdx) => (
                      <span key={wIdx} className="opacity-90 mr-2.5">
                        <strong>{sh.word}:</strong> {sh.meaning}
                      </span>
                    ))}
                  </div>
                )}

                {showMeaning && stanzaBhav && (
                  <div className="mt-2 mx-auto max-w-2xl border-l-2 border-amber-500/60 bg-amber-500/10 px-3 py-1.5 rounded-r-lg text-left">
                    <p
                      className={`font-serif ${fCls.meaning} leading-relaxed opacity-95`}
                      style={{ color: st.text }}
                    >
                      {stanzaBhav}
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          {showMeaning && sharedBottomText && (
            <div className="mt-3 mx-auto max-w-2xl border-l-2 border-amber-500/60 bg-amber-500/10 px-3 py-2 rounded-r-lg text-left">
              <p
                className={`font-serif ${fCls.meaning} leading-relaxed opacity-95`}
                style={{ color: st.text }}
              >
                {sharedBottomText}
              </p>
            </div>
          )}
        </div>

        {/* Sacred Closing Salutation on Last Ang */}
        {pageData.angNumber === totalPages && (
          <div className="mt-2 pt-2 text-center border-t border-amber-500/20">
            <SahebBandagiFooter language={language} size="xs" color="#92400E" />
          </div>
        )}
      </div>
    </div>
  );
});

export const PothiFlipBook: React.FC<PothiFlipBookProps> = ({
  pages,
  initialPage = 0,
  granthName,
  language,
  onLanguageChange,
  themeMode = 'pothi',
  fontSize = 'normal',
  onFontSizeChange,
  onPageChange,
  onThemeChange,
  onSaveBookmark,
  onClose,
  onOpenSettings,
  onBoundaryPrev,
  onBoundaryNext,
  hasPrevBoundary = false,
  hasNextBoundary = false,
  showBhavarth,
  onToggleBhavarth
}) => {
  const { theme } = useAppTheme();
  const bookRef = useRef<any>(null);
  const [currentPage, setCurrentPage] = useState<number>(() =>
    Math.max(0, Math.min(Math.max(0, pages.length - 1), initialPage))
  );
  const currentPageRef = useRef<number>(currentPage);
  const [showMeaning, setShowMeaning] = useState<boolean>(showBhavarth ?? true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingPageId, setSpeakingPageId] = useState<string | number | null>(null);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);
  const [bookmarkedId, setBookmarkedId] = useState<string | number | null>(null);
  const [isAutoFlipping, setIsAutoFlipping] = useState<boolean>(false);
  const [flipSpeedSec, setFlipSpeedSec] = useState<number>(12);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const autoFlipTimerRef = useRef<any>(null);
  const [flipSoundEnabled, setFlipSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_flip_sound_enabled') !== 'false';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const onFlipSoundChange = (e: Event) => {
      const custom = e as CustomEvent<{ enabled?: boolean }>;
      if (typeof custom?.detail?.enabled === 'boolean') {
        setFlipSoundEnabled(custom.detail.enabled);
      } else {
        try {
          setFlipSoundEnabled(localStorage.getItem('sahebworld_flip_sound_enabled') !== 'false');
        } catch {}
      }
    };
    window.addEventListener('sahebworld_flip_sound_changed', onFlipSoundChange);
    return () => window.removeEventListener('sahebworld_flip_sound_changed', onFlipSoundChange);
  }, []);

  const playPaperTurnSound = () => {
    if (!flipSoundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const duration = 0.065;
      const sampleRate = ctx.sampleRate;
      const buffer = ctx.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const env = Math.sin((i / data.length) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.16;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      filter.Q.value = 0.9;
      noise.connect(filter);
      filter.connect(ctx.destination);
      noise.start();
      noise.onended = () => {
        ctx.close().catch(() => {});
      };
    } catch {
      // Safe no-op on restricted audio contexts
    }
  };

  // Touch gesture state for native fallback and smooth touch tracking
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  const chapterKey = pages[0]?.id || '';

  useEffect(() => {
    const maxIdx = Math.max(0, pages.length - 1);
    const clamped = Math.max(0, Math.min(maxIdx, initialPage));
    currentPageRef.current = clamped;
    setCurrentPage(clamped);
    scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialPage, pages.length, chapterKey]);

  // Handle Page Flip Event from react-pageflip
  const handleFlip = (e: any) => {
    if (e && typeof e.data === 'number') {
      const newPageIdx = Math.max(0, Math.min(Math.max(0, pages.length - 1), e.data));
      playPaperTurnSound();
      currentPageRef.current = newPageIdx;
      setCurrentPage(newPageIdx);
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      onPageChange?.(newPageIdx);
    }
  };

  // Flip Next / Prev programmatic calls
  const flipNext = () => {
    const curr = currentPageRef.current;
    if (curr < pages.length - 1) {
      const next = curr + 1;
      playPaperTurnSound();
      currentPageRef.current = next;
      setCurrentPage(next);
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      if (bookRef.current) {
        try {
          bookRef.current.pageFlip().flipNext();
        } catch {}
      }
      onPageChange?.(next);
    } else if (hasNextBoundary && onBoundaryNext) {
      playPaperTurnSound();
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      onBoundaryNext();
    }
  };

  const flipPrev = () => {
    const curr = currentPageRef.current;
    if (curr > 0) {
      const prev = curr - 1;
      playPaperTurnSound();
      currentPageRef.current = prev;
      setCurrentPage(prev);
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      if (bookRef.current) {
        try {
          bookRef.current.pageFlip().flipPrev();
        } catch {}
      }
      onPageChange?.(prev);
    } else if (hasPrevBoundary && onBoundaryPrev) {
      playPaperTurnSound();
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      onBoundaryPrev();
    }
  };

  const jumpToPage = (pageIdx: number) => {
    const clamped = Math.max(0, Math.min(Math.max(0, pages.length - 1), pageIdx));
    if (bookRef.current) {
      try {
        bookRef.current.pageFlip().turnToPage(clamped);
        return;
      } catch {
        // Fall through
      }
    }
    currentPageRef.current = clamped;
    setCurrentPage(clamped);
    onPageChange?.(clamped);
  };

  // Speech Reciter
  const handleSpeakLines = (lines: string[]) => {
    if (isSpeaking) {
      speechReciter.stop();
      setIsSpeaking(false);
      setSpeakingPageId(null);
    } else {
      setIsSpeaking(true);
      const activeData = pages[currentPage] || pages[0];
      if (activeData) {
        setSpeakingPageId(activeData.id);
        speechReciter.speak(lines.join(' '), language, () => {
          setIsSpeaking(false);
          setSpeakingPageId(null);
        });
      }
    }
  };

  // Copy to Clipboard
  const handleCopyText = (text: string, id: string | number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Bookmark
  const handleBookmark = (id: string | number) => {
    setBookmarkedId(id);
    if (onSaveBookmark) {
      onSaveBookmark(id);
    }
    setTimeout(() => setBookmarkedId(null), 2500);
  };

  // Auto Page Turner Effect
  useEffect(() => {
    if (isAutoFlipping) {
      autoFlipTimerRef.current = setInterval(() => {
        if (currentPage < pages.length - 1) {
          flipNext();
        } else {
          setIsAutoFlipping(false);
        }
      }, flipSpeedSec * 1000);
    } else {
      if (autoFlipTimerRef.current) clearInterval(autoFlipTimerRef.current);
    }
    return () => {
      if (autoFlipTimerRef.current) clearInterval(autoFlipTimerRef.current);
    };
  }, [isAutoFlipping, currentPage, pages.length, flipSpeedSec]);

  // Fullscreen handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Touch handlers for direct horizontal swipe support without breaking vertical scroll
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!e.touches || e.touches.length === 0) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = start.x - e.changedTouches[0].clientX;
    const dy = start.y - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      if (dx > 0) {
        flipNext();
      } else {
        flipPrev();
      }
    }
  };

  if (!pages || pages.length === 0) {
    const isDarkFolio = themeMode === 'black' || themeMode === 'dark' || themeMode === 'netra';
    return (
      <div className="w-full max-w-2xl mx-auto px-3 py-6">
        <div
          className={`rounded-3xl border px-6 py-10 sm:px-10 sm:py-14 text-center space-y-5 shadow-lg ${
            isDarkFolio
              ? 'bg-[#1C1713] border-amber-900/50 text-[#F5EBE0]'
              : 'bg-[#FBF9F5] border-stone-200 text-[#2D1B0F]'
          }`}
        >
          <p className="text-xs uppercase tracking-widest font-serif opacity-75">
            {language === 'pb' ? '।। ਸਤਯਨਾਮ ।।' : language === 'en' ? '|| Satyanaam ||' : '।। सत्यनाम ।।'}
          </p>
          <div className="border-t border-b border-current/15 py-6 space-y-2.5">
            <h3 className="text-xl sm:text-2xl font-serif font-bold">
              {granthName || (language === 'pb' ? 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ' : language === 'en' ? 'Nitnem Gutka Saheb' : 'नितनेम गुटका साहेब')}
            </h3>
            <p className="text-sm font-serif opacity-80 max-w-md mx-auto leading-relaxed">
              {language === 'pb'
                ? 'ਇਸ ਪੋਥੀ ਅਧਿਆਇ ਦਾ ਪਾਵਨ ਪਾਠ ਜੋੜੇ ਜਾਣ ਲਈ ਇਹ ਪੰਨਾ ਖਾਲੀ ਤੇ ਤਿਆਰ ਹੈ।'
                : language === 'en'
                ? 'This 3D Pothi folio is clean and ready for the upcoming authentic Path text.'
                : 'इस ३D पोथी पन्ने पर पावन पाठ संकलित किए जाने हेतु यह स्थान पूर्णतः रिक्त एवं तैयार है।'}
            </p>
          </div>
          <p className="text-xs font-serif font-semibold opacity-75">
            {language === 'pb' ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।' : language === 'en' ? '|| Saheb Bandagi Saheb ||' : '।। साहेब बंदगी साहेब ।।'}
          </p>
          {onClose && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#8B4513] hover:bg-[#72380f] text-white font-serif font-bold text-xs sm:text-sm transition cursor-pointer inline-flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                <span>
                  {language === 'pb' ? 'ਪਠਨ ਤੇ ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back to Reader' : 'पठन पर वापस जाएं'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const activeMeaningFlag = showBhavarth !== undefined ? showBhavarth : showMeaning;
  const handleMeaningToggle = () => {
    if (onToggleBhavarth) {
      onToggleBhavarth();
    } else {
      setShowMeaning((prev) => !prev);
    }
  };

  // Pure Clean Fallback View
  const Fallback3DView = (
    <div 
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full bg-white dark:bg-zinc-950 transition-all duration-300"
    >
      <PothiAngPage
        pageData={pages[currentPage] || pages[0]}
        pageNumber={currentPage + 1}
        totalPages={pages.length}
        language={language}
        themeMode={themeMode}
        fontSize={fontSize}
        onSpeak={handleSpeakLines}
        isSpeaking={isSpeaking && speakingPageId === (pages[currentPage]?.id)}
        onCopy={handleCopyText}
        isCopied={copiedId === (pages[currentPage]?.id)}
        onBookmark={handleBookmark}
        isBookmarked={bookmarkedId === (pages[currentPage]?.id)}
        controlledShowMeaning={activeMeaningFlag}
        onToggleControlledMeaning={handleMeaningToggle}
      />
    </div>
  );

  return (
    <div 
      ref={containerRef}
      className={`w-full h-full flex flex-col items-stretch transition-all duration-300 relative ${
        isFullscreen ? 'fixed inset-0 z-50 bg-white dark:bg-zinc-950 text-black dark:text-white overflow-hidden' : 'bg-white dark:bg-zinc-950'
      }`}
    >
      {/* Responsive 3D Pothi Top Bar: Zero mobile overlap between Title/Page and Language/Actions */}
      <div 
        style={{
          backgroundColor: themeMode === 'classic' ? '#FFFFFF' : theme.mode === 'mystic_dark' ? '#1A1109' : '#FFFFFF',
          borderBottom: `1px solid ${theme.cardBorder}`
        }}
        className="w-full px-3 sm:px-4 py-2 z-30 shadow-sm relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
      >
        <div className="flex items-center justify-between gap-2 w-full sm:w-auto sm:flex-1 min-w-0">
          <button 
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition active:scale-90 cursor-pointer shrink-0"
            style={{ color: theme.textSecondary }}
            aria-label={language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}
          >
            <ArrowLeft size={20} />
          </button>

          <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1 min-w-0 px-1">
            <h2 className="text-xs sm:text-sm font-bold leading-snug line-clamp-1 w-full" style={{ color: theme.textPrimary }}>
              {granthName}
            </h2>
            <p className="text-[11px] font-bold opacity-80 whitespace-nowrap tabular-nums" style={{ color: theme.textSecondary }}>
              {language === 'pb' ? 'ਪੰਨਾ' : language === 'en' ? 'Page' : 'पन्ना'} {currentPage + 1} / {pages.length}
            </p>
          </div>

          <div className="w-9 shrink-0 sm:hidden" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-center sm:justify-end gap-1.5 w-full sm:w-auto shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-amber-500/15">
          {/* Quick Language Switcher in 3D Pothi */}
          <div
            role="group"
            aria-label="Pothi Language"
            className="flex items-center bg-black/5 dark:bg-white/10 rounded-lg p-0.5 border border-amber-500/30 shrink-0"
          >
            {(['hi', 'pb', 'en'] as Language[]).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => {
                  if (onLanguageChange) {
                    onLanguageChange(lng);
                  } else {
                    window.dispatchEvent(new CustomEvent('sahebworld_lang_change', { detail: lng }));
                  }
                }}
                className={`min-h-[30px] px-2.5 py-0.5 rounded-md text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
                  language === lng
                    ? 'bg-[#8B2500] text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                title={lng === 'hi' ? 'हिंदी (Hindi)' : lng === 'pb' ? 'ਪੰਜਾਬੀ (Gurmukhi)' : 'English'}
              >
                {lng === 'hi' ? 'हिंदी' : lng === 'pb' ? 'ਪੰਜਾਬੀ' : 'EN'}
              </button>
            ))}
          </div>

          <button 
            type="button"
            onClick={toggleFullscreen}
            className={`min-h-[38px] px-2.5 py-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition active:scale-90 flex items-center gap-1 text-xs font-bold whitespace-nowrap cursor-pointer ${
              isFullscreen ? 'bg-[#8B2500] text-white hover:bg-amber-700' : ''
            }`}
            style={isFullscreen ? undefined : { color: theme.textSecondary }}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={19} />}
            {isFullscreen && (
              <span>
                {language === 'pb' ? 'ਆਮ ਸਕ੍ਰੀਨ (ਵਾਪਸ ਆਓ)' : language === 'en' ? 'Return' : 'वापस आएं'}
              </span>
            )}
          </button>
          
          <button
            type="button"
            onClick={() => {
              if (onOpenSettings) {
                onOpenSettings();
              } else {
                window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
              }
            }}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition active:scale-90 cursor-pointer"
            style={{ color: theme.textSecondary }}
            title={language === 'pb' ? 'ਏਕੀਕ੍ਰਿਤ ਪਾਠ ਤੇ ਐਪ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Unified Reading & App Settings' : 'एकीकृत पठन एवं ऐप सेटिंग्स'}
            aria-label={language === 'pb' ? 'ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Settings' : 'सेटिंग्स'}
          >
            <Settings size={19} />
          </button>
        </div>
      </div>

      {/* Main Content Area: 3D Single Ang Page Flip Experience */}
      <div 
        ref={scrollAreaRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 w-full overflow-y-auto px-3 sm:px-6 py-4 bg-amber-50/20 dark:bg-zinc-950 flex flex-col justify-between"
      >
        <PothiErrorBoundary fallback={Fallback3DView}>
          <div className="w-full max-w-3xl sm:max-w-4xl mx-auto my-auto space-y-4">
            {/* 3D Page Card Container */}
            <div className="w-full shadow-2xl rounded-3xl overflow-hidden transition-all duration-300">
              <PothiAngPage
                pageData={pages[currentPage] || pages[0]}
                pageNumber={currentPage + 1}
                totalPages={pages.length}
                language={language}
                themeMode={themeMode === 'pothi' ? 'classic' : themeMode}
                fontSize={fontSize}
                onSpeak={handleSpeakLines}
                isSpeaking={isSpeaking && speakingPageId === (pages[currentPage]?.id)}
                onCopy={handleCopyText}
                isCopied={copiedId === (pages[currentPage]?.id)}
                onBookmark={handleBookmark}
                isBookmarked={bookmarkedId === (pages[currentPage]?.id)}
                controlledShowMeaning={activeMeaningFlag}
                onToggleControlledMeaning={handleMeaningToggle}
              />
            </div>

            {/* Bottom 3D Page Navigation Controller Dock: Clean side-by-side buttons + compact single-line page badge */}
            <div
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-2 p-2.5 sm:p-3 bg-white/95 dark:bg-zinc-900/95 rounded-2xl border border-amber-500/30 shadow-lg backdrop-blur-sm select-none"
            >
              {(() => {
                const isPrevDisabled = currentPage === 0 && !(hasPrevBoundary && onBoundaryPrev);
                const isNextDisabled = currentPage >= pages.length - 1 && !(hasNextBoundary && onBoundaryNext);
                return (
                  <>
                    <div className="sm:order-2 flex items-center justify-center whitespace-nowrap shrink-0">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-mono font-black text-amber-900 dark:text-amber-200 whitespace-nowrap tabular-nums">
                        📖 {language === 'pb' ? 'ਪੰਨਾ' : language === 'en' ? 'Page' : 'पन्ना'} {currentPage + 1} / {pages.length}
                      </span>
                    </div>

                    <div className="w-full sm:w-auto sm:contents flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={flipPrev}
                        disabled={isPrevDisabled}
                        className={`flex-1 sm:flex-none sm:order-1 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                          isPrevDisabled
                            ? 'opacity-35 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                            : 'cursor-pointer bg-[#8B2500] text-white shadow-md hover:bg-amber-700 active:scale-95'
                        }`}
                      >
                        <ChevronLeft size={16} className="shrink-0" />
                        <span>{language === 'pb' ? 'ਪਿਛਲਾ ਪੰਨਾ' : language === 'en' ? 'Prev Page' : 'पिछला पन्ना'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={flipNext}
                        disabled={isNextDisabled}
                        className={`flex-1 sm:flex-none sm:order-3 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                          isNextDisabled
                            ? 'opacity-35 cursor-not-allowed bg-gray-100 dark:bg-zinc-800 text-gray-400'
                            : 'cursor-pointer bg-[#8B2500] text-white shadow-md hover:bg-amber-700 active:scale-95'
                        }`}
                      >
                        <span>{language === 'pb' ? 'ਅਗਲਾ ਪੰਨਾ' : language === 'en' ? 'Next Page' : 'अगला पन्ना'}</span>
                        <ChevronRight size={16} className="shrink-0" />
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </PothiErrorBoundary>
      </div>
    </div>
  );
};
