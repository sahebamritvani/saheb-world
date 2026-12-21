import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  X,
  Printer,
  CheckCircle2,
  Loader2,
  AlertCircle,
  User,
  Download,
  Share2,
  Smartphone,
  Monitor,
} from 'lucide-react';
import { Language, Sakhi } from '../types';
import confetti from 'canvas-confetti';
import { sacredHaptics } from '../services/haptics';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import { auth } from '../lib/firebase';
import { buildThemeOneLineBlessing } from '../services/swadhyayElevenSteps';
import {
  CertificateAspectRatio,
  formatCertificateSakhiDoha,
  formatCertificateSeekerName,
  formatCertificateSourceLabel,
  generateCertificateCanvas,
  getCertificateTitle,
  getCertificateSubtitle,
  loadLocalLogoAsBase64,
  loadOfficialSealImage,
  printCertificateSafely,
  SACRED_BLESSING_DOHA,
  CERTIFICATE_TEXTS,
} from '../services/certificateGenerator';
import { CertificateCornerFlourishes, SacredGoldenSeal } from './CertificateOrnaments';

const SEEKER_NAME_STORAGE_KEY = 'sahebworld_seeker_name';

interface SwadhyayCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  sakhi: Sakhi;
  language: Language;
  themeBlessing?: string;
}

const LANG_OPTIONS: { id: Language; label: string }[] = [
  { id: 'hi', label: 'हिंदी' },
  { id: 'pb', label: 'ਪੰਜਾਬੀ' },
  { id: 'en', label: 'English' },
];

