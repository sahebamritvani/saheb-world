import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Crown,
  BookOpen,
  CheckCircle2,
  Circle,
  Sparkles,
  Award,
  ArrowRight,
  ScrollText,
} from 'lucide-react';
import { AppView, Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import {
  ADI_ACHARYA_DHARMADAS,
  FOUR_YUGA_INTRO,
  SLOT_40_HEADER,
  VANSH_1_TO_16,
  VANSH_AUTHENTIC_SAKHIS,
  VANSH_BAYALIS_SECTIONS,
} from '../data/acharyaParamparaData';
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
const FOUR_YUGA_BANNER_URL = '/assets/aistudio/Sahebji_21_5abd1af6.jpg';
const FOUR_YUGA_BANNER_FALLBACK_URL = '/assets/aistudio/Charoyug_05_13924185.jpg';
const VANSH_GURUS_CHART_URL = '/assets/aistudio/Sahebji_22_a4cbc2c0.jpg';

interface AcharyaParamparaProps {
  language: Language;
  onClose: () => void;
  onNavigateView?: (view: AppView) => void;
}

const VANSH_STUDIED_STORAGE_KEY = 'sahebworld_vansh_bayalis_studied_v1';

export const AcharyaParampara: React.FC<AcharyaParamparaProps> = ({
  language,
  onNavigateView,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
  const ui = SLOT_40_HEADER[langKey];

  const [studiedIds, setStudiedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VANSH_STUDIED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [slotVanshItems, setSlotVanshItems] = useState<SahebSlotItem[]>(() => getSlotItems(40));
  const [slot40Ready, setSlot40Ready] = useState<boolean>(false);
  const [bannerImgSrc, setBannerImgSrc] = useState<string>(FOUR_YUGA_BANNER_URL);

  useEffect(() => {
    try {
      localStorage.setItem(VANSH_STUDIED_STORAGE_KEY, JSON.stringify(studiedIds));
    } catch {}
  }, [studiedIds]);

  useEffect(() => {
    let active = true;
    const syncSlot40 = () => {
      if (!active) return;
      setSlotVanshItems(getSlotItems(40));
    };
    ensureSlotBuiltinsLoaded(40)
      .then(() => {
        if (!active) return;
        setSlot40Ready(true);
        syncSlot40();
      })
      .catch(() => {
        if (active) setSlot40Ready(true);
      });

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot40);
    return () => {
      active = false;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot40);
    };
  }, []);

  const toggleSectionStudied = (id: string) => {
    sacredHaptics.lightTap();
    setStudiedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Deduplicated, strictly numerically sorted Vansh 1..16 list backed by Slot #40 store
  const lineageEntries = React.useMemo(() => {
    if (slotVanshItems.length === 0) {
      if (slot40Ready) {
        return [];
      }
      const builtinDeletedSet = new Set(
        getSlotDeletedIds(40).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
      );
      return VANSH_1_TO_16.filter(
        (v, idx) =>
          !isRawItemDeleted(
            { id: v.id, vanshNumber: v.vanshNumber, title: v.title[langKey] || v.title.hi },
            builtinDeletedSet,
            'slot-40-acharya-parampara',
            idx
          )
      ).map((v) => ({
        id: v.id,
        num: v.vanshNumber,
        numLabel: v.numLabel[langKey],
        title: purifyCommentaryText(v.title[langKey], langKey),
        role: purifyCommentaryText(v.role[langKey], langKey),
        seat: purifyCommentaryText(v.seat[langKey], langKey),
        desc: purifyCommentaryText(v.desc[langKey], langKey),
      }));
    }

    const sorted = [...slotVanshItems].sort((a, b) =>
      strictNumericalCompare(a.raw || a, b.raw || b)
    );
    const seenIds = new Set<string>();
    const deduped: Array<{
      id: string;
      num: number;
      numLabel: string;
      title: string;
      role: string;
      seat: string;
      desc: string;
    }> = [];

    for (let i = 0; i < sorted.length; i++) {
      const it = sorted[i];
      if (seenIds.has(it.id)) continue;
      seenIds.add(it.id);

      const raw = (it.raw || {}) as Record<string, unknown>;
      const numVal =
        Number(raw.vanshNumber ?? raw.orderNumber ?? it.order ?? i + 1) || i + 1;
      const fallback = VANSH_1_TO_16.find((v) => v.vanshNumber === numVal);
      const rawTitle = it.title[langKey] || it.title.hi || fallback?.title[langKey] || '';
      const rawRole =
        it.context?.[langKey] ||
        it.lines[langKey]?.[0] ||
        fallback?.role[langKey] ||
        '';
      const rawSeat =
        it.lines[langKey]?.[1] ||
        it.category ||
        fallback?.seat[langKey] ||
        '';
      const rawDesc =
        it.bhavarth?.[langKey] ||
        it.bhavarth?.hi ||
        fallback?.desc[langKey] ||
        '';

      deduped.push({
        id: it.id,
        num: numVal,
        numLabel: fallback?.numLabel[langKey] || String(numVal),
        title: purifyCommentaryText(rawTitle, langKey),
        role: purifyCommentaryText(rawRole, langKey),
        seat: purifyCommentaryText(rawSeat, langKey),
        desc: purifyCommentaryText(rawDesc, langKey),
      });
    }
    return deduped;
  }, [slotVanshItems, langKey]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto p-3 sm:p-6 space-y-6"
    >
      {/* Hero Header Banner */}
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
              <Crown className="w-6 h-6" />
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
            {ui.studiedLabel} {studiedIds.length} / {VANSH_BAYALIS_SECTIONS.length}
          </span>
        </div>

        <p style={{ color: theme.textPrimary }} className="text-xs sm:text-sm font-serif leading-relaxed opacity-90">
          {ui.subtitle}
        </p>

        <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-[#D97706] rounded-full transition-all duration-300"
            style={{ width: `${(studiedIds.length / VANSH_BAYALIS_SECTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* 1. Four-Yuga Introduction */}
      <section className="space-y-3.5">
        <h2
          style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          className="text-base sm:text-lg font-serif font-black flex items-center gap-2 px-1"
        >
          <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
          <span className="line-clamp-2">{ui.fourYugaHeading}</span>
        </h2>

        {/* Sacred Four-Yuga Master Banner (Wide format, object-contain, never cropped) */}
        <div className="w-full rounded-2xl border-2 border-amber-500/35 overflow-hidden bg-gradient-to-b from-amber-50/60 to-amber-100/40 dark:from-stone-900/80 dark:to-stone-950 p-2 sm:p-3 shadow-xs flex flex-col items-center">
          <img
            src={bannerImgSrc}
            alt={
              langKey === 'pb'
                ? 'ਚਾਰੋਂ ਯੁਗਾਂ ਦੇ ਦਿਵ੍ਯ ਸਰੂਪ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
                : langKey === 'en'
                ? 'Sacred Forms Across the Four Yugas — Satguru Kabeer Saheb'
                : 'चारों युगों के दिव्य स्वरूप — सतगुरु कबीर साहेब'
            }
            loading="lazy"
            decoding="async"
            onError={() => {
              if (bannerImgSrc !== FOUR_YUGA_BANNER_FALLBACK_URL) {
                setBannerImgSrc(FOUR_YUGA_BANNER_FALLBACK_URL);
              }
            }}
            className="w-full h-auto max-h-[440px] object-contain rounded-xl shadow-xs"
          />
          <p className="mt-2 text-center text-[11px] sm:text-xs font-serif font-bold text-amber-900 dark:text-amber-200 leading-relaxed px-1">
            {langKey === 'pb'
              ? 'ਚਹੁੰ ਯੁਗਾਂ ਦੇ ਦਿਵ੍ਯ ਸਰੂਪ, ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ੧੬ ਪਾਵਨ ਵੰਸ਼ਗੁਰੂਆਂ ਦੀ ਅਖੰਡ ਪਰੰਪਰਾ।'
              : langKey === 'en'
              ? 'Sacred depiction of the Four Yugas, Satguru Kabir Saheb blessing Dhani Dharamdas Saheb, and the unbroken 16 Vansh Guru lineage.'
              : 'चारों युगों के दिव्य स्वरूप, सतगुरु कबीर साहेब एवं धनी धर्मदास साहेब तथा १६ पावन वंशगुरुओं की अखंड परंपरा।'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FOUR_YUGA_INTRO.map((yg) => (
            <div
              key={yg.id}
              style={{
                backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
                borderColor: theme.cardBorder,
              }}
              className="rounded-2xl border p-4 sm:p-5 shadow-xs space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-serif font-black px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-900 dark:text-amber-300 shrink-0 whitespace-nowrap">
                  {yg.yuga[langKey]}
                </span>
                <span className="text-[11px] font-serif font-bold text-amber-700 dark:text-amber-400">
                  {yg.discipleTitle[langKey]}
                </span>
              </div>
              <h3
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="text-sm sm:text-base font-serif font-black line-clamp-2"
              >
                {yg.avatarTitle[langKey]}
              </h3>
              <p
                style={{ color: theme.textPrimary }}
                className="text-xs sm:text-sm font-serif leading-relaxed opacity-90"
              >
                {yg.desc[langKey]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Authentic Vansh Bayalis Sakhis */}
      <section className="space-y-3">
        <h2
          style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          className="text-base sm:text-lg font-serif font-black flex items-center gap-2 px-1"
        >
          <ScrollText className="w-5 h-5 text-amber-600 shrink-0" />
          <span className="line-clamp-2">{ui.sakhiHeading}</span>
        </h2>
        <div className="space-y-3.5">
          {VANSH_AUTHENTIC_SAKHIS.map((sk) => (
            <div
              key={sk.id}
              style={{
                backgroundColor: isDarkMode ? '#211812' : '#FFFDF8',
                borderColor: 'rgba(217, 119, 6, 0.35)',
              }}
              className="rounded-2xl border p-4 sm:p-5 shadow-xs space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-serif font-bold px-2.5 py-0.5 rounded-full bg-amber-600/10 text-amber-900 dark:text-amber-300">
                  {sk.grantha[langKey]}
                </span>
              </div>
              <div
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="text-sm sm:text-base font-serif font-black leading-relaxed space-y-0.5"
              >
                {(sk.lines[langKey] || sk.lines.hi).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <p
                style={{ color: theme.textPrimary }}
                className="text-xs sm:text-sm font-serif leading-relaxed opacity-90 border-t pt-2"
              >
                {sk.bhavarth[langKey]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Vansh Bayalis Mahima (4 Pillars with Progress Tracker) */}
      <section className="space-y-3">
        <h2
          style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          className="text-base sm:text-lg font-serif font-black flex items-center gap-2 px-1"
        >
          <Crown className="w-5 h-5 text-amber-600 shrink-0" />
          <span className="line-clamp-2">{ui.mahimaHeading}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VANSH_BAYALIS_SECTIONS.map((sec) => {
            const isStudied = studiedIds.includes(sec.id);
            return (
              <div
                key={sec.id}
                style={{
                  backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
                  borderColor: isStudied ? '#D97706' : theme.cardBorder,
                }}
                className="rounded-3xl border p-5 shadow-xs flex flex-col justify-between space-y-4 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                      className="text-sm sm:text-base font-serif font-black leading-snug line-clamp-2 flex-1"
                    >
                      {sec.title[langKey]}
                    </h3>
                    <BookOpen className="w-4 h-4 text-[#D97706] shrink-0 mt-1" />
                  </div>
                  <p
                    style={{ color: theme.textPrimary }}
                    className="text-xs sm:text-sm font-serif leading-relaxed opacity-90"
                  >
                    {sec.body[langKey]}
                  </p>
                </div>

                <div className="pt-3 border-t flex justify-end" style={{ borderColor: theme.cardBorder }}>
                  <button
                    type="button"
                    onClick={() => toggleSectionStudied(sec.id)}
                    style={
                      isStudied
                        ? { backgroundColor: '#6B1D1D', color: '#FFFFFF' }
                        : {
                            backgroundColor: theme.bgSecondary,
                            color: theme.textPrimary,
                            borderColor: theme.cardBorder,
                          }
                    }
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer transition shrink-0 whitespace-nowrap"
                  >
                    {isStudied ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 opacity-50 shrink-0" />
                    )}
                    <span>{isStudied ? ui.studiedDone : ui.markStudied}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Adi Acharya Dhani Dharmadas Root Foundation */}
      <section className="space-y-3">
        <h2
          style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          className="text-base sm:text-lg font-serif font-black flex items-center gap-2 px-1"
        >
          <span className="text-amber-600">🪷</span>
          <span className="line-clamp-2">{ui.adiHeading}</span>
        </h2>
        <div
          style={{
            backgroundColor: isDarkMode ? '#231812' : '#FFFDF8',
            borderColor: '#D97706',
          }}
          className="rounded-3xl border-2 p-5 sm:p-6 shadow-sm space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3
              style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
              className="text-base sm:text-lg font-serif font-black leading-snug line-clamp-2"
            >
              {ADI_ACHARYA_DHARMADAS.name[langKey]}
            </h3>
            <span className="self-start sm:self-center text-[10px] font-black tracking-wide px-3 py-1 rounded-full bg-amber-600/15 text-amber-900 dark:text-amber-300 shrink-0 whitespace-nowrap">
              {ADI_ACHARYA_DHARMADAS.role[langKey]}
            </span>
          </div>
          <p
            style={{ color: theme.textPrimary }}
            className="text-xs sm:text-sm font-serif leading-relaxed opacity-90"
          >
            {ADI_ACHARYA_DHARMADAS.desc[langKey]}
          </p>
        </div>
      </section>

      {/* 5. Individual Vansh 1..16 (Synced with Slot #40 Store, Zero Duplicates) */}
      <section className="space-y-3">
        <h2
          style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          className="text-base sm:text-lg font-serif font-black flex items-center gap-2 px-1"
        >
          <Crown className="w-5 h-5 text-amber-600 shrink-0" />
          <span className="line-clamp-2">{ui.vanshListHeading}</span>
        </h2>

        {/* Dedicated 16 Vansh Gurus Sacred Portrait Chart */}
        <div className="w-full rounded-2xl border-2 border-amber-500/35 overflow-hidden bg-gradient-to-b from-amber-50/60 to-amber-100/40 dark:from-stone-900/80 dark:to-stone-950 p-2 sm:p-3 shadow-xs flex flex-col items-center">
          <img
            src={VANSH_GURUS_CHART_URL}
            alt={
              langKey === 'pb'
                ? 'ਕਬੀਰ ਪੰਥ — ੧੬ ਵੰਸ਼ਗੁਰੂ ਪਾਵਨ ਦਰਸ਼ਨ'
                : langKey === 'en'
                ? 'Kabir Panth — 16 Vansh Gurus Sacred Darshan'
                : 'कबीर पंथ — १६ वंशगुरु पावन दर्शन'
            }
            loading="lazy"
            decoding="async"
            className="w-full h-auto max-h-[540px] object-contain rounded-xl shadow-xs"
          />
          <p className="mt-2 text-center text-[11px] sm:text-xs font-serif font-bold text-amber-900 dark:text-amber-200 leading-relaxed px-1">
            {langKey === 'pb'
              ? 'ਚੂੜਾਮਣੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਤੋਂ ਲੈ ਕੇ ਉਦਿਤਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਤੱਕ ਕਬੀਰ ਪੰਥ ਦੇ ੧੬ ਪਾਵਨ ਵੰਸ਼ਗੁਰੂ।'
              : langKey === 'en'
              ? 'The 16 sacred Vansh Gurus of Kabir Panth, from Chudamani Naam Saheb Ji through Uditmuni Naam Saheb Ji.'
              : 'चूरामणि नाम साहेब जी से लेकर उदितमुनि नाम साहेब जी तक कबीर पंथ के १६ पावन वंशगुरु।'}
          </p>
        </div>

        <div className="space-y-4">
          {lineageEntries.map((acharya) => (
            <motion.div
              key={acharya.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              style={{
                backgroundColor: isDarkMode ? '#1C1612' : '#FFFFFF',
                borderColor: theme.cardBorder,
              }}
              className="rounded-3xl shadow-xs border p-5 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-40" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 mb-3" style={{ borderColor: theme.cardBorder }}>
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-300 font-serif font-black text-sm shrink-0">
                    {acharya.numLabel}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3
                      style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                      className="font-serif font-black text-sm sm:text-base leading-snug line-clamp-2"
                    >
                      {acharya.title}
                    </h3>
                    {acharya.seat && (
                      <p style={{ color: theme.textSecondary }} className="text-[11px] font-serif font-semibold mt-0.5">
                        {acharya.seat}
                      </p>
                    )}
                  </div>
                </div>
                {acharya.role && (
                  <span className="self-start sm:self-center text-[10px] font-black tracking-wider px-3 py-1 rounded-full bg-amber-600/10 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 shrink-0 whitespace-nowrap">
                    {acharya.role}
                  </span>
                )}
              </div>

              <p
                style={{ color: theme.textPrimary }}
                className="text-xs sm:text-sm font-serif leading-relaxed whitespace-pre-line opacity-90"
              >
                {acharya.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {onNavigateView && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              onNavigateView('kabir-gyan-quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full min-h-[50px] p-4 rounded-2xl bg-[#6B1D1D] hover:bg-[#541515] text-white text-sm font-serif font-bold flex items-center justify-between gap-3 cursor-pointer transition shadow-sm"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Award className="w-5 h-5 text-amber-300 shrink-0" />
              <span className="line-clamp-2 text-left">{ui.takeQuiz}</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}

      {/* Closing Salutation */}
      <div className="text-center pt-4 pb-6">
        <p className="text-sm text-amber-700 dark:text-amber-400 font-serif font-bold tracking-widest uppercase">
          {ui.closing}
        </p>
      </div>
    </motion.div>
  );
};
