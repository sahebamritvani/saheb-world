import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  BookOpen,
  Volume2,
  VolumeX,
  Share2,
  Sparkles,
  Check,
  Search,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Bookmark,
  Copy,
  Info,
  Flame,
  Feather,
  Music,
  Compass,
  ArrowLeft,
  X,
  Layers,
  Heart
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import {
  SGGS_KABIR_STATS,
  SGGS_GRANTH_PARICHAY_CARDS,
  SGGS_21_CHAPTERS,
  resolveVerseChapterNumber,
  SggsKabirVerse
} from '../data/sggsKabirMetadata';
import { sacredHaptics } from '../services/haptics';
import { speechReciter } from '../services/audioDhun';
import { SacredLoader } from './SacredLoader';
import { PaginationControls } from './PaginationControls';
import { scrollActiveReaderToTop } from '../hooks/useAutoScroll';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  getInjectedSggsVerses,
} from '../services/adminSlotInjectorStore';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
} from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { isAdminAuthenticated } from '../services/adminAuth';

function buildMergedSggsVerses(baseVerses: SggsKabirVerse[]): SggsKabirVerse[] {
  const deletedSet = new Set(getSlotDeletedIds(8));
  const overrides = getSlotBuiltinOverrides(8);

  const patchedBase = baseVerses
    .filter((v) => !deletedSet.has(v.id))
    .map((v) => {
      const ov = overrides[v.id] as Record<string, unknown> | undefined;
      if (!ov) return v;
      const readLoc = (val: unknown, fb: { pb: string; hi: string; en: string }) => {
        if (!val) return fb;
        if (typeof val === 'string') {
          const clean = stripSmartPasteTags(val);
          return { pb: clean, hi: clean, en: clean };
        }
        const obj = val as Record<string, string>;
        return {
          pb: stripSmartPasteTags(obj.pb ?? fb.pb),
          hi: stripSmartPasteTags(obj.hi ?? fb.hi),
          en: stripSmartPasteTags(obj.en ?? fb.en),
        };
      };
      return {
        ...v,
        ang: typeof ov.ang === 'number' ? ov.ang : v.ang,
        title: readLoc(ov.title, v.title),
        moolGurmukhi: Array.isArray(ov.moolGurmukhi)
          ? (ov.moolGurmukhi as string[]).map((l) => stripSmartPasteTags(String(l)))
          : v.moolGurmukhi,
        moolDevanagari: Array.isArray(ov.moolDevanagari)
          ? (ov.moolDevanagari as string[]).map((l) => stripSmartPasteTags(String(l)))
          : v.moolDevanagari,
        moolRoman: Array.isArray(ov.moolRoman)
          ? (ov.moolRoman as string[]).map((l) => stripSmartPasteTags(String(l)))
          : v.moolRoman,
        bhavarth: readLoc(ov.bhavarth, v.bhavarth),
        chintan: readLoc(ov.chintan, v.chintan),
        acharana: readLoc(ov.acharana, v.acharana),
        samarpan: readLoc(ov.samarpan, v.samarpan),
        shabdarth: Array.isArray(ov.shabdarth)
          ? (ov.shabdarth as SggsKabirVerse['shabdarth'])
          : v.shabdarth,
      };
    });

  const injected = getInjectedSggsVerses().filter((v) => !deletedSet.has(v.id));
  return [...injected, ...patchedBase];
}

interface SggsKabirBaniEngineProps {
  onBack?: () => void;
}

