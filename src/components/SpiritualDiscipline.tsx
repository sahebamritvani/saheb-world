import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  Flame, 
  Trophy, 
  Calendar as CalendarIcon, 
  Sparkles, 
  Heart, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight,
  RotateCcw,
  Sun,
  Award,
  Scroll,
  Info,
  ArrowLeft,
  X
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

interface SpiritualDisciplineProps {
  language: Language;
  onClose?: () => void;
  onOpenBlessing?: (title?: string, msg?: string) => void;
  onSelectLanguage?: (lang: Language) => void;
}

interface DisciplineItem {
  id: string;
  title: {
    pb: string;
    hi: string;
    en: string;
  };
  subtitle: {
    pb: string;
    hi: string;
    en: string;
  };
  category: 'core' | 'daily' | 'mind';
  sakhiRef?: {
    text: {
      pb: string;
      hi: string;
      en: string;
    };
    source: {
      pb: string;
      hi: string;
      en: string;
    };
  };
}

const DISCIPLINE_ITEMS: DisciplineItem[] = [
  {
    id: 'niyam-satya',
    title: {
      pb: '੧. ਸਤਿ (Truthfulness)',
      hi: '१. सत्य (Truthfulness)',
      en: '1. Truthfulness (Satya)'
    },
    subtitle: {
      pb: 'ਮਨ, ਬੋਲ ਅਤੇ ਕਰਮ ਵਿੱਚ ਪੂਰਨ ਸੱਚਾਈ ਤੇ ਇਮਾਨਦਾਰੀ ਰੱਖਣਾ।',
      hi: 'मन, वचन और कर्म में पूर्ण सत्यता एवं ईमानदारी।',
      en: 'Complete truthfulness and honesty in mind, speech, and deed.'
    },
    category: 'core',
    sakhiRef: {
      text: {
        pb: 'ਸਾਂਚ ਬਰਾਬਰ ਤਪ ਨਹੀਂ, ਝੂਠ ਬਰਾਬਰ ਪਾਪ ।\nਜਾਕੇ ਹਿਰਦੈ ਸਾਂਚ ਹੈ, ਤਾਕੇ ਹਿਰਦੈ ਆਪ ॥',
        hi: 'सांच बराबर तप नहीं, झूठ बराबर पाप ।\nजाके हिरदै सांच है, ताके हिरदै आप ॥',
        en: 'No penance equals truth, no sin equals falsehood.\nIn whose heart truth resides, the Divine Himself abides.'
      },
      source: {
        hi: 'साखी संग्रह · सांच को अंग',
        pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਸਾਂਚ ਕੋ ਅੰਗ',
        en: 'Sakhi Sangrah · Sanch Ko Ang'
      }
    }
  },
  {
    id: 'niyam-daya',
    title: {
      pb: '੨. ਦਇਆ (Compassion & Ahimsa)',
      hi: '२. दया (Compassion & Ahimsa)',
      en: '2. Compassion & Ahimsa (Daya)'
    },
    subtitle: {
      pb: 'ਸਮੂਹ ਜੀਵਾਂ ਪ੍ਰਤੀ ਕਰੁਣਾ ਅਤੇ ਸਾਤਵਿਕ ਅਹਿੰਸਾ ਦਾ ਪਾਲਣ ਕਰਨਾ।',
      hi: 'समस्त जीवों के प्रति करुणा और सात्विक अहिंसा।',
      en: 'Kindness toward all living beings and pure non-violence.'
    },
    category: 'core',
    sakhiRef: {
      text: {
        pb: 'ਦਯਾ ਕੌਨ ਪਰ ਕੀਜੀਏ, ਕਾ ਪਰ ਕੀਜੈ ਘਾਤ ।\nਸਭ ਘਟ ਮੇਂ ਸਾਂਈਂ ਬਸੈ, ਕਛੁ ਨਹਿਂ ਦੂਜੀ ਬਾਤ ॥',
        hi: 'दया कौन पर कीजिए, का पर कीजै घात ।\nसब घट में सांईं बसै, कछु नहिं दूजी बात ॥',
        en: 'Upon whom shall mercy be shown, whom should one harm?\nIn every vessel dwells the Lord, speak no other word.'
      },
      source: {
        hi: 'साखी संग्रह · दया को अंग',
        pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਦਇਆ ਕੋ ਅੰਗ',
        en: 'Sakhi Sangrah · Daya Ko Ang'
      }
    }
  },
  {
    id: 'niyam-sumiran',
    title: {
      pb: '੩. ਸਿਮਰਨ (Satyanaam Remembrance)',
      hi: '३. सुमिरन (Satyanaam Remembrance)',
      en: '3. Satyanaam Remembrance (Sumiran)'
    },
    subtitle: {
      pb: 'ਸਵੇਰੇ-ਸ਼ਾਮ ਅਤੇ ਹਰ ਸੁਆਸ ਵਿੱਚ ਇੱਕ ‘ਸਤਯਨਾਮ’ ਦਾ ਜਪ ਤੇ ਸਿਮਰਨ।',
      hi: 'प्रातः-सायं और श्वासों में एक ‘सत्यनाम’ का जप।',
      en: 'Remembrance of the one sacred ‘Satyanaam’ morning, evening, and in every breath.'
    },
    category: 'core',
    sakhiRef: {
      text: {
        pb: 'ਸੁਮਿਰਨ ਕੀ ਸੁਧਿ ਯੌਂ ਕਰੋ, ਜੈਸੇ ਨਾਦ ਕੁਰੰਗ ।\nਕਹਿ ਕਬੀਰ ਬਿਸਰੈ ਨਹੀ, ਤਨ ਛੂਟੈ ਤਿਹਿ ਸੰਗ ॥',
        hi: 'सुमिरन की सुधि यौं करो, जैसे नाद कुरंग ।\nकहि कबीर बिसरै नही, तन छूटै तिहि संग ॥',
        en: 'Remember Truth as the deer entranced by sweet melody;\nNever let it slip away even when the body departs.'
      },
      source: {
        hi: 'साखी संग्रह · सुमिरन को अंग',
        pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਸੁਮਿਰਨ ਕੋ ਅੰਗ',
        en: 'Sakhi Sangrah · Sumiran Ko Ang'
      }
    }
  },
  {
    id: 'niyam-santosh',
    title: {
      pb: '੪. ਸੰਤੋਖ (Contentment)',
      hi: '४. संतोष (Contentment)',
      en: '4. Contentment (Santosh)'
    },
    subtitle: {
      pb: 'ਤ੍ਰਿਸ਼ਨਾ ਦਾ ਤਿਆਗ ਕਰਕੇ ਪ੍ਰਾਪਤ ਵਿੱਚ ਸੰਤੋਖ ਤੇ ਸਮਭਾਵ ਰੱਖਣਾ।',
      hi: 'तृष्णा का त्याग कर प्राप्त में संतोष व समभाव रखना।',
      en: 'Letting go of restless craving and abiding in grateful contentment.'
    },
    category: 'core',
    sakhiRef: {
      text: {
        pb: 'ਗੋਧਨ ਗਜਧਨ ਬਾਜਧਨ, ਔਰ ਰਤਨ ਧਨ ਖਾਨ ।\nਜਬ ਆਵੈ ਸੰਤੋਸ਼ ਧਨ, ਸਭ ਧਨ ਧੂਰੀ ਸਮਾਨ ॥',
        hi: 'गोधन गजधन बाजधन, और रतन धन खान ।\nजब आवै संतोष धन, सब धन धूरी समान ॥',
        en: 'Wealth of cattle, horses, and mines of gems;\nWhen the treasure of contentment arrives, all wealth seems like dust.'
      },
      source: {
        hi: 'साखी संग्रह · संतोष को अंग',
        pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਸੰਤੋਖ ਕੋ ਅੰਗ',
        en: 'Sakhi Sangrah · Santosh Ko Ang'
      }
    }
  },
  {
    id: 'niyam-guru-seva',
    title: {
      pb: '੫. ਗੁਰੂ ਸੇਵਾ ਤੇ ਸਤਿਸੰਗ (Guru Seva & Satsang)',
      hi: '५. गुरु सेवा व सत्संग (Guru Seva & Satsang)',
      en: '5. Guru Seva & Satsang'
    },
    subtitle: {
      pb: 'ਸਤਗੁਰੂ ਬਚਨਾਂ ਦਾ ਅਭਿਆਸ, ਨਿਮਰਤਾ ਤੇ ਸਾਧੂ-ਸੰਗਤ ਨਾਲ ਜੁੜਨਾ।',
      hi: 'सतगुरु वचनों का अभ्यास, विनम्रता एवं साधु-संगति।',
      en: 'Practicing the Satguru’s teachings, humility, and uplifting holy company.'
    },
    category: 'core',
    sakhiRef: {
      text: {
        pb: 'ਕਬੀਰ ਸੰਗਤਿ ਸਾਧ ਕੀ, ਬੇਗਿ ਨ ਕੀਜੈ ਹਾਨਿ ।\nਨਿਰਮਲ ਤੂਕ ਨਿਵਾਸ ਹੈ, ਪਾਵੈ ਪਦ ਨਿਰਬਾਨ ॥',
        hi: 'कबीर संगति साध की, बेगि न कीजै हानि ।\nनिर्मल तूक निवास है, पावै पद निरबान ॥',
        en: 'Never forfeit the noble company of saints;\nIt is an immaculate refuge that leads to eternal peace.'
      },
      source: {
        hi: 'साखी संग्रह · साधु संगति को अंग',
        pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਸਾਧੂ ਸੰਗਤਿ ਕੋ ਅੰਗ',
        en: 'Sakhi Sangrah · Sadhu Sangati Ko Ang'
      }
    }
  }
];

