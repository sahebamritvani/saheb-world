import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Timer, Play, Pause, ArrowLeft, RefreshCcw } from 'lucide-react';

interface AjapaJaapPacerProps {
  onClose?: () => void;
}

export const AjapaJaapPacer: React.FC<AjapaJaapPacerProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme } = useAppTheme();
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(300);

  useEffect(() => {
    let timer: any;
    let breathTimer: any;
    if (isActive && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((s) => Math.max(0, s - 1));
      }, 1000);

      breathTimer = setInterval(() => {
        setPhase((p) => {
          if (p === 'inhale') return 'hold';
          if (p === 'hold') return 'exhale';
          return 'inhale';
        });
      }, 4000);
    } else if (secondsLeft === 0) {
      setIsActive(false);
    }
    return () => {
      clearInterval(timer);
      clearInterval(breathTimer);
    };
  }, [isActive, secondsLeft]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਅਜਪਾ ਜਾਪ ਤੇ ਸ਼్వਾਸ-ਸੁਰਤਿ ਅਭਿਆस' : language === 'en' ? 'Ajapa Jaap & Breath-Awareness Rhythm' : 'अजपा जाप एवं श्वास-सुरति अभ्यास'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਸਾਹਾਂ ਨਾਲ ਸਤਯਨਾਮ ਦਾ ਅਜਪਾ ਜਾਪ ਪੇਸਰ' : language === 'en' ? 'Guided breath-awareness rhythm with Satyanaam Ajapa Jaap' : 'श्वास के साथ सत्य और नाम का निरंतर अजपा सुमिरन अभ्यास'}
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
        className="p-8 sm:p-12 rounded-3xl border-2 space-y-8 text-center shadow-lg relative overflow-hidden flex flex-col items-center justify-center"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
      >
        <div className="text-xs font-mono font-bold opacity-80">
          शेष समय: {formatTime(secondsLeft)}
        </div>

        <div className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 border-amber-500/60 bg-amber-500/10 flex flex-col items-center justify-center transition-all duration-1000 shadow-inner ${
          phase === 'inhale' ? 'scale-110 border-amber-600 bg-amber-500/20' : phase === 'hold' ? 'scale-110 border-emerald-600 bg-emerald-500/15' : 'scale-95 border-stone-400'
        }`}>
          <span className="text-xs font-black uppercase tracking-widest text-amber-800 dark:text-amber-300">
            {phase === 'inhale' ? 'श्वास भीतर (Inhale)' : phase === 'hold' ? 'ठहराव (Hold)' : 'श्वास बाहर (Exhale)'}
          </span>
          <span className="text-2xl sm:text-3xl font-black font-serif mt-2" style={{ color: theme.sacredMaroon }}>
            {phase === 'inhale' ? 'सत्य' : phase === 'hold' ? '— साहेब —' : 'नाम'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsActive(!isActive)}
            className="px-8 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold font-serif flex items-center gap-2 shadow-md transition cursor-pointer"
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            <span>{isActive ? 'अभ्यास रोकें (Pause)' : 'अजपा अभ्यास शुरू करें (Start)'}</span>
          </button>
          <button
            onClick={() => { setIsActive(false); setSecondsLeft(300); setPhase('inhale'); }}
            className="p-3.5 rounded-2xl border border-stone-300 dark:border-zinc-700 hover:bg-black/5 transition cursor-pointer"
            title="रीसेट करें"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