export const SggsKabirBaniEngine: React.FC<SggsKabirBaniEngineProps> = ({ onBack }) => {
  const { language } = useLanguage();
  const { theme, registerChapterNavigator } = useAppTheme();

  const [activeTab, setActiveTab] = useState<'all' | 'salok' | 'shabad' | 'bavan-akhari' | 'dialogue' | 'raags' | 'history'>('all');
  const [selectedRaag, setSelectedRaag] = useState<string>('all');
  const [selectedChapterNum, setSelectedChapterNum] = useState<number | 'all'>('all');
  const [isOverviewExpanded, setIsOverviewExpanded] = useState<boolean>(true);
  const [openIntroCardId, setOpenIntroCardId] = useState<string | null>(SGGS_GRANTH_PARICHAY_CARDS[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scriptMode, setScriptMode] = useState<'pb' | 'hi' | 'en' | 'tri'>(
    language === 'pb' ? 'pb' : language === 'hi' ? 'hi' : 'en'
  );
  useEffect(() => {
    setScriptMode(language === 'pb' ? 'pb' : language === 'hi' ? 'hi' : 'en');
  }, [language]);
  const [expandedVerseId, setExpandedVerseId] = useState<string | null>('sggs-shabad-aval-allah');
  const [activeStepTab, setActiveStepTab] = useState<{ [verseId: string]: number }>({});
  const [copiedVerseId, setCopiedVerseId] = useState<string | null>(null);
  const [savedBookmarks, setSavedBookmarks] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('sahebworld_sggs_bookmarks');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  const [historyChapter, setHistoryChapter] = useState<0 | 1 | 2 | 3>(0);
  const [shlokJumpNumber, setShlokJumpNumber] = useState<string>('');
  const [shlokJumpError, setShlokJumpError] = useState<string | null>(null);

  const verseListRef = useRef<HTMLDivElement>(null);

  const PAGE_SIZE = 25;
  const [baseVerses, setBaseVerses] = useState<SggsKabirVerse[]>([]);
  const [versesCollection, setVersesCollection] = useState<SggsKabirVerse[]>([]);
  const [isLoadingSggs, setIsLoadingSggs] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingSggs(true);
    import('../data/sggsKabirBaniData')
      .then((mod) => {
        if (!cancelled) {
          setBaseVerses(mod.SGGS_KABIR_VERSES_COLLECTION);
          setVersesCollection(buildMergedSggsVerses(mod.SGGS_KABIR_VERSES_COLLECTION));
        }
      })
      .catch((err) => {
        console.error('Failed to lazy load SGGS Kabir Bani data:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingSggs(false);
        }
      });
    return () => {
      cancelled = true;
      speechReciter.stop();
    };
  }, []);

  useEffect(() => {
    const handleSlotsUpdated = () => {
      setVersesCollection(buildMergedSggsVerses(baseVerses));
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === 'saheb_world_injected_data_v1' ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        handleSlotsUpdated();
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSlotsUpdated);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSlotsUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleSlotsUpdated);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSlotsUpdated);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSlotsUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleSlotsUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, [baseVerses]);

  const handleShlokJump = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shlokJumpNumber.trim()) return;
    const num = parseInt(shlokJumpNumber.trim(), 10);
    if (isNaN(num)) {
      setShlokJumpError(
        language === 'pb'
          ? 'ਸਹੀ ਸਲੋਕ ਨੰਬਰ ਦਰਜ ਕਰੋ'
          : language === 'en'
          ? 'Please enter a valid Salok number'
          : 'सही सलोक संख्या दर्ज करें'
      );
      setTimeout(() => setShlokJumpError(null), 3000);
      return;
    }

    const targetId = `sggs-salok-${num}`;
    const salokList = versesCollection.filter(v => v.category === 'salok');
    const salokIdx = salokList.findIndex(v => v.id === targetId || v.id.endsWith(`-${num}`));
    const found = salokIdx >= 0 ? salokList[salokIdx] : versesCollection.find(v => v.id === targetId || v.id.endsWith(`-${num}`));
    if (found) {
      sacredHaptics.lightTap();
      setShlokJumpError(null);
      setShlokJumpNumber('');
      setActiveTab('salok');
      setSelectedRaag('all');
      setSelectedChapterNum('all');
      setSearchQuery('');
      if (salokIdx >= 0) {
        setCurrentPage(Math.floor(salokIdx / PAGE_SIZE) + 1);
      }
      setExpandedVerseId(found.id);
      setTimeout(() => {
        const el = document.getElementById(found.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    } else {
      setShlokJumpError(
        language === 'pb'
          ? `ਸਲੋਕ #${num} ਨਹੀਂ ਮਿਲਿਆ (੧ ਤੋਂ ੨੪੩ ਦਰਜ ਕਰੋ)`
          : language === 'en'
          ? `Salok #${num} not found (enter 1 to 243)`
          : `सलोक #${num} नहीं मिला (१ से २४३ दर्ज करें)`
      );
      setTimeout(() => setShlokJumpError(null), 3500);
    }
  };

  const toggleBookmark = (id: string) => {
    sacredHaptics.lightTap();
    setSavedBookmarks(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      if (typeof window !== 'undefined') {
        localStorage.setItem('sahebworld_sggs_bookmarks', JSON.stringify(next));
      }
      return next;
    });
  };

  const handleCopy = (verse: SggsKabirVerse) => {
    sacredHaptics.lightTap();
    const footer =
      language === 'pb'
        ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
        : language === 'en'
        ? '|| Saheb Bandagi Saheb || 🙏'
        : '।। साहेब बंदगी साहेब ।। 🙏';
    const textToCopy = `🌹 ।। सत्यनाम ।। 🌹\nੴ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ - ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਬਾਣੀ\n\n${verse.moolGurmukhi.join('\n')}\n\n[देवनागरी]:\n${verse.moolDevanagari.join('\n')}\n\n[भावार्थ]: ${verse.bhavarth[language] || verse.bhavarth.hi}\n\n[प्रमाण]: ${verse.sggsReference}\n${footer}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedVerseId(verse.id);
    setTimeout(() => setCopiedVerseId(null), 2500);
  };

  const handleTogglePlayVerse = (verse: SggsKabirVerse) => {
    sacredHaptics.lightTap();
    if (isPlayingAudio && currentPlayingId === verse.id) {
      speechReciter.stop();
      setIsPlayingAudio(false);
      setCurrentPlayingId(null);
      return;
    }

    const linesToRecite =
      language === 'pb'
        ? verse.moolGurmukhi
        : language === 'en'
        ? verse.moolRoman.length > 0
          ? verse.moolRoman
          : verse.moolDevanagari
        : verse.moolDevanagari;
    const meaning = verse.bhavarth[language] || verse.bhavarth.hi;
    const chunks = [...linesToRecite, meaning];

    setCurrentPlayingId(verse.id);
    setIsPlayingAudio(true);
    const spoken = chunks
      .map((c) => (c || '').replace(/([।॥])\s*[।॥]/g, '$1').trim())
      .join(' ')
      .replace(/([।॥])\s*[।॥]/g, '$1');
    speechReciter.speak(spoken, language, () => {
      setIsPlayingAudio(false);
      setCurrentPlayingId(null);
    });
  };

  const chapterCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (let i = 1; i <= 21; i++) counts[i] = 0;
    versesCollection.forEach((v) => {
      const ch = resolveVerseChapterNumber(v);
      if (ch && ch >= 1 && ch <= 21) {
        counts[ch] = (counts[ch] || 0) + 1;
      }
    });
    return counts;
  }, [versesCollection]);

  const activeChapterMeta = useMemo(() => {
    if (selectedChapterNum === 'all') return null;
    return SGGS_21_CHAPTERS.find((c) => c.number === selectedChapterNum) || null;
  }, [selectedChapterNum]);

  const handleSelectChapter = (chapterNum: number | 'all') => {
    sacredHaptics.lightTap();
    setSelectedChapterNum(chapterNum);
    setSelectedRaag('all');
    setSearchQuery('');
    setActiveTab('all');
    setCurrentPage(1);
    if (chapterNum !== 'all') {
      const firstVerseInCh = versesCollection.find((v) => resolveVerseChapterNumber(v) === chapterNum);
      if (firstVerseInCh) {
        setExpandedVerseId(firstVerseInCh.id);
      }
    }
    window.setTimeout(() => {
      verseListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const filteredVerses = useMemo(() => {
    const matched = versesCollection.filter(v => {
      // Tab filter
      if (activeTab !== 'all' && activeTab !== 'raags' && activeTab !== 'history') {
        if (v.category !== activeTab) return false;
      }
      // 21 Ragas & Chapters filter
      if (selectedChapterNum !== 'all') {
        if (resolveVerseChapterNumber(v) !== selectedChapterNum) return false;
      }
      // Raag filter
      if (selectedRaag !== 'all' && v.raag && !v.raag.includes(selectedRaag)) {
        return false;
      }
      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        v.title.pb.toLowerCase().includes(q) ||
        v.title.hi.toLowerCase().includes(q) ||
        v.title.en.toLowerCase().includes(q) ||
        v.moolGurmukhi.some(l => l.toLowerCase().includes(q)) ||
        v.moolDevanagari.some(l => l.toLowerCase().includes(q)) ||
        v.bhavarth.hi.toLowerCase().includes(q) ||
        v.bhavarth.pb.toLowerCase().includes(q) ||
        v.ang.toString().includes(q)
      );
    });

    const getSalokOrder = (v: SggsKabirVerse): number => {
      const idMatch = v.id.match(/salok-(\d+)/i);
      if (idMatch) return parseInt(idMatch[1], 10);
      const titleMatch = (v.title?.en || v.title?.hi || '').match(/(\d+)/);
      if (titleMatch) return parseInt(titleMatch[1], 10);
      return Number.MAX_SAFE_INTEGER;
    };

    const categoryRank: Record<SggsKabirVerse['category'], number> = {
      salok: 0,
      shabad: 1,
      'bavan-akhari': 2,
      dialogue: 3,
    };

    return [...matched].sort((a, b) => {
      const rankDiff = (categoryRank[a.category] ?? 9) - (categoryRank[b.category] ?? 9);
      if (rankDiff !== 0) return rankDiff;
      if (a.category === 'salok' && b.category === 'salok') {
        const numDiff = getSalokOrder(a) - getSalokOrder(b);
        if (numDiff !== 0) return numDiff;
      }
      if (a.ang !== b.ang) return a.ang - b.ang;
      return a.id.localeCompare(b.id);
    });
  }, [versesCollection, activeTab, selectedChapterNum, selectedRaag, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, selectedChapterNum, selectedRaag, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredVerses.length / PAGE_SIZE));

  const paginatedVerses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredVerses.slice(start, start + PAGE_SIZE);
  }, [filteredVerses, currentPage]);

  const handleSggsPageChange = (page: number) => {
    sacredHaptics.lightTap();
    setCurrentPage(page);
    verseListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const sggsNavRef = useRef({
    activeTab,
    currentPage,
    totalPages,
    selectedChapterNum,
    isLoadingSggs,
    handleSelectChapter,
  });
  sggsNavRef.current = {
    activeTab,
    currentPage,
    totalPages,
    selectedChapterNum,
    isLoadingSggs,
    handleSelectChapter,
  };

  useEffect(() => {
    if (activeTab === 'history' || activeTab === 'raags') {
      return registerChapterNavigator(null);
    }
    return registerChapterNavigator({
      hasNextChapter: () => {
        const s = sggsNavRef.current;
        if (s.currentPage < s.totalPages) return true;
        return typeof s.selectedChapterNum === 'number' && s.selectedChapterNum < 21;
      },
      goToNextChapter: () => {
        const s = sggsNavRef.current;
        if (s.currentPage < s.totalPages) {
          setCurrentPage((p) => p + 1);
          scrollActiveReaderToTop(null, 'instant');
        } else if (typeof s.selectedChapterNum === 'number' && s.selectedChapterNum < 21) {
          s.handleSelectChapter(s.selectedChapterNum + 1);
          scrollActiveReaderToTop(null, 'instant');
        }
      },
      isContentLoading: () => sggsNavRef.current.isLoadingSggs,
    });
  }, [activeTab, currentPage, totalPages, selectedChapterNum, registerChapterNavigator]);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full pb-24">
      {/* Header Banner: Guru Granth Sahib & Satguru Kabir Saheb Concordance Engine */}
      <div
        style={{
          background: 'linear-gradient(135deg, #78350F 0%, #B45309 50%, #D97706 100%)',
          color: '#FFFFFF',
        }}
        className="rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden text-white"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold font-serif border border-white/20">
              <span>☬</span>
              <span>
                {language === 'pb'
                  ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਬਾਣੀ'
                  : language === 'en'
                  ? 'Sri Guru Granth Sahib & Satguru Kabir Saheb Bani'
                  : 'श्री गुरु ग्रंथ साहिब एवं सतगुरु कबीर साहेब वाणी'}
              </span>
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-4xl font-black font-serif tracking-wide leading-tight">
              {language === 'pb'
                ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਬਾਣੀ'
                : language === 'en'
                ? 'Sacred Bani of Satguru Kabir Saheb in Sri Guru Granth Sahib Ji'
                : 'श्री गुरु ग्रंथ साहिब जी में सतगुरु कबीर साहेब की पावन वाणी'}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 font-serif max-w-3xl mt-1.5 leading-relaxed">
              {language === 'pb'
                ? 'ਪੰਚਮ ਪਾਤਸ਼ਾਹ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਵੱਲੋਂ ਸ੍ਰੀ ਆਦਿ ਗ੍ਰੰਥ ਸਾਹੇਬ ਜੀ ਵਿੱਚ ਸੁਭਾਇਮਾਨ ੨੨੭ ਸ਼ਬਦ (੧੭ ਰਾਗ), ੨੪੩ ਸਲੋਕ, ਬਾਵਨ ਅੱਖਰੀ ਤੇ ਥਿਤੀ ਬਾਣੀ ਦਾ ਸਰਬੋਤਮ ਸੰਕਲਨ।'
                : language === 'en'
                ? 'Authentic collection of 227 Shabads (17 Raags), 243 Saloks, Bavan Akhree & Thiti enshrined by Fifth Master Sri Guru Arjan Dev Ji in Sri Adi Granth Saheb Ji.'
                : 'पंचम पातशाह श्री गुरु अर्जन देव जी द्वारा श्री आदि ग्रंथ साहेब में प्रतिष्ठित २२७ शब्द (१७ राग), २४३ सलोक, बावन अखरी एवं पावन पदों का प्रामाणिक दिव्य ज्ञान-इंजन।'}
            </p>
          </div>

          {/* Quick Statistics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/20">
            <div className="bg-black/20 rounded-2xl p-2.5 border border-white/10 text-center">
              <span className="text-lg sm:text-xl font-mono font-black block text-amber-300">
                {SGGS_KABIR_STATS.totalShabads}
              </span>
              <span className="text-[10px] opacity-80 font-serif">
                {language === 'pb' ? 'ਪਾਵਨ ਸ਼ਬਦ / ਪਦੇ' : language === 'en' ? 'Sacred Shabads / Padas' : 'पावन शब्द / पद'}
              </span>
            </div>
            <div className="bg-black/20 rounded-2xl p-2.5 border border-white/10 text-center">
              <span className="text-lg sm:text-xl font-mono font-black block text-amber-300">
                {SGGS_KABIR_STATS.totalSaloks}
              </span>
              <span className="text-[10px] opacity-80 font-serif">
                {language === 'pb' ? 'ਸਲੋਕ ਭਗਤ ਕਬੀਰ ਕੇ' : language === 'en' ? 'Saloks of Bhagat Kabir' : 'सलोक भगत कबीर जीउ के'}
              </span>
            </div>
            <div className="bg-black/20 rounded-2xl p-2.5 border border-white/10 text-center">
              <span className="text-lg sm:text-xl font-mono font-black block text-amber-300">
                {SGGS_KABIR_STATS.totalRaags}
              </span>
              <span className="text-[10px] opacity-80 font-serif">
                {language === 'pb' ? 'ਸ਼ਾਸਤਰੀ ਰਾਗ' : language === 'en' ? 'Classical Raags' : 'शास्त्रीय राग'}
              </span>
            </div>
            <div className="bg-black/20 rounded-2xl p-2.5 border border-white/10 text-center">
              <span className="text-lg sm:text-xl font-mono font-black block text-amber-300">
                {language === 'pb' ? '੫੪੧+' : '541+'}
              </span>
              <span className="text-[10px] opacity-90 font-serif block">
                {language === 'pb' ? 'ਕੁੱਲ ਪਾਵਨ ਬਾਣੀ ਅੰਸ਼' : language === 'en' ? 'Total Sacred Verses' : 'कुल पावन श्लोक/पद'}
              </span>
              <span className="text-[9.5px] text-amber-100/85 font-serif block mt-0.5 leading-snug">
                {language === 'pb'
                  ? '੫੪੧+ ਕੁੱਲ ਬਾਣੀਆਂ (੨੧੮ ਸੰਕਲਿਤ ਪ੍ਰਸੰਗ ਉਪਲਬਧ)'
                  : language === 'en'
                  ? '541+ Total Verses (218 Compiled Entries Available)'
                  : '५४१+ कुल वाणियाँ (२१८ संकलित प्रसंग उपलब्ध)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible "ग्रंथ परिचय एवं राग/अध्याय सूची (Scripture Overview & Ragas Directory)" */}
      <div
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
        className="rounded-3xl border shadow-sm overflow-hidden"
      >
        <button
          type="button"
          onClick={() => {
            sacredHaptics.lightTap();
            setIsOverviewExpanded((prev) => !prev);
          }}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left transition hover:bg-amber-500/5 cursor-pointer"
          aria-expanded={isOverviewExpanded}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#8B2500] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                className="font-serif font-black text-base sm:text-lg truncate"
                style={{ color: theme.sacredMaroon }}
              >
                {language === 'pb'
                  ? 'ਗ੍ਰੰਥ ਪਰਿਚਯ ਤੇ ੨੧ ਰਾਗ / ਅਧਿਆਇ ਸੂਚੀ'
                  : language === 'en'
                  ? 'Scripture Overview & All 21 Ragas / Chapters Directory'
                  : 'ग्रंथ परिचय एवं २१ राग / अध्याय सूची'}
              </h2>
              <p className="text-xs font-serif opacity-75 truncate">
                {language === 'pb'
                  ? 'ਪਵਿੱਤਰ ਗ੍ਰੰਥ ਪਰਿਚਯ, ਸਤਯਨਾਮ ਤੱਤ-ਗਿਆਨ ਤੇ ਅੰਗ ੯੧–੧੩੭੭ ਤੱਕ ਦੇ ਸਾਰੇ ੨੧ ਭਾਗ'
                  : language === 'en'
                  ? 'Sacred Scripture Overview, Core Satyanaam Philosophy & All 21 Sections (Ang 91–1377)'
                  : 'पावन ग्रंथ परिचय, मुख्य तत्वज्ञान तथा अंग ९१ से १३७७ तक के सभी २१ राग व अध्याय'}
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-serif font-bold text-[#8B2500] dark:text-amber-300 flex items-center gap-1 shrink-0">
            <span>
              {isOverviewExpanded
                ? language === 'pb'
                  ? 'ਸੰਖੇਪ'
                  : language === 'en'
                  ? 'Collapse'
                  : 'बंद करें'
                : language === 'pb'
                ? 'ਖੋਲ੍ਹੋ'
                : language === 'en'
                ? 'Explore'
                : 'खोलें'}
            </span>
            {isOverviewExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {isOverviewExpanded && (
          <div className="px-4 sm:px-6 pb-6 pt-2 space-y-6 border-t border-amber-500/15">
            {/* 4 Collapsible "ग्रंथ परिचय" Accordion Cards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3
                  className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5"
                  style={{ color: theme.sacredMaroon }}
                >
                  <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>
                    {language === 'pb'
                      ? 'ਗ੍ਰੰਥ ਪਰਿਚਯ (ਮੁੱਖ ਨੁਕਤੇ)'
                      : language === 'en'
                      ? 'Granth Parichay — Scripture Overview'
                      : 'ग्रंथ परिचय — मुख्य बिंदु'}
                  </span>
                </h3>
                <span className="text-[11px] font-serif opacity-70">
                  {language === 'pb'
                    ? 'ਕਿਸੇ ਵੀ ਕਾਰਡ ਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਟੈਪ ਕਰੋ'
                    : language === 'en'
                    ? 'Tap any card to expand'
                    : 'विवरण देखने हेतु किसी भी कार्ड पर टैप करें'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {SGGS_GRANTH_PARICHAY_CARDS.map((card) => {
                  const isCardOpen = openIntroCardId === card.id;
                  return (
                    <div
                      key={card.id}
                      style={{
                        backgroundColor: isCardOpen ? theme.bgSecondary : 'transparent',
                        borderColor: isCardOpen ? theme.accentGold : theme.cardBorder,
                      }}
                      className="rounded-2xl border transition-all overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setOpenIntroCardId((prev) => (prev === card.id ? null : card.id));
                        }}
                        className="w-full p-3.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                        aria-expanded={isCardOpen}
                      >
                        <div className="min-w-0 space-y-1">
                          <h4
                            className="font-serif font-black text-xs sm:text-sm"
                            style={{ color: theme.sacredMaroon }}
                          >
                            {card.title[language] || card.title.hi}
                          </h4>
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold font-serif bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/25">
                            {card.badge[language] || card.badge.hi}
                          </span>
                        </div>
                        {isCardOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#8B2500] dark:text-amber-300 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 opacity-60 shrink-0" />
                        )}
                      </button>

                      {isCardOpen && (
                        <div className="px-3.5 pb-3.5 pt-1 border-t border-amber-500/15 text-xs sm:text-sm font-serif leading-relaxed opacity-90">
                          {card.body[language] || card.body.hi}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Interactive 21 Ragas & Chapters Directory (#1 to #21) */}
            <div className="space-y-3 pt-2 border-t border-amber-500/15">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3
                  className="text-xs sm:text-sm font-black font-serif flex items-center gap-1.5"
                  style={{ color: theme.sacredMaroon }}
                >
                  <Music className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>
                    {language === 'pb'
                      ? '੨੧ ਰਾਗ ਤੇ ਅਧਿਆਇ ਸੂਚੀ (#1–#21) — ਪਾਠ ਖੋਲ੍ਹਣ ਲਈ ਟੈਪ ਕਰੋ'
                      : language === 'en'
                      ? 'All 21 Ragas & Chapters Directory (#1–#21) — Tap to Open Reader'
                      : '२१ राग एवं अध्याय सूची (#1–#21) — वाणी पढ़ने हेतु चुनें'}
                  </span>
                </h3>
                {selectedChapterNum !== 'all' && (
                  <button
                    type="button"
                    onClick={() => handleSelectChapter('all')}
                    className="px-3 py-1 rounded-xl bg-[#8B2500] text-white text-xs font-serif font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <span>
                      {language === 'pb'
                        ? 'ਸਾਰੇ ੨੧ ਅਧਿਆਇ ਵੇਖੋ'
                        : language === 'en'
                        ? 'Show All 21 Sections'
                        : 'सभी २१ अध्याय देखें'}
                    </span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SGGS_21_CHAPTERS.map((ch) => {
                  const isSelected = selectedChapterNum === ch.number;
                  const count = chapterCounts[ch.number] || 0;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(ch.number)}
                      style={{
                        backgroundColor: isSelected ? '#8B2500' : theme.bgSecondary,
                        borderColor: isSelected ? '#8B2500' : theme.cardBorder,
                        color: isSelected ? '#FFFFFF' : theme.textPrimary,
                      }}
                      className="p-3.5 rounded-2xl border text-left transition-all cursor-pointer hover:border-amber-600/60 flex flex-col justify-between gap-2 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-[#8B2500] text-white'
                            }`}
                          >
                            {ch.number}
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-serif font-black text-xs sm:text-sm leading-snug">
                              {ch.title[language] || ch.title.hi}
                            </h4>
                            <span
                              className={`text-[10px] font-mono font-bold block mt-0.5 ${
                                isSelected ? 'text-amber-200' : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {ch.angRange[language] || ch.angRange.hi}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold shrink-0 ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : count > 0
                              ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20'
                          }`}
                        >
                          {count > 0
                            ? `${count}`
                            : language === 'pb'
                            ? 'ਤਿਆਰ'
                            : language === 'en'
                            ? 'Ready'
                            : 'तैयार'}
                        </span>
                      </div>

                      <p
                        className={`text-[11px] font-serif leading-relaxed line-clamp-2 ${
                          isSelected ? 'text-amber-50/95' : 'opacity-80'
                        }`}
                      >
                        {ch.shortDesc[language] || ch.shortDesc.hi}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Script Selector & Search Tool Strip */}
      <div
        ref={verseListRef}
        style={{ backgroundColor: theme.cardBg }}
        className="rounded-2xl p-3.5 shadow-sm space-y-3"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:flex-1">
            <Search className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'pb'
                  ? 'ਸ਼ਬਦ, ਸਲੋਕ, ਅੰਗ ਨੰਬਰ ਜਾਂ ਰਾਗ ਖੋਜੋ (ਜਿਵੇਂ: ਅਵਲਿ ਅਲਹ, ਰਸਨਾ, ਗਉੜੀ)...'
                  : language === 'en'
                  ? 'Search Shabad, Salok, Ang number or Raag (e.g. Avali Allah, Gauri)...'
                  : 'शब्द, सलोक, अंग नंबर या राग खोजें (उदा: अवलि अलह, रसना, गउड़ी)...'
              }
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-black/5 dark:bg-white/5 border-none focus:ring-2 focus:ring-amber-500 font-medium"
              style={{ color: theme.textPrimary }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Go to Shlok Number Jump Box */}
          <form 
            onSubmit={handleShlokJump}
            className="flex items-center gap-1.5 shrink-0 bg-amber-500/10 dark:bg-amber-400/10 p-1 rounded-xl border border-amber-500/25 w-full sm:w-auto justify-between sm:justify-start"
          >
            <div className="flex items-center gap-1 pl-1">
              <span className="text-[11px] font-serif font-black text-amber-900 dark:text-amber-200 whitespace-nowrap">
                {language === 'pb' ? 'ਸਲੋਕ ਨੰ.' : language === 'en' ? 'Salok #' : 'सलोक नं.'}
              </span>
            </div>
            <input
              type="number"
              min="1"
              max="243"
              value={shlokJumpNumber}
              onChange={(e) => setShlokJumpNumber(e.target.value)}
              placeholder="1-243"
              className="w-16 sm:w-18 px-2 py-1 rounded-lg border border-amber-500/30 bg-white dark:bg-zinc-800 text-xs font-bold font-mono focus:ring-2 focus:ring-amber-500 text-center"
              style={{ color: theme.textPrimary }}
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg font-serif font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition flex items-center gap-1 cursor-pointer active:scale-95"
              title={language === 'pb' ? 'ਸਲੋਕ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Open Salok' : 'सलोक खोलें'}
            >
              <span>{language === 'pb' ? 'ਜਾਓ' : language === 'en' ? 'Go' : 'जाएं'}</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </form>

          {/* Script Modes (Gurmukhi, Devanagari, Roman, 3-in-1) */}
          <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
            <span className="text-[11px] font-serif font-bold text-gray-500 mr-1 hidden sm:inline">
              {language === 'pb' ? 'ਲਿਪੀ:' : language === 'en' ? 'Script:' : 'लिपि:'}
            </span>
            {[
              { id: 'tri' as const, label: '🌐 3-in-1' },
              { id: 'pb' as const, label: '☬ ਗੁਰਮੁਖੀ' },
              { id: 'hi' as const, label: '🪷 देवनागरी' },
              { id: 'en' as const, label: '🔤 Roman' },
            ].map((scr) => (
              <button
                key={scr.id}
                type="button"
                onClick={() => setScriptMode(scr.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-serif font-bold transition-all cursor-pointer ${
                  scriptMode === scr.id
                    ? 'bg-[#8B2500] text-white shadow-xs'
                    : 'bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-amber-500/10'
                }`}
              >
                {scr.label}
              </button>
            ))}
          </div>
        </div>

        {shlokJumpError && (
          <div className="p-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold text-center animate-fadeIn shadow-xs">
            {shlokJumpError}
          </div>
        )}

        {/* Section Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide pt-1">
          {[
            { id: 'all', label: language === 'pb' ? '🌟 ਸਭ ਪਾਵਨ ਬਾਣੀ' : language === 'en' ? '🌟 All Sacred Bani' : '🌟 सम्पूर्ण वाणी' },
            { id: 'salok', label: language === 'pb' ? '📜 ਸਲੋਕ (੨੪੩)' : language === 'en' ? '📜 Saloks (243)' : '📜 सलोक (२४३)' },
            { id: 'shabad', label: language === 'pb' ? '🎶 ਰਾਗ ਸ਼ਬਦ' : language === 'en' ? '🎶 Raag Shabads' : '🎶 राग शब्द' },
            { id: 'bavan-akhari', label: language === 'pb' ? '🔤 ਬਾਵਨ ਅਖਰੀ' : language === 'en' ? '🔤 Bavan Akhree' : '🔤 बावन अखरी' },
            { id: 'dialogue', label: language === 'pb' ? '👑 ਗੁਰੂ ਸਹਿਬਾਨ ਸੰਵਾਦ' : language === 'en' ? '👑 Guru Dialogue' : '👑 गुरु साहिबान संवाद' },
            { id: 'raags', label: language === 'pb' ? '🎼 ੨੧ ਰਾਗ ਤੇ ਅਧਿਆਇ' : language === 'en' ? '🎼 21 Ragas & Chapters' : '🎼 २१ राग व अध्याय' },
            { id: 'history', label: language === 'pb' ? '🏛️ ਪਾਵਨ ਇਤਿਹਾਸ' : language === 'en' ? '🏛️ Sacred History' : '🏛️ पावन इतिहास' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#8B2500] text-white shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-amber-500/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: ALL 21 RAGAS & CHAPTERS OVERVIEW */}
      {activeTab === 'raags' && (
        <div className="space-y-4">
          <div
            style={{ backgroundColor: theme.cardBg }}
            className="rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b pb-3 border-amber-500/20 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-amber-600" />
                <h3 className="font-serif font-black text-base sm:text-lg" style={{ color: theme.sacredMaroon }}>
                  {language === 'pb'
                    ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ੨੧ ਰਾਗ ਤੇ ਅਧਿਆਇ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਬਾਣੀ'
                    : language === 'en'
                    ? 'Kabir Bani Across All 21 Ragas & Chapters in Sri Guru Granth Sahib Ji'
                    : 'श्री गुरु ग्रंथ साहिब जी के २१ रागों एवं अध्यायों में कबीर वाणी'}
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-full">
                {language === 'pb' ? 'ਕੁੱਲ ੨੧ ਭਾਗ · ਅੰਗ ੯੧–੧੩੭੭' : language === 'en' ? '21 Sections · Ang 91–1377' : '२१ अध्याय · अंग ९१–१३७७'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {SGGS_21_CHAPTERS.map((ch) => {
                const count = chapterCounts[ch.number] || 0;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChapter(ch.number)}
                    className="p-3.5 rounded-2xl border border-amber-500/20 hover:border-amber-600 bg-amber-500/5 hover:bg-amber-500/10 transition-all cursor-pointer flex items-center justify-between gap-2 text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-xl bg-[#8B2500] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {ch.number}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-serif font-black text-sm text-gray-800 dark:text-gray-100 group-hover:text-amber-700 transition truncate">
                          {ch.title[language] || ch.title.hi}
                        </h4>
                        <span className="text-[10px] text-gray-500 block font-mono">
                          {ch.angRange[language] || ch.angRange.hi}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 shrink-0">
                      {count > 0 ? count : '0'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SACRED HISTORY & CONCORDANCE - THREE-CHAPTER INTERACTIVE ENCYCLOPEDIA */}
      {activeTab === 'history' && (
        <div
          style={{ backgroundColor: theme.cardBg }}
          className="rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 font-serif leading-relaxed border border-amber-500/10 backdrop-blur-md"
        >
          {/* Main Title Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-amber-500/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-serif font-black text-lg sm:text-2xl" style={{ color: theme.sacredMaroon }}>
                  {language === 'pb'
                    ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ'
                    : language === 'en'
                    ? 'Sacred Bani of Satguru Kabir Saheb in Sri Guru Granth Sahib Ji'
                    : 'श्री गुरु ग्रंथ साहिब जी में सतगुरु कबीर साहेब की पावन वाणी'}
                </h3>
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                  {language === 'pb' 
                    ? 'ਪੂਰਨ ਇਤਿਹਾਸਕ ਸੰਦਰਭ, ਪ੍ਰਮਾਣਿਕ ਅੰਕੜੇ ਅਤੇ ੧੭ ਰਾਗਾਂ ਦਾ ਅਧਿਆਤਮਿਕ ਸੰਕਲਨ' 
                    : language === 'en'
                    ? 'Complete Historical Context, Authentic Statistics & Classification Across 17 Classical Raags'
                    : 'ऐतिहासिक संदर्भ, प्रमाणिक विवरण एवं १७ शास्त्रीय रागों का संपूर्ण वर्गीकरण'}
                </p>
              </div>
            </div>

            {/* Chapter Swapper Pills */}
            <div className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 p-1 rounded-2xl self-start sm:self-auto border border-amber-500/10">
              {([0, 1, 2, 3] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setHistoryChapter(ch);
                  }}
                  style={{
                    backgroundColor: historyChapter === ch ? theme.buttonPrimaryBg : 'transparent',
                    color: historyChapter === ch ? theme.buttonPrimaryText : theme.textSecondary,
                  }}
                  className="px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap"
                >
                  {ch === 0
                    ? (language === 'pb' ? 'ਸਟੀਕ' : language === 'en' ? 'Intro' : 'सटीक')
                    : (language === 'pb' ? `ਅਧਿ. ${ch}` : language === 'en' ? `Ch. ${ch}` : `अध्याय ${ch}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Chapter Content Router */}
          <div className="space-y-6 text-xs sm:text-sm text-gray-700 dark:text-gray-200">
            
            {/* CHAPTER 0: SATEEK INTRODUCTION (Provided by User) */}
            {historyChapter === 0 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="text-amber-600 font-mono font-black text-lg">
                    {language === 'pb' ? 'ਸਟੀਕ:' : language === 'en' ? 'Intro:' : 'सटीक:'}
                  </span>
                  <h4 className="font-serif font-black text-base sm:text-lg text-amber-800 dark:text-amber-300">
                    {language === 'pb' 
                      ? 'ਸਲੋਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਜੀਵਨ ਪਰਿਚੈ)' 
                      : language === 'en'
                      ? 'Salok Satguru Kabir Saheb (Sacred Life Introduction)'
                      : 'सलोक सतगुरु कबीर साहेब (जीवन परिचय)'}
                  </h4>
                </div>

                <div className="space-y-4 text-justify leading-relaxed font-serif">
                  {language === 'pb' ? (
                    <>
                      <p>ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਭਾਰਤ ਦੇ ਪ੍ਰਸਿੱਧ ਸੰਤਾਂ ਤੇ ਭਗਤਾਂ ਵਿਚੋਂ ਇਕ ਹੋਏ ਹਨ। ਆਪ ਜੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਜੇਠ ਸੁਦੀ ੧੫ ਸੰਮਤ ੧੪੫੫ ਨੂੰ ਬਨਾਰਸ ਦੇ ਪਾਵਨ ਲਹਰਤਾਰਾ ਸਰੋਵਰ ਵਿਖੇ ਕਮਲ ਦੇ ਫੁੱਲ ਉੱਤੇ ਹੋਇਆ। ਇਥੋਂ ਇਸ ਨਵ-ਜੰਮੇ ਬਾਲਕ ਨੂੰ ਨੀਰੂ ਤੇ ਨੀਮਾ ਜੀ ਨੇ ਚੁੱਕ ਕੇ ਆਪਣੇ ਘਰ ਲੈ ਆਂਦਾ ਅਤੇ ਆਪਣੇ ਪੁੱਤਰ ਸਮਾਨ ਹੀ ਦੇਖਭਾਲ ਕਰ ਕੇ ਪਾਲਿਆ।</p>
                      <p>ਉਪਰੰਤ ਸਮੇਂ ਅਨੁਸਾਰ ਆਪ ਜੀ ਦਾ ਨਾਮ ਕਬੀਰ ਰਖਿਆ ਗਿਆ। ਪਰ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਸੁਭਾਵਕ ਹੀ ਝੁਕਾਉ ਸਤਿ, ਨਾਮ-ਸਿਮਰਨ ਅਤੇ ਆਤਮ-ਗਿਆਨ ਵੱਲ ਸੀ। ਜਦ ਜਵਾਨ ਹੋਏ ਤਾਂ ਇਹਨਾਂ ਦਾ ਵਿਆਹ ਮਾਤਾ ਲੋਈ ਜੀ ਨਾਲ ਹੋਇਆ, ਜਿਨ੍ਹਾਂ ਤੋਂ ਪੁੱਤਰ ਕਮਾਲ ਅਤੇ ਪੁੱਤਰੀ ਕਮਾਲੀ ਹੋਏ।</p>
                      <p>ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਬਨਾਰਸ ਵਿੱਚ ਸੁਆਮੀ ਰਾਮਾਨੰਦ ਜੀ ਤੋਂ ਗੁਰ-ਦੀਖਿਆ ਤੇ ਨਾਮ ਉਪਦੇਸ਼ ਲਿਆ। ਉਸ ਸਮੇਂ ਕਾਸ਼ੀ ਵਿਦਵਾਨਾਂ ਦਾ ਕੇਂਦਰ ਹੋਣ ਕਰਕੇ ਆਪ ਜੀ ਨੇ ਸਭ ਮਤ-ਮਤਾਂਤਰਾਂ ਦੇ ਪਾਖੰਡ ਤੇ ਕਰਮਕਾਂਡ ਦਾ ਖੰਡਨ ਕਰਕੇ ਸੱਚਾ ਗਿਆਨ ਮਾਰਗ ਦਰਸਾਇਆ।</p>
                      <p>ਬਾਦਸ਼ਾਹ ਸਿਕੰਦਰ ਲੋਧੀ ਜਦ ਸੰਮਤ ੧੫੪੭ ਵਿਚ ਬਨਾਰਸ ਆਇਆ ਤਾਂ ਈਰਖਾਵਾਦੀ ਲੋਕਾਂ ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੂੰ ਬਹੁਤ ਕਸ਼ਟ ਪਹੁੰਚਾਇਆ, ਜਿਸ ਦਾ ਵਰਣਨ ਆਪ ਜੀ ਨੇ ਆਪਣੇ ਸ਼ਬਦ “ਭੁਜਾ ਬਾਂਧਿ ਭਿਲਾ ਕਰਿ ਡਾਰਿਓ॥” (ਰਾਗ ਗੋਂਡ) ਦੁਆਰਾ ਕੀਤਾ ਹੈ।</p>
                      <p>ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਆਪਣੇ ਅੰਤਲੇ ਦਿਨ ਮਗਹਰ (ਜ਼ਿਲ੍ਹਾ ਸੰਤ ਕਬੀਰ ਨਗਰ) ਜਾ ਕੇ ਬਤੀਤ ਕੀਤੇ ਅਤੇ ਸੰਮਤ ੧੫੭੫ ਵਿਚ ਅੰਤਿਰਧਿਆਨ ਹੋਏ, ਜਿੱਥੇ ਕੇਵਲ ਸੁਗੰਧਿਤ ਪੁਸ਼ਪ ਪ੍ਰਾਪਤ ਹੋਏ।</p>
                      <p>ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦਾ ਪ੍ਰਮਾਣਿਕ ਸੰਗ੍ਰਹਿ ‘ਬੀਜਕ’ ਦੇ ਰੂਪ ਵਿਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੇ ਸੰਮਤ ੧੫੨੧ ਵਿਚ ਸੰਕਲਿਤ ਕੀਤਾ।</p>
                      <p>ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਹੁਤ ਸਾਰੀ ਬਾਣੀ ਸ਼ਬਦਾਂ ਤੇ ਸਲੋਕਾਂ ਵਿਚ ਉਚਾਰਨ ਕੀਤੀ ਹੋਈ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਵਿਚ ਦਰਜ ਹੈ, ਜਿਨ੍ਹਾਂ ਦੀ ਕੁੱਲ ਗਿਣਤੀ ੫੩੪ ਤੋਂ ਵੱਧ ਹੈ। ਆਪ ਜੀ ਦੇ ੨੪੩ ਪਾਵਨ ਸਲੋਕ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਅੰਗ ੧੩੬੪ ਤੋਂ ਆਰੰਭ ਹੁੰਦੇ ਹਨ।</p>
                    </>
                  ) : language === 'en' ? (
                    <>
                      <p>Satguru Kabir Saheb holds the highest place among the foremost spiritual luminaries and saints of India. His divine manifestation took place on Jyeshtha Shukla Purnima, Samvat 1455 (1398 CE), upon a blooming lotus flower at the sacred Lahartara pond in Kashi (Varanasi), where Neeru and Neema discovered and raised him with loving care.</p>
                      <p>Named Kabir (the Great One), his natural inclination from childhood was toward Truth, Naam-Sumiran, and spiritual realization. He married Mata Loi, and their household was blessed with Kamal and Kamali.</p>
                      <p>In Kashi, Satguru Kabir Saheb took initiation from Swami Ramanand Ji and revealed the inner essence of Satyanaam. Surrounded by scholars in Banaras, he fearlessly dismantled hypocrisy, caste discrimination, and empty ritualism, guiding humanity toward Sahaj Samadhi and true divine realization.</p>
                      <p>When Sultan Sikandar Lodi visited Banaras in Samvat 1547, envious detractors subjected Satguru Kabir Saheb to severe trials, which he immortalized in Raag Gond (“Bhuja Baandh Bhila Kar Daario”).</p>
                      <p>Satguru Kabir Saheb spent his final days in Magahar (District Sant Kabir Nagar) in Samvat 1575, dissolving the superstition surrounding Magahar and leaving behind only fragrant flowers.</p>
                      <p>His authentic teachings were compiled in the ‘Kabir Beejak’ by Dharamdas Saheb, preserving his timeless wisdom for seekers across ages.</p>
                      <p>Satguru Kabir Saheb’s sacred hymns and couplets are enshrined with supreme reverence in Sri Guru Granth Sahib Ji—numbering over 534 verses in total—with his 243 sacred Saloks commencing from Ang 1364.</p>
                    </>
                  ) : (
                    <>
                      <p>सतगुरु कबीर साहेब भारत के प्रसिद्ध संतों व आध्यात्मिक मार्गदर्शकों में सर्वोच्च स्थान रखते हैं। आपका प्राकट्य ज्येष्ठ सुदी १५ संवत १४५५ को काशी के पावन लहरतारा सरोवर पर कमल पुष्प पर हुआ। वहां से इस नवजात दिव्य बालक को नीरू नामक जुलाहे ने उठा लिया और अपने घर ले आया। नीरू की पत्नी (नीमा) ने इनका पालन-पोषण किया।</p>
                      <p>समय के अनुसार आपका नाम कबीर (सर्वश्रेष्ठ/महान) रखा गया। सतगुरु कबीर साहेब का स्वाभाविक झुकाव सत्य, नाम-सुमिरन और आध्यात्मिक ज्ञान की ओर था। आपका विवाह माता लोई से हुआ और इनके घर पुत्र कमाल व पुत्री कमाली ने जन्म लिया।</p>
                      <p>सतगुरु कबीर साहेब ने काशी में स्वामी रामानंद जी से गुरु-दीक्षा ली और सत्यनाम का मर्म उजागर किया। आपने सभी मत-मतांतरों के पाखंड, कर्मकांड और बाह्य आडंबरों का निर्भीकता से खंडन किया और जनमानस को सहज समाधि और सत्य ज्ञान का मार्ग दिखाया।</p>
                      <p>बादशाह सिकंदर लोदी जब संवत १५४७ में बनारस आया तो ईर्ष्यालु लोगों ने सतगुरु कबीर साहेब को अनेक कष्ट पहुँचाने के प्रयास किए, जिनका वर्णन सतगुरु कबीर साहेब ने अपने इस शब्द द्वारा किया है- "भुजा बांधि भिला करि डारिओ" (राग गोंड)।</p>
                      <p>सतगुरु कबीर साहेब ने अपना नश्वर चोला मगहर (जिला संतकबीरनगर) में संवत १५७५ में त्यागा, जहां केवल सुगंधित पुष्प प्राप्त हुए।</p>
                      <p>सतगुरु कबीर साहेब की पावन वाणी का प्रामाणिक संग्रह 'बीजक' के रूप में धनी धर्मदास साहेब ने संकलित किया।</p>
                      <p>सतगुरु कबीर साहेब की पावन वाणी श्री गुरु ग्रंथ साहिब जी में अत्यंत आदरपूर्वक दर्ज है, जिनकी कुल संख्या ५३४ से अधिक है। इसमें आपके २४३ पावन सलोक श्री गुरु ग्रंथ साहिब जी के अंग १३६४ से आरंभ होते हैं।</p>
                    </>
                  )}
                </div>
              </div>
            )}
            {historyChapter === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="text-amber-600 font-mono font-black text-lg">
                    {language === 'pb' ? 'ਅਧਿਆਇ ੧:' : language === 'en' ? 'Chapter 1:' : 'अध्याय १:'}
                  </span>
                  <h4 className="font-serif font-black text-base sm:text-lg text-amber-800 dark:text-amber-300">
                    {language === 'pb' 
                      ? 'ਇਤਿਹਾਸਕ ਸੰਦਰਭ ਅਤੇ ਸੰਕਲਨ' 
                      : language === 'en'
                      ? 'Historical Context & Sacred Compilation'
                      : 'ऐतिहासिक संदर्भ और संकलन'}
                  </h4>
                </div>

                <div className="space-y-4 text-justify leading-relaxed">
                  <p>
                    {language === 'pb' ? (
                      <strong>ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ</strong>
                    ) : language === 'en' ? (
                      <strong>Sri Guru Granth Sahib Ji</strong>
                    ) : (
                      <strong>श्री गुरु ग्रंथ साहिब जी</strong>
                    )}
                    {language === 'pb'
                      ? ' ਸਿੱਖ ਧਰਮ ਦਾ ਸਭ ਤੋਂ ਪਵਿੱਤਰ, ਸਰਵੋੱਚ ਅਤੇ ਜਗਤ-ਜੋਤੀ ਪਰਮੇਸ਼ੁਰ ਸਵਰੂਪ ਗ੍ਰੰਥ ਹੈ। ਇਸ ਪਵਿੱਤਰ ਗ੍ਰੰਥ ਦੀ ਸੰਯੋਜਨਾ ਸੰਨ ੧੬੦੪ ਵਿੱਚ ਪੰਚਮ ਪਾਤਸ਼ਾਹ, ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਨੇ \'ਆਦਿ ਗ੍ਰੰਥ\' ਦੇ ਰੂਪ ਵਿੱਚ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਅੰਮ੍ਰਿਤਸਰ ਵਿਖੇ ਕੀਤੀ ਸੀ।'
                      : language === 'en'
                      ? ' is the eternal, supreme, and living spiritual scripture of Sikhism. Compiled in 1604 CE as the Adi Granth by the Fifth Master, Sri Guru Arjan Dev Ji, at Sri Harmandir Sahib in Amritsar, it preserves timeless mystical poetry dedicated to the One Formless Creator.'
                      : ' सिख धर्म का सबसे पवित्र, सर्वोच्च और जगत-ज्योति परमेश्वर स्वरूप ग्रंथ है। इस पवित्र ग्रंथ की संयोजना सन १६०४ में पंचम पातशाह श्री गुरु अर्जन देव जी ने \'आदि ग्रंथ\' के रूप में की थी।'}
                  </p>

                  <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 italic font-serif leading-relaxed" style={{ color: theme.textPrimary }}>
                    {language === 'pb'
                      ? '“ਪੰਚਮ ਪਾਤਸ਼ਾਹ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਨੇ ਜਦੋਂ ਵੱਖ-ਵੱਖ ਧਰਮੀ ਪੁਰਸ਼ਾਂ, ਸੰਤਾਂ ਅਤੇ ਭਗਤਾਂ ਦੀ ਬਾਣੀ ਨੂੰ ਇਸ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰਨ ਦਾ ਵਿਚਾਰ ਕੀਤਾ, ਤਾਂ ਉਨ੍ਹਾਂ ਨੇ ਦੇਖਿਆ ਕਿ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਪਰਮਾਤਮਾ ਦੇ ਨਿਰਗੁਣ ਰੂਪ, ਜ਼ਾਤ-ਪਾਤ ਦੇ ਖੰਡਨ, ਬਾਹਰੀ ਅਡੰਬਰਾਂ ਦੇ ਕਰੜੇ ਵਿਰੋਧ ਅਤੇ ਕੇਵਲ ਸੱਚੇ ਧਰਮ (ਸਤਯਨਾਮ ਸਿਮਰਨ) \'ਤੇ ਅਧਾਰਿਤ ਹੈ। ਇਹ ਵਿਚਾਰਧਾਰਾ ਗੁਰਮਤਿ (ਸਿੱਖ ਦਰਸ਼ਨ) ਦੇ ਬਿਲਕੁਲ ਅਨੁਕੂਲ ਸੀ।”'
                      : language === 'en'
                      ? '“When Guru Arjan Dev Ji included the sacred hymns of illuminated Bhagats and saints, he recognized that Satguru Kabir Saheb’s Bani is wholly rooted in the Formless Divine (Nirguna), the dismantling of caste and hollow ritualism, and pure devotion through Satyanaam remembrance—perfectly aligned with Gurmat philosophy.”'
                      : '“पंचम पातशाह श्री गुरु अर्जन देव जी ने जब धर्मी पुरुषों, संतों और भगतों की वाणी को इसमें शामिल करने का विचार किया, तब उन्होंने देखा कि सतगुरु कबीर साहेब की वाणी परमात्मा के निरगुण रूप, जात-पात के खंडन, बाह्य आडंबरों के विरोध और केवल सच्चा धरम (सत्यनाम स्मरण) पर आधारित है। यह विचारधारा गुरु मत (सिख दर्शन) के बिल्कुल अनुरूप थी।”'}
                  </div>

                  <p>
                    {language === 'pb'
                      ? 'ਇਸੇ ਕਰਕੇ, ਸ੍ਰੀ ਆਦਿ ਗ੍ਰੰਥ ਸਾਹੇਬ ਜੀ ਵਿੱਚ ਸ਼ਾਮਲ ਕੀਤੇ ਗਏ ਸਾਰੇ ੧੫ ਭਗਤਾਂ ਵਿੱਚੋਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਨੂੰ ਸਭ ਤੋਂ ਉੱਚਾ, ਆਦਰਯੋਗ ਅਤੇ ਵਿਸ਼ਿਸ਼ਟ ਸਥਾਨ ਦਿੱਤਾ ਗਿਆ। ਇਹ ਸੰਗਮ ਦਰਸਾਉਂਦਾ ਹੈ ਕਿ ਸੱਚੀ ਅਧਿਆਤਮਿਕਤਾ ਕਿਸੇ ਖ਼ਾਸ ਵਰਗ ਜਾਂ ਫ਼ਿਰਕੇ ਤੱਕ ਸੀਮਿਤ ਨਹੀਂ ਹੈ, ਬਲਕਿ ਇਹ ਸਰਬ-ਸਾਂਝੀ ਹੈ।'
                      : language === 'en'
                      ? 'For this reason, among all 15 Bhagats enshrined in Sri Guru Granth Sahib Ji, Satguru Kabir Saheb’s Bani occupies the most expansive and revered place—testifying that Universal Truth transcends geography, creed, and social boundaries.'
                      : 'इसीलिए, सभी १५ भक्तों में से सतगुरु कबीर साहेब की वाणी को गुरु ग्रंथ साहिब जी में सबसे ऊंचा और विशिष्ट स्थान दिया गया। यह दिव्य समागम इस बात का प्रत्यक्ष प्रमाण है कि सत्य केवल एक है और वह किसी भौगोलिक सीमा या जाति के बंधन में नहीं बंधा है।'}
                  </p>
                </div>

                {/* Aesthetic Quote Block */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-600/10 to-orange-600/10 border border-amber-500/35 space-y-1">
                  <span className="text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400 font-extrabold block">
                    {language === 'pb' ? 'ਗੁਰੂ ਸ਼ਬਦ ਮਰਯਾਦਾ' : language === 'en' ? 'Sacred Scriptural Reverence' : 'गुरु शब्द मर्यादा'}
                  </span>
                  <p className="text-xs sm:text-sm font-bold" style={{ color: theme.sacredMaroon }}>
                    {language === 'pb'
                      ? 'ਲੋਗੁ ਜਾਨੈ ਇਹੁ ਗੀਤੁ ਹੈ ਇਹੁ ਤਉ ਬ੍ਰਹਮ ਬੀਚਾਰ ॥ (ਅੰਗ ੩੩੫)'
                      : language === 'en'
                      ? 'Logu Jaanai Ihu Geetu Hai Ihu Tau Brahm Beechaar || (Ang 335 — People think this is merely a song, yet it is contemplation of the Supreme Divine)'
                      : 'लोगु जानै इहु गीतु है इहु तउ ब्रह्म बीचार ॥ (अंग ३३५)'}
                  </p>
                </div>
              </div>
            )}

            {/* CHAPTER 2: STATISTICS */}
            {historyChapter === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="text-amber-600 font-mono font-black text-lg">
                    {language === 'pb' ? 'ਅਧਿਆਇ ੨:' : language === 'en' ? 'Chapter 2:' : 'अध्याय २:'}
                  </span>
                  <h4 className="font-serif font-black text-base sm:text-lg text-amber-800 dark:text-amber-300">
                    {language === 'pb' 
                      ? 'ਬਾਣੀ ਦਾ ਪ੍ਰਮਾਣਿਕ ਵੇਰਵਾ' 
                      : language === 'en'
                      ? 'Authentic Hymn Count & Scriptural Statistics'
                      : 'वाणी का प्रमाणिक विवरण'}
                  </h4>
                </div>

                <p>
                  {language === 'pb'
                    ? 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਸਭ ਤੋਂ ਵੱਧ ਸੰਖਿਆ ਵਿੱਚ ਦਰਜ ਹੈ। ਸਮੂਹ ਭਗਤਾਂ ਵਿੱਚੋਂ ਉਨ੍ਹਾਂ ਦਾ ਯੋਗਦਾਨ ਸਭ ਤੋਂ ਵੱਡਾ ਅਤੇ ਵਿਸ਼ਾਲ ਹੈ:'
                    : language === 'en'
                    ? 'Satguru Kabir Saheb’s sacred compositions form the largest single Bhagat contribution in Sri Guru Granth Sahib Ji:'
                    : 'श्री गुरु ग्रंथ साहिब जी में सतगुरु कबीर साहेब की वाणी सबसे ज्यादा संख्या में दर्ज है। उनका योगदान किसी भी अन्य भक्त से कहीं अधिक है:'}
                </p>

                {/* Statistic Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
                    <span className="text-2xl sm:text-3xl font-mono font-black text-amber-700 dark:text-amber-300 block">
                      227
                    </span>
                    <span className="text-xs font-serif font-bold text-gray-700 dark:text-gray-300 block">
                      {language === 'pb' ? 'ਕੁੱਲ ਸ਼ਬਦ / ਪਦੇ' : language === 'en' ? 'Total Shabads / Padas' : 'कुल शब्द / पद'}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
                    <span className="text-2xl sm:text-3xl font-mono font-black text-amber-700 dark:text-amber-300 block">
                      243
                    </span>
                    <span className="text-xs font-serif font-bold text-gray-700 dark:text-gray-300 block">
                      {language === 'pb' ? 'ਕੁੱਲ ਸਲੋਕ' : language === 'en' ? 'Total Saloks (Couplets)' : 'कुल सलोक'}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
                    <span className="text-2xl sm:text-3xl font-mono font-black text-amber-700 dark:text-amber-300 block">
                      541+
                    </span>
                    <span className="text-xs font-serif font-bold text-gray-700 dark:text-gray-300 block">
                      {language === 'pb' ? 'ਕੁੱਲ ਬਾਣੀ ਅੰਸ਼' : language === 'en' ? 'Total Combined Verses' : 'कुल संयुक्त वाणी'}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 space-y-2 border border-amber-500/10">
                  <h5 className="font-serif font-black text-sm text-amber-700 dark:text-amber-300">
                    📜 {language === 'pb' ? 'ਵਿਸ਼ੇਸ਼ ਵੱਡੀਆਂ ਰਚਨਾਵਾਂ:' : language === 'en' ? 'Special Extended Compositions:' : 'विशेष बड़ी रचनाएँ:'}
                  </h5>
                  <p className="leading-relaxed text-xs sm:text-sm">
                    {language === 'pb'
                      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦੀ ਇੱਕ ਸਭ ਤੋਂ ਵੱਡੀ ਵਿਸ਼ੇਸ਼ਤਾ ਇਹ ਹੈ ਕਿ ਇਸ ਵਿੱਚ \'ਬਾਵਨ ਅੱਖਰੀ\' (ਅੰਗ ੩੪੦) ਅਤੇ \'ਥਿਤੀ\' (ਅੰਗ ੩੪੩) ਵਰਗੀਆਂ ਵਿਸ਼ਾਲ ਰਚਨਾਵਾਂ ਵੀ ਦਰਜ ਹਨ। ਇਹ ਰਚਨਾਵਾਂ ਆਤਮ-ਗਿਆਨ, ਅੱਖਰ-ਭੇਦ, ਅਤੇ ਬ੍ਰਹਮ ਵਿਚਾਰ ਨੂੰ ਬਹੁਤ ਹੀ ਸਰਲ ਪਰ ਗੂੜ੍ਹ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸਮਝਾਉਂਦੀਆਂ ਹਨ।'
                      : language === 'en'
                      ? 'A unique hallmark of Satguru Kabir Saheb’s Bani in Guru Granth Sahib Ji is the inclusion of extended philosophical works such as ‘Bavan Akhree’ (52 Letters Acrostic, Ang 340) and ‘Thiti’ (Lunar Days, Ang 343), illuminating Self-knowledge and impermanence.'
                      : 'सतगुरु कबीर साहेब की वाणी की एक सबसे बड़ी विशेषता यह है कि इसमें \'बावन अखरी\' और \'थिती\' जैसी बड़ी रचनाएं भी दर्ज हैं, जो आत्म-ज्ञान, संसार की अनित्यता और अक्षर-भेद को अत्यंत गहराई से समझाती हैं।'}
                  </p>
                </div>
              </div>
            )}

            {/* CHAPTER 3: RAAG & ANG CLASSIFICATION */}
            {historyChapter === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <span className="text-amber-600 font-mono font-black text-lg">
                    {language === 'pb' ? 'ਅਧਿਆਇ ੩:' : language === 'en' ? 'Chapter 3:' : 'अध्याय ३:'}
                  </span>
                  <h4 className="font-serif font-black text-base sm:text-lg text-amber-800 dark:text-amber-300">
                    {language === 'pb' 
                      ? 'ਰਾਗ ਅਤੇ ਅੰਗ ਵਰਗੀਕਰਨ' 
                      : language === 'en'
                      ? 'Raag & Ang (Page Range) Classification'
                      : 'राग और अंग (पृष्ठ संख्या) वर्गीकरण'}
                  </h4>
                </div>

                <p className="leading-relaxed">
                  {language === 'pb'
                    ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਨੂੰ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਵੱਖ-ਵੱਖ \'ਅੰਗਾਂ\' (ਪੰਨਿਆਂ) \'ਤੇ ਉਨ੍ਹਾਂ ਦੀ ਰਾਗ-ਵਿਵਸਥਾ ਅਨੁਸਾਰ ਸੰਕਲਿਤ ਕੀਤਾ ਗਿਆ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਕੁੱਲ ੧੭ ਮੁੱਖ ਰਾਗਾਂ ਵਿੱਚ ਦਰਜ ਹੈ:'
                    : language === 'en'
                    ? 'Satguru Kabir Saheb’s sacred verses are systematically arranged across Sri Guru Granth Sahib Ji according to 17 classical musical Raags:'
                    : 'सतगुरु कबीर साहेब की वाणी को श्री गुरु ग्रंथ साहिब जी के विभिन्न \'अंगों\' (पृष्ठों) पर उनकी राग-व्यवस्था के अनुसार दर्ज किया गया है। सतगुरु कबीर साहेब की वाणी कुल १७ मुख्य रागों में निबद्ध है:'}
                </p>

                {/* Raag & Ang Details Table Grid */}
                <div className="border border-amber-500/25 rounded-2xl overflow-hidden shadow-inner">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 bg-[#8B2500] text-white p-3 text-xs sm:text-sm font-black font-serif text-center">
                    <div className="col-span-2">#</div>
                    <div className="col-span-5 text-left pl-3">{language === 'pb' ? 'ਰਾਗ ਦਾ ਨਾਮ' : language === 'en' ? 'Raag Name' : 'राग का नाम'}</div>
                    <div className="col-span-5">{language === 'pb' ? 'ਪਾਵਨ ਅੰਗ ਸੀਮਾ' : language === 'en' ? 'Sacred Ang Range' : 'पावन अंग सीमा'}</div>
                  </div>

                  {/* Table Body */}
                  <div className="divide-y divide-amber-500/15 max-h-[360px] overflow-y-auto scrollbar-thin text-center text-xs font-semibold">
                    {[
                      { num: 1, hi: 'राग गउड़ी', pb: 'ਰਾਗੁ ਗਉੜੀ', en: 'Raag Gauri', range: 'Ang 323 to 345', note: 'Includes Bavan Akhree & Thiti' },
                      { num: 2, hi: 'राग आसा', pb: 'ਰਾਗੁ ਆਸਾ', en: 'Raag Aasa', range: 'Ang 475 to 484', note: '' },
                      { num: 3, hi: 'राग गूजरी', pb: 'ਰਾਗੁ ਗੂਜਰੀ', en: 'Raag Gujri', range: 'Ang 524', note: '' },
                      { num: 4, hi: 'राग सोरठि', pb: 'ਰਾਗੁ ਸੋਰਠਿ', en: 'Raag Sorath', range: 'Ang 654 to 656', note: '' },
                      { num: 5, hi: 'राग धनासरी', pb: 'ਰਾਗੁ ਧਨਾਸਰੀ', en: 'Raag Dhanasari', range: 'Ang 691 to 692', note: '' },
                      { num: 6, hi: 'राग तिलंग', pb: 'ਰਾਗੁ ਤਿਲੰਗ', en: 'Raag Tilang', range: 'Ang 727', note: '' },
                      { num: 7, hi: 'राग सूही', pb: 'ਰਾਗੁ ਸੂਹੀ', en: 'Raag Suhi', range: 'Ang 792 to 793', note: '' },
                      { num: 8, hi: 'राग बिलावलु', pb: 'ਰਾਗੁ ਬਿਲਾਵਲੁ', en: 'Raag Bilawal', range: 'Ang 855 to 858', note: '' },
                      { num: 9, hi: 'राग गोंड', pb: 'ਰਾਗੁ ਗੋਂਡ', en: 'Raag Gond', range: 'Ang 870 to 873', note: '' },
                      { num: 10, hi: 'राग रामकली', pb: 'ਰਾਗੁ ਰਾਮਕਲੀ', en: 'Raag Ramkali', range: 'Ang 968 to 972', note: '' },
                      { num: 11, hi: 'राग मारू', pb: 'ਰਾਗੁ ਮਾਰੂ', en: 'Raag Maru', range: 'Ang 1102 to 1106', note: '' },
                      { num: 12, hi: 'राग केदारा', pb: 'ਰਾਗੁ ਕੇਦਾਰਾ', en: 'Raag Kedara', range: 'Ang 1123 to 1124', note: '' },
                      { num: 13, hi: 'राग भैरउ', pb: 'ਰਾਗੁ ਭੈਰਉ', en: 'Raag Bhairo', range: 'Ang 1157 to 1162', note: '' },
                      { num: 14, hi: 'राग बसंतु', pb: 'ਰਾਗੁ ਬਸੰਤੁ', en: 'Raag Basant', range: 'Ang 1193 to 1196', note: '' },
                      { num: 15, hi: 'राग सारंग', pb: 'ਰਾਗੁ ਸਾਰੰਗ', en: 'Raag Sarang', range: 'Ang 1251 to 1252', note: '' },
                      { num: 16, hi: 'राग मलार', pb: 'ਰਾਗੁ ਮਲਾਰ', en: 'Raag Malar', range: 'Ang 1292', note: '' },
                      { num: 17, hi: 'राग प्रभाती', pb: 'ਰਾਗੁ ਪ੍ਰਭਾਤੀ', en: 'Raag Prabhati', range: 'Ang 1349 to 1350', note: '' },
                    ].map((row) => (
                      <div key={row.num} className="grid grid-cols-12 p-2.5 items-center hover:bg-amber-500/5 transition">
                        <div className="col-span-2 font-mono font-bold text-amber-700 dark:text-amber-400">{row.num}</div>
                        <div className="col-span-5 text-left pl-3 font-serif font-black text-stone-800 dark:text-stone-200">
                          {language === 'pb' ? row.pb : language === 'en' ? row.en : row.hi}
                        </div>
                        <div className="col-span-5 font-mono text-gray-600 dark:text-gray-300">
                          <span className="bg-amber-500/10 px-2.5 py-0.5 rounded-md text-[11px] font-bold text-amber-800 dark:text-amber-200 border border-amber-500/10">
                            {row.range}
                          </span>
                          {row.note && (
                            <span className="block text-[9px] text-amber-600 dark:text-amber-400 mt-1 italic font-serif">
                              ({row.note})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Salok Bhagat Kabir Jio Ke Section */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-600/10 to-orange-600/10 border-2 border-amber-500/20 space-y-2 mt-4">
                  <div className="flex items-center gap-2">
                    <Feather className="w-5 h-5 text-amber-600" />
                    <h5 className="font-serif font-black text-sm text-amber-900 dark:text-amber-300">
                      {language === 'pb' ? 'ਸਲੋਕ ਭਗਤ ਕਬੀਰ ਜੀਉ ਕੇ' : language === 'en' ? 'Salok Bhagat Kabir Jio Ke (Couplets)' : 'सलोक भगत कबीर जीउ के'}
                    </h5>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {language === 'pb'
                      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਸਾਰੇ ਸਲੋਕਾਂ ਦਾ ਸੰਗ੍ਰਹਿ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਆਖ਼ਰੀ ਭਾਗ ਵਿੱਚ ਅੰਗ ੧੩੬੪ ਤੋਂ ਲੈ ਕੇ ਅੰਗ ੧੩੭੭ ਤੱਕ ਬੜੀ ਹੀ ਸ਼ਰਧਾ ਅਤੇ ਮਰਯਾਦਾ ਨਾਲ ਦਰਜ ਕੀਤਾ ਗਿਆ ਹੈ। ਇਹ ਸਲੋਕ ਅਧਿਆਤਮਿਕ ਰਸ ਅਤੇ ਬ੍ਰਹਮ-ਵਿਚਾਰ ਦੇ ਅਮੁੱਲ ਰਤਨ ਹਨ।'
                      : language === 'en'
                      ? 'The revered collection of Satguru Kabir Saheb’s Saloks is enshrined near the conclusion of Sri Guru Granth Sahib Ji from Ang 1364 to Ang 1377. These couplets are priceless spiritual gems of awakening, Sahaj Samadhi, and Naam-remembrance.'
                      : 'सतगुरु कबीर साहेब के पवित्र सलोकों का दिव्य संग्रह पवित्र ग्रंथ के अंतिम भाग में अंग १३६४ से अंग १३७७ तक बड़ी ही श्रद्धा एवं मर्यादा के साथ दर्ज किया गया है। ये सलोक सीधे जीवन-परिवर्तन, सहज समाधि और नाम-स्मरण के अनमोल मोती हैं।'}
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* VIEW 3: VERSES CARDS DISPLAY WITH 5-STEP INTEGRATION */}
      {activeTab !== 'raags' && activeTab !== 'history' && (
        <div className="space-y-4">
          {/* Active Chapter Banner when a specific #1–#21 Raga/Chapter is selected */}
          {activeChapterMeta && (
            <div
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.accentGold }}
              className="rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#8B2500] text-white font-mono font-bold text-xs">
                    #{activeChapterMeta.number}
                  </span>
                  <h3 className="font-serif font-black text-sm sm:text-base" style={{ color: theme.sacredMaroon }}>
                    {activeChapterMeta.title[language] || activeChapterMeta.title.hi}
                  </h3>
                  <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-md">
                    {activeChapterMeta.angRange[language] || activeChapterMeta.angRange.hi}
                  </span>
                </div>
                <p className="text-xs font-serif opacity-85">
                  {activeChapterMeta.shortDesc[language] || activeChapterMeta.shortDesc.hi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectChapter('all')}
                className="px-3 py-1.5 rounded-xl border border-amber-600/40 bg-white/80 dark:bg-zinc-900 text-xs font-serif font-bold text-[#8B2500] dark:text-amber-300 flex items-center gap-1 shrink-0 cursor-pointer self-start sm:self-center"
              >
                <span>
                  {language === 'pb'
                    ? 'ਸਾਰੇ ੨੧ ਅਧਿਆਇ'
                    : language === 'en'
                    ? 'All 21 Sections'
                    : 'सभी २१ अध्याय'}
                </span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-xs font-serif text-gray-500 px-1 flex-wrap gap-2">
            <span>
              {language === 'pb'
                ? `ਕੁੱਲ ${filteredVerses.length} ਪਾਵਨ ਬਾਣੀ ਅੰਸ਼ ਉਪਲਬਧ`
                : language === 'en'
                ? `${filteredVerses.length} Sacred Verses Available`
                : `कुल ${filteredVerses.length} पावन वाणी प्रसंग उपलब्ध`}
            </span>
            {selectedRaag !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedRaag('all')}
                className="text-amber-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{language === 'pb' ? 'ਰਾਗ ਫਿਲਟਰ ਹਟਾਓ' : language === 'en' ? 'Show All Raags' : 'राग फ़िल्टर हटाएं'}</span>
                <X size={12} />
              </button>
            )}
          </div>

          {isLoadingSggs ? (
            <SacredLoader language={language} />
          ) : filteredVerses.length === 0 ? (
            <div
              style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
              className="rounded-3xl p-8 sm:p-10 text-center space-y-4 border-2 border-dashed bg-gradient-to-br from-amber-500/5 to-amber-600/10"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <h3 className="font-serif font-black text-lg text-amber-900 dark:text-amber-200">
                  {language === 'pb'
                    ? '।। ਸਤਯਨਾਮ ।।'
                    : language === 'en'
                    ? '।। Satyanaam ।।'
                    : '।। सत्यनाम ।।'}
                </h3>
                {activeChapterMeta && (
                  <p className="font-serif font-black text-sm sm:text-base" style={{ color: theme.sacredMaroon }}>
                    #{activeChapterMeta.number}. {activeChapterMeta.title[language] || activeChapterMeta.title.hi} ({activeChapterMeta.angRange[language] || activeChapterMeta.angRange.hi})
                  </p>
                )}
                <p className="font-serif font-bold text-sm text-stone-800 dark:text-stone-300 leading-relaxed">
                  {activeChapterMeta
                    ? isAdminAuthenticated()
                      ? language === 'pb'
                        ? `ਇਸ ਅਧਿਆਇ (${activeChapterMeta.title.pb}) ਦੀ ਪਾਵਨ ਮੂਲਬਾਣੀ ਤੇ ੫ ਚਰਨ ਵਿਆਖਿਆ ਅਸੀਂ ਪ੍ਰਸ਼ਾਸਕ ਡੇਟਾ ਇੰਜੈਕਟਰ (SGGS #${activeChapterMeta.number}) ਰਾਹੀਂ ਇੱਥੇ ਜੋੜ ਸਕਦੇ ਹਾਂ।`
                        : language === 'en'
                        ? `Sacred Moolvani (Gurmukhi, Devanagari, Roman) and 5-Step commentary for ${activeChapterMeta.title.en} (${activeChapterMeta.angRange.en}) can be added through Admin Injector slot SGGS #${activeChapterMeta.number}.`
                        : `इस पावन अध्याय (${activeChapterMeta.title.hi}) की ३-इन-१ मूलवाणी एवं ५ चरण व्याख्या हम प्रशासक डेटा इंजेक्टर (स्लॉट SGGS #${activeChapterMeta.number}) से यहाँ सहज रूप से जोड़ सकते हैं।`
                      : language === 'pb'
                      ? `ਇਸ ਪਾਵਨ ਅਧਿਆਇ (${activeChapterMeta.title.pb} • ${activeChapterMeta.angRange.pb}) ਦੀ ਮੂਲਬਾਣੀ ਤੇ ਵਿਆਖਿਆ ਜਲਦ ਹੀ ਇੱਥੇ ਸੁਸੱਜਿਤ ਕੀਤੀ ਜਾਵੇਗੀ।`
                      : language === 'en'
                      ? `Sacred Moolvani and 5-Step commentary for ${activeChapterMeta.title.en} (${activeChapterMeta.angRange.en}) will appear here soon.`
                      : `इस पावन अध्याय (${activeChapterMeta.title.hi} • ${activeChapterMeta.angRange.hi}) की मूलवाणी एवं व्याख्या शीघ्र ही यहाँ उपलब्ध होगी।`
                    : language === 'pb'
                    ? 'ਇੱਥੇ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਪਾਵਨ ਮੂਲਬਾਣੀ ਜਲਦ ਹੀ ਸੁਸੱਜਿਤ ਕੀਤੀ ਜਾਵੇਗੀ।'
                    : language === 'en'
                    ? 'Sacred verses of Satguru Kabir Saheb from Sri Guru Granth Sahib Ji will appear here.'
                    : 'यहाँ श्री गुरु ग्रंथ साहिब जी में सतगुरु कबीर साहेब की पावन मूलवाणी एवं व्याख्या उपलब्ध होगी।'}
                </p>
                {activeChapterMeta && (
                  <button
                    type="button"
                    onClick={() => handleSelectChapter('all')}
                    className="mt-2 px-4 py-2 rounded-xl bg-[#8B2500] text-white text-xs font-serif font-bold cursor-pointer hover:opacity-95"
                  >
                    {language === 'pb'
                      ? 'ਸਾਰੇ ਉਪਲਬਧ ਸਲੋਕ ਤੇ ਸ਼ਬਦ ਵੇਖੋ'
                      : language === 'en'
                      ? 'Browse All Available Saloks & Shabads'
                      : 'सभी उपलब्ध सलोक व शब्द देखें'}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredVerses.length}
              pageSize={PAGE_SIZE}
              onPageChange={handleSggsPageChange}
              language={language}
              itemLabel={{ hi: 'वाणी', pb: 'ਬਾਣੀ', en: 'Verses' }}
            />
            {paginatedVerses.map((verse, vIdx) => {
              const isExpanded = expandedVerseId === verse.id;
              const currentStep = activeStepTab[verse.id] || 0;
              const isBookmarked = savedBookmarks.includes(verse.id);

              return (
                <React.Fragment key={verse.id}>
                  {vIdx > 0 && (
                    <div
                      className="h-px w-full bg-gradient-to-r from-transparent via-amber-500/45 to-transparent my-1"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    id={verse.id}
                    style={{ backgroundColor: theme.cardBg }}
                    className="rounded-3xl p-5 sm:p-7 shadow-sm transition-all space-y-4 border border-amber-500/20 backdrop-blur-md"
                  >
                  {/* Card Header: Category Badge, Ang Number & Action buttons */}
                  <div className="flex items-center justify-between gap-2 flex-wrap border-b pb-3 border-amber-500/10">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full text-xs font-black font-serif bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/30">
                        {verse.category === 'salok'
                          ? language === 'pb'
                            ? 'ਸਲੋਕ ਭਗਤ ਕਬੀਰ'
                            : language === 'en'
                            ? 'Salok Bhagat Kabir'
                            : 'सलोक भगत कबीर'
                          : verse.category === 'shabad'
                          ? language === 'pb'
                            ? `ਰਾਗੁ ${verse.raag || 'ਗਉੜੀ'}`
                            : language === 'en'
                            ? `Raag ${verse.raag || 'Gauri'}`
                            : `राग ${verse.raag || 'गउड़ी'}`
                          : verse.category === 'bavan-akhari'
                          ? language === 'pb'
                            ? 'ਬਾਵਨ ਅੱਖਰੀ'
                            : language === 'en'
                            ? 'Bavan Akhree'
                            : 'बावन अखरी'
                          : language === 'pb'
                          ? 'ਗੁਰੂ ਸੰਵਾਦ'
                          : language === 'en'
                          ? 'Guru Dialogue'
                          : 'गुरु संवाद'}
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-500/5 px-2.5 py-0.5 rounded-md">
                        {language === 'pb' ? `ਅੰਗ ${verse.ang}` : language === 'en' ? `Ang ${verse.ang}` : `अंग ${verse.ang}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePlayVerse(verse)}
                        className={`p-2 rounded-xl transition cursor-pointer flex items-center gap-1 text-xs font-serif font-bold ${
                          isPlayingAudio && currentPlayingId === verse.id
                            ? 'bg-[#8B2500] text-white shadow-xs animate-pulse'
                            : 'hover:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                        }`}
                        title={
                          isPlayingAudio && currentPlayingId === verse.id
                            ? language === 'pb'
                              ? 'ਰੋਕੋ'
                              : language === 'en'
                              ? 'Stop Voice'
                              : 'रोकें'
                            : language === 'pb'
                            ? 'ਸੁਣੋ'
                            : language === 'en'
                            ? 'Listen Voice'
                            : 'सुनें'
                        }
                      >
                        {isPlayingAudio && currentPlayingId === verse.id ? (
                          <>
                            <VolumeX size={15} />
                            <span className="hidden sm:inline">{language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Stop' : 'रोकें'}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 size={15} />
                            <span className="hidden sm:inline">{language === 'pb' ? 'ਪਾਠ ਸੁਣੋ' : language === 'en' ? 'Listen' : 'पाठ सुनें'}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleBookmark(verse.id)}
                        className={`p-2 rounded-xl transition cursor-pointer ${
                          isBookmarked
                            ? 'bg-amber-500/20 text-amber-700'
                            : 'hover:bg-black/5 text-gray-400'
                        }`}
                        title={language === 'pb' ? 'ਬੁੱਕਮਾਰਕ ਕਰੋ' : language === 'en' ? 'Bookmark' : 'बुकमार्क करें'}
                      >
                        <Bookmark size={15} className={isBookmarked ? 'fill-amber-600 text-amber-600' : ''} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(verse)}
                        className="p-2 rounded-xl hover:bg-black/5 text-gray-500 transition cursor-pointer"
                        title={language === 'pb' ? 'ਕਾਪੀ ਕਰੋ' : language === 'en' ? 'Copy' : 'कॉपी करें'}
                      >
                        {copiedVerseId === verse.id ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedVerseId(isExpanded ? null : verse.id)}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-serif font-bold text-xs transition cursor-pointer flex items-center gap-1"
                      >
                        <span>
                          {isExpanded
                            ? language === 'pb'
                              ? 'ਸੰਖੇਪ'
                              : language === 'en'
                              ? 'Collapse'
                              : 'संक्षेप'
                            : language === 'pb'
                            ? '੫ ਚਰਨ ਵਿਆਖਿਆ'
                            : language === 'en'
                            ? '5-Step Meaning'
                            : '५ चरण व्याख्या'}
                        </span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>
                  </div>

                  {/* Title of the Shabad / Salok */}
                  <h3 className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
                    {verse.title[language] || verse.title.pb}
                  </h3>

                  {/* MOOL TEXT DISPLAY (Gurmukhi, Devanagari, Roman or 3-in-1) */}
                  <div
                    style={{ backgroundColor: theme.bgSecondary }}
                    className="p-4 sm:p-6 rounded-2xl space-y-3 relative shadow-inner overflow-hidden"
                  >
                    {/* Gurmukhi Lines */}
                    {(scriptMode === 'pb' || scriptMode === 'tri') && (
                      <div className="space-y-1" style={{ direction: 'ltr', textAlign: 'left' }}>
                        {scriptMode === 'tri' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5" style={{ direction: 'ltr', textAlign: 'left' }}>
                            ☬ ਸ੍ਰੀ ਗੁਰਮੁਖੀ ਮੂਲ ਪਾਠ:
                          </span>
                        )}
                        {verse.moolGurmukhi.map((line, lIdx) => (
                          <p
                            key={lIdx}
                            className="font-serif font-bold text-sm sm:text-base leading-relaxed tracking-wide"
                            style={{ color: theme.sacredMaroon }}
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Roman Transliteration (shown first in English mode, last in Tri-script mode) */}
                    {scriptMode === 'en' && (
                      <div className="space-y-1 text-left">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5">
                          🔤 Roman Phonetic:
                        </span>
                        {verse.moolRoman.map((line, lIdx) => (
                          <p
                            key={lIdx}
                            className="font-mono text-xs sm:text-sm leading-relaxed text-gray-700 dark:text-gray-200 italic font-semibold"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Devanagari Lines */}
                    {(scriptMode === 'hi' || scriptMode === 'en' || scriptMode === 'tri') && (
                      <div className={`space-y-1 text-left ${scriptMode !== 'hi' ? 'pt-2 border-t border-amber-500/10' : ''}`}>
                        {(scriptMode === 'tri' || scriptMode === 'en') && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5">
                            {scriptMode === 'en' ? '🪷 Devanagari Script:' : '🪷 देवनागरी पाठ:'}
                          </span>
                        )}
                        {verse.moolDevanagari.map((line, lIdx) => (
                          <p
                            key={lIdx}
                            className="font-serif font-bold text-sm sm:text-base leading-relaxed text-gray-800 dark:text-gray-100"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}

                    {/* Roman Transliteration in Tri-script mode */}
                    {scriptMode === 'tri' && (
                      <div className="space-y-1 text-left pt-2 border-t border-amber-500/10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5">
                          {language === 'pb'
                            ? '🔤 ਰੋਮਨ ਉਚਾਰਨ:'
                            : language === 'en'
                            ? '🔤 Roman Phonetic:'
                            : '🔤 रोमन उच्चारण:'}
                        </span>
                        {verse.moolRoman.map((line, lIdx) => (
                          <p
                            key={lIdx}
                            className="font-mono text-xs sm:text-sm leading-relaxed text-gray-600 dark:text-gray-300 italic"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 5-STEP SPIRITUAL SWADHYAY SUITE (Always expandable) */}
                  {isExpanded && (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                        {[
                          { id: 0, label: language === 'pb' ? '📖 ੧. ਸ਼ਬਦਾਰਥ' : language === 'en' ? '📖 1. Glossary' : '📖 १. शब्दार्थ' },
                          { id: 1, label: language === 'pb' ? '💡 ੨. ਭਾਵਾਰਥ' : language === 'en' ? '💡 2. Meaning' : '💡 २. भावार्थ' },
                          { id: 2, label: language === 'pb' ? '💭 ੩. ਦੈਨਿਕ ਚਿੰਤਨ' : language === 'en' ? '💭 3. Contemplation' : '💭 ३. दैनिक चिंतन' },
                          { id: 3, label: language === 'pb' ? '🌿 ੪. ਜੀਵਨ ਆਚਰਨ' : language === 'en' ? '🌿 4. Practice' : '🌿 ४. जीवन आचरण' },
                          { id: 4, label: language === 'pb' ? '🙏 ੫. ਅਰਦਾਸ ਤੇ ਸਮਰਪਣ' : language === 'en' ? '🙏 5. Prayer' : '🙏 ५. समर्पण प्रार्थना' },
                        ].map((sTab) => (
                          <button
                            key={sTab.id}
                            type="button"
                            onClick={() =>
                              setActiveStepTab(prev => ({ ...prev, [verse.id]: sTab.id }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition-all cursor-pointer whitespace-nowrap ${
                              currentStep === sTab.id
                                ? 'bg-[#8B2500] text-white shadow-xs'
                                : 'bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-amber-500/10'
                            }`}
                          >
                            {sTab.label}
                          </button>
                        ))}
                      </div>

                      {/* Step 1: Word Meanings */}
                      {currentStep === 0 && (
                        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15 space-y-2">
                          <span className="text-xs font-black text-amber-800 dark:text-amber-300 font-serif block">
                            📖 {language === 'pb' ? 'ਮੁੱਖ ਸ਼ਬਦਾਰਥ ਤੇ ਰੂਹਾਨੀ ਸੰਕੇਤ:' : language === 'en' ? 'Key Glossary & Spiritual Meanings:' : 'मुख्य शब्दार्थ एवं आध्यात्मिक संकेत:'}
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {verse.shabdarth.map((sh, shIdx) => (
                              <div key={shIdx} className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-amber-500/10 text-xs font-serif">
                                <strong className="text-amber-800 dark:text-amber-300 block">
                                  {language === 'pb' ? (sh.wordPb || sh.word) : language === 'en' ? (sh.wordEn || sh.word) : sh.word}
                                </strong>
                                <span className="opacity-90">{sh.meaning[language] || sh.meaning.hi}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Step 2: Bhavarth */}
                      {currentStep === 1 && (
                        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15 space-y-2">
                          <span className="text-xs font-black text-amber-800 dark:text-amber-300 font-serif block">
                            💡 {language === 'pb' ? 'ਵਿਸਤ੍ਰਿਤ ਪਾਵਨ ਭਾਵਾਰਥ:' : language === 'en' ? 'Deep Spiritual Meaning:' : 'विस्तृत पावन अमृत भावार्थ:'}
                          </span>
                          <p className="text-xs sm:text-sm font-serif leading-relaxed opacity-95">
                            {verse.bhavarth[language] || verse.bhavarth.hi}
                          </p>
                        </div>
                      )}

                      {/* Step 3: Daily Contemplation */}
                      {currentStep === 2 && (
                        <div className="p-4 rounded-2xl bg-blue-500/5 border border-blue-500/15 space-y-2">
                          <span className="text-xs font-black text-blue-800 dark:text-blue-300 font-serif block">
                            💭 {language === 'pb' ? 'ਦੈਨਿਕ ਆਤਮ-ਚਿੰਤਨ (ਮਨਨ ਪ੍ਰਸ਼ਨ):' : language === 'en' ? 'Daily Contemplation Question:' : 'दैनिक आत्म-चिंतन (मनन प्रश्न):'}
                          </span>
                          <p className="text-xs sm:text-sm font-serif leading-relaxed italic text-blue-950 dark:text-blue-200">
                            "{verse.chintan[language] || verse.chintan.hi}"
                          </p>
                        </div>
                      )}

                      {/* Step 4: Living Practice */}
                      {currentStep === 3 && (
                        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/15 space-y-2">
                          <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 font-serif block">
                            🌿 {language === 'pb' ? 'ਵਿਵਹਾਰਕ ਜੀਵਨ ਵਿੱਚ ਅਮਲ (ਆਚਰਨ):' : language === 'en' ? 'Practical Conduct in Daily Life:' : 'व्यावहारिक जीवन में सच्चा अमल (आचरण):'}
                          </span>
                          <p className="text-xs sm:text-sm font-serif leading-relaxed text-emerald-950 dark:text-emerald-200">
                            {verse.acharana[language] || verse.acharana.hi}
                          </p>
                        </div>
                      )}

                      {/* Step 5: Devotional Prayer */}
                      {currentStep === 4 && (
                        <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/15 space-y-2">
                          <span className="text-xs font-black text-purple-800 dark:text-purple-300 font-serif block">
                            🙏 {language === 'pb' ? 'ਸਤਗੁਰੂ ਅੱਗੇ ਸਮਰਪਣ ਅਰਦਾਸ:' : language === 'en' ? 'Devotional Prayer & Surrender:' : 'सतगुरु के चरणों में समर्पण एवं प्रार्थना:'}
                          </span>
                          <p className="text-xs sm:text-sm font-serif leading-relaxed italic text-purple-950 dark:text-purple-200">
                            "{verse.samarpan[language] || verse.samarpan.hi}"
                          </p>
                        </div>
                      )}

                      {/* Reference Footer */}
                      <div className="flex items-center justify-between text-[11px] font-mono text-gray-500 pt-1">
                        <span>📖 {verse.sggsReference}</span>
                      </div>
                    </div>
                  )}
                  </div>
                </React.Fragment>
              );
            })}
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredVerses.length}
              pageSize={PAGE_SIZE}
              onPageChange={handleSggsPageChange}
              language={language}
              itemLabel={{ hi: 'वाणी', pb: 'ਬਾਣੀ', en: 'Verses' }}
            />
            </>
          )}
        </div>
      )}
    </div>
  );
};
