import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  ArrowLeft,
  Flower2,
  Volume2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';
import { Language, SACRED_BRANDING } from '../types';
import { translations } from '../data/translations';
import { useAppTheme } from '../theme/ThemeContext';
import { RosePetalIcon } from './RosePetalIcon';
import { satyanaamAudio, speechReciter } from '../services/audioDhun';
import {
  DarshanPortraitState,
  getCustomDarshanState,
  subscribeToCustomPortraitState,
} from '../services/customPortraitStore';
import { sacredHaptics } from '../services/haptics';
import { SATYANAAM_SACRED_DOHAS, Slot14FocusSection } from '../data/satyanaamDohas';
import { getRawCloudinaryUrl, optimizeCloudinaryImageUrl } from '../utils/cloudinaryOptimizer';

interface RosePetalShowerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  title?: string;
  message?: string;
  onOpenSlot14?: (section: Slot14FocusSection) => void;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  color: string;
  opacity: number;
}

export const RosePetalShower: React.FC<RosePetalShowerProps> = ({
  isOpen,
  onClose,
  language,
  title,
  message,
  onOpenSlot14,
}) => {
  const { theme } = useAppTheme();
  const t = translations[language];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const [flowerCount, setFlowerCount] = useState<number>(1);
  const [petalsOffered, setPetalsOffered] = useState<boolean>(false);
  const [isDohasExpanded, setIsDohasExpanded] = useState<boolean>(false);
  const [portraitState, setPortraitState] = useState<DarshanPortraitState>(() => getCustomDarshanState());

  useEffect(() => {
    const unsubscribe = subscribeToCustomPortraitState((state) => {
      setPortraitState(state);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) {
      speechReciter.stop();
      setPetalsOffered(false);
      setIsDohasExpanded(false);
    }
    return () => {
      speechReciter.stop();
    };
  }, [isOpen]);

  // Keep Pushp Arpan modal strictly centered without outer page scrolling
  useEffect(() => {
    if (!isOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const rootEl = document.getElementById('root');
    const prevRootOverflow = rootEl ? rootEl.style.overflowY : '';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (rootEl) rootEl.style.overflowY = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (rootEl) rootEl.style.overflowY = prevRootOverflow;
    };
  }, [isOpen]);

  const petalColors = [
    '#9E1A2A', // Deep Velvet Red
    '#C02638', // Crimson Rose
    '#D9384E', // Vivid Rose Petal
    '#E85A6E', // Soft Bloom Pink
    '#F28294', // Blush Rose
    '#F8A5B2', // Tender Rose Leaflet
  ];

  const triggerCelebration = () => {
    setPetalsOffered(true);
    setFlowerCount((prev) => prev + 1);

    // Sacred physical tactile feedback (petal cascade rhythm)
    sacredHaptics.petalShower();

    // Ring sacred triple chime in audio engine
    try {
      satyanaamAudio.ringSatyanaamTripleChime();
    } catch {
      // Audio optional
    }

    // Supplementary gold and crimson sparkles
    try {
      confetti({
        particleCount: 50,
        spread: 90,
        origin: { y: 0.25 },
        colors: ['#D4AF37', '#FFD700', '#C02638', '#E6C280', '#9E1A2A'],
        ticks: 220,
        gravity: 0.55,
        scalar: 0.95,
      });
    } catch {
      // ignore
    }

    // Initialize custom canvas rose petals
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const width = (canvas.width = window.innerWidth);
      const height = (canvas.height = window.innerHeight);

      const petalCount = window.innerWidth < 640 ? 55 : 95;
      const newPetals: Petal[] = [];

      for (let i = 0; i < petalCount; i++) {
        newPetals.push({
          x: Math.random() * width,
          y: -20 - Math.random() * (height * 0.8),
          size: Math.random() * 20 + 8, // Varying sizes from 8px to 28px
          speedY: Math.random() * 1.8 + 1.2,
          speedX: (Math.random() - 0.5) * 1.6,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 2,
          flip: Math.random() * 2 * Math.PI,
          flipSpeed: Math.random() * 0.04 + 0.02,
          color: petalColors[Math.floor(Math.random() * petalColors.length)],
          opacity: Math.random() * 0.3 + 0.7,
        });
      }
      petalsRef.current = newPetals;
    }
  };

  const handlePranamChant = () => {
    sacredHaptics.divineBlessing();
    const text = language === 'pb'
      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਚਰਨਾਂ ਵਿੱਚ ਕੋਟਿ-ਕੋਟਿ ਨਮਨ। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ।'
      : language === 'en'
      ? 'Infinite salutations and floral offerings at the sacred lotus feet of Satguru Kabir Saheb. Saheb Bandgi Saheb.'
      : 'सतगुरु कबीर साहेब के पावन चरणों में कोटि-कोटि नमन। साहेब बंदगी साहेब दयाल।';
    speechReciter.speak(text, language);
  };

  const handleOpenDohasInSlot14 = () => {
    sacredHaptics.lightTap();
    speechReciter.stop();
    onClose();
    if (onOpenSlot14) {
      onOpenSlot14('satyanaam-dohas');
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('sahebworld_open_slot14', {
          detail: { section: 'satyanaam-dohas' },
        })
      );
    }
  };

  useEffect(() => {
    if (isOpen) {
      triggerCelebration();

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const handleResize = () => {
        if (canvas) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
      };
      window.addEventListener('resize', handleResize);

      let step = 0;
      const render = () => {
        step += 0.02;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const petals = petalsRef.current;
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(step + i * 0.1) * 1.5;
          p.rotation += p.rotationSpeed;
          p.flip += p.flipSpeed;

          // Recycle petals to top
          if (p.y > canvas.height + 30) {
            p.y = -30;
            p.x = Math.random() * canvas.width;
          }

          // Draw organic rose petal
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.scale(Math.cos(p.flip), 1);
          ctx.globalAlpha = p.opacity;

          ctx.beginPath();
          const r = p.size;
          ctx.moveTo(0, -r * 0.6);
          ctx.bezierCurveTo(r * 0.8, -r * 0.6, r * 0.9, r * 0.4, 0, r * 0.9);
          ctx.bezierCurveTo(-r * 0.9, r * 0.4, -r * 0.8, -r * 0.6, 0, -r * 0.6);

          ctx.fillStyle = p.color;
          ctx.fill();

          // Subtle inner vein highlight
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.4);
          ctx.lineTo(0, r * 0.5);
          ctx.stroke();

          ctx.restore();
        }

        animationFrameRef.current = requestAnimationFrame(render);
      };

      animationFrameRef.current = requestAnimationFrame(render);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const exactTop = SACRED_BRANDING.header[language] || SACRED_BRANDING.header.hi;
  const exactBottom = SACRED_BRANDING.footer[language] || SACRED_BRANDING.footer.hi;
  const isDarkTheme =
    theme.mode === 'mystic_dark' || theme.mode === 'amrit_neel' || theme.mode === 'flow_state';

  return (
    <div
      id="divine-blessing-overlay"
      className="saheb-modal-backdrop saheb-modal-top bg-black/75 backdrop-blur-md transition-opacity animate-fadeIn"
      onClick={onClose}
    >
      {/* Fullscreen Canvas for Rose Petal Varsha */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-10 w-full h-full"
      />

      {/* Strictly Centered Modal Dialog (no outer page scroll) */}
      <div
        id="divine-blessing-card"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="saheb-modal-dialog relative z-20 border-2 shadow-2xl transition-all !max-w-[460px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gentle Top Center Sacred Header */}
        <div
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          className="border-b py-2.5 px-4 select-none shrink-0 flex items-center justify-between gap-2"
        >
          <div className="w-10 shrink-0" />
          <div className="flex flex-row items-center justify-center flex-nowrap">
            <span
              style={{ color: theme.sacredMaroon }}
              className="text-base sm:text-lg font-black tracking-wide font-serif drop-shadow-xs whitespace-nowrap"
            >
              {exactTop}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/10 transition cursor-pointer shrink-0 font-bold"
          >
            ✕
          </button>
        </div>

        {/* Centered Modal Body */}
        <div className="saheb-modal-body !p-3.5 sm:!p-4 space-y-3 text-center">
          {/* Header Kicker & Title */}
          <div className="space-y-1">
            <div
              style={{ color: theme.accentGold }}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-bold tracking-wide"
            >
              <RosePetalIcon size={14} color="#C02638" className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਫੁੱਲ ਅਰਪਣ ਤੇ ਨਮਨ'
                  : language === 'en'
                  ? 'Pushp Arpan & Pranam'
                  : 'पुष्प अर्पण व नमन'}{' '}
                •{' '}
                {language === 'pb'
                  ? 'ਪੁਸ਼ਪ ਵਰਖਾ'
                  : language === 'en'
                  ? 'Petal Shower'
                  : 'पुष्प वर्षा'}{' '}
                #{flowerCount}
              </span>
              <RosePetalIcon size={14} color="#C02638" className="w-3.5 h-3.5 shrink-0" />
            </div>
            <h2
              style={{ color: theme.sacredMaroon }}
              className="text-lg sm:text-xl font-bold font-serif leading-tight"
            >
              {title ||
                (language === 'pb'
                  ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ'
                  : language === 'en'
                  ? 'Satguru Kabir Saheb Sacred Darshan'
                  : 'सतगुरु कबीर साहेब पावन दर्शन व नमन')}
            </h2>
          </div>

          {/* Compact Divine Symbolic Emblem */}
          <div className="relative mx-auto flex flex-col items-center">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center pointer-events-none">
              <div
                style={{ backgroundColor: theme.accentGoldLight }}
                className="absolute -inset-2 rounded-full blur-lg opacity-70 pointer-events-none"
              />
              <div
                style={{ borderColor: theme.accentGold }}
                className="absolute -inset-1 rounded-full border-2 border-dashed animate-spin-slow opacity-60"
              />
              <div
                style={{
                  backgroundColor: theme.stepActiveBg,
                  borderColor: theme.accentGold,
                }}
                className="relative w-full h-full rounded-full border-3 overflow-hidden shadow-xl ring-2 ring-amber-400/30 flex items-center justify-center bg-gradient-to-b from-amber-50 to-amber-100 dark:from-zinc-900 dark:to-zinc-950"
              >
                {portraitState.imageData ? (
                  <img
                    src={optimizeCloudinaryImageUrl(portraitState.imageData)}
                    alt="Satguru Kabir Saheb"
                    onError={(e) => {
                      const imgEl = e.currentTarget as HTMLImageElement;
                      const rawUrl = getRawCloudinaryUrl(portraitState.imageData);
                      if (rawUrl && !imgEl.dataset.rawFallbackApplied && imgEl.src !== rawUrl) {
                        imgEl.dataset.rawFallbackApplied = '1';
                        imgEl.src = rawUrl;
                      }
                    }}
                    className={`w-full h-full ${portraitState.objectFit === 'cover' ? 'object-cover' : 'object-contain'} select-none`}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-amber-700 dark:text-amber-300 p-2">
                    <Sparkles className="w-7 h-7 mb-0.5" />
                    <span
                      className="font-serif font-black text-xs tracking-wide"
                      style={{ color: theme.sacredMaroon }}
                    >
                      {language === 'pb' ? 'ਸਤਯਨਾਮ' : language === 'en' ? 'Satyanaam' : 'सत्यनाम'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2.5 flex-wrap">
              <span
                style={{ color: theme.sacredMaroon }}
                className="text-xs font-serif font-bold inline-flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {language === 'pb'
                    ? 'ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ'
                    : language === 'en'
                    ? 'Bandichhor Satguru Kabir Saheb'
                    : 'बंदीछोड़ सतगुरु कबीर साहेब'}
                </span>
              </span>

              <button
                type="button"
                onClick={handlePranamChant}
                style={{
                  backgroundColor: theme.bgSecondary,
                  borderColor: theme.borderOrnament,
                  color: theme.sacredMaroon,
                }}
                className="min-h-[36px] px-3 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 hover:opacity-90 shadow-2xs cursor-pointer transition"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {language === 'pb' ? 'ਨਮਨ ਬਾਣੀ' : language === 'en' ? 'Salutation' : 'नमन वाणी'}
                </span>
              </button>
            </div>
          </div>

          {/* Compact Blessing & Collapsed-by-Default Satyanaam Mahima Pawan Dohe */}
          {petalsOffered && (
            <div
              key={flowerCount}
              style={{
                backgroundColor: isDarkTheme ? theme.bgSecondary : '#FDF6E3',
                borderColor: theme.accentGold,
              }}
              className="rounded-2xl border p-3.5 sm:p-4 space-y-3 shadow-sm animate-fadeIn"
            >
              <p
                style={{ color: theme.textSecondary }}
                className="text-xs leading-relaxed font-serif"
              >
                {message || t.blessingText}
              </p>

              <div
                style={{ borderColor: theme.borderOrnament }}
                className="pt-3 border-t space-y-2.5"
              >
                <div className="space-y-0.5">
                  <h3
                    style={{ color: theme.sacredMaroon }}
                    className="text-sm font-serif font-black flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.accentGold }} />
                    <span>
                      {language === 'pb'
                        ? 'ਸਤਯਨਾਮ ਮਹਿਮਾ ਪਾਵਨ ਦੋਹੇ'
                        : language === 'en'
                        ? 'Satyanaam Mahima Sacred Dohas'
                        : 'सत्यनाम महिमा पावन दोहे'}
                    </span>
                  </h3>
                  <p
                    style={{ color: theme.textSecondary }}
                    className="text-[11px] font-serif opacity-85"
                  >
                    {language === 'pb'
                      ? `${SATYANAAM_SACRED_DOHAS.length} ਪਾਵਨ ਦੋਹੇ · ਭਾਵਾਰਥ ਸਹਿਤ`
                      : language === 'en'
                      ? `${SATYANAAM_SACRED_DOHAS.length} Sacred Dohas · With Spiritual Meaning`
                      : `${SATYANAAM_SACRED_DOHAS.length} पावन दोहे · भावार्थ सहित`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-expanded={isDohasExpanded}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setIsDohasExpanded((prev) => !prev);
                    }}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.cardBorder,
                      color: theme.sacredMaroon,
                    }}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isDohasExpanded ? (
                      <ChevronUp className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {isDohasExpanded
                        ? language === 'pb'
                          ? 'ਦੋਹੇ ਸਮੇਟੋ'
                          : language === 'en'
                          ? 'Collapse Dohas'
                          : 'दोहे समेटें'
                        : language === 'pb'
                        ? 'ਦੋਹੇ ਇੱਥੇ ਖੋਲ੍ਹੋ'
                        : language === 'en'
                        ? 'Open Dohas Here'
                        : 'दोहे यहीं खोलें'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenDohasInSlot14}
                    style={{
                      backgroundColor: theme.buttonPrimaryBg,
                      color: theme.buttonPrimaryText,
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {language === 'pb'
                        ? 'Slot #14 ਖੋਲ੍ਹੋ'
                        : language === 'en'
                        ? 'Open Slot #14'
                        : 'Slot #14 खोलें'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>

                {isDohasExpanded && (
                  <div
                    style={{ borderColor: theme.borderOrnament }}
                    className="pt-3 border-t space-y-3 text-center animate-fadeIn"
                  >
                    {SATYANAAM_SACRED_DOHAS.map((doha, idx) => {
                      const dLines = doha.lines[language] || doha.lines.hi;
                      const dBh = doha.bhavarth[language] || doha.bhavarth.hi;
                      return (
                        <div
                          key={doha.id}
                          className={idx > 0 ? 'pt-3 border-t' : ''}
                          style={idx > 0 ? { borderColor: theme.borderOrnament } : undefined}
                        >
                          <div
                            lang={language === 'pb' ? 'pa' : language}
                            style={{ color: theme.sacredMaroon, textAlign: 'center' }}
                            className="font-serif sacred-verse-typography font-bold text-sm sm:text-[15px] leading-relaxed space-y-0.5 !text-center select-text"
                          >
                            {dLines.map((l, lIdx) => (
                              <p key={lIdx} className="!text-center">{l}</p>
                            ))}
                          </div>
                          <p
                            style={{ color: theme.textSecondary }}
                            className="mt-1.5 text-[11px] sm:text-xs font-serif leading-relaxed opacity-90"
                          >
                            {dBh}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pinned Action Buttons & Gentle Sacred Footer */}
        <div
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          className="border-t px-4 py-3 space-y-2 shrink-0 select-none"
        >
          <div className="flex flex-row items-center justify-center gap-2">
            <button
              id="trigger-more-petals-btn"
              onClick={triggerCelebration}
              style={{
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
              }}
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Flower2 className="w-4 h-4 text-pink-200 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਫੁੱਲ ਮੁੜ ਭੇਟ ਕਰੋ'
                  : language === 'en'
                  ? 'Offer Flowers Again'
                  : 'पुष्प पुनः अर्पित करें'}
              </span>
            </button>

            <button
              id="close-blessing-modal-btn"
              onClick={onClose}
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border font-bold text-xs sm:text-sm hover:opacity-90 transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
              <span>{language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back' : 'वापस जाएं'}</span>
            </button>
          </div>
          <span
            style={{ color: theme.sacredMaroon }}
            className="text-xs sm:text-sm font-semibold tracking-wider block font-serif text-center"
          >
            {exactBottom}
          </span>
        </div>
      </div>
    </div>
  );
};
