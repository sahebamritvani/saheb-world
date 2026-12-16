import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { BookOpen, CheckCircle2, RotateCw, ArrowLeft } from 'lucide-react';
import { getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { getStarterDailySakhi, loadFullSakhisModule } from '../data/sakhiStarterData';
import { Sakhi } from '../types';

interface SakhiMemorizationDiaryProps {
  onClose?: () => void;
}

export const SakhiMemorizationDiary: React.FC<SakhiMemorizationDiaryProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();
  const [sakhis, setSakhis] = useState<Sakhi[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [memorizedIds, setMemorizedIds] = useState<Record<string, boolean>>({});
  const [filterMode, setFilterMode] = useState<'all' | 'practice' | 'memorized'>('all');

  useEffect(() => {
    loadFullSakhisModule().then((mod) => {
      const resolved = getResolvedSakhisList(mod.sakhisDatabase || []);
      setSakhis(resolved.length > 0 ? resolved : [getStarterDailySakhi()]);
    }).catch(() => {
      setSakhis([getStarterDailySakhi()]);
    });

    try {
      const saved = localStorage.getItem('sahebworld_memorized_sakhis');
      if (saved) setMemorizedIds(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleMemorized = (id: string) => {
    const next = { ...memorizedIds, [id]: !memorizedIds[id] };
    setMemorizedIds(next);
    try {
      localStorage.setItem('sahebworld_memorized_sakhis', JSON.stringify(next));
    } catch {}
  };

  const filtered = sakhis.filter((s) => {
    const isMem = !!memorizedIds[s.id];
    if (filterMode === 'practice') return !isMem;
    if (filterMode === 'memorized') return isMem;
    return true;
  });

  const current = filtered[currentIndex] || filtered[0] || sakhis[0];

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸਾਖੀ ਕੰठਸਥ ਤੇ ਮਨਨ ਡਾਇਰੀ' : language === 'en' ? 'Sakhi Memorization & Contemplation Diary' : 'साखी कंठस्थ एवं मनन डायरी'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਫਲੈਸ਼ਕਾਰਡ ਰਾਹੀਂ ਸਾਖੀਆਂ ਯਾਦ ਕਰੋ ਤੇ ਮਨਨ ਕਰੋ' : language === 'en' ? 'Interactive Flashcard deck for memorizing and contemplating Sakhis' : 'इंटरएक्टिव फ्लैशकार्ड द्वारा साखियाँ कंठस्थ करें व मनन करें'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:bg-amber-500/10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>वापस</span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-1.5">
          {[
            { id: 'all' as const, label: 'सभी साखियाँ' },
            { id: 'practice' as const, label: 'अभ्यास हेतु' },
            { id: 'memorized' as const, label: 'कंठस्थ (Memorized)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setFilterMode(tab.id); setCurrentIndex(0); setIsFlipped(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-serif border transition cursor-pointer ${
                filterMode === tab.id ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-300 dark:border-zinc-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono font-bold opacity-80">
          कार्ड {filtered.length > 0 ? currentIndex + 1 : 0} / {filtered.length}
        </span>
      </div>

      {current ? (
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className="p-6 sm:p-8 rounded-3xl border-2 cursor-pointer transition shadow-md min-h-[320px] flex flex-col justify-between relative overflow-hidden"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        >
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
              साखी #{current.number}
            </span>
          </div>

          <div className="space-y-4 pt-4">
            <p className="text-sm font-black font-serif uppercase tracking-wider text-amber-700 dark:text-amber-300">
              {current.categoryTitle[language] || current.categoryTitle.hi}
            </p>
            <p className="text-base sm:text-lg font-bold font-serif leading-relaxed" style={{ color: theme.sacredMaroon }}>
              &quot;{current.text[language] || current.text.hi}&quot;
            </p>
          </div>

          {isFlipped ? (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2 mt-4 animate-fade-in">
              <span className="text-xs font-black font-serif text-emerald-800 dark:text-emerald-300">
                📖 भावार्थ व मनन:
              </span>
              <p className="text-xs font-serif leading-relaxed opacity-90" style={{ color: theme.textPrimary }}>
                {current.bhavarth[language] || current.bhavarth.hi}
              </p>
            </div>
          ) : (
            <div className="text-center pt-6 opacity-60 text-xs font-serif flex items-center justify-center gap-1.5">
              <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
              <span>भावार्थ देखने के लिए कार्ड पर क्लिक करें</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t mt-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => toggleMemorized(current.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-serif flex items-center gap-1.5 transition cursor-pointer ${
                memorizedIds[current.id] ? 'bg-emerald-600 text-white' : 'bg-amber-500/20 text-amber-900 dark:text-amber-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{memorizedIds[current.id] ? '✓ कंठस्थ हो गया' : 'याद हुआ मार्क करें'}</span>
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => { setCurrentIndex((i) => Math.max(0, i - 1)); setIsFlipped(false); }}
                disabled={currentIndex === 0}
                className="px-3.5 py-2 rounded-xl border text-xs font-bold font-serif disabled:opacity-30 cursor-pointer"
              >
                पिछला
              </button>
              <button
                onClick={() => { setCurrentIndex((i) => Math.min(filtered.length - 1, i + 1)); setIsFlipped(false); }}
                disabled={currentIndex >= filtered.length - 1}
                className="px-3.5 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold font-serif disabled:opacity-30 cursor-pointer"
              >
                अगला
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-xs font-serif opacity-70">
          कोई साखी उपलब्ध नहीं है।
        </div>
      )}
    </div>
  );
};
