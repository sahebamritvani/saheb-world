import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ScrollText,
  Search,
  CheckCircle2,
  Circle,
  ShieldCheck,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import {
  REHATNAMA_50_RULES,
  REHATNAMA_CATEGORIES,
  RehatnamaCategoryId,
} from '../data/rehatnamaData';
import {
  RAW_CLEARED_TOMBSTONE,
  SAHEB_SLOT_UPDATED_EVENT,
  SahebSlotItem,
  ensureSlotBuiltinsLoaded,
  getSlotDeletedIds,
  getSlotItems,
  isRawItemDeleted,
  purifyCommentaryText,
  strictNumericalCompare,
} from '../utils/sahebDataStore';

interface RehatnamaViewProps {
  language: Language;
  onClose?: () => void;
}

const REHATNAMA_PROGRESS_LS_KEY = 'sahebworld_rehatnama_practiced_v1';

const UI_TEXT: Record<
  Language,
  {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    practicedLabel: string;
    markDone: string;
    doneLabel: string;
    emptyMsg: string;
    unpopulatedMsg: string;
    rulePrefix: string;
    closing: string;
  }
> = {
  hi: {
    title: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)',
    subtitle:
      'सतगुरु कबीर साहेब एवं धनी धर्मदास साहेब परंपरा द्वारा प्रतिपादित सात्विक आचरण, सत्यनाम सुमिरन, दया और अहिंसा के ५० पावन नियम।',
    searchPlaceholder: 'नियम संख्या या शब्द खोजें...',
    allCategories: 'सभी ५० नियम',
    practicedLabel: 'पालन संकल्प:',
    markDone: 'संकल्प लें',
    doneLabel: 'संकल्पित',
    emptyMsg: 'खोज के अनुरूप कोई रहतनामा नियम नहीं मिला।',
    unpopulatedMsg: 'रहतनामा (स्लॉट #58) में अभी कोई नियम दर्ज नहीं है। एडमिन इंजेक्टर से अपने 50 नियम जोड़ें।',
    rulePrefix: 'नियम',
    closing: '।। साहेब बंदगी साहेब ।।',
  },
  pb: {
    title: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)',
    subtitle:
      'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਪਰੰਪਰਾ ਵੱਲੋਂ ਦੱਸੇ ਸਾਤਵਿਕ ਆਚਰਣ, ਸਤਯਨਾਮ ਸਿਮਰਨ, ਦਇਆ ਅਤੇ ਅਹਿੰਸਾ ਦੇ ੫੦ ਪਾਵਨ ਨਿਯਮ।',
    searchPlaceholder: 'ਨਿਯਮ ਨੰਬਰ ਜਾਂ ਸ਼ਬਦ ਖੋਜੋ...',
    allCategories: 'ਸਾਰੇ ੫੦ ਨਿਯਮ',
    practicedLabel: 'ਪਾਲਣਾ ਸੰਕਲਪ:',
    markDone: 'ਸੰਕਲਪ ਲਓ',
    doneLabel: 'ਸੰਕਲਪਿਤ',
    emptyMsg: 'ਖੋਜ ਅਨੁਸਾਰ ਕੋਈ ਰਹਿਤਨਾਮਾ ਨਿਯਮ ਨਹੀਂ ਮਿਲਿਆ।',
    unpopulatedMsg: 'ਰਹਿਤਨਾਮਾ (ਸਲੋਟ #58) ਵਿੱਚ ਅਜੇ ਕੋਈ ਨਿਯਮ ਦਰਜ ਨਹੀਂ ਹੈ। ਐਡਮਿਨ ਇੰਜੈਕਟਰ ਰਾਹੀਂ ਆਪਣੇ ੫੦ ਨਿਯਮ ਸ਼ਾਮਲ ਕਰੋ।',
    rulePrefix: 'ਨਿਯਮ',
    closing: '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।',
  },
  en: {
    title: 'Rehatnama (50 Religious Rules of Kabir Panth)',
    subtitle:
      '50 foundational spiritual, ethical, and Satvik rules of Satyanaam remembrance, compassion, ahimsa, and Guru discipline.',
    searchPlaceholder: 'Search rule number or keyword...',
    allCategories: 'All 50 Rules',
    practicedLabel: 'Practice Progress:',
    markDone: 'Commit',
    doneLabel: 'Practicing',
    emptyMsg: 'No Rehatnama rule matched your search.',
    unpopulatedMsg: 'No rules are currently saved in Rehatnama (Slot #58). Add your 50 rules via the Admin Injector.',
    rulePrefix: 'Rule',
    closing: '|| Saheb Bandagi Saheb ||',
  },
};