export const SpiritualDiscipline: React.FC<SpiritualDisciplineProps> = ({
  language,
  onOpenBlessing,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  
  // Date State (Defaults to Today YYYY-MM-DD)
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  // Completed items map: { [itemId: string]: boolean }
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [streakDays, setStreakDays] = useState<number>(1);
  const [bestStreak, setBestStreak] = useState<number>(3);
  const [sankalpConfirmed, setSankalpConfirmed] = useState<boolean>(false);

  // Load records for selected date
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storageKey = `saheb_discipline_${selectedDate}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setCompletedMap(JSON.parse(saved));
        } catch {
          setCompletedMap({});
        }
      } else {
        setCompletedMap({});
      }

      // Calculate streak
      calculateStreak();
    }
  }, [selectedDate]);

  const calculateStreak = () => {
    if (typeof window === 'undefined') return;
    let currentStreak = 0;
    const now = new Date();

    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const saved = localStorage.getItem(`saheb_discipline_${dateStr}`);
      if (saved) {
        try {
          const map = JSON.parse(saved);
          const checkedCount = Object.values(map).filter(Boolean).length;
          if (checkedCount >= 4) {
            currentStreak++;
          } else if (i > 0) {
            break;
          }
        } catch {
          break;
        }
      } else if (i > 0) {
        break;
      }
    }
    setStreakDays(Math.max(currentStreak, 1));
    const savedBest = localStorage.getItem('saheb_discipline_best_streak');
    if (savedBest) {
      setBestStreak(Math.max(parseInt(savedBest, 10), currentStreak));
    } else {
      setBestStreak(Math.max(currentStreak, 1));
    }
  };

  const handleToggleItem = (id: string) => {
    sacredHaptics.lightTap();
    const updated = {
      ...completedMap,
      [id]: !completedMap[id]
    };
    setCompletedMap(updated);

    if (typeof window !== 'undefined') {
      const storageKey = `saheb_discipline_${selectedDate}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));

      // Check if newly reached 100%
      const count = Object.values(updated).filter(Boolean).length;
      if (count === DISCIPLINE_ITEMS.length && onOpenBlessing) {
        sacredHaptics.successVibration();
        onOpenBlessing(
          language === 'pb' ? 'ਪੂਰਨ ਨੇਮ ਪਾਲਣ ਦੀ ਵਧਾਈ!' : language === 'en' ? 'Congratulations on Complete Discipline!' : 'पूर्ण नेम पालन की बधाई!',
          language === 'pb' ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਅੱਜ ਆਪ ਜੀ ਦੇ ਸਾਰੇ ਨੇਮ ਪੂਰੇ ਹੋਏ।' : language === 'en' ? 'By the grace of Satguru Kabir Saheb, all your spiritual vows are fulfilled today.' : 'सतगुरु कबीर साहेब की कृपा से आज आपके सभी नियम संपन्न हुए।'
        );
      }
    }
  };

  const completedCount = Object.values(completedMap).filter(Boolean).length;
  const percentage = Math.round((completedCount / DISCIPLINE_ITEMS.length) * 100);

  const handleDateShift = (delta: number) => {
    sacredHaptics.lightTap();
    const cur = new Date(selectedDate);
    cur.setDate(cur.getDate() + delta);
    setSelectedDate(cur.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === getTodayStr();

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Top Banner */}
      <div 
        className="p-5 sm:p-7 rounded-3xl border shadow-sm relative overflow-hidden"
        style={{ 
          backgroundColor: theme.stepActiveBg, 
          borderColor: theme.accentGold 
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>
                {language === 'pb' ? 'ਕਬੀਰ ਪੰਥ ਮੂਲ ਅਨੁਸ਼ਾਸਨ' : language === 'en' ? 'Kabir Spiritual Code' : 'कबीर पंथ मूल अनुशासन'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {language === 'pb' ? 'ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਟਰੈਕਰ' : language === 'en' ? 'Daily Vows Tracker' : 'दैनिक साधना ट्रैकर'}
              </span>
            </div>
            <h1 
              style={{ color: theme.sacredMaroon }}
              className="text-2xl sm:text-3xl font-black font-serif tracking-tight"
            >
              {language === 'pb' 
                ? 'ਪੰਚਾਮ੍ਰਿਤ ਨੇਮ ਤੇ ਦੈਨਿਕ ਸਾਧਨਾ ਟਰੈਕਰ' 
                : language === 'en' 
                ? 'Panchamrit Vows & Daily Spiritual Discipline' 
                : 'पंचामृत नेम एवं दैनिक साधना ट्रैकर'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 max-w-xl font-medium">
              {language === 'pb'
                ? 'ਸਤਿ, ਦਇਆ, ਨਾਮ-ਸਿਮਰਨ, ਸੰਤੋਖ ਅਤੇ ਗੁਰੂ-ਸੇਵਾ—ਇਹ ੫ ਅੰਮ੍ਰਿਤ ਨੇਮ ਸਾਧਕ ਦੀ ਆਤਮਾ ਨੂੰ ਪਰਮ ਪਵਿੱਤਰ ਬਣਾਉਂਦੇ ਹਨ।'
                : language === 'en'
                ? 'Truth, compassion, remembrance, contentment, and Guru seva—the 5 nectar vows that sanctify the seeker\'s life.'
                : 'सत्य, दया, सुमिरन, संतोष एवं गुरु सेवा—ये ५ अमृत नियम साधक की आत्मा को परम पवित्र और निर्दोष बनाते हैं।'}
            </p>
          </div>

          <div className="flex flex-col items-end gap-3 shrink-0">
            {/* Streak Indicator */}
            <div style={{ backgroundColor: isDarkMode ? '#292018' : '#FFFDF9', borderColor: theme.accentGold }} className="flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border shadow-xs shrink-0 backdrop-blur-md">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-600">
                <Flame className="w-5 h-5 animate-pulse fill-amber-500" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: isDarkMode ? '#E7D7C1' : '#6B4423' }}>
                  {language === 'pb' ? 'ਸਾਧਨਾ ਸਟ੍ਰੀਕ' : language === 'en' ? 'Streak' : 'साधना स्ट्रीक'}
                </div>
                <div className="text-sm sm:text-base font-black font-serif" style={{ color: isDarkMode ? '#FEF3C7' : '#5C1616' }}>
                  {streakDays} {language === 'pb' ? 'ਦਿਨ ਨਿਰੰਤਰ' : language === 'en' ? 'Days' : 'दिन निरंतर'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Date Navigator & Completion Bar */}
      <div 
        className="p-4 sm:p-5 rounded-2xl border shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDateShift(-1)}
            className="p-2 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-amber-50 dark:hover:bg-stone-800 transition cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50/80 dark:bg-stone-900 border border-amber-200/60 text-xs font-bold text-amber-900 dark:text-amber-300">
            <CalendarIcon className="w-3.5 h-3.5 text-amber-700" />
            <span>{selectedDate}</span>
            {isToday && (
              <span className="text-[10px] bg-amber-700 text-white px-2 py-0.5 rounded-md font-semibold">
                {language === 'pb' ? 'ਅੱਜ' : language === 'en' ? 'Today' : 'आज'}
              </span>
            )}
          </div>

          <button
            onClick={() => handleDateShift(1)}
            disabled={isToday}
            className={`p-2 rounded-xl border border-stone-200 dark:border-stone-800 transition cursor-pointer ${
              isToday ? 'opacity-40 cursor-not-allowed' : 'hover:bg-amber-50 dark:hover:bg-stone-800'
            }`}
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4 text-stone-700 dark:text-stone-300" />
          </button>
        </div>

        {/* Progress Display */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="text-right">
            <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
              {completedCount} / {DISCIPLINE_ITEMS.length} {language === 'pb' ? 'ਨੇਮ ਸੰਪੰਨ' : language === 'en' ? 'Vows Done' : 'नियम संपन्न'}
            </div>
            <div className="text-[10px] text-stone-500 font-medium">
              {percentage}% {language === 'pb' ? 'ਅਨੁਸ਼ਾਸਨ ਸਕੋਰ' : language === 'en' ? 'Discipline Score' : 'अनुशासन स्कोर'}
            </div>
          </div>

          <div className="w-28 sm:w-36 h-3 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden border border-stone-200 dark:border-stone-700">
            <div 
              className="h-full bg-gradient-to-r from-amber-600 to-amber-700 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Discipline Checklist Items (5 Panchamrit Rules) */}
      <div className="space-y-3">
        {DISCIPLINE_ITEMS.map((item) => {
          const isChecked = !!completedMap[item.id];
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => handleToggleItem(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleItem(item.id);
                }
              }}
              style={{
                backgroundColor: isDarkMode
                  ? (isChecked ? '#2B2014' : '#1E1710')
                  : (isChecked ? '#FDF8EE' : '#FFFDF9'),
                borderColor: isChecked ? '#D97706' : (isDarkMode ? '#4A3A28' : '#E7D5B8'),
              }}
              className="p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 select-none hover:border-amber-500 shadow-sm"
            >
              <span className="mt-0.5 shrink-0 transition-transform">
                {isChecked ? (
                  <CheckCircle2 className="w-6 h-6 text-amber-700 dark:text-amber-400 fill-amber-500/15" />
                ) : (
                  <Circle className="w-6 h-6 text-amber-700/60 dark:text-amber-400/60 hover:text-amber-600" />
                )}
              </span>

              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    style={{
                      color: isDarkMode ? '#FDE68A' : '#5C1616',
                    }}
                    className={`text-sm sm:text-base font-black font-serif ${
                      isChecked ? 'line-through opacity-80' : ''
                    }`}
                  >
                    {item.title[language]}
                  </h3>
                  <span
                    style={{
                      color: isDarkMode ? '#FBBF24' : '#78350F',
                      backgroundColor: isDarkMode ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7',
                    }}
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                  >
                    {language === 'pb' ? 'ਮੂਲ ਪੰਚਾਮ੍ਰਿਤ' : language === 'en' ? 'Panchamrit Rule' : 'मूल पंचामृत'}
                  </span>
                </div>

                <p
                  style={{ color: isDarkMode ? '#E5DDD3' : '#3E2723' }}
                  className="text-xs sm:text-sm leading-relaxed font-medium"
                >
                  {item.subtitle[language]}
                </p>

                {item.sakhiRef && (
                  <div
                    style={{
                      color: isDarkMode ? '#FCD34D' : '#6B1D1D',
                      borderColor: isDarkMode ? 'rgba(245, 158, 11, 0.2)' : 'rgba(180, 120, 40, 0.25)',
                    }}
                    className="pt-2 text-xs font-serif italic border-t mt-2 whitespace-pre-line leading-relaxed"
                  >
                    "{typeof item.sakhiRef.text === 'string' ? item.sakhiRef.text : (item.sakhiRef.text[language] || item.sakhiRef.text.hi)}"
                    <div
                      style={{ color: isDarkMode ? '#A8A29E' : '#78716C' }}
                      className="not-italic font-sans text-[10px] mt-1 font-semibold"
                    >
                      · {typeof item.sakhiRef.source === 'string' ? item.sakhiRef.source : (item.sakhiRef.source[language] || item.sakhiRef.source.hi)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily Sankalp Box */}
      <div 
        className="p-5 sm:p-6 rounded-3xl border-2 text-center space-y-3 shadow-xs backdrop-blur-md"
        style={{ 
          backgroundColor: isDarkMode ? '#241B12' : '#FDF8EE', 
          borderColor: theme.accentGold 
        }}
      >
        <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-widest block font-serif">
          {language === 'hi' ? '।। सतगुरु कबीर साहेब पावन संकल्प ।।' : language === 'pb' ? '।। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸੰਕਲਪ ।।' : '।। Satguru Kabir Saheb Sacred Vow ।।'}
        </span>
        <p 
          style={{ color: isDarkMode ? '#FDE68A' : '#5C1616' }}
          className="text-base sm:text-lg font-bold font-serif leading-relaxed max-w-xl mx-auto"
        >
          {language === 'pb'
            ? 'ਹੇ ਸਤਗੁਰੂ! ਸਾਡੀ ਰਸਨਾ \'ਤੇ ਸਦਾ ਸਤਿ ਹੋਵੇ, ਹਿਰਦੇ ਵਿੱਚ ਦਇਆ ਹੋਵੇ, ਹੱਥਾਂ ਨਾਲ ਨਿਰਸੁਆਰਥ ਸੇਵਾ ਹੋਵੇ, ਅਤੇ ਮਨ ਵਿੱਚ ਸਦਾ ਆਪ ਜੀ ਦੇ ਸਤਯਨਾਮ ਦਾ ਵਾਸ ਹੋਵੇ।'
            : language === 'en'
            ? 'O Satguru! May truth dwell on our tongue, compassion in our heart, selfless service in our hands, and Thy holy Satyanaam in our mind.'
            : 'हे सतगुरु! हमारी रसना पर सदा सत्य का वास हो, हृदय में जीव दया हो, हाथों से निष्काम सेवा हो और मन में आपके सत्यनाम का अखंड सुमिरन हो।'}
        </p>

        {sankalpConfirmed && (
          <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm font-serif font-bold animate-fadeIn">
            {language === 'pb'
              ? '🌹 ਪਾਵਨ ਸੰਕਲਪ ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਸਮਰਪਿਤ ਹੋਇਆ — ।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏'
              : language === 'en'
              ? '🌹 Sacred Panchamrit Vow consecrated at Satguru’s lotus feet — ।। Saheb Bandagi Saheb ।। 🙏'
              : '🌹 पावन संकल्प सतगुरु चरणों में समर्पित हुआ — ।। साहेब बंदगी साहेब ।। 🙏'}
          </div>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.successVibration();
              setSankalpConfirmed(true);
              if (typeof window !== 'undefined') {
                try {
                  localStorage.setItem(`saheb_panchamrit_sankalp_${selectedDate}`, 'true');
                } catch {}
              }
              if (onOpenBlessing) {
                onOpenBlessing(
                  language === 'pb' ? 'ਸੰਕਲਪ ਸਮਰਪਣ ਪ੍ਰਵਾਨ' : language === 'en' ? 'Sacred Vow Consecrated' : 'संकल्प समर्पण स्वीकार',
                  language === 'pb' ? 'ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਆਪ ਜੀ ਦੀ ਸਾਧਨਾ ਸਦਾ ਫਲਦਾਇਕ ਹੋਵੇ।' : language === 'en' ? 'By Satguru\'s grace, may your spiritual discipline bring everlasting peace.' : 'सतगुरु की कृपा से आपकी साधना सदा कल्याणकारी हो।'
                );
              }
            }}
            style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-serif hover:scale-105 active:scale-95 transition shadow-sm cursor-pointer"
          >
            {language === 'pb' ? 'ਸੰਕਲਪ ਦੁਹਰਾਓ ਤੇ ਅਰਪਿਤ ਕਰੋ' : language === 'en' ? 'Reaffirm Sacred Vow' : 'संकल्प दोहराएं एवं समर्पित करें'}
          </button>
        </div>
      </div>
    </div>
  );
};
