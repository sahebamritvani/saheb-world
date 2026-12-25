import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Star,
  Bell,
  Filter,
  CalendarDays,
  Sparkles,
  BookOpen,
  Check,
  Flame,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../data/translations';
import { useAppTheme } from '../theme/ThemeContext';
import {
  allJantriEvents,
  jantriEvents2026,
  JantriEvent,
  EventType,
  MAJOR_KABIR_FESTIVALS,
  KabirFestivalHighlight,
} from '../data/jantri';
import { sacredHaptics } from '../services/haptics';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  getInjectedGranthChapters,
  getSlotRawJson,
} from '../services/adminSlotInjectorStore';
import { SAHEB_SLOT_UPDATED_EVENT, SAHEB_LOCAL_STORAGE_KEY } from '../utils/sahebDataStore';
import {
  autoCorrectSacredText,
  sanitizeSacredText,
  sanitizeEnglishSacredText,
  stripSmartPasteTags,
} from '../utils/textSanitizer';

const OFFICIAL_LOGO_URL = '/images/saheb_world_logo_main.webp';

const SADHNA_CHECKIN_STORAGE_KEY = 'sahebworld_jantri_sadhna_checkins_v1';

export interface DailySadhnaCheckIn {
  prabhat: boolean;
  sandhya: boolean;
  chaukaSumiran: boolean;
  note?: string;
  updatedAt: string;
}

type SadhnaCheckInMap = Record<string, DailySadhnaCheckIn>;

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function loadCheckInsFromStorage(): SadhnaCheckInMap {
  try {
    const raw = localStorage.getItem(SADHNA_CHECKIN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as SadhnaCheckInMap) : {};
  } catch {
    return {};
  }
}

function saveCheckInsToStorage(next: SadhnaCheckInMap): void {
  try {
    localStorage.setItem(SADHNA_CHECKIN_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Safe fallback if storage quota is constrained
  }
}

// Custom Full Moon icon (पूर्णिमा - Glowing Golden Orb)
const FullMoonIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
 <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5">
 <circle cx="12" cy="12" r="9" className="fill-amber-400 stroke-amber-500" />
 <circle cx="9" cy="9" r="1.5" className="fill-amber-100 opacity-80 stroke-none" />
 <circle cx="15" cy="14" r="2" className="fill-amber-100 opacity-70 stroke-none" />
 <circle cx="13" cy="8" r="1" className="fill-amber-100 opacity-70 stroke-none" />
 </svg>
);

// Custom No Moon / New Moon icon (अमावस्या)
const NoMoonIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
 <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75">
 <circle cx="12" cy="12" r="9" className="fill-slate-800 stroke-slate-500" />
 <circle cx="12" cy="12" r="7" stroke="currentColor" strokeDasharray="2 2" className="stroke-slate-400 opacity-60" />
 </svg>
);

interface SpiritualCalendarProps {
  language: Language;
  onClose?: () => void;
  onOpenNitnem?: () => void;
}

type JantriFilter = 'all' | 'purnima' | 'amavasya' | 'sangrand' | 'ekadashi' | 'kabir-parva';

function normalizeLocalized(val: unknown, fallback = ''): Record<Language, string> {
  if (typeof val === 'string') {
    const cleanHi = autoCorrectSacredText(stripSmartPasteTags(val));
    return {
      hi: cleanHi,
      pb: sanitizeSacredText(cleanHi),
      en: sanitizeEnglishSacredText(cleanHi),
    };
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const hiRaw = stripSmartPasteTags(String(obj.hi ?? obj.hindi ?? obj.pb ?? obj.en ?? fallback));
    const pbRaw = stripSmartPasteTags(String(obj.pb ?? obj.punjabi ?? hiRaw));
    const enRaw = stripSmartPasteTags(String(obj.en ?? obj.english ?? hiRaw));
    return {
      hi: autoCorrectSacredText(hiRaw),
      pb: sanitizeSacredText(pbRaw),
      en: sanitizeEnglishSacredText(enRaw),
    };
  }
  return { hi: fallback, pb: fallback, en: fallback };
}

function normalizeEventType(rawType?: unknown): EventType {
  const t = String(rawType || '').toLowerCase();
  if (t.includes('purnima') || t.includes('poonam') || t.includes('पूर्णिमा') || t.includes('पूनो')) return 'purnima';
  if (t.includes('amavasya') || t.includes('अमावस्या') || t.includes('ਮੱਸਿਆ')) return 'amavasya';
  if (t.includes('ekadashi') || t.includes('एकादशी') || t.includes('ਏਕਾਦਸ਼ੀ')) return 'ekadashi';
  if (t.includes('sangrand') || t.includes('sankranti') || t.includes('संग्रांद') || t.includes('संक्रांति')) return 'sangrand';
  if (t.includes('nirvan') || t.includes('निर्वाण') || t.includes('मगहर')) return 'nirvan';
  if (t.includes('prakat') || t.includes('jayanti') || t.includes('प्राकट्य') || t.includes('प्रकट')) return 'jayanti';
  return 'festival';
}

function isPurnimaEvent(e: JantriEvent): boolean {
  return (
    e.type === 'purnima' ||
    Boolean(e.isPurnima) ||
    e.title.hi.includes('पूर्णिमा') ||
    e.title.pb.includes('ਪੂਰਨਮਾਸ਼ੀ') ||
    e.title.en.toLowerCase().includes('purnima')
  );
}

const JANTRI_SUPPORTED_YEARS = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
const SYNODIC_MONTH_MS = 29.530588853 * 86400000;
const BASE_FULL_MOON_MS = Date.UTC(2026, 0, 3, 10, 3); // Verified Purnima anchor (Jan 3, 2026)