export const RehatnamaView: React.FC<RehatnamaViewProps> = ({ language }) => {
  const { theme, isDarkMode } = useAppTheme();
  const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
  const ui = UI_TEXT[langKey];

  const [slotItems, setSlotItems] = useState<SahebSlotItem[]>(() => getSlotItems(58));
  const [slot58Ready, setSlot58Ready] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | RehatnamaCategoryId>('all');
  const [practicedIds, setPracticedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(REHATNAMA_PROGRESS_LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(REHATNAMA_PROGRESS_LS_KEY, JSON.stringify(practicedIds));
    } catch {}
  }, [practicedIds]);

  useEffect(() => {
    let active = true;
    const syncSlot58 = () => {
      if (!active) return;
      setSlotItems(getSlotItems(58));
    };
    ensureSlotBuiltinsLoaded(58)
      .then(() => {
        if (!active) return;
        setSlot58Ready(true);
        syncSlot58();
      })
      .catch(() => {
        if (active) setSlot58Ready(true);
      });

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot58);
    return () => {
      active = false;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot58);
    };
  }, []);

  const rules = useMemo(() => {
    if (slotItems.length === 0) {
      if (slot58Ready) {
        return [];
      }
      const builtinDeletedSet = new Set(
        getSlotDeletedIds(58).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
      );
      return REHATNAMA_50_RULES.filter(
        (r, idx) =>
          !isRawItemDeleted(
            { id: r.id, ruleNumber: r.ruleNumber, title: r.title[langKey] || r.title.hi },
            builtinDeletedSet,
            'slot-58-rehatnama',
            idx
          )
      ).map((r) => ({
        id: r.id,
        ruleNumber: r.ruleNumber,
        category: r.category,
        title: purifyCommentaryText(r.title[langKey], langKey),
        ruleText: purifyCommentaryText(r.ruleText[langKey], langKey),
        commentary: purifyCommentaryText(r.commentary[langKey], langKey),
      }));
    }

    const sorted = [...slotItems].sort((a, b) =>
      strictNumericalCompare(a.raw || a, b.raw || b)
    );

    const seen = new Set<string>();
    const list: Array<{
      id: string;
      ruleNumber: number;
      category: RehatnamaCategoryId;
      title: string;
      ruleText: string;
      commentary: string;
    }> = [];

    for (let i = 0; i < sorted.length; i++) {
      const it = sorted[i];
      if (seen.has(it.id)) continue;
      seen.add(it.id);

      const raw = (it.raw || {}) as Record<string, unknown>;
      const ruleNum =
        Number(raw.ruleNumber ?? raw.orderNumber ?? it.order ?? i + 1) || i + 1;
      const fallback = REHATNAMA_50_RULES.find((r) => r.ruleNumber === ruleNum);
      const rawCat = String(it.category || fallback?.category || 'sumiran-bhakti');
      const category = (
        rawCat in REHATNAMA_CATEGORIES ? rawCat : 'sumiran-bhakti'
      ) as RehatnamaCategoryId;

      const title = purifyCommentaryText(
        it.title[langKey] || it.title.hi || fallback?.title[langKey] || '',
        langKey
      );
      const ruleText = purifyCommentaryText(
        it.lines[langKey]?.join(' ') ||
          it.lines.hi?.join(' ') ||
          fallback?.ruleText[langKey] ||
          '',
        langKey
      );
      const commentary = purifyCommentaryText(
        it.bhavarth?.[langKey] ||
          it.bhavarth?.hi ||
          fallback?.commentary[langKey] ||
          '',
        langKey
      );

      list.push({
        id: it.id,
        ruleNumber: ruleNum,
        category,
        title,
        ruleText,
        commentary,
      });
    }

    return list;
  }, [slotItems, langKey]);

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rules.filter((r) => {
      if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        String(r.ruleNumber).includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.ruleText.toLowerCase().includes(q) ||
        r.commentary.toLowerCase().includes(q)
      );
    });
  }, [rules, selectedCategory, searchQuery]);

  const togglePracticed = (id: string) => {
    sacredHaptics.lightTap();
    setPracticedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto p-3 sm:p-6 space-y-5"
    >
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#231812' : '#FDF8EE',
          borderColor: '#D97706',
        }}
        className="rounded-3xl border-2 p-5 sm:p-7 shadow-md space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-[#6B1D1D] text-amber-300 flex items-center justify-center shrink-0">
              <ScrollText className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h1
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="text-lg sm:text-2xl font-serif font-black leading-snug line-clamp-2"
              >
                {ui.title}
              </h1>
            </div>
          </div>

          <span
            style={{ color: theme.textSecondary }}
            className="text-xs font-serif font-bold tabular-nums shrink-0 whitespace-nowrap"
          >
            {ui.practicedLabel} {practicedIds.length} / {rules.length}
          </span>
        </div>

        <p style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif leading-relaxed opacity-90">
          {ui.subtitle}
        </p>

        <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-[#D97706] rounded-full transition-all duration-300"
            style={{ width: `${rules.length ? (practicedIds.length / rules.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-amber-700 dark:text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
            style={{
              backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
              borderColor: theme.cardBorder,
              color: theme.textPrimary,
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-serif focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setSelectedCategory('all');
            }}
            style={
              selectedCategory === 'all'
                ? { backgroundColor: '#6B1D1D', color: '#FFFFFF', borderColor: '#D97706' }
                : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
            }
            className="px-3 py-1.5 rounded-xl border text-xs font-serif font-bold cursor-pointer transition shrink-0 whitespace-nowrap"
          >
            {ui.allCategories}
          </button>

          {(Object.keys(REHATNAMA_CATEGORIES) as RehatnamaCategoryId[]).map((catId) => {
            const active = selectedCategory === catId;
            return (
              <button
                key={catId}
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setSelectedCategory(catId);
                }}
                style={
                  active
                    ? { backgroundColor: '#6B1D1D', color: '#FFFFFF', borderColor: '#D97706' }
                    : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                }
                className="px-3 py-1.5 rounded-xl border text-xs font-serif font-bold cursor-pointer transition shrink-0 whitespace-nowrap"
              >
                {REHATNAMA_CATEGORIES[catId][langKey]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rules Grid / List (1..50 Strictly Numerical) */}
      {filteredRules.length === 0 ? (
        <div
          style={{
            backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
            borderColor: theme.cardBorder,
          }}
          className="rounded-2xl border p-8 text-center font-serif text-sm opacity-80"
        >
          {rules.length === 0 ? ui.unpopulatedMsg : ui.emptyMsg}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredRules.map((rule) => {
            const isPracticed = practicedIds.includes(rule.id);
            return (
              <div
                key={rule.id}
                style={{
                  backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
                  borderColor: isPracticed ? '#D97706' : theme.cardBorder,
                }}
                className="rounded-3xl border p-4 sm:p-5 shadow-xs space-y-3 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="min-w-[40px] h-10 px-2 rounded-2xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300/60 dark:border-amber-700/50 flex items-center justify-center font-serif font-black text-xs sm:text-sm text-amber-900 dark:text-amber-300 shrink-0 whitespace-nowrap tabular-nums">
                      #{rule.ruleNumber}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-serif font-bold text-amber-700 dark:text-amber-400 block mb-0.5">
                        {REHATNAMA_CATEGORIES[rule.category][langKey]}
                      </span>
                      <h3
                        style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                        className="text-sm sm:text-base font-serif font-black leading-snug line-clamp-2"
                      >
                        {rule.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => togglePracticed(rule.id)}
                    style={
                      isPracticed
                        ? { backgroundColor: '#6B1D1D', color: '#FFFFFF', borderColor: '#D97706' }
                        : { backgroundColor: theme.bgSecondary, color: theme.textPrimary, borderColor: theme.cardBorder }
                    }
                    className="min-h-[36px] px-3 py-1 rounded-xl border text-[11px] font-serif font-bold flex items-center gap-1.5 cursor-pointer transition shrink-0 whitespace-nowrap"
                  >
                    {isPracticed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    )}
                    <span>{isPracticed ? ui.doneLabel : ui.markDone}</span>
                  </button>
                </div>

                <div
                  style={{
                    backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.08)' : 'rgba(253, 248, 238, 0.9)',
                    borderColor: 'rgba(217, 119, 6, 0.25)',
                  }}
                  className="p-3 sm:p-3.5 rounded-2xl border flex items-start gap-2.5"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif font-bold leading-relaxed">
                    {rule.ruleText}
                  </p>
                </div>

                {rule.commentary && (
                  <p style={{ color: theme.textSecondary }} className="text-xs font-serif leading-relaxed px-1">
                    {rule.commentary}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Closing Banner */}
      <div className="text-center pt-4 pb-6">
        <p className="text-sm text-amber-700 dark:text-amber-400 font-serif font-bold tracking-widest uppercase">
          {ui.closing}
        </p>
      </div>
    </motion.div>
  );
};
