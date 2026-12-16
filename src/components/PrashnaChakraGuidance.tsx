import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Compass, Sparkles, ArrowLeft, RefreshCw, HelpCircle } from 'lucide-react';
import { getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { loadFullSakhisModule } from '../data/sakhiStarterData';
import { Sakhi } from '../types';

interface PrashnaChakraGuidanceProps {
  onClose?: () => void;
}

export const PrashnaChakraGuidance: React.FC<PrashnaChakraGuidanceProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();
  const [questionInput, setQuestionInput] = useState('');
  const [drawnSakhi, setDrawnSakhi] = useState<Sakhi | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const handleDrawSakhi = async () => {
    setIsSpinning(true);
    try {
      const mod = await loadFullSakhisModule();
      const list = getResolvedSakhisList(mod.sakhisDatabase || []);
      setTimeout(() => {
        const rand = list[Math.floor(Math.random() * list.length)] || list[0];
        setDrawnSakhi(rand);
        setIsSpinning(false);
      }, 700);
    } catch {
      setIsSpinning(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸੰਕਟ ਤੇ ਦੁविधा ਵਿੱਚ ਸਤਗੁਰੂ ਮਾਰਗਦਰਸ਼ਨ — ਪ੍ਰਸ਼ਨ-ਚੱਕਰ' : language === 'en' ? 'Prashna-Chakra Spiritual Guidance' : 'संकट व दुविधा में सतगुरु मार्गदर्शन — प्रश्न-चक्र'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਮਨ ਸ਼ਾਂਤ ਕਰਕੇ ਪ੍ਰਸ਼ਨ ਸੋਚੋ ਤੇ ਪਾਵਨ ਸਾਖੀ ਪ੍ਰਾਪਤ ਕਰੋ' : language === 'en' ? 'Calm your mind, pose your dilemma, and draw divine Sakhi guidance' : 'मन शांत कर अपनी दुविधा रखें और सतगुरु का पावन आदेश प्राप्त करें'}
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

      <div
        className="p-6 sm:p-8 rounded-3xl border-2 space-y-5 text-center shadow-md"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
      >
        <div className="space-y-2 max-w-lg mx-auto">
          <label className="text-xs font-black font-serif uppercase tracking-wider text-amber-800 dark:text-amber-300 block">
            अपने मन की दुविधा या जिज्ञासा यहाँ लिखें:
          </label>
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="उदा. मानसिक अशांति या निर्णय में असमंजस..."
            className="w-full px-4 py-3 rounded-xl border text-xs sm:text-sm font-serif outline-none text-center"
            style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
          />
        </div>

        <button
          onClick={handleDrawSakhi}
          disabled={isSpinning}
          className="px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold font-serif shadow-md transition cursor-pointer flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
          <span>{isSpinning ? 'प्रश्न-चक्र घूम रहा है...' : '🎯 सतगुरु मार्गदर्शन प्राप्त करें'}</span>
        </button>

        {drawnSakhi && (
          <div className="p-6 rounded-2xl bg-amber-500/10 border-2 border-amber-500/40 space-y-4 animate-fade-in text-left">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-xs font-mono font-bold text-amber-900 dark:text-amber-200">
                आदेश साखी #{drawnSakhi.number}
              </span>
              <span className="text-xs font-serif font-bold text-emerald-800 dark:text-emerald-300">
                ✓ समाधान एवं संदेश
              </span>
            </div>
            <p className="text-base sm:text-lg font-bold font-serif leading-relaxed" style={{ color: theme.sacredMaroon }}>
              "{drawnSakhi.text[language] || drawnSakhi.text.hi}"
            </p>
            <p className="text-xs sm:text-sm font-serif leading-relaxed opacity-90" style={{ color: theme.textPrimary }}>
              <b>स्पष्टीकरण:</b> {drawnSakhi.bhavarth[language] || drawnSakhi.bhavarth.hi}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