export const SwadhyayCertificateModal: React.FC<SwadhyayCertificateModalProps> = ({
  isOpen,
  onClose,
  sakhi,
  language,
  themeBlessing,
}) => {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [certLang, setCertLang] = useState<Language>(language);
  const [aspectRatio, setAspectRatio] = useState<CertificateAspectRatio>('9:16');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>('/images/saheb_world_logo_main.webp');
  const [swaroopImgError, setSwaroopImgError] = useState(false);
  const [userName, setUserName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SEEKER_NAME_STORAGE_KEY);
      if (saved && saved.trim()) return saved.trim();
    }
    if (auth?.currentUser?.displayName) {
      return auth.currentUser.displayName;
    }
    return '';
  });
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);

  // Reset modal certificate language to app language when opened
  useEffect(() => {
    if (isOpen) {
      setCertLang(language);
    }
  }, [isOpen, language]);

  // Preload Satguru Kabir Saheb logo and official language seal before canvas/PNG/PDF export
  useEffect(() => {
    let cancelled = false;
    if (!isOpen) return;

    loadLocalLogoAsBase64()
      .then((base64) => {
        if (!cancelled && base64) {
          setLogoSrc(base64);
          setSwaroopImgError(false);
        }
      })
      .catch(() => {});

    loadOfficialSealImage(certLang).catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isOpen, certLang]);

  useEffect(() => {
    if (isOpen && !userName && auth?.currentUser?.displayName) {
      setUserName(auth.currentUser.displayName);
    }
  }, [isOpen, userName]);

  const handleUserNameChange = (val: string) => {
    setUserName(val);
    try {
      localStorage.setItem(SEEKER_NAME_STORAGE_KEY, val);
    } catch {}
  };

  if (!isOpen) return null;

  const formattedSeekerName = formatCertificateSeekerName(userName, certLang);

  // If the user switched certificate language inside the modal, compute localized theme blessing cleanly
  const rawBlessing =
    certLang === language && themeBlessing && themeBlessing.trim()
      ? themeBlessing.trim()
      : buildThemeOneLineBlessing(sakhi, certLang);
  const cleanBlessing = rawBlessing.replace(/^["“]|["”]$/g, '').trim();

  const activeMoolSakhi = formatCertificateSakhiDoha(
    sakhi.text[certLang] || sakhi.text.hi || '',
    certLang
  );
  const primaryDoha = SACRED_BLESSING_DOHA[certLang] || SACRED_BLESSING_DOHA.hi;
  const localizedSourceLabel = formatCertificateSourceLabel(sakhi, certLang);
  const certificateTitle = getCertificateTitle(certLang);
  const ratioTag = aspectRatio === '16:9' ? '16x9' : '9x16';
  const pngFileName = `Saheb_World_Sakhi_${sakhi.number}_Certificate_${ratioTag}.png`;

  const renderOptions = {
    userName: userName.trim(),
    themeBlessing: cleanBlessing,
    aspectRatio,
  };

  const showNotice = (type: 'success' | 'info', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => {
      setStatusNotice(null);
    }, 5500);
  };

  const captureCertificatePngDataUrl = async (): Promise<string> => {
    const canvasCert = await generateCertificateCanvas(sakhi, certLang, renderOptions);
    return canvasCert.dataUrl;
  };

  const triggerPngDownload = (dataUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = async () => {
    if (isDownloading) return;
    sacredHaptics.mediumTap();
    setIsDownloading(true);

    try {
      const dataUrl = await captureCertificatePngDataUrl();
      triggerPngDownload(dataUrl, pngFileName);

      try {
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.5 },
        });
      } catch {}

      const msg =
        certLang === 'pb'
          ? `ਪ੍ਰਮਾਣ-ਪੱਤਰ (${pngFileName}) ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ ਹੈ।`
          : certLang === 'en'
          ? `Certificate (${pngFileName}) downloaded successfully!`
          : `प्रमाण-पत्र (${pngFileName}) आपके डिवाइस में सफलतापूर्वक डाउनलोड हो गया है!`;
      showNotice('success', msg);
    } catch {
      const fallbackMsg =
        certLang === 'pb'
          ? 'ਪ੍ਰਮਾਣ-ਪੱਤਰ ਡਾਊਨਲੋਡ ਕਰਨ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ, ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।'
          : certLang === 'en'
          ? 'Could not download certificate image here. Please try Print.'
          : 'प्रमाण-पत्र डाउनलोड करने में समस्या हुई, कृपया पुनः प्रयास करें।';
      showNotice('info', fallbackMsg);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (isSharing) return;
    sacredHaptics.mediumTap();
    setIsSharing(true);

    const certTitle = getCertificateTitle(certLang);
    const certSubtitle = getCertificateSubtitle(certLang);
    const closing = CERTIFICATE_TEXTS.closingSalutation[certLang];
    const shareText = `${CERTIFICATE_TEXTS.satyanaam[certLang]}\n${certTitle}\n${certSubtitle}\n\n${CERTIFICATE_TEXTS.preamble[certLang]}\n${formattedSeekerName}\n${CERTIFICATE_TEXTS.completion[certLang]}\n\n${CERTIFICATE_TEXTS.blessingHeading[certLang]}\n"${primaryDoha}"\n\n${CERTIFICATE_TEXTS.sakhiSutraHeading[certLang]}\n${activeMoolSakhi && activeMoolSakhi !== primaryDoha ? `${activeMoolSakhi}\n\n` : ''}"${cleanBlessing}"\n\n${closing}\n${CERTIFICATE_TEXTS.satyanaam[certLang]} — Saheb World`;

    try {
      const dataUrl = await captureCertificatePngDataUrl();
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], pngFileName, { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: certificateTitle,
          text: shareText,
          files: [file],
        });
        try {
          confetti({
            particleCount: 100,
            spread: 85,
            origin: { y: 0.5 },
          });
        } catch {}
        showNotice(
          'success',
          certLang === 'pb'
            ? 'ਪ੍ਰਮਾਣ-ਪੱਤਰ ਇਮੇਜ ਸਫਲਤਾਪੂਰਵਕ ਸਾਂਝੀ ਕੀਤੀ ਗਈ!'
            : certLang === 'en'
            ? 'Certificate image shared successfully!'
            : 'प्रमाण-पत्र इमेज सफलतापूर्वक शेयर की गई!'
        );
        return;
      }

      triggerPngDownload(dataUrl, pngFileName);
      try {
        confetti({
          particleCount: 120,
          spread: 90,
          origin: { y: 0.5 },
        });
      } catch {}
      showNotice(
        'success',
        certLang === 'pb'
          ? `ਪ੍ਰਮਾਣ-ਪੱਤਰ ਇਮੇਜ (${pngFileName}) ਡਾਊਨਲੋਡ ਹੋ ਗਈ ਹੈ — ਹੁਣ ਤੁਸੀਂ ਇਸਨੂੰ ਆਸਾਨੀ ਨਾਲ ਸਾਂਝਾ ਕਰ ਸਕਦੇ ਹੋ!`
          : certLang === 'en'
          ? `Certificate image (${pngFileName}) downloaded — ready to share!`
          : `प्रमाण-पत्र इमेज (${pngFileName}) डाउनलोड हो गई है — अब आप इसे WhatsApp या अन्य माध्यम से शेयर कर सकते हैं!`
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      try {
        await handleDownload();
      } catch {}
    } finally {
      setIsSharing(false);
    }
  };

  const handlePrint = async () => {
    if (isPrinting) return;
    sacredHaptics.mediumTap();
    setIsPrinting(true);

    try {
      const result = await printCertificateSafely(sakhi, certLang, renderOptions);
      if (result === 'fallback') {
        showNotice(
          'info',
          certLang === 'pb'
            ? 'ਪ੍ਰਿੰਟ ਵਿੰਡੋ ਬਲਾਕ ਹੈ — ਕਿਰਪਾ ਕਰਕੇ "ਡਾਊਨਲੋਡ" ਬਟਨ ਦੀ ਵਰਤੋਂ ਕਰੋ।'
            : certLang === 'en'
            ? 'Print preview is restricted here — please use Download instead.'
            : 'यहाँ प्रिंट प्रीव्यू सीमित है — कृपया "प्रमाण-पत्र डाउनलोड करें" बटन का उपयोग करें।'
        );
      }
    } catch {
      showNotice(
        'info',
        certLang === 'pb'
          ? 'ਪ੍ਰਿੰਟ ਉਪਲਬਧ ਨਹੀਂ ਹੈ, ਕਿਰਪਾ ਕਰਕੇ ਇਮੇਜ ਡਾਊਨਲੋਡ ਕਰੋ।'
          : certLang === 'en'
          ? 'Printing unavailable here; please use Download.'
          : 'प्रिंट उपलब्ध नहीं है, कृपया प्रमाण-पत्र डाउनलोड करें।'
      );
    } finally {
      setIsPrinting(false);
    }
  };

  const formattedDate = new Intl.DateTimeFormat(
    certLang === 'pb' ? 'pa-IN' : certLang === 'en' ? 'en-US' : 'hi-IN',
    { day: 'numeric', month: 'long', year: 'numeric' }
  ).format(new Date());

  const isLandscape = aspectRatio === '16:9';

  const modalContent = (
    <AnimatePresence>
      <div className="saheb-modal-backdrop" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className={`saheb-modal-dialog relative bg-[#FFFDF7] dark:bg-[#1A1510] text-[#2C1E11] dark:text-[#F7F1E3] shadow-2xl border-2 border-[#D97706] transition-all duration-300 ${
            isLandscape ? '!max-w-[760px]' : '!max-w-[500px]'
          }`}
        >
          {/* Top Pinned Header + Live Language & Format Switchers */}
          <div className="px-3.5 py-2.5 border-b border-amber-500/25 bg-amber-50/90 dark:bg-amber-950/45 space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Award className="w-4 h-4 text-[#D97706] shrink-0" />
                <h3 className="text-xs sm:text-sm font-serif font-black text-[#6B1D1D] dark:text-amber-200 truncate">
                  {certificateTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 transition cursor-pointer shrink-0"
                title="Close"
                aria-label="Close Certificate Modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Trilingual Language Switch + Aspect Ratio Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Language Segmented Control */}
              <div
                role="group"
                aria-label="Certificate Language"
                className="inline-flex items-center rounded-xl bg-amber-900/10 dark:bg-black/30 p-0.5 border border-amber-500/30"
              >
                {LANG_OPTIONS.map((opt) => {
                  const active = certLang === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setCertLang(opt.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-serif font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#6B1D1D] text-amber-100 shadow-xs'
                          : 'text-[#6B1D1D] dark:text-amber-200 hover:bg-amber-500/15'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Aspect Ratio Segmented Control */}
              <div
                role="group"
                aria-label="Certificate Aspect Ratio"
                className="inline-flex items-center rounded-xl bg-amber-900/10 dark:bg-black/30 p-0.5 border border-amber-500/30"
              >
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setAspectRatio('9:16');
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-serif font-bold flex items-center gap-1 transition cursor-pointer ${
                    aspectRatio === '9:16'
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-[#78350F] dark:text-amber-200 hover:bg-amber-500/15'
                  }`}
                >
                  <Smartphone className="w-3 h-3 shrink-0" />
                  <span>9:16 (Portrait)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setAspectRatio('16:9');
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-serif font-bold flex items-center gap-1 transition cursor-pointer ${
                    aspectRatio === '16:9'
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-[#78350F] dark:text-amber-200 hover:bg-amber-500/15'
                  }`}
                >
                  <Monitor className="w-3 h-3 shrink-0" />
                  <span>16:9 (Wide)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Middle Content */}
          <div className="saheb-modal-body !p-2.5 sm:!p-3.5 space-y-2.5 custom-scrollbar">
            {/* Optional Seeker Name Field */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="certificate-seeker-name"
                className="text-[11px] font-serif font-black text-[#6B1D1D] dark:text-amber-300 shrink-0 whitespace-nowrap"
              >
                {certLang === 'pb'
                  ? 'ਸਾਧਕ ਦਾ ਸ਼ੁਭ ਨਾਮ:'
                  : certLang === 'en'
                  ? 'Seeker Name:'
                  : 'साधक का शुभ नाम:'}
              </label>
              <div className="relative flex-1 min-w-0">
                <User className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="certificate-seeker-name"
                  type="text"
                  value={userName}
                  onChange={(e) => handleUserNameChange(e.target.value)}
                  placeholder={
                    certLang === 'pb'
                      ? 'ਆਪਣਾ ਸ਼ੁਭ ਨਾਮ ਲਿਖੋ... (ਵਿਕਲਪਿਕ)'
                      : certLang === 'en'
                      ? "Enter Seeker's Full Name (Optional)"
                      : 'अपना शुभ नाम लिखें... (वैकल्पिक)'
                  }
                  maxLength={60}
                  className="w-full min-h-[34px] pl-8 pr-2.5 py-1 rounded-xl border border-amber-500/40 bg-white/90 dark:bg-stone-900/70 text-xs font-serif font-bold text-stone-900 dark:text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Royal Traditional Certificate Preview Card */}
            <div
              ref={certificateRef}
              style={{ backgroundColor: '#FFFDF7', color: '#2C1E11' }}
              className={`certificate-print-area p-2 rounded-2xl border-4 border-[#6B1D1D] bg-[#FFFDF7] text-[#2C1E11] shadow-2xl relative mx-auto transition-all duration-300 ${
                isLandscape ? 'w-full' : 'w-full max-w-[420px]'
              }`}
            >
              <div
                className={`p-4 sm:p-5 rounded-xl border-2 border-[#D97706] text-center relative overflow-hidden bg-gradient-to-b from-[#FFFDF7] via-[#FBF5E8] to-[#FFFDF7] flex flex-col justify-between ${
                  isLandscape ? 'min-h-[340px] gap-2.5' : 'min-h-[520px] gap-3'
                }`}
              >
                {/* Refined Traditional Golden Ornamental Corner Flourishes */}
                <CertificateCornerFlourishes compact={true} />

                {/* Top Center Invocation + Emblem & Header */}
                <div className="text-center w-full space-y-1 pt-2 sm:pt-1.5 px-6 sm:px-8 relative z-10 flex flex-col items-center">
                  <div className="pb-0.5 max-w-full overflow-hidden">
                    <SatyanaamBanner language={certLang} compact={true} color="#8C2818" />
                  </div>
                  <div className="flex justify-center mb-0.5">
                    {!swaroopImgError ? (
                      <div
                        style={{ borderRadius: '50%', overflow: 'hidden' }}
                        className={`relative rounded-full p-0.5 bg-gradient-to-tr from-[#6B1D1D] via-[#D97706] to-amber-400 shadow-md ring-2 ring-amber-500/30 ${
                          isLandscape ? 'w-10 h-10' : 'w-12 h-12'
                        }`}
                      >
                        <div
                          style={{ borderRadius: '50%', overflow: 'hidden' }}
                          className="w-full h-full rounded-full overflow-hidden bg-[#FFFDF7]"
                        >
                          <img
                            src={logoSrc}
                            alt="Satguru Kabir Saheb Logo"
                            crossOrigin="anonymous"
                            style={{ borderRadius: '50%', overflow: 'hidden' }}
                            onError={() => {
                              if (logoSrc !== '/icon.webp') {
                                setLogoSrc('/icon.webp');
                              } else {
                                setSwaroopImgError(true);
                              }
                            }}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{ borderRadius: '50%', overflow: 'hidden' }}
                        className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#6B1D1D] to-[#D97706] text-white flex items-center justify-center shadow-md border-2 border-amber-300"
                      >
                        <Award className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  <h2
                    className={`font-black font-serif text-[#6B1D1D] tracking-wide leading-tight ${
                      isLandscape ? 'text-base sm:text-xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {getCertificateTitle(certLang)}
                  </h2>
                  <p className="text-[10px] sm:text-xs font-serif italic text-amber-900 font-semibold tracking-wide">
                    {getCertificateSubtitle(certLang)}
                  </p>
                </div>

                {/* Ornamental Divider */}
                <div className="flex items-center justify-center gap-2 opacity-60 relative z-10">
                  <span className="h-px w-16 sm:w-28 bg-amber-700" />
                  <span className="text-amber-700 text-xs">❖</span>
                  <span className="h-px w-16 sm:w-28 bg-amber-700" />
                </div>

                {/* Seeker Recognition Section */}
                <div className="space-y-1 text-center font-serif px-2 sm:px-4 relative z-10">
                  <p className="text-[11px] sm:text-xs font-semibold text-stone-800">
                    {CERTIFICATE_TEXTS.preamble[certLang]}
                  </p>
                  <p
                    className={`font-black font-serif text-[#6B1D1D] tracking-wide py-0.5 ${
                      isLandscape ? 'text-lg sm:text-2xl' : 'text-lg sm:text-xl'
                    }`}
                  >
                    {formattedSeekerName}
                  </p>
                  <p className="text-[11px] sm:text-xs font-serif text-stone-900 max-w-xl mx-auto leading-relaxed">
                    {CERTIFICATE_TEXTS.completion[certLang]}
                  </p>
                  {localizedSourceLabel && (
                    <p className="text-[10px] font-sans font-bold text-[#78350F] pt-0.5">
                      {localizedSourceLabel}
                    </p>
                  )}
                </div>

                {/* Two Separated Golden Sanctuary Boxes: 1. पावन आशीर्वाद (Constant) & 2. साखी सूत्र (Dynamic per Sakhi) */}
                <div
                  className={`flex-1 relative z-10 ${
                    isLandscape
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-stretch'
                      : 'flex flex-col justify-center gap-2'
                  }`}
                >
                  {/* Card 1: ✦ पावन आशीर्वाद ✦ */}
                  <div className="flex flex-col justify-center p-2.5 sm:p-3.5 rounded-2xl border-2 border-[#D97706] bg-[#FEF9EE] ring-1 ring-amber-500/20 text-center space-y-1 shadow-sm">
                    <p className="text-[10px] sm:text-xs font-sans font-bold tracking-wider text-amber-900">
                      {CERTIFICATE_TEXTS.blessingHeading[certLang]}
                    </p>
                    <p className="font-serif font-black text-xs sm:text-[13px] text-[#6B1D1D] whitespace-pre-line leading-relaxed [word-break:keep-all]">
                      {primaryDoha}
                    </p>
                  </div>

                  {/* Card 2: ✦ साखी सूत्र ✦ (Sakhi + Satguru Ki Kripa Blessing) */}
                  {(activeMoolSakhi || cleanBlessing) && (
                    <div
                      className={`flex flex-col justify-center items-center p-2.5 sm:p-3.5 rounded-2xl border-2 border-[#D97706] bg-[#FEF9EE] ring-1 ring-amber-500/20 text-center space-y-1.5 shadow-sm ${
                        isLandscape ? '' : 'my-auto'
                      }`}
                    >
                      <p className="text-[10px] sm:text-xs font-sans font-bold tracking-wider text-amber-900">
                        {CERTIFICATE_TEXTS.sakhiSutraHeading[certLang]}
                      </p>
                      {activeMoolSakhi && activeMoolSakhi !== primaryDoha && (
                        <p className="font-serif font-bold text-[11px] sm:text-xs text-[#6B1D1D] whitespace-pre-line leading-snug">
                          {activeMoolSakhi}
                        </p>
                      )}
                      {cleanBlessing && (
                        <p className="text-[10.5px] sm:text-xs font-serif italic font-semibold text-[#5C2410] leading-relaxed">
                          &ldquo;{cleanBlessing}&rdquo;
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Balanced Royal Footer Row with Sacred Golden Emblem / Seal */}
                {isLandscape ? (
                  <div className="pt-2.5 pb-1 border-t border-[#6B1D1D]/25 flex flex-col items-center gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-2 px-4 sm:px-6 relative z-10">
                    <div className="text-center sm:text-left min-w-0">
                      <span className="font-sans font-semibold text-amber-950/85 text-[9.5px] sm:text-[10.5px] leading-snug block">
                        {certLang === 'pb'
                          ? `ਤਿਥੀ : ${formattedDate}`
                          : certLang === 'en'
                          ? `Date: ${formattedDate}`
                          : `दिनांक: ${formattedDate}`}
                      </span>
                    </div>

                    <div className="flex justify-center shrink-0">
                      <SacredGoldenSeal language={certLang} compact={true} />
                    </div>

                    <div className="min-w-0 flex justify-center sm:justify-end overflow-hidden">
                      <SahebBandagiFooter language={certLang} compact={true} color="#6B1D1D" />
                    </div>
                  </div>
                ) : (
                  <div className="pt-2.5 pb-2 border-t border-[#6B1D1D]/25 flex flex-col items-center gap-1.5 px-5 relative z-10">
                    <span className="font-sans font-semibold text-amber-950/85 text-[10px] leading-snug text-center">
                      {certLang === 'pb'
                        ? `ਤਿਥੀ : ${formattedDate}`
                        : certLang === 'en'
                        ? `Date: ${formattedDate}`
                        : `दिनांक: ${formattedDate}`}
                    </span>
                    <div className="flex items-center justify-center w-full py-0.5">
                      <SacredGoldenSeal language={certLang} compact={true} />
                    </div>
                    <div className="w-full flex justify-center overflow-hidden">
                      <SahebBandagiFooter language={certLang} compact={true} color="#6B1D1D" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Non-intrusive Status / Download Confirmation */}
            {statusNotice && (
              <div
                role="status"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[11px] font-serif font-semibold border ${
                  statusNotice.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-500/40 text-amber-950 dark:text-amber-200'
                }`}
              >
                {statusNotice.type === 'success' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <span>{statusNotice.text}</span>
              </div>
            )}
          </div>

          {/* Pinned Compact Footer CTA Actions */}
          <div className="px-3 py-2 border-t border-amber-500/25 bg-amber-50/85 dark:bg-amber-950/45 space-y-1.5 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading || isSharing}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#6B1D1D] via-[#8C2818] to-[#B45309] hover:opacity-95 disabled:opacity-60 text-white font-serif font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-[0.99]"
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span className="leading-snug text-center">
                {certLang === 'pb'
                  ? `📥 ਪ੍ਰਮਾਣ-ਪੱਤਰ ਡਾਊਨਲੋਡ ਕਰੋ (${aspectRatio} HD PNG)`
                  : certLang === 'en'
                  ? `📥 Download Certificate (${aspectRatio} HD PNG)`
                  : `📥 प्रमाण-पत्र डाउनलोड करें (${aspectRatio} HD PNG)`}
              </span>
            </button>

            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={handleShare}
                disabled={isSharing || isDownloading}
                className="flex-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white font-serif font-bold text-[11px] shadow-2xs flex items-center justify-center gap-1 cursor-pointer transition active:scale-95 whitespace-nowrap"
              >
                {isSharing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <Share2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {certLang === 'pb'
                    ? 'ਸ਼ੇਅਰ ਕਰੋ'
                    : certLang === 'en'
                    ? 'Share'
                    : 'शेयर करें'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={isPrinting}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-900 dark:text-amber-200 font-serif font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition active:scale-95 whitespace-nowrap shrink-0"
              >
                {isPrinting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Printer className="w-3.5 h-3.5" />
                )}
                <span>
                  {certLang === 'pb'
                    ? 'ਪ੍ਰਿੰਟ'
                    : certLang === 'en'
                    ? 'Print'
                    : 'प्रिंट'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[32px] px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-700 font-serif font-bold text-[11px] text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                {certLang === 'pb'
                  ? 'ਬੰਦ ਕਰੋ'
                  : certLang === 'en'
                  ? 'Close'
                  : 'बंद करें'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
