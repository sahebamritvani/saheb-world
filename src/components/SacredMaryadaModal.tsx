import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Sparkles, 
  Check, 
  ShieldCheck, 
  WifiOff, 
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { Language, SACRED_BRANDING } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { BandagiLotusHandsIcon, SatyanaamBanner } from './SacredIcons';
import { SHLOKA_DHYANAM_TEXT, Slot14FocusSection } from '../data/satyanaamDohas';
import {
  BANDICHHOD_VANDANA_ID,
  getBandichhodVandanaPreviewStanzas,
} from '../data/bandichhodVandana';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_SLOT_UPDATED_EVENT,
} from '../utils/sahebEvents';

interface SacredMaryadaModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenSlot14?: (section: Slot14FocusSection) => void;
  onOpenSlot1?: (sectionId: string) => void;
}

export const SacredMaryadaModal: React.FC<SacredMaryadaModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenSlot14,
  onOpenSlot1,
}) => {
  const { theme } = useAppTheme();
  const [dontShowToday, setDontShowToday] = useState(false);
  const [isTilakExpanded, setIsTilakExpanded] = useState(false);
  const [isVandanaExpanded, setIsVandanaExpanded] = useState(false);
  const [slot1Revision, setSlot1Revision] = useState(0);
  const [slot1RawJson, setSlot1RawJson] = useState<string | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsTilakExpanded(false);
      setIsVandanaExpanded(false);
      return;
    }
    let active = true;
    const syncSlot1 = () => {
      import('../utils/sahebDataStore')
        .then((mod) => {
          if (active) {
            setSlot1RawJson(mod.getSlotRawJsonString(1) || null);
          }
        })
        .catch(() => {});
    };
    syncSlot1();
    const refresh = () => {
      setSlot1Revision((v) => v + 1);
      syncSlot1();
    };
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, refresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    return () => {
      active = false;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, refresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    };
  }, [isOpen]);

  const vandanaData = React.useMemo(() => {
    return getBandichhodVandanaPreviewStanzas(
      slot1RawJson ?? undefined,
      isVandanaExpanded ? Infinity : 2
    );
  }, [isVandanaExpanded, slot1Revision, slot1RawJson, isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAcknowledge = () => {
    if (dontShowToday) {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        localStorage.setItem('sahebworld_maryada_dismissed_date', todayStr);
      } catch {}
    }
    onClose();
  };

  const handleOpenBhalTilakSlot14 = () => {
    onClose();
    if (onOpenSlot14) {
      onOpenSlot14('shloka-dhyanam');
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('sahebworld_open_slot14', {
          detail: { section: 'shloka-dhyanam' },
        })
      );
    }
  };

  const handleOpenVandanaSlot1 = () => {
    onClose();
    if (onOpenSlot1) {
      onOpenSlot1(BANDICHHOD_VANDANA_ID);
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('sahebworld_open_nitnem_section', {
          detail: { sectionId: BANDICHHOD_VANDANA_ID },
        })
      );
    }
  };

  const title = {
    hi: 'पावन वाणी पाठ मर्यादा एवं स्मरण',
    pb: 'ਪਾਵਨ ਬਾਣੀ ਪਾਠ ਮਰਯਾਦਾ ਤੇ ਸਿਮਰਨ',
    en: 'Sacred Recitation Maryada & Protocol'
  }[language] || 'पावन वाणी पाठ मर्यादा एवं स्मरण';

  const subtitle = {
    hi: 'सतगुरु कबीर साहेब की वाणी की सर्वोच्च पवित्रता बनाए रखने हेतु विनम्र प्रार्थना',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦੀ ਪਵਿੱਤਰਤਾ ਬਣਾਈ ਰੱਖਣ ਲਈ ਬੇਨਤੀ',
    en: 'Devout reminders for maintaining utmost sanctity of the sacred words'
  }[language] || 'सतगुरु कबीर साहेब की वाणी की सर्वोच्च पवित्रता बनाए रखने हेतु विनम्र प्रार्थना';

  const rules = [
    {
      id: 'cover-head',
      icon: '🧣',
      title: {
        hi: 'शीश ढकें (Cover Your Head)',
        pb: 'ਸਿਰ ਢੱਕੋ (Cover Head)',
        en: 'Cover Your Head'
      }[language],
      desc: {
        hi: 'वाणी का श्रवण व पठन करते समय शीश पर रुमाल, दुपट्टा या वस्त्र अवश्य धारण करें।',
        pb: 'ਬਾਣੀ ਦਾ ਪਾਠ ਜਾਂ ਸਰਵਣ ਕਰਦੇ ਸਮੇਂ ਸਿਰ ਉੱਤੇ ਰੁਮਾਲ ਜਾਂ ਪੱਗੜੀ ਜ਼ਰੂਰ ਰੱਖੋ।',
        en: 'Kindly cover your head with a scarf, turban, or cloth as a mark of devotion.'
      }[language]
    },
    {
      id: 'cleanliness',
      icon: '🧼',
      title: {
        hi: 'हस्त एवं चरण शुद्धि (Cleanliness)',
        pb: 'ਹੱਥ ਤੇ ਚਰਨ ਸ਼ੁੱਧੀ (Clean Hands & Feet)',
        en: 'Cleanliness of Body'
      }[language],
      desc: {
        hi: 'पाठ आरंभ करने से पूर्व हाथ-मुँह व चरण स्वच्छ करें और जूते-चप्पल दूर रखें।',
        pb: 'ਪਾਠ ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਹੱਥ-ਪੈਰ ਧੋਵੋ ਅਤੇ ਜੁੱਤੀਆਂ ਦੂਰ ਰੱਖੋ।',
        en: 'Please clean your hands and feet, keeping footwear aside before recitation.'
      }[language]
    },
    {
      id: 'quiet-mind',
      icon: '🧘',
      title: {
        hi: 'शांत व एकाग्र मन (Pure Devotion)',
        pb: 'ਸ਼ਾਂਤ ਮਨ (Quiet Devotion)',
        en: 'Quiet & Devoted Mind'
      }[language],
      desc: {
        hi: 'सांसारिक कोलाहल से हटकर एकांत में शांत भाव से "सत्यनाम" का ध्यान धरें।',
        pb: 'ਸੰਸਾਰਿਕ ਰੌਲੇ ਤੋਂ ਹਟ ਕੇ ਏਕਾਂਤ ਵਿੱਚ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੋ।',
        en: 'Sit in a quiet space with a calm, humble heart focused on the Supreme Truth.'
      }[language]
    },
    {
      id: 'bhal-urdhva-tilak',
      icon: '🪔',
      title: {
        hi: 'भाल ऊर्ध्व तिलक एवं स्वरूप ध्यान (Kabir Panth Maryada)',
        pb: 'ਭਾਲ ਊਰਧਵ ਤਿਲਕ ਤੇ ਸ੍ਵਰੂਪ ਧਿਆਨ (Kabir Panth Maryada)',
        en: 'Sacred Urdhva Tilak & Guru Dhyan (Kabir Panth Maryada)'
      }[language],
      desc: {
        hi: 'कबीर पंथ मर्यादा अनुसार मस्तक पर "भाल ऊर्ध्व तिलक" (श्वेत/चन्दन ऊर्ध्व रेखा), श्वेत शुभ्र मुकुट, सेलीकंठ एवं पद्मासन में विराजमान सतगुरु का ध्यान धरें।',
        pb: 'ਕਬੀਰ ਪੰਥ ਮਰਯਾਦਾ ਅਨੁਸਾਰ ਮਸਤਕ ਉੱਤੇ "ਭਾਲ ਊਰਧਵ ਤਿਲਕ" (ਸਫੈਦ/ਚੰਦਨ ਊਰਧਵ ਰੇਖਾ), ਸ਼ਵੇਤ ਮੁਕੁਟ, ਸੇਲੀਕੰਠ ਤੇ ਪਦਮਾਸਨ ਵਿਚ ਬਿਰਾਜਮਾਨ ਸਤਗੁਰੂ ਦਾ ਧਿਆਨ ਧਰੋ।',
        en: 'As per Kabir Panth maryada, meditate upon Satguru Kabir Saheb with the sacred vertical Urdhva Tilak on His forehead, white crown, selikanth, and seated in Padmasana.'
      }[language]
    }
  ];

  const modalContent = (
    <AnimatePresence>
      <div
        id="sacred-maryada-overlay"
        onClick={(e) => {
          if ((e.target as HTMLElement).id === 'sacred-maryada-overlay') {
            handleAcknowledge();
          }
        }}
        className="saheb-modal-backdrop"
      >
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.accentGold,
            color: theme.textPrimary,
          }}
          className="saheb-modal-dialog relative border-2 shadow-2xl"
        >
          {/* Header Banner */}
          <div
            style={{
              backgroundColor: theme.stepActiveBg,
              borderColor: theme.accentGold,
            }}
            className="px-4 py-3.5 sm:px-5 sm:py-4 border-b flex items-start justify-between gap-3 shrink-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
                <BandagiLotusHandsIcon size={26} />
              </div>
              <div>
                <div className="pb-0.5">
                  <SatyanaamBanner language={language} size="sm" />
                </div>
                <h3
                  style={{ color: theme.sacredMaroon }}
                  className="text-base sm:text-lg font-black font-serif tracking-wide"
                >
                  {title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAcknowledge}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl border hover:opacity-90 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 text-xs sm:text-sm font-bold font-serif whitespace-nowrap"
              aria-label={language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back' : 'वापस जाएं'}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: theme.sacredMaroon }} />
              <span>{language === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : language === 'en' ? 'Back' : 'वापस जाएं'}</span>
            </button>
          </div>

          {/* Modal Body */}
          <div className="saheb-modal-body space-y-4">
            <p className="text-xs sm:text-sm font-serif opacity-85 leading-relaxed text-center">
              {subtitle}
            </p>

            {/* Respectful Core Disclaimer Callout Box */}
            <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/5 border-2 border-amber-500/40 text-center space-y-2">
              <span className="text-xl">🙇‍♂️ ✨ 🙇‍♀️</span>
              <p className="font-serif font-black text-sm sm:text-base text-amber-900 dark:text-amber-200 leading-relaxed">
                {language === 'pb' 
                  ? '"ਕਿਰਪਾ ਕਰਕੇ ਸਿਰ ਢੱਕ ਕੇ, ਚਰਨ ਧੋ ਕੇ ਅਤੇ ਪਵਿੱਤਰ ਮਨ ਨਾਲ ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ।"'
                  : language === 'en'
                  ? '"Kindly cover your head, wash your feet, and begin recitation with a pure mind."'
                  : '"कृपया सिर ढक कर, चरण धोकर और पवित्र मन से पाठ शुरू करें।"'}
              </p>
              <p className="text-[10px] uppercase tracking-wider font-mono text-amber-700 dark:text-amber-400 font-bold">
                साहेब बंदगी साहेब (Saheb Bandagi Saheb)
              </p>
            </div>

            {/* Live Slot #1 (1_vani_0_1) Bandichhod Satguru Kabir Saheb Vandana */}
            <div
              style={{
                backgroundColor: theme.bgSecondary,
                borderColor: theme.accentGold,
              }}
              className="p-4 rounded-2xl border-2 space-y-3 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div
                  style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold, color: theme.sacredMaroon }}
                  className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
                >
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <span
                    style={{ color: theme.accentGold }}
                    className="text-[11px] font-bold uppercase tracking-wider block"
                  >
                    {language === 'pb'
                      ? `ਨਿਤਨੇਮ ਮੰਗਲਾਚਰਨ · ${vandanaData.totalStanzas} ਪਦ (Slot #1)`
                      : language === 'en'
                      ? `Nitnem Invocation · ${vandanaData.totalStanzas} Stanzas (Slot #1)`
                      : `नित्य पाठ मंगलाचरण · ${vandanaData.totalStanzas} पद (Slot #1)`}
                  </span>
                  <h4
                    style={{ color: theme.sacredMaroon }}
                    className="font-serif font-black text-sm sm:text-base leading-snug"
                  >
                    {vandanaData.title[language] || vandanaData.title.hi}
                  </h4>
                </div>
              </div>

              <div
                style={{ borderColor: theme.borderOrnament }}
                className="pt-2.5 border-t space-y-3 text-center"
              >
                {vandanaData.stanzas.map((stanza, idx) => {
                  const stLines = stanza.lines[language] || stanza.lines.hi;
                  const stBh = stanza.bhavarth[language] || stanza.bhavarth.hi;
                  return (
                    <div
                      key={stanza.id}
                      className={idx > 0 ? 'pt-2.5 border-t' : ''}
                      style={idx > 0 ? { borderColor: theme.borderOrnament } : undefined}
                    >
                      <div
                        lang={language === 'pb' ? 'pa' : language}
                        style={{ color: theme.sacredMaroon, textAlign: 'center' }}
                        className="font-serif font-bold text-xs sm:text-sm leading-relaxed space-y-0.5 !text-center select-text"
                      >
                        {stLines.map((lineText, lIdx) => (
                          <p key={lIdx} className="!text-center">{lineText}</p>
                        ))}
                      </div>
                      {isVandanaExpanded && stBh && (
                        <p
                          style={{ color: theme.textSecondary }}
                          className="mt-1.5 text-[11px] sm:text-xs font-serif leading-relaxed opacity-90"
                        >
                          {stBh}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  aria-expanded={isVandanaExpanded}
                  onClick={() => setIsVandanaExpanded((prev) => !prev)}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.sacredMaroon,
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isVandanaExpanded ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {isVandanaExpanded
                      ? language === 'pb'
                        ? 'ਸਮੇਟੋ'
                        : language === 'en'
                        ? 'Collapse'
                        : 'समेटें'
                      : language === 'pb'
                      ? 'ਪੂਰਾ ਪਾਠ ਇੱਥੇ ਖੋਲ੍ਹੋ'
                      : language === 'en'
                      ? 'Read Full Here'
                      : 'पूरा पाठ यहीं खोलें'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenVandanaSlot1}
                  style={{
                    backgroundColor: theme.buttonPrimaryBg,
                    color: theme.buttonPrimaryText,
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {language === 'pb'
                      ? 'Slot #1 ਖੋਲ੍ਹੋ'
                      : language === 'en'
                      ? 'Open Slot #1'
                      : 'Slot #1 खोलें'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>

            {/* Maryada Cards */}
            <div className="space-y-3">
              {rules.map((rule) => {
                const isBhalTilakCard = rule.id === 'bhal-urdhva-tilak';
                return (
                  <div
                    key={rule.id}
                    style={{
                      backgroundColor: theme.bgSecondary,
                      borderColor: isBhalTilakCard ? theme.accentGold : theme.cardBorder,
                    }}
                    className="p-3.5 rounded-2xl border flex items-start gap-3.5 shadow-xs transition-colors"
                  >
                    <span className="text-2xl shrink-0 mt-0.5">{rule.icon}</span>
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <h4 className="font-serif font-bold text-sm text-gray-900 dark:text-gray-100">
                        {rule.title}
                      </h4>
                      <p className="text-xs font-serif text-gray-600 dark:text-gray-300 leading-relaxed">
                        {rule.desc}
                      </p>

                      {isBhalTilakCard && (
                        <>
                          <div className="flex flex-wrap items-center gap-2 pt-1.5">
                            <button
                              type="button"
                              aria-expanded={isTilakExpanded}
                              onClick={() => setIsTilakExpanded((prev) => !prev)}
                              style={{
                                backgroundColor: theme.cardBg,
                                borderColor: theme.cardBorder,
                                color: theme.sacredMaroon,
                              }}
                              className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {isTilakExpanded ? (
                                <ChevronUp className="w-4 h-4 shrink-0" />
                              ) : (
                                <ChevronDown className="w-4 h-4 shrink-0" />
                              )}
                              <span>
                                {isTilakExpanded
                                  ? language === 'pb'
                                    ? 'ਸਮੇਟੋ'
                                    : language === 'en'
                                    ? 'Collapse'
                                    : 'समेटें'
                                  : language === 'pb'
                                  ? 'ਇੱਥੇ ਖੋਲ੍ਹੋ'
                                  : language === 'en'
                                  ? 'Open Here'
                                  : 'यहीं खोलें'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={handleOpenBhalTilakSlot14}
                              style={{
                                backgroundColor: theme.buttonPrimaryBg,
                                color: theme.buttonPrimaryText,
                              }}
                              className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold font-serif flex items-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5 shrink-0" />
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

                          <AnimatePresence initial={false}>
                            {isTilakExpanded && (
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.18 }}
                                style={{ borderColor: theme.borderOrnament }}
                                className="mt-2 pt-3 border-t space-y-2 text-left"
                              >
                                <p
                                  style={{ color: theme.sacredMaroon }}
                                  className="text-xs font-serif font-bold whitespace-pre-line leading-relaxed"
                                >
                                  {SHLOKA_DHYANAM_TEXT[language]}
                                </p>
                                <p className="text-[11px] font-serif text-gray-600 dark:text-gray-300 leading-relaxed">
                                  {language === 'pb'
                                    ? 'ਮੱਥੇ ਉੱਤੇ ਉੱਪਰ ਵੱਲ ਜਾਂਦਾ ਸ਼ਵੇਤ ਊਰਧਵ ਤਿਲਕ ਸੁਰਤ ਨੂੰ ਸੰਸਾਰ ਤੋਂ ਉਠਾ ਕੇ ਸਤਯਨਾਮ ਵੱਲ ਲਿਜਾਣ ਦਾ ਸੰਕੇਤ ਹੈ। ਪੂਰੇ ਭਾਵਾਰਥ ਤੇ ਆਡੀਓ ਧਿਆਨ ਲਈ Slot #14 ਖੋਲ੍ਹੋ।'
                                    : language === 'en'
                                    ? 'The upward vertical Urdhva Tilak symbolizes elevating awareness toward Satyanaam. Open Slot #14 for audio recitation and deep spiritual meaning.'
                                    : 'मस्तक पर ऊपर की ओर सुशोभित भाल ऊर्ध्व तिलक चेतना (सुरति) को सत्यनाम की ऊर्ध्वगति की ओर ले जाने का पावन संकेत है। पूर्ण भावार्थ व श्रवण हेतु Slot #14 खोलें।'}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Purity & Ads-Free / Offline Guarantees */}
            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-serif">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <ShieldCheck size={16} className="shrink-0 text-emerald-600" />
                <span className="font-bold">100% विज्ञापन-मुक्त (Strictly Ads-Free)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-800 dark:text-blue-300 flex items-center gap-2">
                <WifiOff size={16} className="shrink-0 text-blue-600" />
                <span className="font-bold">पूर्णतः ऑफलाइन (100% Offline)</span>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div
            style={{
              backgroundColor: theme.stepActiveBg,
              borderColor: theme.cardBorder,
            }}
            className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0"
          >
            <label className="flex items-center gap-2 text-xs font-serif text-gray-600 dark:text-gray-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontShowToday}
                onChange={(e) => setDontShowToday(e.target.checked)}
                className="rounded border-amber-400 text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <span>{language === 'pb' ? 'ਅੱਜ ਦੁਬਾਰਾ ਨਾ ਦਿਖਾਓ' : language === 'en' ? "Don't show again today" : 'आज के लिए पुनः न दिखाएं'}</span>
            </label>

            <button
              type="button"
              onClick={handleAcknowledge}
              style={{
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-2xl font-bold text-xs sm:text-sm shadow-md hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check size={16} />
              <span>{language === 'pb' ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ (ਮਰਯਾਦਾ ਸਵੀਕਾਰ ਹੈ) ।।' : language === 'en' ? '।। Saheb Bandagi Saheb (Acknowledge) ।।' : '।। साहेब बंदगी साहेब (मर्यादा स्वीकार है) ।।'}</span>
            </button>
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
