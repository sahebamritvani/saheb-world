import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Volume2, Play, Pause, Clock, ArrowLeft, Radio, Sparkles } from 'lucide-react';
import { getResolvedSakhisList } from '../services/adminSlotInjectorStore';
import { loadFullSakhisModule } from '../data/sakhiStarterData';
import { Sakhi } from '../types';

interface AkhandRadioPlayerProps {
  onClose?: () => void;
}

export const AkhandRadioPlayer: React.FC<AkhandRadioPlayerProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<'prabhat' | 'sandhya'>('prabhat');
  const [sleepTimerMin, setSleepTimerMin] = useState<number | null>(null);
  const [sakhis, setSakhis] = useState<Sakhi[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadFullSakhisModule().then((mod) => {
      setSakhis(getResolvedSakhisList(mod.sakhisDatabase || []));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let timer: any;
    if (isPlaying && sakhis.length > 0) {
      const currentSakhi = sakhis[currentIndex];
      const textToSpeak = `${currentSakhi.text.hi}. ${currentSakhi.bhavarth.hi}`;
      
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = language === 'pb' ? 'pa-IN' : language === 'en' ? 'en-US' : 'hi-IN';
        utterance.rate = 0.9;
        utterance.onend = () => {
          if (isPlaying) {
            setCurrentIndex((prev) => (prev + 1) % sakhis.length);
          }
        };
        window.speechSynthesis.speak(utterance);
      }
    } else if (!isPlaying && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying, currentIndex, sakhis, language]);

  useEffect(() => {
    if (sleepTimerMin && sleepTimerMin > 0) {
      const t = setTimeout(() => {
        setIsPlaying(false);
        setSleepTimerMin(null);
      }, sleepTimerMin * 60 * 1000);
      return () => clearTimeout(t);
    }
  }, [sleepTimerMin]);

  const activeSakhi = sakhis[currentIndex] || sakhis[0];

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'प्रभात ਤੇ ਸੰਧਿਆ ਅਖੰਡ ਸ਼੍ਰਵਣ ਰੇਡੀਓ' : language === 'en' ? 'Continuous Prabhat & Sandhya Radio' : 'प्रभात व संध्या अखंड श्रवण रेडियो'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਨਿਰੰਤਰ ਸਾਖੀ ਅਤੇ ਸ਼ਬਦ ਪ੍ਰਸਾਰਣ' : language === 'en' ? 'Uninterrupted Sakhi & Vani Audio Broadcast with Sleep Timer' : 'अविराम साखी एवं वाणी प्रसारण विथ स्लीप टाइमर'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={() => { setIsPlaying(false); onClose(); }}
            className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:bg-amber-500/10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>वापस</span>
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('prabhat')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold font-serif border transition cursor-pointer ${
            mode === 'prabhat' ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-300 dark:border-zinc-700'
          }`}
        >
          🌅 प्रभात प्रसारण (Morning Mode)
        </button>
        <button
          onClick={() => setMode('sandhya')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold font-serif border transition cursor-pointer ${
            mode === 'sandhya' ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-300 dark:border-zinc-700'
          }`}
        >
          🌇 संध्या प्रसारण (Evening Mode)
        </button>
      </div>

      {activeSakhi && (
        <div
          className="p-6 sm:p-8 rounded-3xl border-2 space-y-6 text-center shadow-lg"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
        >
          <div className="w-16 h-16 rounded-full mx-auto bg-amber-500/20 border-2 border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-300 shadow-inner">
            <Radio className={`w-8 h-8 ${isPlaying ? 'animate-bounce' : ''}`} />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
              {mode === 'prabhat' ? 'प्रभात अमृतवाणी' : 'संध्या मंगल पाठ'} • साखी #{activeSakhi.number}
            </span>
            <p className="text-base sm:text-lg font-bold font-serif leading-relaxed px-4" style={{ color: theme.sacredMaroon }}>
              "{activeSakhi.text[language] || activeSakhi.text.hi}"
            </p>
            <p className="text-xs font-serif opacity-80 max-w-xl mx-auto">
              {activeSakhi.bhavarth[language] || activeSakhi.bhavarth.hi}
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold font-serif flex items-center gap-2 shadow-md transition cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isPlaying ? 'प्रसारण रोकें (Pause)' : 'अखंड प्रसारण शुरू करें (Play)'}</span>
            </button>
          </div>

          <div className="pt-4 border-t flex items-center justify-center gap-2 flex-wrap text-xs font-serif">
            <span className="flex items-center gap-1 opacity-80 font-bold">
              <Clock className="w-3.5 h-3.5" /> स्लीप टाइमर:
            </span>
            {[
              { label: '15 मि', min: 15 },
              { label: '30 मि', min: 30 },
              { label: '60 मि', min: 60 },
              { label: 'अखंड (Off)', min: null },
            ].map((st) => (
              <button
                key={st.label}
                onClick={() => setSleepTimerMin(st.min)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                  sleepTimerMin === st.min ? 'bg-emerald-600 text-white border-emerald-600' : 'border-stone-300 dark:border-zinc-700'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
