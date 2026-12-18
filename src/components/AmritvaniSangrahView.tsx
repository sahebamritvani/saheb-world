import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { speechReciter } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  getInjectedGranthChapters,
} from '../services/adminSlotInjectorStore';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  getSlotBuiltinOverrides,
  getSlotDeletedIds,
} from '../utils/sahebDataStore';
import { BUILTIN_AMRITVANI_ENTRIES } from '../data/specialSlotBuiltins';
import { stripSmartPasteTags } from '../utils/textSanitizer';
import { buildStandardShareText } from '../services/shareTemplate';

interface AmritvaniSangrahViewProps {
  language: Language;
  onClose?: () => void;
}

interface AmritvaniEntry {
  id: string;
  order: number;
  title: { hi: string; pb: string; en: string };
  lines: { hi: string[]; pb: string[]; en: string[] };
  shabdarth: Array<{ word: string; meaning: { hi: string; pb: string; en: string } }>;
  bhavarth: { hi: string; pb: string; en: string };
  chintan: { hi: string; pb: string; en: string };
  acharana: { hi: string; pb: string; en: string };
  samarpan: { hi: string; pb: string; en: string };
  isInjected?: boolean;
}

export const AmritvaniSangrahView: React.FC<AmritvaniSangrahViewProps> = ({ language }) => {
  const { theme, isDarkMode } = useAppTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [syncVersion, setSyncVersion] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedStageById, setExpandedStageById] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const refresh = () => setSyncVersion((v) => v + 1);
    const onSlotUpdated = (e: Event) => {
      const sn = (e as CustomEvent<{ slotNumber?: number | 'all' }>).detail?.slotNumber;
      if (!sn || sn === 'all' || sn === 12) refresh();
    };
    const onStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.includes('saheb_world_injected_data') ||
        e.key.includes('sahebworld_admin_slot')
      ) {
        refresh();
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
      speechReciter.stop();
    };
  }, []);

  const allEntries = useMemo<AmritvaniEntry[]>(() => {
    const deletedSet = new Set(getSlotDeletedIds(12));
    const overrides = getSlotBuiltinOverrides(12);

    const resolveTriple = (val: unknown, fallback: { hi: string; pb: string; en: string }) => {
      if (!val) return fallback;
      if (typeof val === 'string') {
        const clean = stripSmartPasteTags(val);
        return clean ? { hi: clean, pb: clean, en: clean } : fallback;
      }
      if (typeof val === 'object' && !Array.isArray(val)) {
        const o = val as Record<string, unknown>;
        const hi = stripSmartPasteTags(String(o.hi ?? '')) || fallback.hi;
        const pb = stripSmartPasteTags(String(o.pb ?? '')) || fallback.pb;
        const en = stripSmartPasteTags(String(o.en ?? '')) || fallback.en;
        return { hi, pb, en };
      }
      return fallback;
    };

    const resolveLines = (val: unknown, fallback: { hi: string[]; pb: string[]; en: string[] }) => {
      if (!val || typeof val !== 'object') return fallback;
      const o = val as Record<string, unknown>;
      const cleanArr = (arr: unknown, fb: string[]) =>
        Array.isArray(arr) && arr.length > 0
          ? arr.map((l) => stripSmartPasteTags(String(l ?? ''))).filter(Boolean)
          : fb;
      return {
        hi: cleanArr(o.hi, fallback.hi),
        pb: cleanArr(o.pb, fallback.pb),
        en: cleanArr(o.en, fallback.en),
      };
    };

    const builtinResolved: AmritvaniEntry[] = BUILTIN_AMRITVANI_ENTRIES
      .filter((entry) => !deletedSet.has(entry.id))
      .map((entry) => {
        const ov = overrides[entry.id];
        if (!ov) return entry;
        return {
          ...entry,
          title: resolveTriple(ov.title, entry.title),
          lines: resolveLines(ov.lines, entry.lines),
          bhavarth: resolveTriple(ov.bhavarth, entry.bhavarth),
          chintan: resolveTriple(ov.chintan ?? ov.contemplation, entry.chintan),
          acharana: resolveTriple(ov.acharana ?? ov.practicalApplication, entry.acharana),
          samarpan: resolveTriple(ov.samarpan ?? ov.samarpanPrayer, entry.samarpan),
        };
      });

    const injectedChapters = getInjectedGranthChapters('slot-12-master-granth') || [];
    const injectedList: AmritvaniEntry[] = [];
    let seq = 1;
    injectedChapters.forEach((ch) => {
      if (ch.id && deletedSet.has(ch.id)) return;
      ch.verses.forEach((v, vIdx) => {
        if (v.id && deletedSet.has(String(v.id))) return;
        const defaultChintan = {
          hi: 'इस पावन अमृतवाणी पर शांत अंतर्मन से चिंतन करें और सत्यनाम सुमिरन बढ़ाएं।',
          pb: 'ਇਸ ਪਾਵਨ ਅੰਮ੍ਰਿਤਬਾਣੀ ਉੱਤੇ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਚਿੰਤਨ ਕਰੋ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਵਧਾਓ।',
          en: 'Contemplate peacefully on this sacred Amritvani and deepen your Satyanaam remembrance.',
        };
        const defaultAcharan = {
          hi: 'आज हम विनम्रता, सत्य और सात्विक आचरण के साथ अपना प्रत्येक कर्तव्य निभाएं।',
          pb: 'ਅੱਜ ਅਸੀਂ ਨਿਮਰਤਾ, ਸੱਚ ਅਤੇ ਸਾਤਵਿਕ ਆਚਰਣ ਨਾਲ ਆਪਣਾ ਹਰ ਫ਼ਰਜ਼ ਨਿਭਾਈਏ।',
          en: 'Practice humility, truthfulness, and pure conduct in every duty today.',
        };
        const defaultSamarpan = {
          hi: 'हे सतगुरु कबीर साहेब! हमें सदा सत्यनाम के पावन प्रकाश में स्थिर रखें।',
          pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਸਤਯਨਾਮ ਦੇ ਪਾਵਨ ਪ੍ਰਕਾਸ਼ ਵਿੱਚ ਸਥਿਰ ਰੱਖੋ।',
          en: 'O Satguru Kabir Saheb! Keep us steadfast in the luminous grace of Satyanaam.',
        };
        const bhavarthHi = stripSmartPasteTags(v.saralBhavarth?.hi || v.bhavarth?.hi || ch.description.hi || '');
        const bhavarthPb = stripSmartPasteTags(v.saralBhavarth?.pb || v.bhavarth?.pb || bhavarthHi);
        const bhavarthEn = stripSmartPasteTags(
          v.englishTranslation || v.saralBhavarth?.en || v.bhavarth?.en || bhavarthHi
        );

        const shabdarthHi = v.shabdarth?.hi || [];
        const shabdarth = shabdarthHi.map((pair, sIdx) => ({
          word: stripSmartPasteTags(pair.word),
          meaning: {
            hi: stripSmartPasteTags(pair.meaning),
            pb: stripSmartPasteTags(v.shabdarth?.pb?.[sIdx]?.meaning || pair.meaning),
            en: stripSmartPasteTags(v.shabdarth?.en?.[sIdx]?.meaning || pair.meaning),
          },
        }));

        const cleanTitle = {
          hi: stripSmartPasteTags(ch.title.hi),
          pb: stripSmartPasteTags(ch.title.pb),
          en: stripSmartPasteTags(ch.title.en),
        };
        const cleanLines = {
          hi: v.lines.hi.map((l) => stripSmartPasteTags(l)).filter(Boolean),
          pb: v.lines.pb.map((l) => stripSmartPasteTags(l)).filter(Boolean),
          en: v.lines.en.map((l) => stripSmartPasteTags(l)).filter(Boolean),
        };

        injectedList.push({
          id: `inj-amritvani-${ch.id}-${v.id}-${vIdx}`,
          order: seq++,
          title:
            ch.verses.length > 1
              ? {
                  hi: `${cleanTitle.hi} (${vIdx + 1})`,
                  pb: `${cleanTitle.pb} (${vIdx + 1})`,
                  en: `${cleanTitle.en} (${vIdx + 1})`,
                }
              : cleanTitle,
          lines: cleanLines,
          shabdarth,
          bhavarth: { hi: bhavarthHi, pb: bhavarthPb, en: bhavarthEn },
          chintan: v.contemplation || defaultChintan,
          acharana: v.practicalApplication || defaultAcharan,
          samarpan: v.samarpanPrayer || defaultSamarpan,
          isInjected: true,
        });
      });
    });

    return [...injectedList, ...builtinResolved];
  }, [syncVersion]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allEntries;
    return allEntries.filter((entry) => {
      const hay = [
        entry.title.hi,
        entry.title.pb,
        entry.title.en,
        ...entry.lines.hi,
        ...entry.lines.pb,
        ...entry.lines.en,
        entry.bhavarth.hi,
        entry.bhavarth.pb,
        entry.bhavarth.en,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [allEntries, searchQuery]);

  const handleToggleAudio = (entry: AmritvaniEntry) => {
    sacredHaptics.lightTap();
    if (speakingId === entry.id) {
      speechReciter.stop();
      setSpeakingId(null);
      return;
    }
    const verseText = (entry.lines[language]?.length ? entry.lines[language] : entry.lines.hi).join('\n');
    const meaningText = entry.bhavarth[language] || entry.bhavarth.hi;
    const textToSpeak = `${verseText}\n\n${meaningText}`;
    setSpeakingId(entry.id);
    speechReciter.speak(
      textToSpeak,
      language,
      () => setSpeakingId(null),
      () => setSpeakingId(null)
    );
  };

  const handleCopyEntry = async (entry: AmritvaniEntry) => {
    sacredHaptics.lightTap();
    const lines = (entry.lines[language]?.length ? entry.lines[language] : entry.lines.hi).join('\n');
    const bhavarth = entry.bhavarth[language] || entry.bhavarth.hi;
    const formatted = buildStandardShareText({
      text: `${lines}\n\n${bhavarth}`,
      language,
      source:
        language === 'pb'
          ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਅੰਮ੍ਰਿਤਬਾਣੀ ਸੰਗ੍ਰਹਿ'
          : language === 'en'
          ? 'Satguru Kabir Amritvani Sangrah'
          : 'सतगुरु कबीर अमृतवाणी संग्रह',
    });
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {}
  };

  const toggleFiveStep = (id: string) => {
    setExpandedStageById((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? true),
    }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 pb-10 animate-fadeIn">
      {/* Sacred Banner */}
      <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(135deg, rgba(139,37,0,0.28), rgba(217,119,6,0.14))'
            : 'linear-gradient(135deg, #FFFDF7, #FEF3C7)',
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-lg space-y-3 text-center"
      >
        <div
          style={{ color: theme.sacredMaroon }}
          className="text-xs sm:text-sm font-black font-serif tracking-wide"
        >
          {language === 'pb' ? '🌹 ।। ਸਤਯਨਾਮ ।। 🌹' : language === 'en' ? '🌹 || Satyanaam || 🌹' : '🌹 ।। सत्यनाम ।। 🌹'}
        </div>
        <h2
          style={{ color: theme.sacredMaroon }}
          className="text-xl sm:text-3xl font-black font-serif leading-tight"
        >
          {language === 'pb'
            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਅੰਮ੍ਰਿਤਬਾਣੀ ਸੰਗ੍ਰਹਿ'
            : language === 'en'
            ? 'Satguru Kabir Amritvani Sangrah'
            : 'सतगुरु कबीर अमृतवाणी संग्रह'}
        </h2>
        <p className="text-xs sm:text-sm font-serif opacity-90 max-w-2xl mx-auto leading-relaxed">
          {language === 'pb'
            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਅਮਰ ਅੰਮ੍ਰਿਤ ਬਾਣੀਆਂ — ੫-ਪੜਾਵੀ ਵਿਆਖਿਆ (ਸ਼ਬਦਾਰਥ, ਭਾਵਾਰਥ, ਚਿੰਤਨ, ਆਚਰਣ, ਸਮਰਪਣ) ਅਤੇ ਪਾਵਨ ਆਡੀਓ ਪਾਠ ਸਹਿਤ।'
            : language === 'en'
            ? 'Sacred collection of Satguru Kabir Saheb’s nectar verses with 5-stage commentary (Word Meanings, Bhavarth, Contemplation, Practice, Prayer) and audio recitation.'
            : 'सतगुरु कबीर साहेब की पावन अमृतवाणियाँ — ५-चरणीय पावन व्याख्या (शब्दार्थ, भावार्थ, चिंतन, आचरण, समर्पण प्रार्थना) एवं मधुर श्रवण पाठ सहित।'}
        </p>

        {/* Search Filter */}
        <div className="max-w-xl mx-auto pt-2 relative">
          <Search className="w-4 h-4 opacity-60 absolute left-3.5 top-1/2 -translate-y-1/2 mt-1 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'pb'
                ? 'ਅੰਮ੍ਰਿਤਬਾਣੀ, ਸ਼ਬਦ ਜਾਂ ਭਾਵਾਰਥ ਖੋਜੋ...'
                : language === 'en'
                ? 'Search Amritvani verses or meanings...'
                : 'अमृतवाणी, शब्द या भावार्थ खोजें...'
            }
            style={{
              backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-serif outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      {/* Verses List */}
      <div className="space-y-5">
        {filteredEntries.map((entry, idx) => {
          const isSpeaking = speakingId === entry.id;
          const isCopied = copiedId === entry.id;
          const isExpanded = expandedStageById[entry.id] ?? true;
          const verseLines = entry.lines[language]?.length ? entry.lines[language] : entry.lines.hi;

          return (
            <article
              key={entry.id}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: entry.isInjected ? theme.accentGold : theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-4"
            >
              {/* Title Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    style={{ backgroundColor: theme.accentGoldLight, color: theme.sacredMaroon }}
                    className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold shrink-0"
                  >
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3
                    style={{ color: theme.sacredMaroon }}
                    className="text-base sm:text-lg font-black font-serif leading-snug"
                  >
                    {entry.title[language] || entry.title.hi}
                  </h3>
                  {entry.isInjected && (
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shrink-0">
                      <Sparkles className="w-3 h-3 inline mr-0.5" />
                      {language === 'pb' ? 'ਨਵੀਂ ਬਾਣੀ' : language === 'en' ? 'Added Vani' : 'नई प्रविष्टि'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleAudio(entry)}
                    style={{
                      backgroundColor: isSpeaking ? theme.buttonPrimaryBg : theme.stepActiveBg,
                      borderColor: theme.accentGold,
                      color: isSpeaking ? theme.buttonPrimaryText : theme.sacredMaroon,
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>
                      {isSpeaking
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
                    onClick={() => handleCopyEntry(entry)}
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: theme.cardBorder,
                      color: theme.textPrimary,
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold font-serif inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>
                      {isCopied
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
                </div>
              </div>

              {/* Sacred Verse Box */}
              <div
                style={{
                  backgroundColor: isDarkMode ? 'rgba(217,119,6,0.08)' : '#FFFDF5',
                  borderColor: theme.accentGold,
                }}
                className="p-4 sm:p-5 rounded-2xl border text-center space-y-1.5"
              >
                {verseLines.map((line, lIdx) => (
                  <p
                    key={lIdx}
                    style={{ color: theme.sacredMaroon }}
                    className="text-base sm:text-xl font-bold font-serif leading-relaxed"
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* Toggle 5-Step Explanation */}
              <button
                type="button"
                onClick={() => toggleFiveStep(entry.id)}
                className="flex items-center gap-1.5 text-xs font-bold font-serif text-amber-800 dark:text-amber-300 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {language === 'pb'
                    ? '੫-ਪੜਾਵੀ ਪਾਵਨ ਵਿਆਖਿਆ'
                    : language === 'en'
                    ? '5-Stage Sacred Commentary'
                    : '५-चरणीय पावन व्याख्या'}
                </span>
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isExpanded && (
                <div className="grid grid-cols-1 gap-3 pt-1">
                  {entry.shabdarth.length > 0 && (
                    <div
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3.5 rounded-2xl border space-y-1.5"
                    >
                      <h4 className="text-xs font-black font-serif text-amber-800 dark:text-amber-300">
                        {language === 'pb' ? '१. ਸ਼ਬਦਾਰਥ' : language === 'en' ? '1. Word Meanings (Shabdarth)' : '१. शब्दार्थ'}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {entry.shabdarth.map((item, sIdx) => (
                          <span
                            key={sIdx}
                            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
                            className="px-2.5 py-1 rounded-xl border text-xs font-serif"
                          >
                            <b style={{ color: theme.sacredMaroon }}>{item.word}:</b>{' '}
                            {item.meaning[language] || item.meaning.hi}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {Boolean(entry.bhavarth[language] || entry.bhavarth.hi) && (
                    <div
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3.5 rounded-2xl border space-y-1"
                    >
                      <h4 className="text-xs font-black font-serif text-amber-800 dark:text-amber-300">
                        {language === 'pb' ? '२. ਸਰਲ ਭਾਵਾਰਥ' : language === 'en' ? '2. Spiritual Meaning (Bhavarth)' : '२. सरल भावार्थ'}
                      </h4>
                      <p className="text-xs sm:text-sm font-serif leading-relaxed">
                        {entry.bhavarth[language] || entry.bhavarth.hi}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3.5 rounded-2xl border space-y-1"
                    >
                      <h4 className="text-xs font-black font-serif text-amber-800 dark:text-amber-300">
                        {language === 'pb' ? '३. ਦੈਨਿਕ ਚਿੰਤਨ' : language === 'en' ? '3. Daily Contemplation' : '३. दैनिक चिंतन'}
                      </h4>
                      <p className="text-xs font-serif leading-relaxed opacity-90">
                        {entry.chintan[language] || entry.chintan.hi}
                      </p>
                    </div>

                    <div
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3.5 rounded-2xl border space-y-1"
                    >
                      <h4 className="text-xs font-black font-serif text-amber-800 dark:text-amber-300">
                        {language === 'pb' ? '४. ਵਿਵਹਾਰਿਕ ਆਚਰਣ' : language === 'en' ? '4. Practical Conduct' : '४. व्यावहारिक आचरण'}
                      </h4>
                      <p className="text-xs font-serif leading-relaxed opacity-90">
                        {entry.acharana[language] || entry.acharana.hi}
                      </p>
                    </div>

                    <div
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3.5 rounded-2xl border space-y-1"
                    >
                      <h4 className="text-xs font-black font-serif text-amber-800 dark:text-amber-300">
                        {language === 'pb' ? '५. ਸਮਰਪਣ ਪ੍ਰਾਰਥਨਾ' : language === 'en' ? '5. Surrender Prayer' : '५. समर्पण प्रार्थना'}
                      </h4>
                      <p className="text-xs font-serif leading-relaxed opacity-90">
                        {entry.samarpan[language] || entry.samarpan.hi}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {filteredEntries.length === 0 && (
          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
            className="p-8 rounded-3xl border text-center font-serif text-sm opacity-80"
          >
            {language === 'pb'
              ? 'ਕੋਈ ਮੇਲ ਖਾਂਦੀ ਅੰਮ੍ਰਿਤਬਾਣੀ ਨਹੀਂ ਮਿਲੀ।'
              : language === 'en'
              ? 'No matching Amritvani verses found.'
              : 'कोई मेल खाती अमृतवाणी नहीं मिली।'}
          </div>
        )}
      </div>

      {/* Bottom Sacred Bandagi Footer */}
      <div className="text-center pt-2 text-xs sm:text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
        {language === 'pb' ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।' : language === 'en' ? '|| Saheb Bandagi Saheb ||' : '।। साहेब बंदगी साहेब ।।'}
      </div>
    </div>
  );
};