function generateLunarEventsForYear(targetYear: number): JantriEvent[] {
  if (targetYear === 2026 || targetYear === 2027) return [];
  const results: JantriEvent[] = [];
  const yearStartMs = Date.UTC(targetYear, 0, 1);
  const yearEndMs = Date.UTC(targetYear, 11, 31, 23, 59, 59);
  const firstK = Math.floor((yearStartMs - BASE_FULL_MOON_MS) / SYNODIC_MONTH_MS) - 1;

  for (let k = firstK; k <= firstK + 15; k++) {
    const fmMs = BASE_FULL_MOON_MS + k * SYNODIC_MONTH_MS;
    const nmMs = fmMs - SYNODIC_MONTH_MS / 2;
    const ekShuklaMs = fmMs - 4 * 86400000;
    const ekKrishnaMs = nmMs - 4 * 86400000;

    const addIfInYear = (ms: number, ev: Omit<JantriEvent, 'date'>) => {
      if (ms < yearStartMs || ms > yearEndMs) return;
      const d = new Date(ms);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      results.push({ ...ev, date: key });
    };

    const fmDate = new Date(fmMs);
    const isMayJune = fmDate.getUTCMonth() === 4 && fmDate.getUTCDate() >= 25 || fmDate.getUTCMonth() === 5;
    addIfInYear(fmMs, {
      type: 'purnima',
      isPurnima: true,
      title: {
        hi: 'पूर्णिमा (पूनो चौका आरती)',
        pb: 'ਪੂਰਨਮਾਸ਼ੀ (ਪੂਨੋ ਚੌਕਾ ਆਰਤੀ)',
        en: 'Purnima (Poono Chouka Aarti)',
      },
      description: {
        hi: 'मासिक पूर्णिमा चौका आरती एवं पूनो महात्म्य पाठ दिवस (खगोलीय गणना आधारित)।',
        pb: 'ਮਾਸਿਕ ਪੂਰਨਮਾਸ਼ੀ ਚੌਕਾ ਆਰਤੀ ਤੇ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਦਿਵਸ।',
        en: 'Monthly Purnima Chouka Aarti & Poono Mahatmya recitation (astronomical cycle).',
      },
    });
    if (isMayJune && fmDate.getUTCMonth() === 5) {
      addIfInYear(fmMs, {
        type: 'jayanti',
        isMain: true,
        isPurnima: true,
        title: {
          hi: 'सतगुरु कबीर प्रकट दिवस (अनुमानित)',
          pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਪ੍ਰਗਟ ਦਿਵਸ',
          en: 'Satguru Kabir Prakatya Divas (est.)',
        },
        description: {
          hi: 'ज्येष्ठ पूर्णिमा पावन प्राकट्य दिवस उत्सव।',
          pb: 'ਜੇਠ ਪੂਰਨਮਾਸ਼ੀ ਪਾਵਨ ਪ੍ਰਗਟ ਦਿਵਸ ਉਤਸਵ।',
          en: 'Jyeshtha Purnima sacred manifestation festival.',
        },
      });
    }
    addIfInYear(nmMs, {
      type: 'amavasya',
      title: { hi: 'अमावस्या', pb: 'ਮੱਸਿਆ', en: 'Amavasya' },
    });
    addIfInYear(ekShuklaMs, {
      type: 'ekadashi',
      title: { hi: 'शुक्ल एकादशी', pb: 'ਸ਼ੁਕਲ ਏਕਾਦਸ਼ੀ', en: 'Shukla Ekadashi' },
    });
    addIfInYear(ekKrishnaMs, {
      type: 'ekadashi',
      title: { hi: 'कृष्ण एकादशी', pb: 'ਕ੍ਰਿਸ਼ਨ ਏਕਾਦਸ਼ੀ', en: 'Krishna Ekadashi' },
    });
  }

  // Monthly Sangrand (solar ingress approximate mid-month)
  const sangrandDays = [14, 13, 14, 14, 15, 15, 16, 17, 17, 17, 16, 16];
  sangrandDays.forEach((day, m) => {
    const key = `${targetYear}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    results.push({
      date: key,
      type: 'sangrand',
      title: { hi: 'संग्रांद (संक्रांति)', pb: 'ਸੰਗਰਾਂਦ', en: 'Sangrand (Sankranti)' },
    });
  });

  return results;
}

export const SpiritualCalendar: React.FC<SpiritualCalendarProps> = ({ language, onOpenNitnem }) => {
  const t = translations[language];
  const { theme, isDarkMode } = useAppTheme();

  const todayStr = useMemo(() => formatDateKey(new Date()), []);
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  const [activeFilter, setActiveFilter] = useState<JantriFilter>('all');
  const [slotTick, setSlotTick] = useState(0);
  const [checkIns, setCheckIns] = useState<SadhnaCheckInMap>(() => loadCheckInsFromStorage());
  const [panchangOpenFeedback, setPanchangOpenFeedback] = useState<string | null>(null);

  const detailCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleUpdate = () => setSlotTick((v) => v + 1);
    const handleStorage = (e: StorageEvent) => {
      if (e.key === SADHNA_CHECKIN_STORAGE_KEY) {
        setCheckIns(loadCheckInsFromStorage());
        return;
      }
      if (!e.key || e.key === SAHEB_LOCAL_STORAGE_KEY || e.key.startsWith('sahebworld_admin_slot_')) {
        handleUpdate();
      }
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleUpdate);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleUpdate);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleUpdate);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleUpdate);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Parse Slot #43 injected events & festival notes without discarding base calendar data
  const { injectedEvents, injectedFestivals } = useMemo(() => {
    const events: JantriEvent[] = [];
    const festivals: KabirFestivalHighlight[] = [];
    const seenDatesTitles = new Set<string>();

    try {
      const rawJson = getSlotRawJson('slot-43-jantri');
      if (rawJson && rawJson.trim()) {
        const parsed = JSON.parse(rawJson);
        const list: unknown[] = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === 'object'
          ? Array.isArray((parsed as Record<string, unknown>).events)
            ? ((parsed as Record<string, unknown>).events as unknown[])
            : Array.isArray((parsed as Record<string, unknown>).chapters)
            ? ((parsed as Record<string, unknown>).chapters as unknown[])
            : Array.isArray((parsed as Record<string, unknown>).items)
            ? ((parsed as Record<string, unknown>).items as unknown[])
            : []
          : [];

        list.forEach((entry, idx) => {
          if (!entry || typeof entry !== 'object') return;
          const obj = entry as Record<string, unknown>;
          const dateStr =
            typeof obj.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.date.trim())
              ? obj.date.trim()
              : '';
          const titleRec = normalizeLocalized(obj.title || obj.name || obj.festival, `पावन पर्व ${idx + 1}`);
          const descSource = obj.description || obj.context || obj.bhavarth || obj.significance;
          const descRec = descSource ? normalizeLocalized(descSource) : undefined;
          const evType = normalizeEventType(obj.type || obj.category || titleRec.hi);

          if (dateStr) {
            const key = `${dateStr}::${titleRec.hi}`;
            seenDatesTitles.add(key);
            events.push({
              date: dateStr,
              type: evType,
              title: titleRec,
              description: descRec,
              isMain: Boolean(obj.isMain) || evType === 'jayanti' || evType === 'nirvan' || evType === 'festival',
              isPurnima: evType === 'purnima' || titleRec.hi.includes('पूर्णिमा'),
              isInjected: true,
            });
          } else if (titleRec.hi) {
            festivals.push({
              id: `slot43-fest-${idx}`,
              dateLabel: normalizeLocalized(obj.dateLabel || obj.date || 'पावन पर्व तिथि'),
              badge: normalizeLocalized(obj.badge || obj.type || 'कबीर पर्व'),
              title: titleRec,
              significance:
                descRec || normalizeLocalized('सतगुरु कबीर साहेब एवं कबीर पंथ का पावन उत्सव एवं सत्संग दिवस।'),
              accent: idx % 2 === 0 ? 'amber' : 'emerald',
            });
          }
        });
      }

      const injectedChapters = getInjectedGranthChapters('slot-43-jantri');
      if (injectedChapters && injectedChapters.length > 0) {
        injectedChapters.forEach((ch, cIdx) => {
          const chTitle = normalizeLocalized(ch.title);
          if (ch.verses && ch.verses.length > 0) {
            ch.verses.forEach((v, vIdx) => {
              const vAny = v as unknown as Record<string, unknown>;
              const rawLines = Array.isArray(v.lines) ? v.lines : v.lines?.hi || [];
              const cleanLines = rawLines.map((l) => autoCorrectSacredText(String(l))).filter(Boolean);
              const joinedLines = cleanLines.join(' — ');
              const meaningSource = v.bhavarth?.hi || v.saralBhavarth?.hi || String(vAny.context || '');
              const meaning = autoCorrectSacredText(meaningSource || joinedLines || '');
              const titleHi = autoCorrectSacredText(cleanLines[0] || chTitle.hi);
              const dateMatch = `${v.id || ''} ${cleanLines.join(' ')}`.match(/\b(20\d{2}-\d{2}-\d{2})\b/);

              if (dateMatch) {
                const key = `${dateMatch[1]}::${titleHi}`;
                if (!seenDatesTitles.has(key)) {
                  const evType = normalizeEventType(titleHi);
                  events.push({
                    date: dateMatch[1],
                    type: evType,
                    title: normalizeLocalized(titleHi),
                    description: meaning ? normalizeLocalized(meaning) : undefined,
                    isMain: true,
                    isPurnima: evType === 'purnima' || titleHi.includes('पूर्णिमा'),
                    isInjected: true,
                  });
                }
              } else if (titleHi && !seenDatesTitles.has(`note::${titleHi}`)) {
                seenDatesTitles.add(`note::${titleHi}`);
                festivals.push({
                  id: `slot43-ch-${cIdx}-${vIdx}`,
                  dateLabel: chTitle,
                  badge: { hi: 'विशेष कबीर पर्व', pb: 'ਵਿਸ਼ੇਸ਼ ਕਬੀਰ ਪੁਰਬ', en: 'Special Kabir Parva' },
                  title: normalizeLocalized(titleHi),
                  significance: normalizeLocalized(meaning || joinedLines || 'सतगुरु कबीर साहेब पावन स्मरण दिवस।'),
                  accent: 'indigo',
                });
              }
            });
          } else if (chTitle.hi && !seenDatesTitles.has(`note::${chTitle.hi}`)) {
            seenDatesTitles.add(`note::${chTitle.hi}`);
            festivals.push({
              id: `slot43-ch-only-${cIdx}`,
              dateLabel: { hi: 'पावन पर्व (जंत्री)', pb: 'ਪਾਵਨ ਪੁਰਬ (ਜੰਤਰੀ)', en: 'Sacred Festival' },
              badge: { hi: 'विशेष पर्व', pb: 'ਵਿਸ਼ੇਸ਼ ਪੁਰਬ', en: 'Special Parva' },
              title: chTitle,
              significance: normalizeLocalized('सतगुरु कबीर साहेब एवं कबीर पंथ का पावन पर्व विवरण।'),
              accent: 'amber',
            });
          }
        });
      }
    } catch {
      // Safe fallback if custom slot JSON is malformed
    }

    return { injectedEvents: events, injectedFestivals: festivals };
  }, [slotTick]);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const generatedYearEvents = useMemo(() => generateLunarEventsForYear(year), [year]);
  const allEvents = useMemo(
    () => [...allJantriEvents, ...generatedYearEvents, ...injectedEvents],
    [generatedYearEvents, injectedEvents]
  );

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const monthNames: Record<Language, string[]> = {
    hi: ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
    pb: ['ਜਨਵਰੀ', 'ਫ਼ਰਵਰੀ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗਸਤ', 'ਸਤੰਬਰ', 'ਅਕਤੂਬਰ', 'ਨਵੰਬਰ', 'ਦਸੰਬਰ'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  };

  const dayLabels: Record<Language, string[]> = {
    hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    pb: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  };

  const prevMonth = () => {
    sacredHaptics.lightTap();
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    sacredHaptics.lightTap();
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const jumpToDate = (dateStr: string, scrollToDetail = true) => {
    sacredHaptics.lightTap();
    const d = parseDateKey(dateStr);
    setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDateStr(dateStr);
    if (scrollToDetail) {
      window.setTimeout(() => {
        detailCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 90);
    }
  };

  const matchesFilter = (e: JantriEvent, filter: JantriFilter) => {
    if (filter === 'all') return true;
    if (filter === 'purnima') return isPurnimaEvent(e);
    if (filter === 'amavasya') return e.type === 'amavasya';
    if (filter === 'sangrand') return e.type === 'sangrand';
    if (filter === 'ekadashi') return e.type === 'ekadashi';
    if (filter === 'kabir-parva') return e.type === 'jayanti' || e.type === 'nirvan' || e.type === 'festival';
    return true;
  };

  const getRawEventsForDateStr = (dateStr: string) => allEvents.filter((e) => e.date === dateStr);

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return getRawEventsForDateStr(dateStr).filter((e) => matchesFilter(e, activeFilter));
  };

  const openPoonoMahatmyaPath = () => {
    sacredHaptics.lightTap();
    window.dispatchEvent(
      new CustomEvent('sahebworld_open_nitnem_section', {
        detail: { sectionId: 'poonam-vandana' },
      })
    );
    if (onOpenNitnem) {
      onOpenNitnem();
    }
    setPanchangOpenFeedback(
      language === 'pb'
        ? 'ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ...'
        : language === 'en'
        ? 'Opening Poono Mahatmya Path...'
        : 'पूनो महात्म्य पाठ खुल रहा है...'
    );
    window.setTimeout(() => setPanchangOpenFeedback(null), 2400);
  };

  const toggleCheckInField = (field: 'prabhat' | 'sandhya' | 'chaukaSumiran') => {
    sacredHaptics.lightTap();
    setCheckIns((prev) => {
      const existing: DailySadhnaCheckIn = prev[selectedDateStr] || {
        prabhat: false,
        sandhya: false,
        chaukaSumiran: false,
        note: '',
        updatedAt: new Date().toISOString(),
      };
      const updated: DailySadhnaCheckIn = {
        ...existing,
        [field]: !existing[field],
        updatedAt: new Date().toISOString(),
      };
      const nextMap = { ...prev, [selectedDateStr]: updated };
      saveCheckInsToStorage(nextMap);
      return nextMap;
    });
  };

  const updateCheckInNote = (note: string) => {
    setCheckIns((prev) => {
      const existing: DailySadhnaCheckIn = prev[selectedDateStr] || {
        prabhat: false,
        sandhya: false,
        chaukaSumiran: false,
        updatedAt: new Date().toISOString(),
      };
      const nextMap: SadhnaCheckInMap = {
        ...prev,
        [selectedDateStr]: {
          ...existing,
          note,
          updatedAt: new Date().toISOString(),
        },
      };
      saveCheckInsToStorage(nextMap);
      return nextMap;
    });
  };

  const getEventIcon = (type: EventType) => {
    switch (type) {
      case 'purnima':
        return <FullMoonIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />;
      case 'amavasya':
        return <NoMoonIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />;
      case 'sangrand':
        return <Sun className="w-3 h-3 text-orange-500 shrink-0" />;
      case 'ekadashi':
        return <Flame className="w-3 h-3 text-teal-600 dark:text-teal-300 shrink-0" />;
      case 'jayanti':
        return <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-600 fill-red-600 shrink-0" />;
      case 'nirvan':
        return <Bell className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-600 dark:text-indigo-300 shrink-0" />;
      default:
        return <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />;
    }
  };

  const getEventBg = (type: EventType) => {
    switch (type) {
      case 'jayanti':
        return 'bg-red-500/15 text-red-900 dark:text-red-200 border-red-500/35';
      case 'nirvan':
        return 'bg-indigo-500/15 text-indigo-900 dark:text-indigo-200 border-indigo-500/35';
      case 'purnima':
        return 'bg-amber-500/20 text-amber-950 dark:text-amber-200 border-amber-500/45';
      case 'amavasya':
        return 'bg-slate-500/15 text-slate-900 dark:text-slate-200 border-slate-500/35';
      case 'sangrand':
        return 'bg-orange-500/15 text-orange-950 dark:text-orange-200 border-orange-500/35';
      case 'ekadashi':
        return 'bg-teal-500/15 text-teal-950 dark:text-teal-200 border-teal-500/35';
      default:
        return 'bg-emerald-500/15 text-emerald-950 dark:text-emerald-200 border-emerald-500/35';
    }
  };

  const selectedDateEvents = useMemo(
    () => allEvents.filter((e) => e.date === selectedDateStr),
    [allEvents, selectedDateStr]
  );

  const selectedDateIsPurnima = useMemo(
    () => selectedDateEvents.some((e) => isPurnimaEvent(e)),
    [selectedDateEvents]
  );

  const selectedCheckIn: DailySadhnaCheckIn = checkIns[selectedDateStr] || {
    prabhat: false,
    sandhya: false,
    chaukaSumiran: false,
    note: '',
    updatedAt: '',
  };

  const selectedCompletedCount =
    (selectedCheckIn.prabhat ? 1 : 0) +
    (selectedCheckIn.sandhya ? 1 : 0) +
    (selectedCheckIn.chaukaSumiran ? 1 : 0);

  const monthCheckInSummary = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    let activeDays = 0;
    let totalChecks = 0;
    Object.entries(checkIns).forEach(([k, v]) => {
      if (k.startsWith(prefix) && v) {
        const c = (v.prabhat ? 1 : 0) + (v.sandhya ? 1 : 0) + (v.chaukaSumiran ? 1 : 0);
        if (c > 0) {
          activeDays += 1;
          totalChecks += c;
        }
      }
    });
    return { activeDays, totalChecks };
  }, [checkIns, year, month]);

  const activeMonthPurnima = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    return allEvents.find((e) => e.date.startsWith(prefix) && isPurnimaEvent(e));
  }, [allEvents, year, month]);

  const formattedSelectedDate = useMemo(() => {
    const d = parseDateKey(selectedDateStr);
    const locale = language === 'hi' ? 'hi-IN' : language === 'pb' ? 'pa-IN' : 'en-US';
    return d.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [selectedDateStr, language]);

  const matrixYear = year;
  const monthlyGridData = useMemo(
    () =>
      Array.from({ length: 12 }, (_, monthIdx) => {
        const monthEvents = allEvents.filter((e) => {
          const parts = e.date.split('-');
          const evYear = Number(parts[0]);
          const evMonth = Number(parts[1]) - 1;
          return evYear === matrixYear && evMonth === monthIdx;
        });

        const parvas = monthEvents.filter(
          (e) => e.type === 'jayanti' || e.type === 'nirvan' || e.type === 'festival'
        );

        return {
          monthIdx,
          monthName: monthNames[language][monthIdx],
          sangrand: monthEvents.find((e) => e.type === 'sangrand'),
          purnima: monthEvents.find((e) => isPurnimaEvent(e)),
          amavasya: monthEvents.find((e) => e.type === 'amavasya'),
          ekadashiList: monthEvents.filter((e) => e.type === 'ekadashi'),
          parva: parvas[0],
        };
      }),
    [allEvents, matrixYear, language]
  );

  const formatGridDate = (dateStr?: string) => {
    if (!dateStr) return <span className="opacity-40 text-xs">-</span>;
    const d = parseDateKey(dateStr);
    const day = d.getDate();
    const dayName = d.toLocaleDateString(language === 'hi' ? 'hi-IN' : language === 'pb' ? 'pa-IN' : 'en-US', {
      weekday: 'short',
    });
    return (
 <button
        type="button"
        onClick={() => jumpToDate(dateStr)}
        className="w-full py-1 rounded-lg hover:bg-amber-500/15 transition cursor-pointer flex flex-col items-center leading-tight tabular-nums"
        title={dateStr}
      >
 <span className="text-[11px] sm:text-sm font-black text-amber-950 dark:text-amber-200">{day}</span>
 <span className="text-[9px] sm:text-[10px] opacity-65">{dayName}</span>
 </button>
    );
  };

  const allFestivalsList = useMemo(
    () => [...MAJOR_KABIR_FESTIVALS, ...injectedFestivals],
    [injectedFestivals]
  );

  const baseEventsBackupRef = jantriEvents2026.length;
  void baseEventsBackupRef;

  return (
 <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      className="max-w-6xl mx-auto px-2.5 sm:px-6 py-4 sm:py-6 space-y-5 pb-28 select-none"
    >
      {/* Top Sadhna Panchang Header */}
 <div
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        className="rounded-3xl border-2 shadow-xl p-4 sm:p-6 relative overflow-hidden space-y-4"
      >
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div className="flex items-center gap-3.5 min-w-0">
 <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-amber-500/80 bg-[#FFFDF8] shadow-md shrink-0">
 <img
                src={OFFICIAL_LOGO_URL}
                onError={(e) => {
                  e.currentTarget.src = '/images/saheb_world_logo_main.webp';
                }}
                alt="Saheb World"
                className="w-full h-full object-cover scale-[1.03]"
              />
 </div>

 <div className="space-y-1 min-w-0">
 <div className="flex flex-wrap items-center gap-1.5 text-xs font-serif font-bold text-amber-800 dark:text-amber-300">
 <span>
                  {language === 'pb'
                    ? 'ਸਾਹੇਬ ਜੰਤਰੀ ਤੇ ਸਾਧਨਾ ਪੰਚਾਂਗ'
                    : language === 'en'
                    ? 'Saheb Jantri & Sadhna Panchang'
                    : 'साहेब जंत्री एवं साधना पंचांग'}
 </span>
 <span aria-hidden="true">·</span>
 <span className="tabular-nums">
                  {language === 'pb' ? 'ਸੰਮਤ ੨੦੮੨-੮੩' : language === 'en' ? 'Samvat 2082-83' : 'संवत् २०८२-८३'}
 </span>
 <span aria-hidden="true">·</span>
 <span>
                  {language === 'pb' ? 'ਆਫ਼ਲਾਈਨ' : language === 'en' ? 'Offline' : 'पूर्णतः ऑफ़लाइन'}
 </span>
 </div>

 <h1
                style={{ color: theme.sacredMaroon }}
                className="text-xl sm:text-3xl font-black font-serif tracking-tight leading-tight"
              >
                {language === 'pb'
                  ? 'ਸਾਹੇਬ ਜੰਤਰੀ ਤੇ ਸਾਧਨਾ ਪੰਚਾਂਗ'
                  : language === 'en'
                  ? 'Saheb Jantri & Sadhna Panchang'
                  : 'साहेब जंत्री एवं साधना पंचांग'}
 </h1>

 <p className="text-xs sm:text-sm font-serif" style={{ color: theme.textSecondary }}>
                {language === 'pb'
                  ? 'ਪੂਰਨਮਾਸ਼ੀ, ਮੱਸਿਆ, ਸੰਗਰਾਂਦ, ਏਕਾਦਸ਼ੀ, ਕਬੀਰ ਪੁਰਬ ਅਤੇ ਨਿੱਤ-ਪਾਠ ਸੰਕਲਪ'
                  : language === 'en'
                  ? 'Purnima, Amavasya, Sangrand, Ekadashi, Satguru Kabir Parvs & Daily Nitya-Path Check-In'
                  : 'पूर्णिमा, अमावस्या, संग्रांद, एकादशी, सतगुरु कबीर पर्व एवं दैनिक नित्य-पाठ संकल्प'}
 </p>
 </div>
 </div>

          {/* Direct Quick Link to Slot #1 Section 4 (Poono Mahatmya Path) */}
 <div className="flex flex-col items-stretch sm:items-end gap-1.5 w-full sm:w-auto shrink-0">
 <button
              type="button"
              id="jantri-open-poono-mahatmya-btn"
              onClick={openPoonoMahatmyaPath}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-black font-serif shadow-md transition cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
 <FullMoonIcon className="w-4 h-4 shrink-0" />
 <span>
                {language === 'pb'
                  ? 'ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਖੋਲ੍ਹੋ'
                  : language === 'en'
                  ? 'Open Poono Mahatmya Path'
                  : 'पूनो महात्म्य पाठ खोलें'}
 </span>
 <ArrowRight className="w-4 h-4 shrink-0" />
 </button>
            {activeMonthPurnima && (
 <button
                type="button"
                onClick={() => jumpToDate(activeMonthPurnima.date)}
                className="text-[11px] font-serif font-bold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer text-center sm:text-right tabular-nums"
              >
                🌕 {monthNames[language][month]} {language === 'pb' ? 'ਪੂਰਨਮਾਸ਼ੀ:' : language === 'en' ? 'Purnima:' : 'पूर्णिमा:'}{' '}
                {parseDateKey(activeMonthPurnima.date).getDate()} {monthNames[language][month]}
 </button>
            )}
 </div>
 </div>

        {panchangOpenFeedback && (
 <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/15 text-xs font-bold font-serif text-amber-950 dark:text-amber-200 text-center">
            {panchangOpenFeedback}
 </div>
        )}

        {/* Two Highlighted Major Parv Shortcut Cards (Tappable to jump to date) */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
 <button
            type="button"
            onClick={() => jumpToDate('2026-05-30')}
            style={{
              borderColor: '#F59E0B',
              background: isDarkMode
                ? 'linear-gradient(135deg, rgba(180, 83, 9, 0.22) 0%, rgba(120, 53, 15, 0.16) 100%)'
                : 'linear-gradient(135deg, rgba(254, 243, 199, 0.65) 0%, rgba(255, 251, 235, 0.75) 100%)',
            }}
            className="p-4 rounded-2xl border-2 shadow-xs space-y-1.5 text-left hover:brightness-98 active:scale-[0.99] transition cursor-pointer"
          >
 <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
 <span className="font-black font-serif text-amber-800 dark:text-amber-300">
                🌕 {language === 'pb' ? 'ਪਰਮ ਪ੍ਰਗਟ ਦਿਵਸ' : language === 'en' ? 'Sacred Manifestation' : 'परम प्राकट्य दिवस'}
 </span>
 <span className="font-mono font-bold text-amber-900 dark:text-amber-200 text-xs tabular-nums">
                {language === 'pb'
                  ? '੩੦ ਮਈ ੨੦੨੬ · ਜੇਠ ਪੂਰਨਮਾਸ਼ੀ'
                  : language === 'en'
                  ? '30 May 2026 · Jyeshtha Purnima'
                  : '३० मई २०२६ · ज्येष्ठ पूर्णिमा'}
 </span>
 </div>
 <h3 style={{ color: theme.sacredMaroon }} className="text-base sm:text-lg font-black font-serif">
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਪ੍ਰਗਟ ਦਿਵਸ'
                : language === 'en'
                ? 'Satguru Kabir Saheb Prakatya Divas'
                : 'सतगुरु कबीर साहेब प्राकट्य दिवस'}
 </h3>
 <p className="text-xs font-serif leading-relaxed" style={{ color: theme.textSecondary }}>
              {language === 'pb'
                ? 'ਕਾਸ਼ੀ ਦੇ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਨੀਲੇ ਕੰਵਲ ਉੱਤੇ ਪੂਰਨ ਸਤਪੁਰੁਸ਼ ਦਾ ਅਲੌਕਿਕ ਪ੍ਰਗਟਾਵਾ।'
                : language === 'en'
                ? 'Divine self-manifestation upon the radiant lotus of Lahartara Pond, Kashi.'
                : 'काशी के लहरतारा सरोवर में नीले कमल पुष्प पर पूर्ण सत्यपुरुष का अलौकिक प्राकट्य एवं चौका-आरती पर्व।'}
 </p>
 </button>

 <button
            type="button"
            onClick={() => jumpToDate('2026-02-04')}
            style={{
              borderColor: '#6366F1',
              background: isDarkMode
                ? 'linear-gradient(135deg, rgba(67, 56, 202, 0.22) 0%, rgba(49, 46, 129, 0.16) 100%)'
                : 'linear-gradient(135deg, rgba(238, 242, 255, 0.7) 0%, rgba(245, 243, 255, 0.75) 100%)',
            }}
            className="p-4 rounded-2xl border-2 shadow-xs space-y-1.5 text-left hover:brightness-98 active:scale-[0.99] transition cursor-pointer"
          >
 <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
 <span className="font-black font-serif text-indigo-800 dark:text-indigo-300">
                🪔 {language === 'pb' ? 'ਮਗਹਰ ਨਿਰਵਾਣ ਉਤਸਵ' : language === 'en' ? 'Maghar Nirvana Festival' : 'मगहर निर्वाण पर्व'}
 </span>
 <span className="font-mono font-bold text-indigo-900 dark:text-indigo-200 text-xs tabular-nums">
                {language === 'pb'
                  ? '੪ ਫ਼ਰਵਰੀ ੨੦੨੬ · ਮਾਘ ਸ਼ੁਕਲ'
                  : language === 'en'
                  ? '4 Feb 2026 · Magh Shukla'
                  : '४ फरवरी २०२६ · माघ शुक्ल'}
 </span>
 </div>
 <h3 style={{ color: theme.sacredMaroon }} className="text-base sm:text-lg font-black font-serif">
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਨਿਰਵਾਣ ਦਿਵਸ (ਮਗਹਰ)'
                : language === 'en'
                ? 'Satguru Kabir Saheb Nirvana Day (Maghar)'
                : 'सतगुरु कबीर साहेब निर्वाण दिवस (मगहर)'}
 </h3>
 <p className="text-xs font-serif leading-relaxed" style={{ color: theme.textSecondary }}>
              {language === 'pb'
                ? 'ਮਗਹਰ ਦੀ ਧਰਤੀ ਤੋਂ ਦੇਹ ਦਾ ਸੁਗੰਧਿਤ ਪੁਸ਼ਪਾਂ ਵਿੱਚ ਰੂਪਾਂਤਰਣ ਅਤੇ ਅਮਰਲੋਕ ਮਹਾਪ੍ਰਯਾਣ।'
                : language === 'en'
                ? 'Ascension from Maghar to Amar Lok, leaving fragrant flowers beneath the sacred sheet.'
                : 'मगहर की पावन धरा से देह का सुगंधित पुष्पों में रूपांतरण एवं अमरलोक महाप्रयाण।'}
 </p>
 </button>
 </div>

        {/* Interactive Panchang Filter Controls */}
 <div className="pt-1 flex flex-wrap items-center gap-1.5 sm:gap-2">
 <span className="text-xs font-bold mr-1 flex items-center gap-1" style={{ color: theme.textSecondary }}>
 <Filter className="w-3.5 h-3.5" />
 <span>{language === 'pb' ? 'ਫਿਲਟਰ:' : language === 'en' ? 'Filter:' : 'फ़िल्टर:'}</span>
 </span>
          {[
            {
              id: 'all' as JantriFilter,
              label: language === 'pb' ? 'ਸਾਰੇ ਦਿਨ' : language === 'en' ? 'All Dates' : 'सभी तिथियाँ',
            },
            {
              id: 'purnima' as JantriFilter,
              label:
                language === 'pb'
                  ? '🌕 ਪੂਰਨਮਾਸ਼ੀ / ਪੂਨੋ'
                  : language === 'en'
                  ? '🌕 Purnima / Poono'
                  : '🌕 पूर्णिमा / पूनो',
            },
            {
              id: 'amavasya' as JantriFilter,
              label: language === 'pb' ? '🌑 ਮੱਸਿਆ' : language === 'en' ? '🌑 Amavasya' : '🌑 अमावस्या',
            },
            {
              id: 'sangrand' as JantriFilter,
              label: language === 'pb' ? '☀️ ਸੰਗਰਾਂਦ' : language === 'en' ? '☀️ Sangrand' : '☀️ संग्रांद',
            },
            {
              id: 'ekadashi' as JantriFilter,
              label: language === 'pb' ? '🪔 ਏਕਾਦਸ਼ੀ' : language === 'en' ? '🪔 Ekadashi' : '🪔 एकादशी',
            },
            {
              id: 'kabir-parva' as JantriFilter,
              label:
                language === 'pb'
                  ? '⭐ ਕਬੀਰ ਤੇ ਸੰਤ ਪੁਰਬ'
                  : language === 'en'
                  ? '⭐ Kabir & Sant Parvs'
                  : '⭐ कबीर एवं संत पर्व',
            },
          ].map((chip) => (
 <button
              key={chip.id}
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveFilter(chip.id);
              }}
              style={{
                backgroundColor: activeFilter === chip.id ? theme.buttonPrimaryBg : theme.bgSecondary,
                color: activeFilter === chip.id ? theme.buttonPrimaryText : theme.textPrimary,
                borderColor: activeFilter === chip.id ? theme.buttonPrimaryBg : theme.cardBorder,
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold font-serif transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              {chip.label}
 </button>
          ))}
 </div>
 </div>

      {/* Main Interactive Monthly Calendar Grid */}
 <div
        className="rounded-3xl shadow-xl overflow-hidden border-2 backdrop-blur-md"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        {/* Month Navigation Header */}
 <div
          className="p-3.5 sm:p-5 border-b flex flex-wrap items-center justify-between gap-2.5"
          style={{ borderColor: theme.cardBorder, backgroundColor: theme.stepActiveBg }}
        >
 <div className="flex items-center gap-2 sm:gap-3">
 <button
              type="button"
              onClick={prevMonth}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 transition cursor-pointer flex items-center justify-center"
              title={language === 'pb' ? 'ਪਿਛਲਾ ਮਹੀਨਾ' : language === 'en' ? 'Previous Month' : 'पिछला माह'}
              aria-label="Previous Month"
            >
 <ChevronLeft className="w-5 h-5" style={{ color: theme.sacredMaroon }} />
 </button>
 <h2
              className="text-lg sm:text-2xl font-black font-serif tabular-nums"
              style={{ color: theme.sacredMaroon }}
            >
              {monthNames[language][month]} {year}
 </h2>
 <select
              aria-label="Select Year"
              value={year}
              onChange={(e) => {
                const nextY = Number(e.target.value);
                if (!Number.isFinite(nextY)) return;
                sacredHaptics.lightTap();
                setCurrentDate(new Date(nextY, month, 1));
              }}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.accentGold,
                color: theme.sacredMaroon,
              }}
              className="h-9 px-2 rounded-xl border text-xs sm:text-sm font-serif font-bold tabular-nums cursor-pointer"
            >
              {JANTRI_SUPPORTED_YEARS.map((yOpt) => (
                <option key={yOpt} value={yOpt}>
                  {yOpt}
                </option>
              ))}
 </select>
 <button
              type="button"
              onClick={nextMonth}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 transition cursor-pointer flex items-center justify-center"
              title={language === 'pb' ? 'ਅਗਲਾ ਮਹੀਨਾ' : language === 'en' ? 'Next Month' : 'अगला माह'}
              aria-label="Next Month"
            >
 <ChevronRight className="w-5 h-5" style={{ color: theme.sacredMaroon }} />
 </button>
 </div>

 <div className="flex flex-wrap items-center gap-2">
 <button
              type="button"
              onClick={() => jumpToDate(todayStr, false)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold font-serif bg-emerald-600/15 border-emerald-600/35 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-600 hover:text-white transition cursor-pointer flex items-center gap-1.5"
            >
 <RotateCcw className="w-3.5 h-3.5" />
 <span>{language === 'pb' ? 'ਅੱਜ' : language === 'en' ? 'Today' : 'आज'}</span>
 </button>

 <button
              type="button"
              onClick={() => jumpToDate('2026-05-30', false)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold font-serif bg-amber-500/15 border-amber-500/35 text-amber-900 dark:text-amber-200 hover:bg-amber-600 hover:text-white transition cursor-pointer"
            >
              {language === 'pb'
                ? 'ਪ੍ਰਗਟ ਦਿਵਸ · ਮਈ'
                : language === 'en'
                ? 'Prakatya · May'
                : 'प्रकट दिवस · मई'}
 </button>

 <button
              type="button"
              onClick={() => jumpToDate('2026-02-04', false)}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold font-serif bg-indigo-500/15 border-indigo-500/35 text-indigo-900 dark:text-indigo-200 hover:bg-indigo-600 hover:text-white transition cursor-pointer"
            >
              {language === 'pb'
                ? 'ਨਿਰਵਾਣ · ਫ਼ਰਵਰੀ'
                : language === 'en'
                ? 'Nirvana · Feb'
                : 'निर्वाण · फरवरी'}
 </button>
 </div>
 </div>

        {/* Days of Week Header */}
 <div className="grid grid-cols-7 bg-black/5 dark:bg-white/5 border-b" style={{ borderColor: theme.cardBorder }}>
          {dayLabels[language].map((label, i) => (
 <div key={i} className="py-2.5 text-center text-[11px] font-black uppercase tracking-wider opacity-75">
              {label}
 </div>
          ))}
 </div>

        {/* Interactive Days Grid */}
 <div className="grid grid-cols-7">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
 <div
              key={`pad-${i}`}
              className="min-h-[68px] sm:min-h-[108px] border-r border-b opacity-25 bg-black/[0.02]"
              style={{ borderColor: theme.cardBorder }}
            />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const rawEvents = getRawEventsForDateStr(dateStr);
            const events = getEventsForDay(day);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDateStr;
            const dayHasPurnima = rawEvents.some((e) => isPurnimaEvent(e));
            const dayCheck = checkIns[dateStr];
            const daySadhnaDone = Boolean(
              dayCheck && (dayCheck.prabhat || dayCheck.sandhya || dayCheck.chaukaSumiran)
            );

            return (
 <button
                key={day}
                type="button"
                onClick={() => jumpToDate(dateStr)}
                aria-pressed={isSelected}
                aria-label={`${day} ${monthNames[language][month]} ${year}`}
                style={{ borderColor: theme.cardBorder }}
                className={`min-h-[68px] sm:min-h-[108px] border-r border-b relative p-1 sm:p-1.5 text-left transition-colors flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 ring-2 ring-inset ring-amber-600'
                    : dayHasPurnima
                    ? 'bg-amber-400/12 hover:bg-amber-400/20'
                    : isToday
                    ? 'bg-amber-500/10 hover:bg-amber-500/15'
                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
 <div className="flex items-center justify-between gap-0.5 w-full">
 <span
                    className={`text-[11px] sm:text-xs font-black px-1.5 py-0.5 rounded-md tabular-nums ${
                      isToday
                        ? 'bg-[#8B2500] text-white shadow-xs'
                        : isSelected
                        ? 'bg-amber-600 text-white'
                        : 'opacity-80'
                    }`}
                  >
                    {day}
 </span>

 <div className="flex items-center gap-0.5 shrink-0">
                    {dayHasPurnima && (
 <span
                        title={
                          language === 'pb'
                            ? 'ਪੂਰਨਮਾਸ਼ੀ (ਪੂਨੋ ਮਹਾਤਮਯ)'
                            : language === 'en'
                            ? 'Purnima (Full Moon)'
                            : 'पूर्णिमा (पूनो महात्म्य)'
                        }
                        className="inline-flex items-center justify-center rounded-full bg-amber-400/30 border border-amber-500/60 p-0.5"
                      >
 <FullMoonIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
 </span>
                    )}
                    {daySadhnaDone && (
 <span
                        title={
                          language === 'pb'
                            ? 'ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਦਰਜ'
                            : language === 'en'
                            ? 'Sadhna logged'
                            : 'नित्य साधना पूर्ण'
                        }
                        className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center"
                      >
 <Check className="w-2.5 h-2.5 stroke-[3]" />
 </span>
                    )}
 </div>
 </div>

 <div className="mt-1 space-y-1 overflow-hidden w-full">
                  {events.slice(0, 2).map((e, idx) => (
 <div
                      key={idx}
                      className={`text-[8.5px] sm:text-[10px] px-1 py-0.5 rounded-md border leading-tight flex items-center gap-1 font-serif font-bold ${getEventBg(
                        e.type
                      )}`}
                    >
 <span className="flex-shrink-0">{getEventIcon(e.type)}</span>
 <span className="truncate">{e.title[language]}</span>
 </div>
                  ))}
                  {events.length > 2 && (
 <span className="block text-[8px] sm:text-[9px] font-bold opacity-75 px-1">
                      +{events.length - 2}
 </span>
                  )}
 </div>
 </button>
            );
          })}
 </div>
 </div>

      {/* Selected Date Detail Card + Offline Daily Sadhna Sankalp & Nitya-Path Check-In */}
 <div
        ref={detailCardRef}
        id="jantri-selected-date-detail"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        className="rounded-3xl border-2 shadow-xl p-4 sm:p-6 space-y-5"
      >
 <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3.5" style={{ borderColor: theme.cardBorder }}>
 <div className="space-y-1 min-w-0">
 <div className="flex flex-wrap items-center gap-2 text-xs font-serif font-bold text-amber-800 dark:text-amber-300">
 <span>
                {language === 'pb'
                  ? 'ਚੁਣੀ ਗਈ ਤਿਥੀ ਤੇ ਸਾਧਨਾ ਸੰਕਲਪ'
                  : language === 'en'
                  ? 'Selected Date · Panchang & Sadhna Check-In'
                  : 'चयनित तिथि · पंचांग विवरण एवं साधना संकल्प'}
 </span>
              {selectedDateStr === todayStr && (
 <>
 <span aria-hidden="true">·</span>
 <span className="text-emerald-700 dark:text-emerald-300">
                    {language === 'pb' ? 'ਅੱਜ ਦਾ ਦਿਨ' : language === 'en' ? 'Today' : 'आज का दिन'}
 </span>
 </>
              )}
 </div>
 <h3
              style={{ color: theme.sacredMaroon }}
              className="text-lg sm:text-2xl font-black font-serif leading-snug"
            >
              {formattedSelectedDate}
 </h3>
 </div>

 <div className="text-right text-xs font-serif shrink-0 tabular-nums" style={{ color: theme.textSecondary }}>
 <div className="font-black" style={{ color: theme.sacredMaroon }}>
              {selectedCompletedCount} / 3{' '}
              {language === 'pb' ? 'ਸੰਕਲਪ ਪੂਰੇ' : language === 'en' ? 'Completed' : 'संकल्प पूर्ण'}
 </div>
 <div className="opacity-80">
              {language === 'pb'
                ? `${monthNames[language][month]} ਸਾਧਨਾ ਦਿਨ: ${monthCheckInSummary.activeDays}`
                : language === 'en'
                ? `${monthNames[language][month]} active days: ${monthCheckInSummary.activeDays}`
                : `${monthNames[language][month]} साधना दिवस: ${monthCheckInSummary.activeDays}`}
 </div>
 </div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Left Column: Tithi / Parv Spiritual Significance */}
 <div
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            className="p-4 sm:p-5 rounded-2xl border space-y-3.5 flex flex-col justify-between"
          >
 <div className="space-y-3">
 <div className="flex items-center justify-between gap-2">
 <h4 className="text-sm sm:text-base font-black font-serif flex items-center gap-2" style={{ color: theme.sacredMaroon }}>
 <CalendarDays className="w-4 h-4 text-amber-600 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਤਿਥੀ, ਪੁਰਬ ਅਤੇ ਮਹੱਤਵ'
                      : language === 'en'
                      ? 'Panchang Tithi & Spiritual Significance'
                      : 'पावन तिथि, पर्व एवं आध्यात्मिक महत्व'}
 </span>
 </h4>
 </div>

              {selectedDateEvents.length > 0 ? (
 <div className="space-y-3">
                  {selectedDateEvents.map((ev, idx) => (
 <div
                      key={idx}
                      className={`p-3.5 rounded-xl border space-y-1.5 ${getEventBg(ev.type)}`}
                    >
 <div className="flex items-center gap-2 font-serif font-black text-sm">
                        {getEventIcon(ev.type)}
 <span>{ev.title[language]}</span>
 </div>
                      {ev.description && (
 <p className="text-xs sm:text-sm font-serif leading-relaxed opacity-90">
                          {ev.description[language]}
 </p>
                      )}
 </div>
                  ))}
 </div>
              ) : (
 <div className="p-3.5 rounded-xl border border-amber-500/25 bg-amber-500/5 space-y-1.5">
 <div className="font-serif font-black text-sm" style={{ color: theme.sacredMaroon }}>
                    {language === 'pb'
                      ? 'ਨਿੱਤ ਸਵਾਧਿਆਏ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦਿਵਸ'
                      : language === 'en'
                      ? 'Daily Nitya Swadhyay & Satyanaam Simran Day'
                      : 'नित्य स्वाध्याय एवं सत्यनाम सुमिरन दिवस'}
 </div>
 <p className="text-xs sm:text-sm font-serif leading-relaxed" style={{ color: theme.textSecondary }}>
                    {language === 'pb'
                      ? 'ਅੱਜ ਦੇ ਦਿਨ ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ ਪਾਠ, ਇੱਕ ਸਾਖੀ ਦਾ ਮਨਨ ਅਤੇ ਸਾਤਵਿਕ ਆਚਰਣ ਦਾ ਸੰਕਲਪ ਨਿਭਾਓ।'
                      : language === 'en'
                      ? 'Maintain steady morning and evening Nitnem Path, reflect on one sacred Sakhi, and practice Satvik conduct.'
                      : 'प्रातः-संध्या नितनेम पाठ, सतगुरु कबीर साहेब की एक साखी का मनन तथा सात्विक आचरण का नित्य अभ्यास करें।'}
 </p>
 </div>
              )}
 </div>

            {selectedDateIsPurnima && (
 <div className="p-3.5 rounded-xl border-2 border-amber-500/60 bg-amber-500/15 space-y-2.5">
 <div className="flex items-center gap-2 text-xs sm:text-sm font-black font-serif text-amber-950 dark:text-amber-200">
 <FullMoonIcon className="w-5 h-5 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਅੱਜ ਪਵਿੱਤਰ ਪੂਰਨਮਾਸ਼ੀ (ਪੂਨੋ) ਹੈ — ਵਿਸ਼ੇਸ਼ ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਕਰੋ।'
                      : language === 'en'
                      ? 'Sacred Full Moon (Purnima) — Open Slot #1 Section 4 for Poono Mahatmya Path.'
                      : 'पावन पूर्णिमा (पूनो) दिवस — नितनेम गुटका साहेब खण्ड ४ से पूनो महात्म्य पाठ करें।'}
 </span>
 </div>
 <button
                  type="button"
                  onClick={openPoonoMahatmyaPath}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-black font-serif transition cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                >
 <BookOpen className="w-4 h-4 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਖੋਲ੍ਹੋ'
                      : language === 'en'
                      ? 'Open Poono Mahatmya Path'
                      : 'पूनो महात्म्य पाठ खोलें'}
 </span>
 </button>
 </div>
            )}
 </div>

          {/* Right Column: Offline Nitya-Path & Daily Sadhna Check-In */}
 <div
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
            className="p-4 sm:p-5 rounded-2xl border space-y-3.5"
          >
 <div className="flex items-center justify-between gap-2">
 <h4 className="text-sm sm:text-base font-black font-serif flex items-center gap-2" style={{ color: theme.sacredMaroon }}>
 <Check className="w-4 h-4 text-emerald-600 shrink-0" />
 <span>
                  {language === 'pb'
                    ? 'ਦੈਨਿਕ ਸਾਧਨਾ ਸੰਕਲਪ ਤੇ ਨਿੱਤ-ਪਾਠ'
                    : language === 'en'
                    ? 'Daily Sadhna Sankalp & Nitya-Path'
                    : 'दैनिक साधना संकल्प एवं नित्य-पाठ चेक-इन'}
 </span>
 </h4>
 <span className="text-[11px] font-serif font-bold opacity-75" style={{ color: theme.textSecondary }}>
                {language === 'pb' ? 'ਆਫ਼ਲਾਈਨ ਸੁਰੱਖਿਅਤ' : language === 'en' ? 'Saved Offline' : 'ऑफ़लाइन सहेजा गया'}
 </span>
 </div>

 <div className="space-y-2.5">
              {[
                {
                  key: 'prabhat' as const,
                  title:
                    language === 'pb'
                      ? 'ਪ੍ਰਭਾਤ ਪਾਠ (Prabhat Path)'
                      : language === 'en'
                      ? 'Prabhat Path (Morning Nitnem)'
                      : 'प्रातः पाठ (Prabhat Path)',
                  sub:
                    language === 'pb'
                      ? 'ਸਵੇਰ ਦਾ ਨਿਤਨੇਮ ਪਾਠ, ਬੰਦਗੀ ਤੇ ਸਿਮਰਨ'
                      : language === 'en'
                      ? 'Morning Nitnem recital & Guru Vandana'
                      : 'प्रातःकालीन नितनेम पाठ एवं सतगुरु वंदना',
                  checked: selectedCheckIn.prabhat,
                },
                {
                  key: 'sandhya' as const,
                  title:
                    language === 'pb'
                      ? 'ਸੰਧਿਆ ਪਾਠ (Sandhya Path)'
                      : language === 'en'
                      ? 'Sandhya Path (Evening Nitnem)'
                      : 'संध्या पाठ (Sandhya Path)',
                  sub:
                    language === 'pb'
                      ? 'ਸ਼ਾਮ ਦੀ ਆਰਤੀ, ਮੂਲ ਸੰਧਿਆ ਪਾਠ ਤੇ ਸ਼ੁਕਰਾਨਾ'
                      : language === 'en'
                      ? 'Evening Sandhya Path, Aarti & gratitude'
                      : 'मूल संध्या पाठ, सांध्या आरती एवं कृतज्ञता',
                  checked: selectedCheckIn.sandhya,
                },
                {
                  key: 'chaukaSumiran' as const,
                  title:
                    language === 'pb'
                      ? 'ਚੌਕਾ / ਵਿਸ਼ੇਸ਼ ਸਿਮਰਨ ਸੰਕਲਪ'
                      : language === 'en'
                      ? 'Chauka / Special Simran Sankalp'
                      : 'चौका / विशेष सुमिरन संकल्प',
                  sub:
                    language === 'pb'
                      ? 'ਸਤਯਨਾਮ ਜਾਪ, ਸਾਤਵਿਕ ਪ੍ਰਸਾਦ ਤੇ ਸੇਵਾ ਸੰਕਲਪ'
                      : language === 'en'
                      ? 'Satyanaam Simran, Chauka-Aarti or mindful vow'
                      : 'सत्यनाम अखंड सुमिरन, चौका आरती या सात्विक नियम',
                  checked: selectedCheckIn.chaukaSumiran,
                },
              ].map((item) => (
 <button
                  key={item.key}
                  type="button"
                  role="checkbox"
                  aria-checked={item.checked}
                  onClick={() => toggleCheckInField(item.key)}
                  style={{
                    borderColor: item.checked ? '#059669' : theme.cardBorder,
                    backgroundColor: item.checked
                      ? isDarkMode
                        ? 'rgba(5, 150, 105, 0.2)'
                        : 'rgba(236, 253, 245, 0.9)'
                      : theme.cardBg,
                  }}
                  className="w-full min-h-[54px] p-3 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer hover:brightness-98"
                >
 <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                      item.checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-amber-600/50 bg-transparent'
                    }`}
                  >
                    {item.checked && <Check className="w-4 h-4 stroke-[3]" />}
 </span>
 <div className="min-w-0 flex-1">
 <div
                      className="text-xs sm:text-sm font-black font-serif leading-snug"
                      style={{ color: item.checked ? (isDarkMode ? '#A7F3D0' : '#065F46') : theme.textPrimary }}
                    >
                      {item.title}
 </div>
 <div className="text-[11px] font-serif opacity-80 leading-snug" style={{ color: theme.textSecondary }}>
                      {item.sub}
 </div>
 </div>
 </button>
              ))}
 </div>

 <div className="pt-1 space-y-1.5">
 <label
                htmlFor="jantri-sankalp-note"
                className="block text-[11px] font-bold font-serif"
                style={{ color: theme.textSecondary }}
              >
                {language === 'pb'
                  ? 'ਇਸ ਦਿਨ ਦਾ ਸੰਖੇਪ ਸੰਕਲਪ / ਭਾਵ (ਵਿਕਲਪਿਕ):'
                  : language === 'en'
                  ? 'Daily Sadhna Note / Sankalp (optional):'
                  : 'आज का संक्षिप्त साधना संकल्प / भाव (वैकल्पिक):'}
 </label>
 <input
                id="jantri-sankalp-note"
                type="text"
                value={selectedCheckIn.note || ''}
                onChange={(e) => updateCheckInNote(e.target.value)}
                placeholder={
                  language === 'pb'
                    ? 'ਜਿਵੇਂ: ਅੱਜ ਸਾਰਾ ਦਿਨ ਸੱਤ ਬਚਨ ਤੇ ਨਿਮਰਤਾ ਦਾ ਅਭਿਆਸ...'
                    : language === 'en'
                    ? 'e.g., Practice calm speech, Satyanaam Simran, and gratitude...'
                    : 'जैसे: आज सत्य वचन, क्रोध त्याग व सत्यनाम सुमिरन का संकल्प...'
                }
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                  color: theme.textPrimary,
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-serif outline-none focus:ring-2 focus:ring-amber-500"
              />
 </div>
 </div>
 </div>
 </div>

      {/* Annual Matrix Table (Clicking any date jumps to it cleanly) */}
 <div
        className="rounded-3xl shadow-xl overflow-hidden border-2 backdrop-blur-md"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
 <div className="p-4 sm:p-5 border-b" style={{ borderColor: theme.cardBorder, backgroundColor: theme.stepActiveBg }}>
 <h3 className="text-center text-base sm:text-lg font-black font-serif tabular-nums" style={{ color: theme.sacredMaroon }}>
            {language === 'pb'
              ? `ਸਾਹੇਬ ਸਾਲਾਨਾ ਜੰਤਰੀ ${matrixYear}`
              : language === 'en'
              ? `Annual Saheb Jantri ${matrixYear}`
              : `साहेब वार्षिक जंत्री ${matrixYear}`}
 </h3>
 <p className="text-center text-xs opacity-75 italic font-serif mt-0.5">
            {language === 'pb'
              ? 'ਸੰਗਰਾਂਦ, ਪੂਰਨਮਾਸ਼ੀ, ਮੱਸਿਆ, ਏਕਾਦਸ਼ੀ ਅਤੇ ਪ੍ਰਮੁੱਖ ਕਬੀਰ ਪੁਰਬਾਂ ਦੀ ਸਾਲਾਨਾ ਸਾਰਣੀ (ਤਿਥੀ ਤੇ ਕਲਿੱਕ ਕਰੋ)'
              : language === 'en'
              ? 'Annual Matrix of Sangrand, Purnima, Amavasya, Ekadashi & Major Kabir Festivals (tap any date)'
              : 'संग्रांद, पूर्णिमा, अमावस्या, एकादशी एवं प्रमुख कबीर पर्वों की वार्षिक सारणी (तिथि पर टैप करें)'}
 </p>
 </div>

 <div className="w-full overflow-x-auto">
 <table className="w-full min-w-[540px] table-fixed text-center border-collapse" style={{ fontSize: '12px' }}>
 <colgroup>
 <col className="w-[15%]" />
 <col className="w-[12%]" />
 <col className="w-[12%]" />
 <col className="w-[12%]" />
 <col className="w-[16%]" />
 <col className="w-[33%]" />
 </colgroup>
 <thead>
 <tr
                className="bg-black/5 dark:bg-white/5 text-[10px] sm:text-xs font-black border-b"
                style={{ borderColor: theme.cardBorder }}
              >
 <th className="px-1.5 py-2.5 border-r" style={{ borderColor: theme.cardBorder }}>
                  {language === 'hi' ? 'माह' : language === 'pb' ? 'ਮਹੀਨਾ' : 'Month'}
 </th>
 <th className="px-1.5 py-2.5 border-r text-orange-700 dark:text-orange-300" style={{ borderColor: theme.cardBorder }}>
                  {t.sangrandLabel}
 </th>
 <th className="px-1.5 py-2.5 border-r text-amber-700 dark:text-amber-300" style={{ borderColor: theme.cardBorder }}>
                  {t.purnimaLabel}
 </th>
 <th className="px-1.5 py-2.5 border-r text-slate-700 dark:text-slate-300" style={{ borderColor: theme.cardBorder }}>
                  {t.amavasyaLabel}
 </th>
 <th className="px-1.5 py-2.5 border-r text-teal-700 dark:text-teal-300" style={{ borderColor: theme.cardBorder }}>
                  {language === 'pb' ? 'ਏਕਾਦਸ਼ੀ' : language === 'en' ? 'Ekadashi' : 'एकादशी'}
 </th>
 <th className="px-1.5 py-2.5 text-red-700 dark:text-red-300" style={{ borderColor: theme.cardBorder }}>
                  {language === 'pb' ? 'ਵਿਸ਼ੇਸ਼ ਪੁਰਬ' : language === 'en' ? 'Special Parva' : 'विशेष पर्व'}
 </th>
 </tr>
 </thead>
 <tbody>
              {monthlyGridData.map((row, idx) => (
 <tr key={idx} className="border-b last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ borderColor: theme.cardBorder }}>
 <td
                    className="px-1.5 py-2 border-r font-black text-[11px] sm:text-xs break-words"
                    style={{ borderColor: theme.cardBorder }}
                  >
 <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setCurrentDate(new Date(matrixYear, row.monthIdx, 1));
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      {row.monthName}
 </button>
 </td>
 <td className="px-1 py-1.5 border-r" style={{ borderColor: theme.cardBorder }}>
                    {formatGridDate(row.sangrand?.date)}
 </td>
 <td className="px-1 py-1.5 border-r bg-amber-500/5" style={{ borderColor: theme.cardBorder }}>
                    {formatGridDate(row.purnima?.date)}
 </td>
 <td className="px-1 py-1.5 border-r" style={{ borderColor: theme.cardBorder }}>
                    {formatGridDate(row.amavasya?.date)}
 </td>
 <td className="px-1 py-1.5 border-r tabular-nums" style={{ borderColor: theme.cardBorder }}>
                    {row.ekadashiList.length > 0 ? (
 <div className="flex items-center justify-center gap-1 flex-wrap">
                        {row.ekadashiList.map((ek) => (
 <button
                            key={ek.date}
                            type="button"
                            onClick={() => jumpToDate(ek.date)}
                            className="px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-900 dark:text-teal-200 text-[10px] font-bold hover:bg-teal-500/30 cursor-pointer"
                          >
                            {parseDateKey(ek.date).getDate()}
 </button>
                        ))}
 </div>
                    ) : (
 <span className="opacity-40 text-xs">-</span>
                    )}
 </td>
 <td className="px-1.5 py-1.5 font-serif text-[10px] sm:text-xs font-bold" style={{ borderColor: theme.cardBorder }}>
                    {row.parva ? (
 <button
                        type="button"
                        onClick={() => jumpToDate(row.parva!.date)}
                        className="inline-block w-full px-2 py-1 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-900 dark:text-red-200 border border-red-500/30 whitespace-normal break-words leading-snug cursor-pointer"
                      >
                        ⭐ {row.parva.title[language]}
 </button>
                    ) : (
 <span className="opacity-40">-</span>
                    )}
 </td>
 </tr>
              ))}
 </tbody>
 </table>
 </div>
 </div>

      {/* Major Satguru Kabir & Sant Parampara Directory */}
 <div
        className="rounded-3xl shadow-xl overflow-hidden border-2 backdrop-blur-md p-4 sm:p-6 space-y-4"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
 <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
 <div className="flex items-center gap-2">
 <CalendarDays className="w-5 h-5 text-amber-600 shrink-0" />
 <h3 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਤੇ ਸੰਤ ਪਰੰਪਰਾ ਪੁਰਬ ਸੂਚੀ'
                : language === 'en'
                ? 'Satguru Kabir & Sant Parampara Parvs'
                : 'सतगुरु कबीर एवं संत परंपरा पर्व सूची'}
 </h3>
 </div>
 <span className="text-xs font-bold font-serif opacity-80" style={{ color: theme.textSecondary }}>
            {language === 'pb' ? 'ਸਾਲਾਨਾ ਸਾਤਵਿਕ ਮਰਯਾਦਾ' : language === 'en' ? 'Annual Sacred Observances' : 'वार्षिक सात्विक मर्यादा'}
 </span>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {allFestivalsList.map((item) => {
            const badgeTone =
              item.accent === 'indigo'
                ? 'text-indigo-700 dark:text-indigo-300'
                : item.accent === 'emerald'
                ? 'text-emerald-700 dark:text-emerald-300'
                : item.accent === 'rose'
                ? 'text-rose-700 dark:text-rose-300'
                : 'text-amber-700 dark:text-amber-300';

            const content = (
 <>
 <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
 <span className={`font-black font-serif ${badgeTone}`}>
                    {item.badge[language]}
 </span>
 <span className="font-mono font-bold opacity-80 tabular-nums" style={{ color: theme.textSecondary }}>
                    {item.dateLabel[language]}
 </span>
 </div>
 <h4 className="text-sm sm:text-base font-black font-serif flex items-center gap-1.5" style={{ color: theme.sacredMaroon }}>
 <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
 <span>{item.title[language]}</span>
 </h4>
 <p className="text-xs leading-relaxed font-serif" style={{ color: theme.textSecondary }}>
                  {item.significance[language]}
 </p>
 </>
            );

            return item.date ? (
 <button
                key={item.id}
                type="button"
                onClick={() => jumpToDate(item.date!)}
                className="p-4 rounded-2xl border space-y-2 shadow-2xs text-left hover:border-amber-500/70 transition-colors cursor-pointer"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
                {content}
 </button>
            ) : (
 <div
                key={item.id}
                className="p-4 rounded-2xl border space-y-2 shadow-2xs"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
                {content}
 </div>
            );
          })}
 </div>
 </div>
 </motion.div>
  );
};
