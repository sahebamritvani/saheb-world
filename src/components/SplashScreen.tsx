import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Language } from '../types';

interface SplashScreenProps {
  language: Language;
  onFinish: () => void;
  onSelectLanguage?: (lang: Language) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  language,
  onFinish,
  onSelectLanguage,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [activeLang, setActiveLang] = useState<Language>(language);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  // Synchronize internal state with external language prop
  useEffect(() => {
    setActiveLang(language);
  }, [language]);

  useEffect(() => {
    // Brief sacred darshan so app starts within 1 second offline and online
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 550);

    const finishTimer = setTimeout(() => {
      onFinishRef.current();
    }, 750);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  const handleManualEnter = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onFinishRef.current();
    }, 100);
  };

  // Top Header text according to active language state
  const topHeaderDisplay = activeLang === 'pb'
    ? '🌹 ।।ਸਤਯਨਾਮ।। 🌹'
    : activeLang === 'en'
    ? '🌹 ||Satyanaam|| 🌹'
    : '🌹 ।। सत्यनाम ।। 🌹';

  // Bottom Title according to active language state
  const titleText = activeLang === 'pb'
    ? 'ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
    : activeLang === 'en'
    ? 'Bandichhor Satguru Kabir Saheb'
    : 'बंदीछोड़ सतगुरु कबीर साहेब';

  const subtitleText = activeLang === 'pb'
    ? 'ਪਾਵਨ ਆਤਮ-ਗਿਆਨ ਅਤੇ ਸਵਾਧਿਆਏ'
    : activeLang === 'en'
    ? 'Sacred Spiritual Wisdom & Swadhyay'
    : 'पावन आत्म-ज्ञान एवं स्वाध्याय';

  const footerText = activeLang === 'pb'
    ? '।।ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ।। 🙏'
    : activeLang === 'en'
    ? '|| Saheb Bandagi Saheb || 🙏'
    : '।। साहेब बंदगी साहेब ।। 🙏';

  // Ring text repetition string for 360-degree spinning overlay
  const ringTextString = activeLang === 'pb'
    ? '॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ ॥ ਸਤਯਨਾਮ ॥ '
    : activeLang === 'en'
    ? '|| Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || || Satyanaam || '
    : '॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ॥ सत्यनाम ॥ ';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onClick={handleManualEnter}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-between py-10 px-4 bg-gradient-to-b from-[#FFFDF9] via-[#FAF4E8] to-[#F3EAD8] text-stone-900 select-none cursor-pointer overflow-y-auto"
    >
          {/* Top Language-Sensitive Header - Crisp Top Center */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full flex items-center justify-center px-2"
          >
            <span className="text-xl xs:text-2xl sm:text-3xl font-serif font-black text-amber-800 tracking-wide sm:tracking-[0.12em] drop-shadow-sm text-center whitespace-nowrap">
              {topHeaderDisplay}
            </span>
          </motion.div>

          <div className="relative flex items-center justify-center w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] my-2">
            {/* 1. CENTRAL SYMBOLIC MEDALLION — Strictly Official Saheb World Emblem */}
            <div 
              style={{ backgroundColor: '#FFFDF8', borderColor: '#D97706' }}
              className="absolute z-10 w-[190px] h-[190px] sm:w-[220px] sm:h-[220px] rounded-full border-[4px] shadow-2xl flex items-center justify-center overflow-hidden"
            >
              <img 
                src="/saheb_world_logo_main.jpg" 
                onError={(e) => {
                  const imgEl = e.currentTarget;
                  if (!imgEl.dataset.cdnFallback) {
                    imgEl.dataset.cdnFallback = '1';
                    imgEl.src = 'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1797096804/saheb_world_logo_main.jpg';
                  }
                }}
                alt="Saheb World - Satguru Kabir Saheb"
                className="w-full h-full object-cover scale-[1.03] select-none"
              />
            </div>

            {/* 2. DYNAMIC ROTATING CHAKRA OVERLAY - BALANCED CIRCUMFERENCE */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
              className="absolute inset-0 z-20 pointer-events-none"
            >
              <svg viewBox="0 0 300 300" className="w-full h-full drop-shadow-xl overflow-visible">
                <defs>
                  <path id="chakraCirclePath" d="M 150, 150 m -125, 0 a 125,125 0 1,1 250,0 a 125,125 0 1,1 -250,0" />
                  <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>
                
                {/* Outer Sacred Borders */}
                <circle cx="150" cy="150" r="135" fill="none" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.4" />
                <circle cx="150" cy="150" r="115" fill="none" stroke="#D97706" strokeWidth="1" strokeOpacity="0.4" />

                {/* Rotating Solid Typography Text */}
                <text
                  fill="#8C2818"
                  fontSize="14.5"
                  fontWeight="900"
                  fontFamily="Noto Serif Devanagari, Noto Serif Gurmukhi, serif"
                  filter="url(#goldGlow)"
                  letterSpacing="0.05em"
                >
                  <textPath 
                    href="#chakraCirclePath" 
                    startOffset="0%"
                  >
                    {ringTextString}
                  </textPath>
                </text>
              </svg>
            </motion.div>
          </div>

          {/* Sacred Titles Below circular Emblem */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center space-y-1.5"
          >
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#8C2818] tracking-wide drop-shadow-xs">
              {titleText}
            </h1>
            <p className="text-sm sm:text-base text-[#964B15] font-serif font-bold max-w-xs sm:max-w-md mx-auto">
              {subtitleText}
            </p>
          </motion.div>

          {/* Bottom Footer & Saffron Progress Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-full max-w-sm text-center pb-2 flex flex-col items-center gap-2.5"
          >
            <div className="w-full bg-[#EEDBBD]/80 border border-amber-300/40 h-2 rounded-full overflow-hidden shadow-inner">
              <div className="bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#FBBF24] h-full rounded-full animate-[progress_0.65s_linear_forwards]" />
            </div>

            <div className="text-xs sm:text-sm font-serif font-bold text-[#8C2818] tracking-wide">
              {footerText}
            </div>

            {/* Subtle Golden-bordered Core Principle Card — Strictly Two-Line Doha */}
            <div className="w-full max-w-md px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/50 shadow-xs text-center backdrop-blur-xs">
              <p className="text-[11px] xs:text-xs sm:text-[13px] font-serif font-black text-[#8C2818] dark:text-amber-200 leading-relaxed">
                {activeLang === 'pb' ? (
                  <>
                    <span className="block">ਸਤਯਨਾਮ ਨੂੰ ਸਾਧ ਲੈ, ਸਭ ਕੁਝ ਸਧਦਾ ਜਾਇ।</span>
                    <span className="block">ਕਹੈਂ ਕਬੀਰ ਇਸ ਮੂਲ ਬਿਨ, ਸਾਰਾ ਜੀਵਨ ਜਾਇ॥</span>
                  </>
                ) : activeLang === 'en' ? (
                  <>
                    <span className="block">Master the One Satyanaam, and everything in life falls into place;</span>
                    <span className="block">Satguru Kabir Saheb proclaims, without this One Root, the entire life goes in vain.</span>
                  </>
                ) : (
                  <>
                    <span className="block">सत्यनाम को साध ले, सब कुछ सधता जाय।</span>
                    <span className="block">कहैं कबीर इस मूल बिन, सारा जीवन जाय॥</span>
                  </>
                )}
              </p>
            </div>

            {/* Direct Enter Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleManualEnter();
              }}
              className="mt-1 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-700 via-amber-800 to-amber-900 text-amber-50 font-serif font-black text-xs sm:text-sm shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer border border-amber-400/40 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>
                {activeLang === 'pb' 
                  ? 'ਪਾਵਨ ਗ੍ਰੰਥਾਲਯ ਵਿੱਚ ਪ੍ਰਵੇਸ਼ ਕਰੋ' 
                  : activeLang === 'en' 
                  ? 'Enter Sacred Granth Sanctuary' 
                  : 'पावन ग्रन्थालय में प्रवेश करें'}
              </span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          </motion.div>
    </motion.div>
  );
};
